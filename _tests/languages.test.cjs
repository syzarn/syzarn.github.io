const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { run, tools, parse } = require('../js/toolbox.js');

test('script counts, mixed-script lookalikes and bidirectional ordering',async()=>{
  assert.deepEqual((await run('script','aআ!')).rows[0],['Latin',1,'33.33%']);
  assert.deepEqual((await run('script','ক১  ' ,{letters:true})).rows,[['Bengali',1,'100.00%']]);
  const flagged=await run('confusable','pаypal');
  assert.equal(flagged.rows[0][3],'paypal');
  assert.match(flagged.text,/U\+0430/);
  const result=await run('bidi','a😀 אבג\n\u202e');
  assert.match(result.summary,/1 directional/);
  assert.equal(result.rows[1][3],'U+1F600');
  assert.equal(result.rows.slice(3,6).map(r=>r[7]).join(''),'גבא');
});

test('mojibake repair preserves undamaged and incomplete sequences',()=>{
  const original='কথা 😀 café';
  const broken=Buffer.from(original).toString('latin1');
  assert.equal(run('mojibake',broken,{encoding:'latin1'}),original);
  assert.equal(run('mojibake','Iâ€™m in Zürich. Ã'),'I’m in Zürich. Ã');
  assert.equal(run('mojibake',original),original);
  assert.equal(run('collate','file10\nfile2\n',{numeric:true}),'file2\nfile10\n');
  assert.equal(run('bnsort','গ\nঅ\nক'),'অ\nক\nগ');
});

test('Pratna IPA tables include all sounds, marks and local recordings',async()=>{
  const simple=await run('ipa','');
  const detailed=await run('ipa','',{mode:'detailed'});
  assert.equal(simple.rows.length,119+31+23);
  assert.equal(detailed.rows.length,293+31+23);
  assert.equal(simple.rows.filter(r=>r[4]==='local').length,119);
  assert.ok((await run('ipa','সংবৃত')).rows.length);
  const paths=new Set(JSON.stringify(require('../js/libraries/ipa-data.js')).match(/\/assets\/audio\/ipa\/[^"]+\.mp3/g));
  assert.equal(paths.size,129);
  for (const url of paths) assert.ok(fs.statSync(path.join(__dirname,'..',url)).size>0,url);
});

test('font metadata, glyph IDs, missing characters and block breakdown',async()=>{
  assert.match((await run('fontinfo','')).text,/Kobiguru/);
  assert.match((await run('glyph','কক😀')).summary,/1 missing of 2/);
  assert.match((await run('glyph','')).text,/Bengali/);
  await assert.rejects(run('fontinfo','',{file:{size:33*1024*1024}}),/32 MB/);
});

test('Bengali words, digit grouping, currency and punctuation',()=>{
  assert.equal(run('banglanum','০\n১,০০,০০,০০০\n-৯৯.০৫'),'শূন্য\nএক কোটি\nঋণাত্মক নিরানব্বই দশমিক শূন্য পাঁচ');
  assert.equal(run('currency','৳ 1,23,456.5',{lang:'en'}),'one lakh twenty-three thousand four hundred fifty-six taka and fifty paisa only');
  assert.equal(run('currency','০.০১'),'শূন্য টাকা ও এক পয়সা মাত্র');
  assert.throws(()=>run('currency','10.001'));
  assert.throws(()=>run('banglanum','1,1,1'));
  assert.equal(run('bnclean','আমি ,তুমি ।\n\n১.৫'), 'আমি, তুমি।\n\n১.৫');
  assert.equal(run('bnmeter','আমার সোনার বাংলা').rows[0][2],6);
});

test('Bengali b mapping is isolated from output into Bengali',async()=>{
  assert.equal(await run('bnphonetic','ami'),'আমি');
  assert.equal(await run('bnroman','বাংলা'),'bāṃlā');
  assert.equal(await run('bnroman','বাংলা',{to:'hk'}),'bAMlA');
  assert.equal(await run('translit','व',{from:'devanagari',to:'bengali'}),'ব');
  for (const to of tools.translit.fields.to.choices) assert.ok(await run('translit','ক',{to}),to);
});

test('parallel passages, frequency and edited text',()=>{
  assert.match(run('corpus','A a b').summary,/2 types.*1 hapax/);
  assert.equal(run('align','One. Two.',{other:'এক। দুই।'}).rows.length,2);
  assert.deepEqual(run('align','a\nb',{other:'A',mode:'lines'}).rows[1],[2,'b','']);
  assert.equal(run('cleanocr','ofﬁce hy-\nphen\nnext\n\nnew',{hyphens:true,paragraphs:true}),'office hyphen next\n\nnew');
  const notes='One[^b], again[^b], two[^a]\n\n[^a]: A\n[^b]: B';
  assert.equal(run('footnote',notes,{mode:'endnotes'}),'One[1], again[1], two[2]\n\n[1]: B\n\n[2]: A');
  assert.throws(()=>run('footnote','[^x]\n[^x]: one\n[^x]: two'));
  const book={author:'Roy, Asha',year:'2025',publisher:'Press'};
  assert.match(run('citation','Title',{...book,style:'bibtex'}),/^@book\{Roy2025/);
  assert.equal(run('citation','Title',book),'Roy, A. (2025). Title. Press.');
});

test('historical intervals and round-trips across all supported calendars',()=>{
  const args=parse('chronology',['44 BCE','1 CE'],null,a=>a.join(' '));
  assert.equal(run('chronology',args.text,args.opts).rows[0][2],44);
  assert.throws(()=>run('chronology','0 BCE',{end:'1 CE'}));
  assert.throws(()=>run('calendar','1900-02-29'));
  assert.throws(()=>run('calendar','1433-11-30',{from:'bengali'}));
  assert.equal(run('calendar','২০২৬-০৪-১৪').rows[2][1],'1433-01-01');
  assert.equal(run('calendar','2026-02-18',{offset:'saudi'}).rows[3][1],'1447-09-01');
  assert.equal(run('calendar','2026-02-19').rows[3][1],'1447-09-01');
  assert.equal(run('calendar','1582-10-15').rows[1][1],'1582-10-05');
  for (const date of ['1582-10-15','1900-03-01','2000-02-29','2024-03-14','2026-04-13','2026-04-14']) {
    for (const [name,value] of run('calendar',date).rows) {
      assert.equal(run('calendar',value,{from:name.toLowerCase()}).rows[0][1],date);
    }
  }
});
