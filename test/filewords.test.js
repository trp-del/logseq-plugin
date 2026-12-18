// node --test test/     The words a file holds (core/filewords.js), read from made-up files (the owner, 10 December 2026).
const test = require('node:test'), assert = require('node:assert/strict'), zlib = require('node:zlib');
const F = require('../core/filewords.js');
const inflate = async bytes => new Uint8Array(zlib.inflateRawSync(bytes));
// a zip of the given pieces, each packed as Word and Pages pack theirs
function zip(pieces) {
  const parts = [], central = []; let at = 0;
  for (const [name, text] of Object.entries(pieces)) {
    const raw = Buffer.from(text), packed = zlib.deflateRawSync(raw), n = Buffer.from(name);
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(packed.length, 18); local.writeUInt32LE(raw.length, 22); local.writeUInt16LE(n.length, 26);
    const head = Buffer.alloc(46); head.writeUInt32LE(0x02014b50, 0); head.writeUInt16LE(8, 10); head.writeUInt32LE(packed.length, 20); head.writeUInt32LE(raw.length, 24); head.writeUInt16LE(n.length, 28); head.writeUInt32LE(at, 42);
    parts.push(local, n, packed); central.push(head, n); at += 30 + n.length + packed.length;
  }
  const cd = Buffer.concat(central), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(central.length / 2, 8); end.writeUInt16LE(central.length / 2, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(at, 16);
  return new Uint8Array(Buffer.concat([...parts, cd, end]));
}
test('which files are read', () => {
  assert.ok(['txt', 'md', 'csv', 'pdf', 'docx', 'xlsx', 'pptx', 'pages', 'numbers', 'key', 'rtf', 'doc', 'odt', 'epub', 'html'].every(F.readable));
  assert.ok(!['png', 'mp4', 'zip', 'mp3', ''].some(F.readable));
});
test('plain text as written; HTML and XML as their words, a paragraph a line, a run of one word kept whole', async () => {
  assert.equal(await F.text('txt', Buffer.from('The plumber came\r\non Friday')), 'The plumber came\non Friday');
  assert.equal(F.fromXml('<w:p><w:r><w:t>Wal</w:t></w:r><w:r><w:t>nut &amp; oak</w:t></w:r></w:p><w:p><w:r><w:t>Second</w:t></w:r></w:p>'), 'Walnut & oak\nSecond');
  assert.equal(await F.text('html', Buffer.from('<html><style>p{}</style><p>One</p><p>Two&nbsp;three</p></html>')), 'One\nTwo three');
  // a file cut short (only so much is read) can end inside a script or a tag: none of it is taken for words (code scanning, 15 December 2026)
  assert.equal(F.fromXml('<p>One</p><script>var hidden = 1;</p>'), 'One');
  assert.equal(F.fromXml('<p>One</p><p>Two</p><img src="x'), 'One\nTwo');
  assert.equal(F.fromXml('<p>One</p><SCRIPT >x</SCRIPT ><p>Two</p>'), 'One\nTwo');
});
test('Word, PowerPoint, Excel and OpenDocument files: the words of their pieces, slides in their order', async () => {
  const docx = zip({ '[Content_Types].xml': '<Types/>', 'word/document.xml': '<w:body><w:p><w:t>Invoice for the walnut cabinet</w:t></w:p></w:body>', 'word/footer1.xml': '<w:p><w:t>Page foot</w:t></w:p>' });
  assert.equal(await F.text('docx', docx, { inflate }), 'Invoice for the walnut cabinet\nPage foot');
  const pptx = zip({ 'ppt/slides/slide10.xml': '<a:p><a:t>Ten</a:t></a:p>', 'ppt/slides/slide2.xml': '<a:p><a:t>Two</a:t></a:p>', 'ppt/slides/slide1.xml': '<a:p><a:t>One</a:t></a:p>' });
  assert.equal(await F.text('pptx', pptx, { inflate }), 'One\nTwo\nTen');
  assert.equal(await F.text('xlsx', zip({ 'xl/sharedStrings.xml': '<sst><si><t>walnut</t></si><si><t>brown</t></si></sst>' }), { inflate }), 'walnut\nbrown');
  assert.equal(await F.text('odt', zip({ 'content.xml': '<text:p>Hello<text:s/>there</text:p>' }), { inflate }), 'Hello there');
  assert.equal(await F.text('docx', new Uint8Array([1, 2, 3]), { inflate }), '');   // not a zip: nothing, no error
});
test('Pages, Numbers and Keynote: Snappy pieces unpacked, their runs of words kept', async () => {
  // one Snappy block: "abcd" as it is, then four letters copied from four back
  assert.equal(Buffer.from(F.snappy(new Uint8Array([0, 8, 0, 0, 8, 3 << 2, 97, 98, 99, 100, 1, 4]))).toString(), 'abcdabcd');
  // a literal whose four-byte length has its top bit set (F7 FF FF FF) is read as a large length, not a negative one that
  // would step back and loop for ever: the block ends, with what came before it kept
  const odd = F.snappy(new Uint8Array([0, 11, 0, 0, 16, 0, 97, 0x1e, 1, 0, 0xfc, 0xf7, 0xff, 0xff, 0xff]));
  assert.ok(odd.length <= 16);
  assert.equal(Buffer.from(odd.subarray(0, 9)).toString(), 'aaaaaaaaa');
  const words = Buffer.from('\u0012\u0019The walnut cabinet arrived\u0000\u0001');
  const block = Buffer.concat([Buffer.from([words.length, (words.length - 1) << 2]), words]);
  const iwa = Buffer.concat([Buffer.from([0, block.length, 0, 0]), block]);
  // the .iwa goes into the zip as its bytes
  const zipped = (() => { const raw = iwa, packed = zlib.deflateRawSync(raw), n = Buffer.from('Index/Document.iwa');
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(packed.length, 18); local.writeUInt16LE(n.length, 26);
    const head = Buffer.alloc(46); head.writeUInt32LE(0x02014b50, 0); head.writeUInt16LE(8, 10); head.writeUInt32LE(packed.length, 20); head.writeUInt16LE(n.length, 28);
    const cd = Buffer.concat([head, n]), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(30 + n.length + packed.length, 16);
    return new Uint8Array(Buffer.concat([local, n, packed, cd, end])); })();
  assert.match(await F.text('pages', zipped, { inflate }), /The walnut cabinet arrived/);
});
test('RTF: the words, not the fonts or colours', async () => {
  const rtf = '{\\rtf1\\ansi{\\fonttbl{\\f0 Times New Roman;}}{\\colortbl;\\red0;}\\pard The plumber\\par came on Friday \\u233?t\\\'e9\\par}';
  assert.equal(await F.text('rtf', Buffer.from(rtf)), 'The plumber\ncame on Friday été');
});
test('PDF: read by what is handed in; without it, nothing', async () => {
  assert.equal(await F.text('pdf', Buffer.from('%PDF-1.4'), { pdf: async () => 'Lease of the flat' }), 'Lease of the flat');
  assert.equal(await F.text('pdf', Buffer.from('%PDF-1.4')), '');
});
test('the words around the first one found, cut at word edges', () => {
  const text = 'We met on Monday at the office. The plumber came on Friday to fix the sink under the window, and left early.';
  assert.equal(F.near(text, ['plumber']), '…office. The plumber came on Friday to fix…');
  assert.equal(F.near('Plumber came\n', ['plumber']), 'Plumber came');   // all of it: no … at its end
  assert.equal(F.near(text, ['zebra']), '');
});
