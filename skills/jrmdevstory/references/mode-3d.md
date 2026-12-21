# Mode 3D: tunay na 3D toon characters

Files: `src/characters/Character3D.tsx`, `src/Stage3D.tsx`

## Paano gumagana
- Character: sphere na ulo (r 0.28m) na may canvas-texture na mukha (parehong expressions ng 2D, may kurap at lip-flap), capsule na katawan na may decal (uniform, ID lace na may pangalan, patch, polka, coat), stick limbs na may IK-style targets, at 3D na buhok (spiky, buzz, bun, bob, sidePart, oldSide, braids, ponytail, messy) + headband at gradCap.
- Toon: MeshToonMaterial (3-step gradient) + inverted-hull outline gamit ang ink color ng style.
- DOF trick: 2 canvas. Una ang buong room na naka-blur. Pangalawa ang parehong scene pero naka-clip sa `focus + 1.6m` (matalas ang malapit). Kaya natatakpan nang tama ng mga desk ang characters.
- Camera: awtomatikong naka-frame sa characters ayon sa shot (CU/MS/FS/WS) at angle.

## Shot fields (3D)
```json
{"room": "classroom", "shot": "MS", "angle": "left",
 "chars": [
   {"id": "juan", "pose": "wave", "expression": "happy", "at": [0.5, 5.0], "face": -20},
   {"id": "ben", "seat": "schoolChair", "pose": "sitWrite", "front": "studentTable", "items": ["notebook", "pencil"]},
   {"id": "bea", "pose": "walk", "at": [-2, 6], "moveTo": [0, 5]}
 ]}
```
- `at` = [x, z mula sa likod na pader] sa metro (default: magkakatabi sa z=5)
- `face` = ikot sa degrees (0 = nakaharap sa camera/harap ng room)
- `moveTo` = maglalakad papunta doon sa buong shot (awtomatikong walk cycle)
- `seat`: schoolChair (armchair na may tablet-desk), chair, monobloc, stool, bench, sofa. Inilalagay ang 3D model sa ilalim ng character, sa tamang taas (sofa 0.56m, upuan 0.47m), at kita ang kandungan at tuhod.
  - **sofa / bench**: kapag 2 o higit pa ang may parehong seat, IISANG mahabang sofa ang gagawin at magkakatabi silang uupo (0.6m bawat isa). Bahagyang nakasandal sa sofa.
  - `pose: "sit"`: nakapatong sa tuhod ang mga kamay. Mga ibang sit-pose: sitWrite, sitEat, sitThink, sitSleep, sitHandsOnTable, sitRaiseHand.
  - Kapag may ibang nakatayo o nakaupo sa monobloc, gamitin ang `at` at `face` para nakaharap sila sa isa't isa (hal. `face: -35`).
- `front`: studentTable, table, desk, teacherDesk, counter, podium. Inilalagay sa harap kasama ang `items` (notebook/book, paper, pencil, plate/rice/food, cup, bag, lunchbox).
- shot `front: {type: "dinnerTable", items: [...]}` = mahabang mesa sa harap ng grupo

## Camera angles (3D)
| angle | Gamit |
|---|---|
| front, left, right | karaniwang kuha |
| wide | buong eksena |
| establishing | napakalawak at mataas na kuha ng lugar sa simula ng eksena (labas ng bahay, paaralan, kalsada); kusang may `crane` |
| high, top | mula sa itaas; top-down sa mga desk at hapag |
| low | pataas; mukhang matapang o nakakatakot |
| dutch | tagilid at mababa; saya o gulo |
| profileL, profileR | tagilid; kapag 2 tao, kusa silang magkaharap at kita ang tagilid ng parehong mukha |
| back | mula sa likod ng character (nakatanaw, umaalis) |
| ots | over-the-shoulder: mula sa likod ng balikat ng una (chars[0]) papunta sa mukha ng pangalawa |
| otsR | reverse shot: mula sa likod ng pangalawa papunta sa una |
| pov | mata ng una (hindi siya ipinapakita) |
| hands | close-up ng kamay ng una (pagsusulat, pagkain, phone) |

Sa ots, otsR, at pov, kusang bahagyang nakaharap sa isa't isa ang dalawa ("cheat to camera") para kita ang mukha.

## Galaw ng camera (`move`)
pushIn (default, unti-unting lumalapit), pullOut (lumalayo, pang-ending o pagkabigla), pan (gumagalaw ang tingin pakanan), track (sumasabay sa naglalalakad; gamitin kasama ang `moveTo`), orbit (umiikot nang bahagya), crane (pataas, pang-establishing), static

## Pagkakasunod ng kuha (gawin ito sa bawat eksena)
1. **Establishing** (labas ng lugar o wide), 1 kuha sa simula ng bagong lugar
2. **WS o MS**: sino ang nandoon
3. **Usapan**: ots → otsR → ots (salitan ayon sa nagsasalita; gamitin ang `speaker`)
4. **CU** sa emosyonal na linya; **hands** o **insert** (`object`) sa mahalagang gamit o sulat
5. Iwasang magkasunod ang dalawang kuha na pareho ang angle at laki

## Pagsusulat
- Character: `"pose": "sitWrite"` (kusang may hawak na lapis) + `"front": "studentTable"` o `"table"` + `"items": ["notebook"]`; close-up ng kamay: `"angle": "hands"`.
- **Insert ng sulat**: `"object": {"type": "writing", "text": "Mahal kong Anak,\nPatawad…"}` (walang chars). Lumalabas ang sulat-kamay sa papel na may guhit, letra por letra, habang gumagalaw ang lapis. Gamitin ito sa sulat, diary, liham, o paalam. Mas maganda kung kasabay ng narration ang text.

## Buhay na lugar (ambience)
- `"extras": N`: mga tao sa likod na naglalakad o nakatayo, iba-iba ang balat, buhok, at damit, at naka-blur (para sa palengke, kalsada, plaza, paaralan, at karinderya). 4–10 ang mabuti.
- Kusang gumagalaw: ceiling fan at electric fan (umiikot at umiikot-ikot), kumukurap ang TV, Christmas lights, at parol, umuugoy ang kurtina at sampayan, umaalon ang dagat, at may usok ang kaldero, kalan, kanin, at sinigang.


## Poses (3D)
Nakatayo: idle, wave, raiseHand, point, shrug, crossArms, handsOnHips, holdItem, leanForward, walk, run, jump, cheer, clap, bow, pray, hug, reach, facepalm, scratchHead, thumbsUp, handOnChest, phoneCall, shiver, wipeTears, coverFace
Nakaupo: sit, sitWrite, sitHandsOnTable, sitType (nagta-type sa laptop), sitEat, sitSleep, sitThink, sitRaiseHand, sitCry, sitPhone
- Kapag may `laptop` sa `items` at `sitHandsOnTable` o `sit` ang pose, kusang nagiging `sitType` (mga kamay sa keyboard).
- `hold` (book, phone, cup, bag, umbrella, letter, flower, microphone, ball, pencil, spoon, broom): hawak ng kanang kamay. Kapag `idle` ang pose, kusang itinataas ang kamay para kita ang hawak; nakasabit ang bag; laging nasa itaas ng ulo ang payong.

## Expressions (detalyado, `faceStyle: detailed`)
neutral, happy, smug, sad, worried, angry, shocked, **crying** (pikit, luhang dumadaloy, pulang ilong), **sobbing** (hagulgol: bukas na bibig, alog ng balikat, maraming luha), **teary** (namumuong luha, nanginginig na labi), laughing (may luha ng tuwa at alog), shout, scared, love (pusong mata), embarrassed (pula at hiya lines), sleepy, disgust, thinking, proud, relieved
- Mga tip sa iyakan: `sobbing` + `wipeTears` o `coverFace`; nakaupo: `sitCry`. Ang kausap ay `teary` + `handOnChest`. Para sa masayang iyak: `laughing` o `teary` + `hug`.

## Tips para kamukha ng reference (school, warm cinematic)
- style `eskwela`, room `classroom` (golden light), cast na may iba-ibang `skin` at `hairColor`
- Paghaluin: MS left/right (kausap), WS dutch + confetti (saya), FS top (overview ng klase), CU front (reaksyon)
- `particles: "dust"` para sa sinag ng araw, `"papers"` o `"confetti"` para sa gulo o saya
- Render: `--gl=swangle` sa server, o `--gl=angle` sa sariling PC na may GPU (mas mabilis)

## Limitasyon
Hindi ito kasing-detalyado ng Blender render: simple ang mga hugis at procedural ang textures. Para sa mas mataas na kalidad, gumamit ng mas maraming items sa custom rooms at mas mababang `roomBlur`.

## Mabilis na renderer (fast/)
- `fast/scene.tsx`: parehong `computeStage` (src/stageLogic.tsx) at mga 3D model, pero direktang three.js (createRoot, frameloop never), walang Remotion. Tatlong pass: background (kalahating res, naka-blur sa composite), actors (matalas, may shadows), at foreground. Pinagsasama ito sa 2D canvas at ipinapasa bilang JPEG sa ffmpeg.
- `fast/render.mjs`: headless Chrome ng Remotion (puppeteer-core), GPU kung meron. Options: `--scale 0.5`, `--pages N` (parallel), `--only 1,3`.
- Ang Remotion (`prerendered: true`, kusang itinatakda ng render.sh) ay gumagamit ng `OffthreadVideo` ng mga shot at `Img` ng jpg para sa thumbnail.
- Kapag binago ang `stageLogic.tsx`, `Character3D.tsx`, o ang rooms, pareho itong gagamitin ng dalawang renderer, kaya walang hiwalay na code na kailangang i-sync.

## Gamit at pagkain sa mesa (kusang maayos)
- Eksaktong nakapatong ang lahat sa ibabaw ng bawat uri ng mesa (`rooms/tableLayout.ts` → TABLE_INFO): hindi lumulutang, hindi lumulubog, at hindi lumalampas sa gilid.
- **Bawat nakaupo** na may pagkain sa mesa: may sariling place setting sa tapat niya (plato na may kanin at ulam, kutsara, tinidor, at baso), nakaharap sa kanya.
- **Pinagsasaluhan** (shot `front.items`): rice → kaldero ng kanin; adobo, sinigang, gulay, ulam → mangkok; prito, pansit, tinapay, food → bandehado; cup → pitsel; at cake. Inilalagay ito sa mga puwang **sa pagitan** ng mga tao o sa dulo, kaya hindi natatakpan ang mukha o katawan.
- Ulam ng bawat tao: `"dish": "adobo|sinigang|prito|gulay|pansit|itlog|tinapay"` (sa char o sa shot.front).
- Personal na gamit (`items` sa char na may `front`): notebook/book → bukas na libro, pencil → pencil case, laptop, phone, cup → baso, lunchbox, at bag. Nasa harap at gilid ito ng tao, hindi nagpapatong.
- Lapad lang ang humahaba sa mahabang mesa (hindi tumataas). Kusa itong humahaba ayon sa dami ng nakaupo.
- Bagong kit: plate, spoon, fork, glass, bowl, servingPlate, ricePot, pitcher, laptop, napkin, placeSetting (text = ulam), foodHeap
