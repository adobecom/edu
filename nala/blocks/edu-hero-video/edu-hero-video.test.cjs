const { test, expect } = require('@playwright/test');
const HeroVideo = require('./edu-hero-video.fixture.page.cjs');
const { hero, widths, rounded } = require('./edu-hero-video.spec.cjs');

let fixture;
test.describe('Isolated EDU hero video @edu-hero-video @edu-blocks @isolated', () => {
  test.beforeEach(async ({ page }) => { fixture = new HeroVideo(page); });
  test.afterEach(async () => { await fixture.close(); });

  test('real Milo decorates only the background row and disables picture-in-picture', async ({ page }) => {
    await fixture.open(hero());
    await fixture.decorate();
    await expect(fixture.block).toHaveClass(/has-bg/);
    await expect(fixture.block.locator(':scope > .background')).toHaveCount(1);
    await expect(fixture.mobile.locator('video')).toHaveAttribute('disablepictureinpicture', 'true');
    await expect(fixture.desktop.locator('video')).toHaveAttribute('disablepictureinpicture', 'true');
    await expect(page.getByRole('heading', { name: 'Study creatively' })).toBeVisible();
    await expect(fixture.block.locator(':scope > div').nth(1)).not.toHaveClass(/background/);
  });

  test('responds to viewport changes including both sides of 600px', async ({ page }) => {
    await fixture.open(hero());
    await fixture.decorate();
    // eslint-disable-next-line no-restricted-syntax
    for (const { width, mobile, desktop } of widths) {
      // eslint-disable-next-line no-await-in-loop
      await page.setViewportSize({ width, height: 800 });
      // eslint-disable-next-line no-await-in-loop
      await expect(fixture.mobile).toBeVisible({ visible: mobile });
      // eslint-disable-next-line no-await-in-loop
      await expect(fixture.desktop).toBeVisible({ visible: desktop });
    }
  });

  rounded.forEach(({ variant, radius }) => {
    test(`constrained width and ${variant} style the decorated video`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 800 });
      await fixture.open(hero(`constrained-width ${variant}`));
      await fixture.decorate();
      await expect(fixture.block).toHaveCSS('max-width', '1200px');
      await expect(fixture.desktop.locator('video')).toHaveCSS('border-radius', radius);
      const geometry = await fixture.block.boundingBox();
      expect(geometry.width).toBeLessThanOrEqual(1200);
      expect(geometry.x).toBeGreaterThan(0);
    });
  });

  test('single color background is applied and removed by real Milo', async () => {
    await fixture.open('<div class="edu-hero-video"><div><div>rgb(12, 34, 56)</div></div></div>');
    await fixture.decorate();
    await expect(fixture.block).toHaveCSS('background-color', 'rgb(12, 34, 56)');
    await expect(fixture.block.locator(':scope > div')).toHaveCount(0);
  });

  test('empty block has no fabricated background', async () => {
    await fixture.open('<div class="edu-hero-video"></div>');
    await fixture.decorate();
    await expect(fixture.block).not.toHaveClass(/has-bg/);
    await expect(fixture.block.locator('.background')).toHaveCount(0);
  });
});
