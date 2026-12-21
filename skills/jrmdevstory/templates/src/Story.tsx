import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing} from 'remotion';
import {noise2D} from '@remotion/noise';
import {Character, CharProps} from './characters/Character';
import {SeatBack, FrontProp, SeatType, FrontType, TableItem} from './characters/Props2D';
import {Room3D, RoomSpec, Angle, resolveRoomSpec} from './rooms/Room3D';
import {BRAND_WATERMARK_DEFAULT} from './brand';
import {HiddenMark} from './mark';
import {Captions, Word} from './components/Captions';
import {Post} from './components/Post';
import {Particles, ParticleType} from './components/Particles';
import {InfoCard, Info} from './components/InfoCard';
import {FlashbackFrame, FlashbackKind, flashbackFilter, TimeLabel, TitleCard, ChatOverlay, ChatMsg} from './components/Overlays';
import type {ItemSpec} from './rooms/kit';
import {StyleCtx, getStyle} from './styles';
import {Stage3D} from './Stage3D';

export type ShotChar = Partial<CharProps> & {id: string; pos?: number; at?: [number, number]; face?: number; moveTo?: [number, number]; seat?: SeatType; front?: FrontType; items?: TableItem[]};
export type ShotFront = {type: FrontType; items?: TableItem[]; width?: number};
export type Shot = {
  text: string; room: string; shot: 'CU' | 'MS' | 'FS' | 'WS'; angle?: Angle;
  chars: ShotChar[];
  front?: ShotFront;   // isang 2D mesa/counter sa harap ng lahat (hal. hapag-kainan)
  foreground?: ItemSpec[]; // 3D props na NASA HARAP ng characters (world coords, z≈2.5–3.5 = malapit sa camera)
  particles?: ParticleType;
  speaker?: string;     // sino ang nagsasalita (cast id o 'narrator'); kusang nagla-lip-flap at ibang boses
  sub?: string;         // pangalawang subtitle (hal. English) para sa linya
  ambient?: string;     // ambient sound (rain, night, street, classroom, market, wind, crowd, fan); default ayon sa room
  time?: 'day' | 'night' | 'sunset' | 'golden' | 'dim' | 'warm' | 'cold';  // override ng ilaw ng lugar
  extras?: number;      // bilang ng extra na tao sa likod (3D ambience)
  move?: 'pushIn' | 'pullOut' | 'pan' | 'track' | 'orbit' | 'crane' | 'static';  // galaw ng camera (3D)
  weather?: 'rain' | 'snow' | 'clear';
  info?: Info;          // info card na may animated na bilang
  flashback?: FlashbackKind | true;  // alaala: sepia | bw | dream | vhs
  timeLabel?: string;   // hal. "10 taon ang nakaraan…"
  card?: {title: string; subtitle?: string; color?: string};  // chapter/title card (buong screen)
  chat?: {name: string; msgs: ChatMsg[]};  // text messages sa phone
  object?: {type: string; text?: string; color?: string; count?: number; on?: 'table' | 'floor'; extra?: string[]}; // close-up ng gamit
  fx?: 'zoomPunch' | 'whip' | 'fadeBlack' | 'shake' | 'flash' | null;
  sfx?: 'whoosh' | 'pop' | 'ding' | 'boom' | 'heartbeat' | 'riser' | null;
};
export type StoryData = {
  title: string; mode?: '2d' | '3d'; prerendered?: boolean; shotsDir?: string; subs?: boolean; ambientVolume?: number;
  series?: {name: string; part: number; total?: number}; voice?: string; watermark?: string; style?: string; format?: '9:16' | '16:9' | '1:1' | '4:5'; music?: string; musicVolume?: number; musicStart?: number; thumbShot?: number;
  cast: Record<string, Partial<CharProps>>; rooms?: Record<string, RoomSpec>; shots: Shot[];
};
export type Timeline = {fps: number; totalFrames: number; shots: {i: number; from: number; dur: number; words: Word[]}[]};

const AMBIENT_BY_ROOM: Record<string, string> = {classroom: 'classroom', hallway: 'classroom', canteen: 'crowd', schoolyard: 'crowd', court: 'crowd',
  kalsada: 'street', palengke: 'market', bahayKuboYard: 'night', sariSari: 'street', salaPinoy: 'fan', kusinaPinoy: 'fan', livingXmas: 'fan', bedroom: 'fan', jail: 'wind', office: 'fan', harapNgSchool: 'crowd', karinderya: 'crowd', plaza: 'crowd', barangay: 'street', beach: 'wind', computerShop: 'fan',
  labasNgBahay: 'street', kalyeBahayan: 'street', kwartoPinoy: 'fan', salaDetalyado: 'fan'};
const SHOT_SCALE = {CU: 1.8, MS: 1.25, FS: 1.0, WS: 0.85};
const HEAD_Y = {CU: 0.395, MS: 0.375, FS: 0.333, WS: 0.395}; // bahagi ng taas ng frame
const DEFAULT_ANGLE: Record<Shot['shot'], Angle> = {CU: 'front', MS: 'front', FS: 'wide', WS: 'wide'};

const ShotView: React.FC<{shot: Shot; story: StoryData; dur: number; idx: number; words: Word[]; from: number; thumb?: boolean}> = ({shot: shotIn, story, dur, idx, words, from, thumb}) => {
  let shot = shotIn;
  // ulan: nakikitang patak lang kapag nasa labas; sa loob, tunog ng ulan at madilim na ilaw lang
  const outdoor = !!resolveRoomSpec(shot.room ?? 'classroom', story.rooms).outdoor;
  if (shot.weather === 'rain' && !shot.particles && outdoor) shot = {...shot, particles: 'rain'};
  if (shot.weather === 'snow' && !shot.particles) shot = {...shot, particles: 'snow'};
  const fbKind = shot.flashback ? (shot.flashback === true ? 'sepia' : shot.flashback) : null;
  const prevFb = idx > 0 && !!story.shots[idx - 1]?.flashback, nextFb = !!story.shots[idx + 1]?.flashback;
  if (shot.card) return <AbsoluteFill><TitleCard {...shot.card} /></AbsoluteFill>;
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const st = React.useContext(StyleCtx);
  const k = Math.min(width, height) / 1080;
  const s0 = SHOT_SCALE[shot.shot];
  let scale = interpolate(f, [0, dur], [s0, s0 * 1.08]);
  let tx = interpolate(f, [0, dur], [0, idx % 2 ? 20 : -20]);
  let ty = 0;
  if (shot.fx === 'zoomPunch') scale *= interpolate(f, [0, 6], [1, 1.25], {extrapolateRight: 'clamp', easing: Easing.out(Easing.exp)});
  if (shot.fx === 'whip') tx += interpolate(f, [0, 6], [width, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  if (shot.fx === 'shake' && f < 10) { tx += noise2D('sx' + idx, f / 2, 0) * 12; ty += noise2D('sy' + idx, 0, f / 2) * 12; }
  const flash = shot.fx === 'zoomPunch' || shot.fx === 'flash' ? interpolate(f, [0, 4], [shot.fx === 'flash' ? 0.8 : 0.3, 0], {extrapolateRight: 'clamp'}) : 0;
  const black = shot.fx === 'fadeBlack' ? interpolate(f, [0, 10], [1, 0], {extrapolateRight: 'clamp'}) : 0;
  const soft = st.cut === 'soft' ? interpolate(f, [0, 5], [0.6, 0], {extrapolateRight: 'clamp'}) : 0;
  const chars = shot.chars ?? [];
  const n = chars.length;
  const abs = from + f;
  const speaking = words.some((w) => abs >= w.s && abs <= w.e);
  // speaker: kusang talking ang nagsasalitang character
  const chars0 = (shot.chars ?? []).map((c) => (shot.speaker && c.id === shot.speaker ? {...c, talking: true} : c));
  shot = {...shot, chars: chars0};
  const angle = shot.angle ?? DEFAULT_ANGLE[shot.shot];

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: fbKind ? flashbackFilter(fbKind) : undefined}}>
      <Post>
        {story.mode === '3d' ? (
          <AbsoluteFill style={{transform: `translate(${tx * 0.3}px, ${ty}px) scale(${scale / s0})`}}>
            {story.prerendered
              ? (thumb ? <Img src={staticFile(`${story.shotsDir ?? 'shots'}/shot_${idx}.jpg`)} style={{width: '100%', height: '100%'}} /> : <OffthreadVideo src={staticFile(`${story.shotsDir ?? 'shots'}/shot_${idx}.mp4`)} muted style={{width: '100%', height: '100%'}} />)
              : <Stage3D shot={shot} story={story} dur={dur} idx={idx} speaking={speaking} />}
          </AbsoluteFill>
        ) : <>
        <Room3D room={shot.room} custom={story.rooms} time={shot.time} weather={shot.weather} progress={f / dur} angle={angle} blurMul={shot.shot === 'CU' ? 1.3 : 0.8} />
        <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${scale})`, transformOrigin: '50% 40%'}}>
          {(() => {
            const placed = chars.map((c, i) => {
              const base = story.cast[c.id] ?? {};
              const gap = (shot.shot === 'WS' ? 290 : 380) * k;
              const spread = c.pos !== undefined ? c.pos * width * 0.5 : n > 1 ? (i - (n - 1) / 2) * gap : 0;
              const H = (shot.shot === 'WS' ? 260 : 300) * k;
              const sits = !!c.seat || (c.pose ?? '').startsWith('sit');
              const pose = sits && !(c.pose ?? '').startsWith('sit') ? 'sit' : c.pose;
              return {c, base, x: width / 2 + spread, y: height * HEAD_Y[shot.shot] + (sits ? H * 0.3 : 0), H, pose, i};
            });
            const H0 = placed[0]?.H ?? 300 * k, y0 = placed[0]?.y ?? height * 0.4;
            return (
              <svg width={width} height={height} style={{position: 'absolute', overflow: 'visible'}}>
                {placed.map((p) => p.c.seat && <SeatBack key={'s' + p.i} type={p.c.seat} x={p.x} y={p.y} H={p.H} />)}
                <g>
                  {placed.map((p) => (
                    <Character key={p.c.id + p.i} {...(p.base as CharProps)} {...p.c} pose={p.pose as CharProps['pose']} seed={p.c.id} phase={p.i * 7}
                      talking={!!p.c.talking && speaking} x={p.x} y={p.y} size={p.H} />
                  ))}
                </g>
                {placed.map((p) => p.c.front && <FrontProp key={'f' + p.i} type={p.c.front} items={p.c.items} x={p.x} y={p.y} H={p.H} />)}
                {shot.front && <FrontProp type={shot.front.type} items={shot.front.items} width={shot.front.width ? shot.front.width * width : undefined} x={width / 2} y={y0} H={H0} />}
              </svg>
            );
          })()}
        </AbsoluteFill>
        {shot.foreground && <Room3D room={shot.room} custom={story.rooms} time={shot.time} weather={shot.weather} progress={f / dur} angle={angle} layer="fg" fgItems={shot.foreground} fgBlur={shot.shot === 'CU' ? 2 : 1} />}
        </>}
        {shot.particles && <Particles type={shot.particles} seed={'s' + idx} />}
      </Post>
      </AbsoluteFill>
      {fbKind && <FlashbackFrame kind={fbKind} first={!prevFb} last={!nextFb} dur={dur} />}
      {shot.timeLabel && <TimeLabel text={shot.timeLabel} />}
      {shot.chat && <ChatOverlay name={shot.chat.name} msgs={shot.chat.msgs} dur={dur} />}
      {shot.info && <InfoCard info={shot.info} />}
      {shot.sub && story.subs !== false && <SubLine text={shot.sub} />}
      {shot.sfx && <Audio src={staticFile(`sfx/${shot.sfx}.mp3`)} volume={0.6} />}
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(black, soft * 0.5)}} />
    </AbsoluteFill>
  );
};

export const Story: React.FC<{story: StoryData; timeline: Timeline}> = ({story, timeline}) => {
  if (!story || !timeline) return <AbsoluteFill style={{background: '#111'}} />;
  const allWords = timeline.shots.flatMap((s) => s.words);
  return (
    <StyleCtx.Provider value={getStyle(story.style)}>
      <AbsoluteFill style={{background: '#000'}}>
        {timeline.shots.map((t) => (
          <Sequence key={t.i} from={t.from} durationInFrames={t.dur}>
            <ShotView shot={story.shots[t.i]} story={story} dur={t.dur} idx={t.i} words={t.words} from={t.from} />
          </Sequence>
        ))}
        <Captions words={allWords} watermark={story.watermark ?? BRAND_WATERMARK_DEFAULT} />
        <HiddenMark />   {/* nakatagong tatak na JrmDevstory (brand lock) */}
        <Audio src={staticFile('voice.mp3')} />
        {timeline.shots.map((t) => { const sh = story.shots[t.i]; const amb = sh.ambient ?? (sh.weather === 'rain' ? 'rain' : AMBIENT_BY_ROOM[sh.room]); if (!amb || amb === 'none' || sh.card) return null;
          return <Sequence key={'amb' + t.i} from={t.from} durationInFrames={t.dur}><Audio src={staticFile(`amb/${amb}.mp3`)} loop volume={(fr) => (story.ambientVolume ?? 0.18) * Math.min(1, fr / 8, (t.dur - fr) / 8)} /></Sequence>; })}
        {story.music && (
          <Sequence from={timeline.shots[story.musicStart ?? 0]?.from ?? 0}>
          <Audio src={staticFile(story.music)} loop
            volume={(fr0) => {
              const fr = fr0 + (timeline.shots[story.musicStart ?? 0]?.from ?? 0);
              // fade in/out + auto-ducking: humihina habang may nagsasalita
              const base = story.musicVolume ?? 0.22;
              const fade = Math.min(1, fr0 / 30, Math.max(0, (timeline.totalFrames - fr) / 45));
              // malambot na ducking: unti-unting hihina bago magsalita, unti-unting lalakas pagkatapos
              let gap = 999;
              for (const w of allWords) { const d = fr < w.s ? w.s - fr : fr > w.e ? fr - w.e : 0; if (d < gap) gap = d; if (!gap) break; }
              const duck = gap <= 4 ? 0.3 : gap >= 16 ? 1 : 0.3 + (0.7 * (gap - 4)) / 12;
              return base * fade * duck;
            }} />
          </Sequence>
        )}
      </AbsoluteFill>
    </StyleCtx.Provider>
  );
};

// Thumbnail: unang shot na may malaking title
export const Thumbnail: React.FC<{story: StoryData; timeline: Timeline}> = ({story, timeline}) => {
  if (!story) return null;
  const st = getStyle(story.style);
  const heroIdx0 = story.thumbShot;
  const hero = (story.thumbShot !== undefined ? story.shots[story.thumbShot] : undefined) ?? story.shots.find((s) => s.shot === 'CU' && !s.card && !s.object) ?? story.shots.find((s) => !s.card) ?? story.shots[0];
  return (
    <StyleCtx.Provider value={st}>
      <AbsoluteFill>
        <ShotView shot={{...hero, fx: null, sfx: null}} story={story} dur={60} idx={Math.max(0, story.shots.indexOf(hero))} words={[]} from={0} thumb />
        <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: '18%'}}>
          <div style={{fontFamily: st.caption.font, fontWeight: 800, fontSize: 96, lineHeight: 1.05, color: st.caption.accent === '#fff' ? '#FFE14D' : st.caption.accent, textAlign: 'center', padding: '0 60px', WebkitTextStroke: '24px #000', paintOrder: 'stroke fill', textTransform: 'uppercase'}}>{story.title}</div>
        </AbsoluteFill>
      </AbsoluteFill>
    </StyleCtx.Provider>
  );
};

// pangalawang subtitle (hal. English) sa ilalim ng caption
const SubLine: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: '69%', width: '100%', textAlign: 'center', padding: '0 80px', boxSizing: 'border-box', opacity: op}}>
        <span style={{fontFamily: "Montserrat, Arial, sans-serif", fontWeight: 700, fontSize: 36, color: '#FFE9A8', background: 'rgba(0,0,0,0.55)', padding: '6px 16px', borderRadius: 10, lineHeight: 1.5, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}}>{text}</span>
      </div>
    </AbsoluteFill>
  );
};
