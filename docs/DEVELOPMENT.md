# Development and qualification

[Back to REDLINE](../README.md)

## Local build

Use Git, Node.js 22+ and Python 3. Run from the frontend checkout:

```bash
node scripts/build159.cjs
python3 -m http.server 8080 --directory dist159
```

The standard build uses committed art and baked media. For cinematic re-rendering, install FFmpeg, Pillow and Playwright with Chrome separately. Intermediate build directories are ignored; the release manifest is generated, not edited.

## Automated tests

After building, run the current deterministic suites:

```bash
node scripts/test262-combat.cjs
node scripts/test263-recovery.cjs
node scripts/test268-touch.cjs
node scripts/test269-strategy.cjs
node scripts/test270-unit.cjs
node scripts/test277-unit.cjs
```

The build invokes the integrity verifier itself. Tests use explicit assertions; a nonzero exit must be investigated.

For the V276 rendered browser integration suite, install Playwright and make Google Chrome available:

```bash
npm install --no-save --no-package-lock playwright
npx playwright install chrome
node scripts/test-ui276.cjs
node scripts/test-ui277.cjs
```

The browser script launches its own localhost test server and records evidence under `../evidence/ui276/`. It uses controlled account/network fixtures; it does not contact real accounts to authenticate or settle matches. Test output is not a claim of live authenticated multiplayer qualification.

The gallery capture script `scripts/capture-repo-gallery.cjs` uses the real WebGL renderer and a deterministic QA camera placement. Set `REDLINE_TEST_COURSE` to `raven`, `grand`, `iron`, or `frost` and create `../evidence/repository-polish/` before running. Browser tooling requires a suitable WebGL-capable environment.

## Branch policy

- `main`: current playable frontend; keep changes narrowly scoped and buildable.
- `v147-render-authority`: Render's existing deployment branch. Change only with appropriate server testing and compatibility review.
- Use short-lived topic branches and pull requests for new features. Delete a topic branch after it is integrated and no deployment or unique work depends on it.

Never commit generated builds, private credentials, raw frame sequences, node_modules or unrelated user files. Do not force-update the production branch or remove a backend deployment branch.

## Release checklist

1. Build and verify the manifest.
2. Run relevant deterministic tests and rendered browser integration.
3. Capture actual screenshots and record known limitations.
4. Deploy the tested commit, then verify the public release marker and critical assets.
5. For network or auth changes, qualify live authenticated behavior separately; do not rely solely on fixtures.

Historical notes live in [archive/releases](archive/releases/) and prior branch-specific CI definitions in [archive/ci](archive/ci/). Those archived workflows are not active release gates.
