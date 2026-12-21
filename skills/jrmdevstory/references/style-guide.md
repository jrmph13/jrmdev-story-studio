# Style Guide

## Canvas
- 1080x1920, 30fps. Safe area: 80px sa gilid, 200px sa taas at baba.
- Character nasa gitna; sa CU, ang mata ay nasa ~35–40% ng taas.

## Palette
| Gamit | Hex |
|---|---|
| Mukha | #F4F4F2 |
| Outline | #111111 |
| Buhok | #141218 (matanda: #BDBDBD) |
| Tainga | #C79A6B |
| Polka dress | #D7261E + tuldok #F2C14E |
| Navy toga/suit | #1E2A5A |
| Lab coat | #F7F7F7 + asul na kurbata #1F5FBF |
| Green shirt | #2E9E6A |
| Kahoy | #8B5A2B / #A86B3C |
| Pader | #E9E6EF (cool) / #F3E7D3 (warm) |
| Gabi | #0E1640 |
| Pawis/luha | #6EC6FF |
| Ginto | #F2C230 |

## Proporsyon (H = diameter ng ulo)
- Katawan: 0.75H lapad × 1.1H taas, radius 0.15H
- Binti 0.9H, braso 0.7H (2 segment), stroke 0.045H
- Kamay: bilog 0.09H; sapatos: oval 0.18×0.08H
- Outline 0.035H

## Layer order at post
1. Room (three.js), blur 6–14px (depth of field)
2. Characters (matalas)
3. Foreground props, blur 8px
4. Grade: saturate(.85) contrast(1.05) + asul na multiply overlay (#2B2A6B, 18%)
5. Vignette: radial(transparent 45% → rgba(0,0,0,.65))
6. Edge blur: blurred copy na naka-mask sa 10% ng gilid
7. Bloom: blurred na kopya ng highlights, screen, 25%
8. Watermark: 22px, puti 40%, sa itaas ng caption
9. Captions

## Shots
- CU: ulo at balikat, scale 1.8
- MS: baywang pataas, scale 1.25
- FS: buong katawan, scale 1.0
- WS: grupo na 3–6, mula sa likod ng mesa
- Ritmo: CU → CU (kausap) → MS → CU…, at WS para sa bagong lugar
