const { expect } = require('@playwright/test');
const PublishedBlock = require('../../libs/published-block.cjs');

class HeroVideo extends PublishedBlock {
  constructor(page) {
    super(page, 'main .edu-hero-video');
  }

  async open(baseURL, feature) {
    await super.open(baseURL, feature);
    await expect(this.block.and(this.page.locator('[data-block-status="loaded"]'))).toHaveCount(feature.count);
  }
}

module.exports = HeroVideo;
