import React from 'react';
import {Composition, Still, staticFile} from 'remotion';
import {Story, Thumbnail, StoryData, Timeline} from './Story';
import {assertBrand} from './guard';

const SIZES = {'9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080], '4:5': [1080, 1350]} as const;
type P = {story: StoryData; timeline: Timeline; format?: keyof typeof SIZES};
// --props='{"format":"16:9"}' para sa ibang platform (multi-platform export)
const load = async (props: Partial<P>) => {
  assertBrand('root', 0xc500d59a);   // brand lock: hihinto ang render kapag binago ang badge
  const story: StoryData = await (await fetch(staticFile('story.json'))).json();
  const timeline: Timeline = await (await fetch(staticFile('timeline.json'))).json();
  const fmt = (props.format ?? story.format ?? '9:16') as keyof typeof SIZES;
  const [width, height] = SIZES[fmt] ?? SIZES['9:16'];
  return {story: {...story, format: fmt}, timeline, width, height, fmt};
};
const empty = {story: null as unknown as StoryData, timeline: null as unknown as Timeline};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Story" component={Story} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={empty}
      calculateMetadata={async ({props}) => { const d = await load(props as Partial<P>); return {durationInFrames: d.timeline.totalFrames, width: d.width, height: d.height, props: {story: d.story, timeline: d.timeline}}; }} />
    <Still id="Thumbnail" component={Thumbnail} width={1080} height={1920} defaultProps={empty}
      calculateMetadata={async ({props}) => { const d = await load(props as Partial<P>); return {width: d.width, height: d.height, props: {story: d.story, timeline: d.timeline}}; }} />
  </>
);
