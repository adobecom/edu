const BlockFixture = require('../../libs/block-fixture.cjs');

class TestLana extends BlockFixture {
  constructor(page) {
    super(page, 'test-lana');
    this.button = this.block.getByRole('button', { name: 'Log to LANA', exact: true });
  }

  async captureLogs() {
    await this.page.addInitScript(() => {
      window.lanaCalls = [];
      window.lana = { log: (...args) => window.lanaCalls.push(args) };
    });
  }
}

module.exports = TestLana;
