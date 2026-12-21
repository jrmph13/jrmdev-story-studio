# Characters

Isang `<Character>` SVG component (templates/src/characters/Character.tsx).

## Props
- hair: bun | bob | sidePart | short | oldSide | messy
- outfit: polkaRed | labCoat | greenShirt | navyToga | navySuit | apron | plain (+ outfitColor)
- expression: neutral | happy | smug | sad | worried | crying | angry | shocked
- talking, glasses, gradCap, medal, sweat, tears: boolean
- facing: front | left | right
- pose: idle | point | handsOnHips | shrug | holdItem | leanForward | wave | raiseHand | crossArms | phoneCall | facepalm | wipeTears | coverFace | scratchHead | thumbsUp | handOnChest | clap | pray | hug | reach | bow | cheer | jump | run | shiver (pareho na sa 2D at 3D)
- hold: book | phone | cup | bag | umbrella | letter | flower | microphone | ball | pencil | spoon | broom (gumagana na rin sa 2D)

## Expressions
| expr | Mata | Kilay | Bibig |
|---|---|---|---|
| neutral | itim na oval | patag | maikling linya |
| happy | ^ ^ | taas | bukas na D + pulang dila |
| smug | kalahating pikit | isang nakataas | tagilid na ngiti |
| sad | oval na mababa | / \ | baligtad na arko |
| worried | maliit na pupil | / \ | wavy + pawis |
| crying | pikit na arko | / \ | bukas na baligtad + luha |
| angry | oval | \ / | patag na linya ng ngipin |
| shocked | malaking bilog | mataas | O |

- May puting highlight ang mata (0.015H) sa kanang taas.
- Kilay: stroke na 0.03H, bilog ang dulo.
- Kurap: scaleY 1→0.1→1 sa 4 frames, tuwing 60–110 frames (seeded bawat character).

## Facing
Sa left/right, inililipat ang features ng 0.12H papunta sa direksyon at lumalabas ang tainga sa kabilang gilid.

## Cast rules
- 3–6 na character, iba-iba ang silhouette (buhok + kulay ng damit)
- Matanda: oldSide na buhok + glasses
- Bida na umasenso: navyToga + gradCap + medal sa twist scene
