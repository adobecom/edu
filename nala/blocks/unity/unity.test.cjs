const { test, expect } = require('@playwright/test');
const Unity = require('./unity.fixture.page.cjs');
const { html, branches } = require('./unity.spec.cjs');

let fixture;
test.describe('Isolated Unity delegation @unity @edu-blocks @isolated', () => {
  test.beforeEach(async ({ page }) => { fixture = new Unity(page); });
  test.afterEach(async () => { await fixture.close(); });

  branches.forEach(({ host, query, libs }) => {
    test(`${host}${query}: passes the authored element and awaits education workflow completion`, async ({ page }) => {
      await fixture.open(html, query, host);
      await fixture.mockWorkflow();
      let settled = false;
      const decoration = fixture.decorate().then(() => { settled = true; });
      await expect.poll(() => page.evaluate(() => window.unityCall)).toEqual({ sameElement: true, workflow: 'education', libs, version: 'v2', text: 'Authored education workflow' });
      const importUrl = new URL(`${libs}/core/workflow/workflow.js`, page.url()).href;
      expect(fixture.imports).toEqual([importUrl]);
      await expect(fixture.block).toBeHidden();
      expect(await page.evaluate(() => window.unityCompleted)).toBeUndefined();
      expect(settled).toBe(false);
      await page.evaluate(() => window.completeUnity());
      await decoration;
      expect(await page.evaluate(() => window.unityCompleted)).toBe(true);
    });
  });

  test('invalid development branch rejects before importing a workflow', async () => {
    await fixture.open(html, '?unitylibs=invalid.branch', 'localhost');
    await fixture.mockWorkflow();
    expect(await fixture.decorate('Invalid branch name.')).toBe('Invalid branch name.');
    expect(fixture.imports).toEqual([]);
  });

  test('workflow initialization errors propagate to the caller', async ({ page }) => {
    await fixture.open(html);
    await page.route('**/unitylibs/core/workflow/workflow.js', (route) => route.fulfill({
      contentType: 'application/javascript',
      body: 'export default async function init() { throw new Error("Workflow initialization failed"); }',
    }));
    expect(await fixture.decorate('Workflow initialization failed')).toBe('Workflow initialization failed');
  });
});
