// Run with node --test _tests/engine.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../js/text-engine.js');

test('count uses graphemes, Unicode words and sentence boundaries', () => {
  for (const word of ['বাংলা', 'العربية', 'язык', 'λέξη', '中文']) {
    assert.equal(engine.count(word).words, 1);
  }
  assert.equal(engine.count('😀👩‍💻e\u0301').characters, 3);
  assert.equal(engine.count('বাংলা। 中文。结束。').sentences, 3);
  assert.deepEqual(engine.count('café CAFE\u0301', { frequency: true }).frequency,
    [{ word: 'café', count: 2, percent: '100.00' }]);
});

test('text transforms keep grapheme clusters intact and emit valid Unicode formats', () => {
  const parts = ['e\u0301', '👩‍💻', 'কো', 'নো'];
  const input = parts.join('');
  for (const mode of ['reverse', 'letters', 'flip']) {
    assert.equal(engine.reverseFlip(input, mode), parts.slice().reverse().join(''));
  }
  for (let i = 0; i < 10; i++) {
    const shuffled = engine.randomizeString(input);
    for (const part of parts) assert.ok(shuffled.includes(part));
  }
  assert.equal(engine.unicodeConvert('😀'), '&#128512;');
  assert.equal(engine.unicodeConvert('😀a', 'codepoint'), 'U+1F600 U+0061');
  assert.equal(engine.unicodeConvert('😀', 'utf16_hex'), '\\uD83D\\uDE00');
  assert.equal(engine.changeCase("DON'T école", 'title'), "Don't École");
  assert.equal(engine.changeCase('HELLO. WORLD!', 'sentence'), 'Hello. World!');
  assert.equal(engine.changeCase('Привет Мир', 'kebab'), 'привет-мир');
  assert.equal(engine.changeCase('café au lait', 'snake'), 'café_au_lait');
  assert.equal(engine.changeCase('café école', 'camel'), 'caféÉcole');
  assert.equal(engine.removeSpaces('a\u00a0b\u3000c', 'all').text, 'abc');
  assert.equal(engine.reverseFlip('ABC', 'upsidedown'), 'CBA');
});

test('binary and Base64 preserve bytes and reject malformed inputs', () => {
  const input = '\ufeffকোনো\r\n😀\n\0';
  for (const spaces of [true, false]) {
    const binary = engine.binaryCode(input, 'encode', { spaces });
    assert.equal(binary.replaceAll(' ', '').length, Buffer.byteLength(input) * 8);
    assert.equal(engine.binaryCode(binary, 'decode'), input);
  }
  assert.throws(() => engine.binaryCode('101', 'decode'));
  assert.throws(() => engine.base64Decode('%%%'));
  assert.equal(engine.base64Decode('data:text/plain;base64,YQ=='), 'a');
  assert.equal(engine.base64Decode(Buffer.from(input).toString('base64url')), input);
});

test('multibyte encoders match known external byte sequences', () => {
  for (const [enc, input, bytes] of [
    ['GBK', '中文', 'd6d0cec4'], ['Big5', '中文', 'a4a4a4e5'], ['EUC-KR', '한국', 'c7d1b1b9'],
    ['UTF-32LE', '😀', '00f60100'], ['UTF-32BE', '😀', '0001f600']
  ]) {
    const encoded = engine.encodeStringToBytes(input, enc);
    assert.equal(Buffer.from(encoded).toString('hex'), bytes);
    assert.equal(engine.decodeBytesToString(encoded, enc), input);
  }
  assert.throws(() => engine.encodeStringToBytes('😀', 'GBK'));
});

test('generators validate bounds, preserve zero and report overflow', () => {
  assert.equal(engine.generateNumbers(0, 0.5, { step: 0.1, delimiter: ',' }), '0,0.1,0.2,0.3,0.4,0.5');
  assert.equal(engine.generateNumbers(1, -1), '1\n0\n-1');
  assert.throws(() => engine.generateNumbers(0, 1, { step: 0 }));
  assert.equal(engine.randomNumbers(0, 0, 1), '');
  assert.equal(engine.randomNumbers(1, 0, 0), '0');
  assert.equal(engine.numberLines('a', { start: 0, width: 3 }), '000. a');
  assert.throws(() => engine.rot13('abc', ''));
  assert.throws(() => engine.combinations(['a'], 0));
  assert.throws(() => engine.combinations(['a'], 2));
  assert.throws(() => engine.combinations(['a', 'b', 'c'], 2, { maxLimit: 2 }));
  assert.throws(() => engine.permutations('12345678'.split('')), /10000/);
  assert.equal(engine.permutations(['a', 'a', 'b']), 'aab\naba\nbaa');
});

test('replace distinguishes literal strings and regexes', () => {
  assert.equal(engine.findAndReplace('abc', 'a', '$&$1').text, '$&$1bc');
  assert.equal(engine.findAndReplace('abc', '(a)', '$1!', { regex: true }).text, 'a!bc');
  assert.ok(engine.findAndReplace('abc', '[', '', { regex: true }).error);
});

test('authenticated encryption uses the full password and accepts legacy data', async () => {
  const pass = '0123456789abcdef';
  const input = 'বাংলা\r\n😀';
  const message = await engine.encrypt(input, pass + '1');
  assert.equal(await engine.decrypt(message, pass + '1'), input);
  await assert.rejects(engine.decrypt(message, pass + '2'));
  assert.equal(await engine.decrypt('ITEwISExMyFYHCT0s70=', 'password'), 'legacy');
});

test('diff reconstructs both inputs and reports nested differences', () => {
  assert.equal(engine.diffText('', 'line').removed, 0);
  assert.deepEqual(engine.diffMaps({ a: [{ b: 1 }] }, { a: [{ b: 2 }] }).mismatched['a[0].b'],
    { expected: 1, actual: 2 });
  const a = 'abcde'.repeat(4000), b = 'xbcdy'.repeat(4000);
  const diff = engine.diffText(a, b, { mode: 'char' });
  assert.equal(diff.unchanged, 12000);
  for (const [skip, original] of [['added', a], ['removed', b]]) {
    assert.equal(diff.chunks.filter(c => c.type !== skip).map(c => c.value).join(''), original);
  }
});
