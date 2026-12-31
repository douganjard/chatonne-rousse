# Visual QA Workflow

## Spotify Now Playing

- Check the standing speaker at the left edge of the couch in desktop, `390x844`, and `844x390` follow views.
- Drive the cat to the front room limit at desktop, portrait mobile, and landscape mobile sizes; the bottom viewport edge must remain covered by the floor.
- Approach from the front and both sides; verify the cat stays visible, contacts the speaker, and opens the popup without entering the cabinet.
- Verify long track, artist, album, episode, and podcast names remain readable without overlapping the artwork, attribution, or arrow.
- Confirm artwork uses `object-fit: contain`, retains its source aspect ratio, and falls back to the radio icon when loading fails.
- Leave the interaction radius and background the page; confirm polling stops and the popup exits smoothly.

Use this runbook when a Codex agent changes layout, styling, 3D scene code, navigation, content pages, or model assets. The goal is to make browser verification repeatable without changing app behavior.

## Start The App

From the repo root:

```sh
pnpm run dev:codex
```

Open:

```text
http://127.0.0.1:5173/
```

If port `5173` is already in use, stop the old server first. The `dev:codex` script uses `--strictPort`, so a port conflict should fail loudly instead of moving to another URL.

Optional terminal checklist:

```sh
node scripts/visual-qa.mjs
```

Use `VISUAL_QA_URL=http://127.0.0.1:5173/ node scripts/visual-qa.mjs` if the app is intentionally running somewhere else.

## Browser Setup

For cat standing-pose changes, run `pnpm exec playwright test tests/cat-standing.spec.ts --workers=1`. This uses the normal Vite test server and checks desktop and mobile against the actual skinned cat: vertical leg chains, matching rear-paw orientations, floor clearance, and sitting/standing transitions. Each run saves `cat-standing.png` in its Playwright test-output directory. The test-only helper uses Fiber's root registry to control frame timing; revisit that helper when upgrading Fiber.

Use the in-app browser skill or another Playwright-backed browser session. Keep DevTools console and network inspection available while capturing screenshots.

Required viewports:

```text
Desktop: 1440 x 1000
Tablet:  834 x 1112
Mobile:  390 x 844
Narrow:  320 x 568
Large mobile: 430 x 932
Landscape mobile: 844 x 390
```

Required browser states:

```text
Default motion: normal rendering, WebGL enabled
Reduced motion: emulate prefers-reduced-motion: reduce
```

## Screenshot Matrix

Capture these screenshots for each viewport unless the change is obviously limited to one route.

| Route | URL | State to capture | What to inspect |
| --- | --- | --- | --- |
| Home scene | `/` | Initial load after models settle | Full-bleed 3D room is visible, not blank, and not hidden behind the header. Cat, furniture, floor, lights, and destination objects render. |
| Home scene | `/` | After selecting each destination object | Centered frosted popup remains readable on desktop and mobile. It shows the destination label, description, icon, and correct link. |
| Home reduced motion | `/` | `prefers-reduced-motion: reduce` | Fallback destination grid replaces the WebGL scene. Destination links are visible, tappable, and not overlapped by the fixed header. |
| About | `/about` | Route page | Header nav is readable, active nav state is clear, H1 and copy fit without clipping. |
| Writing | `/writing` | Route page | Same route-page checks as About. |
| Contact | `/contact` | Route page | Same route-page checks as About. |
| Not found | `/missing-route` | Route page | 404 content renders inside the normal site shell and navigation still works. |

## Interaction Checks

On the home scene, move the cat with keyboard controls:

```text
W / ArrowUp: move forward
A / ArrowLeft: turn left
D / ArrowRight: turn right
S / ArrowDown: do nothing and should not scroll the page
```

On a coarse-pointer mobile device, verify the bottom steering dock:

```text
Left button: turn left while held
Up button: move forward while held
Right button: turn right while held
Forward + left/right: move and turn simultaneously
```

Release each pointer outside its button, background the page, and return to confirm movement never remains stuck. The dock must stay above the device safe area and remain available while a destination popup is open.

Verify the follow camera:

```text
Follow: desktop-scale cat framing that moves gently after the cat leaves the central dead zone
```

There is no camera-mode button. Drive the cat to every room limit and confirm she remains visible with space between her and the viewport edge. At the front limit, the floor must continue through the bottom viewport edge without exposing background outside the room. The camera must not rotate with the cat, bob, overshoot, or jitter. Rotate between portrait and landscape and confirm framing remains stable.

Visit each destination object:

```text
About: Framed portrait
How about a game of chess?: Chess board
Goodreads: Lower bookshelf collection
Synth Conductor: MIDI keyboard
```

For each object, verify:

- The popup changes to the matching destination.
- The popup leaves the cat, header, and joystick unobstructed, including in short landscape viewports.
- Close the popup using its close button and Escape. It stays dismissed while nearby and returns after leaving and approaching again. Keyboard focus returns to the scene when closing a focused popup.
- The popup link routes to the matching page.
- The preview card opens each destination with a horizontal right arrow, including external links and Spotify; the separate close button dismisses without navigating. No extra footer section appears.
- The cat remains within the room and does not pass through major furniture.
- The scene continues animating after route navigation back to `/`.

Run `pnpm exec playwright test tests/nav-popup.spec.ts --workers=1` for destination placement, dismissal, focus return, touch target sizing, and link checks on desktop and mobile. The test uses the actual scene and saves About/Spotify preview screenshots.

## Browser Checks

For every QA pass, inspect these browser signals:

- Console has no uncaught exceptions.
- Console has no React hydration, key, hook, or router warnings.
- Network panel has no failed requests for `/models/**/*.glb` or app assets.
- The WebGL canvas has non-empty pixels after load at desktop and mobile sizes.
- The home scene remains interactive after resizing from desktop to mobile and back.
- Text does not overlap the fixed header, nav, popup, fallback grid, or content-page body copy.
- Mobile steering controls remain within the viewport, avoid the header and centered popup, and do not obscure the cat at spawn.
- Mobile follow framing keeps the cat comfortably visible, does not obscure navigation UI, and never exposes background below the front floor edge.
- Focus states are visible for nav links, fallback links, and popup links.
- Pointer and keyboard navigation both work for route links.

## Known Warnings

The browser may show Rapier's development-time warning about deprecated initialization parameters:

```text
using deprecated parameters for the initialization function; pass a single object instead
```

This warning is accepted only when the scene still renders, animates, and handles collisions normally. Treat these as issues to investigate:

- GLB model `404` responses or MIME/type errors.
- `THREE.WebGLRenderer: Context Lost` during ordinary navigation or resize.
- WebGL unsupported errors outside an intentionally reduced-motion or no-GPU environment.
- React warnings about duplicate keys, invalid DOM props, or state updates during render.
- Vite overlay errors.

If the test environment cannot provide WebGL, capture the reduced-motion state and state clearly that the default-motion 3D scene could not be visually verified there.

## Suggested Evidence

Store temporary screenshots outside the repo unless the user asks to keep them:

```text
/private/tmp/chatonne-rousse-visual-qa/
```

Name files with route, viewport, and state:

```text
home-desktop-initial.png
home-desktop-about-popup.png
home-mobile-reduced-motion.png
about-tablet.png
```

Before handing off, summarize:

- Dev server URL used.
- Viewports tested.
- Routes and home-scene popup states tested.
- Any console or network warnings found.
- Any states not tested and why.
