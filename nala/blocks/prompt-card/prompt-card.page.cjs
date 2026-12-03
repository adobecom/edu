const BlockFixture = require('../../libs/block-fixture.cjs');

class PromptCard extends BlockFixture {
  constructor(page) {
    super(page, 'prompt-card');
    this.cards = page.locator('.prompt-card');
    this.toast = page.locator('.prompt-toast');
    this.liveRegion = page.locator('.prompt-a11y-action');
  }

  async open(html) {
    await this.page.addInitScript(() => {
      window.clipboardWrites = [];
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (text) => { window.clipboardWrites.push(text); } },
      });
    });
    await super.open(html);
  }
}

module.exports = PromptCard;
