import { Renderer } from './Renderer';
import { RuleEngine } from './RuleEngine';
import { AnimationEngine } from './AnimationEngine';
import { InputHandler } from './InputHandler';
import { AIEngine } from './AIEngine';
import type { LudoTheme } from '../constants/themes';
import type { GameState, Token } from '../types';

export class GameLoop {
  private renderer: Renderer;
  private animEngine: AnimationEngine;
  private animationId: number = 0;
  private lastTime: number = 0;
  private isRunning: boolean = false;
  private state: GameState;
  private theme: LudoTheme;
  
  // AI Timers
  private aiActionTimer: number = 0;
  private readonly AI_DELAY = 2000; // ms
  
  // Auto-move Timers (for human players with only 1 legal move)
  private autoMoveTimer: number = 0;
  private autoMoveToken: Token | null = null;
  
  // Callback when state updates (for UI overlay, e.g. displaying current turn or winner)
  private onStateChange: (state: GameState) => void;

  constructor(
    ctx: CanvasRenderingContext2D, 
    width: number, 
    height: number,
    configs: any[],
    theme: LudoTheme,
    onStateChange: (state: GameState) => void
  ) {
    this.theme = theme;
    this.renderer = new Renderer(ctx, width, height, theme);
    this.animEngine = new AnimationEngine();
    this.state = RuleEngine.getInitialState(configs);
    this.state.status = 'playing';
    this.onStateChange = onStateChange;
    this.onStateChange(this.state);
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public stop() {
    this.isRunning = false;
    cancelAnimationFrame(this.animationId);
  }

  private loop = (time: number) => {
    if (!this.isRunning) return;
    
    const dt = time - this.lastTime;
    this.lastTime = time;

    // 1. Update Game State / Animations
    this.animEngine.update(dt);
    
    // 2. AI & Auto-move Logic
    this.updateAI(dt);
    this.updateAutoMove(dt);

    // 3. Render
    const movableTokens = (this.state.isRolling || !this.state.hasRolled)
      ? [] 
      : RuleEngine.getMovableTokens(this.state);
      
    let bestToken = null;
    if (this.state.hintsEnabled && movableTokens.length > 0 && !RuleEngine.getActivePlayer(this.state)?.isAI) {
       bestToken = AIEngine.getBestMove(this.state);
    }

    // Emoji Pruning
    const now = performance.now();
    const activeEmojisCount = this.state.emojis.length;
    this.state.emojis = this.state.emojis.filter(e => now - e.timestamp < 2000);
    if (this.state.emojis.length !== activeEmojisCount) {
      this.onStateChange({...this.state});
    }

    this.renderer.render(this.state, movableTokens, bestToken);

    this.animationId = requestAnimationFrame(this.loop);
  };

  public sendEmoji(playerColor: string, emoji: string) {
    this.state.emojis.push({
      id: Math.random().toString(36).substring(7),
      emoji,
      playerColor: playerColor as any,
      timestamp: performance.now()
    });
    this.onStateChange({...this.state});
  }

  public handleResize(width: number, height: number, ctx: CanvasRenderingContext2D) {
    this.renderer = new Renderer(ctx, width, height, this.theme);
  }

  private updateAutoMove(dt: number) {
    if (this.autoMoveToken && this.state.status === 'playing' && !this.animEngine.hasActiveAnimations()) {
      this.autoMoveTimer += dt;
      if (this.autoMoveTimer >= 400) { // 400ms delay to let user see the dice roll
        const token = this.autoMoveToken;
        this.autoMoveToken = null;
        this.autoMoveTimer = 0;
        
        // Ensure state hasn't changed and token is still movable
        if (this.state.hasRolled && RuleEngine.canTokenMove(token, this.state.diceValue)) {
          this.onTokenClick(token);
        }
      }
    }
  }

  private updateAI(dt: number) {
    if (this.state.status !== 'playing' || this.animEngine.hasActiveAnimations()) {
      this.aiActionTimer = 0;
      return;
    }

    const player = RuleEngine.getActivePlayer(this.state);
    if (!player || !player.isAI) {
      this.aiActionTimer = 0;
      return;
    }

    this.aiActionTimer += dt;
    if (this.aiActionTimer >= this.AI_DELAY) {
      this.aiActionTimer = 0; // Reset for next action

      if (!this.state.hasRolled) {
        // AI must roll
        this.onDiceClick();
      } else {
        // AI must move
        const movable = RuleEngine.getMovableTokens(this.state);
        if (movable.length === 0) {
           // Should have auto-skipped in onDiceClick, but just in case
           RuleEngine.nextTurn(this.state);
        } else {
           const bestToken = AIEngine.getBestMove(this.state);
           if (bestToken) {
             this.onTokenClick(bestToken);
           } else {
              this.onTokenClick(movable[0]);
           }
        }
      }
    }
  }

  public handleClick(x: number, y: number) {
    if (this.state.status !== 'playing') return;
    if (this.animEngine.hasActiveAnimations()) return; // Block input while animating
    
    // Ignore human input if it's AI turn
    const activePlayer = RuleEngine.getActivePlayer(this.state);
    if (activePlayer?.isAI) return;

    InputHandler.handleClick(
      x, 
      y, 
      this.state, 
      this.renderer,
      this.onDiceClick,
      this.onTokenClick
    );
  }

  private onDiceClick = () => {
    if (this.state.isRolling) return;
    if (this.state.hasRolled) return;

    // Start rolling animation
    this.state.isRolling = true;
    this.onStateChange({...this.state});

    setTimeout(() => {
      this.state.isRolling = false;
      RuleEngine.rollDice(this.state);
      
      // Check if they have ANY moves after rolling
      const postRollMovable = RuleEngine.getMovableTokens(this.state);
      if (postRollMovable.length === 0) {
        // Auto skip turn if no moves
        RuleEngine.nextTurn(this.state);
      } else {
        // We have 1 or more movable tokens.
        const activePlayer = RuleEngine.getActivePlayer(this.state);
        if (activePlayer && !activePlayer.isAI) {
          // Condition 1: Exactly 1 movable token
          // Condition 2: Multiple movable tokens, but ALL are in the home base (position -1)
          const allInBase = postRollMovable.every(t => t.position === -1);
          
          if (postRollMovable.length === 1 || allInBase) {
            this.autoMoveToken = postRollMovable[0];
            this.autoMoveTimer = 0;
          }
        }
      }
      
      this.onStateChange({...this.state});
    }, 800); // 800ms tumble animation
  }

  private onTokenClick = (token: Token) => {
    if (this.state.isRolling) return;
    if (!this.state.hasRolled) return;
    
    if (RuleEngine.canTokenMove(token, this.state.diceValue)) {
      RuleEngine.executeMove(this.state, token, this.state.diceValue, this.animEngine, () => {
        this.onStateChange({...this.state});
      });
    }
  }
}
