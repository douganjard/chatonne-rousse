# Room Acceptance Checklist

## Spotify Speaker

- [ ] The large walnut speaker replaces the back-left floor plant without removing the left side table.
- [ ] The tweeter, woofer, silver driver rings, black baffle, and steel stand are readable in desktop and mobile follow views.
- [ ] The cat can touch the speaker's knock box, cannot enter its center, and triggers the listening popup within the larger interaction radius.
- [ ] The popup shows uncropped artwork, status, title, creator, collection, Spotify attribution, and a link to the supplied Spotify item.
- [ ] Spotify does not appear in the hamburger menu. Reduced-motion mode shows the same live status tile; scene loading does not request it.

Use this checklist before accepting changes to the interactive room scene. It is scoped to the home-page room in `DiscoveryScene` and the destination navigation overlay.

## Room Layout Invariants

- [ ] The room remains a bounded square floor with visible left, right, and back walls; the playable cat area remains clamped inside the room limits.
- [ ] The camera frames the whole navigable room from the front/top angle without clipping the sofa, shelves, window, destination objects, or cat start position.
- [ ] The rug stays centered in the room and does not visually disappear into the floor or z-fight with nearby meshes.
- [ ] The built-in shelves remain on the right wall and do not intrude into the center walking path.
- [ ] The window remains on the left wall, visually distinct from wall trim, baseboards, and the floor.
- [ ] The cat starts on an open patch of floor and can turn in place without intersecting furniture.

## Table And Sofa Symmetry

- [ ] The sofa remains centered on the back wall, parallel to the wall, and visually balanced around the room centerline.
- [ ] The left and right side tables remain mirrored around the sofa center, with matching scale, height, and distance from the sofa arms.
- [ ] Side-table accessories remain on top of their respective tables and do not float, sink, or cross into the sofa cushions.
- [ ] The coffee table remains centered in front of the sofa, parallel to it, and leaves a clear walkway around both long sides.
- [ ] Sofa pillows remain distributed across the sofa without hiding the sofa silhouette or overlapping each other.

## Plant And Window Separation

- [ ] The Spotify speaker near the back-left corner remains separate from the left-wall window plant.
- [ ] The window plant stays low enough that it reads as foreground decor, not as part of the window frame.
- [ ] Plant foliage does not clip through the window pane, wall, baseboard, side table, or sofa.
- [ ] The speaker and left-window plant have distinct collision footprints; the cat should not be blocked by invisible space outside either visible object.
- [ ] Plant colors and emissive accents remain warm-green and do not overpower the window glow.

## Collisions And Movement

- [ ] Solid obstacles match their visual footprints closely enough that the cat stops before visibly entering the sofa, side tables, coffee table, plants, lamp, or shelves.
- [ ] Sliding movement still works when the cat approaches an obstacle diagonally; the cat should not get stuck against simple furniture edges.
- [ ] Room-edge clamping prevents the cat from passing through or behind walls.
- [ ] No obstacle blocks the initial cat spawn or the direct approach path to any destination object.
- [ ] Destination collision boxes let the cat touch the portrait, chessboard, Goodreads shelf section, MIDI keyboard, and speaker but prevent her center from passing through them.
- [ ] The chessboard and MIDI keyboard occupy distinct left and right floor zones with clear walking space between them.
- [ ] The cat can rotate freely beside each obstacle and can back away using normal controls.
- [ ] Physics bodies remain fixed for static furniture, room pieces, and destination objects; the cat remains the only kinematic moving body.

## Destination Popup Reachability

- [ ] All active destination objects are visible from the default camera angle: Framed portrait, Chess board, Goodreads shelf section, and MIDI keyboard.
- [ ] Goodreads occupies the lower bay immediately right of the shelf centerline, links to Doug's Goodreads profile, and does not appear in the hamburger menu.
- [ ] Each destination object can be reached by walking the cat within popup range without crossing blocked furniture.
- [ ] The popup appears only when the cat is close to the intended destination object and clears when the cat walks away.
- [ ] Previews avoid the cat, header, and joystick in portrait and landscape; constrained previews scroll with the close button remaining reachable.
- [ ] The close button and Escape dismiss the preview until the cat leaves that object's proximity; another approach can open it again.
- [ ] Opening a preview does not steal focus or stop movement; closing a focused preview returns focus to the scene.
- [ ] The popup content matches the active destination object, destination label, tagline, accent, and link target.
- [ ] The preview card opens the destination with a horizontal right-arrow cue; the separate close button only dismisses it. Link and close targets are at least 44px tall.
- [ ] When a full preview cannot fit clear of the cat and joystick, a compact card keeps the destination title, right arrow, and close control visible.
- [ ] Destination active states remain visually noticeable without causing large scale jumps or overlapping nearby objects.

## Controls And Accessibility

- [ ] The cat starts seated, rises naturally after the initial scene load, and does not translate or turn until fully standing.
- [ ] After 5 seconds without forward or turn input, the cat transitions into a seated pose.
- [ ] Forward or turn input while seated or sitting down makes the cat stand before movement resumes, without snapping between poses.
- [ ] `W` and `ArrowUp` move the cat forward; `A`/`ArrowLeft` and `D`/`ArrowRight` turn the cat.
- [ ] `S` and `ArrowDown` are handled consistently with the current forward-only movement model and do not scroll the page while interacting with the scene.
- [ ] Key listeners are cleaned up when the scene unmounts.
- [ ] Coarse-pointer devices show bottom-centered Turn left, Move forward, and Turn right controls with at least 56px touch targets.
- [ ] Mobile controls move continuously while held and support holding forward with either turn direction.
- [ ] Pointer release, cancellation, lost capture, page hiding, window blur, route changes, and unmount all stop mobile movement.
- [ ] The mobile dock stays above the device safe area, remains available while a popup is open, and does not overlap the header or cat at spawn.
- [ ] Fine-pointer desktop users do not see the mobile dock, and keyboard controls continue to work unchanged.
- [ ] The follow camera keeps the cat approximately the same visual size across desktop and mobile views.
- [ ] The follow camera uses restrained dead-zone panning, keeps the cat fully visible at every room limit, preserves camera pitch, and does not rotate, bob, overshoot, or jitter.
- [ ] At the front room limit, follow panning stops with the floor edge at or below the bottom viewport edge and never exposes empty space outside the room.
- [ ] Resizing or rotating the viewport preserves the follow framing and floor-edge clamp.
- [ ] The scene keeps an accessible label for the interactive room navigation area.
- [ ] The popup announces destination changes politely and keeps a descriptive accessible label.
- [ ] Reduced-motion fallback remains available and still exposes the same destinations if WebGL or motion is unavailable.

## Material Expectations

- [ ] Wood surfaces keep visible grain or bump detail on the floor, trim, shelves, and tables.
- [ ] Fabric surfaces keep woven texture and non-metallic roughness on the sofa, pillows, and rug.
- [ ] Brass and lamp materials retain controlled metalness and roughness; they should not read as flat yellow plastic or mirror chrome.
- [ ] Tapping or clicking the cat toggles once between light orange (`#FFAA33`) and buff (`#DAA06D`) coats without interrupting movement or animation.
- [ ] Both coat colors preserve the source texture's pale markings and dark facial details and remain readable against the room floor.
- [ ] The selected cat coat persists after a refresh, while invalid stored values fall back to light orange.
- [ ] Walking and turning keep a continuous gait without leg shaking, alternating bone offsets, or visible position jumps after a slow frame.
- [ ] Releasing movement naturally settles all four legs into the calibrated straight standing pose, with matching rear-paw orientations and floor contact, before the cat sits.
- [ ] Sitting and standing use continuous eased motion without bone shaking, endpoint snaps, or a frozen walk pose bleeding into the seated pose.
- [ ] Window materials keep warm emissive/translucent qualities without washing out adjacent objects.
- [ ] Texture changes do not create severe aliasing, flicker, or repeating seams visible from the default camera.

## Known Acceptable Warnings

- [ ] No new runtime warnings appear during ordinary room navigation beyond known third-party development noise from Vite, React Three Fiber, Drei, Three.js, Rapier, or browser WebGL diagnostics.
- [ ] Asset-loading warnings are acceptable only when they are transient during development reloads and all referenced GLB models still render after loading completes.
- [ ] WebGL precision, antialiasing, or performance warnings are acceptable only when the scene remains visible, interactive, and correctly framed on supported desktop and mobile browsers.
- [ ] React Strict Mode duplicate mount/loading behavior is acceptable only if it does not leave duplicate meshes, duplicate event listeners, stuck controls, or persistent duplicate console errors.
- [ ] Any warning tied to missing assets, broken routes, failed links, uncaught exceptions, or inaccessible controls is not acceptable.
