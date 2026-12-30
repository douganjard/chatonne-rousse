---
name: add-room-element
description: Add an interactive object or linked destination to the Chatonne Rousse Three.js room with proximity, collisions, sparkle, and accessible fallback.
---

# Add a room element

1. Identify the object, destination URL, label, and placement. Inspect src/data/navNodes.ts and src/scene/DiscoveryScene.tsx. Use radial for floor props, goodreads for details on furniture, and spotify for dynamic status.
2. Extend the node ID union and add the node. Preserve the requested URL. External links use kind link and external true. Recent discovery-only links use showInMenu false. Choose a Lucide icon and short tagline for the fallback.
3. Measure the supporting geometry. The floor uses X/Z with negative X toward the window. DestinationObject already translates to node.position. Build locally, accounting for half-height and surface elevation. Prefer static textures for tiny details.
4. Add the render branch and DESTINATION_SPARKLE_SETTINGS entry. Place the sparkle just above the visible face and stagger its delay. Use isActive for subtle feedback.
5. Size collisionHalfSize in X/Z and interactionRadius so contact triggers the link while the center stays blocked. Check nearby obstacles and room limits. CatController derives obstacles from nodes, so avoid duplicate boxes in collisions.ts.
6. Mirror placement in src/scene/modelMetadata.ts and docs/model-layout.md. Check NavOverlay, SiteLayout and ReducedMotionFallback for automatic handling before adding UI.
7. Extend tests/smoke.spec.ts for URL, target and menu visibility. Run pnpm run check and desktop/mobile Playwright tests. Inspect the object at spawn and on approach, verify the popup and departure, and check reduced motion.
