# Wardrobe: damit, accessories, at hawak (2D at 3D)

Ilagay sa `cast` para pareho ang itsura sa buong kwento. Ang pagpapalit (hal. graduation) ay ginagawa lang sa shot-level na char override.

## Damit (`outfit`, at puwedeng `outfitColor`)
schoolBoy, schoolGirl (may ID lace + `idName`), pe, tshirt (`idName` = text sa damit), dress (floral), jacket, barong,
pajamas, sando, police, chef, polkaRed, labCoat, greenShirt, navyToga, navySuit, apron, plain

## Balat at buhok (pangalan o hex)
- `skin`: porselana, maputi, mestiza, light, kayumanggi, morena, moreno, tan, tsokolate, maitim, deep (o hex)
- `hairColor`: itim, jetBlack, darkBrown, brown, chestnut, auburn, honey, blonde, platinum, ash, gray, white, burgundy, red, pink, purple, blue, green (o hex)
- **Detalyadong buhok sa 3D** (hibla-hibla, may kintab at galaw; `hairDetail: "simple"` para sa lumang simpleng buhok):
  - Babae: long, wavy, curlyLong, sideSwept, hime (tuwid na bangs), halfUp, bob, pixie, ponytail, bun, braids, pigtails
  - Lalaki: short, crewCut, sidePart, oldSide, curtains, spiky, messy, wavyMen, undercut, fade, quiff, slickBack, manBun
  - Iba pa (simple): buzz, bowl, mohawk, bald, topknot, curly, afro
- Paghaluin ang kulay ng balat at buhok sa cast para natural at iba-iba ang hitsura.

## (lumang listahan)
- `skin`: #F4E1C8 (maputi), #D9A06C, #D29A64, #C98A55 (morena), #B87A48, #A86E40, #8A5530 (kayumanggi)
- `hair`: spiky, buzz, short, messy, sidePart, oldSide, curtains, bowl, mohawk, bald, topknot, curly (kulot), afro, bob, bun, braids, ponytail, pigtails, long; `hairColor`; `headband`
- `facial` (bigote/balbas, kulay = hairColor): moustache, thickMoustache, pencilMoustache, goatee, stubble, beard, fullBeard

## Accessories (`acc: [...]`, sa 3D mode)
Ulo: cap, beanie, bucketHat, fedora, salakot, bandana, hijab, hairband, tiara, hairclip, flower, bow, headphones, sunglasses, mask, earrings, hoopEarrings
Katawan: backpack, tie, bowtie, necklace, pearls, scarf, watch, bracelet, stethoscope, lanyard
+ `glasses: true`, `gradCap: true`, `medal: true`

## Hawak sa kamay (`hold`, sa 3D mode; gamitin kasama ang pose holdItem/point/wave)
book, letter, phone, pencil, flower, spoon, cup, bag, ball, microphone, umbrella, broom

## Mga gabay sa character design
- Kailangang makilala agad ang bawat character: iba-ibang buhok, kulay ng damit, at isang signature accessory (hal. si Juan ay laging may cap at backpack).
- Matanda: oldSide o bun na #BDBDBD + glasses; bata: braids, ponytail, o spiky + mas matingkad na kulay.
- Huwag palitan ang `skin`, `hair`, o signature `acc` sa gitna ng kwento maliban kung bahagi ito ng kwento.

## Detalye ng mukha
- `faceStyle`: `simple` (tuldok na mata) o `detailed` (may puti, brown na iris, 2 kislap, pilikmata, ibabang linya, maliit na ilong, blush, ngiting kita ang ngipin, at kulot na bibig kapag malungkot). Default ang `detailed` sa styles na `kwentoHD` at `eskwela`.
- `age`: kid | adult | old. Ang `old` ay may kulubot sa noo, nasolabial lines, crow's feet, at eye bags. Kusa itong nagiging `old` kapag oldSide o kulay-abo ang buhok.
- `iris`: kulay ng mata (default #7A4422 brown)
- Kapag `crying`, may luha sa loob at gilid ng mata. Ang `sad` at `worried` ay may kaunting luha at kulot na bibig.
