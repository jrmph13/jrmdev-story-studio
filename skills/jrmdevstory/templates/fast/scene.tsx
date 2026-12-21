// Mabilis na 3D renderer (walang Remotion): parehong stage logic, 3 WebGL pass + composite na may DOF blur
import React from 'react';
import * as THREE from 'three';
import {createRoot, events, extend} from '@react-three/fiber';
import {RoomScene, resolveRoomSpec} from '../src/rooms/Room3D';
import {computeStage} from '../src/stageLogic';
import {getStyle} from '../src/styles';
import type {StoryData, Timeline} from '../src/Story';
import {loadBrandBadge} from '../src/brand';
import {assertBrand} from '../src/guard';
extend(THREE as any);

let W = 1080, H = 1920;
const S: {story?: StoryData; tl?: Timeline; badge: HTMLImageElement | null} = {badge: null};
type R = {root: ReturnType<typeof createRoot>; canvas: HTMLCanvasElement};
const mk = (w: number, h: number, shadows: boolean, aa: boolean): R => {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
  const root = createRoot(canvas);
  root.configure({events, size: {width: w, height: h, top: 0, left: 0}, dpr: 1, frameloop: 'never', shadows, legacy: true,
    gl: {preserveDrawingBuffer: true, antialias: aa, alpha: true, powerPreference: 'high-performance'},
    onCreated: ({gl}) => { THREE.ColorManagement.enabled = true; gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.type = THREE.PCFShadowMap; gl.setClearColor(0x000000, 0); }});
  return {root, canvas};
};
let bg: R, act: R, fg: R, out: HTMLCanvasElement, ctx: CanvasRenderingContext2D;
const draw = (r: R, el: React.ReactElement) => { const store: any = r.root.render(el); const st = store.getState(); st.gl.render(st.scene, st.camera); };

(window as any).setup = async (story: StoryData, tl: Timeline, w: number, h: number) => {
  S.story = story; S.tl = tl; W = w; H = h;
  bg = mk(Math.round(W / 2), Math.round(H / 2), false, false);   // naka-blur kaya kalahating resolution
  act = mk(W, H, true, true);
  fg = mk(W, H, false, true);
  out = document.createElement('canvas'); out.width = W; out.height = H; ctx = out.getContext('2d')!;
  assertBrand('fast', 0xc500d59a);
  S.badge = await loadBrandBadge();
  if (!S.badge) throw new Error('JrmDevstory: hindi ma-load ang badge.');   // laging ang naka-embed na badge (brand lock)
  return true;
};

(window as any).renderFrame = (i: number, f: number) => {
  const story = S.story!, tl = S.tl!, shot = story.shots[i], t = tl.shots.find((x) => x.i === i)!;
  const st = getStyle(story.style);
  const abs = t.from + f;
  const speaking = t.words.some((w) => abs >= w.s && abs <= w.e);
  const shotS = {...shot, chars: (shot.chars ?? []).map((c) => (shot.speaker && c.id === shot.speaker ? {...c, talking: true} : c))};
  const {cam, actors, blurMul, background} = computeStage(shotS, story, f, t.dur, W / H, st, speaking, S.badge);
  const spec = resolveRoomSpec(shot.room, story.rooms, st.roomTint, shot.time, shot.weather);
  draw(bg, <RoomScene spec={spec} dolly={0} angle="front" layer="bg" cam={cam} aspect={W / H}>{background}</RoomScene>);
  draw(act, <RoomScene spec={spec} dolly={0} angle="front" layer="actors" cam={cam} aspect={W / H}>{actors}</RoomScene>);
  ctx.clearRect(0, 0, W, H);
  ctx.filter = `blur(${st.roomBlur * blurMul}px)`;
  const m = W * 0.03; ctx.drawImage(bg.canvas, -m, -m * H / W, W + 2 * m, H + 2 * m * H / W);
  ctx.filter = 'none';
  ctx.drawImage(act.canvas, 0, 0);
  if (shot.foreground) {
    draw(fg, <RoomScene spec={spec} dolly={0} angle="front" layer="fg" fgItems={shot.foreground} cam={cam} aspect={W / H} />);
    ctx.filter = 'blur(2px)'; ctx.drawImage(fg.canvas, 0, 0); ctx.filter = 'none';
  }
  return out.toDataURL('image/jpeg', 0.9);
};
(window as any).ready = true;
