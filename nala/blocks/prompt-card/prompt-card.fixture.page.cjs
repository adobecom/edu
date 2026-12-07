const BlockFixture = require('../../libs/block-fixture.cjs');
const { captureClipboard } = require('./prompt-card.page.cjs');

class PromptCard extends BlockFixture {
  constructor(page) {
    super(page, 'prompt-card');
    this.cards = page.locator('.prompt-card');
    this.toast = page.locator('.prompt-toast');
    this.liveRegion = page.locator('.prompt-a11y-action');
  }

  async open(html) {
    await captureClipboard(this.page);
    await super.open(html);
  }
}

module.exports = PromptCard;
