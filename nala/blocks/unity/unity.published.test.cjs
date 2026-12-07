const { test, expect } = require('@playwright/test');
const Unity = require('./unity.page.cjs');
const { features } = require('./unity.spec.cjs');

test.describe('Published Unity workflow @unity @edu-blocks @published', () => {
  [1440, 390].forEach((width) => {
    test(`${width}px: real workflow initializes controls and activates the file chooser`, async ({ page, baseURL }) => {
      await page.setViewportSize({ width, height: 900 });
      const block = new Unity(page);
      await block.open(baseURL, features[0]);
      await expect(block.host.getByRole('heading', { name: features[0].hostHeading })).toBeVisible();
      await expect(block.host).toHaveClass(/unity-enabled/);
      await expect(block.widget).toBeVisible();
      await expect(block.widget.getByRole('link', { name: 'Remove background', exact: true })).toBeVisible();
      await expect(block.chooseImage).toBeVisible();
      await expect(block.block).toBeHidden();
      await expect(block.block).toHaveAttribute('data-block-status', 'loaded');
      await expect.poll(() => block.host.locator('.interactive-area > picture img').evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
      const fileChooser = page.waitForEvent('filechooser');
      await block.chooseImage.focus();
      await page.keyboard.press('Enter');
      const chooser = await fileChooser;
      expect(chooser.isMultiple()).toBe(false);
      expect(await chooser.element().getAttribute('accept')).toBe('image/png,image/jpg,image/jpeg');
      // Do not supply a file or invoke real image-processing services.
    });
  });
});
