(function () {
  'use strict';
  if (typeof module !== 'undefined') module.exports = register;
  else window.TextEngine.fileTools = register;

  function register({ define, input, select, table, load, int }) {
    const category='files & development';
    const file=input('local file',null,'file');
    const format=select('editor input',['text','hex']);
    const ascii=bytes=>Array.from(bytes,b=>b>=32 && b<127 ? String.fromCharCode(b) : '.').join('');
    const hex=b=>b.toString(16).toUpperCase().padStart(2,'0');
    const dump=bytes=>Array.from(bytes,hex).join(' ');
    const encoder=new TextEncoder();
    function parseHex(text) {
      const digits=text.replace(/\s/g,'');
      if (!/^(?:[\da-fA-F]{2})*$/.test(digits)) throw Error('Use two hexadecimal digits per byte');
      return Uint8Array.from(digits.match(/../g)||[],s=>parseInt(s,16));
    }
    async function read(text,opts) {
      if (opts.file) {
        if (opts.file.size>64*1024*1024) throw Error('Choose a file up to 64 MB');
        return new Uint8Array(await opts.file.arrayBuffer());
      }
      if (!text) throw Error('Choose a local file or provide text or hex in the editor');
      return opts.format==='hex' ? parseHex(text) : encoder.encode(text);
    }
    function page(bytes,start,length) {
      const rows=[];
      for (let i=start;i<Math.min(start+length,bytes.length);i+=16) {
        const row=bytes.subarray(i,Math.min(i+16,start+length));
        rows.push([i.toString(16).toUpperCase().padStart(8,'0'),dump(row),ascii(row)]);
      }
      return table(bytes.length+' bytes · showing '+start+'–'+(Math.min(start+length,bytes.length)-1),
        ['Offset','Hex','ASCII'],rows);
    }
    async function view(text,opts) {
      const bytes=await read(text,opts);
      if (!bytes.length) throw Error('No bytes to display');
      const start=int(opts.offset,0,bytes.length-1,'offset');
      const length=int(opts.length,1,65536,'length');
      const patch=parseHex(opts.patch);
      if (start+patch.length>bytes.length) throw Error('Patch extends past the last byte');
      bytes.set(patch,start);
      return {...page(bytes,start,length),kind:'hex',bytes,start,length,page,parseHex,ascii,dump,
        filename:'edited-'+(opts.file?.name || 'bytes.bin')};
    }
    define('hex','binary hex editor',category,'view bytes, edit a row or overwrite bytes at a decimal offset. download the edited copy to keep changes.',
      '[--format hex] [--offset N] [--length N] [--patch "FF 00"] [input]',{
        file,format,offset:input('offset',0,'number'),length:input('bytes per page',256,'number'),patch:input('overwrite (hex)')
      },view);

    function signature(bytes,n,magic) {
      return [...magic].every((ch,i)=>bytes[n+i]===ch.charCodeAt(0));
    }
    function sniffText(bytes) {
      if (!bytes.length) return ['empty','application/octet-stream'];
      const sample=bytes.subarray(0,8192);
      if (sample.some(b=>b<9 || (b>13 && b<32))) return ['unknown','application/octet-stream'];
      try {
        const raw=new TextDecoder('utf-8',{fatal:true}).decode(sample,{stream:bytes.length>8192}).trim();
        if (/^<!doctype html|^<html\b/i.test(raw)) return ['html','text/html'];
        if (/^<svg\b/i.test(raw)) return ['svg','image/svg+xml'];
        if (/^<\?xml\b/.test(raw)) return ['xml','application/xml'];
        if (bytes.length<=8192 && /^[{[]/.test(raw)) {
          try { JSON.parse(raw); return ['json','application/json']; } catch {}
        }
        return ['text','text/plain'];
      } catch { return ['unknown','application/octet-stream']; }
    }
    async function identify(text,opts) {
      const bytes=await read(text,opts);
      const magic=await load('magic');
      const matches=magic.filetypeinfo(bytes.subarray(0,65536));
      let rows=matches.map(m=>[m.typename,m.mime||'unknown',m.extension||'—','signature']);
      if (!rows.length) {
        const [name,mime]=sniffText(bytes);
        rows=[[name,mime,'—',name==='unknown'?'no match':'content estimate']];
      }
      return table(bytes.length+' bytes · prefix '+dump(bytes.subarray(0,16)),['Type','MIME','Extension','Basis'],rows);
    }
    define('filetype','file signature & MIME',category,'identify possible formats from bytes. ambiguous signatures can match multiple formats.',
      '[--format hex] [input]',{file,format},identify);

    // Reassemble original image segments without re-encoding pixels.
    function combine(parts) {
      const result=new Uint8Array(parts.reduce((n,b)=>n+b.length,0));
      let pos=0;
      for (const part of parts) { result.set(part,pos); pos+=part.length; }
      return result;
    }
    function jpeg(bytes) {
      const parts=[bytes.subarray(0,2)];
      const tags=[];
      let p=2;
      while (p<bytes.length) {
        const begin=p;
        if (bytes[p]!==255) throw Error('Invalid JPEG marker');
        while(bytes[p]===255) p++;
        const marker=bytes[p++];
        if (marker===0xda || marker===0xd9) {
          parts.push(bytes.subarray(begin));
          return {tags,parts};
        }
        const size=(bytes[p]<<8)+bytes[p+1];
        if (size<2 || p+size>bytes.length) throw Error('Malformed JPEG segment');
        p+=size;
        if ([0xe1,0xed,0xfe].includes(marker)) tags.push([{225:'APP1 · EXIF/XMP',237:'APP13 · IPTC',254:'Comment'}[marker],size-2+' bytes']);
        else parts.push(bytes.subarray(begin,p));
      }
      throw Error('Truncated JPEG');
    }
    function png(bytes) {
      const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
      const parts=[bytes.subarray(0,8)],tags=[];
      for (let p=8;p+12<=bytes.length;) {
        const size=data.getUint32(p);
        const type=ascii(bytes.subarray(p+4,p+8));
        const end=p+12+size;
        if (end>bytes.length) throw Error('Truncated PNG chunk');
        if (['tEXt','zTXt','iTXt','eXIf','tIME'].includes(type)) tags.push([type,size+' bytes']);
        else parts.push(bytes.subarray(p,end));
        if (type==='IEND') return {tags,parts};
        p=end;
      }
      throw Error('Missing PNG end marker');
    }
    async function imageTags(bytes,isPNG,remove) {
      const {tags,parts}=isPNG?png(bytes):jpeg(bytes);
      if (remove) return {tags,clean:combine(parts)};
      const exif=await load('exif');
      const fields=await exif.parse(bytes,{gps:true,exif:true,tiff:true,xmp:true,iptc:true}).catch(()=>null);
      for (const [key,val] of Object.entries(fields||{})) {
        const value=ArrayBuffer.isView(val) ? val.byteLength+' bytes' : typeof val==='object'?JSON.stringify(val):String(val);
        tags.push([key,value]);
      }
      return {tags};
    }
    async function pdfTags(bytes,remove) {
      const {PDFDocument,PDFName,PDFRef}=await load('pdf');
      const pdf=await PDFDocument.load(bytes,{updateMetadata:false});
      const tags=[];
      const {context,catalog}=pdf;
      const infoRef=context.trailerInfo.Info;
      const info=context.lookup(infoRef);
      if (info?.entries) for(const [key,value] of info.entries()) {
        const resolved=context.lookup(value);
        tags.push([key.decodeText(),resolved?.decodeText?.() ?? String(resolved)]);
      }
      const key=PDFName.of('Metadata');
      const xmp=catalog.get(key);
      if (xmp) tags.push(['Document XMP','present']);
      if (!remove) return {tags};
      if (infoRef instanceof PDFRef) context.delete(infoRef);
      delete context.trailerInfo.Info;
      if (xmp instanceof PDFRef) context.delete(xmp);
      catalog.delete(key);
      return {tags,clean:await pdf.save({updateFieldAppearances:false})};
    }
    async function officeTags(bytes,remove) {
      const zip=await load('zip');
      let total=0;
      const files=zip.unzipSync(bytes,{filter:part=>{
        if (!remove && !/^docProps\/(?:app|core|custom)\.xml$/.test(part.name)) return false;
        if ((total+=part.originalSize)>67108864) throw Error('Expanded document exceeds 64 MB');
        if (part.name.split('/').some(name=>['..','__proto__','constructor'].includes(name))) throw Error('Unexpected document entry');
        return true;
      }});
      const tags=[];
      let found=false;
      for(const key of ['core','app','custom']) {
        const name='docProps/'+key+'.xml';
        if (!files[name]) continue;
        found=true;
        const xml=zip.strFromU8(files[name]);
        const root=xml.match(/<(?:[\w.-]+:)?(?:coreProperties|Properties)\b[^>]*>/);
        if (!root) throw Error('Unsupported document properties');
        for(const item of xml.matchAll(/<([\w:.-]+)(?:\s[^>]*)?>([^<]+)<\/\1>/g)) {
          tags.push([key+' · '+item[1],item[2].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')]);
        }
        if (remove) files[name]=zip.strToU8(root[0].replace(/\/?>$/,'/>'));
      }
      if (!found) throw Error('No Office document properties found');
      return {tags,clean:remove?zip.zipSync(files,{level:3}):undefined};
    }
    async function metadata(text,opts) {
      const bytes=await read(text,opts),remove=opts.mode==='remove';
      let result,type;
      if (signature(bytes,0,'\xff\xd8\xff')) {type='JPEG';result=await imageTags(bytes,false,remove);}
      else if (signature(bytes,0,'\x89PNG\r\n\x1a\n')) {type='PNG';result=await imageTags(bytes,true,remove);}
      else if (signature(bytes,0,'%PDF-')) {type='PDF';result=await pdfTags(bytes,remove);}
      else if (signature(bytes,0,'PK\x03\x04')) {type='Office';result=await officeTags(bytes,remove);}
      else throw Error('Choose a JPEG, PNG, PDF or Office Open XML document');
      const report=table(type+' · '+(remove?'cleaned copy ready':'inspection')+' · '+result.tags.length+' entries',
        ['Property','Value'],result.tags);
      if (remove) {
        const fallback={PDF:'document.pdf',JPEG:'image.jpg',PNG:'image.png',Office:'document.zip'};
        Object.assign(report,{bytes:result.clean,filename:'clean-'+(opts.file?.name || fallback[type])});
      }
      return report;
    }
    define('metadata','image & document metadata',category,
      'inspect or remove JPEG APP1/APP13/comments, PNG text/EXIF/time, PDF document Info/XMP or Office document properties. other data can remain. removal may affect image orientation or document signatures.',
      '[inspect|remove] [--format hex] [input]  ·  remove returns hex, --ui for file download',{file,format,mode:select('action',['inspect','remove'])},metadata,['mode']);
  }
})();

