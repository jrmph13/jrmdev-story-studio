<div align="center">

<img src="skills/jrmdevstory/docs/banner.png" alt="JrmDev: paste a story, get a finished animated video" width="100%" />

# JrmDev Skills PH

### Paste a story. Get a finished animated video.

**10 Claude skills that turn a Tagalog, Taglish or English story into a ready-to-post animated video.**

<img src="skills/jrmdevstory/docs/badges/claude.svg" alt="Claude Skills" />
<img src="skills/jrmdevstory/docs/badges/remotion.svg" alt="Made with Remotion" />
<img src="skills/jrmdevstory/docs/badges/threejs.svg" alt="three.js" />
<img src="skills/jrmdevstory/docs/badges/react.svg" alt="React 18" />
<img src="skills/jrmdevstory/docs/badges/license.svg" alt="License: All rights reserved" />
<br>
<img src="skills/jrmdevstory/docs/badges/version.svg" alt="10 skills" />
<img src="skills/jrmdevstory/docs/badges/lang.svg" alt="Tagalog, Taglish, English" />
<img src="skills/jrmdevstory/docs/badges/formats.svg" alt="Formats" />

**Made by Jhames Rhonnielle Martin (JrmDev)**

</div>

> [!IMPORTANT]
> **Do not modify.** Changing, editing, rebranding, or removing any part of these skills is not allowed
> without written permission from Jhames Rhonnielle Martin. The only thing you may change is the visible
> watermark text. See [LICENSE.txt](LICENSE.txt).

---

## 📑 Table of contents

- [What it does](#-what-it-does)
- [How it works](#-how-it-works)
- [Features](#-features)
- [Gallery](#-gallery)
- [Commands](#-commands)
- [Quick start](#-quick-start)
- [Options](#%EF%B8%8F-options)
- [Styles](#-styles)
- [What you get](#-what-you-get)
- [Tech stack](#%EF%B8%8F-tech-stack)
- [APIs and services](#-apis-and-services)
- [Requirements](#-requirements)
- [FAQ](#-faq)
- [Credits](#-credits)
- [License](#-license)

---

## 🎬 What it does

You write the story. JrmDev picks 2D or 3D, the style, the places and the music, then builds the whole
video: characters that talk with their own voices, captions in sync with the voice, sound effects,
camera moves, a thumbnail, and a caption for your post.

```
/jrmdevstory
Si Lola Nena ay nag-iipon sa lata ng gatas para sa anak niyang mag-a-abroad...
```

➡️ `story.mp4` + `thumbnail.png` + `caption.txt`

---

## 🔄 How it works

<div align="center">
<img src="skills/jrmdevstory/docs/pipeline.png" alt="Story, script, voice, scenes, sound, export" width="100%" />
</div>

1. **Story:** paste your story, or let `/jrmdevgenerate` write one.
2. **Script:** Claude splits it into shots with a strong hook, the cast, places, poses and camera.
3. **Voice:** each character gets their own AI voice, timed word by word.
4. **Scenes:** characters are animated in 2D or 3D rooms, holding props, sitting, walking and talking.
5. **Sound:** captions, sound effects, ambient sound and music that ducks under the voice.
6. **Export:** you get the MP4, a thumbnail and a post caption.

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🧍 Characters
- **2D** storybook characters or **true 3D** toon characters with cel shading
- **20 expressions**, from happy to sobbing with flowing tears
- Detailed **3D hair**, outfits, accessories, glasses, beards
- Hands that **hold** things: phone, cup, book, bag, umbrella and more
- Sitting at desks and tables, walking, running, hugging

</td>
<td width="50%" valign="top">

### 🏫 Filipino places
- **School:** classroom, hallway, canteen, principal's office, court
- **Home:** sala, kusina, kwarto, bahay kubo yard
- **Outside:** kalsada, palengke, plaza, barangay, beach, karinderya
- **Vehicles:** jeepney, tricycle, pedicab, bus, taxi and more
- Day, night, sunset, rain and snow

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🎙️ Voice and sound
- **AI voiceover** with ElevenLabs or Fish Audio
- A **different voice per character** (lola, lolo, bata, teen) plus narrator
- Automatic **lip-flap** while a character talks
- Sound effects, ambient sound, and music that **ducks under the voice**

</td>
<td width="50%" valign="top">

### 🎥 Storytelling tools
- **Hook optimizer** with three versions of the first line
- **Flashbacks** (sepia, black and white, dream, VHS) with time labels
- **Chapter cards**, **text-message** scenes, animated **info cards**
- **Series mode** with recap and cliffhanger
- Camera shots, angles and transitions picked per scene

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📱 Made for posting
- **9:16, 16:9, 1:1, 4:5** from one story
- Captions in sync with the voice, plus **English or Bisaya** subtitles
- Thumbnail with a big title
- Post caption with hook, teaser, hashtags and title

</td>
<td width="50%" valign="top">

### ⚡ Workflow
- **Generate mode:** Claude writes an original story for you
- **Batch mode:** many videos at once
- **Content calendar:** 7 or 30 days of ideas
- **Character library:** save characters and bring them back
- Fast hybrid 3D renderer

</td>
</tr>
</table>

---

## 🖼️ Gallery

<div align="center">

| | |
|:---:|:---:|
| <img src="skills/jrmdevstory/docs/scenes.jpg" width="420" /><br>**Scenes in 2D and 3D** | <img src="skills/jrmdevstory/docs/styles.jpg" width="420" /><br>**Styles** |
| <img src="skills/jrmdevstory/docs/eskwela.jpg" width="420" /><br>**Eskwela (3D school)** | <img src="skills/jrmdevstory/docs/places.jpg" width="420" /><br>**3D places** |
| <img src="skills/jrmdevstory/docs/expressions.jpg" width="420" /><br>**Expressions** | <img src="skills/jrmdevstory/docs/hair.jpg" width="420" /><br>**Detailed 3D hair** |
| <img src="skills/jrmdevstory/docs/flashback-chat.jpg" width="420" /><br>**Flashbacks and text messages** | <img src="skills/jrmdevstory/docs/vehicles.jpg" width="420" /><br>**Vehicles** |

<img src="skills/jrmdevstory/docs/house.jpg" width="860" /><br>**Filipino homes**

</div>

---

## 🧰 Commands

| Command | What it does |
|:---|:---|
| `/jrmdevstory <story>` | 🎬 **Main skill.** Turns your story into a video and picks 2D or 3D, style and music for you. |
| `/jrmdev2d <story>` | 🖍️ Always 2D: fast, storybook look. |
| `/jrmdev3d <story>` | 🧊 Always true 3D: any camera angle, sitting, walking. |
| `/jrmdevgenerate [topic]` | ✍️ Claude writes an original story (hook, conflict, flashback, twist, lesson) and makes the video. |
| `/jrmdevseries <series> [part]` | 📺 Next part of a series, with a recap, the same cast and places, and a cliffhanger. |
| `/jrmdevbatch <stories>` | 📦 Many videos at once. |
| `/jrmdevideas [topic] [7\|30]` | 🗓️ A 7-day or 30-day content calendar of story ideas. |
| `/jrmdevsave <character>` | 💾 Saves a character to the library for later stories. |
| `/jrmdevskill` | 📚 Catalog of styles, places, outfits, hair, props, vehicles and effects. |
| `/jrmdevhelp` | ❓ All commands, options and examples. |

> [!NOTE]
> `jrmdevstory` is the engine. The other nine skills are shortcuts that load it. The plugin installs all 10 at once.

---

## 🚀 Quick start

**1. Install**

- **Plugin (recommended):** add `jrmdev-story-studio-plugin.zip` as a plugin in Claude. All 10 skills
  install together.
- **Skills one by one:** upload `jrmdevstory.skill` first, then the other nine `.skill` files, in the
  Skills section of Claude's settings.

**2. Add a voice key** (or attach your own recording)

```env
ELEVENLABS_API_KEY=your-key
# or
FISH_API_KEY=your-key
```

**3. Tell your story**

```
/jrmdev3d style: kwentoHD
Si Lola Nena ay nag-iipon sa lata ng gatas para sa anak niyang mag-a-abroad...
```

```
/jrmdevgenerate kwentong OFW na may flashback, 2 minuto, malungkot
```

**4. Export on your own computer** (optional)

```bash
node export.mjs          # full quality
node export.mjs draft    # quick half-resolution preview
```

---

## ⚙️ Options

Put options on the first line of any command.

| Option | Values | Default |
|:---|:---|:---|
| `mode` | `2d`, `3d` | picked from the story |
| `style` | see [Styles](#-styles) | picked from the story |
| `format` | `9:16`, `16:9`, `1:1`, `4:5` | `9:16` |
| `platforms` | `reels`, `youtube`, `fb` | `reels` (9:16) |
| `subs` | `en`, `bisaya`, `wala` | off |
| `boses` | `babae`, `lalaki` | picked per character |
| `music` | `wala`, `sad` | picked from the mood |
| `haba` | `1min`, `3min` | about 1 to 2 minutes |

---

## 🎨 Styles

| Style | Best for | Look |
|:---|:---|:---|
| `kwento` | Drama, family life, life lessons (default) | Cool shadows, strong vignette, blurred room |
| `kwentoHD` | Family, OFW, savings, heartfelt drama | Detailed faces, warm 3D |
| `eskwela` | School life, barkada, youth | Warm golden 3D, cinematic |
| `anime` | Kilig, school life, comedy | Chibi heads, anime eyes, vivid colors |
| `horror` | Kababalaghan, ghosts, mystery | Desaturated, green tint, grain, flicker |
| `comic` | Action, comedy | Thick outlines, halftone dots, punchy colors |
| `papercut` | Alamat, fables, folk tales | Paper texture, drop shadows, no outlines |
| `noir` | Crime, flashbacks, serious stories | Black and white, high contrast, grain |
| `pastel` | Kids, bedtime stories | Soft colors, button eyes |
| `retro` | 90s throwback, nostalgia | VHS scanlines, warm tones |

---

## 📦 What you get

| File | Description |
|:---|:---|
| `out/story.mp4` | The finished video (plus extra formats when you ask for them) |
| `out/thumbnail.png` | Thumbnail with a big title from the most emotional shot |
| `caption.txt` | Post caption: hook, teaser lines, call to action, hashtags and title |

---

## 🛠️ Tech stack

<div align="center">

<img src="skills/jrmdevstory/docs/badges/tile-claude.svg" alt="Claude" />
<img src="skills/jrmdevstory/docs/badges/tile-remotion.svg" alt="Remotion" />
<img src="skills/jrmdevstory/docs/badges/tile-three.svg" alt="three.js" />
<img src="skills/jrmdevstory/docs/badges/tile-react.svg" alt="React" />
<img src="skills/jrmdevstory/docs/badges/tile-ts.svg" alt="TypeScript" />
<br>
<img src="skills/jrmdevstory/docs/badges/tile-node.svg" alt="Node.js" />
<img src="skills/jrmdevstory/docs/badges/tile-py.svg" alt="Python" />
<img src="skills/jrmdevstory/docs/badges/tile-ff.svg" alt="FFmpeg" />
<img src="skills/jrmdevstory/docs/badges/tile-el.svg" alt="ElevenLabs" />
<img src="skills/jrmdevstory/docs/badges/tile-fish.svg" alt="Fish Audio" />

</div>

| Layer | Built with |
|:---|:---|
| Skills and story logic | Claude Skills (`SKILL.md`, references, scripts) |
| Video engine | Remotion 4 + React 18 + TypeScript |
| 3D characters and rooms | three.js with React Three Fiber, toon shading and outlines |
| Fast 3D renderer | Headless Chrome + three.js, piped to FFmpeg |
| Voice and timing | Python scripts for TTS and word alignment |
| Audio | Generated SFX and ambient sound, music auto-ducking |

---

## 🔌 APIs and services

| Service | Used for | Needed? |
|:---|:---|:---|
| <img src="skills/jrmdevstory/docs/badges/elevenlabs.svg" alt="ElevenLabs" /> | AI voiceover, a different voice per character | One voice service, or your own recording |
| <img src="skills/jrmdevstory/docs/badges/fishaudio.svg" alt="Fish Audio" /> | AI voiceover (alternative) | Optional |
| <img src="skills/jrmdevstory/docs/badges/claude.svg" alt="Claude" /> | Runs the skills, writes and stages the story | Yes |
| <img src="skills/jrmdevstory/docs/badges/ffmpeg.svg" alt="FFmpeg" /> | Encoding the fast 3D shots | For 3D export on your PC |

```env
# .env
ELEVENLABS_API_KEY=your-key   # optional ELEVENLABS_VOICE_ID
FISH_API_KEY=your-key         # optional FISH_REFERENCE_ID
```

---

## 🧩 Requirements

| For | You need |
|:---|:---|
| Making videos with Claude | The JrmDev skills installed in Claude |
| Voiceover | An ElevenLabs or Fish Audio API key, or your own recording |
| Exporting on your PC | Node.js 18 or newer |
| Fast 3D rendering on your PC | ffmpeg (a graphics card makes it faster) |

---

## 💬 FAQ

<details>
<summary><b>Do I need to know how to code?</b></summary>
<br>
No. You paste a story and Claude does the rest. Exporting on your own computer is one command.
</details>

<details>
<summary><b>Which languages can I write in?</b></summary>
<br>
Tagalog, Taglish or English. Subtitles can be added in English or Bisaya.
</details>

<details>
<summary><b>Can I use my own voice or music?</b></summary>
<br>
Yes. Attach a voice recording or a song, and JrmDev uses it instead.
</details>

<details>
<summary><b>2D or 3D?</b></summary>
<br>
2D is faster and great for drama and storytelling. 3D gives real camera angles, sitting, walking and
detailed rooms. Leave it out and JrmDev picks for you.
</details>

<details>
<summary><b>Can I change the watermark?</b></summary>
<br>
Yes. Set <code>"watermark"</code> in <code>story.json</code>. It is the only part you may change.
</details>

<details>
<summary><b>Can I share or sell these skills?</b></summary>
<br>
No. Copying, redistributing, selling or rebranding them needs written permission from
Jhames Rhonnielle Martin. You may post the videos you make.
</details>

---

## 🙌 Credits

<div align="center">

<img src="skills/jrmdevstory/docs/logo.png" width="96" />

**Created and maintained by Jhames Rhonnielle Martin (JrmDev)**

Built with [Remotion](https://www.remotion.dev), [three.js](https://threejs.org) and [React](https://react.dev).

</div>

---

## 📜 License

**Copyright © 2026 Jhames Rhonnielle Martin (JrmDev). All rights reserved.**

You may use these skills to make videos and post them, and change the visible watermark text.
Changing, editing, copying, redistributing, selling, rebranding, or removing any part of these skills
is not allowed without written permission from Jhames Rhonnielle Martin.
See [LICENSE.txt](LICENSE.txt) for the full terms.

<div align="center">
<br>
<sub>Made with ❤️ in the Philippines by <b>JrmDev</b></sub>
</div>
