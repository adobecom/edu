# Milo goes to college
Use this project template to create a Milo site.

## Steps

1. Copy existing [`college`](https://adobe.sharepoint.com/:f:/r/sites/adobecom/Shared%20Documents/demos/college) content folder to your sharepoint and give helix@adobe.com View access
2. Click "[Use this template](https://github.com/adobecom/milo-college/generate)" Github button on this project.
3. Install the [AEM Code Sync Bot](https://github.com/apps/aem-code-sync)

From your newly created project

1. Install the [Helix Bot](https://github.com/apps/helix-bot/installations/new).
2. Change the fstab.yaml file to point to your content.
3. Add the project to the [Helix Sidekick](https://github.com/adobe/helix-sidekick).
4. Start creating your content.

## Developing
1. Install the [Helix CLI](https://github.com/adobe/helix-cli): `sudo npm install -g @adobe/aem-cli`
1. Run `aem up` this repo's folder. (opens your browser at `http://localhost:3000`)
1. Open this repo's folder in your favorite editor and start coding.

## Testing
```sh
npm run test
```
or:
```sh
npm run test:watch
```
This will give you several options to debug tests. Note: coverage may not be accurate.

### Nala end-to-end tests

Run the published media fixture against stage in all three desktop browsers:

```sh
LOCAL_TEST_LIVE_URL=https://stage--edu--adobecom.aem.live npx playwright test nala/blocks/media/media.test.cjs --project=edu-live-chromium --project=edu-live-firefox --project=edu-live-webkit
```

Media tests resolve their fixture path against the configured base URL, with or
without a trailing slash. The temporary demo suite has been removed, but media
coverage still uses `/drafts/nala/demo/demo-page`; retain that published page
until the media fixture is migrated.

The entitlement-check integration tests always use the local checkout. Playwright
starts and stops a loopback-only Web Dev Server on port 2001 automatically; keep
that port available. The tests proxy real Milo libraries and mock eligibility
responses and destination navigation. No AEM publishing of `test/` is required;
it remains excluded by `.hlxignore`.
Responsive geometry checks cover overflow and content reachability, not exact
dimensions, spacing, centering, or layout stability.

Run the suite against a branch (Chromium by default):

```sh
npm run nala <branch>
```

Published-page tests use the selected branch URL; entitlement fixtures use the
local server regardless of that URL.

#### Repo-owned block coverage

The `prompt-card`, `edu-hero-video`, `unity`, and `test-lana` suites also use
the loopback fixture server and import block JavaScript and CSS from this
checkout. They follow the `.page.cjs`, `.spec.cjs`, and `.test.cjs` conventions.
Run all four in the same three browsers selected by CI:

```sh
npx playwright test --grep @edu-blocks --project=edu-live-chromium --project=edu-live-firefox --project=edu-live-webkit --reporter=list
```

Use an individual block tag, such as `--grep @prompt-card`, for a targeted run.
The existing PR/push workflow discovers these suites automatically; they are
not tagged `@nopr`. PR `@` labels still filter tests through `pr.run.sh`.
No publishing of `/drafts/nala/blocks` or `test/` is needed for these suites.
Missing fixture files, stylesheets, block imports, and required Milo responses
fail tests rather than being skipped.

Prompt coverage includes standalone and template overrides, groups and inline
template/groups, filtered JSON and empty/unavailable responses, click/Enter/Space
copying, toast dismissal/timeout, repeated live announcements, and row-limited
View all. Clipboard writes are captured without browser permission prompts.
The fixture supplies grid columns and a fixed-height frame because section layout
belongs to the site, not the prompt block. This isolates width changes from
height feedback when cards are hidden; the block's real ResizeObserver and
styles handle hiding and expansion.

Hero coverage uses the real upstream Milo background decorator, including
background-row selection, picture-in-picture attributes, color backgrounds,
constrained width, rounded variants, and responsive visibility at 599/600/601px.
At exactly 600px both mobile and desktop are visible under the current CSS.
Video elements have no remote media sources: codec playback, loading, and motion
behavior are not covered.

Unity coverage mocks only the external workflow module and verifies the actual
EDU delegation contract: authored element, education workflow, library selection,
`v2`, awaited completion, invalid branch rejection, and propagated errors.
It does not claim coverage of the external Unity UI; the wrapper is intentionally
hidden. No published education-workflow integration fixture is configured.
LANA coverage captures exact logging calls for click/keyboard activation and
late logger availability without loading telemetry or site bootstrap.
Milo utilities are proxied from `main--milo--adobecom.aem.live`, as in the
entitlement integration suite, so those tests require network access.

CI retains one retry and succeeds when a test recovers. The custom summary counts
each final test once and reports flaky tests separately from expected passes,
unexpected failures, and skips; the built-in list/GitHub reporters remain enabled.
Failed CI runs retain Playwright traces and error contexts in the
`nala-test-results` artifact for seven days.
Reporter regression tests are tagged `@nopr` to keep synthetic summaries out of
the live PR suite. Run them explicitly:

```sh
npx playwright test nala/utils/base-reporter.test.cjs --project=edu-live-chromium --reporter=list
```

### Read-only merge setup verification

The manual **Verify EDU merge setup (read-only)** workflow validates the six
merge secrets available to a job using `express_pr_merge`, authenticates the
App, checks its configured permissions, and reads EDU's branches, PRs, labels,
and checks using a repository-scoped read-only installation token. It never
imports or executes the merge scripts and needs no dependency installation.
Secret values are not printed.

Publish `verify-merge-setup.yaml` and `verify-merge-setup.mjs` to the default
branch (`stage`) before using **Actions > Verify EDU merge setup (read-only) >
Run workflow**. Use a reviewed ref: the job has access to the App private key.
The workflow has no push, pull-request, scheduled, or repository-dispatch trigger.
Token creation/revocation and Actions run/deployment records are its only
lifecycle writes; it does not modify PRs, comments, labels, repository settings,
or branches.

A passing run does not prove branch-rule bypass or merge eligibility, confirm
which secret scope supplied each value, approve the release calendar, or test
the merge scripts. Missing or invalid configuration and denied reads fail the
run rather than returning a success-shaped preview.

Run the focused local tests with:

```sh
node --test .github/workflows/verify-merge-setup.test.mjs
```

## Security
1. Create a Service Now ID for your project via [Service Registry Portal](https://adobe.service-now.com/service_registry_portal.do#/search)
2. Update the `.kodiak/config.yaml` file to make sure valid team members are assigned security vulnerability Jira tickets.
