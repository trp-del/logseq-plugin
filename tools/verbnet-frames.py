# Builds vendor/verbnet-frames.json from a copy of VerbNet 3.4 (git clone https://github.com/cu-clear/verbnet): run it in the folder that holds verbnet/,
# then copy verbnet-frames.json into vendor/. Its license and citation are in vendor/VERBNET-LICENSE.txt.
import xml.etree.ElementTree as ET, glob, json, collections, sys
lemmas = collections.defaultdict(set); classes = {}
def walk(cls, inherited_members=None):
    cid = cls.get('ID')
    roles = [r.get('type') for r in cls.findall('./THEMROLES/THEMROLE')]
    slots = collections.defaultdict(collections.Counter)
    for syn in cls.findall('./FRAMES/FRAME/SYNTAX'):
        seen_verb = False; nps_after = 0; prep = None
        for el in syn:
            if el.tag == 'VERB': seen_verb = True; continue
            if el.tag == 'PREP':
                v = (el.get('value') or '').strip()
                prep = v if v else '*'   # a set of words ("to for"), or any preposition of a kind (none named)
                continue
            if el.tag == 'NP':
                role = el.get('value')
                if not role: continue
                if not seen_verb: slots['subj'][role] += 1
                elif prep:
                    for p in prep.split(): slots['prep:' + p.lower()][role] += 1
                    prep = None
                else:
                    nps_after += 1; slots['obj' if nps_after == 1 else 'obj2'][role] += 1
    # roles of a subclass are its own plus its parent's
    members = [m.get('name') for m in cls.findall('./MEMBERS/MEMBER')]
    classes[cid] = {'roles': roles, 'slots': {k: dict(v) for k, v in slots.items()}}
    for m in members:
        if m: lemmas[m.replace('_', ' ').lower()].add(cid)
    for sub in cls.findall('./SUBCLASSES/VNSUBCLASS'):
        sub_roles = [r.get('type') for r in sub.findall('./THEMROLES/THEMROLE')]
        walk(sub)
        c = classes[sub.get('ID')]
        c['roles'] = sorted(set(c['roles']) | set(roles))
        for k, v in classes[cid]['slots'].items():   # a subclass reads its parent's frames too
            for r, n in v.items(): c['slots'].setdefault(k, {})[r] = c['slots'].get(k, {}).get(r, 0) + n
for f in sorted(glob.glob('verbnet/verbnet3.4/*.xml')):
    walk(ET.parse(f).getroot())
out = {'v': 'VerbNet 3.4', 'lemmas': {k: sorted(v) for k, v in sorted(lemmas.items())}, 'classes': classes}
s = json.dumps(out, separators=(',', ':'))
open('verbnet-frames.json', 'w').write(s)
print(len(out['lemmas']), len(classes), len(s))
print(out['lemmas'].get('pay'), out['lemmas'].get('settle'), out['lemmas'].get('reimburse'), out['lemmas'].get('visit'), out['lemmas'].get('call'))
print(json.dumps(classes[out['lemmas']['pay'][0]]))
