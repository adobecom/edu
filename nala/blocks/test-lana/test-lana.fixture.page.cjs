const BlockFixture = require('../../libs/block-fixture.cjs');
const { captureLogs } = require('./test-lana.page.cjs');

class TestLana extends BlockFixture {
  constructor(page) {
    super(page, 'test-lana');
    this.button = this.block.getByRole('button', { name: 'Log to LANA', exact: true });
  }

  async captureLogs() {
    await captureLogs(this.page);
  }
}

module.exports = TestLana;
