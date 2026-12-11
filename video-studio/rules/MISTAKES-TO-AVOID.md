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
- Part 3 (hallway + wake-up): these cartoon heads are ~0.5 m wide. A close-up needs >= 1.3 m distance at fov 34-40; at 1 m the head fills the frame.
- Over-the-shoulder shots in a narrow hallway: put the camera above the near actor's head top (child head top ~1.26 m, so camera >= 1.45 m) and 0.3 m to the side. At head height the child's hair blacks out the other face.
- Billboards always face the camera, so screen directions change from shot to shot. Pass `view.side(worldPoint)` to the acting code, and aim eyes, reaching arms and the ghost hand side from it (horror3Acting.js).
- A half-open door hides anything "behind" it from the doorway. Stand the figure just past the door's free edge so the face peeks out, and check it with a preview frame.
- A lying sprite in bed seen from above sinks into the blanket box: the vertical plane's lower half disappears. Lower the blanket (or raise the hip) and shoot from about head height.
- A seated sprite with dangling legs reads as standing next to the bed. Seat her inside the bed volume so the mattress hides the legs, and hide her when the camera drops under the bed.
- Run Python scripts that import the studio's own modules (sfxlib) without -I. Keep -I for scripts that read downloaded data.
- Taxi short (a car interior): the user asked to keep the boy's face from "Bawah Ranjang" for the driver. A user request to reuse a face overrides the fresh-cast rule; reuse the head def (`{...anak}`) and change only the body and clothes.
- Inside a 2.2 m-wide car, a 9:16 frame is only ~0.45 m wide at 1 m with fov 44, so the driver's head fills it. Put the camera against the far door (about 1.4 m away) with fov 50-58, or shoot from outside through the glass.
- From the back seat, the driver's head sits right behind his headrest. Raise the camera (about 1.65 m, under the 1.76 m headliner) and offset it 0.35 m sideways so the line of sight clears the headrest. Keep the camera >= 8 cm from the roof liner and the mirror box (audit "inside").
- Two people in one portrait frame have to be within about ±15° of the look direction. Line them up from the camera, e.g. the final driver + passenger shot through the windshield from the front right.
- With a fixed car and a scrolling world, a car-fixed camera can't keep someone on the road in frame (the keeper ran from 8 m ahead). Use road-fixed camera points (taxiCam.js `Rd(x, y, s)`) for anything that happens on the road.
- Seated sprites: clip the sprite below the seat with a material clipping plane (`renderer.localClippingEnabled`) so the legs never poke through the floor or doors.
- A frost texture made of long lines reads as cracked glass. Use misted edges with small crystals, and leave the windshield clear (defroster) so the front shots stay readable.
- Mirror POV: render from the mirror, flip the canvas with CSS `scaleX(-1)`, and widen the fov (about 50-56), because the mirror frame overlay only shows about 30% of the frame height.
- Taxi Part 2 (a continuation): keep the cast and the exact place where Part 1 ended (a fixed `d`, so the warung stands where it was). Add parts behind options (`buildTaxi(scene, { splitDoor: true })`) so Part 1 still renders unchanged.
- Ink stick arms disappear against a night background. Give night actors `armRim` (a pale stroke under the ink line, rig/char.js), or the gesture and the phone in the hand don't read.
- Hand props: compute the prop's world position from the rig's hand point (`r.hands`: world y = anchor.y + 0.035 - hy·K, x = hx·K on the billboard plane, pulled 4 cm toward the camera). Don't guess a fixed spot.
- A phone screen the audience has to read: make it a POV insert. Put the phone 0.3 m in front of the lens, hide the actors, and show the grip as ink dots (the style's hands). A phone held by a sprite is too small to read.
- Someone behind a counter shows only from the neck up (counter 1.05 m, head bottom ~1.04 m), and props on the counter (a kettle) block the close-ups. Bring the keeper out in front of the counter, and check the line of sight to each face for props.
- Cartoon heads are ~0.5 m wide: a standing MCU wants ~2 m distance and fov 40-46, with the look point 0.2 m below the head centre. Otherwise the top of the head is cropped.
- Taxi Part 3 (a new character in a continuation): give the new person a design unlike the cast (the wife: hijab framing an oval face, a long daster with a static skirt in `frontCloth`, swollen red eyes in `faceExtra`), and check a mood sheet of her before you build shots.
- Open car doors are walls in 9:16. A forward-hinged door swung open blocks every camera ahead of the driver. Shut it (on screen) as soon as he has stepped away, and frame exits from behind the door.
- In a portrait frame the person between the camera and the subject fills the screen (a 0.5 m head 0.4 m from the lens). For each single, check the line from camera to face against everyone else's anchor (keep > 0.6 m off the line). Better still, shoot from the far side of the pair.
- Yard props (gate posts, lamp poles, tree branches) between a wide camera and the actors read as giant bars. Trace the ray at each fence/post x and move the camera or the prop.
- "Invisible person" beats (a seatbelt fastening around nobody): shoot in profile from the opposite seat so the strap's bulge away from the seat back reads as a body. Use a light strap colour against dark seats. A view from behind the front seats only shows seat backs.
- Lock knobs and other small props must sit where the cabin can see them: the rear door's knob behind the rear seat back was invisible from inside. Put it in front of the seat back.
- Mirror shot from the rear-view mirror: shift the camera ~12 cm toward the car centre so the line to the back-seat face clears the front headrests.
