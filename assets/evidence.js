/* LAE evidence-desk presentation layer.
   Progressive enhancement for LAE-Web's six evidence pages only:
   news, tracker, industry, landscape, usecases, dates. Never glossary.
   Reads the existing markup only; moves existing nodes, never rewrites text.
   If the expected structure is missing, the item or page is left as published. */
(() => {
  'use strict';
  const PAGES = ['news', 'tracker', 'industry', 'landscape', 'usecases', 'dates'];
  const page = document.documentElement.dataset.page;
  if (!PAGES.includes(page)) return;

  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const ui = n => { n.dataset.evUi = '1'; return n; };
  const hashOf = a => { const h = a && a.getAttribute('href') || ''; const i = h.indexOf('#'); return i < 0 ? '' : decodeURIComponent(h.slice(i + 1)); };
  const norm = s => (s || '').replace(/\s+/g, ' ').trim();
  const headingText = h => { const c = h.cloneNode(true); c.querySelectorAll('.anchorjs-link').forEach(a => a.remove()); return norm(c.textContent); };
  const headingId = h => h.id || h.dataset.anchorId || '';

  /* ---------- shared: clamp a block to a few lines with a toggle ---------- */
  const clampers = [];
  function makeClamp(host, nodes, labelMore, labelLess, lines) {
    nodes = nodes.filter(n => n.nodeType !== 3 || norm(n.nodeValue));
    if (!nodes.length) return null;
    const box = el('div', 'ev-clamp');
    nodes[0].before(box);
    nodes.forEach(n => box.append(n));
    const btn = ui(el('button', 'ev-more'));
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    box.after(btn);
    const c = { box, btn, labelMore, labelLess, lines: lines || 4, expanded: false, needed: false };
    btn.addEventListener('click', () => { c.expanded = !c.expanded; applyClamp(c); });
    clampers.push(c);
    return c;
  }
  function applyClamp(c) {
    c.box.classList.remove('is-clamped');
    c.box.style.maxHeight = '';
    const lh = parseFloat(getComputedStyle(c.box).lineHeight) || 24;
    const limit = lh * c.lines;
    c.needed = c.box.scrollHeight > limit + lh * 0.9;
    if (!c.needed) { c.btn.hidden = true; c.expanded = false; return; }
    c.btn.hidden = false;
    if (c.expanded) { c.btn.textContent = c.labelLess; c.btn.setAttribute('aria-expanded', 'true'); }
    else {
      c.box.style.maxHeight = limit + 'px';
      c.box.classList.add('is-clamped');
      c.btn.textContent = c.labelMore;
      c.btn.setAttribute('aria-expanded', 'false');
    }
  }
  const reclampAll = () => clampers.forEach(applyClamp);
  function expandClampAround(t) {
    clampers.forEach(c => { if (!c.expanded && c.needed && (c.box.contains(t) || c.box === t)) { c.expanded = true; applyClamp(c); } });
  }

  /* ---------- shared: overview cards (timeline / by application) ---------- */
  function closeOverview(cards, host, label) {
    if (!cards.length || !host) return;
    cards.forEach(d => { d.open = false; d.classList.add('ev-month'); });
    return cards;
  }
  function monthsToggle(cards, bar, noun) {
    const word = noun || 'months';
    const toggle = ui(el('button', 'ev-toggle-months', 'Expand all ' + word));
    toggle.type = 'button';
    const sync = () => { toggle.textContent = cards.some(d => !d.open) ? 'Expand all ' + word : 'Collapse all ' + word; };
    toggle.addEventListener('click', () => {
      const anyClosed = cards.some(d => !d.open);
      cards.forEach(d => { d.open = anyClosed; });
      sync();
    });
    cards.forEach(d => d.addEventListener('toggle', sync));
    bar.append(toggle);
    sync();
    return toggle;
  }

  /* Month jump bar built from the month headings actually on the page. */
  function monthJumpBar(headings, cards, label) {
    const bar = ui(el('div', 'ev-months'));
    bar.setAttribute('role', 'navigation');
    bar.setAttribute('aria-label', label || 'Jump to month');
    bar.append(ui(el('span', 'ev-bar-label', label || 'Jump to month')));
    const list = el('div', 'ev-month-list');
    headings.forEach(h => {
      const id = headingId(h);
      const txt = headingText(h);
      let short = txt;
      let m = txt.match(/^(\d{4})-(\d{2})$/);
      if (m) short = MONTHS[+m[2] - 1].slice(0, 3) + ' ' + m[1];
      m = txt.match(/^([A-Za-z]+)\s+(\d{4})$/);
      if (m && MONTHS.includes(m[1])) short = m[1].slice(0, 3) + ' ' + m[2];
      const b = ui(el('a', 'ev-month-btn', short));
      b.href = '#' + id;
      b.title = txt;
      b.addEventListener('click', ev => {
        if (!id || !document.getElementById(id)) return;
        ev.preventDefault();
        history.replaceState(null, '', '#' + id);
        h.scrollIntoView({ block: 'start' });
      });
      list.append(b);
    });
    bar.append(list);
    if (cards && cards.length) monthsToggle(cards, bar);
    return bar;
  }
  const monthHeadings = (root, re) => [...root.querySelectorAll('h3')].filter(h => re.test(headingText(h)));
  const MONTH_RE = /^(\d{4}-\d{2}|(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4})$/;

  /* ---------- shared: fold the tail of a long intro paragraph ---------- */
  function foldIntroTail(p, keepThrough, label) {
    if (!p) return null;
    const full = p.textContent;
    const at = full.indexOf(keepThrough);
    if (at < 0) return null;
    const cut = at + keepThrough.length;
    let acc = 0, node = null, offset = 0;
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (acc + n.nodeValue.length >= cut) { node = n; offset = cut - acc; break; }
      acc += n.nodeValue.length;
    }
    if (!node) return null;
    const range = document.createRange();
    range.setStart(node, offset);
    range.setEnd(p, p.childNodes.length);
    const frag = range.extractContents();
    if (!norm(frag.textContent)) { p.append(frag); return null; }
    const d = el('details', 'ev-notes');
    const s = ui(el('summary', 'ev-notes-summary', label));
    d.append(s);
    const body = el('div', 'ev-notes-body');
    body.append(frag);
    d.append(body);
    p.after(d);
    p.classList.add('ev-intro-lead');
    return d;
  }

  /* ---------- shared: deep links ---------- */
  function openAncestors(t) {
    for (let n = t; n; n = n.parentElement) {
      if (n.tagName === 'DETAILS') n.open = true;
      if (n.hidden) n.hidden = false;
    }
    // A collapsed Bootstrap callout that is itself the target, or holds it.
    const collapse = t.classList.contains('callout-collapse') ? t : t.closest('.callout-collapse');
    if (collapse && !collapse.classList.contains('show')) {
      const btn = collapse.parentElement && collapse.parentElement.querySelector('.callout-header');
      if (btn) btn.click(); else collapse.classList.add('show');
    }
  }
  function currentTarget() {
    const id = decodeURIComponent((location.hash || '').slice(1));
    return id ? document.getElementById(id) : null;
  }

  /* ---------- shared: source-type tier ---------- */
  function tierOf(li, badge) {
    const subs = [...li.querySelectorAll('li')].map(s => norm(s.textContent));
    const tagLine = subs.find(s => s.startsWith('Tag:')) || '';
    const statusLine = subs.find(s => s.startsWith('Status:')) || '';
    if (/^Status:\s*Company-announced/i.test(statusLine)) return 'company';
    if (badge) {
      const cls = badge.className;
      if (/\bb-co\b/.test(cls)) return 'company';
      if (/\bb-ind\b/.test(cls) || /^(Press|Press only|Indep\.)$/i.test(norm(badge.textContent))) return 'press';
      if (/\bb-off\b/.test(cls)) return 'official';
    }
    if (/^Tag:\s*Company-announced/.test(tagLine)) return 'company';
    if (/^Tag:\s*Officially confirmed/.test(tagLine)) return 'official';
    if (/^Tag:\s*Independently reported/.test(tagLine)) return 'press';
    if (/^Status:\s*Official/i.test(statusLine)) return 'official';
    if (/^Status:\s*(Independently reported|Press)/i.test(statusLine)) return 'press';
    const clone = li.cloneNode(true);
    clone.querySelectorAll('.callout').forEach(c => c.remove());
    const own = norm(clone.textContent);
    if (/\bCompany-announced/.test(own) && !/\bcompany-announced/.test(own)) return 'company';
    if (/Officially confirmed/.test(own)) return 'official';
    if (/Independently reported/.test(own)) return 'press';
    return '';
  }
  const TIER_LABEL = { official: 'Official', press: 'Press', company: 'Company' };

  function tierPill(tier, labels) {
    const pill = ui(el('span', 'ev-tier ev-tier-' + tier, (labels || TIER_LABEL)[tier]));
    return pill;
  }

  /* Split an existing "date · source:" prefix into date and source spans. */
  function splitPrefix(strong, meta) {
    if (strong && /·/.test(strong.textContent)) {
      const date = el('span', 'ev-date');
      const src = el('span', 'ev-source');
      let seenDot = false;
      for (const n of [...strong.childNodes]) {
        if (!seenDot && n.nodeType === 3 && n.nodeValue.includes('·')) {
          const i = n.nodeValue.indexOf('·');
          const a = n.nodeValue.slice(0, i), b = n.nodeValue.slice(i + 1);
          if (a) date.append(document.createTextNode(a));
          date.append(document.createTextNode(' ·'));
          if (b) src.append(document.createTextNode(b));
          n.remove();
          seenDot = true;
        } else (seenDot ? src : date).append(n);
      }
      strong.classList.add('ev-prefix');
      strong.append(date, src);
      meta.append(strong);
      if (seenDot) strong.classList.add('ev-split');
    } else if (strong) {
      strong.classList.add('ev-prefix');
      meta.append(strong);
    }
  }

  function kicker(liNode, labelRe) {
    const first = [...liNode.childNodes].find(n => n.nodeType === 3 && norm(n.nodeValue));
    if (!first) return;
    const m = first.nodeValue.match(labelRe);
    if (m) {
      const k = el('span', 'ev-kicker', m[1].trim());
      const rest = first.nodeValue.slice(m[0].length);
      first.replaceWith(k, document.createTextNode(rest ? ' ' + rest : ''));
    }
  }

  function recordDrawer(label) {
    const record = el('details', 'ev-record');
    const summary = ui(el('summary', 'ev-record-summary', label || 'Full record, sources & caveats'));
    const body = el('div', 'ev-record-body');
    record.append(summary, body);
    return { record, body };
  }

  /* Headings that LAE-Web's markdown nests inside the last <li> of a list
     (e.g. November 2026 on Business news) are lifted out after that <li>. */
  function liftHeadings(li) {
    const hs = [...li.querySelectorAll(':scope > h2, :scope > h3, :scope > h4, :scope > .ev-record h2, :scope > .ev-record h3')];
    hs.forEach(h => li.after(h));
    return hs;
  }

  /* ================= News-style cards (Government news, Business news) ================= */
  function buildNewsCard(anchor, badgeMap, backSel) {
    const li = anchor.closest('li');
    if (!li || li.classList.contains('ev-card')) return null;
    const kids = [...li.children];
    const inP = anchor.parentElement !== li && anchor.parentElement.tagName === 'P' && anchor.parentElement.parentElement === li;
    const leadP = inP ? anchor.parentElement : null;
    if (!inP && anchor.parentElement !== li) return null;
    const allowed = new Set(['P', 'UL', 'DIV', 'SPAN', 'STRONG', 'EM', 'A', 'CODE', 'BR', 'H3']);
    if (!inP && kids.some(k => !allowed.has(k.tagName))) return null;
    const uls = kids.filter(k => k.tagName === 'UL');
    if (uls.length > 1) return null;
    const sub = uls[0] || null;
    const subLis = sub ? [...sub.children] : [];
    const wn = subLis.find(s => /^What[\u2019']s new:/.test(norm(s.textContent))) || null;
    const callouts = kids.filter(k => k.classList.contains('callout'));
    const heads = kids.filter(k => /^H[2-4]$/.test(k.tagName));
    const others = kids.filter(k => k !== leadP && k !== sub && !callouts.includes(k) && !heads.includes(k) && k !== anchor);
    if (inP && others.some(k => k.tagName !== 'DIV')) return null;

    li.classList.add('ev-card');
    const meta = el('div', 'ev-meta');
    const head = el('div', 'ev-headline');
    const { record, body } = recordDrawer();

    let leadNodes;
    if (inP) leadNodes = [leadP];
    else {
      leadNodes = [];
      for (const n of [...li.childNodes]) { if (n === sub || callouts.includes(n) || heads.includes(n)) break; leadNodes.push(n); }
    }
    const leadHost = inP ? leadP : li;
    const strong = [...leadHost.children].find(c => c.tagName === 'STRONG' && /:\s*$/.test(c.textContent));
    const back = leadHost.querySelector(':scope > a.' + backSel);

    li.prepend(meta);
    splitPrefix(strong, meta);

    const tier = tierOf(li, badgeMap[anchor.id]);
    li.dataset.evTier = tier;
    if (tier) meta.append(tierPill(tier));

    if (wn) {
      li.append(head);
      head.append(wn);
      kicker(wn, /^(\s*What[\u2019']s new:)\s*/);
      li.append(record);
      leadNodes.forEach(n => body.append(n));
    } else {
      li.classList.add('ev-card-plain');
      leadNodes.forEach(n => li.append(n));
    }
    if (sub) { if (wn) body.append(sub); else li.append(sub); if (!sub.children.length) sub.classList.add('ev-empty'); }
    callouts.forEach(c => (wn ? body : li).append(c));
    if (back) { const foot = el('div', 'ev-foot'); foot.append(back); li.append(foot); }
    if (wn && !body.childNodes.length) record.remove();
    heads.forEach(h => li.after(h));
    if (!wn) {
      // Older items without "What's new": clamp the lead to 4 lines.
      const target = inP ? [...leadP.childNodes] : leadNodes.filter(n => n.parentNode === li);
      makeClamp(li, target, 'Show more', 'Show less', 4);
    }
    return li;
  }

  function badgeMapFrom(timeline) {
    const badgeMap = {};
    if (timeline) timeline.querySelectorAll('li').forEach(t => { const a = t.querySelector('a'); const b = t.querySelector('.badge'); if (a) badgeMap[hashOf(a)] = b; });
    return badgeMap;
  }

  function sourceFilter(cards, anchorEl, sectionSel, cardSel) {
    const counts = { all: cards.length, official: 0, press: 0, company: 0 };
    cards.forEach(c => { if (counts[c.dataset.evTier] != null && c.dataset.evTier) counts[c.dataset.evTier]++; });
    let filter = 'all';
    const fbar = ui(el('div', 'ev-filters'));
    fbar.setAttribute('role', 'group');
    fbar.setAttribute('aria-label', 'Filter by source type');
    fbar.append(ui(el('span', 'ev-bar-label', 'Source')));
    const fbtns = [];
    const status = el('span', 'ev-filter-status');
    status.setAttribute('aria-live', 'polite');
    function applyFilter() {
      cards.forEach(c => { c.hidden = !(filter === 'all' || (c.dataset.evTier || '') === filter); });
      document.querySelectorAll(sectionSel).forEach(sec => {
        const any = [...sec.querySelectorAll(cardSel)].some(c => !c.hidden);
        sec.classList.toggle('ev-month-empty', !any);
      });
      fbtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tier === filter)));
      const shown = cards.filter(c => !c.hidden).length;
      status.textContent = filter === 'all' ? '' : 'Showing ' + shown + ' of ' + cards.length + ' items';
    }
    [['all', 'All'], ['official', 'Official'], ['press', 'Press'], ['company', 'Company']].forEach(([key, text]) => {
      const b = el('button', 'ev-filter');
      b.type = 'button';
      b.dataset.tier = key;
      b.append(text + ' ', el('span', 'ev-count', String(counts[key] || 0)));
      b.addEventListener('click', () => { filter = key; applyFilter(); });
      fbar.append(b);
      fbtns.push(b);
    });
    fbar.append(status);
    if (anchorEl) anchorEl.after(fbar);
    applyFilter();
    return {
      reset() { if (filter !== 'all') { filter = 'all'; applyFilter(); } },
    };
  }

  function setupNewsLike(cfg) {
    const main = document.querySelector('#quarto-document-content');
    const timeline = document.querySelector(cfg.timeline);
    const anchors = [...document.querySelectorAll(cfg.anchor)];
    if (!main || !anchors.length) return;
    const badgeMap = badgeMapFrom(timeline);
    const cards = anchors.map(a => { try { return buildNewsCard(a, badgeMap, cfg.back); } catch (e) { console.warn('evidence: skipped', a.id, e); return null; } }).filter(Boolean);
    if (!cards.length) return;
    document.documentElement.classList.add('ev-on');
    document.documentElement.classList.add('ev-' + page);

    if (timeline) {
      const months = [...timeline.querySelectorAll('details.itl-card')];
      closeOverview(months, timeline);
      const heads = monthHeadings(main, MONTH_RE);
      if (heads.length) timeline.prepend(monthJumpBar(heads, months));
    }

    const firstSection = main.querySelector(cfg.sectionSel);
    const ctl = sourceFilter(cards, firstSection && (firstSection.querySelector(':scope > h3') || firstSection), cfg.sectionSel, 'li.ev-card');

    function reveal() {
      const t = currentTarget();
      if (!t) return;
      const card = t.closest('li.ev-card');
      if (card && card.hidden) ctl.reset();
      openAncestors(t);
      expandClampAround(t);
      if (card) {
        card.querySelectorAll('details.ev-record').forEach(d => { d.open = true; });
        requestAnimationFrame(() => card.scrollIntoView({ block: 'start' }));
      }
    }
    window.addEventListener('hashchange', reveal);
    document.addEventListener('click', ev => {
      const a = ev.target.closest && ev.target.closest('a[href*="#"]');
      if (a && !a.classList.contains('ev-month-btn')) setTimeout(reveal, 0);
    });
    reveal();
  }

  /* ======================= Official status ======================= */
  function setupTracker() {
    const sec = document.querySelector('#where-things-stand');
    const table = sec && sec.querySelector('table');
    if (!table) return;
    const rows = [...table.tBodies[0].rows];
    document.documentElement.classList.add('ev-on');

    const key = document.querySelector('#key-to-labels');
    if (key) {
      const h = key.querySelector('h3');
      const rest = [...key.childNodes].filter(n => n !== h);
      if (h && rest.length) {
        const d = el('details', 'ev-key');
        const s = ui(el('summary', 'ev-key-summary', 'Show the key to labels'));
        d.append(s);
        rest.forEach(n => d.append(n));
        h.after(d);
        key.classList.add('ev-key-folded');
      }
    }

    const kind = tr => { const c = tr.querySelector('.status-chip'); if (!c) return ''; if (c.classList.contains('status-open')) return 'open'; if (c.classList.contains('status-watch')) return 'watch'; if (c.classList.contains('status-settled')) return 'settled'; return ''; };
    rows.forEach(tr => { tr.dataset.evStatus = kind(tr); tr.classList.add('ev-status-row'); });
    const counts = { all: rows.length, open: 0, watch: 0, settled: 0 };
    rows.forEach(tr => { if (counts[tr.dataset.evStatus] != null) counts[tr.dataset.evStatus]++; });
    const strip = ui(el('div', 'ev-status-strip'));
    strip.setAttribute('role', 'group');
    strip.setAttribute('aria-label', 'Filter by status');
    let filter = 'all';
    const btns = [];
    function apply() {
      rows.forEach(tr => { tr.classList.toggle('ev-hidden', !(filter === 'all' || tr.dataset.evStatus === filter)); });
      btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === filter)));
    }
    [['all', 'All items'], ['open', 'Open'], ['watch', 'Watch'], ['settled', 'Settled']].forEach(([k, t]) => {
      const b = el('button', 'ev-stat ev-stat-' + k);
      b.type = 'button';
      b.dataset.kind = k;
      b.append(el('span', 'ev-stat-n', String(counts[k])), el('span', 'ev-stat-l', t));
      b.addEventListener('click', () => { filter = k; apply(); });
      strip.append(b);
      btns.push(b);
    });
    const h3 = sec.querySelector('h3');
    (h3 || table).after(strip);
    apply();

    rows.forEach(tr => {
      const td = tr.querySelector('td[data-column="Latest official word"]') || tr.cells[2];
      if (!td) return;
      makeClamp(td, [...td.childNodes], 'Show full official word', 'Show less', 4);
    });

    document.querySelectorAll('main table').forEach(t => {
      if (t === table) return;
      [...t.tBodies].forEach(tb => [...tb.rows].forEach(tr => [...tr.cells].forEach(td => {
        const lh = parseFloat(getComputedStyle(td).lineHeight) || 24;
        const range = document.createRange();
        range.selectNodeContents(td);
        const contentH = range.getBoundingClientRect().height;
        if (contentH > lh * 6 + 4) makeClamp(td, [...td.childNodes], 'Show more', 'Show less', 4);
      })));
    });
    reclampAll();

    const openKey = () => { const t = currentTarget(); if (t) openAncestors(t); };
    window.addEventListener('hashchange', openKey);
    openKey();
  }

  /* ======================= Companies & sectors ======================= */
  function setupLandscape() {
    const main = document.querySelector('#quarto-document-content');
    if (!main) return;
    const sections = [...main.querySelectorAll('section.level2')].filter(s => s.id !== 'companies-sectors-at-a-glance');
    // Every top-level entry, whether or not it carries .landscape-entry.
    const entries = [];
    sections.forEach(sec => sec.querySelectorAll(':scope > ul > li').forEach(li => entries.push({ li, sec })));
    if (entries.length < 10) return;

    const built = [];
    entries.forEach(({ li, sec }) => {
      try {
        if (li.classList.contains('ev-firm')) return;
        const kids = [...li.children];
        const leadP = kids.find(k => k.tagName === 'P') || null;
        const uls = kids.filter(k => k.tagName === 'UL');
        const callouts = kids.filter(k => k.classList.contains('callout'));
        li.classList.add('ev-card', 'ev-firm');
        li.dataset.evSector = sec.id;

        // "Show on map" keeps its exact node (and listeners); it moves to the card footer.
        const maps = [...li.querySelectorAll('.landscape-show-on-map')];

        const meta = el('div', 'ev-meta');
        const host = leadP || li;
        const strong = [...host.children].find(c => c.tagName === 'STRONG' && /:\s*$/.test(c.textContent));
        if (strong) {
          // "Name · Place:" -> name and place, characters unchanged.
          const name = el('span', 'ev-firm-name');
          const place = el('span', 'ev-firm-place');
          let seen = false;
          const txt = strong.textContent;
          const cut = txt.lastIndexOf('·');
          if (cut > 0) {
            let acc = 0;
            for (const n of [...strong.childNodes]) {
              const len = n.textContent.length;
              if (!seen && n.nodeType === 3 && acc <= cut && cut < acc + len) {
                const i = cut - acc;
                const a = n.nodeValue.slice(0, i), b = n.nodeValue.slice(i + 1);
                if (a) name.append(document.createTextNode(a));
                name.append(document.createTextNode('·'));
                if (b) place.append(document.createTextNode(b));
                n.remove();
                seen = true;
              } else (seen ? place : name).append(n);
              acc += len;
            }
          }
          strong.classList.add('ev-prefix');
          if (seen) { strong.classList.add('ev-split'); strong.append(name, place); }
          meta.append(strong);
        }

        const subLis = uls.flatMap(u => [...u.children]).map(s => norm(s.textContent));
        const tagLine = subLis.find(s => s.startsWith('Tag:')) || '';
        let tier = '';
        if (/^Tag:\s*Officially confirmed/.test(tagLine)) tier = 'official';
        else if (/^Tag:\s*Independently reported/.test(tagLine)) tier = 'press';
        else if (/^Tag:\s*Company-announced/.test(tagLine)) tier = 'company';
        li.dataset.evTier = tier;
        if (tier) meta.append(tierPill(tier, { official: 'Officially confirmed', press: 'Independently reported', company: 'Company-announced' }));
        const statusLine = subLis.find(s => s.startsWith('Status:')) || '';
        li.dataset.evStatus = statusLine.replace(/^Status:\s*/, '');

        // Lead nodes: everything before the first list / callout, except the title.
        let leadNodes;
        if (leadP) leadNodes = [leadP];
        else {
          leadNodes = [];
          for (const n of [...li.childNodes]) { if (uls.includes(n) || callouts.includes(n)) break; leadNodes.push(n); }
        }
        li.prepend(meta);
        leadNodes.forEach(n => li.append(n));
        // The title lives in the meta row (it may have been a loose node or inside the <p>).
        if (strong && strong.parentElement !== meta) meta.append(strong);

        const descNodes = leadP ? [...leadP.childNodes] : leadNodes.filter(n => n !== strong && n.parentNode === li);
        const clamp = makeClamp(li, descNodes.filter(n => !(n.nodeType === 1 && n.classList.contains('landscape-show-on-map'))), 'Show more', 'Show less', 4);

        const { record, body } = recordDrawer('Show full record');
        uls.forEach(u => body.append(u));
        callouts.forEach(c => body.append(c));
        // Anything left over (unexpected nodes) stays visible after the lead.
        if (body.childNodes.length) li.append(record);

        if (maps.length) {
          const foot = el('div', 'ev-foot ev-foot-map');
          maps.forEach(m => foot.append(m));
          li.append(foot);
        }
        li.dataset.evSearch = norm(li.textContent).toLowerCase();
        built.push(li);
        void clamp;
      } catch (e) { console.warn('evidence: landscape entry skipped', e); }
    });
    if (!built.length) return;
    document.documentElement.classList.add('ev-on', 'ev-landscape');

    // Intro: keep the opening sentences, fold the audit log into "Board notes".
    const intro = [...main.children].find(c => c.tagName === 'P');
    foldIntroTail(intro, '114 entries across eleven sectors.', 'Board notes');

    // Search + sector + tag filters.
    const bar = ui(el('div', 'ev-land-controls'));
    const searchWrap = el('label', 'ev-search');
    searchWrap.append(ui(el('span', 'ev-bar-label', 'Search')));
    const input = ui(el('input', 'ev-search-input'));
    input.type = 'search';
    input.placeholder = 'Company, place or keyword';
    input.setAttribute('aria-label', 'Search companies and sectors');
    searchWrap.append(input);
    bar.append(searchWrap);

    let sector = 'all', tier = 'all', q = '';
    const status = el('span', 'ev-filter-status');
    status.setAttribute('aria-live', 'polite');
    const sBtns = [], tBtns = [];
    function apply() {
      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      built.forEach(li => {
        const ok = (sector === 'all' || li.dataset.evSector === sector)
          && (tier === 'all' || li.dataset.evTier === tier)
          && terms.every(t => li.dataset.evSearch.includes(t));
        li.hidden = !ok;
      });
      sections.forEach(sec => sec.classList.toggle('ev-month-empty', ![...sec.querySelectorAll('li.ev-firm')].some(c => !c.hidden)));
      sBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sector === sector)));
      tBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tier === tier)));
      const shown = built.filter(c => !c.hidden).length;
      status.textContent = (sector === 'all' && tier === 'all' && !terms.length) ? '' : 'Showing ' + shown + ' of ' + built.length + ' entries';
    }
    const sbar = el('div', 'ev-filters ev-sector-filters');
    sbar.setAttribute('role', 'group');
    sbar.setAttribute('aria-label', 'Filter by sector');
    sbar.append(ui(el('span', 'ev-bar-label', 'Sector')));
    const mk = (cls, text, n) => { const b = el('button', 'ev-filter ' + cls); b.type = 'button'; b.append(text + ' ', el('span', 'ev-count', String(n))); return b; };
    const allS = mk('', 'All', built.length); allS.dataset.sector = 'all';
    allS.addEventListener('click', () => { sector = 'all'; apply(); });
    sbar.append(allS); sBtns.push(allS);
    sections.forEach(sec => {
      const n = built.filter(li => li.dataset.evSector === sec.id).length;
      if (!n) return;
      const h = sec.querySelector(':scope > h2');
      const b = mk('', h ? headingText(h) : sec.id, n);
      b.dataset.sector = sec.id;
      b.addEventListener('click', () => { sector = sec.id; apply(); });
      sbar.append(b); sBtns.push(b);
    });
    bar.append(sbar);

    const tbar = el('div', 'ev-filters ev-tag-filters');
    tbar.setAttribute('role', 'group');
    tbar.setAttribute('aria-label', 'Filter by tag');
    tbar.append(ui(el('span', 'ev-bar-label', 'Tag')));
    [['all', 'All'], ['official', 'Officially confirmed'], ['press', 'Independently reported'], ['company', 'Company-announced']].forEach(([k, t]) => {
      const n = k === 'all' ? built.length : built.filter(li => li.dataset.evTier === k).length;
      const b = mk('', t, n);
      b.dataset.tier = k;
      b.addEventListener('click', () => { tier = k; apply(); });
      tbar.append(b); tBtns.push(b);
    });
    tbar.append(status);
    bar.append(tbar);
    input.addEventListener('input', () => { q = input.value.trim(); apply(); });

    const first = sections.find(s => built.some(li => li.dataset.evSector === s.id));
    if (first) (first.querySelector(':scope > h2') || first).before(bar);
    apply();

    function reveal() {
      const t = currentTarget();
      if (!t) return;
      const card = t.closest('li.ev-firm');
      if (card && card.hidden) { sector = 'all'; tier = 'all'; q = ''; input.value = ''; apply(); }
      openAncestors(t);
      expandClampAround(t);
      if (card) {
        card.querySelectorAll('details.ev-record').forEach(d => { d.open = true; });
        requestAnimationFrame(() => card.scrollIntoView({ block: 'start' }));
      }
    }
    window.addEventListener('hashchange', reveal);
    document.addEventListener('click', ev => {
      const a = ev.target.closest && ev.target.closest('a[href*="#"]');
      if (a && !a.classList.contains('landscape-show-on-map')) setTimeout(reveal, 0);
    });
    reveal();
  }

  /* ======================= Use cases ======================= */
  function setupUsecases() {
    const main = document.querySelector('#quarto-document-content');
    if (!main) return;
    const anchors = [...main.querySelectorAll('span.uc-item')];
    if (!anchors.length) return;
    const cards = [];
    anchors.forEach(anchor => {
      try {
        const li = anchor.closest('li');
        if (!li || li.classList.contains('ev-card')) return;
        const kids = [...li.children];
        const uls = kids.filter(k => k.tagName === 'UL');
        const callouts = kids.filter(k => k.classList.contains('callout'));
        const heads = kids.filter(k => /^H[2-4]$/.test(k.tagName));
        const subLis = uls.flatMap(u => [...u.children]);
        const wh = subLis.find(s => /^What[\u2019']s happening:/.test(norm(s.textContent))) || null;
        li.classList.add('ev-card', 'ev-uc');
        const app = li.closest('section.level2');
        li.dataset.evApp = app ? app.id : '';

        let leadNodes = [];
        for (const n of [...li.childNodes]) { if (uls.includes(n) || callouts.includes(n) || heads.includes(n)) break; leadNodes.push(n); }
        const strong = [...li.children].find(c => c.tagName === 'STRONG' && /:\s*$/.test(c.textContent));
        const meta = el('div', 'ev-meta');
        li.prepend(meta);
        splitPrefix(strong, meta);

        const statusLi = subLis.find(s => /^Status:/.test(norm(s.textContent)));
        const st = statusLi ? norm(statusLi.textContent) : '';
        const state = /^Status:\s*Operating/i.test(st) ? 'operating' : /^Status:\s*Trial/i.test(st) ? 'trial' : '';
        li.dataset.evState = state;
        if (state) meta.append(ui(el('span', 'ev-state ev-state-' + state, state === 'trial' ? 'Trial' : 'Operating')));
        const tier = tierOf(li, null);
        li.dataset.evTier = tier;
        if (tier) meta.append(tierPill(tier));

        const { record, body } = recordDrawer();
        if (wh) {
          const head = el('div', 'ev-headline');
          li.append(head);
          head.append(wh);
          kicker(wh, /^(\s*What[\u2019']s happening:)\s*/);
        } else {
          li.classList.add('ev-card-plain');
        }
        li.append(record);
        leadNodes.forEach(n => body.append(n));
        uls.forEach(u => { body.append(u); if (!u.children.length) u.classList.add('ev-empty'); });
        callouts.forEach(c => body.append(c));
        heads.forEach(h => li.after(h));
        // The lead (with its date · source prefix) moves into the drawer; keep the prefix in the meta row.
        if (strong && strong.parentElement !== meta) meta.prepend(strong);
        cards.push(li);
      } catch (e) { console.warn('evidence: use case skipped', anchor.id, e); }
    });
    if (!cards.length) return;
    document.documentElement.classList.add('ev-on', 'ev-usecases');

    // Census sentence stays visible; the exclusion log folds away.
    const tags = main.querySelector('#how-to-read-the-source-tags');
    const censusP = tags && [...tags.querySelectorAll(':scope > p')].find(p => /Census:/.test(p.textContent));
    if (censusP) {
      const m = censusP.textContent.match(/Census:[^.]*?(?=\.\s+[A-Z“"])\./);
      foldIntroTail(censusP, m ? m[0] : 'grouped by application below — newest first within each section.', 'Census & exclusion notes');
    }

    // Overview by application: closed by default, with a toggle.
    const ov = main.querySelector('#uc-by-app') || main.querySelector('#by-application .itl');
    if (ov) {
      const groups = [...ov.querySelectorAll('details.itl-card')];
      closeOverview(groups, ov);
      if (groups.length) {
        const bar = ui(el('div', 'ev-months ev-months-plain'));
        bar.append(ui(el('span', 'ev-bar-label', 'By application')));
        monthsToggle(groups, bar, 'groups');
        ov.prepend(bar);
      }
    }

    // Filters: Trial / Operating, and application.
    let state = 'all', app = 'all';
    const bar = ui(el('div', 'ev-uc-controls'));
    const status = el('span', 'ev-filter-status');
    status.setAttribute('aria-live', 'polite');
    const stBtns = [], apBtns = [];
    function apply() {
      cards.forEach(c => { c.hidden = !((state === 'all' || c.dataset.evState === state) && (app === 'all' || c.dataset.evApp === app)); });
      main.querySelectorAll('section').forEach(sec => {
        const cs = [...sec.querySelectorAll('li.ev-uc')];
        if (cs.length) sec.classList.toggle('ev-month-empty', !cs.some(c => !c.hidden));
      });
      stBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.state === state)));
      apBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.app === app)));
      const shown = cards.filter(c => !c.hidden).length;
      status.textContent = (state === 'all' && app === 'all') ? '' : 'Showing ' + shown + ' of ' + cards.length + ' items';
    }
    const mk = (text, n) => { const b = el('button', 'ev-filter'); b.type = 'button'; b.append(text + ' ', el('span', 'ev-count', String(n))); return b; };
    const sbar = el('div', 'ev-filters');
    sbar.setAttribute('role', 'group');
    sbar.setAttribute('aria-label', 'Filter by Trial or Operating');
    sbar.append(ui(el('span', 'ev-bar-label', 'Status')));
    [['all', 'All'], ['trial', 'Trial'], ['operating', 'Operating']].forEach(([k, t]) => {
      const b = mk(t, k === 'all' ? cards.length : cards.filter(c => c.dataset.evState === k).length);
      b.dataset.state = k;
      b.addEventListener('click', () => { state = k; apply(); });
      sbar.append(b); stBtns.push(b);
    });
    const abar = el('div', 'ev-filters');
    abar.setAttribute('role', 'group');
    abar.setAttribute('aria-label', 'Filter by application');
    abar.append(ui(el('span', 'ev-bar-label', 'Application')));
    const allA = mk('All', cards.length); allA.dataset.app = 'all';
    allA.addEventListener('click', () => { app = 'all'; apply(); });
    abar.append(allA); apBtns.push(allA);
    [...main.querySelectorAll('section.level2[id^="uc-"]')].forEach(sec => {
      const n = cards.filter(c => c.dataset.evApp === sec.id).length;
      if (!n) return;
      const h = sec.querySelector(':scope > h2');
      const b = mk(h ? headingText(h) : sec.id, n);
      b.dataset.app = sec.id;
      b.addEventListener('click', () => { app = sec.id; apply(); });
      abar.append(b); apBtns.push(b);
    });
    abar.append(status);
    bar.append(sbar, abar);
    const firstApp = main.querySelector('section.level2[id^="uc-"]');
    if (firstApp) (firstApp.querySelector(':scope > h2') || firstApp).after(bar);
    apply();

    function reveal() {
      const t = currentTarget();
      if (!t) return;
      const card = t.closest('li.ev-uc');
      if (card && card.hidden) { state = 'all'; app = 'all'; apply(); }
      openAncestors(t);
      if (card) {
        card.querySelectorAll('details.ev-record').forEach(d => { d.open = true; });
        requestAnimationFrame(() => card.scrollIntoView({ block: 'start' }));
      }
    }
    window.addEventListener('hashchange', reveal);
    document.addEventListener('click', ev => {
      const a = ev.target.closest && ev.target.closest('a[href*="#"]');
      if (a) setTimeout(reveal, 0);
    });
    reveal();
  }

  /* ======================= Timeline ======================= */
  function setupDates() {
    const main = document.querySelector('#quarto-document-content');
    if (!main) return;
    const rows = [...main.querySelectorAll('li')].filter(li => li.querySelector(':scope > p > span.dates-item') || li.querySelector(':scope > span.dates-item'));
    if (!rows.length) return;
    rows.forEach(li => {
      let p = li.querySelector(':scope > p');
      if (!p) {
        // Older rows keep their text directly in the <li>; wrap it in a <p> so every row shares one layout.
        p = el('p', 'ev-date-p');
        [...li.childNodes].forEach(n => p.append(n));
        li.append(p);
      }
      li.classList.add('ev-date-row');
      // Date column: the existing text before the first " — ", characters unchanged.
      const anchor = p.querySelector('span.dates-item');
      let n = anchor.nextSibling;
      while (n && !(n.nodeType === 3 && n.nodeValue.includes(' — '))) n = n.nextSibling;
      if (n) {
        const i = n.nodeValue.indexOf(' — ');
        const dateText = n.nodeValue.slice(0, i);
        const rest = n.nodeValue.slice(i);
        const date = el('span', 'ev-datecol');
        // nodes between anchor and n (rare) join the date
        let m = anchor.nextSibling;
        while (m && m !== n) { const nx = m.nextSibling; date.append(m); m = nx; }
        if (dateText) date.append(document.createTextNode(dateText));
        n.nodeValue = rest;
        anchor.after(date);
        // The " — " separator stays in the DOM but is hidden visually.
        if (n.nodeValue.startsWith(' — ')) {
          const sep = el('span', 'ev-datesep', ' — ');
          n.nodeValue = n.nodeValue.slice(3);
          n.before(sep);
        }
      }
      // Group the rest of the row's text so it sits in the content column.
      const rest = el('span', 'ev-daterest');
      let m = anchor.nextSibling;
      if (m && m.classList && m.classList.contains('ev-datecol')) m = m.nextSibling;
      const tail = [];
      while (m) { tail.push(m); m = m.nextSibling; }
      if (tail.length) { tail[0].before(rest); tail.forEach(n => rest.append(n)); }
      li.querySelectorAll(':scope > .callout-note').forEach(c => c.classList.add('ev-date-note'));
    });
    // The Mainland heading sits inside the last Hong Kong row; lift it out after the list.
    main.querySelectorAll('li h2').forEach(h => { const li = h.closest('li'); const ul = li.parentElement; ul.after(h); });
    document.documentElement.classList.add('ev-on', 'ev-dates');

    const glance = main.querySelector('#dates-timeline');
    if (glance) {
      const cards = [...glance.querySelectorAll('details.dtl-card')];
      closeOverview(cards, glance);
      if (cards.length) {
        const bar = ui(el('div', 'ev-months ev-months-plain'));
        bar.append(ui(el('span', 'ev-bar-label', 'At a glance')));
        monthsToggle(cards, bar, 'groups');
        glance.prepend(bar);
      }
    }
    function reveal() {
      const t = currentTarget();
      if (!t) return;
      openAncestors(t);
      const row = t.closest('li.ev-date-row');
      if (row) requestAnimationFrame(() => row.scrollIntoView({ block: 'start' }));
    }
    window.addEventListener('hashchange', reveal);
    reveal();
  }

  /* ---------- print: expand everything ---------- */
  let printState = null;
  window.addEventListener('beforeprint', () => {
    printState = [...document.querySelectorAll('details')].map(d => [d, d.open]);
    document.querySelectorAll('details').forEach(d => { d.open = true; });
    document.documentElement.classList.add('ev-print');
  });
  window.addEventListener('afterprint', () => {
    (printState || []).forEach(([d, o]) => { d.open = o; });
    document.documentElement.classList.remove('ev-print');
  });

  function start() {
    try {
      if (page === 'news') setupNewsLike({ timeline: '#press-timeline', anchor: 'span.press-item', back: 'press-back', sectionSel: 'section[id^="press-20"]' });
      else if (page === 'industry') setupNewsLike({ timeline: '#industry-timeline', anchor: 'span.industry-item', back: 'industry-back', sectionSel: 'section[id^="industry-20"]' });
      else if (page === 'tracker') setupTracker();
      else if (page === 'landscape') setupLandscape();
      else if (page === 'usecases') setupUsecases();
      else if (page === 'dates') setupDates();
    } catch (e) { console.error('evidence layer failed', e); }
    reclampAll();
    let rt;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(reclampAll, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(reclampAll);
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();
