const { test, expect } = require('@playwright/test');
const HeroVideo = require('./edu-hero-video.page.cjs');
const { features, widths, rounded } = require('./edu-hero-video.spec.cjs');

test.describe('Published hero video @edu-hero-video @edu-blocks @published', () => {
  test('authored media loads and retains constrained/rounded variants', async ({ page, baseURL }) => {
    const block = new HeroVideo(page);
    const feature = features[0];
    const [response] = await Promise.all([
      page.waitForResponse((res) => res.url().includes(feature.desktopAsset) && res.status() > 0),
      block.open(baseURL, feature),
    ]);
    expect(response.ok()).toBe(true);
    const headers = await response.allHeaders();
    expect(headers['content-type']).toMatch(/^video\/mp4/);
    expect(Number(headers['content-length'])).toBeGreaterThan(0);
    const supportsH264 = await page.evaluate(() => document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"') !== '');
    if (!supportsH264) {
      test.info().annotations.push({
        type: 'codec limitation',
        description: 'This browser build cannot decode the authored H.264 assets. Actual media responses and decoration are checked; decoded metadata is not.',
      });
    }
    // eslint-disable-next-line no-restricted-syntax
    for (const hero of await block.block.all()) {
      // eslint-disable-next-line no-await-in-loop
      await hero.scrollIntoViewIfNeeded();
      // eslint-disable-next-line no-await-in-loop
      await expect(hero).toHaveClass(/has-bg/);
      const video = hero.locator('.desktop-only video');
      // eslint-disable-next-line no-await-in-loop
      await expect(video).toBeVisible();
      // eslint-disable-next-line no-await-in-loop
      await expect(hero.locator('.mobile-only video')).toHaveAttribute('data-video-source', new RegExp(feature.mobileAsset.replace('.', '\\.')));
      // eslint-disable-next-line no-await-in-loop
      await expect(video.locator('source')).toHaveAttribute('src', new RegExp(feature.desktopAsset.replace('.', '\\.')));
      // eslint-disable-next-line no-await-in-loop
      await expect(video).toHaveAttribute('disablepictureinpicture', 'true');
      if (supportsH264) {
        // eslint-disable-next-line no-await-in-loop
        await expect.poll(() => video.evaluate((el) => ({ ready: el.readyState >= 1, width: el.videoWidth > 0, error: el.error?.code || null }))).toEqual({ ready: true, width: true, error: null });
      }
    }
    // eslint-disable-next-line no-restricted-syntax
    for (const { variant, radius } of rounded) {
      const hero = block.block.and(page.locator(`.${variant}`));
      // eslint-disable-next-line no-await-in-loop
      await expect(hero).toHaveCSS('max-width', '1200px');
      // eslint-disable-next-line no-await-in-loop
      await expect(hero.locator('.desktop-only video')).toHaveCSS('border-radius', radius);
    }
  });

  test('real page switches mobile/desktop media at the authored breakpoint', async ({ page, baseURL }) => {
    const block = new HeroVideo(page);
    await page.setViewportSize({ width: 390, height: 900 });
    const [response] = await Promise.all([
      page.waitForResponse((res) => res.url().includes(features[0].mobileAsset) && res.status() > 0),
      block.open(baseURL, features[0]),
    ]);
    const hero = block.block.first();
    expect(response.ok()).toBe(true);
    expect(await response.headerValue('content-type')).toMatch(/^video\/mp4/);
    await expect(hero.locator('.mobile-only video source')).toHaveAttribute('src', new RegExp(features[0].mobileAsset.replace('.', '\\.')));
    const supportsH264 = await page.evaluate(() => document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"') !== '');
    if (supportsH264) {
      await expect.poll(() => hero.locator('.mobile-only video').evaluate((el) => ({ ready: el.readyState >= 1, width: el.videoWidth > 0, error: el.error?.code || null }))).toEqual({ ready: true, width: true, error: null });
    } else {
      test.info().annotations.push({ type: 'codec limitation', description: 'H.264 decoding is unavailable; mobile media response and responsive decoration remain checked.' });
    }
    // eslint-disable-next-line no-restricted-syntax
    for (const { width, mobile, desktop } of widths) {
      // eslint-disable-next-line no-await-in-loop
      await page.setViewportSize({ width, height: 900 });
      // eslint-disable-next-line no-await-in-loop
      await expect(hero.locator('.mobile-only')).toBeVisible({ visible: mobile });
      // eslint-disable-next-line no-await-in-loop
      await expect(hero.locator('.desktop-only')).toBeVisible({ visible: desktop });
    }
  });
});
