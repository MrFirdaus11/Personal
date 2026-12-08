# MISTAKES THE USER CAUGHT (never repeat; check every one before delivering a video)
## Props / world quality
- Generic, low-quality hero prop (e.g. the opening wall clock): every HERO prop needs real design (ornate frame, crisp dial texture, glass, proper hands) not a flat disc.
- Props must never intersect walls/signs/buildings. Free-standing or on a clear bracket; check from the actual camera angle.
- Needles/hands/parts must stay INSIDE the object and INSIDE the frame; macro shots must be frontal (camera on the dial axis).
- Train must be a structured vehicle: real shell with window/door openings, glass, roof arch, bogies, pantograph, couplers/bellows, and a REAL interior (floor, seats, poles, ceiling lights, passengers). Interior is never "just a colour".
## Physics
- Debris must collide: ground, each other, no sinking/morphing into the stall or floor. Use a real physics engine (cannon-es), box/sphere colliders sized to the visible mesh. No overlapping start positions.
- Falling food must BOUNCE (multiple visible bounces) with cartoon squash/stretch; bounce sounds synced to real contact events.
- Characters never inside the platform/walls (ramp outside, sill at platform height), feet on the surface, held objects really gripped (broom/orange), tools stand on the ground when not held.
## Acting
- Jump/dive at the train must be natural (running leap over the platform gap with forward lean, then stumble/catch the pole), NOT a flying superman dive.
- A character who enters a vehicle/room must stay visible and acting (through glass/door), never vanish.
## Camera / framing
- Camera never inside geometry; platform shots add the platform height; keep subject framed above the caption zone.

## Heist video lessons
- Never reuse an approved cast in a new video: design new faces/hair/clothes each time (heist cast = rig/defs3.js).
- Camera "behind" a moving rider (Hd f<0) can land inside the tower: always check wall clearance.
- Dark/unlit sprites look pasted: tint actors by scene light (night blue / alarm red / power-cut dim).
- Camera readability: portrait 9:16 has horizontal coverage = 56% of vertical; two actors need dist >= 5 m at fov ~55. Always run audit.mjs (raycast occlusion per frame) + a 0.5 s contact sheet before final render.
- Never put the camera on the side of a raised hatch lid / behind columns that sit directly in front of statues; never route a camera path through slabs, rope, A-frame posts.

## Horror ("Bawah Ranjang") lessons
- Rotated walls: R_y(-90deg) maps local x -> world z and extrusion depth -> world -x (R_y(+90deg): local x -> world -z). Place side walls at their room edge with z centre 0 and put the door hole at local x = world z of the door; a misplaced wall hid the whole doorway (the final reveal was black).
- Portrait 9:16 has a narrow horizontal view: a lying actor (~1.3 m long) never fits in a close shot. Frame head + torso, aim the look 0.1 m from the head, keep fov >= 40 under a bed.
- Catmull-Rom overshoot: a far neighbour key (whip / cut) bends the held shot next to it and slides the subject off frame. Clamp tangents when a neighbour is far (horrorCam.js seg()).
- Audit the camera against small props too: the under-bed two-shot sat inside the desk chair legs.
- Long single words (Indonesian "membangunkannya") overflow an 80 px caption: shrink the font by longest word.
- Lying billboards are rolled 90deg: rig "look" (horizontal) becomes screen up/down and "lookY" becomes screen left/right. Aim eyes in screen terms (horror2Acting.js header) or the actor looks at the ceiling instead of the door.
- Arms of a lying rig stick up toward the slats if posed sideways; lay them along the body (rig +y) so hands/grips sit on the torso.
- Quick face-to-face cuts need real cuts (horror2Cam.js key[5]), not a 1-frame spline whip, and no whip blur on the cut frame.
- Background shell jobs: `read` drops a last line without a newline, and `cd a && cmd1 & cmd2` runs cmd2 in the old directory. Use absolute paths per worker and verify the frame count.
