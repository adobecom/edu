const { test, expect } = require('@playwright/test');
const PromptCard = require('./prompt-card.page.cjs');
const { features } = require('./prompt-card.spec.cjs');

test.describe('Published prompt card @prompt-card @edu-blocks @published', () => {
  [1440, 390].forEach((width) => {
    test(`${width}px: authored standalone/group content and copying`, async ({ page, baseURL }) => {
      await page.setViewportSize({ width, height: 900 });
      const block = new PromptCard(page);
      const feature = features[0];
      await block.open(baseURL, feature);
      await expect(block.block.locator('.prompt-title')).toHaveText(feature.titles);
      await expect(block.block.locator('.prompt-copy')).toHaveText(feature.prompts);
      await expect(block.block.first().getByRole('button')).toHaveAccessibleName(`Copy lesson ${feature.prompts[0]}`);
      // Keep the five-second autohide from racing click actionability in CI.
      await page.clock.install();
      await page.clock.pauseAt(new Date(Date.now() + 1000));
      await block.block.first().locator('.prompt-title').click();
      await expect(block.toast).toBeVisible();
      await expect(block.toast).toHaveText('Lesson copied');
      await block.toast.locator('.prompt-close').click();
      await expect(block.toast).toBeHidden();
      const groupButton = block.block.nth(1).getByRole('button');
      await groupButton.focus();
      await page.keyboard.press('Enter');
      await expect(block.liveRegion).toHaveText('Copied to clipboard');
      await page.keyboard.press('Space');
      await expect(block.liveRegion).toHaveText('Copied to clipboard.');
      expect(await page.evaluate(() => window.clipboardWrites)).toEqual([
        feature.prompts[0], feature.prompts[1], feature.prompts[1],
      ]);
    });
  });
});
