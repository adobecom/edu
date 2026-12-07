const BlockFixture = require('../../libs/block-fixture.cjs');

class HeroVideo extends BlockFixture {
  constructor(page) {
    super(page, 'edu-hero-video');
    this.mobile = this.block.locator('.mobile-only');
    this.desktop = this.block.locator('.desktop-only');
  }
}

module.exports = HeroVideo;
