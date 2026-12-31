import { expect, test, type Page } from '@playwright/test';
import type * as Probe from './helpers/catSceneProbe';
import { navNodes } from '../src/data/navNodes';
import { placePopup } from '../src/scene/popupPlacement';

const probeUrl = '/tests/helpers/catSceneProbe.ts';
const approaches = [
  ['about', 2.3, -2], ['chess', -1.55, 1.42], ['goodreads', 2.7, 0.4],
  ['radial', -1.42, 0.38], ['synth', 1.55, 0.95], ['spotify', -2.72, -1.95],
] as const;

async function moveTo(page: Page, x: number, z: number) {
  await page.evaluate(async ({ url, x, z }) => {
    const probe: typeof Probe = await import(/* @vite-ignore */ url);
    probe.moveTo(x, z);
    probe.sample();
  }, { url: probeUrl, x, z });
}

test('popup placement finds space beside the cat in short landscape viewports', () => {
  const placement = placePopup(
    { left: 340, top: 120, right: 490, bottom: 300 },
    { left: 12, top: 76, right: 832, bottom: 378 },
    { left: 680, top: 230, right: 812, bottom: 362 }, 180,
  );
  expect(placement).not.toBeNull();
  expect(placement!.left + placement!.width).toBeLessThan(340);
});

test('previews avoid the cat and can be dismissed until the next approach', async ({ page }, info) => {
  test.setTimeout(120_000);
  page.setDefaultTimeout(10_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/api/spotify/now-playing', route => route.fulfill({
    json: { state: 'playing', fetchedAt: new Date().toISOString(), item: {
      type: 'track', title: 'A long track title for the responsive listening preview',
      creators: ['Artist with a longer name'], collection: 'An album with a longer name',
      spotifyUrl: 'https://open.spotify.com/track/test',
    } },
  }));
  await page.goto('/');
  await expect(page.locator('.room-loader')).toHaveCount(0, { timeout: 45_000 });
  await page.evaluate(async url => {
    const probe: typeof Probe = await import(/* @vite-ignore */ url);
    probe.start();
    probe.advance(2);
  }, probeUrl);

  for (const [id, x, z] of approaches) {
    const node = navNodes.find(node => node.id === id)!;
    const label = node.navLabel ?? node.label;
    await moveTo(page, x, z);
    const preview = page.getByRole('region', { name: `${label} preview`, exact: true });
    await expect(preview).toBeVisible();
    await expect(preview).toHaveClass(/is-visible/);
    const close = page.getByRole('button', { name: `Dismiss ${label} preview`, exact: true });
    await expect(close).toBeVisible();
    const arrow = preview.locator('.popup-arrow');
    await expect(arrow).toBeVisible();
    await expect(arrow).toHaveClass(/lucide-arrow-right/);
    await expect(preview.locator('.popup-footer')).toHaveCount(0);
    const action = preview.getByRole('link');
    await expect(action).toBeVisible();
    await expect(action).toHaveClass(/popup-content/);
    if (node.kind === 'link') await expect(action).toHaveAttribute('href', node.path);
    await expect(preview.locator('.popup-content > a')).toHaveCount(0);
    await expect.poll(() => action.evaluate(element => {
      const link = element.getBoundingClientRect();
      const panel = element.closest('section')!;
      const container = panel.getBoundingClientRect();
      const dismiss = panel.querySelector('.popup-close')!.getBoundingClientRect();
      const arrow = element.querySelector('.popup-arrow')!.getBoundingClientRect();
      return {
        touchTarget: Math.round(link.height) >= 44,
        fullyVisible: link.top >= container.top && link.bottom <= container.bottom + 1,
        separate: arrow.right <= dismiss.left,
      };
    })).toEqual({ touchTarget: true, fullyVisible: true, separate: true });
    await expect.poll(async () => {
      const popup = await preview.boundingBox();
      const cat = await page.evaluate(async url => {
        const probe: typeof Probe = await import(/* @vite-ignore */ url);
        return probe.sample().screenBounds;
      }, probeUrl);
      return popup && (popup.x + popup.width <= cat.left || popup.x >= cat.right
        || popup.y + popup.height <= cat.top || popup.y >= cat.bottom);
    }).toBe(true);
    const box = (await preview.boundingBox())!;
    const target = (await close.boundingBox())!;
    expect(Math.round(target.width)).toBeGreaterThanOrEqual(44);
    expect(Math.round(target.height)).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(info.project.use.viewport!.width + 1);
    const controls = await page.locator('.mobile-controls').boundingBox();
    if (controls) expect(box.x + box.width <= controls.x || box.x >= controls.x + controls.width
      || box.y + box.height <= controls.y || box.y >= controls.y + controls.height).toBe(true);
    if (id === 'about' || id === 'spotify') {
      await page.screenshot({ path: info.outputPath(`${id}-preview.png`) });
    }
    if (id === 'spotify') {
      await expect(page.getByRole('link', { name: /Listen on Spotify/ })).toHaveAttribute('href', 'https://open.spotify.com/track/test');
    }
    await close.click();
    await expect(preview).toBeHidden();
    await moveTo(page, x, z);
    await expect(preview).toBeHidden();
    await moveTo(page, 0, 0.45);
    await moveTo(page, x, z);
    await expect(preview).toBeVisible();
    await page.getByRole('button', { name: `Dismiss ${label} preview`, exact: true }).focus();
    await page.keyboard.press('Escape');
    await expect(preview).toBeHidden();
    await expect(page.locator('canvas')).toBeFocused();
    await moveTo(page, 0, 0.45);
  }
  await moveTo(page, 2.3, -2);
  await page.getByRole('link', { name: 'About destination', exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  expect(errors).toEqual([]);
});
