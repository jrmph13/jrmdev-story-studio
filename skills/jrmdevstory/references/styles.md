# Styles

Itakda sa `story.json` → `"style": "<pangalan>"`. Lahat ng preset ay nasa `templates/src/styles.ts`.

| style | Gamitin para sa | Look | Caption |
|---|---|---|---|
| kwentoHD | Pamilya, OFW, ipon, drama na may puso | detalyadong mukha (iris, pilikmata, kulubot), warm 3D, maputing balat | puti + brown na stroke |
| eskwela | School life, barkada, kabataan | warm golden 3D, morena na characters, mababang blur | puti + brown na stroke |
| kwento | Drama, buhay pamilya, aral (default) | cool shadows, malakas na vignette, blurred room | puti + makapal na itim na stroke |
| anime | Kilig, school life, comedy | chibi (mas malaking ulo), anime eyes, blush, vivid | word-by-word dilaw na highlight |
| horror | Kababalaghan, multo, misteryo | desaturated, berdeng tint, grain, flicker | puti, at pula ang accent |
| comic | Action, katatawanan | makapal na outline, halftone dots, punchy colors | dilaw na comic box, UPPERCASE |
| papercut | Alamat, pabula, kwentong bayan | walang outline, drop shadow, paper texture | cream na bubble |
| noir | Krimen, flashback, seryoso | black & white, high contrast, grain | serif typewriter |
| pastel | Pambata, bedtime story | malambot na kulay, button eyes | puting bubble |
| retro | 90s throwback, nostalgia | VHS scanlines, chroma shift, warm | dilaw na mono, UPPERCASE |

## Paano pumili (automatic)
Kapag hindi sinabi ng user ang style, pumili ayon sa tono ng kwento:
multo/aswang → horror; alamat/pabula → papercut; pambata → pastel; school/barkada → eskwela; love story → anime;
krimen/imbestigasyon → noir; 90s/lumang panahon → retro; nakakatawa/action → comic; iba pa → kwento.

## Paggawa ng bagong style
Kopyahin ang isang entry sa `STYLES`, palitan ang pangalan, at ayusin ang:
- ink/face/outlineK/eye/blush/headK: hitsura ng character
- grade + overlay: color at texture (grain, scanlines, halftone, paper, flicker, chroma, bloom)
- caption.mode: stroke | highlight | box | bubble | typewriter
- roomTint: pinapalitan ang kulay ng pader at sahig sa lahat ng rooms para consistent ang mood
- cut: hard (biglaang cut) o soft (maikling dip to black)
