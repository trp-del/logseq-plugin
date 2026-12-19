# Nodus

## Working with the owner

Before any work here, and before any message to the owner, use the skill `logseq-plugin-work`
(`.claude/skills/logseq-plugin-work/`): how to talk to the owner (plain everyday English, one large picture per finding, one
question), how to look and check in the real test Logseq, and what the owner has already decided
(`references/decided.md` there: read it before proposing, add to it when the owner decides something).

## Releasing

Development happens in the cloud and releases are built on GitHub's side by `.github/workflows/release.yml`: raise the
version in `package.json` and merge to `main`. If no tag `v<version>` exists yet, the workflow runs `tools/release.sh`, creates
the tag and publishes a release with `dist/logseq-plugin-v<version>.zip` attached (it can also be run by hand from the Actions
tab). Logseq's **Install plugin from GitHub release** reads the latest release and takes the first `.zip` attached to it.

Finished work reaches `main` by a pull request merged without the owner: commit, run the checks, push the branch, open a pull
request, wait for GitHub's code scan, then merge it yourself; where the scan finds a problem, fix it on the branch, wait again,
then merge (the owner, 19 December 2026: "After every PR, wait for scan, then merge it. if there is an isssue, fix it, then
merge fixed PR"). GitHub refuses a push straight to `main` until the scan has run, and it runs on pull requests only.

When to release and what to number it is yours to decide, without asking (the owner, 4 December 2026: "You don't have to
ask me when to release a new version or how to number it. I leave that up to you"; before, a bump was kept for a lot of
changes). The owner tries changes on their Mac through releases, so release once a change they will want to try is finished,
checked and on `main`, and say which version it is in. Gather small fixes made in one go into one release, not one each.
Number by what changed: a fix or a tweak raises the last number, a new feature the middle one, a feature removed or made to
work another way the middle one too. Add the version's notes to the README with the bump.

A copy installed with **Install plugin from GitHub release** (effect box ticked) gets a new release when the owner presses u p
or uses Logseq's plugins page: it never updates itself (the setting "Update itself" was taken out in 0.81.0, the owner, 16
December 2026). Only a copy loaded from a folder needs `sh ~/logseq-workspace/logseq-plugin/tools/sync-loaded.sh`,
which runs only on the owner's computer; say so rather than claiming it done.

Build and release from your own copy (`logseq-workspace/work/<name>/`), never from `logseq-workspace/logseq-plugin/`, which only ever
holds the latest release (`logseq-workspace/CLAUDE.md`).
