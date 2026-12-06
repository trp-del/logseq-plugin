#!/usr/bin/env python3
"""The version raised and its notes added to the README, in one step.

  python3 release.py <version> <Added|Changed|Fixed> "<the notes, as Markdown bullets>"

Run from the repository's root. Writes package.json's version and adds "### <head> in <version>" after the last such
heading in README.md. Then: node tools/check.js, commit, push to main; the workflow builds the release (wait-release.sh).
Which number to raise: CLAUDE.md, Releasing."""
import sys, re
ver, head, note = sys.argv[1], sys.argv[2], sys.argv[3]
assert re.fullmatch(r'\d+\.\d+\.\d+', ver) and head in ('Added', 'Changed', 'Fixed'), __doc__
s = open('README.md').read()
last = [m for m in re.finditer(r'^### (Added|Changed|Fixed) in (\d+\.\d+\.\d+)', s, re.M)][-1]
j = s.find('\n### ', last.end()); j = len(s) if j < 0 else j
s = s[:j].rstrip('\n') + f'\n\n### {head} in {ver}\n\n{note.strip()}\n' + s[j:]
open('README.md', 'w').write(s)
p = open('package.json').read(); p = re.sub(r'"version": "[^"]+"', f'"version": "{ver}"', p, 1); open('package.json', 'w').write(p)
print('README.md and package.json now say', ver)
