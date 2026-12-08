const { expect } = require('@playwright/test');
const { FIXTURE_BASE_URL } = require('./constants.cjs');

class BlockFixture {
  constructor(page, name) {
    this.page = page;
    this.name = name;
    this.block = page.locator(`.${name}`);
    this.errors = [];
    page.on('pageerror', (error) => this.errors.push(error.message));
  }

  async open(html, query = '', hostname = '127.0.0.1') {
    await this.page.route('**/libs/**', async (route) => {
      const url = new URL(route.request().url());
      const headers = { ...route.request().headers() };
      delete headers.host;
      const upstream = `https://main--milo--adobecom.aem.live${url.pathname}${url.search}`;
      const response = await route.fetch({ url: upstream, headers });
      expect(response.ok(), `Milo request failed: ${upstream} (${response.status()})`).toBe(true);
      await route.fulfill({ response });
    });
    const url = new URL(`/test/blocks/fixtures/blocks.html${query}`, FIXTURE_BASE_URL);
    url.hostname = hostname;
    const response = await this.page.goto(url.href);
    expect(response.ok(), 'Local EDU block fixture must be available').toBe(true);
    await this.page.evaluate(({ name, content }) => new Promise((resolve, reject) => {
      const stylesheet = document.createElement('link');
      stylesheet.rel = 'stylesheet';
      stylesheet.href = `/edu/blocks/${name}/${name}.css`;
      stylesheet.onload = resolve;
      stylesheet.onerror = () => reject(new Error(`Unable to load ${name} stylesheet`));
      document.head.append(stylesheet);
      document.querySelector('main').innerHTML = content;
    }), { name: this.name, content: html });
  }

  async decorate(expectedError) {
    return this.page.evaluate(async ({ name, expectedError: expected }) => {
      const { default: init } = await import(`/edu/blocks/${name}/${name}.js`);
      const blocks = [...document.querySelectorAll(`.${name}`)];
      if (!blocks.length) throw new Error(`Missing authored ${name} fixture`);
      try {
        // Templates initialize before their dependent cards.
        await blocks.reduce(async (previous, block) => {
          await previous;
          await init(block);
        }, Promise.resolve());
      } catch (error) {
        // Firefox reports evaluate rejections as pageerrors, even for negative tests.
        if (!expected || error.message !== expected) throw error;
        return error.message;
      }
      if (expected) throw new Error(`Expected ${name} initialization to reject: ${expected}`);
      return undefined;
    }, { name: this.name, expectedError });
  }

  async close() {
    await this.page.unrouteAll({ behavior: 'wait' });
    expect(this.errors, 'Unexpected fixture browser errors').toEqual([]);
  }
}

module.exports = BlockFixture;
