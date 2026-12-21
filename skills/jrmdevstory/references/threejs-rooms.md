# 3D Rooms (three.js via @remotion/three)

Mga file: `src/rooms/Room3D.tsx` (builder), `kit.tsx` (3D models), `textures.ts` (procedural textures), `presets.ts` (mga lugar).

## Look
- PBR (meshStandardMaterial), soft shadows (PCFSoft), ACES tone mapping
- Procedural textures na seeded, kaya pareho ang hitsura bawat render: wood planks, tiles, checker, pintura, semento, pisara, libro, poster, langit (araw/gabi)
- Ilaw ayon sa mood: day | night | warm | cold | dim | sunset | golden (araw mula sa bintana, pang-eskwela)
- Angles: front, left, right, wide, low, high, top (top-down), dutch (low at tagilid)
- Naka-blur ang room ayon sa style (depth of field); matalas ang characters

## Ready-made presets
School: classroom, hallway, canteen, principalOffice, schoolyard, court
Bahay: salaPinoy, kusinaPinoy, kitchen, diningHall, livingXmas, bedroom
Labas: harapNgSchool (gate, guard house, fishball cart), plaza (simbahan), barangay, beach, kalsada (jeep + sari-sari), palengke, bahayKuboYard, sariSari
Loob: karinderya, computerShop, salaDetalyado (sala na maraming detalye), kwartoPinoy (kama na may kulambo, salamin, aparador, mga litrato)
Bahay sa labas: labasNgBahay (2 palapag na bahay, gate, pader, halaman, motor, sampayan), kalyeBahayan (hilera ng apartment, tricycle, aso)
Iba pa: jail, office

## Camera angles (bawat shot: "angle")
front | left | right | wide | low | high. Iisa ang room, iba-iba lang ang anggulo, kaya consistent ang lugar.
Default: CU/MS → front, FS/WS → wide. Laging may dolly-in sa buong shot.

## Sariling room (custom)
Ilagay sa `story.json` → `"rooms": { "bahayNiLola": {...} }`, tapos gamitin ang `"room": "bahayNiLola"` sa mga shot.
```json
"bahayNiLola": {
  "size": [10, 8, 3],
  "wall": {"color": "#EADBC8", "finish": "paint", "wainscot": "#6B4423", "wainscotH": 1},
  "floor": {"finish": "wood", "color": "#9A6236"},
  "windows": [{"x": -2, "wall": "back", "w": 1.6, "h": 1.2, "sky": "day"}],
  "doors": [{"x": 3.5, "wall": "back"}],
  "items": [
    {"type": "sofa", "at": [-2, 1.2]},
    {"type": "tv", "at": [2.5, 0.4]},
    {"type": "poster", "at": [0, 0.02], "y": 1.8, "text": "HOME\nSWEET HOME", "color": "#F2C14E"},
    {"type": "ceilingFan", "at": [0, 3]}
  ],
  "light": "warm"
}
```
- `at` = [x mula gitna (−5..5), z = layo mula sa likod na pader (0..8)] sa metro
- `y` = taas (para sa nakasabit: poster, clock, parol), `rot` = degrees, `scale`, `color`, `text`, `count`
- floor.finish: wood | tiles | checker | concrete | grass | bamboo | dirt
- wall.finish: paint | concrete | tiles | bamboo | plywood
- `"outdoor": true` = walang pader o kisame (bakuran, kalsada)

## Mga 3D model sa kit
schoolDesk, teacherDesk, chair, table (text:"cloth" = may mantel), plates (count), bench, blackboard,
bookshelf, cabinet, bed, sofa, tv, counter, sink, stove, fridge, ceilingFan, ceilingLight, lamp,
clock, poster (text, color), plant, flag, bars (count), parol (color), stringLights, trashBin,
cot, locker (count, color), store (text), tree,
banderitas, bulletinBoard (text), studentTable (may kalat na; text:"empty" para malinis), openBook, pencilCase, ruler,
papers (count), waterBottle, bag, lunchbox, mug, notebook, brandPoster, academyPoster, academyBanner, sunBeams,
electricFan, wallCalendar, framedPhoto, riceCooker, curtain, rug, altar,
jeepney (text = ruta, color), basketballHoop, clothesline, stall (text), bahayKubo, coconutTree, lamppost, fence (count), crates, sacks

## Pagdagdag ng bagong model
Gumawa ng component sa `kit.tsx` mula sa Box/Cyl/mesh at mga texture, idagdag sa `KIT`, at idokumento dito.
Panuntunan: totoong sukat sa metro (mesa 0.76m, pinto 2.1m, upuan 0.45m), castShadow, at walang random na hindi naka-seed.

## Consistency rules
- Iisang room key sa lahat ng shot na nasa parehong lugar (huwag gumawa ng bagong room para sa parehong lugar)
- Ang roomTint ng style ay ina-apply sa lahat ng room
- Bawal ang useFrame. Ang galaw ay galing sa `progress` (frame/dur) na pinapasa mula sa Remotion.

## World bible (consistency sa buong kwento)
Bago ang shot list, gumawa ng listahan ng lahat ng lugar sa kwento:
1. Kung may preset na tugma, gamitin iyon.
2. Kung wala, gumawa ng `story.rooms.<pangalan>` gamit ang kit (8–15 items, may bintana o pinto, tamang finish ng pader at sahig, at ilaw na bagay sa oras). Halimbawa: `bahayNiLola`, `opisinaNiBoss`, `tindahanNiAlingNena`.
3. Gamitin ang iisang room key sa lahat ng shot sa lugar na iyon. Ibahin lang ang `angle`, `shot`, at posisyon ng characters.
4. Kung magbabago ang oras (umaga → gabi), gumawa ng kopya na iba lang ang `light` at ang `sky` ng bintana (hal. `bahayNiLola` at `bahayNiLolaGabi`), pero pareho ang items at layout.
5. Sa 3D mode, ilagay ang characters sa malinaw na espasyo (hindi sa ibabaw ng mesa o pader). Mabuti ang z na 3.5–6 para sa 8m na room, at iwasan ang mga item na nasa pagitan ng camera at ng mukha.

## Mga sasakyan (kit)
jeepney (text = ruta, color), tricycle (text = TODA, color), bicycle (color), pedicab, motorcycle (color), car (color), taxi (text), bus (text = ruta, color)
Tip: ilagay sa outdoor room at itapat ang `rot` para nakatagilid sa camera (90 o −70). Laki: totoong metro (jeep 4.2m, bus 10m).

## Iba pang props (kit)
Bahay o handaan: kaldero (count), galon, monoblocTable, speaker, guitar, computerDesk, whiteboard, balloons, cake, gift, xmasTree, tarpaulin (text, color)
Kalsada: trafficLight, streetSign (text), trashBags, plantPot
Hayop: dog, cat, chicken
Close-up na gamit: gatasCan (alkansya; text, color), coins (count), money (count), parcel (text), envelope, phone

## Close-up ng gamit (shot na walang tao)
`"object": {"type": "gatasCan", "text": "Pang-abroad", "extra": ["coins", "money"]}`. Nakapatong ito sa mesa sa gitna ng room, at kusang lumalapit ang camera. Gamitin ito kasama ng `info` card.

## Gusali at labas (para sa sariling background)
house (color, color2, text), apartment (count), gate (count, color), wall2 (count), hedge, mailbox, building (text = pangalan, color, count = palapag), schoolGate (text), guardHouse, church, barangayHall, fishballCart, carinderiaCounter, computerRow (count), beachUmbrella (color), sea
floor.finish: + sand

### Paggawa ng sariling labas (hal. "tapat ng ospital", "harap ng mall", "bahay ni Aling Nena")
1. `"outdoor": true` at tamang sahig (concrete, grass, dirt, o sand).
2. Ilagay ang pangunahing gusali sa likod (`at: [0, -3]` hanggang `[0, -6]`) at ang pangalan nito sa `text`.
3. Magdagdag ng 4–8 detalye sa gitna at harap: sasakyan, poste, puno, tindahan o cart, bangko, basurahan, at karatula.
4. Mag-iwan ng espasyo sa gitna (z 3.5–6) para sa characters.
5. Bagay na `time` o `light` (umaga/hapon/gabi) at `ambient` (street, crowd, market, night).
Kusang lumalayo ang camera sa labas (WS ×1.7) para kita ang paligid.

Iba pang detalye sa bahay: mirror, mosquitoNet, shoeRack, photoWall, cabinet2 (platera)
