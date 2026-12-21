# Animation Spec (30fps)

## Shots
- Haba: kasinghaba ng narration (karaniwang 45–150 frames)
- Hard cut ang default
- fx (≤10% ng shots):
  - zoomPunch: scale ×1.25 sa 6f (out-expo) + puting flash 30% sa 3f
  - whip: translateX 0→-1080 + blur 20px, 6f
  - fadeBlack: 10f papunta sa itim (paglipas ng oras)
  - shake: 6f, 8px, noise na naka-seed

## Camera
- Push-in: scale s0 → s0×1.08, linear, sa buong shot
- Drift: translateX 0 → ±20px (alternating bawat shot)
- 3D room: camera.z 6 → 5.6 sa buong shot (totoong parallax)

## Idle
- bodyY = sin(f/18)·2; headY = sin((f-4)/18)·2.5
- headTilt = sin(f/22)·2° kapag talking
- Group: phase offset na i·7 frames

## Lip-flap
- talking: bukas kapag floor(f/4)%2==0 at may salita sa frame na iyon (mula sa timeline words)

## Gestures
spring({damping:14, mass:0.6}) mula sa simula ng shot + 6f
- point: braso -65°; shrug: dalawang braso -40° + balikat -6px
- leanForward: katawan 8°, ulo +10px

## Expression pop
Scale 1→1.06→1 sa 8f sa simula ng shot

## Sweat/tears
Patak: y += 1.2/frame, fade out pagkalipas ng 25f, loop

## Props
- Steam: 3 wavy na linya na pataas, 0.5px/f, opacity 0.5
- Parol: rotate ±2°, glow pulse 0.8+0.2·sin(f/10)
