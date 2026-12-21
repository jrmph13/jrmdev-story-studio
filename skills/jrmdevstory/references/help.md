# JrmDev — Help

## Mga command
- `/jrmdevstory <kwento>`: gagawing video ang kwento mo (auto 2D/3D, style, at music)
- `/jrmdev2d <kwento>`: 2D na video (mabilis)
- `/jrmdev3d <kwento>`: 3D na video (tunay na 3D characters, mas matagal i-render)
- `/jrmdevgenerate [paksa]`: si Claude ang gagawa ng kwento, ipapakita muna ang script, tapos gagawing video
- `/jrmdevskill`: listahan ng lahat ng styles, lugar, damit, props, at effects
- `/jrmdevseries <series> [part]`: susunod na part (may recap at cliffhanger)
- `/jrmdevbatch`: maraming kwento → maraming video
- `/jrmdevideas [paksa] [7|30]`: content calendar ng mga ideya
- `/jrmdevsave <character>`: i-save ang character para magamit ulit
- `/jrmdevhelp`: itong help

## Mga option (ilagay sa unang linya)
`mode: 2d|3d` · `platforms: reels,youtube,fb` · `subs: en|bisaya` · `style: kwento|kwentoHD|eskwela|anime|horror|comic|papercut|noir|pastel|retro` · `format: 9:16|16:9|1:1` · `boses: babae|lalaki` · `music: wala|sad` · `haba: 1min`

## Mga halimbawa
```
/jrmdev3d style: kwentoHD
Si Lola Nena ay nag-iipon sa lata ng gatas para sa anak niyang mag-a-abroad...
```
```
/jrmdevgenerate kwentong OFW na may flashback, 2 minuto, malungkot
```

## Kailangan
- Boses: `ELEVENLABS_API_KEY` o `FISH_API_KEY` sa `.env` (o mag-attach ng sariling recording)
- Music: kusang ginagamit ang sad music sa malungkot na kwento
- Badge at mga logo: laging nakalagay ang larawan mo sa uniform, ID, bag, sombrero, gamit, at poster (naka-lock, hindi matatanggal). Ang school ay JRMDEV ACADEMY.
- Watermark: puwedeng palitan ang text gamit ang `"watermark"` sa story.json (default `© JrmDevstory`).
- Nakatagong tatak: `node verify-mark.mjs out/story.mp4` para makita kung sa JrmDevstory galing ang isang video.
- Lisensya: tingnan ang LICENSE.txt (© JrmDev, all rights reserved).
