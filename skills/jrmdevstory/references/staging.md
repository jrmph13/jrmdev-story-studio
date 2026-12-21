# Staging: paglalagay ng characters sa mismong lugar

Layers (likod → harap): 3D room (blurred) → SeatBack (2D sandalan) → Character → FrontProp (2D desk o mesa) → 3D foreground (matalas) → particles → grade → captions

## Upuan at mesa (2D, laging tugma sa character)
| seat | itsura |
|---|---|
| schoolChair | metal na paa + kahoy na sandalan |
| chair | kahoy na silya |
| monobloc | puting plastik |
| bench / stool | walang sandalan |
| sofa | malambot, may armrest |

| front | itsura |
|---|---|
| schoolDesk | tablet-arm ng school armchair |
| desk / table | mesa na may 2 paa |
| teacherDesk | may drawers |
| dinnerTable | may mantel (gamitin sa antas ng shot para sa grupo) |
| counter / podium | solid panel |
| bed | kumot hanggang dibdib (gamitin sa sitSleep) |
| bars | rehas sa harap (kulungan) |

items (sa ibabaw ng mesa): plate, rice, food (may usok), cup, book, notebook, paper, pencil, laptop, phone, bag, lamp, apple, candle

## Poses
Nakatayo: idle, point, wave, raiseHand, shrug, crossArms, handsOnHips, holdItem, leanForward
Nakaupo: sit, sitWrite (gumagalaw ang kamay), sitHandsOnTable, sitEat (sumusubo), sitSleep (ulo sa desk + zzz), sitThink (kamay sa baba), sitRaiseHand
Kapag may `seat` pero walang sit-pose, awtomatikong `sit`.

## 3D foreground (realistic depth)
`"foreground": [{"type": "studentTable", "at": [0.6, 1.6], "rot": -15}]`
- `at` = [x sa screen (−1 kaliwa .. 1 kanan), layo mula sa camera sa metro]. Mabuti ang 1.2–2.2 para malapit at kita.
- Magandang foreground: studentTable (may libro, pencil case, ruler, bote), chair, bag, plant, counter, table, bench.
- Isa o dalawa lang bawat shot, sa gilid (|x| ≥ 0.4) para hindi matakpan ang mukha.

## Eskwela look (gaya ng warm cinematic school reference)
- style: `eskwela`; room: `classroom` (golden sunlight, banderitas, bulletin board, mesa na may kalat)
- cast: `"skin": "#C98A55"` (iba-ibang morena: #B87A48, #D29A64, #D9A06C), `"outfit": "schoolBoy|schoolGirl|pe"`, `"idName": "Juan"`
- buhok: spiky, buzz, braids, ponytail + `"hairColor": "#4A2E1C"`, at `"headband": "#3A2A22"`
- Angles: `dutch` (low, tagilid, pang-celebration), `top` (top-down sa mga desk), `left/right` para sa kausap

## Mga halimbawa
- Nagsusulat: `{"id":"ben","seat":"schoolChair","front":"schoolDesk","pose":"sitWrite","items":["notebook","pencil"]}`
- Natutulog sa klase: `{"id":"ben","seat":"schoolChair","front":"schoolDesk","pose":"sitSleep","items":["book"]}`
- Principal: `{"id":"maam","seat":"chair","front":"teacherDesk","pose":"sitHandsOnTable","items":["paper","lamp"],"talking":true}`
- Hapunan: shot `"front":{"type":"dinnerTable","items":["rice","food","cup","food"]}` + bawat char `"seat":"chair","pose":"sitEat"`
- Celebration: `"angle":"dutch","particles":"confetti","fx":"zoomPunch","sfx":"boom"` + mga pose na wave/raiseHand
