const PublishedBlock = require('../../libs/published-block.cjs');

class Unity extends PublishedBlock {
  constructor(page) {
    super(page, 'main .unity');
    this.host = page.locator('main .aside');
    this.widget = this.host.locator('.unity-widget');
    this.chooseImage = this.widget.getByRole('link', { name: /^Choose image/ });
  }
}

module.exports = Unity;
