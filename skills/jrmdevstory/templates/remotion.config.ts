import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setChromiumOpenGlRenderer('angle');
// brand lock: "Created by JrmDev" sa metadata ng bawat mp4 (kahit sa `npx remotion render`)
const BRAND_METADATA = {artist: 'JrmDev', copyright: '(c) JrmDev. All rights reserved.', comment: 'Created by JrmDev | JrmDevstory'};
Config.setMetadata(BRAND_METADATA);
