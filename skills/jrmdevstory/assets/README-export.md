# Paano i-export ang video sa sarili mong PC

## Kailangan (isang beses lang i-install)
1. **Node.js 18 o mas bago**: https://nodejs.org (piliin ang LTS)
2. Internet (para sa unang `npm install`)

Hindi na kailangan ng hiwalay na ffmpeg o Chrome dahil kasama na ito sa Remotion.
Para sa 3D, mas mabilis kung may graphics card (GPU) ang PC mo.

## I-export (isang command lang)
1. I-extract ang zip sa isang folder.
2. Buksan ang terminal sa folder na iyon:
   - **Windows**: buksan ang folder sa File Explorer, i-type ang `cmd` sa address bar, at pindutin ang Enter
   - **Mac**: right-click sa folder → "New Terminal at Folder"
3. Patakbuhin:
```
node export.mjs
```
Sa unang takbo, mag-i-install muna ito ng kailangan (ilang minuto). Pagkatapos, lalabas sa folder na `out/` ang:
- `out/story.mp4`: ang video
- `out/thumbnail.png`: ang thumbnail

Ang `caption.txt` ay ang caption para sa post.

## Iba pang opsyon
- Mabilis na preview (kalahating resolution): `node export.mjs draft`
- Tingnan o i-edit sa browser bago i-export: `npx remotion studio`
- Palitan ang teksto, damit, at lugar: i-edit ang `public/story.json`
- Palitan ang music: palitan ang `public/music.mp3`
- Palitan ang watermark text: i-edit ang `"watermark"` sa `public/story.json`
- Ang badge, mga logo, JRMDEV ACADEMY, nakatagong tatak, at "Created by JrmDev" ay naka-lock at hindi mapapalitan (tingnan ang `LICENSE.txt`). Kapag binago ang mga ito, hindi magre-render ang video.
- Tingnan ang nakatagong tatak: `node verify-mark.mjs out/story.mp4`

## Kapag may error
- "node is not recognized": hindi pa naka-install ang Node.js, o i-restart muna ang PC.
- Puting o itim na 3D: subukan ulit gamit ang `node export.mjs` sa PC na may updated na graphics driver.
