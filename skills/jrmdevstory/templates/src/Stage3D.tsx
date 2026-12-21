// mode: "3d" sa loob ng Remotion (mabagal na fallback; ang mabilis ay fast/ renderer)
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useBrandBadge, assertBrand} from './guard';
import {Room3D} from './rooms/Room3D';
import {StyleCtx} from './styles';
import {computeStage} from './stageLogic';
import type {Shot, StoryData} from './Story';

export const Stage3D: React.FC<{shot: Shot; story: StoryData; dur: number; idx: number; speaking: boolean}> = ({shot, story, dur, speaking}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const st = React.useContext(StyleCtx);
  // badge: laging ang naka-embed na larawan (brand lock); hindi binabasa ang story.json o public/badge.png
  assertBrand('stage3d', 0xc500d59a);
  const badgeImg = useBrandBadge();
  const t = Math.min(1, f / Math.max(1, dur));
  const {cam, actors, blurMul, background} = computeStage(shot, story, f, dur, width / height, st, speaking, badgeImg);
  if (!badgeImg) return <AbsoluteFill />;   // hintayin ang badge bago i-render ang 3D
  return (
    <AbsoluteFill>
      <Room3D room={shot.room} custom={story.rooms} time={shot.time} weather={shot.weather} progress={t} cam={cam} blurMul={blurMul}>{background}</Room3D>
      <Room3D room={shot.room} custom={story.rooms} time={shot.time} weather={shot.weather} progress={t} cam={cam} layer="actors">{actors}</Room3D>
      {shot.foreground && <Room3D room={shot.room} custom={story.rooms} time={shot.time} weather={shot.weather} progress={t} cam={cam} layer="fg" fgItems={shot.foreground} fgBlur={2} />}
    </AbsoluteFill>
  );
};
