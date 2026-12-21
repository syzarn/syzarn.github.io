const test=require('node:test');
const assert=require('node:assert/strict');
const { run }=require('../js/toolbox.js');
const source=bytes=>({file:{name:'sample',size:bytes.length,arrayBuffer:async()=>Uint8Array.from(bytes).buffer}});

test('hex edits use an in-memory copy and respect bounds',async()=>{
  const original=Buffer.from('hello');
  const data=await run('hex','',{...source(original),offset:1,length:3,patch:'41 00'});
  assert.deepEqual(data.rows,[['00000001','41 00 6C','A.l']]);
  assert.equal(original.toString(),'hello');
  await assert.rejects(run('hex','x',{patch:'01 00'}));
  await assert.rejects(run('hex','A1 B',{format:'hex'}));
  assert.match((await run('filetype','%PDF-1.5')).text,/application\/pdf/);
  assert.match((await run('filetype','hello')).text,/text\/plain/);
});

test('JPEG and PNG cleaners preserve image payloads',async()=>{
  const jpeg=Buffer.from('ffd8fffe0005414243ffda00043fedffd9','hex');
  const cleaned=await run('metadata','',{...source(jpeg),mode:'remove'});
  assert.equal(Buffer.from(cleaned.bytes).toString('hex'),'ffd8ffda00043fedffd9');
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
  const withTag=Buffer.concat([png.subarray(0,33),Buffer.from('000000037445587441004200000000','hex'),png.subarray(33)]);
  assert.match((await run('metadata','',source(withTag))).text,/tEXt/);
  const restored=await run('metadata','',{...source(withTag),mode:'remove'});
  assert.ok(png.equals(restored.bytes));
  await assert.rejects(run('metadata','',{...source(png.subarray(0,20)),mode:'remove'}));
});

test('PDF document info and XMP are removed, pages retained',async()=>{
  const {PDFDocument,PDFName}=require('../js/libraries/pdf');
  const pdf=await PDFDocument.create();
  pdf.setAuthor('Sample Author');
  pdf.addPage([123,456]);
  const stream=pdf.context.stream('<data>sample XMP</data>',{Type:'Metadata',Subtype:'XML'});
  pdf.catalog.set(PDFName.of('Metadata'),pdf.context.register(stream));
  const bytes=await pdf.save();
  assert.match((await run('metadata','',source(bytes))).text,/Sample Author/);
  const cleaned=await run('metadata','',{...source(bytes),mode:'remove'});
  const loaded=await PDFDocument.load(cleaned.bytes,{updateMetadata:false});
  assert.equal(loaded.getPages()[0].getWidth(),123);
  assert.equal(loaded.getAuthor(),undefined);
  assert.equal(loaded.catalog.has(PDFName.of('Metadata')),false);
  assert.equal((await run('metadata','',source(cleaned.bytes))).rows.length,0);
});

test('Office properties are cleaned separately from the main content',async()=>{
  const zip=require('../js/libraries/zip');
  const input=zip.zipSync({'docProps/core.xml':zip.strToU8('<cp:coreProperties xmlns:cp="cp"><author>Writer</author></cp:coreProperties>'),
    'word/document.xml':zip.strToU8('main document')});
  assert.match((await run('metadata','',source(input))).text,/Writer/);
  const result=await run('metadata','',{...source(input),mode:'remove'});
  const files=zip.unzipSync(result.bytes);
  assert.equal(zip.strFromU8(files['word/document.xml']),'main document');
  assert.doesNotMatch(zip.strFromU8(files['docProps/core.xml']),/Writer/);
});

test('configuration and table conversions round trip supported fields',async()=>{
  const json='{"users":["A","B"],"settings":{"window":0,"enabled":true}}';
  const toml=await run('yaml',json,{from:'json',to:'toml'});
  const yaml=await run('yaml',toml,{from:'toml',to:'yaml'});
  assert.deepEqual(JSON.parse(await run('yaml',yaml)),JSON.parse(json));
  await assert.rejects(run('yaml','a: null',{to:'toml'}),/null/);
  await assert.rejects(run('yaml','a: 1\na: 2'));
  const csv='a,b\nA&B,"hello, world"\nx|y,100%';
  for (const format of ['markdown','latex']) {
    const text=run('table',csv,{to:format});
    assert.equal(run('table',text,{from:format,to:'csv'}),csv);
  }
  assert.throws(()=>run('table','a,b\n1'));
});

test('Markdown leaves raw tags inert and escapes round trip',async()=>{
  const text='<script>alert("x")</script>\n&\'\\ বাংলা 😀';
  assert.doesNotMatch(await run('markdown',text),/<script>/);
  assert.match(await run('markdown','**test**'),/<strong>test/);
  for(const format of ['json','js','html','xml']) {
    const encoded=run('escape',text,{format});
    assert.equal(run('escape',encoded,{format,mode:'decode'}),text);
  }
});

test('color contrast, timezone-aware cron preview, invalid schedules',async()=>{
  const colors=await run('color','black');
  assert.equal(colors.rows[0][3],'21.00:1');
  await assert.rejects(run('color','not-a-color'));
  const result=await run('cron','',{hour:'9',weekday:'1-5',zone:'Asia/Dhaka',start:'2026-01-02T04:00:00Z',count:2});
  assert.equal(result.rows[0][2],'2026-01-05T03:00:00.000Z');
  await assert.rejects(run('cron','60 * * * *'));
});

test('historical sums handle marks, final forms and additive chronograms',()=>{
  assert.match(run('abjad','بِسم الله الرحمن الرحيم').summary,/Total 786 /);
  assert.match(run('gematria','שלום').summary,/Total 376 /);
  assert.match(run('gematria','שלום',{mode:'gadol'}).summary,/Total 936 /);
  assert.match(run('isopsephy','Ἰησοῦς').summary,/Total 888 /);
  assert.equal(run('chronogram','IV iv').rows[0][3],6);
  assert.equal(run('runic','futhark'),'ᚠᚢᚦᚨᚱᚲ');
  assert.equal(run('runic','ᚠᚢᚦᚨᚱᚲ',{mode:'decode'}),'fuþark');
  assert.equal(run('palaeo',run('palaeo','office test',{longs:true}),{mode:'expand'}),'office test');
});

test('Pratna sign indexes, Gardiner lookup and composition',async()=>{
  assert.equal((await run('cuneiform','')).rows.length,1422);
  assert.equal((await run('cuneiform','dingir')).rows[0][0],'𒀭');
  assert.equal((await run('hieroglyph','')).rows.length,1072);
  assert.equal((await run('hieroglyph','A001')).rows[0][0],'𓀀');
  assert.equal(await run('hieroglyph','A1:D36',{mode:'compose'}),'𓀀\u{13430}𓂝');
  await assert.rejects(run('hieroglyph','A9999',{mode:'compose'}));
});
