const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { run } = require('../js/toolbox.js');

test('inspector keeps grapheme clusters and reports individual code points', async () => {
  const result = await run('inspect', 'e\u0301👩‍💻');
  assert.match(result.summary, /2 graphemes.*5 code points/);
  assert.equal(result.rows[0][0], result.rows[1][0]);
  assert.equal(result.rows[2][5], 'So');
  assert.equal(result.rows[4][1], 5);
  assert.equal(result.rows[3][2], 'U+200D');
  assert.equal(result.rows[1][3], 'COMBINING ACUTE ACCENT');
  assert.equal(await run('inspect', '😀', { format: 'html_dec' }), '&#128512;');
});

test('normalization and explicit invisible character cleanup', async () => {
  assert.equal(run('normalize', '①e\u0301', { form: 'nfkc' }), '1é');
  const input = '\ufeffক\u200bখ\u00a0a\u202e\nb\tc';
  assert.equal((await run('invisible', input)).rows.length, 4);
  assert.equal(await run('invisible', input, { mode: 'remove' }), 'কখ a\nb\tc');
});

test('digits, canonical Roman numerals, arbitrary precision and dates', () => {
  assert.equal(run('numerals', '৩٤۵6७', { to: 'latin' }), '34567');
  assert.equal(run('numerals', '১৯৯৪', { to: 'roman' }), 'MCMXCIV');
  assert.equal(run('numerals', 'MCMXCIV', { to: 'from-roman' }), '1994');
  assert.throws(() => run('numerals', 'IC', { to: 'from-roman' }));
  assert.equal(run('base', '-18446744073709551616'), '-10000000000000000');
  assert.throws(() => run('base', '12', { from: 2 }));
  assert.match(run('timestamp', '1970-01-01T06:00:00+06:00'), /milliseconds\t0\n/);
  assert.throws(() => run('timestamp', '2024-02-31'));
});

test('JSON formatting preserves numeric tokens, quotes and duplicate keys', () => {
  const source = '{"a":9007199254740993,"a":["x, y",{},null]}';
  assert.equal(run('json', run('json', source), { mode: 'minify' }), source);
  assert.throws(() => run('json', '{"a":}'));
});

test('quoted multiline CSV, TSV, HTML escaping and validation', () => {
  const csv = 'id,value\r\n1,"a,""b""\n<c>"';
  const data = run('csv', csv);
  assert.deepEqual(JSON.parse(data), [{ id: '1', value: 'a,"b"\n<c>' }]);
  const tsv = run('csv', data, { from: 'json', to: 'tsv' });
  assert.equal(run('csv', tsv, { from: 'tsv' }), data);
  assert.match(run('csv', csv, { to: 'html' }), /&lt;c&gt;/);
  assert.throws(() => run('csv', 'a,b\n"bad'));
  assert.throws(() => run('csv', 'a,a\n1,2'));
});

test('regex shows named, unmatched and zero-length captures', async () => {
  const result = await run('regex', '1a', { pattern: '(?<num>\\d)(q)?' });
  assert.match(result.rows[0][3], /num = "1"/);
  assert.match(result.rows[0][3], /\$2 = unmatched/);
  assert.equal((await run('regex', '😀a', { pattern: '(?=.)' })).rows.length, 2);
  await assert.rejects(run('regex', '123', { pattern: '[' }));
});

test('checksums use raw file bytes and UUIDs have the v4 variant', async () => {
  const bytes = Uint8Array.of(0, 255, 12, 0, 128);
  const file = new Blob([bytes]);
  assert.equal(await run('hash', 'ignored', { file }), createHash('sha256').update(bytes).digest('hex'));
  for (const uuid of run('uuid', '', { count: 3 }).split('\n')) {
    assert.match(uuid, /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/);
    assert.match(run('uuid', uuid, { mode: 'inspect' }), /Version: 4/);
  }
});

test('Bengali conjunct split and composition preserve signs, joiners and surrounding words', () => {
  const text = 'শিক্ষা বর্ণ ক্ষ্ম জ্ঞ ক্‌ষ ক্‍ষ';
  const split = run('jukto', text, { mode: 'split' });
  assert.match(split, /ক \+ ষ \+ ম/);
  assert.equal(run('jukto', split, { mode: 'compose' }), text);
  assert.equal(run('jukto', 'ক ষ', { mode: 'compose' }), 'ক ষ');
});

test('overlapping n-grams, phrase contexts and similarity metrics', () => {
  assert.deepEqual(run('ngram', 'ক খ ক খ').rows[0], ['ক খ', 2, '66.67%']);
  assert.deepEqual(run('kwic', 'a café au lait b', { query: 'CAFÉ au', window: 1 }).rows[0], [2, 'a', 'café au', 'lait']);
  assert.equal(run('similarity', 'kitten', { other: 'sitting' }).rows[0][1], 3);
  const scores = run('similarity', 'cat dog', { other: 'dog bird', unit: 'word' });
  assert.equal(scores.rows[1][1], '33.33%');
  assert.equal(scores.rows[2][1], '50.00%');
});
