export interface LudoTheme {
  id: string;
  name: string;
  red: { base: string; light: string; dark: string };
  green: { base: string; light: string; dark: string };
  yellow: { base: string; light: string; dark: string };
  blue: { base: string; light: string; dark: string };
  board: string;
  boardBorder: string;
  cellBorder: string;
  safeStar: string;
}

export const THEMES: Record<string, LudoTheme> = {
  classic: {
    id: 'classic',
    name: 'Classic Ludo',
    red: { base: '#ef4444', light: '#fca5a5', dark: '#b91c1c' },
    green: { base: '#22c55e', light: '#86efac', dark: '#15803d' },
    yellow: { base: '#eab308', light: '#fef08a', dark: '#a16207' },
    blue: { base: '#3b82f6', light: '#93c5fd', dark: '#1d4ed8' },
    board: '#f8fafc',
    boardBorder: '#334155',
    cellBorder: '#cbd5e1',
    safeStar: '#64748b'
  },
  neon: {
    id: 'neon',
    name: 'Cyber Neon',
    red: { base: '#ff0055', light: '#ff6699', dark: '#990033' },
    green: { base: '#00ff66', light: '#66ff99', dark: '#009933' },
    yellow: { base: '#ffff00', light: '#ffff66', dark: '#999900' },
    blue: { base: '#00ffff', light: '#66ffff', dark: '#009999' },
    board: '#0f172a',
    boardBorder: '#000000',
    cellBorder: '#1e293b',
    safeStar: '#f8fafc'
  },
  pastel: {
    id: 'pastel',
    name: 'Soft Pastel',
    red: { base: '#ffb3ba', light: '#ffc9cf', dark: '#ff8a95' },
    green: { base: '#baffc9', light: '#d4ffdc', dark: '#9ef5b1' },
    yellow: { base: '#ffffba', light: '#ffffd4', dark: '#ffefa1' },
    blue: { base: '#bae1ff', light: '#d4ebff', dark: '#a1d4ff' },
    board: '#ffffff',
    boardBorder: '#e2e8f0',
    cellBorder: '#f1f5f9',
    safeStar: '#94a3b8'
  }
};
