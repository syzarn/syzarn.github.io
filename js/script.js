(function () {
  'use strict';

  const startTime = Date.now();
  let currentIP = 'user';
  let pathStack = ['~'];
  let previousPathStack = ['~'];
  let commandHistory = [];
  let historyIndex = -1;
  let currentInputBuffer = '';
  let cursorPosition = 0;
  let activeInteractiveMode = null;

  const { escapeHTML } = window.SiteCommon;
  const textManipWorkbench = window.textManipWorkbench;
  textManipWorkbench.hooks = {
    onOpen() { activeInteractiveMode = 'textmanip'; },
    onClose() {
      activeInteractiveMode = null;
      focusInput();
    }
  };

  const cv = window.SiteContent;
  const me = cv.profile;
  const RULE = '='.repeat(60);
  const DASHES = '-'.repeat(60);

  const env = {
    USER: 'syzarn',
    NAME: me.name,
    HOSTNAME: 'syzarn',
    SHELL: '/bin/rsh',
    TERM: 'xterm-256color',
    HOME: '/home/syzarn',
    PATH: '/bin:/usr/bin:/home/syzarn/bin',
    THEME: 'matrix',
    FONT: 'tx02',
    LANG: 'en_US.UTF-8'
  };

  try {
    const savedTheme = localStorage.getItem('syzarn_theme');
    if (savedTheme) env.THEME = savedTheme;
    const savedFont = localStorage.getItem('syzarn_font');
    if (savedFont) env.FONT = savedFont;
    const savedHistory = localStorage.getItem('syzarn_history');
    if (savedHistory) commandHistory = JSON.parse(savedHistory);
  } catch (e) {
    console.warn('LocalStorage unavailable:', e);
  }

  const terminalContainer = document.getElementById('terminal-container');
  const terminal = document.getElementById('terminal');
  const terminalHistory = document.getElementById('terminal-history');
  const bannerEl = document.getElementById('banner');
  const promptSpan = document.getElementById('prompt');
  const cliText = document.getElementById('cli-text');
  const cliCursor = document.getElementById('cli-cursor');
  const hiddenInput = document.getElementById('cli-hidden-input');
  const matrixCanvas = document.getElementById('matrix-canvas');
  const audioElement = document.getElementById('terminal-audio');

  // --- CV text for the virtual files and commands, built from js/content.js ---
  const cvFile = (() => {
    const field = (label, value, width = 9) => `${label.padEnd(width)}: ${value}`;
    const dashList = (items) => items.map(i => `- ${i}`).join('\n');
    const dotList = (items) => items.map(i => `• ${i}`).join('\n');
    // an item as its virtual file words it
    const inFile = (list, id) => {
      const item = list.find(x => x.id === id);
      return Object.assign({}, item, item.file);
    };
    const section = (title, body) => `${title}\n${RULE}\n${body}`;

    return {
      bio: () => section(me.name.toUpperCase(), [
        me.summary,
        '',
        field('Location', me.location),
        field('Email', me.email),
        field('Phone', me.phone),
        field('LinkedIn', me.linkedin),
        '',
        me.about
      ].join('\n')),
      interests: () => `Research & Professional Focus:\n${dashList(cv.interests)}`,
      education: () => section('EDUCATION & ACADEMIC BACKGROUND', cv.education.map(e =>
        `• ${e.school} (${e.place})\n  ${e.degree}\n  ${e.result ? `Result: ${e.result} | ` : ''}Duration: ${e.duration}`
      ).join('\n\n')),
      languages: () => section('LINGUISTIC CAPABILITIES & CLASSICAL PHILOLOGY', cv.languages.map(l => {
        const label = l.file.label.length < 30 ? l.file.label.padEnd(30) : `${l.file.label} `;
        return `• ${label}: ${l.file.level || l.level}`;
      }).join('\n')),
      experience: (id) => {
        const x = inFile(cv.experience, id);
        const lines = [x.org, field('Role', x.role), field('Duration', x.duration)];
        if (x.bullets.length) lines.push(DASHES, dashList(x.bullets));
        return lines.join('\n');
      },
      project: (id) => {
        const p = inFile(cv.projects, id);
        const lines = [field('Project', p.title)];
        for (const [label, value] of [['Stack', p.stack], ['Role', p.role], ['Duration', p.duration], ['URL', p.url], ['Supervisor', p.supervisor]]) {
          if (value) lines.push(field(label, value));
        }
        lines.push(DASHES, dashList(p.bullets));
        if (p.source) lines.push(field('Source', p.source));
        return lines.join('\n');
      },
      work: (id) => {
        const w = cv.works.find(x => x.id === id);
        return [
          field(w.kind, w.title, 11),
          field('Original', `${w.original} (by ${w.author})`, 11),
          field('Role', `${w.role} [${w.direction}]`, 11),
          field('Date', w.date, 11)
        ].join('\n');
      },
      technicalSkills: () => section('TECHNICAL & PROGRAMMING SKILLS', [
        ['Programming Languages', cv.skills.programming],
        ['Frameworks', cv.skills.frameworks],
        ['Libraries', cv.skills.libraries],
        ['DevOps & Tools', cv.skills.devops]
      ].map(([label, items]) => `• ${label.padEnd(21)} : ${items.join(', ')}`).join('\n')),
      researchSkills: () => section('RESEARCH & ANALYTICAL EXPERTISE', dotList(cv.skills.file.research)),
      professionalSkills: () => section('PROFESSIONAL & SOFT SKILLS', dotList(cv.skills.file.professional)),
      reference: () => {
        const r = cv.reference;
        return section('ACADEMIC & PROFESSIONAL REFERENCE', [
          r.name, r.title, r.department, r.institution,
          `${r.contactNote}: ${me.email}`
        ].join('\n'));
      }
    };
  })();

  const cvLink = (href, text) => `<a href="${href}" target="_blank" rel="noopener" class="term-link">${text}</a>`;
  const cvMail = (address) => `<a href="mailto:${address}" class="term-link">${address}</a>`;
  const cvScreen = (title, body, width = 60) => `<span class="c-accent ansi-bold">${title}</span>\n${'='.repeat(width)}\n${body}`;
  const cvHead = (text) => `<span class="c-user ansi-bold">${text}</span>`;

  const defaultFileSystem = {
    '~': {
      type: 'folder',
      date: 'Nov 23 14:20',
      contents: {
        'about': {
          type: 'folder',
          date: 'Nov 23 14:20',
          contents: {
            'bio.txt': {
              type: 'file',
              date: 'Jul 30 12:15',
              content: cvFile.bio()
            },
            'interests.txt': {
              type: 'file',
              date: 'Mar 30 15:35',
              content: cvFile.interests()
            },
            'education.txt': {
              type: 'file',
              date: 'Dec 15 21:00',
              content: cvFile.education()
            },
            'languages.txt': {
              type: 'file',
              date: 'Sep 21 14:55',
              content: cvFile.languages()
            }
          }
        },
        'experience': {
          type: 'folder',
          date: 'Oct 27 09:15',
          contents: Object.fromEntries(cv.experience.map(x =>
            [`${x.id}.txt`, { type: 'file', date: x.modified, content: cvFile.experience(x.id) }]))
        },
        'projects': {
          type: 'folder',
          date: 'Dec  9 18:30',
          contents: Object.fromEntries(cv.projects.map(p =>
            [`${p.id}.txt`, { type: 'file', date: p.modified, content: cvFile.project(p.id) }]))
        },
        'works': {
          type: 'folder',
          date: 'Oct 20 11:45',
          contents: {
            'political-history.txt': {
              type: 'file',
              date: 'May  5 14:50',
              content: cvFile.work('political-history')
            },
            'july-national-charter.txt': {
              type: 'file',
              date: 'May 18 10:25',
              content: cvFile.work('july-national-charter')
            },
            'looking-back.txt': {
              type: 'file',
              date: 'Jun 11 16:35',
              content: cvFile.work('looking-back')
            }
          }
        },
        'skills': {
          type: 'folder',
          date: 'Mar 17 08:22',
          contents: {
            'technical.txt': {
              type: 'file',
              date: 'Jun 24 12:40',
              content: cvFile.technicalSkills()
            },
            'research.txt': {
              type: 'file',
              date: 'Aug  3 08:55',
              content: cvFile.researchSkills()
            },
            'professional.txt': {
              type: 'file',
              date: 'Aug 29 19:10',
              content: cvFile.professionalSkills()
            }
          }
        },
        'contacts': {
          type: 'folder',
          date: 'Sep 25 16:10',
          contents: {
            'email.url': {
              type: 'file',
              date: 'Nov  7 13:20',
              content: `mailto:${me.email}`
            },
            'linkedin.url': {
              type: 'file',
              date: 'Nov 14 15:45',
              content: me.linkedin
            },
            'github.url': {
              type: 'file',
              date: 'Feb 26 18:05',
              content: me.github
            },
            'phone.txt': {
              type: 'file',
              date: 'Apr 14 11:30',
              content: me.phone
            },
            'location.txt': {
              type: 'file',
              date: 'May 29 14:15',
              content: me.location
            },
            'reference.txt': {
              type: 'file',
              date: 'Jun  5 09:50',
              content: cvFile.reference()
            }
          }
        },

        'text-tools': {
          type: 'folder',
          date: 'Aug 20 14:00',
          contents: {
            'linguistics.txt': {
              type: 'file',
              date: 'Aug 20 14:08',
              content: `HISTORICAL LINGUISTICS & PHILOLOGY SUITE
============================================================
• longs / long-s              : Historical long S (ſ) typography converter (EN, FR, DE, ES, IT)
• bijoy / mjcdi               : Bijoy (ANSI) ⇄ Unicode Bengali converter
• unaccent                    : Diacritic & accent stripper
• case                        : Multi-format orthographic case converter
• unicode                     : Unicode codepoints & entity encoder`
            },
            'encoding-tools.txt': {
              type: 'file',
              date: 'Aug 20 14:05',
              content: `ENCODING & WEB UTILITIES (encoding.js integration)
============================================================
• urlencode / urldecode     : Percent-encoding (%xx) for URIs (UTF-8, SJIS, EUC-JP)
• base64 / b64              : Base64 encoding & decoding (base64 -d to decode)
• detect-encoding / chardet : Detect character encoding (UTF-8, SJIS, EUC-JP, JIS, ASCII, UTF-16)
• iconv / reencode          : Convert character encoding between formats (iconv -t SJIS)
• zenkaku / hankaku / kana  : Full-width / half-width and Hiragana / Katakana conversion
• punycode / idn            : International Domain Name & Punycode (RFC 3492/5891) converter`
            },
            'README.txt': {
              type: 'file',
              date: 'Aug 20 14:00',
              content: `TEXT MANIPULATION & UTILITY SUITE
============================================================
All text-manipulation utilities are integrated into rsh.
You can run them directly as shell commands, pipe them together,
or launch the interactive visual workbench with 'textmanip ui'.

Quick Commands:
• inspect     : Graphemes, code points, scripts, encodings and Unicode properties
• normalize   : Unicode NFC, NFD, NFKC and NFKD
• invisible   : Report, reveal or remove hidden characters
• numerals    : Convert numeral systems and Roman numerals
• base        : Convert signed integers between bases 2–36
• timestamp   : Unix timestamps, ISO dates and time zones
• json        : Format, minify, validate and explore JSON
• csv         : Convert CSV, TSV, JSON and HTML tables
• regex       : Test patterns and display captures
• hash        : SHA-256, SHA-384 and SHA-512 checksums
• uuid        : Generate and inspect UUIDs
• jukto       : Inspect, split or compose Bengali conjuncts
• ngram       : Count overlapping word and character sequences
• kwic        : View keywords in context
• similarity  : Compare text using edit distance, Jaccard and cosine similarity
• confusable  : Find mixed scripts and Unicode lookalikes
• script      : Count characters by writing system
• bidi        : Inspect directional controls and visual order
• mojibake    : Detect or repair misread UTF-8 sequences
• collate     : Sort lines by locale
• ipa         : Explore IPA symbols, bilingual labels and recordings
• fontinfo    : Inspect font metadata and OpenType features
• glyph       : Check font coverage by character or Unicode block
• banglanum   : Spell numbers in Bengali
• currency    : Write taka and paisa in Bengali or English
• bnclean     : Clean Bengali punctuation and spacing
• bnroman     : Romanize Bengali spelling
• bnphonetic  : Type Bengali with Avro Phonetic
• bnsort      : Sort lines in Bengali dictionary order
• bnmeter     : Estimate syllable and metre counts
• corpus      : Profile vocabulary and word frequencies
• align       : Pair parallel texts by line or sentence length
• citation    : Format a single-author book citation
• footnote    : Extract, convert and renumber notes
• cleanocr    : Repair OCR line wraps and ligatures
• chronology  : Calculate intervals across BCE and CE
• calendar    : Convert Gregorian, Julian, Bengali and Hijri dates
• translit    : Transliterate between scripts
• hex         : Inspect and edit binary files
• filetype    : Identify signatures and MIME types
• metadata    : Inspect metadata or save a cleaned copy
• escape      : Escape and unescape HTML, XML, JavaScript and JSON strings
• markdown    : Edit Markdown with a live preview
• yaml        : Convert YAML, TOML and JSON
• color       : Convert colors, build palettes and check contrast
• cron        : Build a schedule and preview upcoming runs
• table       : Convert Markdown, HTML, LaTeX and CSV tables
• abjad       : Sum Arabic letter values
• gematria    : Sum Hebrew letter values
• isopsephy   : Sum Greek letter values
• chronogram  : Read inscription dates from numeral letters
• cuneiform   : Search signs and readings
• hieroglyph  : Browse Gardiner signs and compose hieroglyphs
• runic       : Transliterate Elder Futhark
• palaeo      : Apply or expand historical ligatures
• count       : Character, word, sentence, line & frequency analysis
• replace     : Find and replace with regex / literal support
• case        : Letter case converter (upper, lower, title, camel, snake, etc.)
• unaccent    : Strip diacritics and accents
• longs       : Historical long S (ſ) typography converter (EN, FR, DE, ES, IT)
• trim        : Remove unwanted and duplicate spaces
• prefix/sfx  : Add prefix and/or suffix to each line
• wrap        : Add or remove line breaks, word wrap at width
• join        : Join lines with custom delimiter / merge columns
• uniq        : Deduplicate lines
• compact     : Remove empty and whitespace-only lines
• filter      : Remove lines containing or not containing patterns
• sort        : Sort lines (alphabetical, natural, length, random, column)
• seq         : Generate number sequences
• nl          : Number each line
• binary      : 8-bit binary text encoder / decoder
• disemvowel  : Remove vowels and lookup word roots
• encrypt     : AES-GCM encryption / decryption
• rev         : Reverse characters, words, letters, or upside-down text
• rot13       : ROT13 and Caesar cipher
• scramble    : Scramble and descramble words
• comb        : Mathematical combination generator
• perm        : Mathematical permutation generator
• rng         : Random number generator
• randstr     : Random string generator
• shuffle     : Randomize string or delimited elements
• cut         : Extract delimited columns
• unicode     : Unicode entity encoder (HTML, Hex, UTF-16, C-escapes)
• bijoy       : Bijoy (ANSI) ⇄ Unicode Bengali converter
• textmanip   : Master utility suite & Workbench launcher ('textmanip ui')`
            },
            'ciphers.txt': {
              type: 'file',
              date: 'Aug 20 14:00',
              content: `CIPHERS & OBFUSCATION TOOLS
============================================================
• rot13 [text]                     : ROT13 cipher
• caesar -n 7 [text]               : Caesar shift cipher (shift N)
• binary -e "Hello"                : Text to 8-bit binary
• binary -d "01001000 01101001"    : Binary to text
• encrypt -p secret "My Data"      : AES-GCM encryption
• decrypt -p secret "<ciphertext>" : AES-GCM or legacy TEA decryption
• disemvowel "Hello World"         : Strip vowels
• scramble "Computer Science"      : Internal word letter scrambler`
            },
            'generators.txt': {
              type: 'file',
              date: 'Aug 20 14:00',
              content: `GENERATORS & RANDOMIZERS
============================================================
• seq 1 100                        : Generate sequence 1 to 100
• seq 1 10 2 --pad                 : Stepped zero-padded sequence
• rng -n 5 -min 10 -max 99         : Generate 5 random numbers
• randstr -n 3 -l 16               : Generate 3 random 16-char strings
• comb -k 2 a b c d                : Combinations of size 2
• perm a b c                       : Permutations of items
• shuffle "apple banana orange"    : Randomize list items`
            },
            'line-tools.txt': {
              type: 'file',
              date: 'Aug 20 14:00',
              content: `LINE PROCESSING & FILTERS
============================================================
• sort -n file.txt                 : Natural numeric sort
• sort -l file.txt                 : Sort lines by length
• uniq file.txt                    : Deduplicate lines
• filter -v "error" file.txt       : Exclude lines with "error"
• nl -w 3 -s ". " file.txt         : Number each line
• prefix "> " file.txt             : Prefix lines with blockquote
• join -d ", " file.txt            : Join lines with comma
• wrap --width 60 file.txt         : Word-wrap lines at 60 chars`
            }
          }
        },
        'media': {
          type: 'folder',
          date: 'Jul  2 13:05',
          contents: {
            'tumi-nai.flac': {
              type: 'file',
              date: 'Aug 22 20:30',
              content: '/files/tumi nai.flac'
            },
            'cv.pdf': {
              type: 'file',
              date: 'Jan 19 16:00',
              content: '/files/cv.pdf'
            }
          }
        },
        'cv.pdf': {
          type: 'file',
          date: 'Aug 16 10:40',
          content: '/files/cv.pdf'
        },
        'README.md': {
          type: 'file',
          date: 'Oct 30 17:50',
          content: `type 'help' for commands. quick: 'cv', 'tools', 'experience', 'works', 'languages', 'projects', 'skills'`
        },
        'manifesto.tdcy3': {
          type: 'file',
          date: 'Jul 15 12:00',
          content: 'This sentence is dying, and every time you read it you kill it a little more.'
        },
        'warning.tdcy8': {
          type: 'file',
          date: 'Jul 15 12:00',
          content: 'Digital media was never meant to be eternal. With x=8, this message will dissolve rapidly into noise.'
        },
        '‎': {
          type: 'file',
          date: 'Jul 17 19:25',
          content: 'tobu acho ghire...'
        }
      }
    }
  };

  let fileSystem = JSON.parse(JSON.stringify(defaultFileSystem));

  fetch('https://api.ipify.org?format=json')
    .then(res => res.ok ? res.json() : Promise.reject(res.status))
    .then(data => {
      currentIP = data.ip || 'user';
      updatePrompt();
    })
    .catch(() => {
      currentIP = 'user';
      updatePrompt();
    });

  function linkify(text) {
    const urlPattern = /(https?:\/\/[^\s<]+)/g;
    const emailPattern = /(mailto:[^\s<]+)/g;
    return escapeHTML(text)
      .replace(urlPattern, '<a href="$1" target="_blank" rel="noopener noreferrer" class="term-link">$1</a>')
      .replace(emailPattern, '<a href="$1" class="term-link">$1</a>');
  }

  function formatColumns(items, colWidth = 18) {
    let result = '';
    const cols = Math.max(1, Math.floor((window.innerWidth > 600 ? 70 : 35) / colWidth));
    for (let i = 0; i < items.length; i++) {
      result += items[i].padEnd(colWidth, ' ');
      if ((i + 1) % cols === 0 || i === items.length - 1) {
        result += '\n';
      }
    }
    return result.trimEnd();
  }

  function getPrompt() {
    let displayedPath = '';
    if (pathStack.length === 1 && pathStack[0] === '~') {
      displayedPath = '~';
    } else if (pathStack[0] === '~') {
      displayedPath = '~/' + pathStack.slice(1).join('/');
    } else {
      displayedPath = '/' + pathStack.join('/');
    }
    return `${currentIP}@syzarn:${displayedPath}$`;
  }

  function updatePrompt() {
    let displayedPath = '';
    if (pathStack.length === 1 && pathStack[0] === '~') {
      displayedPath = '~';
    } else if (pathStack[0] === '~') {
      displayedPath = '~/' + pathStack.slice(1).join('/');
    } else {
      displayedPath = '/' + pathStack.join('/');
    }
    promptSpan.innerHTML = `<span class="prompt-host">${escapeHTML(currentIP)}@syzarn</span>:<span class="prompt-path">${escapeHTML(displayedPath)}</span><span class="prompt-symbol">$</span>`;
    document.title = `${currentIP}@syzarn:${displayedPath}`;
  }

  function applyTheme(themeName) {
    if (!window.SiteCommon.applyTheme(themeName)) return false;
    env.THEME = themeName;
    return true;
  }

  function applyFont(fontName) {
    if (!window.SiteCommon.applyFont(fontName)) return false;
    env.FONT = fontName;
    return true;
  }

  applyTheme(env.THEME);
  applyFont(env.FONT);
  // coming back with the browser's back button: pick up a theme or font changed in the GUI
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    applyTheme(window.SiteCommon.savedTheme());
    applyFont(window.SiteCommon.savedFont());
  });

  function resolvePath(currentStack, targetPath) {
    if (!targetPath) return { node: fileSystem['~'], name: '~', path: ['~'] };

    let resolvedSegments = [];
    if (targetPath === '~' || targetPath === '/') {
      resolvedSegments = ['~'];
    } else if (targetPath === '-') {
      resolvedSegments = [...previousPathStack];
    } else if (targetPath.startsWith('~/')) {
      resolvedSegments = ['~', ...targetPath.substring(2).split('/').filter(Boolean)];
    } else if (targetPath.startsWith('/')) {
      resolvedSegments = ['~', ...targetPath.substring(1).split('/').filter(Boolean)];
    } else {
      resolvedSegments = [...currentStack];
      const targetSegments = targetPath.split('/').filter(Boolean);
      for (const segment of targetSegments) {
        if (segment === '..') {
          if (resolvedSegments.length > 1) resolvedSegments.pop();
        } else if (segment === '.') {
        } else {
          resolvedSegments.push(segment);
        }
      }
    }

    let current = fileSystem;
    let node = null;
    let currentSegmentName = resolvedSegments[0];

    for (let i = 0; i < resolvedSegments.length; i++) {
      const seg = resolvedSegments[i];
      if (!current[seg]) {
        return null;
      }
      node = current[seg];
      currentSegmentName = seg;

      if (node.type === 'folder') {
        if (i < resolvedSegments.length - 1) {
          current = node.contents;
        } else {
          return { node, name: currentSegmentName, path: resolvedSegments, parent: current };
        }
      } else {
        if (i < resolvedSegments.length - 1) {
          return null;
        } else {
          return { node, name: currentSegmentName, path: resolvedSegments, parent: current };
        }
      }
    }

    return { node, name: currentSegmentName, path: resolvedSegments, parent: current };
  }

  function getParentNode(pathSegments) {
    if (pathSegments.length <= 1) return fileSystem['~'];
    let current = fileSystem['~'];
    for (let i = 1; i < pathSegments.length - 1; i++) {
      const seg = pathSegments[i];
      if (!current.contents || !current.contents[seg] || current.contents[seg].type !== 'folder') {
        return null;
      }
      current = current.contents[seg];
    }
    return current;
  }

  function printOutput(htmlContent, isHTML = false) {
    const outDiv = document.createElement('div');
    outDiv.className = 'output';
    if (isHTML) {
      outDiv.innerHTML = htmlContent;
    } else {
      outDiv.innerHTML = linkify(htmlContent);
    }
    terminalHistory.appendChild(outDiv);
    terminal.scrollTop = terminal.scrollHeight;
  }

  function printCommandLine(cmd) {
    const cmdDiv = document.createElement('div');
    cmdDiv.className = 'history-line';
    cmdDiv.innerHTML = `<span class="printed-prompt">${escapeHTML(getPrompt())}&nbsp;</span><span>${escapeHTML(cmd)}</span>`;
    terminalHistory.appendChild(cmdDiv);
    terminal.scrollTop = terminal.scrollHeight;
  }

  const audioModule = {
    currentTrack: 'tumi nai.flac',
    audioPath: './files/tumi nai.flac',
    isPlaying: false,

    play(track) {
      if (track) {
        this.currentTrack = track;
      }
      audioElement.src = this.audioPath;
      const playPromise = audioElement.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.isPlaying = true;
          })
          .catch(err => {
            console.warn('Audio play restricted:', err);
          });
      }
      return `<div class="audio-player-box">
  <div class="audio-title">♫︎ audio player: now playing</div>
  <div class="c-link">Track: ${escapeHTML(this.currentTrack)}</div>
  <div class="audio-progress">playing audio stream... use 'music pause' or 'music stop'</div>
</div>`;
    },

    pause() {
      if (!audioElement.paused) {
        audioElement.pause();
        this.isPlaying = false;
        return `audio paused. Type 'music play' to resume.`;
      }
      return `audio is not currently playing.`;
    },

    stop() {
      audioElement.pause();
      audioElement.currentTime = 0;
      this.isPlaying = false;
      return `[■] audio stopped.`;
    },

    status() {
      const state = !audioElement.paused ? 'playing' : 'stopped / paused';
      const cur = Math.floor(audioElement.currentTime || 0);
      const dur = Math.floor(audioElement.duration || 0);
      const vol = Math.round((audioElement.volume || 1) * 100);
      return `audio player status:
Track   : ${this.currentTrack}
State   : ${state}
Time    : ${Math.floor(cur / 60)}:${String(cur % 60).padStart(2, '0')} / ${dur ? Math.floor(dur / 60) + ':' + String(dur % 60).padStart(2, '0') : '--:--'}
Volume  : ${vol}%`;
    },

    setVolume(val) {
      const num = parseInt(val, 10);
      if (isNaN(num) || num < 0 || num > 100) return `music: volume must be between 0 and 100`;
      audioElement.volume = num / 100;
      return `volume set to ${num}%`;
    }
  };

  const matrixModule = {
    intervalId: null,
    start() {
      activeInteractiveMode = 'matrix';
      matrixCanvas.style.display = 'block';
      const ctx = matrixCanvas.getContext('2d');

      const width = matrixCanvas.width = window.innerWidth;
      const height = matrixCanvas.height = window.innerHeight;

      const letters = '0123456789ABCDEFｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜש𑀱<ctrl42>';
      const fontSize = 16;
      const columns = Math.floor(width / fontSize);
      const drops = Array.from({ length: columns }).fill(1);

      function draw() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = '#00ff66';
        ctx.font = `${fontSize}px monospace`;

        for (let i = 0; i < drops.length; i++) {
          const text = letters.charAt(Math.floor(Math.random() * letters.length));
          ctx.fillText(text, i * fontSize, drops[i] * fontSize);

          if (drops[i] * fontSize > height && Math.random() > 0.975) {
            drops[i] = 0;
          }
          drops[i]++;
        }
      }

      this.intervalId = setInterval(draw, 33);
      printOutput(`[matrix digital rain running. click screen or press any key / ctrl+c to exit]`);
    },

    stop() {
      if (this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }
      matrixCanvas.style.display = 'none';
      activeInteractiveMode = null;
      focusInput();
    }
  };

  matrixCanvas.addEventListener('click', () => matrixModule.stop());

  const snakeModule = {
    gameInterval: null,
    boardWidth: 20,
    boardHeight: 12,
    snake: [{ x: 5, y: 5 }],
    direction: { x: 1, y: 0 },
    food: { x: 10, y: 5 },
    score: 0,

    start() {
      activeInteractiveMode = 'snake';
      this.snake = [{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }];
      this.direction = { x: 1, y: 0 };
      this.score = 0;
      this.spawnFood();

      printOutput(`<div id="snake-game-wrapper" class="game-container">
  <div class="c-accent ansi-bold">snake</div>
  <div class="c-dim">use arrow keys / wasd to steer. press 'q' or ctrl+c to quit.</div>
  <pre id="snake-screen" style="line-height:1.1; margin:6px 0; font-family:monospace;"></pre>
  <div id="snake-status">score: <span id="snake-score">0</span></div>
</div>`, true);

      this.render();
      this.gameInterval = setInterval(() => this.tick(), 150);
    },

    spawnFood() {
      this.food = {
        x: Math.floor(Math.random() * this.boardWidth),
        y: Math.floor(Math.random() * this.boardHeight)
      };
    },

    tick() {
      const head = {
        x: this.snake[0].x + this.direction.x,
        y: this.snake[0].y + this.direction.y
      };

      if (head.x < 0) head.x = this.boardWidth - 1;
      if (head.x >= this.boardWidth) head.x = 0;
      if (head.y < 0) head.y = this.boardHeight - 1;
      if (head.y >= this.boardHeight) head.y = 0;

      if (this.snake.some(seg => seg.x === head.x && seg.y === head.y)) {
        this.stop(`game over! final score: ${this.score}`);
        return;
      }

      this.snake.unshift(head);

      if (head.x === this.food.x && head.y === this.food.y) {
        this.score += 10;
        this.spawnFood();
        const scoreEl = document.getElementById('snake-score');
        if (scoreEl) scoreEl.textContent = this.score;
      } else {
        this.snake.pop();
      }

      this.render();
    },

    render() {
      const screenEl = document.getElementById('snake-screen');
      if (!screenEl) return;

      let frame = '┌' + '─'.repeat(this.boardWidth) + '┐\n';
      for (let y = 0; y < this.boardHeight; y++) {
        frame += '│';
        for (let x = 0; x < this.boardWidth; x++) {
          if (this.snake[0].x === x && this.snake[0].y === y) {
            frame += '◆';
          } else if (this.snake.some(seg => seg.x === x && seg.y === y)) {
            frame += '■';
          } else if (this.food.x === x && this.food.y === y) {
            frame += '★\uFE0E';
          } else {
            frame += ' ';
          }
        }
        frame += '│\n';
      }
      frame += '└' + '─'.repeat(this.boardWidth) + '┘';
      screenEl.textContent = frame;
    },

    handleKey(e) {
      if (e.key === 'ArrowUp' || e.key === 'w') {
        if (this.direction.y === 0) this.direction = { x: 0, y: -1 };
      } else if (e.key === 'ArrowDown' || e.key === 's') {
        if (this.direction.y === 0) this.direction = { x: 0, y: 1 };
      } else if (e.key === 'ArrowLeft' || e.key === 'a') {
        if (this.direction.x === 0) this.direction = { x: -1, y: 0 };
      } else if (e.key === 'ArrowRight' || e.key === 'd') {
        if (this.direction.x === 0) this.direction = { x: 1, y: 0 };
      } else if (e.key === 'q' || (e.ctrlKey && e.key === 'c')) {
        this.stop(`snake session quit. score: ${this.score}`);
      }
    },

    stop(msg) {
      if (this.gameInterval) {
        clearInterval(this.gameInterval);
        this.gameInterval = null;
      }
      activeInteractiveMode = null;
      if (msg) printOutput(msg);
      focusInput();
    }
  };

  function extractTextInput(args, stdin, options = {}) {
    if (stdin !== undefined && stdin !== null && stdin !== '') {
      return { text: String(stdin), isPipe: true };
    }
    const positional = [];
    const flags = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (!options.literal && a.startsWith('-')) {
        flags.push(a);
      } else {
        positional.push(a);
      }
    }

    if (positional.length === 1 && !options.treatSingleAsText) {
      const candidatePath = positional[0];
      const resolved = resolvePath(pathStack, candidatePath);
      if (resolved && resolved.node.type === 'file') {
        return { text: resolved.node.content, isFile: true, fileName: candidatePath };
      }
    }

    if (positional.length > 0) {
      return { text: positional.join(' '), isInline: true };
    }

    return { text: '', isEmpty: true };
  }


  const commands = {
    textmanip: {
      desc: 'master text manipulation utility suite and interactive workbench',
      usage: 'textmanip [ui | list | <tool_name> [args...]]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'textmanip: text engine not loaded';
        if (args.length === 0 || args[0] === 'list' || args[0] === 'help') {
          let out = '<div class="tool-result-box">';
          out += '<div class="tool-result-header">text manipulation suite</div>';
          out += '<div class="c-dim" style="margin-bottom:8px;">type <span class="c-accent">textmanip ui</span> or <span class="c-accent">text-tools</span> to launch the interactive workbench.<br>all tools can be used directly as CLI commands and in pipelines (<span class="c-user">|</span>).</div>';

          const cats = {};
          window.TextEngine.toolsCatalog.forEach(t => {
            if (!cats[t.category]) cats[t.category] = [];
            cats[t.category].push(t);
          });

          for (const [cat, tools] of Object.entries(cats)) {
            out += `<div class="c-user ansi-bold" style="margin-top:6px;">${escapeHTML(cat)}:</div>`;
            tools.forEach(t => {
              out += `<div>  <span class="c-accent ansi-bold">${t.id.padEnd(12, ' ')}</span> <span class="c-file">${escapeHTML(t.name)}</span> - <span class="c-dim">${escapeHTML(t.desc)}</span></div>`;
            });
          }

          out += '<div class="c-dim" style="margin-top:8px;">example: <span class="c-accent">echo "hello world" | rot13 | rev</span> &bull; <span class="c-accent">seq 1 10 | sort -r | nl</span></div>';
          out += '</div>';
          return out;
        }

        const subCmd = args[0].toLowerCase();
        if (subCmd === 'ui' || subCmd === 'gui' || subCmd === 'open' || subCmd === 'workbench') {
          const initialTool = args[1] || 'count';
          textManipWorkbench.open(initialTool, stdin || '');
          return '<span class="c-accent">opened text manipulation workbench. press [esc] or click close to exit.</span>';
        }

        if (commands[subCmd]) {
          return commands[subCmd].exec(args.slice(1), stdin);
        }

        return `textmanip: unknown sub-command '${escapeHTML(subCmd)}'. type 'textmanip' for list of tools or 'textmanip ui' for workbench.`;
      }
    },

    tm: {
      desc: 'alias for textmanip',
      usage: 'tm [ui | <tool> [args...]]',
      exec(args, stdin) {
        return commands.textmanip.exec(args, stdin);
      }
    },

    'text-tools': {
      desc: 'launch text manipulation workbench or list tools',
      usage: 'text-tools [ui | <tool>]',
      exec(args, stdin) {
        if (args.length === 0) {
          textManipWorkbench.open('count', stdin || '');
          return '<span class="c-accent">opened text manipulation workbench. press [esc] or click close to exit.</span>';
        }
        return commands.textmanip.exec(args, stdin);
      }
    },

    tools: {
      desc: 'alias for text-tools',
      usage: 'tools [ui | <tool>]',
      exec(args, stdin) {
        return commands['text-tools'].exec(args, stdin);
      }
    },

    invoice: {
      desc: 'client-side vector invoice & receipt generator with multiple templates and barcode support',
      usage: 'invoice [--ui] [modern | thermal | classic | vintage | tractor | erp | mushak | retail | supermarket] [doc_number]',
      exec(args, stdin) {
        textManipWorkbench.open('invoice', '');
        if (args && args.length > 0 && window.InvoiceGenerator) {
          const sub = args[0].toLowerCase();
          if (sub === 'thermal') window.InvoiceGenerator.setTemplate('thermal-pos');
          else if (sub === 'vintage') window.InvoiceGenerator.setTemplate('bn-vintage-ledger');
          else if (sub === 'classic') window.InvoiceGenerator.setTemplate('minimal-classic');
          else if (sub === 'modern') window.InvoiceGenerator.setTemplate('stripe-modern');
          else if (sub === 'tractor' || sub === 'dotmatrix') window.InvoiceGenerator.setTemplate('mid-century-tractor');
          else if (sub === 'erp' || sub === '90s' || sub === 'corporate') window.InvoiceGenerator.setTemplate('erp-classic-90s');
          else if (sub === 'mushak' || sub === 'retail' || sub === 'supermarket' || sub === 'shwapno') window.InvoiceGenerator.setTemplate('thermal-retail-mushak');
          else if (sub === 'receipt') window.InvoiceGenerator.setDocType('receipt');
          if (args[1]) window.InvoiceGenerator.setDocNumber(args[1]);
        }
        return '<span class="c-accent">opened invoice & receipt generator in workbench.</span>';
      }
    },

    receipt: {
      desc: 'launch invoice & receipt generator in receipt mode',
      usage: 'receipt [--ui]',
      exec(args, stdin) {
        textManipWorkbench.open('invoice', '');
        if (window.InvoiceGenerator) {
          window.InvoiceGenerator.setDocType('receipt');
        }
        return '<span class="c-accent">opened invoice & receipt generator (receipt mode).</span>';
      }
    },

    prescription: {
      desc: 'client-side medical prescription & clinical pad generator with Ibn Sina standard and vector PDF export',
      usage: 'prescription [--ui] [ibn-sina | minimal | sample | new]',
      exec(args, stdin) {
        textManipWorkbench.open('prescription', '');
        if (args && args.length > 0 && window.PrescriptionGenerator) {
          const sub = args[0].toLowerCase();
          if (sub === 'minimal' || sub === 'classic') window.PrescriptionGenerator.setTemplate('minimal-clinical');
          else if (sub === 'ibn-sina' || sub === 'standard' || sub === 'hospital') window.PrescriptionGenerator.setTemplate('ibn-sina-standard');
          else if (sub === 'sample') window.PrescriptionGenerator.loadSampleData();
          else if (sub === 'new') window.PrescriptionGenerator.resetForNewPatient();
        }
        return '<span class="c-accent">opened medical prescription & clinical pad generator in workbench.</span>';
      }
    },

    rx: {
      desc: 'shortcut for medical prescription & clinical pad generator',
      usage: 'rx [--ui] [ibn-sina | minimal | sample | new]',
      exec(args, stdin) {
        return commands.prescription.exec(args, stdin);
      }
    },

    pad: {
      desc: 'shortcut for medical prescription & clinical pad generator',
      usage: 'pad [--ui] [ibn-sina | minimal | sample | new]',
      exec(args, stdin) {
        return commands.prescription.exec(args, stdin);
      }
    },

    decayfmt: {
      desc: 'ephemeral file format (.idcy/.tdcy) simulator and multi-iteration file decayer',
      usage: 'decayfmt [--ui] [encode|open|corrupt] [-i input] [-o output] [-x instability] [-n iterations] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'decayfmt: text engine not loaded';
        const engine = window.TextEngine.decayfmt;
        if (!engine) return 'decayfmt: decayfmt engine not available';

        if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
          let out = '<div class="tool-result-box">';
          out += '<div class="tool-result-header">decayfmt — entropy as a file format</div>';
          out += '<div class="c-dim" style="margin-bottom:8px;">a file format where opening a file permanently corrupts it. every read destroys a little more.<br>two file types: <span class="c-accent">.idcy&lt;x&gt;</span> (images) and <span class="c-accent">.tdcy&lt;x&gt;</span> (text), where x is the instability parameter.<br>formula: <span class="c-accent">p = 1 - e^(-x/10)</span> per byte per open.</div>';
          out += '<div class="c-user ansi-bold" style="margin-top:6px;">usage:</div>';
          out += '<div>  <span class="c-accent">decayfmt --ui</span>                           : launch interactive workbench (simulator + file decayer)</div>';
          out += '<div>  <span class="c-accent">decayfmt open &lt;file.tdcyX&gt; [-n N]</span>       : open & corrupt decayfmt file in-place on disk</div>';
          out += '<div>  <span class="c-accent">decayfmt encode -i &lt;in&gt; -o &lt;out.tdcyX&gt;</span> : encode pristine source file into decayfmt</div>';
          out += '<div>  <span class="c-accent">decayfmt corrupt [text] [-x X] [-n N]</span>       : compound-decay text via terminal or pipeline (|)</div>';
          out += '<div class="c-user ansi-bold" style="margin-top:6px;">examples:</div>';
          out += '<div>  <span class="c-dim">decayfmt open manifesto.tdcy3</span></div>';
          out += '<div>  <span class="c-dim">decayfmt open warning.tdcy8</span></div>';
          out += '<div>  <span class="c-dim">echo "entropy in action" | decayfmt -x 5 -n 2</span></div>';
          out += '<div>  <span class="c-dim">decayfmt encode -i README.md -o readme.tdcy7</span></div>';
          out += '</div>';
          return out;
        }

        if (args.includes('--ui') || args.includes('--gui') || args.includes('-u')) {
          const nonUiArgs = args.filter(a => a !== '--ui' && a !== '--gui' && a !== '-u');
          const input = extractTextInput(nonUiArgs, stdin);
          textManipWorkbench.open('decayfmt', input.text || '');
          return '<span class="c-accent">opened decayfmt simulator & decayer in workbench.</span>';
        }

        const subCmd = args[0].toLowerCase();

        // Subcommand: open
        if (subCmd === 'open') {
          let targetFile = null;
          let iterations = 1;
          for (let i = 1; i < args.length; i++) {
            if ((args[i] === '-n' || args[i] === '--iterations') && args[i + 1]) {
              iterations = Math.max(1, parseInt(args[++i], 10) || 1);
            } else if (!args[i].startsWith('-')) {
              targetFile = args[i];
            }
          }

          if (!targetFile) return 'decayfmt open: no file specified. usage: decayfmt open <file.tdcyX>';

          const parsedName = engine.parseFilename(targetFile);
          if (!parsedName) {
            return `decayfmt open: '${escapeHTML(targetFile)}' does not match decayfmt naming convention (.idcy<x> or .tdcy<x>).`;
          }

          const resolved = resolvePath(pathStack, targetFile);
          if (!resolved || resolved.node.type !== 'file') {
            return `decayfmt open: cannot open '${escapeHTML(targetFile)}': no such file.`;
          }

          const x = parsedName.x;
          let content = resolved.node.content;

          if (parsedName.type === 'text') {
            const decayedText = engine.corruptTextString(content, x, iterations);
            resolved.node.content = decayedText;
            const probPct = (engine.calculateProbability(x) * 100).toFixed(1);
            let out = `<div class="c-dim" style="margin-bottom:4px;">[decayfmt open: permanently corrupted '${escapeHTML(targetFile)}' in place (${iterations} open(s) @ x=${x}, p=${probPct}%)]</div>`;
            out += `<div>${escapeHTML(decayedText)}</div>`;
            return out;
          } else {
            textManipWorkbench.open('decayfmt', '');
            return `<span class="c-accent">opened image file '${escapeHTML(targetFile)}' in decayfmt visual workbench.</span>`;
          }
        }

        // Subcommand: encode
        if (subCmd === 'encode') {
          let inputFile = null;
          let outputFile = null;
          for (let i = 1; i < args.length; i++) {
            if ((args[i] === '-i' || args[i] === '--input') && args[i + 1]) {
              inputFile = args[++i];
            } else if ((args[i] === '-o' || args[i] === '--output') && args[i + 1]) {
              outputFile = args[++i];
            }
          }

          if (!inputFile || !outputFile) {
            return 'decayfmt encode: missing arguments. usage: decayfmt encode -i <input> -o <output.idcyX|output.tdcyX>';
          }

          const parsedOut = engine.parseFilename(outputFile);
          if (!parsedOut) {
            return `decayfmt encode: output name '${escapeHTML(outputFile)}' must end in .idcy<x> (image) or .tdcy<x> (text) where x is positive.`;
          }

          let srcContent = '';
          const resolvedSrc = resolvePath(pathStack, inputFile);
          if (resolvedSrc && resolvedSrc.node.type === 'file') {
            srcContent = resolvedSrc.node.content;
          } else {
            srcContent = inputFile;
          }

          const currentDir = resolvePath(pathStack, '.');
          if (currentDir && currentDir.node.type === 'folder') {
            currentDir.node.contents[outputFile] = {
              type: 'file',
              date: 'Just now',
              content: srcContent
            };
            return `<span class="c-accent">encoded pristine decayfmt file '${escapeHTML(outputFile)}' (x=${parsedOut.x}, type=${parsedOut.type}). pristine on disk; opening it will permanently decay it.</span>`;
          }
          return `decayfmt encode: failed to write '${escapeHTML(outputFile)}'.`;
        }

        // Subcommand: corrupt (or direct pipeline/text decay)
        let x = 3.0;
        let iterations = 1;
        const textTokens = [];
        const startIdx = (subCmd === 'corrupt') ? 1 : 0;

        for (let i = startIdx; i < args.length; i++) {
          const a = args[i];
          if ((a === '-x' || a === '--instability') && args[i + 1]) {
            x = Math.max(0.1, parseFloat(args[++i]) || 3.0);
          } else if ((a === '-n' || a === '--iterations') && args[i + 1]) {
            iterations = Math.max(1, parseInt(args[++i], 10) || 1);
          } else {
            textTokens.push(a);
          }
        }

        let rawText = '';
        if (stdin !== undefined && stdin !== null && stdin !== '') {
          rawText = String(stdin);
        } else if (textTokens.length > 0) {
          const resolved = resolvePath(pathStack, textTokens[0]);
          if (resolved && resolved.node.type === 'file' && textTokens.length === 1) {
            rawText = resolved.node.content;
          } else {
            rawText = textTokens.join(' ');
          }
        }

        if (!rawText) {
          return 'decayfmt: no input provided. provide text, a file, pipe (|), or run decayfmt --ui.';
        }

        const corrupted = engine.corruptTextString(rawText, x, iterations);
        return corrupted;
      }
    },

    count: {
      desc: 'count characters, words, sentences, lines, bytes and frequency',
      usage: 'count [-c|-w|-s|-l|-b|--freq] [-q query] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'count: text engine not loaded';
        const qIdx = args.indexOf('-q');
        const query = qIdx === -1 ? '' : args[qIdx + 1];
        if (query === undefined) throw new Error('Missing query');
        if (qIdx !== -1) args = args.filter((_, i) => i !== qIdx && i !== qIdx + 1);
        const input = extractTextInput(args, stdin);
        if (!input.text && input.isEmpty) return 'count: missing input text or file';

        const flags = args.filter(a => a.startsWith('-'));
        const noSpaces = flags.includes('--no-spaces') || flags.includes('-S');
        const skipHtml = flags.includes('--skip-html');
        const freq = flags.includes('--freq') || flags.includes('-f');
        const caseSen = flags.includes('-i') ? false : true;

        const stats = window.TextEngine.count(input.text, { noSpaces, skipHtml, frequency: freq, query, caseSensitive: caseSen });

        if (flags.includes('-l') && !flags.includes('-w') && !flags.includes('-c')) return String(stats.lines);
        if (flags.includes('-w') && !flags.includes('-l') && !flags.includes('-c')) return String(stats.words);
        if (flags.includes('-c') && !flags.includes('-l') && !flags.includes('-w')) return String(stats.characters);
        if (flags.includes('-b') && !flags.includes('-l') && !flags.includes('-w')) return String(stats.bytes);
        if (flags.includes('-s') && !flags.includes('-l') && !flags.includes('-w')) return String(stats.sentences);

        let out = `<div class="tool-result-box">
<div class="tool-result-header">Text Count Statistics</div>
<div><span class="c-dim">Lines      :</span> <span class="c-accent">${stats.lines}</span></div>
<div><span class="c-dim">Words      :</span> <span class="c-accent">${stats.words}</span></div>
<div><span class="c-dim">Characters :</span> <span class="c-accent">${stats.characters}</span></div>
<div><span class="c-dim">Sentences  :</span> <span class="c-accent">${stats.sentences}</span></div>
<div><span class="c-dim">Bytes      :</span> <span class="c-accent">${stats.bytes}</span></div>`;

        if (query) {
          out += `<div><span class="c-dim">Occurrences of '${escapeHTML(query)}':</span> <span class="c-user ansi-bold">${stats.customQueryCount}</span></div>`;
        }

        if (stats.frequency && stats.frequency.length > 0) {
          out += '<div class="c-user ansi-bold" style="margin-top:6px;">Word Frequency (Top 10):</div>';
          stats.frequency.slice(0, 10).forEach(item => {
            out += `<div class="c-dim">  ${escapeHTML(item.word).padEnd(16, ' ')} : <span class="c-file">${item.count}</span> (${item.percent}%)</div>`;
          });
        }
        out += '</div>';
        return out;
      }
    },

    replace: {
      desc: 'find and replace text or regex matches',
      usage: 'replace [-i] [-g] [-r] <find> <replace_with> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'replace: text engine not loaded';
        const flags = args.filter(a => a.startsWith('-'));
        const nonFlags = args.filter(a => !a.startsWith('-'));

        if (nonFlags.length < 2) return 'replace: requires <find> and <replace_with> arguments';
        const find = nonFlags[0];
        const replaceWith = nonFlags[1];
        const textArgs = nonFlags.slice(2);

        let input = stdin;
        if (input === undefined || input === null || input === '') {
          if (textArgs.length === 1) {
            const resolved = resolvePath(pathStack, textArgs[0]);
            if (resolved && resolved.node.type === 'file') input = resolved.node.content;
          }
          if (input === undefined || input === null || input === '') {
            input = textArgs.join(' ');
          }
        }

        if (input === undefined || input === null || input === '') return 'replace: missing input text or file';

        const isRegex = flags.includes('-r') || flags.includes('-E');
        const caseSensitive = !flags.includes('-i');
        const global = !flags.includes('-1');

        const res = window.TextEngine.findAndReplace(input, find, replaceWith, { regex: isRegex, caseSensitive, global });
        if (res.error) throw new Error(res.error);
        return res.text;
      }
    },

    sed: {
      desc: 'stream editor for filtering and transforming text',
      usage: 'sed <s/find/replace/flags> [file/text...] or sed <find> <replace>',
      exec(args, stdin) {
        if (args.length >= 1 && args[0].startsWith('s/')) {
          const parts = args[0].split('/');
          if (parts.length >= 3) {
            const find = parts[1];
            const replaceWith = parts[2];
            const flagsStr = parts[3] || 'g';
            const passArgs = [
              ...(flagsStr.includes('i') ? ['-i'] : []),
              ...(flagsStr.includes('g') ? [] : ['-1']),
              '-r',
              find,
              replaceWith,
              ...args.slice(1)
            ];
            return commands.replace.exec(passArgs, stdin);
          }
        }
        return commands.replace.exec(args, stdin);
      }
    },

    case: {
      desc: 'convert letter case (upper, lower, title, sentence, random, camel, snake, kebab)',
      usage: 'case <upper|lower|title|sentence|random|camel|snake|kebab> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'case: text engine not loaded';
        if (args.length === 0 && (stdin === undefined || stdin === null)) {
          return 'case: mode required (e.g. case upper, case lower, case title, case camel)';
        }

        let mode = 'upper';
        let textArgs = args;
        const validModes = ['upper', 'uppercase', 'lower', 'lowercase', 'title', 'word', 'capitalize', 'sentence', 'random', 'randomcase', 'mock', 'camel', 'camelcase', 'snake', 'snakecase', 'kebab', 'kebabcase', 'inverse', 'invert'];

        if (args.length > 0 && validModes.includes(args[0].toLowerCase())) {
          mode = args[0].toLowerCase();
          textArgs = args.slice(1);
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'case: missing input text or file';

        return window.TextEngine.changeCase(input.text, mode);
      }
    },

    tr: {
      desc: 'translate or delete characters / change case',
      usage: 'tr <upper|lower|title> [file/text...]',
      exec(args, stdin) {
        return commands.case.exec(args, stdin);
      }
    },

    upper: {
      desc: 'convert text to UPPERCASE',
      usage: 'upper [file/text...]',
      exec(args, stdin) {
        return commands.case.exec(['upper', ...args], stdin);
      }
    },

    lower: {
      desc: 'convert text to lowercase',
      usage: 'lower [file/text...]',
      exec(args, stdin) {
        return commands.case.exec(['lower', ...args], stdin);
      }
    },

    titlecase: {
      desc: 'convert text to Title Case',
      usage: 'titlecase [file/text...]',
      exec(args, stdin) {
        return commands.case.exec(['title', ...args], stdin);
      }
    },

    unaccent: {
      desc: 'strip accents and diacritics from text',
      usage: 'unaccent [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'unaccent: text engine not loaded';
        const input = extractTextInput(args, stdin);
        if (!input.text && input.isEmpty) return 'unaccent: missing input text or file';
        const res = window.TextEngine.removeAccents(input.text);
        return res.text;
      }
    },

    accent: {
      desc: 'alias for unaccent (strip diacritics & accents)',
      usage: 'accent [file/text...]',
      exec(args, stdin) {
        return commands.unaccent.exec(args, stdin);
      }
    },

    trim: {
      desc: 'remove unwanted spaces and trim whitespace',
      usage: 'trim [--all|--trim|--collapse] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'trim: text engine not loaded';
        const flags = args.filter(a => a.startsWith('-'));
        const textArgs = args.filter(a => !a.startsWith('-'));
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'trim: missing input text or file';

        let mode = 'unwanted';
        if (flags.includes('--all') || flags.includes('-a')) mode = 'all';
        else if (flags.includes('--trim') || flags.includes('-t')) mode = 'trim';

        const res = window.TextEngine.removeSpaces(input.text, mode);
        return res.text;
      }
    },

    spaces: {
      desc: 'alias for trim (clean up unwanted whitespace)',
      usage: 'spaces [--all|--trim] [file/text...]',
      exec(args, stdin) {
        return commands.trim.exec(args, stdin);
      }
    },

    prefix: {
      desc: 'add prefix to the start of each line',
      usage: 'prefix <prefix_string> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'prefix: text engine not loaded';
        if (args.length === 0) return 'prefix: requires prefix argument';
        const pfx = args[0];
        const input = extractTextInput(args.slice(1), stdin);
        if (!input.text && input.isEmpty) return 'prefix: missing input text or file';
        return window.TextEngine.addPrefixSuffix(input.text, pfx, '');
      }
    },

    suffix: {
      desc: 'add suffix to the end of each line',
      usage: 'suffix <suffix_string> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'suffix: text engine not loaded';
        if (args.length === 0) return 'suffix: requires suffix argument';
        const sfx = args[0];
        const input = extractTextInput(args.slice(1), stdin);
        if (!input.text && input.isEmpty) return 'suffix: missing input text or file';
        return window.TextEngine.addPrefixSuffix(input.text, '', sfx);
      }
    },

    affix: {
      desc: 'add prefix and suffix to each line',
      usage: 'affix -p <prefix> -s <suffix> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'affix: text engine not loaded';
        let pfx = '', sfx = '';
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-p' && args[i + 1]) { pfx = args[i + 1]; i++; }
          else if (args[i] === '-s' && args[i + 1]) { sfx = args[i + 1]; i++; }
        }
        const textArgs = args.filter((a, idx) => a !== '-p' && a !== '-s' && args[idx - 1] !== '-p' && args[idx - 1] !== '-s');
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'affix: missing input text or file';
        return window.TextEngine.addPrefixSuffix(input.text, pfx, sfx);
      }
    },

    wrap: {
      desc: 'word wrap or manipulate line breaks in text',
      usage: 'wrap [--remove [-r replace]] [--width N] [--word|--no-word] [--before text] [--after text] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'wrap: text engine not loaded';
        const flags = args.filter(a => a.startsWith('-'));
        const textArgs = [];
        let width = 80;
        let replaceWith = '';
        let matchText = '';
        let position = 'after';
        let action = 'wrap';

        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if (a === '--width' || a === '-w') {
            width = args[++i] ?? '';
          } else if (a === '--remove' || a === '-r') {
            action = 'remove';
            if (args[i + 1] && !args[i + 1].startsWith('-')) { replaceWith = args[i + 1]; i++; }
          } else if (a === '--before') {
            action = 'add_match';
            position = 'before';
            if (args[i + 1]) { matchText = args[i + 1]; i++; }
          } else if (a === '--after') {
            action = 'add_match';
            position = 'after';
            if (args[i + 1]) { matchText = args[i + 1]; i++; }
          } else if (!a.startsWith('-')) {
            textArgs.push(a);
          }
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'wrap: missing input text or file';

        const wordWrap = !flags.includes('--no-word') && !flags.includes('-c');
        return window.TextEngine.lineBreaks(input.text, action, { width, wordWrap, replaceWith, matchText, position });
      }
    },

    breaks: {
      desc: 'alias for wrap (line breaks / word wrap)',
      usage: 'breaks [flags] [file/text...]',
      exec(args, stdin) {
        return commands.wrap.exec(args, stdin);
      }
    },

    fold: {
      desc: 'wrap each input line to fit in specified width',
      usage: 'fold [-w width] [-s] [file/text...]',
      exec(args, stdin) {
        return commands.wrap.exec(args, stdin);
      }
    },

    join: {
      desc: 'join lines with a delimiter or merge columns',
      usage: 'join [-d delim] [-p prefix] [-s suffix] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'join: text engine not loaded';
        let delim = ', ';
        let pfx = '', sfx = '';
        const textArgs = [];

        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-d' && args[i + 1] !== undefined) {
            delim = args[i + 1].replace(/\\n/g, '\n').replace(/\\t/g, '\t');
            i++;
          } else if (args[i] === '-p' && args[i + 1]) {
            pfx = args[i + 1];
            i++;
          } else if (args[i] === '-s' && args[i + 1]) {
            sfx = args[i + 1];
            i++;
          } else if (!args[i].startsWith('-')) {
            textArgs.push(args[i]);
          }
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'join: missing input text or file';
        return window.TextEngine.joinLines(input.text, { delimiter: delim, prefix: pfx, suffix: sfx });
      }
    },

    paste: {
      desc: 'alias for join',
      usage: 'paste [-d delim] [file/text...]',
      exec(args, stdin) {
        return commands.join.exec(args, stdin);
      }
    },

    uniq: {
      desc: 'report or omit repeated duplicate lines',
      usage: 'uniq [-i] [-e] [-c] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'uniq: text engine not loaded';
        const flags = args.filter(a => a.startsWith('-'));
        const textArgs = args.filter(a => !a.startsWith('-'));
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'uniq: missing input text or file';

        const caseSensitive = !flags.includes('-i');
        const removeEmpty = flags.includes('-e');
        const res = window.TextEngine.removeDuplicates(input.text, { caseSensitive, removeEmpty });
        return res.text;
      }
    },

    dedup: {
      desc: 'alias for uniq',
      usage: 'dedup [file/text...]',
      exec(args, stdin) {
        return commands.uniq.exec(args, stdin);
      }
    },

    compact: {
      desc: 'remove empty and whitespace-only lines',
      usage: 'compact [--whitespace] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'compact: text engine not loaded';
        const flags = args.filter(a => a.startsWith('-'));
        const textArgs = args.filter(a => !a.startsWith('-'));
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'compact: missing input text or file';

        const whitespaceOnly = !flags.includes('--keep-whitespace');
        const res = window.TextEngine.removeEmptyLines(input.text, { whitespaceOnly });
        return res.text;
      }
    },

    emptylines: {
      desc: 'alias for compact (remove empty lines)',
      usage: 'emptylines [file/text...]',
      exec(args, stdin) {
        return commands.compact.exec(args, stdin);
      }
    },

    filter: {
      desc: 'filter lines matching or not matching pattern',
      usage: 'filter [-v] [-i] [-E] <pattern> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'filter: text engine not loaded';
        const flags = args.filter(a => a.startsWith('-'));
        const nonFlags = args.filter(a => !a.startsWith('-'));

        if (nonFlags.length === 0) return 'filter: requires pattern argument';
        const pattern = nonFlags[0];
        const textArgs = nonFlags.slice(1);

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'filter: missing input text or file';

        const invert = flags.includes('-v') || flags.includes('--not');
        const caseSensitive = !flags.includes('-i');
        const isRegex = flags.includes('-E') || flags.includes('-r');

        const res = window.TextEngine.filterLines(input.text, pattern, { invert, caseSensitive, regex: isRegex });
        return res.text;
      }
    },

    sort: {
      desc: 'sort lines of text files or piped input',
      usage: 'sort [-n] [-r] [-l] [-R] [-i] [-k col] [-d delim] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'sort: text engine not loaded';
        const flags = args.filter(a => a.startsWith('-'));
        const textArgs = [];
        let column = 1;
        let delimiter = '';

        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-k' && args[i + 1]) {
            column = parseInt(args[i + 1], 10);
            i++;
          } else if (args[i] === '-d' && args[i + 1]) {
            delimiter = args[i + 1];
            i++;
          } else if (!args[i].startsWith('-')) {
            textArgs.push(args[i]);
          }
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'sort: missing input text or file';

        let mode = 'alpha';
        if (flags.includes('-n') || flags.includes('--numeric-sort')) mode = 'natural';
        else if (flags.includes('-l') || flags.includes('--length')) mode = 'length';
        else if (flags.includes('-R') || flags.includes('--random-sort')) mode = 'random';

        const reverse = flags.includes('-r') || flags.includes('--reverse');
        const caseSensitive = !flags.includes('-i') && !flags.includes('--ignore-case');

        return window.TextEngine.sortLines(input.text, { mode, reverse, caseSensitive, column, delimiter });
      }
    },

    seq: {
      desc: 'print a sequence of numbers',
      usage: 'seq [start] <end> [step] [-w|--pad] [-p prefix] [-s suffix] [-d delim]',
      exec(args) {
        const numbers = [];
        const options = {};
        const keys = { '-p': 'prefix', '-s': 'suffix', '-d': 'delimiter' };
        for (let i = 0; i < args.length; i++) {
          const arg = args[i];
          if (arg === '-w' || arg === '--pad') options.pad = true;
          else if (Object.hasOwn(keys, arg)) {
            const value = args[++i];
            if (value === undefined) throw new Error('Missing value for ' + arg);
            options[keys[arg]] = arg === '-d' ? value.replace(/\\n/g, '\n').replace(/\\t/g, '\t') : value;
          } else numbers.push(arg);
        }
        if (!numbers.length || numbers.length > 3) throw new Error(this.usage);
        if (numbers.length === 1) numbers.unshift(1);
        const [start, end, step] = numbers;
        return window.TextEngine.generateNumbers(start, end, { ...options, step });
      }
    },

    nl: {
      desc: 'number lines of files or piped input',
      usage: 'nl [-w width|--pad] [-p prefix] [-s suffix] [-r] [--start N] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'nl: text engine not loaded';
        const options = {};
        const textArgs = [];
        const keys = { '--start': 'start', '-p': 'prefix', '-s': 'suffix', '-w': 'width' };
        for (let i = 0; i < args.length; i++) {
          const arg = args[i];
          if (Object.hasOwn(keys, arg)) {
            if (args[++i] === undefined) throw new Error('Missing value for ' + arg);
            options[keys[arg]] = args[i];
          } else if (arg === '-r') options.position = 'right';
          else if (arg === '--pad') options.pad = true;
          else textArgs.push(arg);
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'nl: missing input text or file';

        return window.TextEngine.numberLines(input.text, options);
      }
    },

    binary: {
      desc: 'convert text to binary UTF-8 bytes or binary back to text',
      usage: 'binary [-e|-d] [--no-spaces] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'binary: text engine not loaded';
        const flags = args.filter(a => a.startsWith('-'));
        const textArgs = args.filter(a => !a.startsWith('-'));
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'binary: missing input text or file';

        let mode = 'encode';
        if (flags.includes('-d') || flags.includes('--decode')) mode = 'decode';

        const spaces = !flags.includes('--no-spaces');
        return window.TextEngine.binaryCode(input.text, mode, { spaces });
      }
    },

    bin: {
      desc: 'alias for binary',
      usage: 'bin [-e|-d] [file/text...]',
      exec(args, stdin) {
        return commands.binary.exec(args, stdin);
      }
    },

    disemvowel: {
      desc: 'remove vowels from text or reconstruct word roots',
      usage: 'disemvowel [-v vowels] [file/text...] or revowel <word>',
      exec(args, stdin) {
        if (!window.TextEngine) return 'disemvowel: text engine not loaded';
        let vowels = 'aeiouAEIOU';
        const textArgs = [];
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-v' && args[i + 1]) { vowels = args[i + 1]; i++; }
          else if (!args[i].startsWith('-')) { textArgs.push(args[i]); }
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'disemvowel: missing input text or file';
        return window.TextEngine.disemvowel(input.text, { vowels });
      }
    },

    revowel: {
      desc: 'lookup dictionary matches for a disemvoweled word',
      usage: 'revowel <word>',
      exec(args) {
        if (!window.TextEngine) return 'revowel: text engine not loaded';
        if (args.length === 0) return 'revowel: requires disemvoweled word (e.g. revowel prgrmmng)';
        const matches = window.TextEngine.revowel(args[0]);
        if (!matches.length) return `revowel: no dictionary matches for '${escapeHTML(args[0])}'`;
        return `<span class="c-accent">Matches for '${escapeHTML(args[0])}':</span> ${matches.map(m => `<span class="c-file">${escapeHTML(m)}</span>`).join(', ')}`;
      }
    },

    encrypt: {
      desc: 'encrypt text with AES-GCM',
      usage: 'encrypt -p <password> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'encrypt: text engine not loaded';
        let pass = '';
        const textArgs = [];
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-p' && args[i + 1]) { pass = args[i + 1]; i++; }
          else if (!args[i].startsWith('-')) { textArgs.push(args[i]); }
        }

        if (!pass) return 'encrypt: password required (-p <password>)';
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'encrypt: missing input text or file';

        return window.TextEngine.encrypt(input.text, pass);
      }
    },

    decrypt: {
      desc: 'decrypt AES-GCM or legacy TEA ciphertext (legacy passwords cannot be verified)',
      usage: 'decrypt -p <password> [file/ciphertext...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'decrypt: text engine not loaded';
        let pass = '';
        const textArgs = [];
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-p' && args[i + 1]) { pass = args[i + 1]; i++; }
          else if (!args[i].startsWith('-')) { textArgs.push(args[i]); }
        }

        if (!pass) return 'decrypt: password required (-p <password>)';
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'decrypt: missing ciphertext input or file';

        if (!input.text.trim().startsWith('v1:')) {
          printOutput('Legacy TEA: the password cannot be verified.');
        }
        return window.TextEngine.decrypt(input.text, pass);
      }
    },

    genpass: {
      desc: 'generate a cryptographically random password',
      usage: 'genpass [length]',
      exec(args) {
        if (!window.TextEngine) return 'genpass: text engine not loaded';
        const len = parseInt(args[0], 10) || 16;
        const pass = window.TextEngine.generatePassword(len);
        return `<span class="c-accent">Generated Password (${len} chars):</span> <span class="c-file ansi-bold">${escapeHTML(pass)}</span>`;
      }
    },

    rev: {
      desc: 'reverse lines characterwise, wordwise, or flip upside down',
      usage: 'rev [--words|--letters|--flip|--upsidedown] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'rev: text engine not loaded';
        const flags = args.filter(a => a.startsWith('-'));
        const textArgs = args.filter(a => !a.startsWith('-'));
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'rev: missing input text or file';

        let mode = 'reverse';
        if (flags.includes('--words') || flags.includes('-w')) mode = 'words';
        else if (flags.includes('--letters') || flags.includes('-l')) mode = 'letters';
        else if (flags.includes('--flip') || flags.includes('-f')) mode = 'flip';
        else if (flags.includes('--upsidedown') || flags.includes('-u')) mode = 'upsidedown';

        return window.TextEngine.reverseFlip(input.text, mode);
      }
    },

    flip: {
      desc: 'flip / mirror characters horizontally',
      usage: 'flip [file/text...]',
      exec(args, stdin) {
        return commands.rev.exec(['--flip', ...args], stdin);
      }
    },

    upsidedown: {
      desc: 'convert text into upside-down Unicode glyphs',
      usage: 'upsidedown [file/text...]',
      exec(args, stdin) {
        return commands.rev.exec(['--upsidedown', ...args], stdin);
      }
    },

    rot13: {
      desc: 'encode or decode text using ROT13 cipher',
      usage: 'rot13 [-n shift] [file/text...]',
      exec(args, stdin) {
        return commands.caesar.exec(args, stdin);
      }
    },

    caesar: {
      desc: 'encode or decode text with N-shift Caesar cipher',
      usage: 'caesar -n <shift> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'caesar: text engine not loaded';
        let shift = 13;
        const textArgs = [];
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-n' || args[i] === '-s') {
            if (args[++i] === undefined) throw new Error('Missing shift');
            shift = args[i];
          } else if (!args[i].startsWith('-')) {
            textArgs.push(args[i]);
          }
        }
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'caesar: missing input text or file';
        return window.TextEngine.rot13(input.text, shift);
      }
    },

    scramble: {
      desc: 'scramble internal letters of each word',
      usage: 'scramble [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'scramble: text engine not loaded';
        const input = extractTextInput(args, stdin);
        if (!input.text && input.isEmpty) return 'scramble: missing input text or file';
        return window.TextEngine.scrambleWords(input.text);
      }
    },

    descramble: {
      desc: 'descramble anagrammed words using lexicon dictionary',
      usage: 'descramble [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'descramble: text engine not loaded';
        const input = extractTextInput(args, stdin);
        if (!input.text && input.isEmpty) return 'descramble: missing input text or file';
        return window.TextEngine.descrambleWords(input.text);
      }
    },

    comb: {
      desc: 'generate combinations of objects of size K',
      usage: 'comb -k <size> [--repeat] [-d delim] [-j join] [items...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'comb: text engine not loaded';
        let k = 2;
        let repeat = false;
        let delim = '';
        let joinSets = '\n';
        const items = [];

        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-k' && args[i + 1]) { k = args[i + 1]; i++; }
          else if (args[i] === '--repeat' || args[i] === '-r') { repeat = true; }
          else if (args[i] === '-d' && args[i + 1] !== undefined) { delim = args[i + 1]; i++; }
          else if (args[i] === '-j' && args[i + 1] !== undefined) { joinSets = args[i + 1].replace(/\\n/g, '\n'); i++; }
          else if (!args[i].startsWith('-')) { items.push(args[i]); }
        }

        let inputItems = items;
        if (stdin !== undefined && stdin !== null && stdin !== '') {
          inputItems = String(stdin).replace(/\r/g, '').split('\n').filter(Boolean);
        } else if (items.length === 1) {
          const resolved = resolvePath(pathStack, items[0]);
          if (resolved && resolved.node.type === 'file') {
            inputItems = resolved.node.content.replace(/\r/g, '').split('\n').filter(Boolean);
          }
        }

        if (!inputItems.length) return 'comb: missing items (e.g. comb -k 2 a b c d)';
        return window.TextEngine.combinations(inputItems, k, { repeat, delimiter: delim, joinSets });
      }
    },

    perm: {
      desc: 'generate all permutations of input objects',
      usage: 'perm [-d delim] [-j join] [-p prefix] [-s suffix] [items...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'perm: text engine not loaded';
        let delim = '';
        let joinSets = '\n';
        let pfx = '', sfx = '';
        const items = [];

        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-d' && args[i + 1] !== undefined) { delim = args[i + 1]; i++; }
          else if (args[i] === '-j' && args[i + 1] !== undefined) { joinSets = args[i + 1].replace(/\\n/g, '\n'); i++; }
          else if (args[i] === '-p' && args[i + 1]) { pfx = args[i + 1]; i++; }
          else if (args[i] === '-s' && args[i + 1]) { sfx = args[i + 1]; i++; }
          else if (!args[i].startsWith('-')) { items.push(args[i]); }
        }

        let inputItems = items;
        if (stdin !== undefined && stdin !== null && stdin !== '') {
          inputItems = String(stdin).replace(/\r/g, '').split('\n').filter(Boolean);
        } else if (items.length === 1) {
          const resolved = resolvePath(pathStack, items[0]);
          if (resolved && resolved.node.type === 'file') {
            inputItems = resolved.node.content.replace(/\r/g, '').split('\n').filter(Boolean);
          }
        }

        if (!inputItems.length) return 'perm: missing items (e.g. perm a b c)';
        return window.TextEngine.permutations(inputItems, { delimiter: delim, joinSets, prefix: pfx, suffix: sfx });
      }
    },

    rng: {
      desc: 'generate random numbers in a specified range',
      usage: 'rng [-n count] [-min low] [-max high] [--pad] [-d delim]',
      exec(args) {
        if (!window.TextEngine) return 'rng: text engine not loaded';
        let count = 10, min = 1, max = 1000, pad = false, delim = '\n';
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-n') { count = args[++i] ?? ''; }
          else if (args[i] === '-min') { min = args[++i] ?? ''; }
          else if (args[i] === '-max') { max = args[++i] ?? ''; }
          else if (args[i] === '--pad' || args[i] === '-w') { pad = true; }
          else if (args[i] === '-d' && args[i + 1] !== undefined) { delim = args[i + 1].replace(/\\n/g, '\n').replace(/\\t/g, '\t'); i++; }
        }
        return window.TextEngine.randomNumbers(count, min, max, { pad, delimiter: delim });
      }
    },

    randstr: {
      desc: 'generate random strings from character sets',
      usage: 'randstr [-n count] [-l length] [-c charset] [-d delim]',
      exec(args) {
        if (!window.TextEngine) return 'randstr: text engine not loaded';
        let count = 10, len = 14, charset = '', delim = '\n';
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-n' && args[i + 1]) { count = parseInt(args[i + 1], 10); i++; }
          else if (args[i] === '-l' && args[i + 1]) { len = parseInt(args[i + 1], 10); i++; }
          else if (args[i] === '-c' && args[i + 1]) { charset = args[i + 1]; i++; }
          else if (args[i] === '-d' && args[i + 1] !== undefined) { delim = args[i + 1].replace(/\\n/g, '\n'); i++; }
        }
        return window.TextEngine.randomStrings(count, len, charset, { setDelim: delim });
      }
    },

    shuffle: {
      desc: 'randomize order of characters, words or lines',
      usage: 'shuffle [-d delim] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'shuffle: text engine not loaded';
        let delim = '';
        const textArgs = [];
        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-d' && args[i + 1] !== undefined) {
            delim = args[i + 1].replace(/\\n/g, '\n').replace(/\\t/g, '\t');
            i++;
          } else if (!args[i].startsWith('-')) {
            textArgs.push(args[i]);
          }
        }
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'shuffle: missing input text or file';
        return window.TextEngine.randomizeString(input.text, delim);
      }
    },

    cut: {
      desc: 'extract delimited column from lines',
      usage: 'cut -d <delim> -f <col_number> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'cut: text engine not loaded';
        let delim = ',';
        let col = 1;
        const textArgs = [];

        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-d' && args[i + 1] !== undefined) {
            delim = args[i + 1];
            i++;
          } else if (args[i] === '-f' && args[i + 1]) {
            col = parseInt(args[i + 1], 10);
            i++;
          } else if (!args[i].startsWith('-')) {
            textArgs.push(args[i]);
          }
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'cut: missing input text or file';
        return window.TextEngine.extractColumn(input.text, delim, col);
      }
    },

    unicode: {
      desc: 'convert text to HTML entities, hex, UTF-16, or C/C++ escapes',
      usage: 'unicode [-f html_dec|html_hex|utf16_hex|utf16_dec|c_source|codepoint] [-s skip] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'unicode: text engine not loaded';
        let format = 'html_dec';
        let skip = '';
        const textArgs = [];

        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-f' && args[i + 1]) { format = args[i + 1]; i++; }
          else if (args[i] === '-s' && args[i + 1]) { skip = args[i + 1]; i++; }
          else if (!args[i].startsWith('-')) { textArgs.push(args[i]); }
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'unicode: missing input text or file';
        return window.TextEngine.unicodeConvert(input.text, format, { skipChars: skip });
      }
    },

    unicodemap: {
      desc: 'Unicode character map and inspector with Unifont glyph grid',
      usage: 'unicodemap [--ui] [codepoint/character/search-query...]',
      exec(args, stdin) {
        if (!window.TextEngine || !window.TextEngine.unicodemap) {
          return 'unicodemap: text engine not loaded';
        }
        if (args.length === 0 || args.includes('--ui') || args.includes('-u')) {
          textManipWorkbench.open('unicodemap', stdin || '');
          return '<span class="c-accent">opened Unicode character map (unimap) in workbench.</span>';
        }

        const query = args.filter(a => !a.startsWith('-')).join(' ');
        if (!query) {
          textManipWorkbench.open('unicodemap', stdin || '');
          return '<span class="c-accent">opened Unicode character map (unimap) in workbench.</span>';
        }

        let info = null;
        const hexMatch = query.match(/^(?:u\+|0x)?([0-9a-f]{1,6})$/i);
        if (hexMatch) {
          const cp = parseInt(hexMatch[1], 16);
          if (cp >= 0 && cp <= 0x10FFFF) info = window.TextEngine.unicodemap.getUnicodeCharInfo(cp);
        }

        if (!info && query.length >= 1) {
          const cp = query.codePointAt(0);
          if (query.length <= 2 || query.startsWith('\\u')) {
            info = window.TextEngine.unicodemap.getUnicodeCharInfo(cp);
          }
        }

        if (info) {
          let out = '<div class="c-accent ansi-bold" style="margin-bottom:4px;">┌─ Unicode Character Inspector ─────────────────────────────────────┐</div>';
          out += `<div>│ <span class="c-dim">Character :</span> <span style="font-size:1.2rem; font-weight:bold; color:#fff;">${escapeHTML(info.char || ' ')}</span> <span class="c-dim">(${info.formattedHex})</span></div>`;
          out += `<div>│ <span class="c-dim">Name      :</span> <span class="c-file">${escapeHTML(info.name)}</span></div>`;
          if (info.oldName) {
            out += `<div>│ <span class="c-dim">Alias     :</span> <span class="c-dim">${escapeHTML(info.oldName)}</span></div>`;
          }
          out += `<div>│ <span class="c-dim">Decimal   :</span> ${info.dec}</div>`;
          out += `<div>│ <span class="c-dim">Block     :</span> ${escapeHTML(info.block.name)} (Plane ${info.plane.id})</div>`;
          out += `<div>│ <span class="c-dim">Version   :</span> Unicode ${escapeHTML(info.age)}${info.isNewIn18 ? ' <span class="c-accent ansi-bold">[New in 18.0]</span>' : ''}</div>`;
          out += `<div>│ <span class="c-dim">Category  :</span> ${escapeHTML(info.category.code)} - ${escapeHTML(info.category.name)}</div>`;
          out += `<div>│ <span class="c-dim">Bidi Class:</span> ${escapeHTML(info.bidiClass.code)} (${escapeHTML(info.bidiClass.name)})</div>`;
          out += `<div>│ <span class="c-dim">EA Width  :</span> ${escapeHTML(info.eastAsianWidth.code)} (${escapeHTML(info.eastAsianWidth.name)})</div>`;
          out += `<div>│ <span class="c-dim">Line Break:</span> ${escapeHTML(info.lineBreak.code)} (${escapeHTML(info.lineBreak.name)})</div>`;
          if (info.combiningClass && info.combiningClass.value !== '0') {
            out += `<div>│ <span class="c-dim">Combining :</span> ${escapeHTML(info.combiningClass.value)} (${escapeHTML(info.combiningClass.name)})</div>`;
          }
          if (info.decomposition) {
            out += `<div>│ <span class="c-dim">Decomp    :</span> <span class="c-file">${escapeHTML(info.decomposition)}</span></div>`;
          }
          if (info.numericValue) {
            out += `<div>│ <span class="c-dim">Numeric   :</span> <span class="c-accent">${escapeHTML(info.numericValue)}</span></div>`;
          }
          if (info.caseMappings && info.caseMappings.formatted) {
            out += `<div>│ <span class="c-dim">Mappings  :</span> ${escapeHTML(info.caseMappings.formatted)}</div>`;
          }
          out += `<div>│ <span class="c-dim">Script    :</span> ${escapeHTML(info.script)}</div>`;
          out += `<div>│ <span class="c-dim">Mirrored  :</span> ${info.bidiMirrored ? 'Yes' : 'No'}</div>`;
          out += `<div>│ <span class="c-dim">UTF-8     :</span> <span style="font-family:monospace;">${info.utf8Hex || '-'}</span></div>`;
          out += `<div>│ <span class="c-dim">UTF-16    :</span> <span style="font-family:monospace;">${info.utf16Hex || '-'}</span></div>`;
          out += `<div>│ <span class="c-dim">HTML      :</span> ${info.htmlNamed ? escapeHTML(info.htmlNamed) + ' / ' : ''}${escapeHTML(info.htmlHex)} / ${escapeHTML(info.htmlDec)}</div>`;
          out += `<div>│ <span class="c-dim">Escape    :</span> <span style="font-family:monospace;">${escapeHTML(info.escapeJs)}</span></div>`;
          out += '<div class="c-accent ansi-bold" style="margin-top:4px;">└───────────────────────────────────────────────────────────────────┘</div>';
          return out;
        }

        // Han definition/pinyin matches need the Unihan dataset, which is loaded on demand.
        const um = window.TextEngine.unicodemap;
        const hanPending = !um.unihanBmpCache && typeof um.ensureUnihan === 'function';
        if (hanPending) um.ensureUnihan(0x4E00).catch(() => { });
        const hanNote = hanPending
          ? `<div class="c-dim" style="margin-top:6px;">loading the CJK (Unihan) dictionary in the background. re-run to include Han character matches by meaning or reading.</div>`
          : '';

        const results = um.searchUnicode(query, 15);
        if (results.length === 0) {
          return `unicodemap: no matches found for '${escapeHTML(query)}'` + hanNote;
        }

        let out = `<div class="c-accent ansi-bold">Unicode Map Search Results for '${escapeHTML(query)}':</div>`;
        out += '<div class="c-dim" style="margin-bottom:6px;">CodePoint  Char  Category  Name</div>';
        results.forEach(r => {
          const cpCol = r.formattedHex.padEnd(10);
          const chCol = (r.char || ' ').padEnd(4);
          const catCol = r.category.code.padEnd(8);
          out += `<div><span class="c-accent">${escapeHTML(cpCol)}</span> <span style="font-weight:bold;">${escapeHTML(chCol)}</span> <span class="c-dim">${escapeHTML(catCol)}</span> ${escapeHTML(r.name)}</div>`;
        });
        out += `<div class="c-dim" style="margin-top:6px;">Type 'unicodemap &lt;codepoint&gt;' for full properties or 'unicodemap --ui' for visual grid.</div>`;
        return out + hanNote;
      }
    },

    unimap: {
      desc: 'alias for unicodemap',
      usage: 'unimap [--ui] [codepoint/character/search-query...]',
      exec(args, stdin) {
        return commands.unicodemap.exec(args, stdin);
      }
    },
    urlencode: {
      desc: 'encode text to percent-encoded URI component (%xx format) supporting 40+ charsets (UTF-8, Windows-1252, ISO-8859, Shift_JIS, etc.)',
      usage: 'urlencode [-e <encoding>] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'urlencode: text engine not loaded';
        let encoding = 'UTF-8';
        const textArgs = [];
        for (let i = 0; i < args.length; i++) {
          if ((args[i] === '-e' || args[i] === '--encoding') && args[i + 1]) { encoding = args[i + 1]; i++; }
          else if (!args[i].startsWith('-')) { textArgs.push(args[i]); }
        }
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'urlencode: missing input text or file';
        try {
          return window.TextEngine.urlEncode(input.text, { encoding });
        } catch (err) {
          return `urlencode: error: ${escapeHTML(err.message)}`;
        }
      }
    },

    urldecode: {
      desc: 'decode percent-encoded URI string (%xx format) with charset support (UTF-8, Windows-1252, Shift_JIS, etc.)',
      usage: 'urldecode [-e <encoding>] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'urldecode: text engine not loaded';
        let encoding = 'UTF-8';
        const textArgs = [];
        for (let i = 0; i < args.length; i++) {
          if ((args[i] === '-e' || args[i] === '--encoding') && args[i + 1]) { encoding = args[i + 1]; i++; }
          else if (!args[i].startsWith('-')) { textArgs.push(args[i]); }
        }
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'urldecode: missing input text or file';
        try {
          return window.TextEngine.urlDecode(input.text, { encoding });
        } catch (err) {
          return `urldecode: error: ${escapeHTML(err.message)}`;
        }
      }
    },

    url: {
      desc: 'URL percent-encode or decode text',
      usage: 'url <encode|decode> [-e encoding] [file/text...]',
      exec(args, stdin) {
        if (args[0] === 'decode' || args[0] === '-d') return commands.urldecode.exec(args.slice(1), stdin);
        if (args[0] === 'encode' || args[0] === '-e') return commands.urlencode.exec(args.slice(1), stdin);
        return commands.urlencode.exec(args, stdin);
      }
    },

    base64: {
      desc: 'encode or decode standard Base64 formatted string with charset support (UTF-8, Windows-1252, ISO-8859, Shift_JIS, etc.)',
      usage: 'base64 [-d|--decode] [-e <encoding>] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'base64: text engine not loaded';
        const isDecode = args.includes('-d') || args.includes('--decode');
        let encoding = 'UTF-8';
        const textArgs = [];
        for (let i = 0; i < args.length; i++) {
          if ((args[i] === '-e' || args[i] === '--encoding') && args[i + 1]) { encoding = args[i + 1]; i++; }
          else if (args[i] !== '-d' && args[i] !== '--decode') { textArgs.push(args[i]); }
        }
        const input = extractTextInput(textArgs, stdin, { literal: true });
        if (!input.text && input.isEmpty) return 'base64: missing input text or file';
        return isDecode ? window.TextEngine.base64Decode(input.text, { encoding })
          : window.TextEngine.base64Encode(input.text, { encoding });
      }
    },

    b64: {
      desc: 'alias for base64',
      usage: 'b64 [-d] [file/text...]',
      exec(args, stdin) {
        return commands.base64.exec(args, stdin);
      }
    },

    'detect-encoding': {
      desc: 'detect character encoding of text or file (UTF-8, Windows-1252, Shift_JIS, EUC-JP, ISO-2022-JP, UTF-16, ASCII, etc.)',
      usage: 'detect-encoding [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'detect-encoding: text engine not loaded';
        const input = extractTextInput(args, stdin);
        if (!input.text && input.isEmpty) return 'detect-encoding: missing input text or file';
        try {
          const enc = window.TextEngine.detectEncoding(input.text);
          return `<span class="c-accent">Detected Encoding:</span> <span class="c-file ansi-bold">${escapeHTML(enc)}</span>`;
        } catch (err) {
          return `detect-encoding: error: ${escapeHTML(err.message)}`;
        }
      }
    },

    iconv: {
      desc: 'convert character encoding across 40+ encodings (Windows-1252, ISO-8859, CP437, Mac, KOI8, Shift_JIS, UTF-8, etc.)',
      usage: 'iconv -t <to_encoding> [-f <from_encoding>] [--hex|--url|--base64] [-l|--list] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'iconv: text engine not loaded';
        if (args.includes('-l') || args.includes('--list')) {
          const catalog = window.TextEngine.getSupportedEncodings();
          let out = '<span class="c-accent ansi-bold">Supported Encodings (40+ code pages & standards):</span>\n\n';
          for (const cat of catalog) {
            out += `<span class="c-user ansi-bold">${escapeHTML(cat.category)}:</span>\n`;
            for (const enc of cat.encodings) {
              const aliases = enc.aliases && enc.aliases.length ? ` <span class="c-dim">(${enc.aliases.join(', ')})</span>` : '';
              out += `  <span class="c-file ansi-bold">${escapeHTML(enc.id.padEnd(20))}</span> ${escapeHTML(enc.name)}${aliases}\n`;
            }
            out += '\n';
          }
          return out.trimEnd();
        }

        let to = 'UTF-8';
        let from = 'AUTO';
        let format = 'string';
        const textArgs = [];

        for (let i = 0; i < args.length; i++) {
          if ((args[i] === '-t' || args[i] === '--to-code') && args[i + 1]) { to = args[i + 1]; i++; }
          else if ((args[i] === '-f' || args[i] === '--from-code') && args[i + 1]) { from = args[i + 1]; i++; }
          else if (args[i] === '--hex') { format = 'hex'; }
          else if (args[i] === '--url') { format = 'url'; }
          else if (args[i] === '--base64') { format = 'base64'; }
          else if (!args[i].startsWith('-')) { textArgs.push(args[i]); }
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'iconv: missing input text or file (use -l or --list to view supported encodings)';
        return window.TextEngine.convertEncoding(input.text, to, from, { format });
      }
    },

    zenkaku: {
      desc: 'convert half-width (hankaku) alphanumeric and symbols to full-width (zenkaku)',
      usage: 'zenkaku [--space] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'zenkaku: text engine not loaded';
        const isSpace = args.includes('--space');
        const textArgs = args.filter(a => !a.startsWith('-'));
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'zenkaku: missing input text or file';
        return window.TextEngine.zenkakuHankaku(input.text, isSpace ? 'space_zenkaku' : 'zenkaku');
      }
    },

    hankaku: {
      desc: 'convert full-width (zenkaku) alphanumeric and symbols to half-width (hankaku)',
      usage: 'hankaku [--space] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'hankaku: text engine not loaded';
        const isSpace = args.includes('--space');
        const textArgs = args.filter(a => !a.startsWith('-'));
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'hankaku: missing input text or file';
        return window.TextEngine.zenkakuHankaku(input.text, isSpace ? 'space_hankaku' : 'hankaku');
      }
    },

    kana: {
      desc: 'convert Japanese kana (hiragana, katakana, hankana, zenkana)',
      usage: 'kana <hiragana|katakana|hankana|zenkana> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'kana: text engine not loaded';
        if (args.length === 0 && (stdin === undefined || stdin === null)) {
          return 'kana: mode required (e.g. kana hiragana, kana katakana, kana hankana, kana zenkana)';
        }
        let mode = 'hiragana';
        let textArgs = args;
        const valid = ['hiragana', 'katakana', 'hankana', 'zenkana'];
        if (args.length > 0 && valid.includes(args[0].toLowerCase())) {
          mode = args[0].toLowerCase();
          textArgs = args.slice(1);
        }
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'kana: missing input text or file';
        return window.TextEngine.zenkakuHankaku(input.text, mode);
      }
    },
    punycode: {
      desc: 'encode or decode strings and domain names to/from Punycode (RFC 3492/5891)',
      usage: 'punycode [encode|decode|-e|-d|-a|-u|--ucs2] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'punycode: text engine not loaded';
        const action = ['encode', 'decode'].includes(args[0]) ? args[0] : null;
        if (action) args = args.slice(1);
        const flags = args.filter(a => a.startsWith('-'));
        const textArgs = args.filter(a => !a.startsWith('-'));
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'punycode: missing input text or file';

        if (flags.includes('--ucs2')) {
          if (flags.includes('-d') || flags.includes('--decode')) {
            const tokens = input.text.trim().split(/\s+/).map(tok => {
              tok = tok.replace(/^U\+/i, '').replace(/^0x/i, '');
              return parseInt(tok, 16);
            }).filter(n => !isNaN(n));
            return window.TextEngine.ucs2Encode(tokens);
          } else {
            const pts = window.TextEngine.ucs2Decode(input.text);
            return pts.map(p => 'U+' + p.toString(16).toUpperCase()).join(' ');
          }
        }

        if (action === 'decode' || flags.includes('-d') || flags.includes('--decode')) {
          return window.TextEngine.punycodeDecode(input.text, { mode: 'raw' });
        }
        if (action === 'encode' || flags.includes('-e') || flags.includes('--encode')) {
          return window.TextEngine.punycodeEncode(input.text, { mode: 'raw' });
        }
        if (flags.includes('-u') || flags.includes('--unicode')) {
          return window.TextEngine.punycodeDecode(input.text, { mode: 'domain' });
        }

        if (flags.includes('-a') || flags.includes('--ascii') || flags.includes('--domain') || flags.includes('--idn')) {
          return window.TextEngine.punycodeEncode(input.text, { mode: 'domain' });
        }

        return window.TextEngine.punycodeEncode(input.text);
      }
    },

    idn: {
      desc: 'convert Internationalized Domain Names (IDN) or emails to/from ASCII Punycode',
      usage: 'idn <encode|decode> <domain/email...>',
      exec(args, stdin) {
        if (!window.TextEngine) return 'idn: text engine not loaded';
        if (args.length === 0 && (stdin === undefined || stdin === null)) {
          return 'idn: usage: idn <encode|decode> <domain/email...>';
        }
        let mode = 'encode';
        let textArgs = args;
        if (args[0] === 'decode' || args[0] === '-d') {
          mode = 'decode';
          textArgs = args.slice(1);
        } else if (args[0] === 'encode' || args[0] === '-e') {
          mode = 'encode';
          textArgs = args.slice(1);
        }
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'idn: missing domain or email argument';

        if (mode === 'decode') {
          return window.TextEngine.punycodeDecode(input.text, { mode: 'domain' });
        }
        return window.TextEngine.punycodeEncode(input.text, { mode: 'domain' });
      }
    },

    diff: {
      desc: 'compare two files, code snippets, or strings line-by-line or word-by-word',
      usage: 'diff [-w|--ignore-all-space] [-i|--ignore-case] [-W|--word] [-c|--char] <file1/text1> <file2/text2> | cat file2.txt | diff file1.txt',
      exec(args, stdin) {
        if (!window.TextEngine) return 'diff: text engine not loaded';

        if (args.includes('--ui') || args.includes('-u') || args.includes('--gui')) {
          textManipWorkbench.open('diff', stdin || '');
          return '<span class="c-accent">opened diff checker in text manipulation workbench.</span>';
        }

        const flags = args.filter(a => a.startsWith('-'));
        const nonFlags = args.filter(a => !a.startsWith('-'));

        if (nonFlags.length === 0 && (stdin === undefined || stdin === null || stdin === '')) {
          return `<div class="tool-result-box">
<div class="tool-result-header">Text Difference Checker (diff)</div>
<div><span class="c-accent ansi-bold">usage:</span></div>
<div>  diff &lt;file1/text1&gt; &lt;file2/text2&gt;</div>
<div>  cat file2.txt | diff file1.txt</div>
<div>  diff --word &lt;file1&gt; &lt;file2&gt;</div>
<div>  diff --ui</div>
<div class="c-dim" style="margin-top:6px;">options: -w (ignore whitespace), -i (ignore case), -W/--word (word diff), -c/--char (char diff)</div>
</div>`;
        }

        const ignoreWhitespace = flags.includes('-w') || flags.includes('--ignore-all-space') || flags.includes('--ignore-space-change');
        const ignoreCase = flags.includes('-i') || flags.includes('--ignore-case');
        let mode = 'line';
        if (flags.includes('-W') || flags.includes('--word') || flags.includes('-w-diff')) mode = 'word';
        else if (flags.includes('-c') || flags.includes('--char')) mode = 'char';

        let text1Str = '';
        let text2Str = '';

        if (stdin !== undefined && stdin !== null && stdin !== '') {
          text2Str = String(stdin);
          if (nonFlags.length > 0) {
            const resolved = resolvePath(pathStack, nonFlags[0]);
            if (resolved && resolved.node.type === 'file') {
              text1Str = resolved.node.content;
            } else {
              text1Str = nonFlags[0];
            }
          }
        } else if (nonFlags.length >= 2) {
          const res1 = resolvePath(pathStack, nonFlags[0]);
          text1Str = (res1 && res1.node.type === 'file') ? res1.node.content : nonFlags[0];

          const res2 = resolvePath(pathStack, nonFlags[1]);
          text2Str = (res2 && res2.node.type === 'file') ? res2.node.content : nonFlags[1];
        } else if (nonFlags.length === 1) {
          const res1 = resolvePath(pathStack, nonFlags[0]);
          text1Str = (res1 && res1.node.type === 'file') ? res1.node.content : nonFlags[0];
        }

        const diffRes = window.TextEngine.diffText(text1Str, text2Str, { mode, ignoreWhitespace, ignoreCase });
        let out = '<div class="tool-result-box">';
        out += '<div class="tool-result-header">Text Difference Checker (diff)</div>';
        out += diffRes.htmlReport;
        out += '</div>';
        return out;
      }
    },

    wdiff: {
      desc: 'word-by-word diff checker (alias for diff --word)',
      usage: 'wdiff <file1/text1> <file2/text2>',
      exec(args, stdin) {
        return commands.diff.exec(['--word', ...args], stdin);
      }
    },

    mapdiff: {
      desc: 'compare two JSON objects or key-value maps to find missing, extra, and mismatched values',
      usage: 'mapdiff <file1/json1> <file2/json2> | cat file2.json | mapdiff file1.json | mapdiff --ui',
      exec(args, stdin) {
        if (!window.TextEngine) return 'mapdiff: text engine not loaded';
        if (args.length === 0 && (stdin === undefined || stdin === null || stdin === '')) {
          return `<div class="tool-result-box">
<div class="tool-result-header">JSON Map Difference Checker</div>
<div><span class="c-accent ansi-bold">usage:</span></div>
<div>  mapdiff &lt;file1/json1&gt; &lt;file2/json2&gt;</div>
<div>  cat file2.json | mapdiff file1.json</div>
<div>  mapdiff --ui</div>
<div class="c-dim" style="margin-top:6px;">example: mapdiff '{"a": 1, "b": 2}' '{"b": 3, "c": 4}'</div>
</div>`;
        }

        if (args.includes('--ui') || args.includes('-u') || args.includes('--gui')) {
          textManipWorkbench.open('mapdiff', stdin || '');
          return '<span class="c-accent">opened mapdiff in text manipulation workbench.</span>';
        }

        let map1Str = '';
        let map2Str = '';

        if (stdin !== undefined && stdin !== null && stdin !== '') {
          map2Str = String(stdin);
          if (args.length > 0) {
            const resolved = resolvePath(pathStack, args[0]);
            if (resolved && resolved.node.type === 'file') {
              map1Str = resolved.node.content;
            } else {
              map1Str = args[0];
            }
          }
        } else if (args.length >= 2) {
          const res1 = resolvePath(pathStack, args[0]);
          map1Str = (res1 && res1.node.type === 'file') ? res1.node.content : args[0];

          const res2 = resolvePath(pathStack, args[1]);
          map2Str = (res2 && res2.node.type === 'file') ? res2.node.content : args[1];
        } else if (args.length === 1) {
          const res1 = resolvePath(pathStack, args[0]);
          map1Str = (res1 && res1.node.type === 'file') ? res1.node.content : args[0];
        }

        const diff = window.TextEngine.diffMaps(map1Str, map2Str);
        if (diff.isError) {
          return `<span class="c-err">${escapeHTML(diff.error)}</span>`;
        }

        let out = '<div class="tool-result-box">';
        out += '<div class="tool-result-header">JSON Map Difference Checker</div>';
        out += diff.htmlReport;
        out += '</div>';
        return out;
      }
    },


    bijoy: {
      desc: 'convert Bengali text between Bijoy (ANSI) and Unicode (mjcdi engine)',
      usage: 'bijoy [-a|--ansi | -u|--unicode | --auto] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'bijoy: text engine not loaded';
        let mode = 'auto';
        const textArgs = [];
        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if (a === '-u' || a === '--unicode' || a === 'ansi2uni') mode = 'ansi2uni';
          else if (a === '-a' || a === '--ansi' || a === 'uni2ansi') mode = 'uni2ansi';
          else if (a === '--auto') mode = 'auto';
          else if (!a.startsWith('-')) textArgs.push(a);
        }
        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) return 'bijoy: missing input text or file';
        return window.TextEngine.convertBijoy(input.text, mode);
      }
    },

    ansi2uni: {
      desc: 'convert Bijoy (ANSI) encoded Bengali text to standard Unicode (mjcdi)',
      usage: 'ansi2uni [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'ansi2uni: text engine not loaded';
        const input = extractTextInput(args, stdin);
        if (!input.text && input.isEmpty) return 'ansi2uni: missing input text or file';
        return window.TextEngine.bijoyToUnicode(input.text);
      }
    },

    uni2ansi: {
      desc: 'convert standard Unicode Bengali text to Bijoy (ANSI) encoding (mjcdi)',
      usage: 'uni2ansi [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'uni2ansi: text engine not loaded';
        const input = extractTextInput(args, stdin);
        if (!input.text && input.isEmpty) return 'uni2ansi: missing input text or file';
        return window.TextEngine.unicodeToBijoy(input.text);
      }
    },

    mjcdi: {
      desc: 'Bijoy ANSI ⇄ Unicode PDF/Text Converter CLI Suite',
      usage: 'mjcdi <ansi2uni|uni2ansi> [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'mjcdi: text engine not loaded';
        if (args.length === 0 && (stdin === undefined || stdin === null || stdin === '')) {
          return `<div class="tool-result-box">
<div class="tool-result-header">MJcdi - Bijoy ANSI ⇄ Unicode Converter [β]</div>
<div><span class="c-accent ansi-bold">commands:</span></div>
<div>  mjcdi ansi2uni &lt;input_file/text&gt;  - Convert Bijoy ANSI text to Unicode</div>
<div>  mjcdi uni2ansi &lt;input_file/text&gt;  - Convert Unicode Bengali to Bijoy ANSI</div>
<div class="c-dim" style="margin-top:6px;">example: echo "Avwg evsjvq Mvb MvB" | mjcdi ansi2uni</div>
</div>`;
        }
        const subCmd = (args[0] || '').toLowerCase();
        if (subCmd === 'ansi2uni' || subCmd === 'a2u') {
          return commands.ansi2uni.exec(args.slice(1), stdin);
        }
        if (subCmd === 'uni2ansi' || subCmd === 'u2a') {
          return commands.uni2ansi.exec(args.slice(1), stdin);
        }
        return commands.bijoy.exec(args, stdin);
      }
    },

    longs: {
      desc: 'insert historical long S (ſ) into English, French, German, Spanish, and Italian text',
      usage: 'longs [-l en|fr|de|es|it] [-x|--keep-unknown] [--ui] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'longs: text engine not loaded';
        if (args.includes('--ui') || args.includes('--gui') || args.includes('-u')) {
          const nonUiArgs = args.filter(a => a !== '--ui' && a !== '--gui' && a !== '-u');
          const input = extractTextInput(nonUiArgs, stdin);
          textManipWorkbench.open('longs', input.text || '');
          return '<span class="c-accent">opened long s (ſ) converter in text manipulation workbench.</span>';
        }

        let lang = 'en';
        let keepUnknown = false;
        const textArgs = [];

        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if ((a === '-l' || a === '--lang' || a === '--language') && args[i + 1]) {
            lang = args[i + 1].toLowerCase();
            i++;
          } else if (a.startsWith('-l')) {
            lang = a.substring(2).toLowerCase();
          } else if (a === '-x' || a === '--keep-unknown') {
            keepUnknown = true;
          } else if (a === '-h' || a === '--help') {
            return `<div class="tool-result-box">
<div class="tool-result-header">Long S (ſ) Converter</div>
<div class="c-dim" style="margin-bottom:6px;">Inserts the historical long s (ſ) into text based on language-specific orthography rules.</div>
<div><span class="c-user ansi-bold">Usage:</span> longs [-l en|fr|de|es|it] [-x] [file/text...]</div>
<div><span class="c-user ansi-bold">Options:</span></div>
<div>  <span class="c-accent">-l, --lang &lt;lang&gt;</span> : Language code (en, fr, de, es, it - default: en)</div>
<div>  <span class="c-accent">-x, --keep-unknown</span>  : Mark ambiguous German S with 'X'</div>
<div>  <span class="c-accent">-u, --ui</span>            : Open interactive Visual Workbench</div>
<div class="c-user ansi-bold" style="margin-top:6px;">Examples:</div>
<div>  echo "Congress shall make no law..." | longs</div>
<div>  longs -l de "Das ist ein Schloss und eine Ausstellung"</div>
<div>  longs -l fr "Les enfants sans souci"</div>
</div>`;
          } else if (!a.startsWith('-')) {
            textArgs.push(a);
          }
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) {
          return `<div class="tool-result-box">
<div class="tool-result-header">Long S (ſ) Converter</div>
<div class="c-dim" style="margin-bottom:6px;">Inserts the historical long s (ſ) into text based on classical orthography.</div>
<div><span class="c-user ansi-bold">Usage:</span> longs [-l en|fr|de|es|it] [-x] [file/text...]</div>
<div class="c-dim" style="margin-top:6px;">example: echo "Congress shall make no law..." | longs</div>
<div class="c-dim">type <span class="c-accent">longs --help</span> for options or <span class="c-accent">longs --ui</span> to launch visual workbench.</div>
</div>`;
        }

        return window.TextEngine.convertLongS(input.text, lang, keepUnknown);
      }
    },

    qrcode: {
      desc: 'generate customizable 2D matrix (QR Code, Data Matrix, Aztec Code, MaxiCode, DotCode, Han Xin Code)',
      usage: 'qrcode [-t qr|datamatrix|aztec|maxicode|dotcode|hanxin] [-e low|med|quart|high|L1|L2|L3|L4] [-v version] [-s scale] [-b border] [-f ascii|full-ascii|svg|dataurl|raw] [flags] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'qrcode: text engine not loaded';

        if (args.includes('--ui') || args.includes('--gui') || args.includes('-u')) {
          const nonUiArgs = args.filter(a => a !== '--ui' && a !== '--gui' && a !== '-u');
          const input = extractTextInput(nonUiArgs, stdin);
          textManipWorkbench.open('qrcode', input.text || '');
          return '<span class="c-accent">opened 2D barcode generator in text manipulation workbench.</span>';
        }

        let type = 'qr';
        const textArgs = [];
        let ecc = 'medium';
        let scale = 8;
        let border = undefined;
        let mask = -1;
        let format = 'interactive';
        let boostEcc = true;
        let invert = false;
        let darkColor = '#000000';
        let lightColor = '#ffffff';
        let minVer = 1;
        let maxVer = 40;
        let dmShape = undefined;
        let dmParsefnc = false;
        let aztecFmt = undefined;
        let aztecLayers = undefined;
        let aztecEcc = undefined;
        let maxiMode = undefined;
        let dotCols = undefined;
        let dotRows = undefined;
        let dotRatio = undefined;
        let dotFastfind = false;
        let hxVersion = undefined;
        let mqrVersion = undefined;
        let rmqrSize = undefined;
        let mailmarkType = undefined;
        let targetSize = undefined;

        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if ((a === '-t' || a === '--type' || a === '--symbology') && args[i + 1]) {
            type = window.TextEngine.normalize2DType(args[i + 1]);
            i++;
          } else if ((a === '--mailmark-type' || a === '--cmdm-type') && args[i + 1]) {
            mailmarkType = args[i + 1];
            i++;
          } else if ((a === '-e' || a === '--ecc' || a === '--level') && args[i + 1]) {
            ecc = args[i + 1];
            i++;
          } else if ((a === '-s' || a === '--scale') && args[i + 1]) {
            scale = parseInt(args[i + 1], 10) || scale;
            i++;
          } else if ((a === '-v' || a === '--version') && args[i + 1]) {
            const vVal = args[i + 1];
            if (/^M[1-4]$/i.test(vVal) || ['1', '2', '3', '4'].includes(vVal)) {
              mqrVersion = vVal;
            } else if (/^R\d+x\d+$/i.test(vVal)) {
              rmqrSize = vVal;
            } else {
              hxVersion = parseInt(vVal, 10);
            }
            i++;
          } else if ((a === '--mqr-version' || a === '--mqr-ver') && args[i + 1]) {
            mqrVersion = args[i + 1];
            i++;
          } else if ((a === '--rmqr-size' || a === '--rmqr-version') && args[i + 1]) {
            rmqrSize = args[i + 1];
            i++;
          } else if ((a === '--size' || a === '--max-dim' || a === '--png-size') && args[i + 1]) {
            targetSize = Math.min(4000, Math.max(50, parseInt(args[i + 1], 10) || 4000));
            i++;
          } else if ((a === '-b' || a === '--border' || a === '-m' || a === '--margin') && args[i + 1]) {
            border = parseInt(args[i + 1], 10);
            i++;
          } else if (a === '--mask' && args[i + 1]) {
            mask = parseInt(args[i + 1], 10);
            i++;
          } else if ((a === '-f' || a === '--format' || a === '-o' || a === '--output') && args[i + 1]) {
            format = args[i + 1].toLowerCase();
            i++;
          } else if (a === '--min-version' && args[i + 1]) {
            minVer = parseInt(args[i + 1], 10) || 1;
            i++;
          } else if (a === '--max-version' && args[i + 1]) {
            maxVer = parseInt(args[i + 1], 10) || 40;
            i++;
          } else if ((a === '--dark' || a === '--color') && args[i + 1]) {
            darkColor = args[i + 1];
            i++;
          } else if ((a === '--light' || a === '--bg') && args[i + 1]) {
            lightColor = args[i + 1];
            i++;
          } else if (a === '--shape' && args[i + 1]) {
            dmShape = args[i + 1];
            i++;
          } else if (a === '--parsefnc') {
            dmParsefnc = true;
          } else if ((a === '--aztec-format' || a === '--aztec-fmt') && args[i + 1]) {
            aztecFmt = args[i + 1];
            i++;
          } else if (a === '--layers' && args[i + 1]) {
            aztecLayers = parseInt(args[i + 1], 10);
            i++;
          } else if (a === '--eclevel' && args[i + 1]) {
            aztecEcc = parseInt(args[i + 1], 10);
            i++;
          } else if (a === '--mode' && args[i + 1]) {
            maxiMode = parseInt(args[i + 1], 10);
            i++;
          } else if ((a === '--columns' || a === '--cols') && args[i + 1]) {
            dotCols = parseInt(args[i + 1], 10);
            i++;
          } else if (a === '--rows' && args[i + 1]) {
            dotRows = parseInt(args[i + 1], 10);
            i++;
          } else if (a === '--ratio' && args[i + 1]) {
            dotRatio = Number(args[i + 1]);
            i++;
          } else if (a === '--fastfind') {
            dotFastfind = true;
          } else if (a === '--no-boost') {
            boostEcc = false;
          } else if (a === '-i' || a === '--invert') {
            invert = true;
          } else if (a === '-a' || a === '--ascii') {
            format = 'ascii';
          } else if (a === '--full-ascii') {
            format = 'full-ascii';
          } else if (a === '--svg') {
            format = 'svg';
          } else if (a === '--dataurl' || a === '--base64' || a === '--png') {
            format = 'dataurl';
          } else if (a === '--raw') {
            format = 'raw';
          } else if (!a.startsWith('-')) {
            textArgs.push(a);
          }
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) {
          return `<div class="tool-result-box">
<div class="tool-result-header">2D matrix generator</div>
<div><span class="c-accent ansi-bold">usage:</span></div>
<div class="c-dim">  qrcode [-t qr|microqr|rmqr|datamatrix|aztec|maxicode|dotcode|hanxin|mailmark] [-f ascii|svg|dataurl] [flags] [file/text...]</div>
<div class="c-dim">  echo "https://syzarn.github.io" | qrcode</div>
<div class="c-dim">  qrcode -t microqr -v M3 "12345678"</div>
<div class="c-dim">  qrcode -t rmqr --rmqr-size R11x43 "RMQR-SAMPLE"</div>
<div class="c-dim">  qrcode -t dotcode --ratio 2 "EIKHI-2002"</div>
<div class="c-dim">  qrcode -t hanxin -e L3 "述而不作、信而好古"</div>
<div class="c-dim">  qrcode -t mailmark "JGB 012100123412345678AB19XY1A 0             "</div>
<div class="c-dim">  qrcode --ui "custom payload"</div>
<div style="margin-top:6px;"><span class="c-accent ansi-bold">types & input restrictions:</span></div>
<div class="c-dim">  qr          : UTF-8, Latin-1, binary, numeric, alphanumeric, Kanji (up to 7,089 digits / 2,953 bytes)</div>
<div class="c-dim">  microqr     : Compact single-finder QR code (M1-M4, up to 35 digits / 15 bytes / 9 Kanji)</div>
<div class="c-dim">  rmqr        : Rectangular Micro QR (32 sizes R7x43..R17x139, up to 361 digits / 150 bytes)</div>
<div class="c-dim">  datamatrix  : Full ASCII (0-127), extended (128-255), UTF-8, binary (up to 3,116 digits / 1,555 bytes)</div>
<div class="c-dim">  aztec       : Full 8-bit binary/ASCII (compact 1-4 layers, full 1-32 layers; up to 3,832 digits)</div>
<div class="c-dim">  maxicode    : Mode 4 standard (93 chars), Mode 5 secure (77 chars), Mode 2/3 postal SCM</div>
<div class="c-dim">  dotcode     : Full ASCII (0-127), extended (128-255), UTF-8, GS1 FNC1 (up to ~1,500+ chars/bytes)</div>
<div class="c-dim">  hanxin      : Chinese (GB18030), full ASCII, Latin, digits, binary (84 versions up to 7,827 digits / 2,174 Chinese chars)</div>
<div class="c-dim">  mailmark    : Royal Mail 2D Mailmark CMDM (Type 7 24x24, Type 9 32x32, Type 29 16x48, starting with 'JGB ')</div>
<div style="margin-top:6px;"><span class="c-accent ansi-bold">common flags:</span></div>
<div class="c-dim">  -t, --type &lt;type&gt;    : symbology type (qr, microqr, rmqr, datamatrix, aztec, maxicode, dotcode, hanxin, mailmark)</div>
<div class="c-dim">  -f, --format &lt;fmt&gt;   : output format (ascii, full-ascii, svg, dataurl, raw)</div>
<div class="c-dim">  -s, --scale &lt;N&gt;      : module pixel scale for image/canvas (default: 8)</div>
<div class="c-dim">  --size &lt;N&gt;           : target PNG image size / max dimension (max: 4000)</div>
<div class="c-dim">  -b, --border &lt;N&gt;     : quiet zone border modules (default: 2 for ascii, 4 for image)</div>
<div class="c-dim">  --dark, --color &lt;hex&gt;: dark module color (default: #000000)</div>
<div class="c-dim">  --light, --bg &lt;hex&gt;  : light module color (default: #ffffff)</div>
<div class="c-dim">  --ui                 : launch interactive 2D matrix generator in workbench</div>
<div style="margin-top:6px;"><span class="c-accent ansi-bold">type-specific flags:</span></div>
<div class="c-dim">  QR Code     : -e, --ecc &lt;low|medium|quartile|high&gt;, --mask &lt;0-7&gt;, --no-boost</div>
<div class="c-dim">  Micro QR    : -v, --version &lt;M1|M2|M3|M4&gt;, -e, --ecc &lt;L|M|Q&gt;, --mask &lt;0-3&gt;</div>
<div class="c-dim">  rMQR Code   : --rmqr-size &lt;R7x43..R17x139&gt;, -e, --ecc &lt;M|H&gt;</div>
<div class="c-dim">  Data Matrix : --shape &lt;square|rect&gt;, --parsefnc</div>
<div class="c-dim">  Aztec Code  : --aztec-format &lt;compact|full&gt;, --layers &lt;1-32&gt;, --eclevel &lt;5-95&gt;</div>
<div class="c-dim">  MaxiCode    : --mode &lt;2|3|4|5|6&gt;</div>
<div class="c-dim">  DotCode     : --columns &lt;N&gt;, --rows &lt;N&gt;, --ratio &lt;N&gt;, --parsefnc, --fastfind</div>
<div class="c-dim">  Han Xin Code/汉信码: -e, --ecc &lt;L1|L2|L3|L4&gt;, -v, --version &lt;1-84&gt;, --mask &lt;1-4&gt;, --parsefnc</div>
<div class="c-dim">  Mailmark 2D : --mailmark-type &lt;7|9|29|auto&gt;</div>
</div>`;
        }

        const opts = {
          scale: Math.max(1, Math.min(20, Math.round(scale / 2) || 3)),
          border: border !== undefined ? border : (type === 'qr' ? 2 : 1),
          darkColor,
          lightColor,
          targetSize
        };

        if (type === 'qr') {
          opts.ecc = ecc;
          opts.minVersion = minVer;
          opts.maxVersion = maxVer;
          opts.mask = mask;
          opts.boostEcc = boostEcc;
        } else if (type === 'microqr') {
          if (ecc) opts.eclevel = ecc;
          if (mqrVersion) opts.version = mqrVersion;
          if (mask >= 0) opts.mask = mask;
          if (dmParsefnc) opts.parsefnc = true;
        } else if (type === 'rmqr') {
          if (ecc) opts.eclevel = ecc;
          if (rmqrSize) opts.version = rmqrSize;
          if (dmParsefnc) opts.parsefnc = true;
        } else if (type === 'datamatrix') {
          if (dmShape) opts.shape = dmShape;
          if (dmParsefnc) opts.parsefnc = true;
        } else if (type === 'aztec') {
          if (aztecFmt) opts.format = aztecFmt;
          if (aztecLayers) opts.layers = aztecLayers;
          if (aztecEcc) opts.eclevel = aztecEcc;
        } else if (type === 'maxicode') {
          if (maxiMode) opts.mode = maxiMode;
        } else if (type === 'dotcode') {
          if (dotCols) opts.columns = dotCols;
          if (dotRows) opts.rows = dotRows;
          if (dotRatio) opts.ratio = dotRatio;
          if (dmParsefnc) opts.parsefnc = true;
          if (dotFastfind) opts.fastfind = true;
        } else if (type === 'hanxin') {
          if (ecc) opts.eclevel = ecc;
          if (hxVersion) opts.version = hxVersion;
          if (mask > 0) opts.mask = mask;
          if (dmParsefnc) opts.parsefnc = true;
        } else if (type === 'mailmark') {
          if (mailmarkType) opts.type = mailmarkType;
        }

        const codeRes = window.TextEngine.generate2DCode(input.text, type, opts);

        if (codeRes.error) {
          const rest = window.TextEngine.getSymbologyRestriction(type);
          const hint = rest ? `\n<span class="c-dim">note for ${rest.name}: allowed: ${rest.allowedChars}. capacity: ${rest.lengthLimit}. ${rest.notes}</span>` : '';
          return `qrcode: error: ${escapeHTML(codeRes.error)}${hint}`;
        }

        if (format === 'svg') {
          return window.TextEngine.generate2DCodeSvg(input.text, type, opts);
        }

        if (format === 'dataurl' || format === 'png' || format === 'base64') {
          return window.TextEngine.generate2DCodeDataUrl(input.text, type, opts);
        }

        if (format === 'ascii') {
          return window.TextEngine.generate2DCodeAscii(codeRes, { border: opts.border, mode: 'half', invert });
        }

        if (format === 'full-ascii') {
          return window.TextEngine.generate2DCodeAscii(codeRes, { border: opts.border, mode: 'full', invert });
        }

        if (format === 'raw') {
          if (type === 'qr') {
            let matrix = [];
            for (let y = 0; y < codeRes.size; y++) {
              let row = [];
              for (let x = 0; x < codeRes.size; x++) {
                row.push(codeRes.qr.getModule(x, y) ? 1 : 0);
              }
              matrix.push(row.join(''));
            }
            return matrix.join('\n');
          } else if (codeRes.pixs && codeRes.width && codeRes.height) {
            let matrix = [];
            for (let y = 0; y < codeRes.height; y++) {
              let row = [];
              for (let x = 0; x < codeRes.width; x++) {
                row.push(codeRes.isDark(x, y) ? '1' : '0');
              }
              matrix.push(row.join(''));
            }
            return matrix.join('\n');
          }
          return input.text;
        }

        // Interactive / rich terminal card
        const asciiArt = window.TextEngine.generate2DCodeAscii(codeRes, { border: 1, mode: 'half', invert });
        const svgCode = window.TextEngine.generate2DCodeSvg(input.text, type, { border: 4, darkColor: '#000000', lightColor: '#ffffff' });
        const dataUrl = window.TextEngine.generate2DCodeDataUrl(input.text, type, { scale: 8, border: 4, darkColor: '#000000', lightColor: '#ffffff' });
        const textSnippet = input.text.length > 80 ? input.text.substring(0, 77) + '...' : input.text;

        const cardId = '2d-' + Math.random().toString(36).substring(2, 9);
        const typeTitle = codeRes.typeName || type.toUpperCase();
        let sizeInfo = '';
        if (type === 'qr') sizeInfo = `Version ${codeRes.version} (${codeRes.size}&times;${codeRes.size})`;
        else if (codeRes.width && codeRes.height) sizeInfo = `${codeRes.width}&times;${codeRes.height} modules`;
        else if (type === 'maxicode') sizeInfo = `Mode ${codeRes.mode || 4}`;

        let out = `<div class="tool-result-box" id="${cardId}">
<div class="tool-result-header">${escapeHTML(typeTitle)} Symbol &bull; ${sizeInfo}</div>
<div class="qr-terminal-display" style="margin: 8px 0; display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">
  <div style="background: #000; padding: 4px 8px; border: 1px solid #333; border-radius: 4px; font-family: monospace; line-height: 1; letter-spacing: 0; color: #fff; display: inline-block; user-select: all;">
<pre style="margin:0; font-family:inherit; line-height:1; font-size: 11px;">${escapeHTML(asciiArt)}</pre>
  </div>
  <div style="flex: 1; min-width: 200px; font-size: 0.86rem; line-height: 1.5;">
    <div><span class="c-dim">type    :</span> <span class="c-accent">${escapeHTML(typeTitle)}</span></div>
    <div><span class="c-dim">size    :</span> <span class="c-file">${sizeInfo}</span></div>
    ${type === 'qr' ? `<div><span class="c-dim">ECC     :</span> <span class="c-file">${codeRes.eccName}</span></div>
    <div><span class="c-dim">mask    :</span> <span class="c-file">Pattern ${codeRes.mask}</span></div>` : ''}
    <div><span class="c-dim">payload :</span> <span class="c-user">${escapeHTML(textSnippet)}</span> <span class="c-dim">(${input.text.length} chars)</span></div>
    <div style="margin-top: 10px; display: flex; gap: 6px; flex-wrap: wrap;">
      <button type="button" class="tm-btn" onclick="navigator.clipboard.writeText(decodeURIComponent('${encodeURIComponent(asciiArt)}'))" title="copy ASCII representation">copy ASCII</button>
      <button type="button" class="tm-btn" onclick="navigator.clipboard.writeText(decodeURIComponent('${encodeURIComponent(svgCode)}'))" title="copy SVG XML">copy SVG</button>
      <button type="button" class="tm-btn" onclick="const a=document.createElement('a'); a.href='${dataUrl}'; a.download='${type}-code.png'; a.click();" title="download PNG">download PNG</button>
      <button type="button" class="tm-btn" onclick="const b=new Blob([decodeURIComponent('${encodeURIComponent(svgCode)}')],{type:'image/svg+xml'}); const u=URL.createObjectURL(b); const a=document.createElement('a'); a.href=u; a.download='${type}-code.svg'; a.click(); URL.revokeObjectURL(u);" title="download SVG">download SVG</button>
    </div>
  </div>
</div>
</div>`;
        return out;
      }
    },

    qr: {
      desc: 'alias for qrcode',
      usage: 'qr [flags] [file/text...]',
      exec(args, stdin) {
        return commands.qrcode.exec(args, stdin);
      }
    },

    microqr: {
      desc: 'generate Micro QR Code (compact single-finder QR code for small items; up to 35 digits / 15 bytes; versions M1-M4)',
      usage: 'microqr [-v M1-M4] [-e L|M|Q] [--mask 0-3] [-s scale] [-b border] [--ascii|--svg|--dataurl] [file/text...]',
      exec(args, stdin) {
        return commands.qrcode.exec(['-t', 'microqr', ...args], stdin);
      }
    },

    mqr: {
      desc: 'alias for microqr',
      usage: 'mqr [flags] [file/text...]',
      exec(args, stdin) {
        return commands.microqr.exec(args, stdin);
      }
    },

    rmqr: {
      desc: 'generate Rectangular Micro QR Code (rMQR / ISO/IEC 23943; 32 sizes from R7x43 to R17x139; M and H error correction)',
      usage: 'rmqr [--rmqr-size R7x43..R17x139] [-e M|H] [-s scale] [-b border] [--ascii|--svg|--dataurl] [file/text...]',
      exec(args, stdin) {
        return commands.qrcode.exec(['-t', 'rmqr', ...args], stdin);
      }
    },

    datamatrix: {
      desc: 'generate 2D Data Matrix barcodes (square or rectangular; ASCII 0-255 / binary up to 3,116 digits)',
      usage: 'datamatrix [--shape square|rect] [--parsefnc] [-s scale] [-b border] [--ascii|--svg|--dataurl] [file/text...]',
      exec(args, stdin) {
        return commands.qrcode.exec(['-t', 'datamatrix', ...args], stdin);
      }
    },

    dm: {
      desc: 'alias for datamatrix',
      usage: 'dm [flags] [file/text...]',
      exec(args, stdin) {
        return commands.datamatrix.exec(args, stdin);
      }
    },

    aztec: {
      desc: 'generate 2D Aztec Code barcodes (compact/full 8-bit binary / ASCII up to 3,832 digits)',
      usage: 'aztec [--format compact|full] [--layers N] [--eclevel 5-95] [-s scale] [-b border] [--ascii|--svg|--dataurl] [file/text...]',
      exec(args, stdin) {
        return commands.qrcode.exec(['-t', 'aztec', ...args], stdin);
      }
    },

    maxicode: {
      desc: 'generate 2D MaxiCode barcodes (hexagonal postal symbols; Mode 4 standard 93 chars, Mode 2/3 SCM)',
      usage: 'maxicode [--mode 2|3|4|5|6] [-s scale] [--svg|--dataurl] [file/text...]',
      exec(args, stdin) {
        return commands.qrcode.exec(['-t', 'maxicode', ...args], stdin);
      }
    },

    dotcode: {
      desc: 'generate 2D DotCode barcodes (high-speed industrial dot matrix; ASCII/binary up to 1,500+ chars)',
      usage: 'dotcode [--columns N] [--rows N] [--ratio N] [--parsefnc] [--fastfind] [-s scale] [-b border] [--ascii|--svg|--dataurl] [file/text...]',
      exec(args, stdin) {
        return commands.qrcode.exec(['-t', 'dotcode', ...args], stdin);
      }
    },

    dot: {
      desc: 'alias for dotcode',
      usage: 'dot [flags] [file/text...]',
      exec(args, stdin) {
        return commands.dotcode.exec(args, stdin);
      }
    },

    hanxin: {
      desc: 'generate 2D Han Xin code (汉信码 / chinese sensible code / ISO/IEC 20830; up to 7,827 digits / 2,174 chinese chars)',
      usage: 'hanxin [-e L1|L2|L3|L4] [-v version] [--mask 1-4] [--parsefnc] [-s scale] [-b border] [--size 4000] [--ascii|--svg|--dataurl] [file/text...]',
      exec(args, stdin) {
        return commands.qrcode.exec(['-t', 'hanxin', ...args], stdin);
      }
    },

    hx: {
      desc: 'alias for hanxin',
      usage: 'hx [flags] [file/text...]',
      exec(args, stdin) {
        return commands.hanxin.exec(args, stdin);
      }
    },

    mailmark: {
      desc: 'generate Royal Mail Mailmark 4-state barcode or 2D complex mail data mark (CMDM)',
      usage: 'mailmark [-f mailmark4s|mailmark2d] [file/text...]',
      exec(args, stdin) {
        const raw = args.join(' ');
        if (args.includes('mailmark2d') || args.includes('cmdm') || raw.includes('JGB ') || args.includes('--mailmark-type')) {
          return commands.qrcode.exec(['-t', 'mailmark', ...args], stdin);
        }
        return commands.barcode.exec(['-f', 'mailmark4s', ...args], stdin);
      }
    },

    mailmark4s: {
      desc: 'generate Royal Mail Mailmark 4-State barcode (Barcode C & L, 66/78 bars)',
      usage: 'mailmark4s [-w width] [-h height] [--ascii|--svg|--dataurl] [file/text...]',
      exec(args, stdin) {
        return commands.barcode.exec(['-f', 'mailmark4s', ...args], stdin);
      }
    },

    mailmark2d: {
      desc: 'generate Royal Mail 2D Mailmark CMDM (Data Matrix ECC 200, Type 7/9/29)',
      usage: 'mailmark2d [--mailmark-type 7|9|29] [-s scale] [-b border] [--ascii|--svg|--dataurl] [file/text...]',
      exec(args, stdin) {
        return commands.qrcode.exec(['-t', 'mailmark', ...args], stdin);
      }
    },

    cmdm: {
      desc: 'alias for mailmark2d',
      usage: 'cmdm [flags] [file/text...]',
      exec(args, stdin) {
        return commands.mailmark2d.exec(args, stdin);
      }
    },

    barcode: {
      desc: 'generate customizable 1D, postal, and stacked 2D barcodes (CODE128, EAN, UPC, POSTNET, PLANET, Intelligent Mail, RM4SCC, KIX, PDF417, CODE39, etc.)',
      usage: 'barcode [-f format] [-w width] [-h height] [-m margin] [--columns N] [--rows N] [--compact] [--no-text] [--color hex] [--bg hex] [--ascii|--svg|--dataurl] [--ui] [file/text...]',
      exec(args, stdin) {
        if (!window.TextEngine) return 'barcode: text engine not loaded';

        if (args.includes('--ui') || args.includes('--gui') || args.includes('-u')) {
          const nonUiArgs = args.filter(a => a !== '--ui' && a !== '--gui' && a !== '-u');
          const input = extractTextInput(nonUiArgs, stdin);
          textManipWorkbench.open('barcode', input.text || '');
          return '<span class="c-accent">opened barcode generator in text manipulation workbench.</span>';
        }

        let format = 'CODE128';
        let width = 2;
        let height = 80;
        let margin = 10;
        let displayValue = true;
        let textPosition = 'bottom';
        let textAlign = 'center';
        let fontSize = 16;
        let lineColor = '#000000';
        let background = '#ffffff';
        let outputMode = 'interactive';
        let columns = undefined;
        let rows = undefined;
        let eclevel = undefined;
        let compact = false;
        let targetSize = undefined;
        const textArgs = [];

        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if ((a === '-f' || a === '--format' || a === '--type' || a === '-s' || a === '--symbology') && args[i + 1]) {
            format = args[i + 1];
            i++;
          } else if ((a === '-w' || a === '--width') && args[i + 1]) {
            width = parseInt(args[i + 1], 10) || width;
            i++;
          } else if ((a === '--size' || a === '--max-dim' || a === '--png-size') && args[i + 1]) {
            targetSize = Math.min(4000, Math.max(50, parseInt(args[i + 1], 10) || 4000));
            i++;
          } else if ((a === '-h' || a === '--height') && args[i + 1]) {
            height = parseInt(args[i + 1], 10) || height;
            i++;
          } else if ((a === '-m' || a === '--margin') && args[i + 1]) {
            margin = parseInt(args[i + 1], 10);
            i++;
          } else if (a === '--columns' && args[i + 1]) {
            columns = parseInt(args[i + 1], 10);
            i++;
          } else if (a === '--rows' && args[i + 1]) {
            rows = parseInt(args[i + 1], 10);
            i++;
          } else if (a === '--eclevel' && args[i + 1]) {
            eclevel = parseInt(args[i + 1], 10);
            i++;
          } else if (a === '--compact') {
            compact = true;
          } else if (a === '--font-size' && args[i + 1]) {
            fontSize = parseInt(args[i + 1], 10) || fontSize;
            i++;
          } else if ((a === '--color' || a === '--line-color') && args[i + 1]) {
            lineColor = args[i + 1];
            i++;
          } else if ((a === '--bg' || a === '--background') && args[i + 1]) {
            background = args[i + 1];
            i++;
          } else if (a === '--no-text' || a === '--notext' || a === '-n') {
            displayValue = false;
          } else if (a === '--text-top') {
            textPosition = 'top';
          } else if (a === '--ascii' || a === '-a') {
            outputMode = 'ascii';
          } else if (a === '--svg') {
            outputMode = 'svg';
          } else if (a === '--dataurl' || a === '--png' || a === '--base64') {
            outputMode = 'dataurl';
          } else if (a === '--raw') {
            outputMode = 'raw';
          } else if (!a.startsWith('-')) {
            textArgs.push(a);
          }
        }

        const input = extractTextInput(textArgs, stdin);
        if (!input.text && input.isEmpty) {
          return `<div class="tool-result-box">
<div class="tool-result-header">barcode generator (1D, postal & stacked PDF417 barcodes)</div>
<div><span class="c-accent ansi-bold">usage:</span></div>
<div class="c-dim">  barcode [-f CODE128|EAN13|UPC|POSTNET|PLANET|onecode|rm4scc|kix|mailmark4s|mailmark2d|PDF417|CODE39|ITF14|pharmacode] [-w width] [-h height] [--size 4000] [file/text...]</div>
<div class="c-dim">  echo "123456789012" | barcode -f EAN13</div>
<div class="c-dim">  echo "90210" | barcode -f postnet</div>
<div class="c-dim">  echo "12345678901" | barcode -f planet</div>
<div class="c-dim">  echo "0123456709498765432101234567891" | barcode -f onecode</div>
<div class="c-dim">  echo "LE28HS9Z" | barcode -f rm4scc</div>
<div class="c-dim">  echo "1231FZ13XHS" | barcode -f kix</div>
<div class="c-dim">  echo "11100010112345678AB19XY1A " | barcode -f mailmark4s</div>
<div class="c-dim">  echo "JGB 012100123412345678AB19XY1A 0             " | barcode -f mailmark2d</div>
<div class="c-dim">  echo "SECURE-PAYLOAD" | barcode -f pdf417 --columns 4 --eclevel 3</div>
<div class="c-dim">  barcode --ui "HELLO-128"</div>
<div style="margin-top:6px;"><span class="c-accent ansi-bold">formats & input restrictions:</span></div>
<div class="c-dim">  CODE128 (auto) : Full ASCII 0-127 (auto A/B/C compaction)</div>
<div class="c-dim">  CODE128A       : Uppercase A-Z, digits 0-9, punctuation, control chars (NO lowercase)</div>
<div class="c-dim">  CODE128B       : ASCII printable 32-127 (mixed case letters, digits, symbols)</div>
<div class="c-dim">  CODE128C       : Numeric digits ONLY (0-9), must be an EVEN number of digits</div>
<div class="c-dim">  EAN-13         : Exactly 12 or 13 numeric digits (0-9)</div>
<div class="c-dim">  EAN-8          : Exactly 7 or 8 numeric digits (0-9)</div>
<div class="c-dim">  UPC (UPC-A)    : Exactly 11 or 12 numeric digits (0-9)</div>
<div class="c-dim">  UPC-E          : 6, 7, or 8 numeric digits (0-9)</div>
<div class="c-dim">  POSTNET        : USPS Postal 5 (ZIP), 9 (ZIP+4), or 11 (Delivery Point) numeric digits</div>
<div class="c-dim">  PLANET         : USPS Postal tracking 11 or 13 numeric digits</div>
<div class="c-dim">  OneCode (IMb)  : USPS Intelligent Mail 4-state 20, 25, 29, or 31 numeric digits</div>
<div class="c-dim">  RM4SCC         : Royal Mail 4-State Customer Code alphanumeric (A-Z, 0-9)</div>
<div class="c-dim">  KIX Code       : Royal Dutch TPG Post / PostNL 4-state alphanumeric (A-Z, 0-9)</div>
<div class="c-dim">  Mailmark 4-S   : Royal Mail Mailmark 4-State C (22 chars) or L (26 chars), or 66/78 DAFT string</div>
<div class="c-dim">  Mailmark 2D    : Royal Mail 2D Mailmark CMDM (Type 7, 9, 29) formatted with 'JGB ' prefix</div>
<div class="c-dim">  CODE39         : Uppercase A-Z, digits 0-9, space, symbols (- . $ / + %)</div>
<div class="c-dim">  CODE93         : Uppercase A-Z, digits 0-9, symbols (full ASCII via escapes)</div>
<div class="c-dim">  ITF-14         : Exactly 13 or 14 numeric digits (0-9)</div>
<div class="c-dim">  ITF            : Numeric digits ONLY (0-9), must be an EVEN number of digits</div>
<div class="c-dim">  Pharmacode     : Numeric integer from 3 to 131070</div>
<div class="c-dim">  Codabar        : Digits 0-9, symbols (- $ : / . +), start/stop (A, B, C, D)</div>
<div class="c-dim">  MSI / 10 / 11  : Numeric digits ONLY (0-9)</div>
<div class="c-dim">  PDF417         : Full ASCII, text, binary (up to 1,850 chars / 1,108 bytes; 1-30 cols, 3-90 rows)</div>
<div style="margin-top:6px;"><span class="c-accent ansi-bold">flags:</span></div>
<div class="c-dim">  -f, --format &lt;fmt&gt;    : Symbology format (default: CODE128)</div>
<div class="c-dim">  -w, --width &lt;N&gt;      : Bar/module width (default: 2)</div>
<div class="c-dim">  -h, --height &lt;N&gt;     : Bar height in pixels (default: 80)</div>
<div class="c-dim">  -m, --margin &lt;N&gt;     : Margin quiet zone (default: 10)</div>
<div class="c-dim">  --size &lt;N&gt;           : Target PNG image size / max dimension (max: 4000, aspect-ratio adjusted)</div>
<div class="c-dim">  --no-text            : Hide human-readable text beneath barcode</div>
<div class="c-dim">  --color &lt;hex&gt;        : Bar line color (default: #000000)</div>
<div class="c-dim">  --bg &lt;hex&gt;           : Background color (default: #ffffff)</div>
<div class="c-dim">  --columns &lt;N&gt;        : PDF417 data columns (1-30)</div>
<div class="c-dim">  --rows &lt;N&gt;           : PDF417 rows (3-90)</div>
<div class="c-dim">  --eclevel &lt;0-8&gt;      : PDF417 error correction level</div>
<div class="c-dim">  --compact            : Generate compact / truncated PDF417</div>
<div class="c-dim">  --ascii              : Output ASCII art directly</div>
<div class="c-dim">  --svg                : Output standalone SVG XML code</div>
<div class="c-dim">  --dataurl            : Output base64 PNG data URL</div>
<div class="c-dim">  --ui                 : launch interactive barcode workbench UI</div>
</div>`;
        }

        const cleanText = input.text.trim();
        const bcOpts = {
          format, width, height, margin, displayValue, textPosition, textAlign, fontSize, lineColor, background, targetSize
        };
        if (columns) bcOpts.columns = columns;
        if (rows) bcOpts.rows = rows;
        if (eclevel !== undefined) bcOpts.eclevel = eclevel;
        if (compact) bcOpts.compact = true;

        const bcRes = window.TextEngine.generateBarcode(cleanText, bcOpts);

        if (bcRes.error) {
          const rest = window.TextEngine.getSymbologyRestriction(format);
          const hint = rest ? `\n<span class="c-dim">note for ${rest.name}: allowed: ${rest.allowedChars}. length: ${rest.lengthLimit}. ${rest.notes}</span>` : '';
          return `barcode: error: ${escapeHTML(bcRes.error)}${hint}`;
        }

        if (outputMode === 'svg') {
          return window.TextEngine.generateBarcodeSvg(cleanText, bcOpts);
        }

        if (outputMode === 'dataurl' || outputMode === 'png' || outputMode === 'base64') {
          return window.TextEngine.generateBarcodeDataUrl(cleanText, bcOpts);
        }

        if (outputMode === 'ascii') {
          return window.TextEngine.generateBarcodeAscii(bcRes, { height: 6, margin: 2, displayValue, textPosition });
        }

        if (outputMode === 'raw') {
          return bcRes.binary;
        }

        // Rich interactive terminal card
        const asciiArt = window.TextEngine.generateBarcodeAscii(bcRes, { height: 5, margin: 2, displayValue, textPosition });
        const svgCode = window.TextEngine.generateBarcodeSvg(cleanText, bcOpts);
        const dataUrl = window.TextEngine.generateBarcodeDataUrl(cleanText, bcOpts);
        const textSnippet = cleanText.length > 60 ? cleanText.substring(0, 57) + '...' : cleanText;
        const bcId = 'bc-' + Math.random().toString(36).substring(2, 9);
        const modInfo = bcRes.totalModules ? `${bcRes.totalModules} modules` : `${bcRes.width}x${bcRes.height}`;

        let out = `<div class="tool-result-box" id="${bcId}">
<div class="tool-result-header">barcode &bull; ${bcRes.format} (${modInfo})</div>
<div class="barcode-terminal-display" style="margin: 8px 0; display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">
  <div style="background: #000; padding: 6px 10px; border: 1px solid #333; border-radius: 4px; font-family: monospace; line-height: 1; letter-spacing: 0; color: #fff; display: inline-block; overflow-x: auto; max-width: 100%; user-select: all;">
<pre style="margin:0; font-family:inherit; line-height:1; font-size: 11px;">${escapeHTML(asciiArt)}</pre>
  </div>
  <div style="flex: 1; min-width: 200px; font-size: 0.86rem; line-height: 1.5;">
    <div><span class="c-dim">format  :</span> <span class="c-accent">${bcRes.format}</span></div>
    <div><span class="c-dim">size    :</span> <span class="c-file">${modInfo}</span></div>
    <div><span class="c-dim">payload :</span> <span class="c-user">${escapeHTML(textSnippet)}</span> <span class="c-dim">(${cleanText.length} chars)</span></div>
    <div style="margin-top: 10px; display: flex; gap: 6px; flex-wrap: wrap;">
      <button type="button" class="tm-btn" onclick="navigator.clipboard.writeText(decodeURIComponent('${encodeURIComponent(asciiArt)}'))" title="copy ASCII representation">copy ASCII</button>
      <button type="button" class="tm-btn" onclick="navigator.clipboard.writeText(decodeURIComponent('${encodeURIComponent(svgCode)}'))" title="copy SVG XML">copy SVG</button>
      <button type="button" class="tm-btn" onclick="const a=document.createElement('a'); a.href='${dataUrl}'; a.download='barcode-${bcRes.format.toLowerCase()}.png'; a.click();" title="download PNG">download PNG</button>
      <button type="button" class="tm-btn" onclick="const b=new Blob([decodeURIComponent('${encodeURIComponent(svgCode)}')],{type:'image/svg+xml'}); const u=URL.createObjectURL(b); const a=document.createElement('a'); a.href=u; a.download='barcode-${bcRes.format.toLowerCase()}.svg'; a.click(); URL.revokeObjectURL(u);" title="download SVG">download SVG</button>
    </div>
  </div>
</div>
</div>`;
        return out;
      }
    },

    bc: {
      desc: 'alias for barcode',
      usage: 'bc [flags] [file/text...]',
      exec(args, stdin) {
        return commands.barcode.exec(args, stdin);
      }
    },

    pdf417: {
      desc: 'generate stacked 2D PDF417 barcodes (full ASCII/binary up to 1,850 chars; 1-30 cols, 3-90 rows)',
      usage: 'pdf417 [--columns N] [--rows N] [--eclevel 0-8] [--compact] [-w width] [-h height] [--ascii|--svg|--dataurl] [file/text...]',
      exec(args, stdin) {
        return commands.barcode.exec(['-f', 'pdf417', ...args], stdin);
      }
    },

    help: {
      desc: 'display available shell commands and usage info',
      usage: 'help [command]',
      exec(args) {
        if (args.length > 0) {
          const cmdName = args[0].toLowerCase();
          const target = commands[cmdName];
          if (target) {
            return `<span class="c-accent ansi-bold">${escapeHTML(cmdName)}</span>: ${escapeHTML(target.desc)}
<span class="c-dim">usage:</span> ${escapeHTML(target.usage || cmdName)}`;
          }
          return `help: no help topic found for '${escapeHTML(cmdName)}'`;
        }

        const categories = {
          'profile & CV': ['about', 'experience', 'projects', 'works', 'skills', 'languages', 'education', 'contact', 'references', 'resume'],
          'navigation & files': ['ls', 'll', 'cd', 'pwd', 'tree', 'cat', 'head', 'tail', 'touch', 'mkdir', 'rm', 'cp', 'mv', 'find', 'open'],
          'system & specs': ['neofetch', 'whoami', 'uname', 'uptime', 'date', 'cal', 'top', 'ps', 'free', 'df', 'env', 'hostname'],
          'network & web': ['ping', 'curl', 'wget', 'weather', 'ifconfig', 'nslookup'],
          'document & commerce': ['invoice', 'receipt', 'prescription', 'rx', 'pad'],
          'symbology & matrix': ['qrcode', 'qr', 'microqr', 'rmqr', 'datamatrix', 'dm', 'aztec', 'maxicode', 'dotcode', 'dot', 'hanxin', 'hx', 'barcode', 'bc', 'pdf417', 'mailmark'],
          'text manipulation & utilities': ['textmanip', 'tm', 'count', 'replace', 'sed', 'case', 'unaccent', 'trim', 'prefix', 'suffix', 'wrap', 'join', 'uniq', 'compact', 'filter', 'grep', 'sort', 'seq', 'nl', 'diff', 'wdiff', 'mapdiff'],
          'linguistics & encoding': ['unicodemap', 'unimap', 'bijoy', 'ansi2uni', 'uni2ansi', 'mjcdi', 'longs', 'url', 'urlencode', 'urldecode', 'base64', 'b64', 'iconv', 'detect-encoding', 'zenkaku', 'hankaku', 'kana', 'punycode', 'idn'],
          'crypto & obfuscation': ['encrypt', 'decrypt', 'rot13', 'caesar', 'binary', 'disemvowel', 'rev', 'flip', 'scramble', 'comb', 'perm', 'rng', 'randstr', 'shuffle', 'cut', 'unicode', 'decayfmt'],
          'inspection & conversion': ['inspect', 'normalize', 'invisible', 'numerals', 'base', 'timestamp', 'jukto'],
          'developer & data': ['json', 'csv', 'regex', 'hash', 'uuid'],
          'corpus analysis': ['ngram', 'kwic', 'similarity', 'corpus', 'align'],
          'scripts & typography': ['confusable', 'script', 'bidi', 'mojibake', 'collate', 'ipa', 'fontinfo', 'glyph', 'translit'],
          'বাংলা · bangla': ['banglanum', 'currency', 'bnclean', 'bnroman', 'bnphonetic', 'bnsort', 'bnmeter'],
          'research & publishing': ['citation', 'footnote', 'cleanocr', 'chronology', 'calendar'],
          'files & development': ['hex', 'filetype', 'metadata', 'escape', 'markdown', 'yaml', 'color', 'cron', 'table'],
          'historical writing': ['abjad', 'gematria', 'isopsephy', 'chronogram', 'cuneiform', 'hieroglyph', 'runic', 'palaeo'],
          'customization & misc.': ['gui', 'theme', 'font', 'music', 'matrix', 'snake', 'cowsay', 'fortune', 'sl', 'figlet', 'clear', 'history', 'reset', 'exit']
        };

        let out = `<div class="help-container">`;
        out += `<div class="help-header">`;
        out += `<div class="c-accent ansi-bold">rsh v2.7</div>`;
        out += `<div class="c-dim">type 'help &lt;cmd&gt;' or 'man &lt;cmd&gt;' for detailed command usage.<br>pipe (|) and output redirection (&gt;, &gt;&gt;) are supported.</div>`;
        out += `</div>`;

        for (const [cat, list] of Object.entries(categories)) {
          out += `<div class="help-section">`;
          out += `<div class="help-category c-user ansi-bold">${escapeHTML(cat)}:</div>`;
          out += `<div class="help-grid">`;
          for (const cmd of list) {
            out += `<span class="help-cmd">${escapeHTML(cmd)}</span>`;
          }
          out += `</div>`;
          out += `</div>`;
        }

        out += `<div class="help-footer c-dim">quick tip: use ⇥tab for auto-completion, ↑ / ↓ for history, ctrl+l to clear screen.</div>`;
        out += `</div>`;
        return out;
      }
    },

    man: {
      desc: 'display manual page for a command',
      usage: 'man <command>',
      exec(args) {
        if (!args[0]) return `What manual page do you want? (e.g. 'man experience')`;
        return commands.help.exec(args);
      }
    },

    tldr: {
      desc: 'display simplified command cheat sheet',
      usage: 'tldr <command>',
      exec(args) {
        return commands.help.exec(args);
      }
    },

    whoami: {
      desc: 'print profile credentials, client system environment and browser details',
      usage: 'whoami',
      exec() {
        const specs = [
          ['name', env.NAME],
          ['user', `${currentIP}@syzarn`],
          ['email', me.email],
          ['location', me.location],
          ['education', `${cv.education[0].school} (B.Sc. Environmental Sciences)`],
          ['ip address', currentIP],
          ['platform', navigator.platform || 'Unknown'],
          ['cpu threads', navigator.hardwareConcurrency || 'Unknown'],
          ['device memory', (navigator.deviceMemory ? navigator.deviceMemory + ' GB' : 'Unknown')],
          ['screen res', `${window.screen.width}x${window.screen.height} @ ${window.devicePixelRatio || 1}x`],
          ['timezone', Intl.DateTimeFormat().resolvedOptions().timeZone],
          ['online status', navigator.onLine ? 'Online' : 'Offline']
        ];

        return specs.map(([k, v]) => `<span class="c-dim">${k.padEnd(16, ' ')}:</span> <span class="c-file">${escapeHTML(v)}</span>`).join('\n');
      }
    },

    about: {
      desc: 'display background, bio, and portfolio summary of Antar',
      usage: 'about',
      exec() {
        return cvScreen(`${me.name.toUpperCase()} (${me.handle})`, [
          `${cvHead('Location:')} ${me.location}`,
          `${cvHead('Contact :')} ${cvMail(me.email)} | ${me.phone}`,
          `${cvHead('LinkedIn:')} ${cvLink(me.linkedin, me.linkedin.split('/').pop())}`,
          '',
          `<span class="c-file">${me.summary} ${me.about}</span>`,
          '',
          `<span class="c-dim">type 'experience', 'works', 'languages', 'education', or 'skills' for more.</span>`
        ].join('\n'));
      }
    },

    experience: {
      desc: 'display professional, editorial, and research experience',
      usage: 'experience',
      exec() {
        return cvScreen('PROFESSIONAL & RESEARCH EXPERIENCE', cv.experience.map((x, i) => [
          `${cvHead(`${i + 1}. ${x.org}`)} | <span class="c-path">${x.role}</span> [${x.duration}]`,
          ...x.bullets.map(b => '   • ' + (x.highlight ? b.replace(x.highlight, `<span class="c-accent">${x.highlight}</span>`) : b))
        ].join('\n')).join('\n\n'));
      }
    },

    exp: {
      desc: 'alias for experience',
      usage: 'exp',
      exec() {
        return commands.experience.exec();
      }
    },

    education: {
      desc: 'display academic credentials and educational qualifications',
      usage: 'education',
      exec() {
        return cvScreen('EDUCATION & ACADEMIC CREDENTIALS', cv.education.map(e => [
          cvHead(`• ${e.school} (${e.place})`),
          `  <span class="c-path">${e.degree}</span>`,
          `  ${e.result ? `Result: <span class="c-accent">${e.result}</span> | ` : ''}Duration: ${e.duration}`
        ].join('\n')).join('\n\n'));
      }
    },

    edu: {
      desc: 'alias for education',
      usage: 'edu',
      exec() {
        return commands.education.exec();
      }
    },

    works: {
      desc: 'display published translations, editorial works, and national charters',
      usage: 'works',
      exec() {
        return cvScreen('BODY OF WORKS & ACADEMIC TRANSLATIONS', cv.works.map((w, i) => [
          `${cvHead(`${i + 1}. ${w.title}`)} (by ${w.author})`,
          `   <span class="c-path">${w.role}</span> [Translation of '${w.original}']`,
          `   Direction: <span class="c-doc">[${w.direction}]</span> | Published: ${w.date}`
        ].join('\n')).join('\n\n'));
      }
    },

    publications: {
      desc: 'alias for works',
      usage: 'publications',
      exec() {
        return commands.works.exec();
      }
    },

    translations: {
      desc: 'alias for works',
      usage: 'translations',
      exec() {
        return commands.works.exec();
      }
    },

    languages: {
      desc: 'display multilingual proficiency matrix & classical philology languages',
      usage: 'languages',
      exec() {
        const rule = '-'.repeat(72);
        return cvScreen('LINGUISTIC MATRIX & CLASSICAL PHILOLOGY', [
          cvHead('Glyph  Language                    Proficiency Level'),
          rule,
          ...cv.languages.map(l => `<span class="c-accent">${l.cell}</span>  ${l.name.padEnd(28)}${l.level}`),
          rule,
          `<span class="c-dim">*Self-assessed philological & linguistic competence.</span>`
        ].join('\n'), 72);
      }
    },

    lang: {
      desc: 'alias for languages',
      usage: 'lang',
      exec() {
        return commands.languages.exec();
      }
    },

    projects: {
      desc: 'list technical and institutional projects lead by Antar',
      usage: 'projects',
      exec() {
        return cvScreen('KEY PROJECTS & TECHNICAL SYSTEMS', cv.projects.map((p, i) => {
          const lines = [cvHead(`${i + 1}. ${p.title}`) + (p.url ? ` | ${cvLink(p.url, p.url)}` : '')];
          if (p.role) lines.push(`   <span class="c-path">Role: ${p.role}</span> [${p.duration}]`);
          if (p.supervisor) lines.push(`   Supervisor: <span class="c-accent">${p.supervisor}</span>`);
          if (p.stack) lines.push(`   Stack: ${p.stack}`);
          return lines.concat(p.bullets.map(b => `   • ${b}`)).join('\n');
        }).join('\n\n'));
      }
    },

    skills: {
      desc: 'show technical, analytical, research, and soft skills',
      usage: 'skills',
      exec() {
        const s = cv.skills;
        return cvScreen('COMPREHENSIVE SKILLS PROFILE', [
          ['Programming Languages', s.programming],
          ['Frameworks & Libs', s.frameworks.concat(s.libraries)],
          ['DevOps & Tools', s.devops],
          ['Research & Analytics', s.research],
          ['Professional & Soft', s.professional]
        ].map(([label, items]) => `${cvHead(`• ${label.padEnd(21)} :`)} ${items.join(', ')}`).join('\n'));
      }
    },

    contact: {
      desc: 'show contact details, email, phone, location, and profiles',
      usage: 'contact',
      exec() {
        return cvScreen(`CONNECT WITH ${me.name.toUpperCase()} (${me.handle})`, [
          `Location : ${me.location}`,
          `Email    : ${cvMail(me.email)}`,
          `Phone    : <span class="c-file">${me.phone}</span>`,
          `LinkedIn : ${cvLink(me.linkedin, me.linkedin)}`,
          `GitHub   : ${cvLink(me.github, me.github)}`
        ].join('\n'));
      }
    },

    references: {
      desc: 'display academic and professional reference details',
      usage: 'references',
      exec() {
        const r = cv.reference;
        return cvScreen('ACADEMIC & PROFESSIONAL REFERENCE', [
          cvHead(r.name),
          r.title,
          r.department,
          `<span class="c-path">${r.institution}</span>`,
          `<span class="c-dim">${r.contactNote}:</span> ${cvMail(me.email)}`
        ].join('\n'));
      }
    },

    reference: {
      desc: 'alias for references',
      usage: 'reference',
      exec() {
        return commands.references.exec();
      }
    },

    resume: {
      desc: 'download or view CV / resumé',
      usage: 'resume',
      exec() {
        const link = document.createElement('a');
        link.href = './files/cv.pdf';
        link.download = 'cv.pdf';
        link.target = '_blank';
        link.click();
        return `Initiating download: <a href="./files/cv.pdf" target="_blank" class="term-link">cv.pdf</a>`;
      }
    },

    cv: {
      desc: 'alias for resumé',
      usage: 'cv',
      exec() {
        return commands.resume.exec();
      }
    },

    neofetch: {
      desc: 'display stylish system specifications and ASCII branding',
      usage: 'neofetch',
      exec() {
        const uptimeSec = Math.floor((Date.now() - startTime) / 1000);
        const mins = Math.floor(uptimeSec / 60);
        const secs = uptimeSec % 60;
        const uptimeStr = `${mins} mins, ${secs} secs`;

        const asciiLogo = `
   <span class="c-user">/\_/\</span>  
  <span class="c-user">( o.o )</span> 
   <span class="c-user">&gt; ^ &lt;</span>  
 <span class="c-path">/  -  \\</span> 
<span class="c-path">|  rsh  |</span>
<span class="c-path"> \\_____/</span> `;

        const info = `
<span class="c-accent ansi-bold">${escapeHTML(env.NAME)}</span> [<span class="c-user">${escapeHTML(currentIP)}@syzarn</span>]
-----------------------------------------------
<span class="c-user ansi-bold">Role</span>      : ${me.role}
<span class="c-user ansi-bold">Location</span>  : ${me.location}
<span class="c-user ansi-bold">Education</span> : ${cv.education[0].school} (B.Sc. Env Sci)
<span class="c-user ansi-bold">OS</span>        : GNU/Linux (Web-x86_64)
<span class="c-user ansi-bold">Kernel</span>    : 9.12.2-rsh
<span class="c-user ansi-bold">Uptime</span>    : ${uptimeStr}
<span class="c-user ansi-bold">Shell</span>     : ${env.SHELL} (rsh v2.5)
<span class="c-user ansi-bold">Theme</span>     : ${env.THEME}
<span class="c-user ansi-bold">Languages</span> : ${cv.languages.map(l => l.code).join(', ')}

<span style="color:#000000;background:#000000">██</span><span style="color:#ff5555;background:#ff5555">██</span><span style="color:#50fa7b;background:#50fa7b">██</span><span style="color:#f1fa8c;background:#f1fa8c">██</span><span style="color:#bd93f9;background:#bd93f9">██</span><span style="color:#ff79c6;background:#ff79c6">██</span><span style="color:#8be9fd;background:#8be9fd">██</span><span style="color:#f8f8f2;background:#f8f8f2">██</span>`;

        return `<div class="neofetch-container">
  <pre class="neofetch-logo">${asciiLogo}</pre>
  <div class="neofetch-info">${info}</div>
</div>`;
      }
    },

    fastfetch: {
      desc: 'alias for neofetch',
      usage: 'fastfetch',
      exec() {
        return commands.neofetch.exec();
      }
    },

    uname: {
      desc: 'print system information and kernel architecture',
      usage: 'uname [-a|-r|-m|-s|-n]',
      exec(args) {
        const flag = args[0] || '-s';
        if (flag === '-a') {
          return `Linux rsh 9.12.2-rsh #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux`;
        } else if (flag === '-r') {
          return `9.12.2-rsh`;
        } else if (flag === '-m') {
          return `x86_64`;
        } else if (flag === '-n') {
          return 'syzarn';
        }
        return `Linux`;
      }
    },

    uptime: {
      desc: 'tell how long the system has been running',
      usage: 'uptime',
      exec() {
        const totalSecs = Math.floor((Date.now() - startTime) / 1000);
        const hrs = Math.floor(totalSecs / 3600);
        const mins = Math.floor((totalSecs % 3600) / 60);
        const secs = totalSecs % 60;
        const now = new Date().toTimeString().split(' ')[0];
        return ` ${now} up ${hrs > 0 ? hrs + ' hr, ' : ''}${mins} min, ${secs} sec,  1 user,  load average: 0.08, 0.03, 0.01`;
      }
    },

    date: {
      desc: 'display current date and time with format options',
      usage: 'date [+FORMAT]',
      exec(args) {
        const now = new Date();
        if (args.length > 0 && args[0].startsWith('+')) {
          let fmt = args[0].substring(1);
          fmt = fmt.replace(/%Y/g, now.getFullYear());
          fmt = fmt.replace(/%m/g, String(now.getMonth() + 1).padStart(2, '0'));
          fmt = fmt.replace(/%d/g, String(now.getDate()).padStart(2, '0'));
          fmt = fmt.replace(/%H/g, String(now.getHours()).padStart(2, '0'));
          fmt = fmt.replace(/%M/g, String(now.getMinutes()).padStart(2, '0'));
          fmt = fmt.replace(/%S/g, String(now.getSeconds()).padStart(2, '0'));
          fmt = fmt.replace(/%A/g, now.toLocaleString('default', { weekday: 'long' }));
          fmt = fmt.replace(/%B/g, now.toLocaleString('default', { month: 'long' }));
          fmt = fmt.replace(/%Z/g, Intl.DateTimeFormat().resolvedOptions().timeZone);
          fmt = fmt.replace(/%%/g, '%');
          return fmt;
        }
        return now.toString();
      }
    },

    cal: {
      desc: 'display a formatted calendar with current day highlighted',
      usage: 'cal [month] [year]',
      exec(args) {
        const now = new Date();
        let month = now.getMonth();
        let year = now.getFullYear();

        if (args.length === 1 && !isNaN(parseInt(args[0], 10))) {
          year = parseInt(args[0], 10);
        } else if (args.length >= 2) {
          const m = parseInt(args[0], 10);
          const y = parseInt(args[1], 10);
          if (!isNaN(m) && m >= 1 && m <= 12) month = m - 1;
          if (!isNaN(y)) year = y;
        }

        const start = new Date(year, month, 1);
        const end = new Date(year, month + 1, 0);
        const monthName = start.toLocaleString('default', { month: 'long' });
        const title = `${monthName} ${year}`;
        const pad = Math.max(0, Math.floor((20 - title.length) / 2));

        let out = ' '.repeat(pad) + `<span class="c-accent ansi-bold">${escapeHTML(title)}</span>\n`;
        out += `<span class="c-dim">Su Mo Tu We Th Fr Sa</span>\n`;

        const offset = start.getDay();
        out += '   '.repeat(offset);

        const today = now.getDate();
        const isCurrentMonth = (month === now.getMonth() && year === now.getFullYear());

        for (let day = 1; day <= end.getDate(); day++) {
          const dayStr = String(day).padStart(2, ' ');
          if (isCurrentMonth && day === today) {
            out += `<span style="background:var(--prompt-user);color:var(--bg-color);font-weight:bold;">${dayStr}</span> `;
          } else {
            out += `${dayStr} `;
          }
          if ((day + offset) % 7 === 0) {
            out += '\n';
          }
        }
        return out.trimEnd();
      }
    },

    ls: {
      desc: 'list directory contents with metadata and flags',
      usage: 'ls [-a|-l|-la|-lh] [path]',
      exec(args) {
        let showAll = false;
        let longFormat = false;
        let targetPath = '.';

        for (const arg of args) {
          if (arg.startsWith('-')) {
            if (arg.includes('a')) showAll = true;
            if (arg.includes('l')) longFormat = true;
          } else {
            targetPath = arg;
          }
        }

        const resolved = resolvePath(pathStack, targetPath);
        if (!resolved) return `ls: cannot access '${targetPath}': no such file or directory`;
        if (resolved.node.type === 'file') {
          return resolved.name;
        }

        const entries = Object.keys(resolved.node.contents);
        const filtered = showAll ? ['.', '..', ...entries] : entries.filter(name => name.trim() !== '' && !name.startsWith('.'));

        if (filtered.length === 0) return '';

        if (longFormat) {
          let out = `<span class="c-dim">total ${filtered.length * 4}</span>\n`;
          for (const item of filtered) {
            let node = null;
            let isDir = false;
            let size = 4096;

            if (item === '.' || item === '..') {
              isDir = true;
            } else {
              node = resolved.node.contents[item];
              isDir = node && node.type === 'folder';
              size = isDir ? 4096 : (node.content ? node.content.length : 0);
            }

            const perms = isDir ? 'drwxr-xr-x' : '-rw-r--r--';
            const sizeStr = String(size).padStart(6, ' ');
            const dateStr = (node && node.date) ? node.date : (item === '.' ? (resolved.node.date || 'Nov 23 14:20') : 'Nov 23 14:20');

            let coloredName = item;
            if (isDir) {
              coloredName = `<span class="c-dir">${escapeHTML(item)}/</span>`;
            } else if (item.endsWith('.pdf')) {
              coloredName = `<span class="c-doc">${escapeHTML(item)}</span>`;
            } else if (item.endsWith('.url')) {
              coloredName = `<span class="c-link">${escapeHTML(item)}</span>`;
            } else if (item.endsWith('.flac') || item.endsWith('.mp3')) {
              coloredName = `<span class="c-accent">${escapeHTML(item)}</span>`;
            } else {
              coloredName = `<span class="c-file">${escapeHTML(item)}</span>`;
            }

            out += `<span class="c-dim">${perms} 1 ${env.USER} staff ${sizeStr} ${dateStr}</span> ${coloredName}\n`;
          }
          return out.trimEnd();
        }

        return filtered.map(item => {
          if (item === '.' || item === '..') return `<span class="c-dir">${item}</span>`;
          const node = resolved.node.contents[item];
          if (node && node.type === 'folder') return `<span class="c-dir">${escapeHTML(item)}/</span>`;
          if (item.endsWith('.pdf')) return `<span class="c-doc">${escapeHTML(item)}</span>`;
          if (item.endsWith('.url')) return `<span class="c-link">${escapeHTML(item)}</span>`;
          if (item.endsWith('.flac')) return `<span class="c-accent">${escapeHTML(item)}</span>`;
          return `<span class="c-file">${escapeHTML(item)}</span>`;
        }).join('  ');
      }
    },

    ll: {
      desc: 'alias for ls -la',
      usage: 'll [path]',
      exec(args) {
        return commands.ls.exec(['-la', ...args]);
      }
    },

    cd: {
      desc: 'change the current working directory',
      usage: 'cd [directory]',
      exec(args) {
        const target = args[0] || '~';
        const resolved = resolvePath(pathStack, target);

        if (!resolved) {
          return `cd: no such file or directory: ${target}`;
        }
        if (resolved.node.type === 'file') {
          return `cd: ${target}: not a directory`;
        }

        previousPathStack = [...pathStack];
        pathStack = resolved.path;
        updatePrompt();
        return '';
      }
    },

    pwd: {
      desc: 'print the current working directory',
      usage: 'pwd',
      exec() {
        if (pathStack.length === 1 && pathStack[0] === '~') {
          return `/home/${env.USER}`;
        }
        return `/home/${env.USER}/${pathStack.slice(1).join('/')}`;
      }
    },

    tree: {
      desc: 'list contents of directories in a tree-like format',
      usage: 'tree [path]',
      exec(args) {
        const target = args[0] || '.';
        const resolved = resolvePath(pathStack, target);
        if (!resolved || resolved.node.type !== 'folder') {
          return `tree: '${target}': no such directory`;
        }

        let totalDirs = 0;
        let totalFiles = 0;

        function buildTree(folderNode, prefix = '') {
          let str = '';
          const keys = Object.keys(folderNode.contents).filter(k => k.trim() !== '');
          keys.forEach((key, index) => {
            const isLast = index === keys.length - 1;
            const pointer = isLast ? '└── ' : '├── ';
            const childNode = folderNode.contents[key];

            if (childNode.type === 'folder') {
              totalDirs++;
              str += `${prefix}${pointer}<span class="c-dir">${escapeHTML(key)}/</span>\n`;
              str += buildTree(childNode, prefix + (isLast ? '    ' : '│   '));
            } else {
              totalFiles++;
              str += `${prefix}${pointer}<span class="c-file">${escapeHTML(key)}</span>\n`;
            }
          });
          return str;
        }

        let out = `<span class="c-dir">${escapeHTML(resolved.name)}</span>\n`;
        out += buildTree(resolved.node);
        out += `\n<span class="c-dim">${totalDirs} directories, ${totalFiles} files</span>`;
        return out;
      }
    },

    cat: {
      desc: 'concatenate files and print on standard output',
      usage: 'cat <file...>',
      exec(args, stdin) {
        if (args.length === 0 && stdin) return stdin;
        if (args.length === 0) return `cat: file name required`;

        const outputs = [];
        for (const fileName of args) {
          const resolved = resolvePath(pathStack, fileName);
          if (!resolved || resolved.node.type !== 'file') {
            outputs.push(`cat: ${fileName}: no such file`);
            continue;
          }

          if (fileName.endsWith('.pdf')) {
            const link = document.createElement('a');
            link.href = resolved.node.content || './files/cv.pdf';
            link.download = fileName;
            link.target = '_blank';
            link.click();
            outputs.push(`opening PDF: <a href="${link.href}" target="_blank" class="term-link">${fileName}</a>`);
          } else if (fileName.endsWith('.url')) {
            window.open(resolved.node.content, '_blank', 'noopener,noreferrer');
            outputs.push(`opening URL: <a href="${resolved.node.content}" target="_blank" class="term-link">${resolved.node.content}</a>`);
          } else if (fileName.endsWith('.flac') || fileName === 'tumi nai' || fileName.includes('tumi-nai')) {
            outputs.push(audioModule.play('tumi nai.flac'));
          } else {
            outputs.push(escapeHTML(resolved.node.content));
          }
        }
        return outputs.join('\n');
      }
    },

    head: {
      desc: 'output the first part of files',
      usage: 'head [-n lines] <file>',
      exec(args, stdin) {
        let count = 10;
        let fileName = '';

        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-n' && args[i + 1]) {
            count = parseInt(args[i + 1], 10) || 10;
            i++;
          } else if (args[i].startsWith('-') && !isNaN(parseInt(args[i].substring(1), 10))) {
            count = parseInt(args[i].substring(1), 10);
          } else {
            fileName = args[i];
          }
        }

        let content = stdin;
        if (fileName) {
          const resolved = resolvePath(pathStack, fileName);
          if (!resolved || resolved.node.type !== 'file') return `head: cannot open '${fileName}': No such file`;
          content = resolved.node.content;
        }

        if (!content) return '';
        const lines = content.split('\n');
        return lines.slice(0, count).join('\n');
      }
    },

    tail: {
      desc: 'output the last part of files',
      usage: 'tail [-n lines] <file>',
      exec(args, stdin) {
        let count = 10;
        let fileName = '';

        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-n' && args[i + 1]) {
            count = parseInt(args[i + 1], 10) || 10;
            i++;
          } else if (args[i].startsWith('-') && !isNaN(parseInt(args[i].substring(1), 10))) {
            count = parseInt(args[i].substring(1), 10);
          } else {
            fileName = args[i];
          }
        }

        let content = stdin;
        if (fileName) {
          const resolved = resolvePath(pathStack, fileName);
          if (!resolved || resolved.node.type !== 'file') return `tail: cannot open '${fileName}': no such file`;
          content = resolved.node.content;
        }

        if (!content) return '';
        const lines = content.split('\n');
        return lines.slice(-count).join('\n');
      }
    },

    touch: {
      desc: 'change file timestamps or create an empty file',
      usage: 'touch <file>',
      exec(args) {
        if (!args[0]) return `touch: missing file operand`;
        const fileName = args[0];
        const dir = resolvePath(pathStack, '.');
        if (!dir || dir.node.type !== 'folder') return `touch: cannot access current directory`;

        const now = new Date();
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const m = months[now.getMonth()];
        const d = String(now.getDate()).padStart(2, ' ');
        const t = now.toTimeString().substring(0, 5);
        const formattedDate = `${m} ${d} ${t}`;

        if (!dir.node.contents[fileName]) {
          dir.node.contents[fileName] = {
            type: 'file',
            content: '',
            date: formattedDate
          };
        } else {
          dir.node.contents[fileName].date = formattedDate;
        }
        return '';
      }
    },

    mkdir: {
      desc: 'create directories if they do not already exist',
      usage: 'mkdir [-p] <directory>',
      exec(args) {
        const dirName = args.filter(a => !a.startsWith('-'))[0];
        if (!dirName) return `mkdir: missing operand`;

        const dir = resolvePath(pathStack, '.');
        if (!dir || dir.node.type !== 'folder') return `mkdir: cannot access current directory`;

        if (dir.node.contents[dirName]) {
          return `mkdir: cannot create directory '${dirName}': File exists`;
        }

        const now = new Date();
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const m = months[now.getMonth()];
        const d = String(now.getDate()).padStart(2, ' ');
        const t = now.toTimeString().substring(0, 5);

        dir.node.contents[dirName] = {
          type: 'folder',
          contents: {},
          date: `${m} ${d} ${t}`
        };
        return '';
      }
    },

    rm: {
      desc: 'remove files or directories',
      usage: 'rm [-r|-f] <target>',
      exec(args) {
        const recursive = args.some(a => a.includes('r'));
        const target = args.filter(a => !a.startsWith('-'))[0];
        if (!target) return `rm: missing operand`;

        const resolved = resolvePath(pathStack, target);
        if (!resolved) return `rm: cannot remove '${target}': no such file or directory`;

        if (resolved.node.type === 'folder' && !recursive) {
          return `rm: cannot remove '${target}': is a directory (use -r)`;
        }

        const parent = getParentNode(resolved.path);
        if (parent && parent.contents) {
          delete parent.contents[resolved.name];
        }
        return '';
      }
    },

    cp: {
      desc: 'copy source file or directory to destination',
      usage: 'cp [-r] <source> <dest>',
      exec(args) {
        const cleanArgs = args.filter(a => !a.startsWith('-'));
        if (cleanArgs.length < 2) return `cp: missing file operand`;
        const [src, dest] = cleanArgs;

        const srcNode = resolvePath(pathStack, src);
        if (!srcNode) return `cp: cannot stat '${src}': no such file or directory`;

        const destDir = resolvePath(pathStack, dest);
        if (destDir && destDir.node.type === 'folder') {
          destDir.node.contents[srcNode.name] = JSON.parse(JSON.stringify(srcNode.node));
          return '';
        }

        const currentDir = resolvePath(pathStack, '.');
        currentDir.node.contents[dest] = JSON.parse(JSON.stringify(srcNode.node));
        return '';
      }
    },

    mv: {
      desc: 'move or rename files and directories',
      usage: 'mv <source> <dest>',
      exec(args) {
        const [src, dest] = args;
        if (!src || !dest) return `mv: missing operand`;

        const srcResolved = resolvePath(pathStack, src);
        if (!srcResolved) return `mv: cannot stat '${src}': no such file or directory`;

        const parent = getParentNode(srcResolved.path);
        if (parent && parent.contents) {
          delete parent.contents[srcResolved.name];
        }

        const currentDir = resolvePath(pathStack, '.');
        currentDir.node.contents[dest] = srcResolved.node;
        return '';
      }
    },

    echo: {
      desc: 'write arguments to standard output',
      usage: 'echo [text...]',
      exec(args, stdin) {
        let text = args.join(' ');
        text = text.replace(/\$([A-Z0-9_]+)/g, (_, key) => env[key] || '');
        return text;
      }
    },

    grep: {
      desc: 'search for patterns in file contents or piped text',
      usage: 'grep [-i] [-v] [-n] [-c] [-E|-F] <pattern> [file...]',
      exec(args, stdin) {
        let ignoreCase = false;
        let invert = false;
        let showLineNum = false;
        let countOnly = false;
        let fixed = false;
        let pattern = null;
        const fileNames = [];
        let optionsDone = false;

        for (const arg of args) {
          if (!optionsDone && arg === '--') {
            optionsDone = true;
          } else if (!optionsDone && pattern === null && /^-[a-zA-Z]+$/.test(arg)) {
            for (const f of arg.slice(1)) {
              if (f === 'i') ignoreCase = true;
              else if (f === 'v') invert = true;
              else if (f === 'n') showLineNum = true;
              else if (f === 'c') countOnly = true;
              else if (f === 'F') fixed = true;
              else if (f === 'E') fixed = false;
              else return `grep: invalid option -- '${escapeHTML(f)}'\nusage: ${escapeHTML(this.usage)}`;
            }
          } else if (pattern === null) {
            pattern = arg;
          } else {
            fileNames.push(arg);
          }
        }

        if (pattern === null) return `grep: pattern required\nusage: ${escapeHTML(this.usage)}`;

        let regex;
        try {
          const source = fixed ? pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : pattern;
          regex = new RegExp(source, ignoreCase ? 'i' : '');
        } catch (err) {
          return `grep: invalid pattern '${escapeHTML(pattern)}': ${escapeHTML(err.message)}`;
        }

        // Each source: { label, lines, escape }. File content is raw text and must be
        // escaped for display; piped stdin is already the previous stage's HTML output.
        const sources = [];
        if (fileNames.length) {
          for (const name of fileNames) {
            const resolved = resolvePath(pathStack, name);
            if (!resolved || resolved.node.type !== 'file') return `grep: ${escapeHTML(name)}: no such file`;
            sources.push({ label: name, lines: String(resolved.node.content || '').split('\n'), escape: true });
          }
        } else if (stdin !== null && stdin !== undefined) {
          sources.push({ label: null, lines: String(stdin).split('\n'), escape: false });
        } else {
          return `grep: no input (pipe text in or name a file)\nusage: ${escapeHTML(this.usage)}`;
        }

        const showLabel = sources.length > 1;
        const out = [];
        for (const src of sources) {
          let count = 0;
          src.lines.forEach((line, idx) => {
            if (regex.test(line) === invert) return;
            count++;
            if (countOnly) return;
            let text = src.escape ? escapeHTML(line) : line;
            if (showLineNum) text = `${idx + 1}:${text}`;
            if (showLabel) text = `${escapeHTML(src.label)}:${text}`;
            out.push(text);
          });
          if (countOnly) out.push(showLabel ? `${escapeHTML(src.label)}:${count}` : String(count));
        }

        return out.join('\n');
      }
    },

    wc: {
      desc: 'print newline, word, and byte counts',
      usage: 'wc [-l|-w|-c] [file]',
      exec(args, stdin) {
        const fileName = args.filter(a => !a.startsWith('-'))[0];
        let content = stdin;

        if (fileName) {
          const resolved = resolvePath(pathStack, fileName);
          if (!resolved || resolved.node.type !== 'file') return `wc: ${fileName}: No such file`;
          content = resolved.node.content;
        }

        if (content === undefined || content === null) return `wc: missing input`;

        const lines = content === '' ? 0 : content.split('\n').length;
        const words = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;
        const bytes = content.length;

        return `  ${lines}  ${words}  ${bytes} ${fileName || ''}`;
      }
    },

    find: {
      desc: 'search for files in a directory hierarchy',
      usage: 'find [path] [-name pattern]',
      exec(args) {
        let target = '.';
        let pattern = '';

        for (let i = 0; i < args.length; i++) {
          if (args[i] === '-name' && args[i + 1]) {
            pattern = args[i + 1].replace(/\*/g, '.*');
            i++;
          } else if (!args[i].startsWith('-')) {
            target = args[i];
          }
        }

        const resolved = resolvePath(pathStack, target);
        if (!resolved) return `find: '${target}': no such file or directory`;

        const results = [];
        const regex = pattern ? new RegExp(pattern) : null;

        function traverse(node, currentPath) {
          if (!regex || regex.test(node.name || '')) {
            results.push(currentPath);
          }
          if (node.type === 'folder' && node.contents) {
            for (const childName of Object.keys(node.contents)) {
              if (childName.trim() === '') continue;
              traverse({ ...node.contents[childName], name: childName }, `${currentPath}/${childName}`);
            }
          }
        }

        traverse({ ...resolved.node, name: resolved.name }, target);
        return results.join('\n');
      }
    },

    open: {
      desc: 'open a URL, file, or downloadable document',
      usage: 'open <target>',
      exec(args) {
        if (!args[0]) return `open: target required`;
        const target = args[0];

        if (target.startsWith('http://') || target.startsWith('https://')) {
          window.open(target, '_blank', 'noopener,noreferrer');
          return `opening: <a href="${escapeHTML(target)}" target="_blank" class="term-link">${escapeHTML(target)}</a>`;
        }

        if (target === 'textmanip' || target === 'text-manipulation' || target === 'workbench' || target === 'text-tools' || target === 'tools') {
          textManipWorkbench.open('count');
          return `<span class="c-accent">opened text manipulation workbench.</span>`;
        }

        if (Object.hasOwn(window.TextEngine.toolbox.tools, target) || target === 'unicode') {
          textManipWorkbench.open(target);
          return 'Opened ' + target + ' in the workbench.';
        }

        if (target === 'unicodemap' || target === 'unimap' || target === 'charmap') {
          textManipWorkbench.open('unicodemap');
          return `<span class="c-accent">opened Unicode character map (unimap) in text manipulation workbench.</span>`;
        }

        if (target === 'qr' || target === 'qrcode' || target === 'qrcodegen') {
          textManipWorkbench.open('qrcode');
          return `<span class="c-accent">opened QR code generator in text manipulation workbench.</span>`;
        }

        if (target === 'microqr' || target === 'mqr' || target === 'microqrcode' || target === 'uqr') {
          textManipWorkbench.open('qrcode');
          const typeSel = document.getElementById('tm-qr-type');
          if (typeSel) {
            typeSel.value = 'microqr';
            typeSel.dispatchEvent(new Event('change'));
          }
          return `<span class="c-accent">opened micro qr code generator in text manipulation workbench.</span>`;
        }

        if (target === 'rmqr' || target === 'rectmicroqr' || target === 'rectmicroqrcode' || target === 'rmqrcode' || target === 'rectangularmicroqrcode') {
          textManipWorkbench.open('qrcode');
          const typeSel = document.getElementById('tm-qr-type');
          if (typeSel) {
            typeSel.value = 'rmqr';
            typeSel.dispatchEvent(new Event('change'));
          }
          return `<span class="c-accent">opened rmqr code generator in text manipulation workbench.</span>`;
        }

        if (target === 'datamatrix' || target === 'dm') {
          textManipWorkbench.open('qrcode');
          const typeSel = document.getElementById('tm-qr-type');
          if (typeSel) {
            typeSel.value = 'datamatrix';
            typeSel.dispatchEvent(new Event('change'));
          }
          return `<span class="c-accent">opened data matrix generator in text manipulation workbench.</span>`;
        }

        if (target === 'aztec' || target === 'azteccode') {
          textManipWorkbench.open('qrcode');
          const typeSel = document.getElementById('tm-qr-type');
          if (typeSel) {
            typeSel.value = 'aztec';
            typeSel.dispatchEvent(new Event('change'));
          }
          return `<span class="c-accent">opened aztec code generator in text manipulation workbench.</span>`;
        }

        if (target === 'maxicode' || target === 'maxi') {
          textManipWorkbench.open('qrcode');
          const typeSel = document.getElementById('tm-qr-type');
          if (typeSel) {
            typeSel.value = 'maxicode';
            typeSel.dispatchEvent(new Event('change'));
          }
          return `<span class="c-accent">opened maxi code generator in text manipulation workbench.</span>`;
        }

        if (target === 'dotcode' || target === 'dot' || target === 'dot-code') {
          textManipWorkbench.open('qrcode');
          const typeSel = document.getElementById('tm-qr-type');
          if (typeSel) {
            typeSel.value = 'dotcode';
            typeSel.dispatchEvent(new Event('change'));
          }
          return `<span class="c-accent">opened dotcode generator in text manipulation workbench.</span>`;
        }

        if (target === 'hanxin' || target === 'hx' || target === 'han-xin' || target === 'hanxincode') {
          textManipWorkbench.open('qrcode');
          const typeSel = document.getElementById('tm-qr-type');
          if (typeSel) {
            typeSel.value = 'hanxin';
            typeSel.dispatchEvent(new Event('change'));
          }
          return `<span class="c-accent">opened han xin code generator in text manipulation workbench.</span>`;
        }

        if (target === 'mailmark' || target === 'mailmark2d' || target === 'cmdm') {
          textManipWorkbench.open('qrcode');
          const typeSel = document.getElementById('tm-qr-type');
          if (typeSel) {
            typeSel.value = 'mailmark';
            typeSel.dispatchEvent(new Event('change'));
          }
          return `<span class="c-accent">opened royal mail 2d mailmark generator in text manipulation workbench.</span>`;
        }

        if (target === 'mailmark4s' || target === 'mailmark4state') {
          textManipWorkbench.open('barcode');
          const fmtSel = document.getElementById('tm-bc-format');
          if (fmtSel) {
            fmtSel.value = 'mailmark4s';
            fmtSel.dispatchEvent(new Event('change'));
          }
          return `<span class="c-accent">opened royal mail mailmark 4-state generator in text manipulation workbench.</span>`;
        }

        if (target === 'barcode' || target === 'bc') {
          textManipWorkbench.open('barcode');
          return `<span class="c-accent">opened barcode generator in text manipulation workbench.</span>`;
        }

        if (target === 'pdf417') {
          textManipWorkbench.open('barcode');
          const fmtSel = document.getElementById('tm-bc-format');
          if (fmtSel) {
            fmtSel.value = 'pdf417';
            fmtSel.dispatchEvent(new Event('change'));
          }
          return `<span class="c-accent">opened PDF417 generator in text manipulation workbench.</span>`;
        }

        if (target === 'longs' || target === 'long-s' || target === 'archaic-s') {
          textManipWorkbench.open('longs');
          return `<span class="c-accent">opened long s (ſ) converter in text manipulation workbench.</span>`;
        }

        if (target === 'decayfmt' || target === 'idcy' || target === 'tdcy') {
          textManipWorkbench.open('decayfmt');
          return `<span class="c-accent">opened decayfmt simulator & decayer in text manipulation workbench.</span>`;
        }

        if (target === 'iconv' || target === 'charenc' || target === 'encoding' || target === 'charset') {
          textManipWorkbench.open('iconv');
          return `<span class="c-accent">opened character encoding converter in text manipulation workbench.</span>`;
        }

        if (target === 'url' || target === 'urlencode' || target === 'urldecode') {
          textManipWorkbench.open('url');
          return `<span class="c-accent">opened URL percent-encoding tool in text manipulation workbench.</span>`;
        }

        if (target === 'base64' || target === 'b64') {
          textManipWorkbench.open('base64');
          return `<span class="c-accent">opened base64 tool in text manipulation workbench.</span>`;
        }

        const resolved = resolvePath(pathStack, target);
        if (resolved && resolved.node.type === 'file') {
          return commands.cat.exec([target]);
        }
        return `open: cannot open '${target}'`;
      }
    },

    top: {
      desc: 'display simulated Linux processes and CPU utilization',
      usage: 'top',
      exec() {
        return `<span class="c-accent ansi-bold">Tasks: 41 total, 1 running, 40 sleeping, 0 stopped</span>
%Cpu(s): <span class="c-user">3.2 us</span>, <span class="c-path">1.1 sy</span>, <span class="c-dim">0.0 ni, 95.7 id</span>
MiB Mem : <span class="c-user">16384.0 total</span>, <span class="c-path">11240.2 free</span>, <span class="c-accent">5143.8 used</span>

<span class="c-dim">  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND</span>
    1 root      20   0  168540  12480   8420 S   0.0   0.1   0:01.42 systemd
  128 syzarn    20   0  784120  42100  28400 S   1.8   0.4   0:04.12 rsh-server
  256 syzarn    20   0  512400  68900  38120 S   2.4   0.6   0:12.30 web-engine
  480 syzarn    20   0   48200   6420   4100 R   0.8   0.1   0:00.08 top`;
      }
    },

    htop: {
      desc: 'alias for top',
      usage: 'htop',
      exec() {
        return commands.top.exec();
      }
    },

    ps: {
      desc: 'report a snapshot of the current processes',
      usage: 'ps [aux]',
      exec() {
        return `<span class="c-dim">USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND</span>
root         1  0.0  0.1 168540 12480 ?        Ss   12:00   0:01 /sbin/init
syzarn     128  0.2  0.4 784120 42100 pts/0    Ss   12:00   0:04 -rsh
syzarn     256  0.4  0.6 512400 68900 pts/0    S    12:00   0:12 node server.js
syzarn     780  0.0  0.1  18400  3200 pts/0    R+   12:05   0:00 ps aux`;
      }
    },

    free: {
      desc: 'display amount of free and used memory in the system',
      usage: 'free [-m|-h]',
      exec() {
        return `               total        used        free      shared  buff/cache   available
Mem:        16384000     5143800    11240200      124000     2840000    11000000
Swap:        4194304           0     4194304`;
      }
    },

    df: {
      desc: 'report file system disk space usage',
      usage: 'df [-h]',
      exec() {
        return `Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme0n1p2  468G   42G  403G  10% /
/dev/nvme0n1p1  512M   16M  496M   4% /boot/efi
tmpfs           7.8G  1.2M  7.8G   1% /run`;
      }
    },

    env: {
      desc: 'display environment variables',
      usage: 'env',
      exec() {
        return Object.entries(env)
          .map(([k, v]) => `<span class="c-user">${escapeHTML(k)}</span>=<span class="c-file">${escapeHTML(v)}</span>`)
          .join('\n');
      }
    },

    export: {
      desc: 'set or update an environment variable',
      usage: 'export KEY=VALUE',
      exec(args) {
        if (!args[0]) return commands.env.exec();
        const pair = args.join(' ');
        const idx = pair.indexOf('=');
        if (idx === -1) return `export: usage: export KEY=VALUE`;

        const key = pair.substring(0, idx).trim();
        const val = pair.substring(idx + 1).trim();
        env[key] = val;
        if (key === 'THEME') applyTheme(val);
        if (key === 'FONT') applyFont(val);
        updatePrompt();
        return '';
      }
    },

    hostname: {
      desc: 'show or change system hostname',
      usage: 'hostname [new-name]',
      exec(args) {
        if (args[0]) {
          env.HOSTNAME = args[0];
          updatePrompt();
          return '';
        }
        return env.HOSTNAME;
      }
    },

    ping: {
      desc: 'send simulated ICMP ECHO_REQUEST to network hosts',
      usage: 'ping <host>',
      exec(args) {
        const host = args[0] || 'github.com';
        const ip = (host === 'localhost' || host === '127.0.0.1') ? '127.0.0.1' : '140.82.121.4';

        let out = `PING ${host} (${ip}) 56(84) bytes of data.\n`;
        const latencies = [18.4, 21.2, 19.8, 20.5];
        latencies.forEach((ms, i) => {
          out += `64 bytes from ${ip}: icmp_seq=${i + 1} ttl=116 time=${ms} ms\n`;
        });
        out += `\n--- ${host} ping statistics ---\n`;
        out += `4 packets transmitted, 4 received, 0% packet loss, time 3004ms\n`;
        out += `rtt min/avg/max/mdev = 18.400/19.975/21.200/1.020 ms`;
        return out;
      }
    },

    curl: {
      desc: 'transfer data from or to a server / simulate web request',
      usage: 'curl [-I|-s] <url>',
      exec(args) {
        if (!args[0]) return `curl: try 'curl --help' or 'curl <url>'`;
        const url = args.filter(a => !a.startsWith('-'))[0];

        if (url.includes('ipify')) return JSON.stringify({ ip: currentIP });
        if (url.includes('wttr.in')) return commands.weather.exec([]);
        if (url.includes('github.com')) {
          return JSON.stringify({
            login: me.handle,
            name: me.name,
            bio: me.role,
            location: me.location,
            public_repos: me.publicRepos,
            status: 'online'
          }, null, 2);
        }

        return `HTTP/2 200 \ncontent-type: text/plain; charset=utf-8\nstatus: connected to ${escapeHTML(url)}`;
      }
    },

    wget: {
      desc: 'simulate downloading files through HTTP/HTTPS',
      usage: 'wget <url>',
      exec(args) {
        if (!args[0]) return `wget: missing URL`;
        const url = args[0];
        const filename = url.split('/').pop() || 'index.html';
        return `--2026-08-19 12:00:00--  ${escapeHTML(url)}
Resolving host... connected.
HTTP request sent, awaiting response... 200 OK
Length: 24300837 (23M) [application/octet-stream]
Saving to: '${escapeHTML(filename)}'

[================================================>] 100%  --.-KB/s  in 0.2s

Saved '${escapeHTML(filename)}'.`;
      }
    },

    weather: {
      desc: 'display weather forecast report for current or target city',
      usage: 'weather [city]',
      exec(args) {
        const city = args[0] || 'Dhaka';
        return `<span class="c-accent ansi-bold">Weather Forecast: ${escapeHTML(city)}</span>
┌──────────────┬──────────────┬──────────────┐
│   Morning    │     Noon     │   Evening    │
├──────────────┼──────────────┼──────────────┤
│  <span class="c-warn">☀︎ Sunny</span>     │  <span class="c-warn">☀︎ Clear</span>     │  <span class="c-path">☁︎ Light Breeze</span>│
│   28 °C      │   32 °C      │   27 °C      │
│  Humidity:65%│  Humidity:58%│  Humidity:72%│
└──────────────┴──────────────┴──────────────┘
<span class="c-dim">Wind: 12 km/h SW · Precipitation: 0% · UV Index: Moderate</span>`;
      }
    },

    wttr: {
      desc: 'alias for weather',
      usage: 'wttr [city]',
      exec(args) {
        return commands.weather.exec(args);
      }
    },

    ifconfig: {
      desc: 'display network interface configuration',
      usage: 'ifconfig',
      exec() {
        return `<span class="c-user">eth0:</span> flags=4163&lt;UP,BROADCAST,RUNNING,MULTICAST&gt;  mtu 1500
        inet ${currentIP}  netmask 255.255.255.0  broadcast 192.168.1.255
        ether 02:42:ac:11:00:02  txqueuelen 1000  (Ethernet)
        RX packets 142802  bytes 98124021 (98.1 MB)
        TX packets 112040  bytes 42109840 (42.1 MB)

<span class="c-user">lo:</span> flags=73&lt;UP,LOOPBACK,RUNNING&gt;  mtu 65536
        inet 127.0.0.1  netmask 255.0.0.0
        loop  txqueuelen 1000  (Local Loopback)`;
      }
    },

    ip: {
      desc: 'show IP routing and network addresses',
      usage: 'ip a',
      exec() {
        return commands.ifconfig.exec();
      }
    },

    nslookup: {
      desc: 'query Internet name servers interactively',
      usage: 'nslookup <domain>',
      exec(args) {
        const domain = args[0] || 'reform.gov.bd';
        return `Server:         1.1.1.1
Address:        1.1.1.1#53

Non-authoritative answer:
Name:   ${escapeHTML(domain)}
Address: 103.48.16.12`;
      }
    },

    gui: {
      desc: 'open the graphical version of this site',
      usage: 'gui',
      exec() {
        setTimeout(() => window.location.assign('gui/index.html'), 400);
        return `opening <a href="gui/index.html" class="term-link">gui</a>...`;
      }
    },

    theme: {
      desc: 'switch terminal color scheme (matrix, catppuccin, nord, dracula, gruvbox, cyberpunk, amber, monokai, light)',
      usage: 'theme [name]',
      exec(args) {
        const valid = window.SiteCommon.THEMES;
        if (!args[0]) {
          return `current theme: <span class="c-accent">${env.THEME}</span>\navailable themes: ${valid.join(', ')}\nusage: 'theme &lt;name&gt;'`;
        }
        const name = args[0].toLowerCase();
        if (applyTheme(name)) {
          return `Theme switched to: <span class="c-accent">${name}</span>`;
        }
        return `theme: invalid theme '${name}'. available: ${valid.join(', ')}`;
      }
    },

    font: {
      desc: 'switch terminal font (tx02, jetbrains, cartograph, system)',
      usage: 'font [name]',
      exec(args) {
        const valid = window.SiteCommon.FONTS;
        if (!args[0]) {
          return `current font: <span class="c-accent">${env.FONT}</span>\navailable fonts: ${valid.join(', ')}\nusage: 'font &lt;name&gt;'`;
        }
        const name = args[0].toLowerCase();
        if (applyFont(name)) {
          return `font family switched to: <span class="c-accent">${name}</span>`;
        }
        return `font: invalid font '${name}'. available: ${valid.join(', ')}`;
      }
    },

    music: {
      desc: 'terminal audio music player (play, pause, stop, status, vol)',
      usage: 'music [play|pause|stop|status|vol <0-100>]',
      exec(args) {
        const sub = args[0] ? args[0].toLowerCase() : 'play';
        if (sub === 'play') {
          return audioModule.play(args[1] || 'tumi nai.flac');
        } else if (sub === 'pause') {
          return audioModule.pause();
        } else if (sub === 'stop') {
          return audioModule.stop();
        } else if (sub === 'status') {
          return audioModule.status();
        } else if (sub === 'vol' || sub === 'volume') {
          return audioModule.setVolume(args[1]);
        }
        return `music: unknown action '${sub}'. usage: 'music [play|pause|stop|status|vol <0-100>]'`;
      }
    },

    play: {
      desc: 'alias for music play',
      usage: 'play [file]',
      exec(args) {
        return commands.music.exec(['play', ...args]);
      }
    },

    matrix: {
      desc: 'start digital matrix rain animation',
      usage: 'matrix',
      exec() {
        matrixModule.start();
        return '';
      }
    },

    snake: {
      desc: 'play ASCII snake game',
      usage: 'snake',
      exec() {
        snakeModule.start();
        return '';
      }
    },

    cowsay: {
      desc: 'an ASCII cow that speaks your mind',
      usage: 'cowsay [message...]',
      exec(args, stdin) {
        const msg = (args.length > 0 ? args.join(' ') : (stdin || "I'm not a donkey.")).trim();
        const len = msg.length;
        const border = '-'.repeat(len + 2);

        return ` ${border}
< ${escapeHTML(msg)} >
 ${border}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||`;
      }
    },

    fortune: {
      desc: 'print a random quote or aphorism',
      usage: 'fortune',
      exec() {
        const quotes = [
          `নানা মুনির নানা মত।\n<span class="c-dim">Many sages, many opinions.</span>`,
          `অল্প বিদ্যা ভয়ংকরী।\n<span class="c-dim">A little learning is a dangerous thing.</span>`,
          `সবুরে মেওয়া ফলে।\n<span class="c-dim">Patience bears fruit.</span>`,
          `দশের লাঠি একের বোঝা।\n<span class="c-dim">Ten people's sticks are one person's load.</span>`,
          `The Bengali script descends, through a chain of ancestors, from Brahmi.`,
          `Pāṇini described Sanskrit grammar in about four thousand short rules.`,
          `Sumerian outlived its speakers: scribes kept writing it for many centuries.`
        ];
        return quotes[Math.floor(Math.random() * quotes.length)];
      }
    },

    sl: {
      desc: 'steam locomotive ASCII train animation',
      usage: 'sl',
      exec() {
        return `
      ====        ________                ___________
  _D _|  |_______/        \\__I_I_____===__|_________|
   |(_)---  |   H\\________/ _____ \\   (|) |         |
   /     |  |   H  |  |   | |   | |       |_________|
  |      |  |   H  |__--------------------| [ANTAR] |
  | ________|___H__/__|_____/[][]~\\_______|_________|
  |/ |   |_____I_____I_____/_____\\_____I_____I_____I
__(@)(@)--------------------------------------(@)(@)__`;
      }
    },

    figlet: {
      desc: 'generate large ASCII banner text',
      usage: 'figlet [text...]',
      exec(args) {
        const text = args.join(' ') || 'ANTAR';
        return `
  ____  _   _ _____   _    ____  _   _ 
 / ___|| | | |__  /  / \\  |  _ \\| \\ | |
 \\___ \\| |_| | / /  / _ \\ | |_) |  \\| |
  ___) |  _  |/ /_ / ___ \\|  _ <| |\\  |
 |____/|_| |_/____/_/   \\_\\_| \\_\\_| \\_|
 >> Output for: ${escapeHTML(text)}`;
      }
    },

    sudo: {
      desc: 'execute a command with superuser privileges',
      usage: 'sudo <command>',
      exec(args) {
        const cmd = args.join(' ');
        if (!cmd) return `sudo: a command is required`;
        return `<span class="c-err">[sudo] password for ${env.USER}: </span>\n${env.USER} is not in the sudoers file. This incident will be reported.`;
      }
    },

    history: {
      desc: 'display the command history list',
      usage: 'history [-c]',
      exec(args) {
        if (args[0] === '-c') {
          commandHistory = [];
          try {
            localStorage.removeItem('syzarn_history');
          } catch (e) { }
          return `Command history cleared.`;
        }

        if (commandHistory.length === 0) return `History is empty.`;
        return commandHistory.map((cmd, i) => `<span class="c-dim">${String(i + 1).padStart(4, ' ')}</span>  ${escapeHTML(cmd)}`).join('\n');
      }
    },

    clear: {
      desc: 'clear the terminal screen',
      usage: 'clear',
      exec() {
        terminalHistory.innerHTML = '';
        return '';
      }
    },

    cls: {
      desc: 'alias for clear',
      usage: 'cls',
      exec() {
        return commands.clear.exec();
      }
    },

    reset: {
      desc: 'reset terminal state and restore default virtual filesystem',
      usage: 'reset',
      exec() {
        fileSystem = JSON.parse(JSON.stringify(defaultFileSystem));
        pathStack = ['~'];
        terminalHistory.innerHTML = '';
        updatePrompt();
        return `System reset. Virtual filesystem restored to factory state.`;
      }
    },

    reboot: {
      desc: 'reboot the web machine session',
      usage: 'reboot',
      exec() {
        terminalHistory.innerHTML = '<span class="c-accent">Rebooting pseudo machine...</span>';
        setTimeout(() => {
          commands.reset.exec();
          renderWelcomeBanner();
        }, 600);
        return '';
      }
    },

    exit: {
      desc: 'terminate the current shell session',
      usage: 'exit',
      exec() {
        terminalHistory.innerHTML += `<div class="output"><span class="c-err">Session terminated. Type 'reboot' or refresh page to restart.</span></div>`;
        hiddenInput.disabled = true;
        return '';
      }
    }
  };
  const toolbox = window.TextEngine.toolbox;
  for (const tool of Object.values(toolbox.tools)) {
    commands[tool.id] = {
      desc: tool.desc,
      usage: tool.cli + '  or  ' + tool.id + ' --ui',
      exec(args, stdin) {
        if (args[0] === '--ui' || (['ipa','hex','filetype','metadata','markdown','cuneiform','hieroglyph'].includes(tool.id) && !args.length && stdin == null)) {
          textManipWorkbench.open(tool.id, stdin ?? args.slice(1).join(' '));
          return 'Opened ' + tool.id + ' in the workbench.';
        }
        const read = values => extractTextInput(values, null, { literal: true }).text;
        const { text, opts } = toolbox.parse(tool.id, args, stdin, read);
        const result = toolbox.run(tool.id, text, opts);
        const output = value => {
          if (tool.id === 'metadata' && value.bytes) {
            // Terminal pipes carry text. Supply the edited file as hex, consumable by --format hex.
            return Array.from(value.bytes, b => b.toString(16).padStart(2, '0')).join('');
          }
          return typeof value === 'string' ? value : value.text;
        };
        return result instanceof Promise ? result.then(output) : output(result);
      }
    };
  }
  window.commands = commands;

  // Split a line into words, shell-style: whitespace separates words, and
  // '...' / "..." group text (quotes are removed, and may join a word, e.g.
  // --name="a b" -> `--name=a b`). An empty quoted string ("") is an empty arg.
  // A quote with no matching closing quote is kept as a literal character
  // (so `echo don't` prints "don't").
  function parseCommandLine(rawInput) {
    const tokens = [];
    let current = '';
    let inToken = false;
    let quote = null;
    for (let i = 0; i < rawInput.length; i++) {
      const ch = rawInput[i];
      if (quote) {
        if (ch === quote) quote = null;
        else current += ch;
      } else if ((ch === '"' || ch === "'") && rawInput.indexOf(ch, i + 1) !== -1) {
        quote = ch;
        inToken = true;
      } else if (/\s/.test(ch)) {
        if (inToken) {
          tokens.push(current);
          current = '';
          inToken = false;
        }
      } else {
        current += ch;
        inToken = true;
      }
    }
    if (inToken) tokens.push(current);
    return tokens;
  }

  // Split a command line into pipe stages and an optional trailing output
  // redirection, ignoring any '|' or '>' that appears inside quotes.
  function splitPipeline(line) {
    const stages = [];
    let current = '';
    let quote = null;
    let redirectMode = null;
    let redirectTarget = '';
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quote) {
        if (ch === quote) quote = null;
        current += ch;
      } else if ((ch === '"' || ch === "'") && line.indexOf(ch, i + 1) !== -1) {
        quote = ch;
        current += ch;
      } else if (ch === '|') {
        stages.push(current);
        current = '';
      } else if (ch === '>') {
        redirectMode = line[i + 1] === '>' ? '>>' : '>';
        redirectTarget = line.slice(i + redirectMode.length);
        break;
      } else {
        current += ch;
      }
    }
    stages.push(current);
    return {
      stages: stages.map(s => s.trim()).filter(Boolean),
      redirectMode,
      redirectTarget
    };
  }

  function executePipeline(pipelineString, render = false) {
    const { stages: pipeStages, redirectMode, redirectTarget } = splitPipeline(pipelineString);
    let redirectFile = null;

    if (redirectMode) {
      redirectFile = parseCommandLine(redirectTarget)[0];
      if (!redirectFile) {
        return `<span class="c-err">rsh: syntax error: missing file name after '${escapeHTML(redirectMode)}'</span>`;
      }
      if (redirectFile.includes('/')) {
        return `<span class="c-err">rsh: ${escapeHTML(redirectFile)}: redirection only supports files in the current directory</span>`;
      }
    }

    let plainText = false;
    // Resume the pipeline when an asynchronous tool finishes.
    function runStages(start, stageInput) {
      for (let i = start; i < pipeStages.length; i++) {
        const stageStr = pipeStages[i];
        const tokens = parseCommandLine(stageStr);
        if (tokens.length === 0) continue;

        const cmdName = tokens[0].toLowerCase();
        const args = tokens.slice(1);

        const cmdObj = commands[cmdName];
        if (!cmdObj) {
          return `<span class="c-err">${escapeHTML(cmdName)}: command not found. type 'help' for commands.</span>`;
        }

        try {
          const toolName = ['tools', 'textmanip', 'text-tools', 'tm'].includes(cmdName) ? args[0]?.toLowerCase() : cmdName;
          plainText = Object.hasOwn(toolbox.tools, toolName) || ['unicode', 'decrypt', 'binary', 'bin', 'base64', 'b64', 'iconv', 'seq', 'nl',
            'replace', 'wrap', 'rot13', 'caesar', 'punycode'].includes(cmdName);
          stageInput = cmdObj.exec(args, stageInput);
          if (stageInput instanceof Promise) {
            return stageInput.then(value => runStages(i + 1, value), err =>
              '<span class="c-err">' + escapeHTML(cmdName + ': ' + err.message) + '</span>');
          }
        } catch (err) {
          console.error(err);
          return `<span class="c-err">${escapeHTML(cmdName)}: execution error: ${escapeHTML(err.message)}</span>`;
        }
      }

      if (redirectFile && stageInput !== null && stageInput !== undefined) {
        const currentDir = resolvePath(pathStack, '.');
        if (currentDir && currentDir.node.type === 'folder') {
          const plainOutput = plainText ? String(stageInput) : String(stageInput).replace(/<[^>]*>/g, '');
          if (redirectMode === '>>' && currentDir.node.contents[redirectFile]) {
            currentDir.node.contents[redirectFile].content += '\n' + plainOutput;
          } else {
            currentDir.node.contents[redirectFile] = {
              type: 'file',
              content: plainOutput
            };
          }
          return '';
        }
      }

      return render && plainText ? escapeHTML(stageInput) : stageInput;
    }
    return runStages(0, null);
  }
  window.executePipeline = executePipeline;
  window.executeCommandLine = executePipeline;

  function showCommandOutput(command) {
    const display = output => {
      if (output != null && String(output).trim()) printOutput(output, true);
    };
    const result = executePipeline(command, true);
    if (result instanceof Promise) result.then(display);
    else display(result);
  }

  function updateInputDisplay() {
    cliText.textContent = currentInputBuffer;
    hiddenInput.value = currentInputBuffer;
  }

  function focusInput() {
    if (!hiddenInput.disabled) {
      hiddenInput.focus();
    }
  }

  function handleTabCompletion() {
    const text = currentInputBuffer;
    const tokens = text.split(/\s+/);
    const lastToken = tokens[tokens.length - 1] || '';

    if (tokens.length <= 1) {
      const allCmds = Object.keys(commands);
      const matches = allCmds.filter(c => c.startsWith(lastToken.toLowerCase()));

      if (matches.length === 1) {
        currentInputBuffer = matches[0] + ' ';
        cursorPosition = currentInputBuffer.length;
        updateInputDisplay();
      } else if (matches.length > 1) {
        printCommandLine(currentInputBuffer);
        printOutput(formatColumns(matches, 14));
      }
    } else {
      let dirPath = '.';
      let filePrefix = lastToken;

      if (lastToken.includes('/')) {
        const lastSlash = lastToken.lastIndexOf('/');
        dirPath = lastToken.substring(0, lastSlash) || '/';
        filePrefix = lastToken.substring(lastSlash + 1);
      }

      const resolved = resolvePath(pathStack, dirPath);
      if (resolved && resolved.node.type === 'folder') {
        const entries = Object.keys(resolved.node.contents).filter(k => k.trim() !== '');
        const matches = entries.filter(e => e.startsWith(filePrefix));

        if (matches.length === 1) {
          const matchedName = matches[0];
          const isDir = resolved.node.contents[matchedName].type === 'folder';
          const completion = (dirPath === '.' ? '' : dirPath + '/') + matchedName + (isDir ? '/' : ' ');
          tokens[tokens.length - 1] = completion;
          currentInputBuffer = tokens.join(' ');
          cursorPosition = currentInputBuffer.length;
          updateInputDisplay();
        } else if (matches.length > 1) {
          printCommandLine(currentInputBuffer);
          printOutput(formatColumns(matches, 16));
        }
      }
    }
  }

  hiddenInput.addEventListener('input', (e) => {
    currentInputBuffer = hiddenInput.value;
    cursorPosition = hiddenInput.selectionStart || currentInputBuffer.length;
    updateInputDisplay();
  });

  window.addEventListener('keydown', (e) => {
    if (activeInteractiveMode === 'snake') {
      snakeModule.handleKey(e);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      return;
    }

    if (activeInteractiveMode === 'textmanip') {
      if (e.key === 'Escape') {
        textManipWorkbench.close();
        e.preventDefault();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) {
        textManipWorkbench.toggleSidebar();
        e.preventDefault();
        return;
      }
      return;
    }

    if (activeInteractiveMode === 'matrix') {
      matrixModule.stop();
      e.preventDefault();
      return;
    }

    // Ignore standalone modifier keys so they don't trigger focusInput() or disrupt text selection
    if (['Control', 'Shift', 'Alt', 'Meta', 'CapsLock', 'AltGraph', 'NumLock', 'ScrollLock'].includes(e.key)) {
      return;
    }

    const selection = window.getSelection();
    const hasSelection = selection && selection.toString().length > 0;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      commands.clear.exec();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
      if (hasSelection) {
        return;
      }
      e.preventDefault();
      printCommandLine(currentInputBuffer + '^C');
      currentInputBuffer = '';
      historyIndex = -1;
      updateInputDisplay();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      currentInputBuffer = '';
      updateInputDisplay();
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
      focusInput();
      return;
    }

    if (e.ctrlKey && e.key === 'Insert') {
      if (hasSelection) {
        return;
      }
    }

    if (e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      handleTabCompletion();
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const rawCmd = currentInputBuffer.trim();
      const passwordCommand = /(?:^|\|)\s*(?:encrypt|decrypt)\s/i.test(rawCmd);
      printCommandLine(passwordCommand ? '[password command]' : currentInputBuffer);

      if (rawCmd) {
        if (!passwordCommand) commandHistory.push(rawCmd);
        if (commandHistory.length > 200) commandHistory.shift();
        try {
          localStorage.setItem('syzarn_history', JSON.stringify(commandHistory));
        } catch (err) { }
        historyIndex = -1;

        showCommandOutput(rawCmd);
      }

      currentInputBuffer = '';
      updateInputDisplay();
      focusInput();
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        if (historyIndex === -1) {
          historyIndex = commandHistory.length - 1;
        } else if (historyIndex > 0) {
          historyIndex--;
        }
        currentInputBuffer = commandHistory[historyIndex] || '';
        updateInputDisplay();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        if (historyIndex < commandHistory.length - 1) {
          historyIndex++;
          currentInputBuffer = commandHistory[historyIndex];
        } else {
          historyIndex = -1;
          currentInputBuffer = '';
        }
        updateInputDisplay();
      }
      return;
    }

    focusInput();
  });

  terminalContainer.addEventListener('click', (e) => {
    if (activeInteractiveMode) return;
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) return;
    if (e.target.tagName !== 'A' && e.target.tagName !== 'BUTTON') {
      focusInput();
    }
  });

  const mobileBar = document.getElementById('mobile-bar');
  if (mobileBar) {
    mobileBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.mob-btn');
      if (!btn) return;

      const key = btn.dataset.key;
      const cmd = btn.dataset.cmd;

      if (key === 'Tab') {
        handleTabCompletion();
      } else if (key === 'ArrowUp') {
        if (commandHistory.length > 0) {
          if (historyIndex === -1) historyIndex = commandHistory.length - 1;
          else if (historyIndex > 0) historyIndex--;
          currentInputBuffer = commandHistory[historyIndex] || '';
          updateInputDisplay();
        }
      } else if (key === 'ArrowDown') {
        if (historyIndex !== -1) {
          if (historyIndex < commandHistory.length - 1) {
            historyIndex++;
            currentInputBuffer = commandHistory[historyIndex];
          } else {
            historyIndex = -1;
            currentInputBuffer = '';
          }
          updateInputDisplay();
        }
      } else if (cmd) {
        currentInputBuffer = cmd;
        printCommandLine(cmd);
        commandHistory.push(cmd);
        showCommandOutput(cmd);
        currentInputBuffer = '';
        updateInputDisplay();
      }
      focusInput();
    });
  }

  function renderWelcomeBanner() {
    bannerEl.innerHTML = `type 'help' for commands.<br>quick: 'cv', 'tools', 'experience', 'works', 'languages', 'projects', 'skills'`;
  }

  window.addEventListener('DOMContentLoaded', () => {
    renderWelcomeBanner();
    updatePrompt();
    updateInputDisplay();
    focusInput();
  });

  window.addEventListener('load', () => {
    focusInput();
  });

})();
