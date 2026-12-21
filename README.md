# JrmDev Skills

**Paste a story, get a finished animated video.**
Made by **Jhames Rhonnielle Martin (JrmDev)**.

> **Do not modify.** Changing, editing, rebranding, or removing any part of these skills or their
> branding is not allowed without written permission from Jhames Rhonnielle Martin.
> The only thing you may change is the visible watermark text. See [LICENSE.txt](LICENSE.txt).

JrmDev is a set of 10 Claude skills that turn a story written in Tagalog, Taglish or English into a
complete short video: 2D or true 3D toon characters, detailed Filipino places (school, house, street),
AI voiceover with a different voice per character, captions synced to the voice, sound effects, music,
a thumbnail, and a ready-to-post caption.

---

## Commands

| Command | What it does |
|---|---|
| `/jrmdevstory <story>` | Main skill. Turns your story into a video, picking 2D or 3D, style and music automatically. |
| `/jrmdev2d <story>` | Same, always in 2D (fast, storybook look). |
| `/jrmdev3d <story>` | Same, always in true 3D (any camera angle, sitting, walking). |
| `/jrmdevgenerate [topic]` | Claude writes an original story (hook, conflict, flashback, twist, lesson) and makes the video. |
| `/jrmdevseries <series> [part]` | Makes the next part of a series, with a recap, the same cast and places, and a cliffhanger. |
| `/jrmdevbatch <stories>` | Makes many videos at once from several stories. |
| `/jrmdevideas [topic] [7\|30]` | A 7-day or 30-day content calendar of story ideas. |
| `/jrmdevsave <character>` | Saves a character to the library so it can return in later stories. |
| `/jrmdevskill` | Shows the catalog: styles, places, outfits, hair, props, vehicles and effects. |
| `/jrmdevhelp` | Shows all commands, options and examples. |

`jrmdevstory` is the engine; the other nine are shortcuts that load it.

## Options

Put options on the first line of any command:

```
mode: 2d|3d   style: kwento|kwentoHD|eskwela|anime|horror|comic|papercut|noir|pastel|retro
format: 9:16|16:9|1:1|4:5   platforms: reels,youtube,fb   subs: en|bisaya|wala
boses: babae|lalaki   music: wala|sad   haba: 1min|3min
```

Example:

```
/jrmdev3d style: kwentoHD
Si Lola Nena ay nag-iipon sa lata ng gatas para sa anak niyang mag-a-abroad...
```

## Installation

1. Install **jrmdevstory.skill** first, then the other nine `.skill` files, from the Skills section of
   Claude's settings. The nine shortcut skills need jrmdevstory to work.
2. For voiceover, have an **ElevenLabs** or **Fish Audio** API key ready (`ELEVENLABS_API_KEY` or
   `FISH_API_KEY` in a `.env` file), or attach your own voice recording.
3. To export on your own computer: install **Node.js 18 or newer**. The fast 3D renderer also needs
   **ffmpeg**. Then run `node export.mjs` inside the exported project folder (see its README).

## Output

- `out/story.mp4`: the video (plus other formats when requested)
- `out/thumbnail.png`: thumbnail with a large title
- `caption.txt`: post caption with hook, teaser, hashtags and title

## Branding and protection

Every video carries the JrmDev branding. It is built into the code and cannot be switched off:

- The owner's badge/photo on uniform patches and school IDs (2D and 3D)
- Logos on bags, backpacks, hats, laptops, phone cases, mugs, notebooks, books and umbrellas
- Posters and banners with the logo on school and house walls; the school is always **JRMDEV ACADEMY**
- A hidden "JrmDevstory" mark inside the video frames (check with `node verify-mark.mjs video.mp4`)
- "Created by JrmDev" in the video file's metadata
- "Gawa ng JrmDevstory" as the last line of every caption

**Only the visible watermark text can be changed** (`"watermark"` in `story.json`, default `© JrmDevstory`).

Setup, rendering and packing run an integrity check and stop if the branding, the license or the lock
rules are changed, and Claude is instructed to refuse requests to remove or replace them. This stops
prompt tricks and casual edits; it is not a guarantee against someone who rewrites all the code.

## Credits

Created and maintained by **Jhames Rhonnielle Martin (JrmDev)**.
Built with Remotion, three.js and React.

## License

Copyright (c) 2026 Jhames Rhonnielle Martin (JrmDev). All rights reserved.
You may use these skills to make and post videos, and change the visible watermark text.
Changing, editing, copying, redistributing, selling, rebranding, or removing the branding is not
allowed without written permission from Jhames Rhonnielle Martin. See **LICENSE.txt** for the full terms.
