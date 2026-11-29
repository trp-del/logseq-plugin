# Logseq Plugin

## Releasing

Development happens in the cloud and releases are built on GitHub's side by `.github/workflows/release.yml`: raise the
version in `package.json` and merge to `main`. If no tag `v<version>` exists yet, the workflow runs `tools/release.sh`, creates
the tag and publishes a release with `dist/logseq-plugin-v<version>.zip` attached (it can also be run by hand from the Actions
tab). Logseq's **Install plugin from GitHub release** reads the latest release and takes the first `.zip` attached to it.

Releases and GitHub Actions runs are reserved for substantial releases: a version bump needs a lot of changes behind it, not
one small fix or tweak. Do not raise the version in `package.json`, merge a bump to `main`, or run the release workflow for
small changes; let them gather on `main` until there is enough for a release.

Bringing the folder the owner's Logseq loads to a release (`sh ~/logseq-workspace/logseq-plugin/tools/sync-loaded.sh`) can only
run on the owner's computer, so it is the owner's step after a release; say so rather than claiming it done.

Build and release from your own copy (`logseq-workspace/work/<name>/`), never from `logseq-workspace/logseq-plugin/`, which only ever
holds the latest release (`logseq-workspace/CLAUDE.md`).
