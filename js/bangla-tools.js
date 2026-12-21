(function () {
  'use strict';
  if (typeof module !== 'undefined') module.exports = register;
  else window.TextEngine.banglaTools = register;

  function register({ define, input, select, load, chars, table }) {
    const category = 'বাংলা · bangla';
    const bn = (
      'শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় ' +
      'দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ ' +
      'বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ' +
      'ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ ' +
      'চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ ' +
      'পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট ' +
      'ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর ' +
      'সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি ' +
      'আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই ' +
      'নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই'
    ).split(' ');
    const en = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
    const tens = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
    function spell(n,english) {
      if (n<100) {
        if (!english) return bn[n];
        if (n<20) return en[n];
        return tens[Math.floor(n/10)] + (n%10 ? '-'+en[n%10] : '');
      }
      for (const [size,b,e] of [[1e7,'কোটি','crore'],[1e5,'লাখ','lakh'],[1000,'হাজার','thousand'],[100,'শ','hundred']]) {
        if (n<size) continue;
        const head = spell(Math.floor(n/size),english) + (english ? ' '+e : (size===100?'':' ')+b);
        return n%size ? head+' '+spell(n%size,english) : head;
      }
    }
    function spellLines(text,lang) {
      const money = !!lang;
      const english = lang==='en';
      return text.split(/\r?\n/).map(line => {
        if (!line.trim()) return '';
        const raw = line.trim().replace(/[০-৯]/g,c=>c.charCodeAt(0)-0x9E6).replace(/^৳\s*/,'');
        const match = /^([+-]?)(\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3})(?:\.(\d+))?$/.exec(raw);
        if (!match) throw Error('Expected a number on each line');
        const n = Number(match[2].replaceAll(',',''));
        const fraction = match[3] || '';
        if (n>=1e14) throw Error('Use at most 14 whole digits');
        if (money && fraction.length>2) throw Error('Use at most two decimal places for paisa');
        let out = match[1]==='-' && (n || /[1-9]/.test(fraction)) ? (english?'minus ':'ঋণাত্মক ') : '';
        out += spell(n,english);
        if (money) {
          const paisa = Number(fraction.padEnd(2,'0'));
          out += english ? ' taka' : ' টাকা';
          if (paisa) out += (english?' and ':' ও ')+spell(paisa,english)+(english?' paisa':' পয়সা');
          out += english?' only':' মাত্র';
        } else if (fraction) out += ' দশমিক '+[...fraction].map(d=>bn[d]).join(' ');
        return out;
      }).join('\n');
    }
    define('banglanum','সংখ্যা কথায় · number words',category,'Spell numbers with লাখ and কোটি. Accepts Bengali or Latin digits, one number per line.',
      '[numbers]',{},text=>spellLines(text));
    define('currency','টাকা ও পয়সা · taka in words',category,'Write taka and paisa amounts in words, one per line.',
      '[bn|en] [amounts]',{lang:select('language',['bn','en'])},(text,o)=>spellLines(text,o.lang),['lang']);

    define('bnclean','বাংলা মুদ্রণশৈলী · typography',category,'Normalize Bengali punctuation and spacing. Preserve paragraph breaks and joiners.',
      '[--danda] [text]',{danda:input('replace sentence-final periods with ।',false,'checkbox')},(text,{danda})=>{
        let out = text.normalize('NFC').replace(/[\p{Zs}\t]+/gu,' ').replace(/ +([।॥,;:!?…])/g,'$1')
          .replace(/([।॥,;:!?…])(?=[\p{L}])/gu,'$1 ').replace(/\.{3}/g,'…')
          .replace(/([\u0980-\u09ff])\s*?\|(?= |$)/gm,'$1।').replace(/^ +| +$/gm,'');
        if (danda) out = out.replace(/([\u0980-\u09ff])\.(?=\s|$)/g,'$1।');
        return out;
      });

    const roman = ['iast','iso','itrans','hk','kolkata_v2','slp1','wx'];
    const scripts = ['bengali','devanagari','assamese','gujarati','gurmukhi','oriya','tamil','telugu','kannada','malayalam',
      'sinhala','tibetan','thai','brahmi','grantha','sharada','siddham','newa','modi','cyrillic',...roman];
    async function transliterate(text,{from,to}) {
      if (from===to) return text;
      const s = await load('sanscript');
      // Bengali ব represents both Sanskrit b and v. Prefer b when reading Bengali,
      // but keep the original target mapping for transliteration into Bengali.
      if (from!=='bengali') return s.t(text,from,to);
      const consonants = s.schemes.bengali.consonants;
      const old = consonants['व'];
      try {
        consonants['व']='ৱ';
        return s.t(text,from,to);
      } finally { consonants['व']=old; }
    }
    define('bnroman','বাংলা রোমানীকরণ · romanization',category,'Transliterate Bengali spelling, including inherent vowels. IAST, ISO and ASCII schemes.',
      '['+roman.join('|')+'] [text]',{to:select('scheme',roman)},(text,{to})=>transliterate(text,{from:'bengali',to}),['to']);
    define('translit','multiscript transliteration','scripts & typography','Convert Indic scripts and romanization schemes with Sanscript. Script inventories differ, so some distinctions may be lost.',
      '<from> <to> [text]',{from:select('from',scripts),to:select('to',['iast',...scripts.filter(s=>s!=='iast')])},transliterate,['from','to']);
    define('bnphonetic','ফোনেটিক · phonetic typing',category,'Type Latin letters using Avro Phonetic. Try ami banglay gan gai. Use result to accept the preview.',
      '[text]',{live:input('live preview',true,'checkbox')},async text=>(await load('avro')).Avro.Phonetic.parse(text));

    function scanWord(word) {
      const units=chars(word);
      const last=units.at(-1);
      // Estimate a silent final inherent vowel. Do not merge explicit vowels.
      if (units.length>1 && /^[ক-হড়ঢ়য়ৎৰৱ]\u09bc?্?$/u.test(last)) {
        units.pop();
        units[units.length-1]+=last;
      }
      return units.map((part,i)=>{
        const closed = /[ংঃৎ্]$/u.test(part) || chars(part).length>1 || units[i+1]?.includes('্');
        return {part,closed,final:i===units.length-1};
      });
    }
    define('bnmeter','ছন্দ · metre estimate',category,'Heuristic only. Each syllable counts once in দলবৃত্ত. Closed syllables count twice in সরলবৃত্ত, and at word ends in মিশ্রবৃত্ত. Check against recitation.',
      '[text]',{},text=>{
        const rows = text.split(/\r?\n/).map((line,i)=>{
          const words = (line.normalize('NFC').match(/[\u0981-\u09e3\u09f0\u09f1\u200c\u200d]+/g)||[]).map(scanWord);
          const syllables=words.flat();
          const closed=syllables.filter(s=>s.closed);
          return [i+1,words.map(w=>w.map(s=>s.part).join('·')).join(' '),syllables.length,
            syllables.length+closed.length,syllables.length+closed.filter(s=>s.final).length];
        });
        return table('Approximate · spelling cannot determine pronunciation or metre on its own',
          ['Line','Estimated syllables','দলবৃত্ত','সরলবৃত্ত','মিশ্রবৃত্ত'], rows);
      });
  }
})();

