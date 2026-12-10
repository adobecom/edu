import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

const cwd = fileURLToPath(new URL('../..', import.meta.url));
const branchURL = 'https://nala-selection--edu--adobecom.aem.live';
const stageURL = 'https://stage--edu--adobecom.aem.live';
const dependabotBranch = 'dependabot/npm_and_yarn/stage/playwright/test-1.65.0';
const dependabotURL = `https://${dependabotBranch.replaceAll('/', '-')}--edu--adobecom.aem.live`;

function runSetup(valid, env = {}) {
  return spawnSync(process.execPath, ['-e', `
    const Module = require('module');
    const originalLoad = Module._load;
    Module._load = function(request, ...args) {
      if (request === '../libs/baseurl.cjs') return { isBranchURLValid: async (url) => {
        console.log('Checked URL:', url);
        return ${valid};
      } };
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
      GITHUB_ACTOR: 'test-contributor',
      NALA_PR_AUTHOR: '',
      GITHUB_REF: 'refs/pull/190/merge',
      GITHUB_HEAD_REF: 'nala-selection',
      GITHUB_REPOSITORY: 'adobecom/edu',
      PR_BRANCH_LIVE_URL: '',
      prRepo: 'edu',
      prOrg: 'adobecom',
      ...env,
    },
  });
}

function runConfig(env = {}) {
  return spawnSync(process.execPath, ['-e', `
    console.log(require('./playwright.config.cjs').use.baseURL);
  `], {
    cwd,
    encoding: 'utf8',
    timeout: 10000,
    env: {
      ...process.env,
      GITHUB_ACTIONS: 'true',
      GITHUB_ACTOR: 'test-contributor',
      NALA_PR_AUTHOR: '',
      GITHUB_REF: 'refs/pull/190/merge',
      PR_BRANCH_LIVE_URL: '',
      PR_BRANCH_LIVE_URL_GH: branchURL,
      LOCAL_TEST_LIVE_URL: 'https://main--edu--adobecom.aem.live',
      ...env,
    },
  });
}

describe('Published branch selection', () => {
  test('failed branch health check stops execution instead of continuing on main', () => {
    const result = runSetup(false);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Error in setting PR Branch test URL/);
    assert.doesNotMatch(result.stdout, /Selected URL:/);
  });

  test('successful branch health check selects the PR branch', () => {
    const result = runSetup(true);
    assert.equal(result.status, 0);
    assert.ok(result.stdout.includes(`Selected URL: ${branchURL}`), result.stdout);
  });

  test('Playwright config uses the CI-exported branch before local or main defaults', () => {
    const result = runConfig();
    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), branchURL);
  });

  test('Dependabot PR validates and selects stage instead of its invalid preview hostname', () => {
    const result = runSetup(true, {
      GITHUB_ACTOR: 'dependabot[bot]',
      GITHUB_HEAD_REF: dependabotBranch,
      PR_BRANCH_LIVE_URL_GH: dependabotURL,
    });
    assert.equal(result.status, 0);
    assert.ok(result.stdout.includes(`Checked URL: ${stageURL}`), result.stdout);
    assert.ok(result.stdout.includes(`Selected URL: ${stageURL}`), result.stdout);
    assert.ok(!result.stdout.includes(`Checked URL: ${dependabotURL}`), result.stdout);
  });

  test('Dependabot PR still fails when stage is unavailable', () => {
    const result = runSetup(false, {
      GITHUB_ACTOR: 'dependabot[bot]',
      GITHUB_HEAD_REF: dependabotBranch,
    });
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(stageURL), result.stderr);
    assert.doesNotMatch(result.stdout, /Selected URL:/);
  });

  test('Contributor-triggered updates to a Dependabot PR still select stage', () => {
    const result = runSetup(true, {
      NALA_PR_AUTHOR: 'dependabot[bot]',
      GITHUB_HEAD_REF: dependabotBranch,
    });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes(`Selected URL: ${stageURL}`), result.stdout);
  });

  test('Playwright config selects stage for Dependabot before global setup runs', () => {
    const result = runConfig({
      NALA_PR_AUTHOR: 'dependabot[bot]',
      PR_BRANCH_LIVE_URL: dependabotURL,
      PR_BRANCH_LIVE_URL_GH: dependabotURL,
    });
    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), stageURL);
  });

  test('Dependabot-triggered contributor PR keeps its own branch URL', () => {
    const result = runConfig({
      GITHUB_ACTOR: 'dependabot[bot]',
      NALA_PR_AUTHOR: 'test-contributor',
    });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), branchURL);
  });

  test('Dependabot actor on a push does not override the selected branch', () => {
    const result = runConfig({
      GITHUB_ACTOR: 'dependabot[bot]',
      GITHUB_REF: 'refs/heads/main',
    });
    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), branchURL);
  });

  test('PR runner exports stage and discovers labeled suites for Dependabot', () => {
    const result = spawnSync('bash', ['./nala/utils/pr.run.sh'], {
      cwd,
      encoding: 'utf8',
      timeout: 10000,
      env: {
        ...process.env,
        GITHUB_ACTIONS: 'true',
        GITHUB_ACTOR: 'test-contributor',
        NALA_PR_AUTHOR: 'dependabot[bot]',
        GITHUB_REF: 'refs/pull/190/merge',
        GITHUB_HEAD_REF: dependabotBranch,
        GITHUB_REPOSITORY: 'adobecom/edu',
        GITHUB_ACTION_PATH: cwd,
        PR_BRANCH_LIVE_URL: '',
        prRepo: 'edu',
        prOrg: 'adobecom',
        labels: '@edu-hero-video',
        reporter: 'list --list',
      },
    });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes(`PR Branch live URL: ${stageURL}`), result.stdout);
    assert.match(result.stdout, /Listing tests:/);
    assert.match(result.stdout, /edu-live-firefox/);
    assert.match(result.stdout, /edu-live-webkit/);
    assert.match(result.stdout, /edu-hero-video\.published\.test\.cjs/);
  });
});
