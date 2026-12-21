/*
 * CV content: the one place to edit it. The terminal builds both its virtual files
 * (cat about/bio.txt) and its commands (about, experience, ...) from this data.
 *
 * Where a file and its command have always been worded differently, the command
 * wording is the main field and the file wording sits under `file` beside it.
 * To use one wording in both places, delete the `file` entry.
 */
(function (root) {
  'use strict';

  const content = {
    profile: {
      name: 'Soaib Islam Antar',
      handle: 'syzarn',
      role: 'Interdisciplinary Researcher & Developer',
      location: 'Mirpur, Dhaka, Bangladesh',
      email: 'soaibislamantar@gmail.com',
      phone: '+880 1887-454935',
      linkedin: 'https://www.linkedin.com/in/shoaib-islam-antor',
      github: 'https://github.com/syzarn',
      publicRepos: 7,
      cv: 'files/cv.pdf',
      summary: 'Interdisciplinary researcher, translator and developer working across historical linguistics, political history and Bengali language technology.',
      about: 'I read across languages and scripts, from classical philology to the day’s news, and turn dense or scattered material into clear, accurate writing. I translate between Bengali and English with close attention to terminology and tone. When work is too repetitive or too large to do by hand, I write the tools for it, from text-processing scripts to full web applications.'
    },

    interests: [
      'Historical Linguistics & Classical Philology (Indo-Aryan, Semitic, Ancient Near Eastern)',
      'Onomastics, Etymology & Writing Systems',
      'Translation between Bengali & English, especially Political & Historical Writing',
      'Political History & Archival Editorial Research',
      'Bengali Language Technology: Encoding, Fonts & Text Processing',
      'Environmental Sciences & Ecological Modeling'
    ],

    education: [
      {
        school: 'Jahangirnagar University', place: 'Savar, Dhaka',
        degree: 'Bachelor of Science (Honours) – Environmental Sciences',
        duration: '2022 – 2027 (expected)'
      },
      {
        school: 'Agargaon Taltola Government Colony High School & College', place: 'Dhaka',
        degree: 'Higher Secondary Certificate (HSC) – Science',
        result: 'GPA 5.00 / 5.00', duration: '2019 – 2022'
      },
      {
        school: 'Monipur High School & College', place: 'Dhaka',
        degree: 'Secondary School Certificate (SSC) – Science',
        result: 'GPA 4.89 / 5.00', duration: '2009 – 2019'
      }
    ],

    // `cell` is the glyph padded for the terminal table.
    languages: [
      { code: 'BN', glyph: 'স', cell: '  স  ', name: 'Bengali', level: 'Native [Reading, Writing, Speaking, Listening]', file: { label: 'Bengali (স)' } },
      { code: 'EN', glyph: 'W', cell: '  W  ', name: 'English', level: 'Fluent [Reading, Writing, Speaking, Listening]', file: { label: 'English (W)' } },
      { code: 'HI', glyph: 'खڑ', cell: ' खڑ ', name: 'Hindustani', level: 'Fluent [Reading, Writing, Speaking, Listening]', file: { label: 'Hindustani (खڑ)' } },
      { code: 'SA', glyph: '𑀱', cell: ' 𑀱 ', name: 'Sanskrit (Vedic/Classical)', level: 'Literary Philology [Reading, Writing]', file: { label: 'Sanskrit (𑀱 - Vedic/Classical)', level: 'Reading & Writing [R/W]' } },
      { code: 'AR', glyph: 'ض', cell: '  ض  ', name: 'Arabic (Classical)', level: 'Literary Philology [Reading, Writing]', file: { label: 'Arabic (ض - Classical)', level: 'Reading & Writing [R/W]' } },
      { code: 'HE', glyph: 'ש', cell: '  ש  ', name: 'Hebrew (Biblical)', level: 'Literary Philology [Reading, Writing]', file: { label: 'Hebrew (ש - Biblical)', level: 'Reading & Writing [R/W]' } },
      { code: 'FA', glyph: 'ژ', cell: '  ژ  ', name: 'Persian', level: 'Textual Reading [Reading]', file: { label: 'Persian (ژ)', level: 'Reading [R]' } },
      { code: 'DE', glyph: 'Ü', cell: '  Ü  ', name: 'Deutsch (German)', level: 'Elementary [A1]', file: { label: 'German / Deutsch (Ü)' } },
      { code: 'SUX', glyph: '𒀳', cell: ' 𒀳 ', name: 'Sumerian', level: 'Cuneiform Inscriptions [Reading]', file: { label: 'Sumerian (𒀳)', level: 'Cuneiform Philological Reading [R]' } }
    ],

    // Each entry is also a file in the terminal's experience/ folder.
    experience: [
      {
        id: 'brac-microfinance', modified: 'Nov  1 09:00',
        org: 'BRAC Microfinance', role: 'Research Fellow (Implementation) [Part-time]',
        duration: 'November 2026 – Present',
        bullets: [
          'Conduct household surveys, structured interviews and field data collection on digital tools for the Research & Insight unit.',
          'Follow research protocols and guidelines to keep data accurate, high quality and ethically compliant.',
          'Engage respectfully with community members, report progress regularly to the research team, and apply BRAC’s safeguarding standards in the field.'
        ]
      },
      {
        id: 'sarangsho', modified: 'Oct 25 11:10', org: 'Sarangsho (Dhaka)', role: 'Research Intern',
        duration: 'June 2026 – September 2026',
        bullets: [
          'Monitored 2,000+ global sources to rapidly publish exclusive Bengali-language news summaries within hours of breaking events.',
          'Synthesized comprehensive, 360-degree general knowledge modules on current affairs.',
          'Awarded internal "Researcher of the Month" for three consecutive months.'
        ],
        highlight: '"Researcher of the Month"'
      },
      {
        id: 'aditto-prokash', modified: 'Sep 28 09:30', org: 'Aditto Prokash (Dhaka)', role: 'Intern → Research & Development Officer',
        duration: 'June 2025 – May 2026',
        bullets: [
          'Conducted cross-disciplinary research and contributed to the translation of major academic works.',
          'Developed internal tools and streamlined digital workflows to optimize editorial operations and drive unprecedented audience growth.'
        ]
      },
      {
        id: 'panjeree', modified: 'Jan 12 10:14', org: 'Panjeree Publications Limited (Dhaka)', role: 'Writer (Bengali) [Freelance]',
        duration: 'Sept 2025 – Dec 2025',
        bullets: [
          'Authored, refined, and meticulously copy-edited articles to ensure strict linguistic precision, factual consistency, and alignment with overarching publication standards.'
        ],
        file: {
          duration: 'September 2025 – December 2025',
          bullets: [
            "Authored, refined, and meticulously copy-edited articles to ensure strict linguistic precision, factual consistency, and alignment with the publication's overarching tone and editorial standards."
          ]
        }
      },
      {
        id: 'synergy', modified: 'Jan 28 16:45', org: 'Synergy Business Solutions (Dhaka)', role: 'Outbound Sales Specialist',
        duration: 'June 2025',
        bullets: [
          'Consistently achieved weekly sales targets by executing high-volume outbound calls to qualify leads and utilizing CRM tools to optimize conversion.'
        ],
        file: {
          role: 'Outbound Sales Specialist (Night Shift)',
          bullets: [
            'Consistently achieved weekly sales targets by executing high-volume outbound calls to qualify leads.',
            'Leveraged CRM tools to track client interactions and optimize conversion strategies.'
          ]
        }
      }
    ],

    // Order here is the order shown. Each entry is also a file in the terminal's
    // projects/ folder; `modified` is the date `ls -l` shows for it.
    projects: [
      {
        id: 'reform-guide', modified: 'Feb  4 11:20',
        title: 'Reform Commission Reports Guide', url: 'https://reform.gov.bd',
        role: 'Project Lead (Technical)', duration: 'July 2025 – September 2025', supervisor: 'Professor Ali Riaz',
        bullets: [
          'Led the design and development of the chatbot, executing the core work that enabled the Commission’s digitalisation and improved public access to archival reports.',
          'Directed research, content structuring, and system implementation, ensuring the tool’s accuracy, usability, and reliability across the Commission’s reform reports.'
        ]
      },
      {
        id: 'pratna', modified: 'Jun  6 21:40',
        title: 'প্রত্ন (Pratna): Names, Texts & Scripts', url: 'https://pratna.vercel.app',
        stack: 'Next.js, React, TypeScript, Tailwind CSS',
        bullets: [
          'Bengali/English etymological dictionary of Bengali and South Asian personal names, with confidence scores computed from the recorded evidence.',
          'A searchable library of classical texts, and Unicode tools: a character map, Han character study, a cuneiform converter and a text inspector.'
        ]
      },
      {
        id: 'tekaxchg', modified: 'Jun  4 06:15',
        title: 'ট্যাকা এক্সচেঞ্জ: Foreign Payment Calculator', url: 'https://tekaxchg.github.io/',
        stack: 'Astro, React, TypeScript, Python, GitHub Actions',
        bullets: [
          'Estimates the taka cost of a foreign-currency card payment, showing every fee and tax line separately and marking what is unknown.',
          'A scheduled Python collector reads banks’ published rate sheets and validates them before they are published.'
        ],
        source: 'https://github.com/tekaxchg/tekaxchg.github.io'
      },
      {
        id: 'cli-ui', modified: 'Apr  8 09:40',
        title: 'Pseudo Linux Shell Portfolio (This Site)',
        stack: 'Vanilla JavaScript, HTML5, CSS3 Custom Properties',
        bullets: [
          'A browser shell with a virtual filesystem, pipes and redirections, plus a graphical view of the same content.',
          'Includes a text workbench: Unicode, encoding and Bijoy conversion tools, and a JSON map difference checker.'
        ],
        source: 'https://github.com/syzarn/syzarn.github.io'
      },
      {
        id: 'mjcdi', modified: 'May 12 14:10',
        title: 'MJcdi: Bijoy to Unicode PDF Converter (Beta)',
        stack: 'Node.js, JavaScript',
        bullets: ['Command-line tool that extracts Bijoy (ANSI) Bengali text from PDFs and converts it to Unicode.'],
        source: 'https://github.com/syzarn/mjcdi_beta'
      }
    ],

    works: [
      {
        id: 'political-history', kind: 'Book Title', title: 'বাংলাদেশ: স্বাধীনতা-উত্তর রাজনীতির ইতিহাস',
        original: 'Bangladesh: A Political History Since Independence', author: 'Ali Riaz',
        role: 'Co-Translator', direction: 'EN → BN', date: 'January 2025'
      },
      {
        id: 'july-national-charter', kind: 'Document', title: 'July National Charter 2025: Pathway to the Future',
        original: 'জুলাই জাতীয় সনদ ২০২৫: ভবিষ্যতের পথরেখা', author: 'NCC',
        role: 'Co-Translator', direction: 'BN → EN', date: 'October 2025'
      },
      {
        id: 'looking-back', kind: 'Book Title', title: 'Looking Back',
        original: 'ফিরে দেখা', author: 'Nurjahan Begum',
        role: 'Co-Translator', direction: 'BN → EN', date: 'January 2026'
      }
    ],

    skills: {
      programming: ['Python', 'HTML', 'CSS', 'JavaScript', 'TypeScript'],
      frameworks: ['React', 'Next.js', 'Astro', 'Tailwind CSS', 'Node.js', 'PyTorch'],
      libraries: ['NumPy', 'OpenCV'],
      devops: ['Git', 'GitHub', 'Docker', 'MS Office', 'AI/ML Tooling'],
      research: ['Data Analysis', 'Linguistic Analysis', 'Archival Research', 'Research Design'],
      professional: ['Graphic Design', 'Financial Modelling', 'Data Entry', 'Critical Thinking', 'Academic Writing', 'Multilingual Translation'],
      file: {
        research: [
          'Data Analysis & Processing',
          'Historical & Linguistic Analysis',
          'Archival Research & Document Synthesis',
          'Research Design & Epistemological Frameworks',
          'Financial Modelling & Workflow Digitalization'
        ],
        professional: [
          'Critical Thinking & Complex Problem Solving',
          'Academic & Cross-Disciplinary Writing',
          'Multilingual Translation & Copy-Editing',
          'Graphic Design & Media Presentation',
          'Effective Technical & Stakeholder Communication'
        ]
      }
    },

    reference: {
      name: 'Ali Riaz, PhD',
      title: 'Distinguished Professor of Political Science',
      department: 'Department of Politics and Government',
      institution: 'Illinois State University, USA',
      // the referee's own email and phone are deliberately not published
      contactNote: 'Contact details available on request'
    }
  };

  root.SiteContent = content;
  if (typeof module === 'object' && module.exports) module.exports = content;
})(typeof window !== 'undefined' ? window : this);
