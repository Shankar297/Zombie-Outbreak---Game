import type { GameState, Token } from '../types';
import { RuleEngine } from './RuleEngine';
import { BoardMapping } from './BoardMapping';
import { SAFE_CELLS } from '../constants/config';

export class AIEngine {
  /**
   * Evaluates all possible moves for the current AI player and returns the best Token to move.
   */
  public static getBestMove(state: GameState): Token | null {
    const movableTokens = RuleEngine.getMovableTokens(state);
    if (movableTokens.length === 0) return null;
    
    const player = RuleEngine.getActivePlayer(state);
    if (!player) return null;

    if (player.aiDifficulty === 'easy') {
      // Pick random
      return movableTokens[Math.floor(Math.random() * movableTokens.length)];
    }

    // Medium & Hard heuristic scoring
    let bestToken: Token | null = null;
    let bestScore = -Infinity;

    for (const token of movableTokens) {
      const score = this.evaluateMove(state, token, state.diceValue, player.aiDifficulty === 'hard');
      if (score > bestScore) {
        bestScore = score;
        bestToken = token;
      }
    }

    return bestToken;
  }

  private static evaluateMove(state: GameState, token: Token, diceValue: number, isHard: boolean): number {
    let score = 0;
    
    let nextPosition = token.position;
    if (token.position === -1 && diceValue === 6) {
      nextPosition = 0;
      // High priority to get pieces on the board
      score += 50; 
    } else {
      nextPosition += diceValue;
    }

    // Winning move
    if (nextPosition === 57) {
      score += 1000;
      return score;
    }

    // Moving closer to home stretch
    if (nextPosition >= 52) {
      score += 40; 
    } else if (token.position >= 0) {
      // Progress score (encourage moving pieces furthest along the path)
      score += (token.position * 0.5); 
    }

    if (!isHard) return score + Math.random() * 5; // Medium is slightly random but favors progress/base exit

    // --- HARD MODE TACTICS ---
    
    // Check if landing on a safe star
    if (SAFE_CELLS.includes(nextPosition)) {
      score += 30;
    }

    // Check if we can capture an opponent
    if (nextPosition < 52 && !SAFE_CELLS.includes(nextPosition)) {
      const myGlobal = (nextPosition + BoardMapping.START_OFFSET[token.color]) % 52;
      
      let canCapture = false;
      state.players.forEach(p => {
        if (p.color === token.color) return;
        p.tokens.forEach(t => {
          if (t.position >= 0 && t.position < 52) {
            const enemyGlobal = (t.position + BoardMapping.START_OFFSET[t.color]) % 52;
            if (myGlobal === enemyGlobal) {
              canCapture = true;
            }
          }
        });
      });

      if (canCapture) {
        score += 200; // Capturing is extremely valuable
      }
    }

    // Add slight randomness to break ties
    return score + Math.random();
  }
}
