import {createContext} from 'react';
// Style presets. Pumili sa story.json: "style": "kwento" | "anime" | "horror" | "comic" | "papercut" | "noir" | "pastel" | "retro"
export type CaptionMode = 'stroke' | 'highlight' | 'box' | 'bubble' | 'typewriter';
export type StyleDef = {
  label: string;
  faceStyle?: 'simple' | 'detailed';
  ink: string; face: string; outlineK: number;           // outline = H * outlineK
  eye: 'dot' | 'anime' | 'button';
  blush: boolean; headK: number;                          // headK > 1 = chibi
  shadowUnderChar: boolean;
  roomBlur: number; roomTint?: {wall: string; floor: string};
  grade: {saturate: number; contrast: number; brightness: number; tint: string; tintAlpha: number; vignette: number; grayscale?: number; sepia?: number};
  overlay: ('grain' | 'scanlines' | 'halftone' | 'paper' | 'flicker' | 'chroma' | 'bloom')[];
  caption: {mode: CaptionMode; font: string; size: number; color: string; stroke: string; accent: string; upper: boolean; top: number; bg?: string};
  cut: 'hard' | 'soft';
};

const SANS = "Montserrat, 'Arial Black', sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const MONO = "'Courier New', monospace";

export const STYLES: Record<string, StyleDef> = {
  kwento: {
    label: 'Kwento (default)', ink: '#111', face: '#F4F4F2', outlineK: 0.035, eye: 'dot', blush: false, headK: 1, shadowUnderChar: false,
    roomBlur: 9, grade: {saturate: 0.85, contrast: 1.05, brightness: 1, tint: '#2B2A6B', tintAlpha: 0.22, vignette: 0.65},
    overlay: ['bloom'], cut: 'hard',
    caption: {mode: 'stroke', font: SANS, size: 66, color: '#fff', stroke: '#000', accent: '#fff', upper: false, top: 0.58},
  },
  kwentoHD: {
    label: 'Kwento HD (detalyadong mukha, warm 3D)', faceStyle: 'detailed', ink: '#3A2418', face: '#F3E6E6', outlineK: 0.028, eye: 'dot', blush: true, headK: 1.15, shadowUnderChar: true,
    roomBlur: 3, grade: {saturate: 1.05, contrast: 1.03, brightness: 1.03, tint: '#FFB27A', tintAlpha: 0.08, vignette: 0.35},
    overlay: ['bloom'], cut: 'hard',
    caption: {mode: 'stroke', font: SANS, size: 64, color: '#fff', stroke: '#2A1A12', accent: '#FFD23F', upper: false, top: 0.6},
  },
  eskwela: {
    label: 'Eskwela 3D (warm cinematic)', faceStyle: 'detailed', ink: '#3A2418', face: '#C98A55', outlineK: 0.03, eye: 'dot', blush: false, headK: 1.1, shadowUnderChar: true,
    roomBlur: 3.5, grade: {saturate: 1.08, contrast: 1.04, brightness: 1.02, tint: '#FF9A3C', tintAlpha: 0.1, vignette: 0.4},
    overlay: ['bloom'], cut: 'hard',
    caption: {mode: 'stroke', font: SANS, size: 64, color: '#fff', stroke: '#3A2418', accent: '#FFD23F', upper: false, top: 0.6},
  },
  anime: {
    label: 'Chibi anime', ink: '#2A1B3D', face: '#FFF1E6', outlineK: 0.028, eye: 'anime', blush: true, headK: 1.25, shadowUnderChar: true,
    roomBlur: 6, roomTint: {wall: '#FBE3EE', floor: '#E8B98A'},
    grade: {saturate: 1.2, contrast: 1.05, brightness: 1.04, tint: '#FF7AB6', tintAlpha: 0.08, vignette: 0.35},
    overlay: ['bloom'], cut: 'soft',
    caption: {mode: 'highlight', font: SANS, size: 70, color: '#fff', stroke: '#2A1B3D', accent: '#FFE14D', upper: false, top: 0.6},
  },
  horror: {
    label: 'Horror / kababalaghan', ink: '#050505', face: '#D9DED6', outlineK: 0.04, eye: 'dot', blush: false, headK: 1, shadowUnderChar: true,
    roomBlur: 10, roomTint: {wall: '#4A5148', floor: '#2E2A26'},
    grade: {saturate: 0.35, contrast: 1.25, brightness: 0.8, tint: '#0F3B2A', tintAlpha: 0.35, vignette: 0.9},
    overlay: ['grain', 'flicker'], cut: 'hard',
    caption: {mode: 'stroke', font: SANS, size: 64, color: '#F2F2F2', stroke: '#000', accent: '#D21F1F', upper: false, top: 0.6},
  },
  comic: {
    label: 'Comic / manga', ink: '#000', face: '#FFFFFF', outlineK: 0.06, eye: 'dot', blush: false, headK: 1, shadowUnderChar: false,
    roomBlur: 3, grade: {saturate: 1.35, contrast: 1.2, brightness: 1.02, tint: '#FFD23F', tintAlpha: 0.06, vignette: 0.25},
    overlay: ['halftone'], cut: 'hard',
    caption: {mode: 'box', font: "'Arial Black', Impact, sans-serif", size: 58, color: '#000', stroke: '#000', accent: '#E8283C', upper: true, top: 0.6, bg: '#FFE14D'},
  },
  papercut: {
    label: 'Paper cut-out', ink: '#3B2A20', face: '#FFF7EA', outlineK: 0.0, eye: 'button', blush: true, headK: 1.05, shadowUnderChar: true,
    roomBlur: 2, roomTint: {wall: '#E9D8BE', floor: '#C49A6C'},
    grade: {saturate: 0.95, contrast: 1, brightness: 1.03, tint: '#C8893C', tintAlpha: 0.12, vignette: 0.4},
    overlay: ['paper'], cut: 'soft',
    caption: {mode: 'bubble', font: SANS, size: 56, color: '#3B2A20', stroke: '#3B2A20', accent: '#C8502A', upper: false, top: 0.62, bg: '#FFF7EA'},
  },
  noir: {
    label: 'Noir / black & white', ink: '#000', face: '#EDEDED', outlineK: 0.04, eye: 'dot', blush: false, headK: 1, shadowUnderChar: true,
    roomBlur: 8, grade: {saturate: 0, contrast: 1.35, brightness: 0.95, tint: '#000', tintAlpha: 0, vignette: 0.85, grayscale: 1},
    overlay: ['grain'], cut: 'hard',
    caption: {mode: 'typewriter', font: SERIF, size: 58, color: '#fff', stroke: '#000', accent: '#fff', upper: false, top: 0.62},
  },
  pastel: {
    label: 'Pastel / pambata', ink: '#5B4B8A', face: '#FFFDF8', outlineK: 0.03, eye: 'button', blush: true, headK: 1.15, shadowUnderChar: true,
    roomBlur: 5, roomTint: {wall: '#DDF3F5', floor: '#FBD6C4'},
    grade: {saturate: 0.9, contrast: 0.95, brightness: 1.08, tint: '#B9A7FF', tintAlpha: 0.1, vignette: 0.15},
    overlay: [], cut: 'soft',
    caption: {mode: 'bubble', font: SANS, size: 60, color: '#5B4B8A', stroke: '#5B4B8A', accent: '#FF8FB1', upper: false, top: 0.62, bg: '#FFFFFF'},
  },
  retro: {
    label: 'Retro VHS 90s', ink: '#1A1A1A', face: '#F6EBDC', outlineK: 0.035, eye: 'dot', blush: false, headK: 1, shadowUnderChar: false,
    roomBlur: 6, roomTint: {wall: '#E8C9A0', floor: '#7A4E2D'},
    grade: {saturate: 1.1, contrast: 1.1, brightness: 1, tint: '#FF7B00', tintAlpha: 0.1, vignette: 0.55, sepia: 0.25},
    overlay: ['scanlines', 'chroma', 'grain'], cut: 'hard',
    caption: {mode: 'stroke', font: MONO, size: 60, color: '#FFF36B', stroke: '#000', accent: '#FFF36B', upper: true, top: 0.6},
  },
};

export const getStyle = (name?: string) => STYLES[name ?? 'kwento'] ?? STYLES.kwento;
export const StyleCtx = createContext<StyleDef>(STYLES.kwento);
