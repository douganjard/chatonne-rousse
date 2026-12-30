# Model and Layout Metadata

This document records the current `DiscoveryScene` room layout, GLB asset bounds, placement conventions, and collision rectangle pairings. It is descriptive metadata only; changing this file does not change scene behavior.

Structured values are also mirrored in `src/scene/modelMetadata.ts`. `DiscoveryScene.tsx` does not import that module.

## Coordinate conventions

- Coordinates use Three.js room space: `[x, y, z]`.
- `y=0` is the floor plane. Positive `y` moves upward.
- Negative `x` is the left/window side of the room. Positive `x` is the right/bookshelf side.
- Negative `z` moves toward the back wall and sofa. Positive `z` moves toward the open/front edge.
- The visible floor is `7.4 x 7.4`, centered at the origin. The back wall is at `z=-3.7`; side walls are at `x=-3.7` and `x=3.7`.
- Cat movement is manually clamped to `CAT_ROOM_LIMIT=3.08`, leaving margin inside the walls while keeping side-wall reach balanced.
- Cat navigation collision is resolved in the x/z plane with `CAT_COLLISION_RADIUS=0.24`. Portal activation uses each destination object's `interactionRadius`.

## Room anchors

| Item | Position | Notes |
| --- | --- | --- |
| Cat start | `[0, 0.34, 0.45]` | Kinematic body origin. Cat model is locally shifted to `[0, -0.31, 0]`, rotated `Math.PI` on y, and scaled `0.0019`. |
| Rug | `[0, 0.021, 0.38]` | Procedural geometry, not `rugRectangle.glb`. Size is `4.45 x 3.05`. |
| Built-in shelves | `[3.58, 1.59, -0.15]`, rotation y `-Math.PI / 2` | Procedural geometry. Collision rect is paired as `bookshelf`. |
| Window | `[-3.58, 1.82, -0.1]`, rotation y `Math.PI / 2` | Procedural geometry on left wall. |

## Navigation objects

| Node | Object | Position | Collision half-size x/z |
| --- | --- | --- | --- |
| `about` | Framed portrait | `[1.82, 0.84, -2.62]` | `[0.14, 0.1]` |
| `chess` | Chess board | `[-1.55, 0.08, 2.05]` | `[0.3, 0.3]` |
| `goodreads` | Lower bookshelf collection | `[3.4, 0.445, 0.4]` | `[0.12, 0.38]` |
| `radial` | Graphing calculator | `[-1.99, 0.055, 0.38]` | `[0.17, 0.29]` |
| `synth` | MIDI keyboard | `[1.55, 0.07, 1.55]` | `[0.32, 0.12]` |
| `spotify` | Standing speaker | `[-2.72, 0, -2.78]` | `[0.34, 0.25]` |

## GLB assets

Bounds are unscaled model-space bounds measured from the current `.glb` files. Values are rounded to 4 decimals.

| Asset | Status | Unscaled size | Center | Notes |
| --- | --- | --- | --- | --- |
| `/models/toon_cat_free.glb` | Used | `[179.5411, 576.5118, 370.627]` | `[0, -48.794, -184.7572]` | Authored in much larger units than Kenney assets; rendered at scale `0.0019`. |
| `/models/kenney/loungeSofa.glb` | Used | `[0.98, 0.46, 0.41]` | `[0.49, 0.23, -0.205]` | Origin is not centered; mesh extends from x `0` to `0.98` and z `-0.41` to `0`. |
| `/models/kenney/sideTableDrawers.glb` | Used | `[0.5345, 0.3844, 0.2223]` | `[0.2572, 0.1922, -0.0989]` | Off-center origin: most mesh volume is positive x and negative z. The side-table placements compensate for this. |
| `/models/kenney/tableCoffee.glb` | Used | `[0.661, 0.23, 0.4]` | `[-0.1305, 0.115, -0.1]` | Origin is not centered; model placement adds `[0.294, -0.38, 0.1]`. |
| `/models/kenney/lampRoundFloor.glb` | Used | `[0.152, 0.86, 0.1756]` | `[0.06, 0.43, -0.06]` | Slightly off-center x/z origin. |
| `/models/kenney/plantSmall1.glb` | Used | `[0.0947, 0.14, 0.0947]` | `[0, 0.07, 0]` | Used on tables and in shelf cells. |
| `/models/kenney/plant_bushDetailed.glb` | Used | `[0.6025, 0.3604, 0.6025]` | `[0, 0.1302, 0]` | Lower bound reaches `y=-0.05`, so it intentionally overlaps pots. |
| `/models/kenney/plant_flatTall.glb` | Used | `[0.2717, 0.2843, 0.2717]` | `[0, 0.0922, 0]` | Lower bound reaches `y=-0.05`, so it intentionally overlaps pots. |
| `/models/kenney/pot_large.glb` | Used | `[0.5636, 0.2, 0.4881]` | `[0, 0.05, 0]` | Lower bound reaches `y=-0.05`; current floor-plant group offsets seat the pot visually. |
| `/models/kenney/rugRectangle.glb` | Available, unused | `[1.57, 0.01, 0.92]` | `[0.785, 0.005, -0.46]` | Origin is at a corner. The scene currently uses a procedural rug. |
| `/models/kenney/pottedPlant.glb` | Available, unused | `[0.2121, 0.654, 0.2415]` | `[0, 0.327, 0]` | Scene composes pots and foliage separately instead. |

## Cat animation bones

`DiscoveryScene` uses the stock `Scene` animation for the main walk cycle, then applies a lightweight procedural layer to confirmed bones after the animation mixer updates. This keeps the cat responsive without adding IK, physics-driven limbs, or extra animation assets.

| Purpose | Bone names |
| --- | --- |
| Tail sway/flick | `tailCTRL_030`, `tail_07`, `tail01_08`, `tail02_09`, `tail03_010` |
| Front left leg | `legupperFL_014`, `leglowerFL_015`, `footFL_016` |
| Front right leg | `legupperFR_024`, `leglowerFR_00`, `footFR_025` |
| Back left leg | `legupperBL_04`, `leglowerBL_05`, `footBL_06` |
| Back right leg | `legupperBR_027`, `leglowerBR_028`, `footBR_029` |
| Head and ears | `head_018`, `earL_019`, `earR_020` |

The GLB also includes `thighBL_03`, `thighBR_026`, and foot IK helper objects (`footFIKL_031`, `footBIKL_032`, `footFIKR_033`, `footBIKR_034`). The seated pose rotates the torso and spine upward, straightens the foreleg chains against the chest, and folds the rear thigh, hock, and paw chains directly; the runtime does not drive the IK helpers.

`CAT_STANDING_LEG_ROTATIONS` contains calibrated local XYZ Euler rotations in radians for this GLB, rather than the asymmetric source walk pose. Leg segments were aligned to world-down through their parent transforms. The right rear paw target mirrors the left paw's world orientation across the model's left/right plane, then converts back through the right lower leg's inverse world rotation. Recalibrate these targets if the asset changes; copying the left paw's local angles directly is not equivalent. `CAT_STANDING_GROUND_CLEARANCE` is a small model-specific height adjustment for the corrected stance and thin rug.

## Intended furniture positions

| Furniture | Group position | Model/decor placements | Collision rect |
| --- | --- | --- | --- |
| Sofa | `[0, 0.58, -2.78]` | `loungeSofa.glb` at `[-1.543, -0.58, 0.36]`, scale `[3.15, 2.35, 2.05]`; pillows are procedural. | `sofa` |
| Coffee table | `[0, 0.38, -1.185]` | `tableCoffee.glb` at `[0.294, -0.38, 0.1]`, scale `[2.25, 2.05, 2.15]`; small plant at `[0.48, -0.14, -0.08]`, rotation y `-0.28`, scale `0.54`. | `coffee-table` |
| Left side table | `[-1.82, 0.66, -2.62]` | `sideTableDrawers.glb` at `[0.1, -0.66, 0.26]`, rotation y `Math.PI / 2`, scale `1.72`. | `left-side-table` |
| Right side table | `[1.82, 0.66, -2.62]` | `sideTableDrawers.glb` at `[-0.1, -0.66, -0.62]`, rotation y `-Math.PI / 2`, scale `1.72`. | `right-side-table` |
| Spotify speaker | `[-2.72, 0, -2.78]` | Procedural walnut cabinet, black baffle, two drivers, and steel stand. | Destination obstacle `destination-spotify` |
| Goodreads shelf section | `[3.4, 0.445, 0.4]` | Procedural book cluster in the lower bay immediately right of the shelf centerline. | Destination obstacle `destination-goodreads`; overlaps the existing bookshelf edge intentionally. |
| Left-window floor plant | `[-2.82, 0.5, 1.5]` | Larger restored `pot_large.glb`, bush/tall foliage layers, and repeated elevated foliage for extra height. | `left-window-plant` |
| Floor lamp | `[3.05, 0.9, -3.05]` | `lampRoundFloor.glb` at `[-0.09, -0.9, 0.09]`, scale `1.82`; point light at `[0, 0.92, 0]`. | `floor-lamp` |
| Bookshelf | `[3.58, 1.59, -0.15]`, rotation y `-Math.PI / 2` | Procedural shelf frame, books, decor, and occasional `plantSmall1.glb`. | `bookshelf` |

## Side table origin and depth correction

`sideTableDrawers.glb` has model-space bounds `min=[-0.01, 0, -0.21]`, `max=[0.5245, 0.3844, 0.0123]`, and center `[0.2572, 0.1922, -0.0989]`. The origin is therefore close to one back/side edge rather than the visual center.

The current scene corrects that visually by using different local model positions after mirroring:

- Left side table: `[0.1, -0.66, 0.26]`, rotation y `Math.PI / 2`.
- Right side table: `[-0.1, -0.66, -0.62]`, rotation y `-Math.PI / 2`.

After applying the `1.72` scale and rotations, the visual centers land near `[-1.89, 0.33, -2.80]` and `[1.89, 0.33, -2.80]`, which keeps the table depth aligned with the sofa wall and the manual collision rectangles centered at z `-2.8`.

## Collision rectangle pairings

`SOLID_OBSTACLES` rectangles are manual x/z blockers used by `resolveBlockedMove`. They are paired with visual objects by id and expanded at runtime by `CAT_COLLISION_RADIUS=0.24`.

| Collision id | Center x/z | Half-size x/z | Visual pairing |
| --- | --- | --- | --- |
| `sofa` | `[0, -2.78]` | `[2.35, 0.42]` | Sofa group at `[0, 0.58, -2.78]`. |
| `left-side-table` | `[-1.82, -2.8]` | `[0.42, 0.46]` | Left side table group at `[-1.82, 0.66, -2.62]`; visual center is depth-corrected to about z `-2.80`. |
| `right-side-table` | `[1.82, -2.8]` | `[0.42, 0.46]` | Right side table group at `[1.82, 0.66, -2.62]`; visual center is depth-corrected to about z `-2.80`. |
| `coffee-table` | `[0, -1.3]` | `[0.78, 0.42]` | Coffee table visual center after its model-origin correction. |
| `destination-goodreads` | `[3.4, 0.4]` | `[0.12, 0.38]` | Lower-middle bookshelf book cluster; the bookshelf blocker remains the primary wall-edge collision. |
| `floor-lamp` | `[3.05, -3.05]` | `[0.32, 0.32]` | Floor lamp group at `[3.05, 0.9, -3.05]`. |
| `bookshelf` | `[3.5, -0.15]` | `[0.18, 2.92]` | Right-wall built-in shelves; narrowed to the shelf depth against the right wall so open floor remains reachable. |
| `left-window-plant` | `[-2.82, 1.5]` | `[0.55, 0.55]` | Larger left-window floor plant group at `[-2.82, 0.5, 1.5]`. |

Destination objects add their `collisionHalfSize` rectangles to these furniture blockers at runtime. They are intentionally compact, and the shared cat collision radius expands them so the cat can touch each object without moving through its center. Keep both destination and furniture rectangles aligned with their visual objects whenever the room layout changes.
