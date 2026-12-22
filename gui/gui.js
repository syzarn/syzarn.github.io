/*
 * The graphical version of the site. Renders the CV from js/content.js, one section
 * at a time, chosen by the URL hash (/gui/#experience). Wording follows the
 * terminal commands of the same names.
 */
(function () {
  'use strict';

  const { escapeHTML: esc, THEMES, FONTS, applyTheme, applyFont, savedTheme, savedFont } = window.SiteCommon;
  const cv = window.SiteContent;
  const me = cv.profile;

  const $ = (id) => document.getElementById(id);
  const link = (href, text) => `<a class="term-link" href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
  const mail = (address) => `<a class="term-link" href="mailto:${esc(address)}">${esc(address)}</a>`;
  const bullets = (items) => items.length ? `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>` : '';
  // label/value rows; rows without a value are left out
  const facts = (rows) => `<dl class="gui-facts">${rows.filter(r => r[1]).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const card = (title, body) => `<section class="gui-card"><h2>${title}</h2>${body}</section>`;
  const experienceLogos = {
    'brac-microfinance': 'brac-white.svg',
    sarangsho: 'sarangsho-white.svg',
    'aditto-prokash': 'aditto-sun-white.svg',
    panjeree: 'panjeree-white.svg',
    synergy: 'synergy-white.svg'
  };

  const SECTIONS = {
    about: {
      title: () => `${me.name.toUpperCase()} (${me.handle})`,
      body: () => facts([
        ['location', esc(me.location)],
        ['contact', `${mail(me.email)} | ${esc(me.phone)}`],
        ['linkedin', link(me.linkedin, me.linkedin.split('/').pop())]
      ])
        + `<p>${esc(me.summary)} ${esc(me.about)}</p>`
        + card('research & professional focus', bullets(cv.interests.map(esc)))
    },

    experience: {
      title: () => 'PROFESSIONAL & RESEARCH EXPERIENCE',
      body: () => cv.experience.map(x => {
        const logo = experienceLogos[x.id];
        const heading = `<div class="gui-experience-heading">${logo
          ? `<img class="gui-experience-logo" src="logos/${logo}" alt="" width="44" height="44" loading="lazy">`
          : ''}<h2>${esc(x.org)}</h2></div>`;
        return `<section class="gui-card gui-experience-card">${heading}`
          + `<p class="gui-meta"><span class="c-path">${esc(x.role)}</span> <span>[${esc(x.duration)}]</span></p>`
          + bullets(x.bullets.map(b => x.highlight
            ? esc(b).replace(esc(x.highlight), `<span class="c-accent">${esc(x.highlight)}</span>`)
            : esc(b)))
          + '</section>';
      }).join('')
    },

    projects: {
      title: () => 'KEY PROJECTS & TECHNICAL SYSTEMS',
      body: () => cv.projects.map(p => card(esc(p.title),
        facts([
          ['url', p.url && link(p.url, p.url)],
          ['role', p.role && `<span class="c-path">${esc(p.role)}</span> [${esc(p.duration)}]`],
          ['supervisor', p.supervisor && `<span class="c-accent">${esc(p.supervisor)}</span>`],
          ['stack', p.stack && esc(p.stack)],
          ['source', p.source && link(p.source, p.source)]
        ])
        + bullets(p.bullets.map(esc))
      )).join('')
    },

    works: {
      title: () => 'BODY OF WORKS & ACADEMIC TRANSLATIONS',
      body: () => cv.works.map(w => card(`${esc(w.title)} <span class="gui-by">(by ${esc(w.author)})</span>`,
        `<p><span class="c-path">${esc(w.role)}</span> [Translation of '${esc(w.original)}']</p>`
        + `<p>Direction: <span class="c-doc">[${esc(w.direction)}]</span> | Published: ${esc(w.date)}</p>`
      )).join('')
    },

    skills: {
      title: () => 'COMPREHENSIVE SKILLS PROFILE',
      body: () => {
        const s = cv.skills;
        return [
          ['programming languages', s.programming],
          ['frameworks & libs', s.frameworks.concat(s.libraries)],
          ['devops & tools', s.devops],
          ['research & analytics', s.research],
          ['professional & soft', s.professional]
        ].map(([label, items]) => card(label,
          `<ul class="gui-tags">${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`)).join('');
      }
    },

    languages: {
      title: () => 'LINGUISTIC MATRIX & CLASSICAL PHILOLOGY',
      body: () => `<table class="gui-table">
          <thead><tr><th scope="col">glyph</th><th scope="col">language</th><th scope="col">proficiency level</th></tr></thead>
          <tbody>${cv.languages.map(l =>
        `<tr><td class="c-accent gui-glyph">${esc(l.glyph)}</td><td>${esc(l.name)}</td><td>${esc(l.level)}</td></tr>`).join('')}</tbody>
        </table>
        <p class="c-dim">*Self-assessed philological &amp; linguistic competence.</p>`
    },

    education: {
      title: () => 'EDUCATION & ACADEMIC CREDENTIALS',
      body: () => cv.education.map(e => card(`${esc(e.school)} (${esc(e.place)})`,
        `<p class="c-path">${esc(e.degree)}</p>`
        + `<p>${e.result ? `Result: <span class="c-accent">${esc(e.result)}</span> | ` : ''}Duration: ${esc(e.duration)}</p>`
      )).join('')
    },

    contact: {
      title: () => `CONNECT WITH ${me.name.toUpperCase()} (${me.handle})`,
      body: () => {
        const r = cv.reference;
        return facts([
          ['location', esc(me.location)],
          ['email', mail(me.email)],
          ['phone', esc(me.phone)],
          ['linkedin', link(me.linkedin, me.linkedin)],
          ['github', link(me.github, me.github)]
        ])
          + card('academic & professional reference',
            `<p class="c-user ansi-bold">${esc(r.name)}</p>`
            + `<p>${esc(r.title)}<br>${esc(r.department)}<br><span class="c-path">${esc(r.institution)}</span></p>`
            + `<p><span class="c-dim">${esc(r.contactNote)}:</span> ${mail(me.email)}</p>`);
      }
    }
  };

  const DEFAULT_SECTION = 'about';
  const nav = $('gui-nav');
  const main = $('gui-main');
  const menu = $('gui-menu');

  nav.innerHTML = `<div class="gui-nav-title">profile</div>`
    + Object.keys(SECTIONS).map(id => `<a href="#${id}" data-section="${id}">${id}</a>`).join('')
    + '<div class="gui-nav-title gui-utilities">workbench</div><a href="#tools" data-section="tools">tools</a>';

  function setDrawer(open) {
    document.body.classList.toggle('gui-drawer-open', open);
    menu.setAttribute('aria-expanded', String(open));
  }

  function show() {
    const wanted = location.hash.slice(1).toLowerCase();
    const tools = wanted === 'tools' || wanted.startsWith('tools/');
    const id = tools ? 'tools' : Object.hasOwn(SECTIONS, wanted) ? wanted : DEFAULT_SECTION;
    window.GuiTools.leave();
    for (const a of nav.querySelectorAll('a')) {
      if (a.dataset.section === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    $('gui-path').textContent = `~/${id}`;
    document.title = `rsh · ${id}`;
    setDrawer(false);
    if (tools) {
      window.GuiTools.show(wanted.slice(6));
    } else {
      const section = SECTIONS[id];
      main.innerHTML = `<article class="gui-page" data-section="${id}"><h1>${esc(section.title())}</h1>${section.body()}</article>`;
      main.scrollTop = 0;
    }
  }

  // theme and font pickers, starting from what the terminal last used
  function picker(select, names, saved, fallback, apply) {
    select.innerHTML = names.map(n => `<option value="${n}">${n}</option>`).join('');
    const sync = () => {
      const stored = saved();
      select.value = names.includes(stored) ? stored : fallback;
      apply(select.value);
    };
    sync();
    select.addEventListener('change', () => apply(select.value));
    return sync;
  }

  const syncTheme = picker($('gui-theme'), THEMES, savedTheme, 'matrix', applyTheme);
  const syncFont = picker($('gui-font'), FONTS, savedFont, 'tx02', applyFont);
  // a change made in another tab, or in the terminal before pressing back
  window.addEventListener('storage', () => { syncTheme(); syncFont(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) { syncTheme(); syncFont(); } });

  $('gui-name').textContent = me.name;
  $('gui-cv').href = `../${me.cv}`;

  menu.addEventListener('click', () => setDrawer(!document.body.classList.contains('gui-drawer-open')));
  $('gui-backdrop').addEventListener('click', () => setDrawer(false));
  // choosing the section already shown does not change the hash
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setDrawer(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setDrawer(false); });
  window.addEventListener('hashchange', () => { show(); main.focus({ preventScroll: true }); });

  show();
})();
