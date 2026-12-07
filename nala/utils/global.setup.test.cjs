const { spawnSync } = require('child_process');
const path = require('path');
const { test, expect } = require('@playwright/test');

const cwd = path.resolve(__dirname, '../..');
const branchURL = 'https://nala-selection--edu--adobecom.aem.live';

function runSetup(valid) {
  return spawnSync(process.execPath, ['-e', `
    const Module = require('module');
    const originalLoad = Module._load;
    Module._load = function(request, ...args) {
      if (request === '../libs/baseurl.cjs') return { isBranchURLValid: async () => ${valid} };
      return originalLoad.call(this, request, ...args);
    };
    require('./nala/utils/global.setup.cjs')().then(() => {
      console.log('Selected URL:', process.env.PR_BRANCH_LIVE_URL);
    });
  `], {
    cwd,
    encoding: 'utf8',
    timeout: 10000,
    env: {
      ...process.env,
      GITHUB_ACTIONS: 'true',
      GITHUB_REF: 'refs/pull/190/merge',
      GITHUB_HEAD_REF: 'nala-selection',
      GITHUB_REPOSITORY: 'adobecom/edu',
      PR_BRANCH_LIVE_URL: '',
      prRepo: 'edu',
      prOrg: 'adobecom',
    },
  });
}

test.describe('Published branch selection @nopr', () => {
  test('failed branch health check stops execution instead of continuing on main', () => {
    const result = runSetup(false);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('Error in setting PR Branch test URL');
    expect(result.stdout).not.toContain('Selected URL:');
  });

  test('successful branch health check selects the PR branch', () => {
    const result = runSetup(true);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(`Selected URL: ${branchURL}`);
  });

  test('Playwright config uses the CI-exported branch before local or main defaults', () => {
    const result = spawnSync(process.execPath, ['-e', `
      console.log(require('./playwright.config.cjs').use.baseURL);
    `], {
      cwd,
      encoding: 'utf8',
      timeout: 10000,
      env: {
        ...process.env,
        PR_BRANCH_LIVE_URL: '',
        PR_BRANCH_LIVE_URL_GH: branchURL,
        LOCAL_TEST_LIVE_URL: 'https://main--edu--adobecom.aem.live',
      },
    });
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(branchURL);
  });
});
