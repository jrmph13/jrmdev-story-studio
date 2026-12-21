import React from 'react';
import {AbsoluteFill, useVideoConfig, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import * as T from './textures';
import {Box, Item, ItemSpec, CLOCK} from './kit';
import {PRESETS} from './presets';
import {StyleCtx} from '../styles';
import {useBrandBadge} from '../guard';

export type RoomSpec = {
  size?: [number, number, number];                 // lapad, lalim, taas (m)
  wall: {color: string; finish?: 'paint' | 'concrete' | 'tiles' | 'bamboo' | 'plywood'; wainscot?: string; wainscotH?: number};
  floor: {finish: 'wood' | 'tiles' | 'checker' | 'concrete' | 'grass' | 'bamboo' | 'dirt' | 'sand'; color: string; color2?: string};
  ceiling?: boolean;
  outdoor?: boolean;
  windows?: {x: number; wall?: 'back' | 'left' | 'right'; w?: number; h?: number; sky?: 'day' | 'night'}[];
  doors?: {x: number; wall?: 'back' | 'left' | 'right'; color?: string}[];
  items: ItemSpec[];
  light: 'day' | 'night' | 'warm' | 'cold' | 'dim' | 'sunset' | 'golden';
};
export type CamOverride = {pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number; focus?: number};
export type Angle = 'front' | 'left' | 'right' | 'wide' | 'low' | 'high' | 'top' | 'dutch' | 'profileL' | 'profileR' | 'back' | 'establishing' | 'hands' | 'ots' | 'otsR' | 'pov';

const LIGHTS = {
  day: {amb: 0.55, key: '#FFF6E8', keyI: 2.2, fill: '#BFD8FF', bg: '#cfe6ff'},
  night: {amb: 0.22, key: '#9FB2FF', keyI: 0.8, fill: '#FFB86B', bg: '#0b1030'},
  warm: {amb: 0.45, key: '#FFD9A8', keyI: 1.8, fill: '#FFE6C8', bg: '#2a1d14'},
  cold: {amb: 0.4, key: '#CFE0FF', keyI: 1.6, fill: '#9FB2FF', bg: '#1a2030'},
  dim: {amb: 0.18, key: '#B8C4FF', keyI: 0.6, fill: '#5A6A9A', bg: '#0a0c14'},
  golden: {amb: 0.5, key: '#FFC27A', keyI: 3.2, fill: '#FFE6C0', bg: '#3a2414'},
  sunset: {amb: 0.4, key: '#FF9E5E', keyI: 2.0, fill: '#7A6BFF', bg: '#ff9e5e'},
};
const ANGLES: Record<Angle, {pos: [number, number, number]; look: [number, number, number]; fov: number}> = {
  front: {pos: [0, 1.35, 4.2], look: [0, 1.0, -1], fov: 40},
  left: {pos: [-2.2, 1.35, 3.8], look: [0.6, 1.0, -1.2], fov: 40},
  right: {pos: [2.2, 1.35, 3.8], look: [-0.6, 1.0, -1.2], fov: 40},
  wide: {pos: [0, 1.6, 5.6], look: [0, 0.95, -1], fov: 48},
  low: {pos: [0, 0.6, 3.8], look: [0, 1.6, -1], fov: 45},
  high: {pos: [0, 2.7, 4.4], look: [0, 0.6, -1], fov: 45},
  top: {pos: [0, 2.95, 2.2], look: [0, 0, 1.9], fov: 70},
  dutch: {pos: [-0.8, 0.5, 4.6], look: [0.4, 2.0, -1], fov: 55},
  profileL: {pos: [-3.4, 1.35, 1.2], look: [0, 1.0, -1], fov: 40}, profileR: {pos: [3.4, 1.35, 1.2], look: [0, 1.0, -1], fov: 40},
  back: {pos: [0.4, 1.5, -3.6], look: [0, 1.0, 1], fov: 42}, establishing: {pos: [0, 2.6, 8], look: [0, 1.0, -2], fov: 50},
  hands: {pos: [0, 1.6, 2.2], look: [0, 0.8, 0.8], fov: 40}, ots: {pos: [-0.6, 1.4, 4.2], look: [0, 1.0, -1], fov: 38},
  otsR: {pos: [0.6, 1.4, 4.2], look: [0, 1.0, -1], fov: 38}, pov: {pos: [0, 1.35, 3.6], look: [0, 1.1, -1], fov: 50},
};

const floorMap = (f: RoomSpec['floor']) =>
  f.finish === 'wood' ? T.woodPlanks(f.color, [4, 4]) : f.finish === 'tiles' ? T.tiles(f.color, f.color2 ?? f.color, [10, 10]) : f.finish === 'checker' ? T.tiles(f.color, f.color2 ?? '#333', [10, 10], true) : f.finish === 'bamboo' ? T.bamboo(f.color, [8, 2]) : f.finish === 'grass' || f.finish === 'dirt' || f.finish === 'sand' ? T.concrete(f.color, [6, 6]) : T.concrete(f.color, [4, 4]);
const wallMap = (w: RoomSpec['wall'], rep: [number, number]) => (w.finish === 'bamboo' ? T.bamboo(w.color, [rep[0] * 2, rep[1]]) : w.finish === 'plywood' ? T.plywood(w.color, rep) : w.finish === 'concrete' ? T.concrete(w.color, rep) : w.finish === 'tiles' ? T.tiles(w.color, w.color, rep) : T.paint(w.color, rep));

const Windowed: React.FC<{x: number; w: number; h: number; sky: 'day' | 'night'}> = ({x, w, h, sky}) => (
  <group position={[x, 1.65, 0.01]}>
    <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={sky === 'night' ? T.nightSky() : T.daySky()} toneMapped={false} /></mesh>
    {/* frame + grills */}
    <Box p={[0, h / 2 + 0.04, 0.04]} s={[w + 0.16, 0.08, 0.1]} c="#F2F2F2" />
    <Box p={[0, -h / 2 - 0.04, 0.06]} s={[w + 0.24, 0.08, 0.16]} c="#F2F2F2" />
    {[-1, 1].map((s) => <Box key={s} p={[s * (w / 2 + 0.04), 0, 0.04]} s={[0.08, h + 0.16, 0.1]} c="#F2F2F2" />)}
    <Box p={[0, 0, 0.04]} s={[0.05, h, 0.06]} c="#F2F2F2" />
    {Array.from({length: 4}).map((_, i) => <Box key={i} p={[0, -h / 2 + (h / 5) * (i + 1), 0.05]} s={[w, 0.02, 0.02]} c="#444" m={0.5} />)}
  </group>
);
const Door: React.FC<{x: number; color?: string}> = ({x, color = '#7A4A26'}) => (
  <group position={[x, 0, 0.02]}>
    <Box p={[0, 1.05, 0]} s={[0.95, 2.1, 0.05]} map={T.woodPlanks(color, [1, 2])} />
    <Box p={[0, 2.13, 0.02]} s={[1.08, 0.08, 0.08]} c="#5A3518" />
    {[-1, 1].map((s) => <Box key={s} p={[s * 0.52, 1.05, 0.02]} s={[0.06, 2.12, 0.08]} c="#5A3518" />)}
    <mesh position={[0.36, 1.0, 0.05]}><sphereGeometry args={[0.035, 12, 12]} /><meshStandardMaterial color="#C9A227" metalness={0.8} roughness={0.3} /></mesh>
  </group>
);

const Wall: React.FC<{spec: RoomSpec; w: number; h: number; side: 'back' | 'left' | 'right'}> = ({spec, w, h, side}) => {
  const wins = (spec.windows ?? []).filter((x) => (x.wall ?? 'back') === side);
  const doors = (spec.doors ?? []).filter((x) => (x.wall ?? 'back') === side);
  const wh = spec.wall.wainscotH ?? 1;
  return (
    <group>
      <mesh position={[0, h / 2, 0]} receiveShadow><planeGeometry args={[w, h]} /><meshStandardMaterial map={wallMap(spec.wall, [w / 3, h / 3])} roughness={0.9} /></mesh>
      {spec.wall.wainscot && <><Box p={[0, wh / 2, 0.02]} s={[w, wh, 0.04]} map={T.woodPlanks(spec.wall.wainscot, [w / 2, 1])} /><Box p={[0, wh + 0.02, 0.05]} s={[w, 0.05, 0.08]} c={new THREE.Color(spec.wall.wainscot).offsetHSL(0, 0, -0.1).getStyle()} /></>}
      <Box p={[0, 0.05, 0.02]} s={[w, 0.1, 0.03]} c="#3A2A1A" />
      {wins.map((x, i) => <Windowed key={i} x={x.x} w={x.w ?? 1.6} h={x.h ?? 1.2} sky={x.sky ?? 'day'} />)}
      {doors.map((x, i) => <Door key={i} x={x.x} color={x.color} />)}
    </group>
  );
};

export const RoomScene: React.FC<{spec: RoomSpec; dolly: number; angle: Angle; layer?: 'bg' | 'fg' | 'actors'; fgItems?: ItemSpec[]; aspect?: number; cam?: CamOverride; children?: React.ReactNode}> = ({spec, dolly, angle, layer = 'bg', fgItems = [], aspect, cam, children}) => {
  const [W, D, H] = spec.size ?? [10, 8, 3];
  const L = LIGHTS[spec.light] ?? LIGHTS.day;
  const A = cam ? {pos: cam.pos, look: cam.look, fov: cam.fov} : ANGLES[angle] ?? ANGLES.front;
  const dir = new THREE.Vector3(...A.look).sub(new THREE.Vector3(...A.pos)).normalize();
  const pos = new THREE.Vector3(...A.pos).addScaledVector(dir, dolly);
  return (
    <>
      <PerspCam pos={[pos.x, pos.y, pos.z]} look={A.look} fov={A.fov} roll={cam?.roll ?? 0} far={layer === 'actors' && cam?.focus ? cam.focus + 1.6 : 100} />
      {(layer === 'actors' || layer === 'bg') && children}
      {layer === 'bg' && <color attach="background" args={[spec.outdoor ? (spec.light === 'night' ? '#0b1030' : '#9ED3F5') : L.bg]} />}
      <hemisphereLight args={[L.fill, '#3a2a1a', L.amb]} />
      <directionalLight position={[3, 6, 5]} intensity={L.keyI} color={L.key} castShadow shadow-mapSize={[768, 768]} shadow-bias={-0.0005}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      {spec.light === 'golden' && <spotLight position={[-W / 2 + 0.2, 2.6, 0]} target-position={[1, 0, -1]} angle={0.9} penumbra={0.8} intensity={60} color="#FFB45E" castShadow />}
      <pointLight position={[0, H - 0.3, 0]} intensity={spec.light === 'night' || spec.light === 'warm' ? 6 : 3} color="#FFE2B8" distance={9} />
      {layer === 'fg' && fgItems.map((it, i) => {
        // camera-relative: at = [x sa screen (-1..1), layo mula camera sa metro]
        const fwd = new THREE.Vector3(dir.x, 0, dir.z).normalize();
        const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
        const hf = Math.atan(Math.tan((A.fov * Math.PI) / 360) * (aspect ?? 0.5625));
        const d = it.at[1];
        const wp = pos.clone().addScaledVector(fwd, d).addScaledVector(right, it.at[0] * d * Math.tan(hf));
        const yaw = (Math.atan2(-fwd.x, -fwd.z) * 180) / Math.PI;
        return <Item key={'fg' + i} spec={{...it, at: [wp.x, wp.z], rot: (it.rot ?? 0) + yaw}} />;
      })}
      {(layer === 'bg' || layer === 'actors') && <>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -D / 2 + 3]} receiveShadow>
        <planeGeometry args={[W * (spec.outdoor ? 4 : 1.6), D * (spec.outdoor ? 3 : 1) + 12]} />
        <meshStandardMaterial map={floorMap(spec.floor)} roughness={spec.floor.finish === 'tiles' ? 0.35 : 0.85} />
      </mesh>
      {!spec.outdoor && (
        <>
          <group position={[0, 0, -D + 3]}><Wall spec={spec} w={W} h={H} side="back" /></group>
          <group position={[-W / 2, 0, -D / 2 + 3]} rotation={[0, Math.PI / 2, 0]}><Wall spec={spec} w={D} h={H} side="left" /></group>
          <group position={[W / 2, 0, -D / 2 + 3]} rotation={[0, -Math.PI / 2, 0]}><Wall spec={spec} w={D} h={H} side="right" /></group>
          {spec.ceiling !== false && <mesh position={[0, H, -D / 2 + 3]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W, D]} /><meshStandardMaterial color="#F4F1EA" /></mesh>}
        </>
      )}
      {spec.items.map((it, i) => <Item key={i} spec={{...it, at: [it.at[0], it.at[1] - D + 3]}} />)}
      </>}
    </>
  );
};

// camera na sumusunod sa props (walang useFrame)
const PerspCam: React.FC<{pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number; far?: number}> = ({pos, look, fov, roll = 0, far = 100}) => {
  const {camera} = useThree();
  React.useLayoutEffect(() => {
    camera.position.set(...pos);
    (camera as THREE.PerspectiveCamera).fov = fov;
    camera.lookAt(...look);
    camera.rotateZ(roll);
    (camera as THREE.PerspectiveCamera).far = far;
    (camera as THREE.PerspectiveCamera).near = 0.05;
    camera.updateProjectionMatrix();
  }, [camera, pos[0], pos[1], pos[2], fov, look[0], look[1], look[2], roll, far]);
  return null;
};

export const resolveRoomSpec = (room: string, custom: Record<string, RoomSpec> | undefined, tint?: {wall: string; floor: string}, time?: string, weather?: string): RoomSpec => {
  let spec: RoomSpec = custom?.[room] ?? PRESETS[room] ?? PRESETS.classroom;
  if (tint) spec = {...spec, wall: {...spec.wall, color: tint.wall}, floor: {...spec.floor, color: tint.floor}};
  // oras at panahon: parehong lugar, ibang ilaw
  const light = (time ?? (weather === 'rain' ? 'cold' : undefined)) as RoomSpec['light'] | undefined;
  if (light) {
    const night = light === 'night' || light === 'dim';
    spec = {...spec, light, windows: spec.windows?.map((w) => ({...w, sky: night ? 'night' : 'day'}))};
  }
  return spec;
};
export const roomDepth = (room: string, custom?: Record<string, RoomSpec>) => ((custom?.[room] ?? PRESETS[room] ?? PRESETS.classroom).size ?? [10, 8, 3])[1];
export const Room3D: React.FC<{room: string; custom?: Record<string, RoomSpec>; progress: number; angle?: Angle; blurMul?: number; layer?: 'bg' | 'fg' | 'actors'; fgItems?: ItemSpec[]; fgBlur?: number; cam?: CamOverride; children?: React.ReactNode; time?: string; weather?: string}> = ({room, custom, progress, angle = 'front', blurMul = 1, layer = 'bg', fgItems, fgBlur = 0, cam, children, time, weather}) => {
  const st = React.useContext(StyleCtx);
  const {width, height} = useVideoConfig();
  const frame = useCurrentFrame();
  const brand = useBrandBadge();   // logo sa mga poster, bag, atbp.
  if (!cam) CLOCK.f = frame;  // 2D mode: orasan para sa gumagalaw na props
  const k = layer === 'bg' ? 0.5 : 1;
  const spec = resolveRoomSpec(room, custom, st.roomTint, time, weather);
  if (!brand) return <AbsoluteFill />;
  return (
    <AbsoluteFill style={{filter: `blur(${(layer === 'fg' ? fgBlur : layer === 'actors' ? 0 : st.roomBlur * blurMul) * (layer === 'bg' ? 0.5 : 1)}px)`, transform: `scale(${(layer === 'bg' ? 2 : 1) * 1.06})`, transformOrigin: layer === 'bg' ? '0 0' : '50% 50%', width: width * k, height: height * k}}>
      {/* bilis: kalahating resolution ang naka-blur na background (hindi halata dahil blurred) */}
      <ThreeCanvas width={Math.round(width * k)} height={Math.round(height * k)} shadows={layer !== 'bg' || k === 1} gl={{preserveDrawingBuffer: true, antialias: layer !== 'bg', alpha: true, powerPreference: 'high-performance'}}
        onCreated={({gl}) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.shadowMap.type = THREE.PCFShadowMap; }}>
        <RoomScene spec={spec} dolly={cam ? 0 : progress * 0.45} angle={angle} layer={layer} fgItems={fgItems} aspect={width / height} cam={cam}>{children}</RoomScene>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
