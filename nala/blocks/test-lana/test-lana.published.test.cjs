const { test, expect } = require('@playwright/test');
const TestLana = require('./test-lana.page.cjs');
const { features, log } = require('./test-lana.spec.cjs');

test.describe('Published test LANA @test-lana @edu-blocks @published', () => {
  test('authored block initializes and logs on click/keyboard without real telemetry', async ({ page, baseURL }) => {
    const block = new TestLana(page);
    await block.open(baseURL, features[0]);
    await expect(block.block).toContainText(features[0].content);
    await expect(block.block).toHaveAttribute('data-block-status', 'loaded');
    await expect(block.button).toBeVisible();
    await block.button.click();
    await block.button.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    expect(await page.evaluate(() => window.lanaCalls.filter(([message]) => message === 'testing'))).toEqual([log, log, log]);
  });
});
