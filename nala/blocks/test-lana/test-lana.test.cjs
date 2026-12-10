const { test, expect } = require('@playwright/test');
const TestLana = require('./test-lana.fixture.page.cjs');
const { html, log } = require('./test-lana.spec.cjs');

let fixture;
test.describe('Isolated test LANA @test-lana @edu-blocks @isolated', () => {
  test.beforeEach(async ({ page }) => { fixture = new TestLana(page); });
  test.afterEach(async () => { await fixture.close(); });

  test('preserves authored content and logs only on click or keyboard activation', async ({ page }) => {
    await fixture.captureLogs();
    await fixture.open(html);
    await fixture.decorate();
    await expect(fixture.block.locator('p')).toHaveText('Authored logging test');
    await expect(fixture.button).toBeVisible();
    expect(await page.evaluate(() => window.lanaCalls)).toEqual([]);
    await fixture.button.click();
    expect(await page.evaluate(() => window.lanaCalls)).toEqual([log]);
    await fixture.button.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    expect(await page.evaluate(() => window.lanaCalls)).toEqual([log, log, log]);
  });

  test('remains usable when LANA is absent and picks up a later logger', async ({ page }) => {
    await fixture.open(html);
    await fixture.decorate();
    await fixture.button.click();
    await fixture.button.press('Enter');
    await page.evaluate(() => {
      window.lanaCalls = [];
      window.lana = { log: (...args) => window.lanaCalls.push(args) };
    });
    await fixture.button.click();
    expect(await page.evaluate(() => window.lanaCalls)).toEqual([log]);
  });
});
