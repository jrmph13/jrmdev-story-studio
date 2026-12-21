// Pangalang kulay ng balat at buhok (puwede ring hex)
export const SKIN: Record<string, string> = {
  porselana: '#F7E9E4', maputi: '#F1E2DA', mestiza: '#EBCDB9', light: '#E8C4A8', kayumanggi: '#D9A578',
  morena: '#C98A55', moreno: '#B87A48', tan: '#A86E40', tsokolate: '#8A5530', maitim: '#6B3F22', deep: '#4E2C17',
};
export const HAIR: Record<string, string> = {
  itim: '#141218', jetBlack: '#0B0A0D', darkBrown: '#2A1A12', brown: '#4A2E1C', chestnut: '#6B3E26', auburn: '#8A3A22',
  honey: '#B07A3A', blonde: '#D9B45A', platinum: '#E8E0C8', ash: '#8A8A86', gray: '#9A9A9A', white: '#E6E6E6',
  burgundy: '#6E1F2E', red: '#B8322A', pink: '#E87AA6', purple: '#6A4AA8', blue: '#2F5DA8', green: '#2E7D5A',
};
export const skinOf = (v?: string) => (v ? SKIN[v] ?? v : undefined);
export const hairOf = (v?: string) => (v ? HAIR[v] ?? v : undefined);
