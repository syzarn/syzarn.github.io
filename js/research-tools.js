(function () {
  'use strict';
  if (typeof module !== 'undefined') module.exports = register;
  else window.TextEngine.researchTools = register;

  function register({ define, input, select, sensitive, tokens, frequencies, table, int }) {
    const category='research & publishing';
    define('corpus','vocabulary profile','corpus analysis','measure type-token ratio and words occurring only once. compare samples of similar length.',
      '[--limit 100] [--sensitive] [text]',{limit:input('top rows',100,'number'),sensitive},(text,{limit,sensitive})=>{
        const words=tokens(text,'word',sensitive);
        const counts=frequencies(words);
        const hapax=[...counts.values()].filter(n=>n===1).length;
        const ratio=words.length ? counts.size/words.length : 0;
        const rows=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,int(limit,1,10000,'limit'));
        return table(words.length+' tokens · '+counts.size+' types · TTR '+ratio.toFixed(4)+' · '+hapax+' hapax legomena · showing '+rows.length,
          ['Word','Count','Per million'],rows.map(([w,n])=>[w,n,(1e6*n/words.length).toFixed(2)]));
      });

    function segments(text,mode) {
      const lines=text.split(/\r?\n/);
      if (mode==='lines') return lines;
      const segmenter=new Intl.Segmenter(undefined,{granularity:'sentence'});
      return lines.flatMap(line=>Array.from(segmenter.segment(line),part=>part.segment.trim())).filter(Boolean);
    }
    function align(text,{other,mode}) {
      if (!text.trim() || !other.trim()) throw Error('Supply both passages');
      const a=segments(text,mode), b=segments(other,mode);
      const rows=[];
      if (mode==='lines') {
        for (let i=0;i<Math.max(a.length,b.length);i++) rows.push([i+1,a[i]||'',b[i]||'']);
        return table('Paired by line',['Line','Source','Target'],rows);
      }
      // Find a least-cost path with gaps and 1:2 / 2:1 links. Compare lengths relative to each passage.
      const w=b.length+1, size=(a.length+1)*w;
      if (size>2000000) throw Error('Split long passages into sections or use lines mode');
      const cost=new Float64Array(size).fill(Infinity), back=new Uint8Array(size);
      const steps=[[1,1,0],[1,2,.55],[2,1,.55],[0,1,1.5],[1,0,1.5]];
      const cumulative=lines=>{
        const sums=[0];
        for (const line of lines) sums.push(sums.at(-1)+[...line].length);
        return sums;
      };
      const u=cumulative(a),v=cumulative(b);
      cost[0]=0;
      for (let i=0;i<=a.length;i++) for (let j=0;j<=b.length;j++) {
        const k=i*w+j;
        for (let t=0;t<steps.length;t++) {
          const [p,q,penalty]=steps[t];
          if (i<p || j<q) continue;
          const left=(u[i]-u[i-p])/u.at(-1), right=(v[j]-v[j-q])/v.at(-1);
          const score=cost[k-p*w-q]+penalty+(p&&q ? Math.abs(Math.log(left/right)) : 0);
          if (score<cost[k]) { cost[k]=score; back[k]=t; }
        }
      }
      let i=a.length,j=b.length;
      while (i||j) {
        const [p,q]=steps[back[i*w+j]];
        rows.push([p+':'+q,a.slice(i-p,i).join(' '),b.slice(j-q,j).join(' ')]);
        i-=p; j-=q;
      }
      return table('Estimated by sentence length · review merged and unmatched rows',['Link','Source','Target'],rows.reverse());
    }
    define('align','parallel text alignment','corpus analysis','pair translations by sentence length or preserve line-for-line alignment.',
      '<source> <target> [--mode sentences|lines]',{mode:select('mode',['sentences','lines']),other:input('parallel text','','textarea')},align);

    function citation(text,{style,author,year,title,publisher,url}) {
      title=(title.trim()||text.trim());
      if (!title || !author.trim() || !year.trim() || !publisher.trim()) throw Error('Provide title, author, year and publisher');
      const [family,...rest]=author.split(',').map(s=>s.trim());
      const given=rest.join(' ');
      const name=family+(given?', '+given:'');
      const initials=given.split(/\s+/).filter(Boolean).map(s=>[...s][0].toUpperCase()+'.').join(' ');
      const suffix=url.trim()?' '+url.trim():'';
      const end=s=>/[.!?]$/.test(s)?s:s+'.';
      if (style==='apa') return family+(initials?', '+initials:'')+' ('+year+'). '+end(title)+' '+end(publisher)+suffix;
      if (style==='mla') return end(name)+' '+end(title)+' '+publisher+', '+end(year)+suffix;
      if (style==='chicago') return end(name)+' '+end(year)+' '+end(title)+' '+end(publisher)+suffix;
      const key=(family+year).replace(/[^\p{L}\d]/gu,'')||'book';
      const fields={author:name,title,year,publisher};
      if (url) fields.url=url;
      return '@book{'+key+',\n'+Object.entries(fields).map(([k,v])=>'  '+k+' = {'+v.replace(/([{}&%#_$])/g,'\\$1')+'}').join(',\n')+'\n}';
    }
    define('citation','book citation',category,'single-author book templates in plain text, including Chicago author-date. enter the title here or in the editor. apply title italics and check capitalization when publishing.',
      '[apa|mla|chicago|bibtex] --author "Family, Given" --year YYYY --publisher name [--url link] [title]',{
        style:select('style',['apa','mla','chicago','bibtex']),author:input('family, given'),year:input('year'),title:input('book title'),
        publisher:input('publisher'),url:input('URL or DOI link')
      },citation,['style']);

    function notes(text,{mode,start}) {
      start=int(start,1,999999,'first number');
      const defs=new Map(),ids=new Map();
      const body=text.replace(/^\[(\^[^\]\s]+|\d+)\]:[ \t]*(.*(?:\r?\n(?: {4}|\t).*)*)/gm,(_,key,note)=>{
        if (defs.has(key)) throw Error('Duplicate note ['+key+']');
        defs.set(key,note);
        return '';
      }).trimEnd();
      if (!defs.size) throw Error('Expected definitions such as [^a]: Note text or [1]: Note text');
      const index=key=>{
        if (!ids.has(key)) ids.set(key,start+ids.size);
        return ids.get(key);
      };
      const label=key=>'['+(mode==='markdown' || (mode==='renumber' && key.startsWith('^'))?'^':'')+index(key)+']';
      const output=body.replace(/\[(\^[^\]\s]+|\d+)\](?![\[(])/g,(match,key)=>{
        if (defs.has(key)) return label(key);
        if (key.startsWith('^')) throw Error('Missing definition '+match);
        return match;
      });
      for (const key of defs.keys()) index(key);
      if (mode==='extract') return table(ids.size+' notes',['Reference','Note'],[...ids.keys()].map(k=>['['+k+']',defs.get(k)]));
      return [output,...[...ids.keys()].map(k=>label(k)+': '+defs.get(k))].filter(Boolean).join('\n\n');
    }
    define('footnote','footnotes & endnotes',category,'extract or renumber notes in first-reference order. convert [^key]: notes to numbered [1]: endnotes or back.',
      '[renumber|extract|endnotes|markdown] [--start 1] [text]',{mode:select('mode',['renumber','extract','endnotes','markdown']),start:input('first number',1,'number')},notes,['mode']);

    define('cleanocr','OCR cleanup',category,'remove soft hyphens and expand Latin ligatures. review optional line joins, especially in poetry or compound words.',
      '[--hyphens] [--paragraphs] [text]',{hyphens:input('join hyphenated line breaks',false,'checkbox'),paragraphs:input('unwrap paragraphs',false,'checkbox')},
      (text,{hyphens,paragraphs})=>{
        let out=text.replace(/\r\n?/g,'\n').replace(/[\ufb00-\ufb06]/g,c=>c.normalize('NFKC'))
          .replace(/\u00ad[ \t]*\n[ \t]*/g,'').replace(/\u00ad/g,'').replace(/[\t\p{Zs}]+/gu,' ').replace(/^ +| +$/gm,'');
        if (hyphens) out=out.replace(/([\p{L}\p{M}])[-‐]\n(?=\p{L})/gu,'$1');
        return paragraphs ? out.replace(/([^\n])\n(?=[^\n])/g,'$1 ') : out;
      });

    // Proleptic solar calendars. Integer day 0 is Gregorian 1970-01-01.
    const dayMs=86400000;
    const floor=Math.floor;
    const leap=y=>y%4===0 && (y%100!==0 || y%400===0);
    function day(y,m,d,julian=false) {
      const a=floor((14-m)/12), year=y+4800-a;
      return d+floor((153*(m+12*a-3)+2)/5)+365*year+floor(year/4)
        +(julian ? -32083 : -floor(year/100)+floor(year/400)-32045)-2440588;
    }
    function solar(n,julian=false) {
      if (!julian) {
        const date=new Date(n*dayMs);
        return [date.getUTCFullYear(),date.getUTCMonth()+1,date.getUTCDate()];
      }
      let y=floor((n-day(1,1,1,true))/365.25)+1;
      while(day(y,1,1,true)>n) y--;
      while(day(y+1,1,1,true)<=n) y++;
      let m=1;
      while(m<12 && day(y,m+1,1,true)<=n) m++;
      return [y,m,n-day(y,m,1,true)+1];
    }
    function validSolar(y,m,d,julian=false) {
      const n=day(y,m,d,julian);
      if (solar(n,julian).join()!==[y,m,d].join()) throw Error('Invalid date');
      return n;
    }
    const format=parts=>parts.map((v,i)=>String(v).padStart(i?2:4,'0')).join('-');
    function historical(raw) {
      const match=/^(\d{1,5})(?:-(\d{1,2})-(\d{1,2}))?\s*(BCE?|CE|AD)?$/i.exec(raw.trim());
      if (!match || !Number(match[1])) throw Error('Enter a year or YYYY-MM-DD, optionally followed by BCE or CE. There is no year zero.');
      const y=/^B/i.test(match[4]) ? 1-Number(match[1]) : Number(match[1]);
      const n=validSolar(y,Number(match[2]||1),Number(match[3]||1));
      return {n,y,raw:raw.trim()};
    }
    define('chronology','historical intervals',category,'compare proleptic Gregorian dates, with no year zero. A year alone starts on January 1. enter two lines or use the end field.',
      '<start> <end>  ·  quote dates such as "44 BCE"',{end:input('end year or date')},(text,{end})=>{
        const dates=text.trim().split(/\r?\n/);
        if (end) dates.push(end);
        if (dates.length!==2) throw Error('Enter two dates');
        const [a,b]=dates.map(historical);
        return table('Signed interval · Gregorian · year difference counts January boundaries',
          ['From','To','Year difference','Elapsed days'],[[a.raw,b.raw,b.y-a.y,b.n-a.n]]);
      });

    // Match Pratna's revised Bangladesh calendar and configurable Umm al-Qura offset.
    function bangla(n) {
      const year=solar(n)[0];
      const start=year-(n<day(year,4,14)?1:0);
      const lengths=[31,31,31,31,31,31,30,30,30,30,leap(start+1)?30:29,30];
      let delta=n-day(start,4,14),i=0;
      while (delta>=lengths[i]) delta-=lengths[i++];
      return [start-593,i+1,delta+1];
    }
    const bnMonths='বৈশাখ জ্যৈষ্ঠ আষাঢ় শ্রাবণ ভাদ্র আশ্বিন কার্তিক অগ্রহায়ণ পৌষ মাঘ ফাল্গুন চৈত্র'.split(' ');
    const arMonths='মহররম সফর রবিউল-আউয়াল রবিউস-সানি জমাদিউল-আউয়াল জমাদিউস-সানি রজব শাবান রমজান শাওয়াল জিলকদ জিলহজ'.split(' ');
    function calendar(text,{from,offset}) {
      const date=text.trim().replace(/[০-৯]/g,c=>c.charCodeAt(0)-0x9e6);
      if (date && !/^\d{1,4}-\d{1,2}-\d{1,2}$/.test(date)) throw Error('Use YYYY-MM-DD');
      const behind=offset==='bangladesh' ? 1 : 0;
      const fmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});
      if (fmt.resolvedOptions().calendar!=='islamic-umalqura') throw Error('This browser lacks Umm al-Qura support');
      const hijri=n=>{
        const p=Object.fromEntries(fmt.formatToParts((n-behind)*dayMs).map(v=>[v.type,v.value]));
        return [+p.year,+p.month,+p.day];
      };
      const first=day(623,1,1),last=day(9999,12,31);
      let n=floor(Date.now()/dayMs);
      if (date) {
        const [y,m,d]=date.split('-').map(Number);
        if (from==='gregorian' || from==='julian') n=validSolar(y,m,d,from==='julian');
        else {
          const convert=from==='bengali' ? bangla : hijri;
          const key=([yy,mm,dd])=>yy*10000+mm*100+dd;
          let lo=first,hi=last;
          while(lo<hi) {
            const mid=floor((lo+hi)/2);
            if (key(convert(mid))<key([y,m,d])) lo=mid+1;
            else hi=mid;
          }
          if (convert(lo).join()!==[y,m,d].join()) throw Error('Invalid or out-of-range '+from+' date');
          n=lo;
        }
      }
      if (n<first || n>last) throw Error('Supported Gregorian years are 623–9999');
      const b=bangla(n),h=hijri(n);
      return table('Bangladesh 2019 rules · Hijri is an estimate using Umm al-Qura'+(behind?' minus one day':'')+' · local observations may differ',
        ['Calendar','YYYY-MM-DD','Month'],[['Gregorian',format(solar(n)),''],['Julian',format(solar(n,true)),''],
          ['Bengali',format(b),bnMonths[b[1]-1]],['Hijri',format(h),arMonths[h[1]-1]]]);
    }
    define('calendar','calendar converter',category,'convert YYYY-MM-DD in any listed calendar. blank means today in UTC. Bangladesh mode shifts Hijri back one day.',
      '[gregorian|julian|bengali|hijri] [--offset bangladesh|saudi] [date]',{
        from:select('from',['gregorian','julian','bengali','hijri']),offset:select('Hijri estimate',['bangladesh','saudi'])
      },calendar,['from']);
  }
})();

