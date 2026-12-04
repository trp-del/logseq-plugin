/* The ontology read by a model: what is sent, how it is asked, and what of its answer is taken. No Logseq here and no network.
   Only the structure goes: the tags as an outline with how many nodes hold each, the properties each tag gives, each
   property's kind, how many nodes hold it, and the tags its values must have. Never a word from a bullet or a page, the
   rules page alone excepted, which is written to be read.
     structure(facts)        the text sent. facts: { tags: id -> { id, title, parents }, counts: tag id -> n,
                             props: ident -> { ident, title, type, many, range: [tag id], hidden }, byTag: tag id -> [ident],
                             filled: ident -> n }
     system(rules)           the standing words: who the model is here, the person's rules (the rules page, as written), and
                             the shape of the answer
     SCHEMA                  that shape as a JSON schema (Claude is held to it; a local model is shown it)
     claude(model, rules, text) / claudeRead(body)   the request to Anthropic's Messages API, and its answer read
     ollama(model, rules, text) / ollamaRead(body)   the same for a model run on this computer by Ollama
     read(answer, facts)     the findings taken from the answer: [{ title, why, fix, says }]. A fix is kept only where every name
                             in it is one thing of the graph and the change would change something:
                               { kind: 'move', tag, under }     a tag put under another, under: '' for the top
                               { kind: 'rename', what: 'tag' | 'property', name, to }
                               { kind: 'give' | 'take', property, tag }
                               { kind: 'merge', from, into }    told only: merging is done in Ontology, looked at first
                             each with the ids it names (tagId, underId, propIdent) and says, the words of its button
     draft(tops)             the rules page as it is first written, for the person to make their own: [[line, [lines under]]] */
(function (root) {
const low = words => String(words ?? '').trim().toLowerCase();
const KIND = { default: 'text', number: 'number', date: 'date', datetime: 'date and time', checkbox: 'checkbox', url: 'web address', node: 'link to a node', asset: 'file' };

function structure(facts) {
  const { tags = new Map(), counts = new Map(), props = new Map(), byTag = new Map(), filled = new Map() } = facts || {};
  const kids = new Map(), tops = [];
  const byName = (a, b) => a.title.localeCompare(b.title);
  for (const tag of tags.values()) {
    const up = (tag.parents || []).filter(id => tags.has(id));
    if (!up.length) tops.push(tag);
    for (const id of up) (kids.get(id) || kids.set(id, []).get(id)).push(tag);
  }
  const lines = ['TAGS (an outline: a tag sits under the tag it is indented below; the number is how many nodes hold it or a tag below it; in brackets, the properties the tag itself gives)'];
  const seen = new Set();
  const walk = (tag, depth) => {
    const own = (byTag.get(tag.id) || []).map(ident => props.get(ident)?.title).filter(Boolean);
    const also = (tag.parents || []).filter(id => tags.has(id)).length > 1 ? ' (also under: ' + tag.parents.map(id => tags.get(id)?.title).filter(Boolean).join(', ') + ')' : '';
    lines.push(`${'  '.repeat(depth)}- ${tag.title}  ${counts.get(tag.id) || 0}${own.length ? '  [' + own.join(', ') + ']' : ''}${also}`);
    if (seen.has(tag.id)) return;
    seen.add(tag.id);
    for (const kid of (kids.get(tag.id) || []).sort(byName)) walk(kid, depth + 1);
  };
  for (const tag of tops.sort(byName)) walk(tag, 0);
  if (!tags.size) lines.push('(no tags yet)');
  const given = new Map();
  for (const [id, idents] of byTag) for (const ident of idents) if (tags.has(id)) (given.get(ident) || given.set(ident, []).get(ident)).push(tags.get(id).title);
  lines.push('', 'PROPERTIES (name: kind; the tags that give it; how many nodes hold a value)');
  const all = [...props.values()].sort(byName);
  for (const prop of all) {
    const range = (prop.range || []).map(id => tags.get(id)?.title).filter(Boolean);
    const on = given.get(prop.ident) || [];
    lines.push(`- ${prop.title}: ${KIND[prop.type] || prop.type || 'text'}${prop.many ? ', many values' : ''}${range.length ? ', its values must be ' + range.join(' or ') : ''}${prop.hidden ? ', hidden while empty' : ''}; ${on.length ? 'given by ' + on.sort().join(', ') : 'given by no tag'}; held by ${filled.get(prop.ident) || 0}`);
  }
  if (!all.length) lines.push('(no properties yet)');
  return lines.join('\n');
}

const FIX = {
  type: 'object', additionalProperties: false, required: ['kind', 'tag', 'under', 'property', 'name', 'to', 'from', 'into'],
  properties: {
    kind: { type: 'string', enum: ['none', 'move', 'rename-tag', 'rename-property', 'give', 'take', 'merge'] },
    tag: { type: 'string' }, under: { type: 'string' }, property: { type: 'string' }, name: { type: 'string' }, to: { type: 'string' }, from: { type: 'string' }, into: { type: 'string' },
  },
};
const SCHEMA = {
  type: 'object', additionalProperties: false, required: ['findings'],
  properties: { findings: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['title', 'why', 'fix'], properties: { title: { type: 'string' }, why: { type: 'string' }, fix: FIX } } } },
};

function system(rules) {
  return [
    'You review the ontology of one person’s Logseq graph: its tags (the kinds of things, in an outline where a tag sits under the tag it is a kind of) and its properties (what is said about a thing, given to nodes by their tags; a tag’s nodes also get the properties of every tag above it).',
    'You are given the structure only: names, the outline, kinds of properties and counts. You never see what the person wrote in their notes, so judge the structure and nothing else.',
    '',
    'The person has written down how their system must be. These rules are the whole measure: think exactly as they say. Do not bring in a preference, a convention or a best practice of your own that the rules do not state, and do not soften a rule you would have put differently. Where the rules are silent, say nothing.',
    '',
    '<rules>', String(rules || '').trim() || '(the rules page is empty: report nothing)', '</rules>',
    '',
    'Report each place where the structure breaks a rule. For each finding:',
    '- title: one short plain sentence naming the thing and what is off.',
    '- why: one or two plain sentences, saying which rule it breaks, in the rule’s own words where you can.',
    '- fix: the one change that would mend it, when a single simple change does; otherwise kind "none". Names must be copied exactly as they stand in the structure. Fill only the fields the kind uses and leave the others as empty strings:',
    '  - move: tag, under (the tag it should sit under; "" for the top of the outline)',
    '  - rename-tag: name (as it stands), to (the new name)',
    '  - rename-property: name, to',
    '  - give: property, tag (put the property on that tag)',
    '  - take: property, tag (take the property off a tag that itself gives it)',
    '  - merge: from, into (two tags or two properties that are one thing; the person does this themselves)',
    '',
    'Report only clear breaks, the most important first, twenty at most. A structure that keeps the rules gets an empty list: that is a good answer. Never invent a tag or a property that is not in the structure, except as the new name of a rename.',
    '',
    'Answer with JSON only, in this shape: {"findings":[{"title":"…","why":"…","fix":{"kind":"move","tag":"…","under":"…","property":"","name":"","to":"","from":"","into":""}}]}',
  ].join('\n');
}
const asks = text => `Here is the structure of my graph. Review it against my rules.\n\n${text}`;

function claude(model, rules, text) {
  return { model: model || 'claude-opus-5-5', max_tokens: 16000, system: system(rules), messages: [{ role: 'user', content: asks(text) }], output_config: { format: { type: 'json_schema', schema: SCHEMA } } };
}
/* The answer of either service read: { text } or { error }, the error in words a person can act on. */
function claudeRead(body) {
  let data = body;
  if (typeof body === 'string') { try { data = JSON.parse(body); } catch (error) { return { error: 'Claude’s answer could not be read: ' + String(body).slice(0, 140) }; } }
  if (!data || typeof data !== 'object') return { error: 'Claude gave no answer' };
  if (data.type === 'error' || data.error) {
    const kind = data.error?.type || '', said = data.error?.message || '';
    if (kind === 'authentication_error') return { error: 'Claude did not take the API key. Look at it in Preferences, under Tags and properties.' };
    if (kind === 'permission_error' || kind === 'not_found_error') return { error: `Claude refused the request (${said || kind}). The model’s name in Preferences may be wrong.` };
    if (kind === 'rate_limit_error' || kind === 'overloaded_error') return { error: 'Claude is busy just now. Try again in a minute.' };
    if (kind === 'billing_error') return { error: `Claude says the account cannot pay for this: ${said}` };
    return { error: `Claude answered with an error: ${said || kind || 'unknown'}` };
  }
  if (data.stop_reason === 'refusal') return { error: 'Claude declined to review this.' };
  const text = (Array.isArray(data.content) ? data.content : []).filter(block => block?.type === 'text').map(block => block.text).join('');
  if (!text) return { error: 'Claude gave no answer' };
  if (data.stop_reason === 'max_tokens') return { error: 'Claude’s answer was cut short: the ontology is too large for one review.' };
  return { text };
}
function ollama(model, rules, text) {
  return { model: model || 'qwen3.6:27b', stream: false, format: SCHEMA, options: { temperature: 0 }, messages: [{ role: 'system', content: system(rules) }, { role: 'user', content: asks(text) }] };
}
function ollamaRead(body, model) {
  let data = body;
  if (typeof body === 'string') { try { data = JSON.parse(body); } catch (error) { return { error: 'The local model’s answer could not be read: ' + String(body).slice(0, 140) }; } }
  if (!data || typeof data !== 'object') return { error: 'The local model gave no answer' };
  if (data.error) return { error: /not found/i.test(String(data.error)) ? `Ollama has no model called “${model}”. Get it with: ollama pull ${model}` : `Ollama answered with an error: ${data.error}` };
  const text = data.message?.content;
  return text ? { text } : { error: 'The local model gave no answer' };
}

/* The answer's JSON, found where a model wrapped it in words or a code fence. */
function json(answer) {
  if (answer && typeof answer === 'object') return answer;
  const text = String(answer || '');
  try { return JSON.parse(text); } catch (error) { /* look for it inside */ }
  const from = text.indexOf('{'), to = text.lastIndexOf('}');
  if (from < 0 || to <= from) return null;
  try { return JSON.parse(text.slice(from, to + 1)); } catch (error) { return null; }
}
function read(answer, facts) {
  const data = json(answer);
  const list = Array.isArray(data) ? data : Array.isArray(data?.findings) ? data.findings : null;
  if (!list) return null;
  const { tags = new Map(), props = new Map(), byTag = new Map() } = facts || {};
  const one = (all, name) => { const found = [...all.values()].filter(thing => low(thing.title) === low(name)); return found.length === 1 ? found[0] : null; };
  const above = (id, seen = new Set()) => { for (const up of tags.get(id)?.parents || []) if (!seen.has(up)) { seen.add(up); above(up, seen); } return seen; };
  const fix = raw => {
    if (!raw || typeof raw !== 'object') return null;
    const kind = low(raw.kind);
    if (kind === 'move') {
      const tag = one(tags, raw.tag), top = !low(raw.under), under = top ? null : one(tags, raw.under);
      if (!tag || (!top && !under)) return null;
      const was = (tag.parents || []).filter(id => tags.has(id));
      if (top ? !was.length : (under.id === tag.id || above(under.id).has(tag.id) || (was.length === 1 && was[0] === under.id))) return null;
      return { kind: 'move', tag: tag.title, under: under?.title || '', tagId: tag.id, underId: under?.id ?? null, says: top ? `Move ${tag.title} to the top` : `Move ${tag.title} under ${under.title}` };
    }
    if (kind === 'rename-tag' || kind === 'rename-property') {
      const isTag = kind === 'rename-tag', all = isTag ? tags : props, thing = one(all, raw.name), to = String(raw.to ?? '').trim();
      if (!thing || !to || to === thing.title || /[\n\r#\[\]\/]/.test(to)) return null;
      if ([...all.values()].some(other => other !== thing && low(other.title) === low(to))) return null;
      return { kind: 'rename', what: isTag ? 'tag' : 'property', name: thing.title, to, ...(isTag ? { tagId: thing.id } : { propIdent: thing.ident }), says: `Rename ${thing.title} to ${to}` };
    }
    if (kind === 'give' || kind === 'take') {
      const prop = one(props, raw.property), tag = one(tags, raw.tag);
      if (!prop || !tag) return null;
      const has = (byTag.get(tag.id) || []).includes(prop.ident);
      if (has === (kind === 'give')) return null;
      return { kind, property: prop.title, tag: tag.title, propIdent: prop.ident, tagId: tag.id, says: kind === 'give' ? `Put ${prop.title} on ${tag.title}` : `Take ${prop.title} off ${tag.title}` };
    }
    if (kind === 'merge') {
      const what = one(tags, raw.from) && one(tags, raw.into) ? 'tag' : one(props, raw.from) && one(props, raw.into) ? 'property' : '';
      if (!what || low(raw.from) === low(raw.into)) return null;
      const all = what === 'tag' ? tags : props;
      return { kind: 'merge', what, from: one(all, raw.from).title, into: one(all, raw.into).title, says: `Merge ${one(all, raw.from).title} into ${one(all, raw.into).title}` };
    }
    return null;
  };
  const out = [], had = new Set();
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue;
    const title = String(raw.title ?? '').trim(), why = String(raw.why ?? '').trim();
    if (!title || had.has(low(title))) continue;
    had.add(low(title));
    out.push({ title: title.slice(0, 300), why: why.slice(0, 900), fix: fix(raw.fix) });
    if (out.length === 30) break;
  }
  return out;
}

function draft(tops) {
  const names = (tops || []).filter(Boolean), l = names.map(low);
  const bfo = l.includes('continuant') && (l.includes('occurent') || l.includes('occurrent'));
  const happen = names[l.indexOf('occurent') >= 0 ? l.indexOf('occurent') : l.indexOf('occurrent')], last = names[l.indexOf('continuant')];
  const top = bfo
    ? [`There are two tags at the top and no others: ${last}, for things that last (a person, an organization, a place, an account, a contract), and ${happen}, for things that happen (a payment, a meeting, a visit, a call).`,
      [`Every other tag sits somewhere under ${last} or under ${happen}, never under both.`, `A thing that happens is never under ${last}, and a thing that lasts is never under ${happen}.`]]
    : [names.length ? `The tags at the top are: ${names.join(', ')}. Every other tag sits under one of them.` : 'Every tag sits under one of a few tags at the top.', ['A new tag at the top is a mistake unless nothing at the top fits it.']];
  return [
    ['This page is read by the ontology review, and followed exactly. Change it until it says how you want your system to be. A rule you take away is no longer checked; a rule you add is.', []],
    ['The top of the outline', [top[0], ...top[1]]],
    ['What a tag is', [
      'A tag says what a thing is, a kind of thing. It never says a state (Paid, Urgent, Done), a subject it is about, or where it came from: those are properties.',
      'A tag sits under the tag it is a kind of. “Every X is a Y” must be true for a tag X under a tag Y.',
      'A tag has one parent.',
      'Two tags never mean the same thing.',
      'A tag’s name is one thing, not many (Person, not People), starts with a capital, and is spelled out with no shortening.',
    ]],
    ['What a property is', [
      'A property says one thing about a node. Its name reads well in “the node’s <property> is <value>”.',
      'A property is given by the highest tag whose nodes can all have it, and by no tag below that one, which has it already.',
      'Two properties never mean the same thing.',
      'A property that links to a node says which tags its values must have, when they are always of one kind.',
      'A property whose values are amounts is a number, and one whose values are days is a date.',
      ...(bfo ? [`A tag under ${happen} gives a date, for when it happened.`] : []),
    ]],
    ['What to leave alone', [
      'A tag or a property that nothing holds yet is not a mistake.',
      'Report only what clearly breaks a rule on this page.',
    ]],
  ];
}
// The rules page read back as the text the model is given: its bullets, indented as they stand.
const rulesText = rows => (rows || []).filter(row => String(row.words || '').trim()).map(row => `${'  '.repeat(Math.max(0, row.depth || 0))}- ${String(row.words).trim()}`).join('\n');

const api = { structure, system, SCHEMA, claude, claudeRead, ollama, ollamaRead, read, draft, rulesText };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else (root.PluginDoor ||= {}).review = api;
})(typeof window !== 'undefined' ? window : globalThis);
