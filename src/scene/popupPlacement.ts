export type ScreenRect = { left: number; top: number; right: number; bottom: number };

const GAP = 24;

function overlaps(a: ScreenRect, b: ScreenRect) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

export function placePopup(cat: ScreenRect, viewport: ScreenRect, controls: ScreenRect | null, height: number) {
  const regions = [
    { ...viewport, bottom: Math.min(viewport.bottom, cat.top - GAP) },
    { ...viewport, top: Math.max(viewport.top, cat.bottom + GAP) },
    { ...viewport, right: Math.min(viewport.right, cat.left - GAP) },
    { ...viewport, left: Math.max(viewport.left, cat.right + GAP) },
  ];
  const candidates = regions.flatMap(region => {
    if (!controls || !overlaps(region, controls)) return [region];
    return [
      { ...region, bottom: Math.min(region.bottom, controls.top - 12) },
      { ...region, top: Math.max(region.top, controls.bottom + 12) },
      { ...region, right: Math.min(region.right, controls.left - 12) },
      { ...region, left: Math.max(region.left, controls.right + 12) },
    ];
  }).filter(region => region.right - region.left >= Math.min(220, viewport.right - viewport.left)
    && region.bottom - region.top >= 60);

  // Full-width bands suit portrait screens; side regions handle short landscape screens.
  const score = (region: ScreenRect) => Math.min(400, region.right - region.left)
    * Math.min(height, region.bottom - region.top);
  const region = candidates.sort((a, b) => score(b) - score(a))[0];
  if (!region) return null;
  const width = Math.min(560, region.right - region.left);
  const left = region.left + (region.right - region.left - width) / 2;
  return { left, top: region.top, width, maxHeight: region.bottom - region.top };
}
