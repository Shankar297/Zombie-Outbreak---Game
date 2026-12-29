export interface ColorDef {
  id: string;
  name: string;
  hex: string;
}

export const PRIMARY_COLORS: ColorDef[] = [
  { id: 'red', name: 'Red', hex: '#FF0000' },
  { id: 'orange', name: 'Orange', hex: '#FFA500' },
  { id: 'yellow', name: 'Yellow', hex: '#FFFF00' },
  { id: 'green', name: 'Green', hex: '#008000' },
  { id: 'blue', name: 'Blue', hex: '#0000FF' },
  { id: 'indigo', name: 'Indigo', hex: '#4B0082' },
  { id: 'violet', name: 'Violet', hex: '#EE82EE' },
];

export const EXTENDED_COLORS: ColorDef[] = [
  { id: 'pink', name: 'Pink', hex: '#FFC0CB' },
  { id: 'brown', name: 'Brown', hex: '#A52A2A' },
  { id: 'black', name: 'Black', hex: '#000000' },
  { id: 'white', name: 'White', hex: '#FFFFFF' },
  { id: 'gray', name: 'Gray', hex: '#808080' },
  { id: 'skyblue', name: 'Sky Blue', hex: '#87CEEB' },
  { id: 'limegreen', name: 'Lime Green', hex: '#32CD32' },
  { id: 'purple', name: 'Purple', hex: '#800080' },
  { id: 'teal', name: 'Teal', hex: '#008080' },
  { id: 'gold', name: 'Gold', hex: '#FFD700' },
  { id: 'silver', name: 'Silver', hex: '#C0C0C0' },
];

export const COLOR_DICTIONARY: ColorDef[] = [
  ...PRIMARY_COLORS,
  ...EXTENDED_COLORS,
  { id: 'lightgreen', name: 'Light Green', hex: '#90EE90' },
  { id: 'plum', name: 'Plum', hex: '#DDA0DD' },
  { id: 'peach', name: 'Peach', hex: '#FFE5B4' },
  { id: 'lavender', name: 'Lavender', hex: '#E6E6FA' },
  { id: 'coralpink', name: 'Coral Pink', hex: '#F08080' },
  { id: 'coral', name: 'Coral', hex: '#FF7F50' },
];

export function hexToRgb(hex: string) {
  const c = hex.startsWith('#') ? hex.substring(1) : hex;
  const rgb = parseInt(c, 16);
  return {
    r: (rgb >> 16) & 0xff,
    g: (rgb >>  8) & 0xff,
    b: (rgb >>  0) & 0xff,
  };
}

export function getNearestColorName(hex: string): string {
  const exact = COLOR_DICTIONARY.find(c => c.hex.toLowerCase() === hex.toLowerCase());
  if (exact) return exact.name;

  try {
    const target = hexToRgb(hex);
    let minDistance = Infinity;
    let nearestName = 'Unknown';

    for (const color of COLOR_DICTIONARY) {
      const cRgb = hexToRgb(color.hex);
      const dist = Math.sqrt(
        Math.pow(target.r - cRgb.r, 2) +
        Math.pow(target.g - cRgb.g, 2) +
        Math.pow(target.b - cRgb.b, 2)
      );
      if (dist < minDistance) {
        minDistance = dist;
        nearestName = color.name;
      }
    }
    return nearestName;
  } catch (e) {
    return 'Color';
  }
}

export interface MixRule {
  c1: string;
  c2: string;
  resultHex: string;
  resultName: string;
}

export const MIXING_RULES: MixRule[] = [
  { c1: 'Red', c2: 'Yellow', resultHex: '#FFA500', resultName: 'Orange' },
  { c1: 'Blue', c2: 'Yellow', resultHex: '#008000', resultName: 'Green' },
  { c1: 'Red', c2: 'Blue', resultHex: '#800080', resultName: 'Purple' },
  { c1: 'Red', c2: 'White', resultHex: '#FFC0CB', resultName: 'Pink' },
  { c1: 'Black', c2: 'White', resultHex: '#808080', resultName: 'Gray' },
  { c1: 'Blue', c2: 'White', resultHex: '#87CEEB', resultName: 'Sky Blue' },
  { c1: 'Green', c2: 'White', resultHex: '#90EE90', resultName: 'Light Green' },
  { c1: 'Red', c2: 'Orange', resultHex: '#FF7F50', resultName: 'Coral' },
  { c1: 'Purple', c2: 'White', resultHex: '#E6E6FA', resultName: 'Lavender' },
  { c1: 'Orange', c2: 'White', resultHex: '#FFE5B4', resultName: 'Peach' },
];

export function mixColors(c1Name: string, c2Name: string): { hex: string, name: string } | null {
  const rule = MIXING_RULES.find(r => 
    (r.c1 === c1Name && r.c2 === c2Name) || 
    (r.c1 === c2Name && r.c2 === c1Name)
  );
  if (rule) return { hex: rule.resultHex, name: rule.resultName };
  return null;
}
