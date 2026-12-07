const PublishedBlock = require('../../libs/published-block.cjs');

class TestLana extends PublishedBlock {
  constructor(page) {
    super(page, 'main .test-lana');
    this.button = this.block.getByRole('button', { name: 'Log to LANA', exact: true });
  }

  static async captureLogs(page) {
    await page.addInitScript(() => {
      window.lanaCalls = [];
      window.lana = { log: (...args) => window.lanaCalls.push(args) };
    });
  }

  async open(baseURL, feature) {
    await TestLana.captureLogs(this.page);
    await super.open(baseURL, feature);
  }
}

module.exports = TestLana;
