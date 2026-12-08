const PublishedBlock = require('../../libs/published-block.cjs');

class PromptCard extends PublishedBlock {
  constructor(page) {
    super(page, 'main .prompt-card');
    this.toast = page.locator('.prompt-toast');
    this.liveRegion = page.locator('.prompt-a11y-action');
  }

  static async captureClipboard(page) {
    await page.addInitScript(() => {
      window.clipboardWrites = [];
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (text) => { window.clipboardWrites.push(text); } },
      });
    });
  }

  async open(baseURL, feature) {
    await PromptCard.captureClipboard(this.page);
    await super.open(baseURL, feature);
  }
}

module.exports = PromptCard;
