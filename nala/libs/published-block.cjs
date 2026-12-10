const { expect } = require('@playwright/test');

class PublishedBlock {
  constructor(page, selector) {
    this.page = page;
    this.block = page.locator(selector);
  }

  async open(baseURL, feature) {
    const url = new URL(feature.path, baseURL);
    url.searchParams.set('martech', 'off');
    const response = await this.page.goto(url.href);
    if (!response) throw new Error(`No navigation response for published fixture: ${url.href}`);
    expect(response.ok(), `Published fixture unavailable: ${url.href} (${response.status()})`).toBe(true);
    await expect(this.page).toHaveURL(url.href);
    await expect(this.page.getByRole('heading', { name: feature.heading, exact: true })).toBeVisible();
    await expect(this.page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(this.block).toHaveCount(feature.count);
  }
}

module.exports = PublishedBlock;
