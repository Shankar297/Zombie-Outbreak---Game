import type { GameState, PlayerColor, Token } from '../types';
import { BoardMapping } from './BoardMapping';
import { AnimationEngine } from './AnimationEngine';
import { FeedbackEngine } from './FeedbackEngine';
import { SAFE_CELLS } from '../constants/config';
import { useProgressionStore } from '../store/useProgressionStore';

export class RuleEngine {
  public static readonly COLOR_ORDER: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

  public static getInitialState(configs: any[]): GameState {
    const activeColors = this.COLOR_ORDER.slice(0, configs.length);
    const stats: Record<string, any> = {};
    activeColors.forEach(color => {
      stats[color] = { captures: 0, sixes: 0, tokensHome: 0 };
    });
    
    return {
      players: activeColors.map((color, i) => ({
        id: `p_${color}`,
        name: configs[i].name,
        color,
        isAI: configs[i].isAI,
        aiDifficulty: configs[i].difficulty,
        emoji: configs[i].emoji || undefined,
        hasFinished: false,
        tokens: Array.from({ length: 4 }).map((_, tIndex) => {
          const initPos = BoardMapping.getGridCoordinate(color, tIndex, -1);
          return {
            id: `t_${color}_${tIndex}`,
            color,
            position: -1,
            isSafe: true,
            visualX: initPos.x,
            visualY: initPos.y,
            emoji: configs[i].emoji || undefined
          };
        })
      })),
      currentTurn: 'red',
      hasRolled: false,
      diceValue: 1,
      isRolling: false,
      status: 'idle',
      winner: null,
      hintsEnabled: false,
      emojis: [],
      stats
    };
  }

  public static getActivePlayer(state: GameState) {
    return state.players.find(p => p.color === state.currentTurn);
  }

  public static getTokens(state: GameState): Token[] {
    return state.players.flatMap(p => p.tokens);
  }

  public static rollDice(state: GameState): number {
    state.diceValue = Math.floor(Math.random() * 6) + 1;
    state.hasRolled = true;
    FeedbackEngine.playRoll(state.diceValue);
    
    if (state.diceValue === 6 && state.stats[state.currentTurn]) {
      state.stats[state.currentTurn].sixes += 1;
    }
    
    return state.diceValue;
  }

  public static canTokenMove(token: Token, diceValue: number): boolean {
    if (token.position === 57) return false; // Already home
    if (token.position === -1 && diceValue !== 6) return false; // Must roll 6 to exit base
    if (token.position + diceValue > 57) return false; // Must roll exact to enter home
    return true;
  }

  public static getMovableTokens(state: GameState): Token[] {
    const player = this.getActivePlayer(state);
    if (!player) return [];
    return player.tokens.filter(t => this.canTokenMove(t, state.diceValue));
  }

  public static executeMove(
    state: GameState, 
    token: Token, 
    diceValue: number, 
    animEngine: AnimationEngine, 
    onComplete: () => void
  ) {
    const player = this.getActivePlayer(state);
    if (!player || token.color !== player.color) return;

    let steps = diceValue;
    if (token.position === -1 && diceValue === 6) {
      // Exit base
      steps = 1;
      token.position = 0;
    } else {
      token.position += steps;
    }

    // Determine if it's safe now
    token.isSafe = SAFE_CELLS.includes(token.position) || token.position >= 52;

    // Queue animation
    const targetPos = BoardMapping.getGridCoordinate(token.color, parseInt(token.id.split('_')[2]), token.position);
    
    // In a full implementation, we would animate cell by cell.
    // For Phase 2 simplicity & performance, we animate directly to the target.
    animEngine.animateToken(token, targetPos.x, targetPos.y, 400, () => {
      FeedbackEngine.playMove();

      // Check capture AFTER movement
      const captured = this.checkCapture(state, token, animEngine);
      
      if (captured) {
        FeedbackEngine.playCapture();
        
        // If human player captured, give them coins
        if (!player.isAI) {
           useProgressionStore.getState().recordCapture();
        }
      }

      if (token.position === 57) {
        FeedbackEngine.playHome();
        if (state.stats[token.color]) {
          state.stats[token.color].tokensHome += 1;
        }
      }

      // Turn logic
      if (diceValue === 6 || captured || token.position === 57) {
        // Extra turn!
        state.hasRolled = false;
      } else {
        this.nextTurn(state);
      }
      
      this.checkWin(state);
      onComplete();
    });
  }

  private static checkCapture(state: GameState, movedToken: Token, animEngine: AnimationEngine): boolean {
    if (movedToken.position >= 52) return false; // Cannot capture on home stretch
    if (SAFE_CELLS.includes(movedToken.position)) return false; // Cannot capture on safe star

    let captured = false;
    state.players.forEach(p => {
      if (p.color === movedToken.color) return;
      
      p.tokens.forEach((t, tIndex) => {
        if (t.position === -1 || t.position >= 52) return;
        
        // We must map their logical positions to the global grid to see if they overlap
        const movedGlobal = (movedToken.position + BoardMapping.START_OFFSET[movedToken.color]) % 52;
        const enemyGlobal = (t.position + BoardMapping.START_OFFSET[t.color]) % 52;

        if (movedGlobal === enemyGlobal) {
          // Capture!
          t.position = -1;
          t.isSafe = true;
          const basePos = BoardMapping.getGridCoordinate(t.color, tIndex, -1);
          animEngine.animateToken(t, basePos.x, basePos.y, 300);
          captured = true;
          
          if (state.stats[movedToken.color]) {
            state.stats[movedToken.color].captures += 1;
          }
          
          // AI Emoji Reaction (Smirk or Laugh for attacker)
          const activePlayer = state.players.find(pl => pl.color === movedToken.color);
          if (activePlayer && activePlayer.isAI) {
             const emojis = ['😎', '😂', '🔥', '😈'];
             const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
             state.emojis.push({
               id: Math.random().toString(36).substring(7),
               emoji: randomEmoji,
               playerColor: movedToken.color,
               timestamp: performance.now()
             });
          }

          // AI Emoji Reaction (Sad or Angry for victim)
          const victimPlayer = state.players.find(pl => pl.color === t.color);
          if (victimPlayer && victimPlayer.isAI) {
             const emojis = ['😭', '😡', '😱', '👎'];
             const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
             // Slight delay for the victim reaction
             setTimeout(() => {
               if (state.status === 'playing') {
                 state.emojis.push({
                   id: Math.random().toString(36).substring(7),
                   emoji: randomEmoji,
                   playerColor: t.color,
                   timestamp: performance.now()
                 });
               }
             }, 500);
          }
        }
      });
    });

    return captured;
  }

  public static nextTurn(state: GameState) {
    const activeColors = state.players.map(p => p.color);
    const currentIndex = activeColors.indexOf(state.currentTurn);
    let nextIndex = (currentIndex + 1) % activeColors.length;

    // Skip finished players
    let attempts = 0;
    while (state.players[nextIndex].hasFinished && attempts < activeColors.length) {
      nextIndex = (nextIndex + 1) % activeColors.length;
      attempts++;
    }

    state.currentTurn = activeColors[nextIndex];
    state.hasRolled = false;
  }

  private static checkWin(state: GameState) {
    state.players.forEach(p => {
      if (!p.hasFinished && p.tokens.every(t => t.position === 57)) {
        p.hasFinished = true;
        if (!state.winner) {
          state.winner = p.color;
          state.status = 'gameover';
        }
      }
    });
  }
}
