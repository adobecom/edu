const { test, expect } = require('@playwright/test');
const PromptCard = require('./prompt-card.fixture.page.cjs');
const {
  card, group, prompts, standalone, template, templateGroup,
} = require('./prompt-card.spec.cjs');

let fixture;
test.describe('Isolated prompt card @prompt-card @edu-blocks @isolated', () => {
  test.beforeEach(async ({ page }) => { fixture = new PromptCard(page); });
  test.afterEach(async () => { await fixture.close(); });

  test('standalone preserves content and copies from the blade', async ({ page }) => {
    await fixture.open(standalone);
    await fixture.decorate();
    await expect(fixture.cards.locator('h3')).toHaveText('Summarize');
    await expect(fixture.cards.locator('.prompt-prefix')).toHaveText('Study');
    await expect(fixture.cards.locator('.prompt-copy')).toHaveText(prompts[0].prompt);
    await expect(fixture.cards.getByRole('button')).toHaveAccessibleName(`Copy lesson ${prompts[0].prompt}`);
    await expect(fixture.cards.locator('.prompt-blade')).toHaveAttribute('daa-ll', 'promptcard-Study-Summarize');
    await expect(fixture.cards.locator('#prompt')).toBeHidden();
    await fixture.cards.locator('h3').click();
    expect(await page.evaluate(() => window.clipboardWrites)).toEqual([prompts[0].prompt]);
    await expect(fixture.toast).toBeVisible();
    await expect(fixture.toast).toHaveText('Lesson copied');
    await fixture.toast.locator('.prompt-close').click();
    await expect(fixture.toast).toBeHidden();
  });

  test('templates supply defaults and card values override them', async () => {
    await fixture.open(`${template}${card(prompts[0])}${standalone}`);
    await fixture.decorate();
    await expect(fixture.cards).toHaveCount(2);
    await expect(fixture.cards.nth(0).getByRole('button')).toHaveText('Use prompt');
    await expect(fixture.cards.nth(1).getByRole('button')).toHaveText('Copy lesson');
    await fixture.cards.nth(0).getByRole('button').click();
    await expect(fixture.toast).toHaveText('Prompt copied');
    await fixture.cards.nth(1).getByRole('button').click();
    await expect(fixture.toast).toHaveCount(1);
    await expect(fixture.toast).toHaveText('Lesson copied');
  });

  test('group supports Enter and Space, repeated announcements, and timed toast dismissal', async ({ page }) => {
    await fixture.open(group());
    await fixture.decorate();
    await page.clock.install();
    await expect(fixture.cards).toHaveCount(prompts.length);
    await expect(fixture.liveRegion).toHaveAttribute('aria-live', 'polite');
    const button = fixture.cards.first().getByRole('button');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(fixture.liveRegion).toHaveText('Copied to clipboard');
    await page.keyboard.press('Space');
    await expect(fixture.liveRegion).toHaveText('Copied to clipboard.');
    expect(await page.evaluate(() => window.clipboardWrites)).toEqual([prompts[0].prompt, prompts[0].prompt]);
    await expect(fixture.toast).toBeVisible();
    await page.clock.fastForward(5000);
    await expect(fixture.toast).toBeHidden();
  });

  [false, true].forEach((inlineTemplate) => {
    test(`${inlineTemplate ? 'inline template/group' : 'template then group'}: responsive rows and View all`, async ({ page }) => {
      await page.setViewportSize({ width: 900, height: 800 });
      await fixture.open(inlineTemplate ? templateGroup : `${template}${group()}`);
      await fixture.decorate();
      await expect(fixture.cards).toHaveCount(5);
      await expect(page.locator('.prompt-card:visible')).toHaveCount(2);
      await page.locator('.section').evaluate((section) => { section.style.gridTemplateColumns = '1fr'; });
      await page.setViewportSize({ width: 390, height: 800 });
      await expect(page.locator('.prompt-card:visible')).toHaveCount(1);
      await page.getByText('View all', { exact: true }).click();
      await expect(page.locator('.prompt-card:visible')).toHaveCount(5);
      await expect(page.locator('.view-all')).toHaveCount(0);
      await page.setViewportSize({ width: 900, height: 800 });
      await expect(page.locator('.prompt-card:visible')).toHaveCount(5);
    });
  });

  test('omits View all when the configured rows fit every card', async ({ page }) => {
    await fixture.open(`${card({ rows: '3' }, 'template')}${group()}`);
    await fixture.decorate();
    await expect(page.locator('.prompt-card:visible')).toHaveCount(5);
    await expect(page.locator('.view-all')).toHaveCount(0);
  });

  test('JSON filters by authored metadata and copies the matching prompt', async ({ page }) => {
    let requests = 0;
    await fixture.open(card({ json: '/prompts.json', prefix: 'Study', title: 'Practice' }, 'json'));
    await page.route('**/prompts.json', (route) => {
      requests += 1;
      return route.fulfill({ json: { data: [...prompts, { prefix: 'Other', title: 'Practice', prompt: 'Do not match.' }] } });
    });
    await fixture.decorate();
    expect(requests).toBe(1);
    await expect(fixture.cards).toHaveCount(1);
    await expect(fixture.cards.locator('h3')).toHaveText('Practice');
    await fixture.cards.getByRole('button').click();
    expect(await page.evaluate(() => window.clipboardWrites)).toEqual([prompts[1].prompt]);
    await expect(fixture.liveRegion).toHaveText('Copied to clipboard');
  });

  test('JSON with no matches does not render unrelated cards', async ({ page }) => {
    await fixture.open(card({ json: '/prompts.json', prefix: 'Missing' }, 'json'));
    await page.route('**/prompts.json', (route) => route.fulfill({ json: { data: prompts } }));
    await fixture.decorate();
    await expect(fixture.cards).toHaveCount(0);
    await expect(page.getByText('View all', { exact: true })).toHaveCount(0);
  });

  test('unavailable JSON removes the authored placeholder without copy controls', async ({ page }) => {
    await fixture.open(card({ json: '/prompts.json' }, 'json'));
    await page.route('**/prompts.json', (route) => route.fulfill({ status: 503 }));
    await fixture.decorate();
    await expect(fixture.cards).toHaveCount(0);
    await expect(page.getByRole('button')).toHaveCount(0);
    expect(await page.evaluate(() => window.clipboardWrites)).toEqual([]);
  });
});
