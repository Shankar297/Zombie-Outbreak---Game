import type { GameState, Token } from '../types';
import type { Renderer } from './Renderer';

export class InputHandler {
  public static handleClick(
    x: number, 
    y: number, 
    state: GameState, 
    renderer: Renderer,
    onDiceClick: () => void,
    onTokenClick: (token: Token) => void
  ) {
    const offsets = renderer.getOffsets();
    const cellSize = renderer.getCellSize();
    const canvasSize = renderer.getCanvasSize();

    // Adjust x,y to board space
    const boardX = x - offsets.x;
    const boardY = y - offsets.y;

    // Check if clicked in board bounds
    if (boardX < 0 || boardX > canvasSize || boardY < 0 || boardY > canvasSize) return;

    // Check Dice click (center 2x2 cells)
    const cx = canvasSize / 2;
    const cy = canvasSize / 2;
    const diceSize = cellSize * 2;
    if (
      boardX >= cx - diceSize/2 && 
      boardX <= cx + diceSize/2 && 
      boardY >= cy - diceSize/2 && 
      boardY <= cy + diceSize/2
    ) {
      onDiceClick();
      return;
    }

    // Check Token click
    // A token is clicked if distance to its center is < cellSize/2
    const sqRadius = (cellSize * 0.5) * (cellSize * 0.5);

    // Prioritize movable tokens from the current player
    const activePlayer = state.players.find(p => p.color === state.currentTurn);
    if (!activePlayer) return;

    for (const token of activePlayer.tokens) {
      const tx = token.visualX * cellSize + cellSize / 2;
      const ty = token.visualY * cellSize + cellSize / 2;
      
      const dx = boardX - tx;
      const dy = boardY - ty;
      
      if (dx * dx + dy * dy <= sqRadius) {
        onTokenClick(token);
        return;
      }
    }
  }
}
