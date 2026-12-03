const BlockFixture = require('../../libs/block-fixture.cjs');

class Unity extends BlockFixture {
  constructor(page) {
    super(page, 'unity');
    this.imports = [];
  }

  async mockWorkflow() {
    await this.page.route('**/unitylibs/core/workflow/workflow.js', (route) => {
      this.imports.push(route.request().url());
      return route.fulfill({
        contentType: 'application/javascript',
        headers: { 'access-control-allow-origin': '*' },
        body: `export default async function init(element, workflow, libs, version) {
          window.unityCall = { sameElement: element === document.querySelector('.unity'), workflow, libs, version, text: element.textContent.trim() };
          await new Promise((resolve) => { window.completeUnity = resolve; });
          window.unityCompleted = true;
        }`,
      });
    });
  }
}

module.exports = Unity;
