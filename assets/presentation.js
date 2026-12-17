/* The lesson HTML is the teaching source. This view uses its sections, visuals and prose. */
(() => {
  'use strict';
  const isOrient = document.body.classList.contains('page-orient');
  if ((!document.body.classList.contains('page-week') && !isOrient) || typeof HTMLDialogElement === 'undefined' || !('showModal' in HTMLDialogElement.prototype)) return;
  const page = document.getElementById('quarto-document-content');
  if (!page) return;
  const excluded = new Set(['self-check', 'readings']);
  const direct = (element, selector) => [...element.children].filter(child => child.matches(selector));
  const sections = [...page.querySelectorAll('section.level2')].filter(section =>
    !section.closest('section.level3') && (isOrient ? section.id === 'orient-briefing' : !excluded.has(section.id)));
  if (!sections.length) return;

  const frames = [];
  let copyNumber = 0;
  const clean = node => {
    const copy = node.cloneNode(true);
    const elements = [copy, ...copy.querySelectorAll('*')];
    const prefix = `lae-present-${++copyNumber}-`;
    const ids = new Map();
    for (const item of elements) if (item.id) ids.set(item.id, `${prefix}${item.id}`);
    for (const item of elements) {
      if (item.id) item.id = ids.get(item.id);
      for (const name of ['aria-labelledby', 'aria-describedby', 'for']) {
        const value = item.getAttribute(name);
        if (value) item.setAttribute(name, value.split(/\s+/).map(id => ids.get(id) || id).join(' '));
      }
      for (const name of ['href', 'xlink:href', 'clip-path', 'fill', 'stroke', 'filter', 'style']) {
        const value = item.getAttribute(name);
        if (value) item.setAttribute(name, value.replace(/url\(#([^)]*)\)|^#(.+)$/g, (match, urlId, hrefId) => {
          const id = urlId || hrefId;
          const mapped = ids.get(id);
          return mapped ? (urlId ? `url(#${mapped})` : `#${mapped}`) : match;
        }));
      }
      item.removeAttribute('data-anchor-id');
      if (item.getAttribute('role') === 'button') { item.removeAttribute('role'); item.removeAttribute('tabindex'); }
    }
    copy.querySelectorAll('script,button,input,textarea,select,.anchorjs-link,.quarto-figure-center > .lightbox').forEach(item => item.remove());
    return copy;
  };
  const plainTitle = section => {
    const title = section.querySelector(':scope > h2, :scope > h3')?.textContent.trim() || 'Lesson';
    return title.replace(/^\d+\.(?:\d+\.?)*\s*/, '');
  };
  const contentChildren = section => direct(section, ':not(h2):not(h3):not(section):not(script):not(style)');
  const visual = node => node.matches('figure,table,.table-responsive,.cell,.quarto-figure,.wdiag,.wtable');
  const linkOnly = node => node.matches('p') && node.children.length === 1 && node.firstElementChild.matches('a') &&
    node.textContent.trim() === node.firstElementChild.textContent.trim();
  const readable = node => node?.matches('p') && !node.querySelector('.math.display') && !linkOnly(node) && node.textContent.trim().length > 12;
  const brief = (node, className) => {
    const copy = clean(node);
    copy.classList.add(className);
    const text = node.textContent.replace(/\s+/g, ' ').trim();
    if (text.length > 320) {
      const sentence = text.match(/^.{60,280}?[.!?](?=\s|$)/)?.[0];
      copy.replaceChildren(document.createTextNode(sentence || `${text.slice(0, 250).replace(/\s+\S*$/, '')}…`));
    }
    return copy;
  };
  const nearby = (node, direction) => {
    let sibling = node[direction];
    for (let checked = 0; sibling && checked < 4; checked++, sibling = sibling[direction]) {
      if (readable(sibling)) return sibling;
    }
    return null;
  };
  const listChunks = list => {
    const total = list.children.length;
    const groups = Math.ceil(total / 7);
    const base = Math.floor(total / groups);
    const extra = total % groups;
    let start = 0;
    return Array.from({length: groups}, (_, group) => {
      const size = base + (group < extra ? 1 : 0);
      const copy = clean(list);
      [...copy.children].forEach((item, index) => {
        if (index < start || index >= start + size) item.remove();
      });
      if (copy.tagName === 'OL') copy.start = (list.start || 1) + start;
      const chunk = {node: copy, start: start + 1};
      start += size;
      return chunk;
    });
  };
  const firstItems = list => listChunks(list)[0].node;
  const addSection = section => {
    const title = plainTitle(section);
    const children = contentChildren(section);
    const prose = children.filter(node => node.matches('p,ul,ol,blockquote') && !linkOnly(node));
    const notes = children.filter(node => !node.matches('hr')).map(clean);
    const opening = [];
    const firstParagraph = prose.find(node => node.matches('p') && !node.querySelector('.math.display'));
    const firstList = prose.find(node => node.matches('ul,ol'));
    const formulas = children.filter(node => node.matches('p') && node.querySelector('.math.display'));
    const openingFormula = formulas[0] && children.indexOf(formulas[0]) <= 3 ? formulas[0] : null;
    [firstParagraph, firstList, openingFormula].filter(Boolean)
      .sort((a, b) => children.indexOf(a) - children.indexOf(b))
      .forEach(node => opening.push(node === firstList ? firstItems(node) : clean(node)));
    if (!opening.length) {
      const topics = direct(section, 'section.level3').map(child => plainTitle(child));
      if (topics.length > 1) {
        const list = document.createElement('ul');
        topics.forEach(text => { const li = document.createElement('li'); li.textContent = text; list.append(li); });
        opening.push(list);
      }
    }
    if (opening.length) frames.push({id: section.id, title, source: section, nodes: opening, notes});
    if (firstList) listChunks(firstList).slice(1).forEach(({node, start}) => {
      frames.push({id: `${section.id}-points-${start}`, title: `${title} · continued`,
        source: section, nodes: [node], notes});
    });
    formulas.filter(node => node !== openingFormula).forEach((node, index) => {
      const nodes = [];
      const lead = nearby(node, 'previousElementSibling');
      if (lead) nodes.push(brief(lead, 'lae-slide-context'));
      nodes.push(clean(node));
      const next = node.nextElementSibling;
      if (next?.matches('ul,ol') && next.children.length) nodes.push(firstItems(next));
      else if (readable(next) && next !== lead) nodes.push(brief(next, 'lae-slide-takeaway'));
      frames.push({id: `${section.id}-equation-${index + 1}`, title: `${title} · equation`,
        source: section, nodes, notes});
    });
    let activity = 0;
    for (const node of children.filter(child => child.matches('p') &&
      /^\s*(slide exercise|exercise ledger|class exercise)\s*[:—-]/i.test(child.textContent))) {
      if (node === firstParagraph) continue;
      activity++;
      frames.push({id: `${section.id}-activity-${activity}`, title: `${title} · activity`,
        source: section, nodes: [clean(node)], notes});
    }
    let number = 0;
    for (const node of children.filter(visual)) {
      number++;
      const caption = node.querySelector('figcaption,caption')?.textContent.trim();
      const kind = node.matches('table,.table-responsive,.wtable') ? 'table' : 'diagram';
      const shortTitle = title.replace(/^\d+(?:\.\d+)?\.\s*/, '')
        .replace(/^One-page tool map \((.+)\)$/, 'Tool map: $1');
      const label = caption?.length < 75 ? caption : `${shortTitle} · ${kind}`;
      const table = kind === 'table' ? (node.matches('table') ? node : node.querySelector('table')) : null;
      const rows = [...(table?.querySelectorAll('tbody > tr') || [])];
      const tallSvg = node.matches('.wdiag-svg') ? node.querySelector('svg[viewBox]') : null;
      const bounds = tallSvg?.viewBox.baseVal;
      const parts = rows.length > 12 ? Math.ceil(rows.length / 5) : 1;
      for (let part = 0; part < parts; part++) {
        let artwork = clean(node);
        if (artwork.matches('.wdiag-svg')) artwork.querySelector('.wdiag-cap')?.remove();
        if (node.id === 'w01-altitude-layers') {
          artwork = document.createElement('div');
          artwork.className = 'lae-slide-altitude';
          artwork.innerHTML = `<div class="lae-altitude-card lae-altitude-policy"><span class="lae-altitude-tag">Hong Kong policy</span><strong>~1,000 m</strong><p>Working description of the low-altitude economy.</p><b>Not an SUA flying ceiling</b></div><div class="lae-altitude-card lae-altitude-hk"><span class="lae-altitude-tag">Hong Kong · Cap. 448G</span><strong>100 / 300 ft</strong><p>Ordinary SUA bands: A1 at 100 ft AGL; A2 at 300 ft AGL.</p><b>Higher only with CAD permission</b></div><div class="lae-altitude-card lae-altitude-mainland"><span class="lae-altitude-tag">Mainland scheme</span><strong>120 / 300 m</strong><p>True-height labels under a different airspace scheme.</p><b>Not Hong Kong Cap. 448G</b></div>`;
        } else if (node.id === 'w11-corridor-screen-svg') {
          artwork = document.createElement('div');
          artwork.className = 'lae-slide-corridor';
          artwork.innerHTML = `<div class="lae-corridor-grid"><div><b>1 · Problem</b><span>Does airport door-to-door time beat the alternative?</span></div><div><b>2 · Demand</b><span>Choice at each fare, after generalized cost and capacity.</span></div><div><b>3 · Operations</b><span>Aircraft, seats, load factor, days → serviceable capacity.</span></div><div><b>4 · Economics</b><span>Contribution, fixed cost, break-even, NPV, downside.</span></div><div><b>5 · Regulation</b><span>Permissions and evidence; use Sandbox X or AC-013 only if relevant.</span></div><div><b>6 · Impact</b><span>Emissions, noise, privacy, access, public service.</span></div></div><p class="lae-corridor-decision"><strong>Recommendation:</strong> proceed, stage, redesign, relocate, or reject — state the conditions that would change the decision.</p>`;
        } else if (bounds?.height >= 450) artwork.classList.add('lae-slide-tall-diagram');
        if (parts > 1 && table) {
          const body = artwork.matches('table') ? artwork.querySelector('tbody') : artwork.querySelector('table tbody');
          const start = part * 5;
          [...body.children].forEach((row, index) => {
            if (index < start || index >= start + 5) row.remove();
          });
        }
        const nodes = [artwork];
        const next = node.nextElementSibling;
        if (kind === 'table' && rows.length <= 3 && readable(next)) nodes.push(brief(next, 'lae-slide-takeaway'));
        else if (next?.matches('.callout-important')) nodes.push(brief(next, 'lae-slide-takeaway'));
        frames.push({id: `${section.id}-visual-${number}${part ? `-part-${part + 1}` : ''}`,
          title: parts > 1 ? `${shortTitle} · ${part + 1} of ${parts}` : label,
          source: section, nodes, notes});
      }
    }
    direct(section, 'section.level3').forEach(addSection);
  };
  sections.forEach(addSection);
  for (let index = 0; index < frames.length - 1;) {
    const lead = frames[index];
    const next = frames[index + 1];
    const shortProse = lead.nodes.length > 0 && lead.nodes.every(node =>
      node.matches('p') && !node.querySelector('.math.display')) &&
      lead.nodes.reduce((length, node) => length + node.textContent.trim().length, 0) <= 450;
    if (shortProse && (lead.source === next.source || lead.source.contains(next.source))) {
      next.nodes.unshift(...lead.nodes);
      frames.splice(index, 1);
    } else index++;
  }
  if (!frames.length) return;
  const courseTitle = document.querySelector('#title-block-header h1')?.textContent.trim() || 'LAE lesson';
  const subtitle = document.querySelector('#title-block-header .subtitle')?.textContent.trim() || '';
  const week = courseTitle.match(/^Week\s+(\d+)\s*:\s*(.+)$/i);
  const cover = document.createElement('div');
  cover.className = 'lae-cover';
  const label = document.createElement('p');
  label.className = 'lae-cover-label';
  label.textContent = isOrient ? 'LAE Course · Orient' : week ? `LAE Course · Week ${week[1]}` : 'LAE Course';
  const heading = document.createElement('h2');
  heading.className = 'lae-cover-heading';
  heading.textContent = isOrient ? 'Orient' : week ? week[2] : courseTitle;
  cover.append(label, heading);
  if (subtitle) {
    const subheading = document.createElement('p');
    subheading.className = 'lae-cover-subtitle';
    subheading.textContent = subtitle;
    cover.append(subheading);
  }
  frames.unshift({id: 'title', title: courseTitle, cover: true, source: sections[0],
    nodes: [cover], notes: contentChildren(sections[0]).map(clean)});

  // Keep the reading pages complete; place optional presentation frames after each class route.
  let coreCount = 0;
  const breakFrame = (id, weekNumber, nextSlot, topic, source) => {
    const divider = document.createElement('div');
    divider.className = 'lae-cover';
    const label = document.createElement('p');
    label.className = 'lae-cover-label';
    label.textContent = `LAE Course · Week ${weekNumber}`;
    const heading = document.createElement('h2');
    heading.className = 'lae-cover-heading';
    heading.textContent = 'Break';
    const detail = document.createElement('p');
    detail.className = 'lae-cover-subtitle';
    detail.textContent = `Next: Slot ${nextSlot} · ${topic}`;
    divider.append(label, heading, detail);
    return {id, title: `Break · before Slot ${nextSlot}`, cover: true,
      breakDivider: true, source, nodes: [divider], notes: []};
  };
  if (week?.[1] === '1') {
    const coreIds = [
      'title', 'learning-objectives', 'one-completed-mission',
      'one-completed-mission-visual-1', 'policy-band-vs-flying-limits-visual-1',
      'how-lae-differs-from-traditional-aviation', 'four-ways-to-create-value-in-the-sky',
      'how-to-read-each-family-economically-visual-1', 'value-of-time-vot',
      'a-three-step-viability-screen', 'generalized-cost-and-mode-choice',
      'door-to-door-friction-destroys-value-visual-1',
      'finding-a-maximum-ticket-price-against-airport-express',
      'finding-a-maximum-ticket-price-against-airport-express-equation-1',
      'hong-kongmacao-exercise-compare-price-ceilings-visual-1',
      'illustrative-unit-economics-not-market-data-visual-1',
      'regulatory-sandboxes-in-hong-kong', 'the-empty-seat-problem-and-unit-cost',
      'illustrative-comparison-visual-1', 'in-class-exercise-map-the-money', 'summary'
    ];
    const coreSet = new Set(coreIds);
    const core = frames.filter(frame => coreSet.has(frame.id));
    if (core.length === coreIds.length) {
      const classTitles = {
        'one-completed-mission-visual-1': 'LAE is a mission system',
        'policy-band-vs-flying-limits-visual-1': 'Policy scope is not flight permission',
        'how-to-read-each-family-economically-visual-1': 'Four services: value and constraints',
        'door-to-door-friction-destroys-value-visual-1': 'Waiting erases time savings',
        'finding-a-maximum-ticket-price-against-airport-express': 'What is the traveller’s maximum fare?',
        'finding-a-maximum-ticket-price-against-airport-express-equation-1': 'Solve the fare ceiling',
        'hong-kongmacao-exercise-compare-price-ceilings-visual-1': 'Hong Kong–Macao exercise: compare price ceilings',
        'illustrative-unit-economics-not-market-data-visual-1': 'Where a HK$300 fare goes',
        'illustrative-comparison-visual-1': 'Fuller flights lower unit cost',
        'in-class-exercise-map-the-money': 'In-class exercise: does the fare cover the cost?'
      };
      core.forEach(frame => { if (classTitles[frame.id]) frame.title = classTitles[frame.id]; });
      const familyTable = core.find(frame => frame.id === 'how-to-read-each-family-economically-visual-1');
      familyTable.nodes = familyTable.nodes.filter(node => !node.matches('p'));
      const fareTable = core.find(frame => frame.id === 'illustrative-unit-economics-not-market-data-visual-1');
      const fareLead = fareTable.nodes.find(node => node.matches('p'));
      if (fareLead) {
        fareLead.textContent =
          'Separate from the HK$275 fare ceiling. A passenger pays HK$300. This table shows who keeps it.';
      }
      const fareNote = [...fareTable.source.children].find(node =>
        node.matches('p') && node.textContent.includes('cutting the fare by HK$50'));
      if (fareNote && !fareTable.nodes.some(node => node.textContent.includes('cutting the fare by HK$50'))) {
        fareTable.nodes.push(brief(fareNote, 'lae-slide-takeaway'));
      }
      // Present-only: slide 13 names the Airport Express inputs before the GC equation (caveat stays in Notes).
      const maxFare = core.find(frame => frame.id === 'finding-a-maximum-ticket-price-against-airport-express');
      const aeInputs = [...maxFare.source.children].find(node =>
        node.matches('p') && node.textContent.trim().startsWith('Airport Express (assumed for the exercise):'));
      const aeEquation = maxFare.nodes.findIndex(node => node.querySelector('.math.display'));
      if (aeInputs && aeEquation >= 0 && !maxFare.nodes.includes(aeInputs)) {
        const label = clean(aeInputs);
        const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
        for (let text = walker.nextNode(); text; text = walker.nextNode()) {
          const caveat = text.data.indexOf('(The HK$115 figure');
          if (caveat >= 0) { text.data = text.data.slice(0, caveat).trimEnd(); break; }
        }
        maxFare.nodes.splice(aeEquation, 0, label);
      }
      // Present-only: the Hong Kong–Macao exercise slide carries the task sentence that follows the table on the reading page.
      const macaoExercise = core.find(frame => frame.id === 'hong-kongmacao-exercise-compare-price-ceilings-visual-1');
      const macaoTask = [...macaoExercise.source.children].find(node =>
        node.matches('p') && node.textContent.trim().startsWith('Compute and compare price ceilings'));
      if (macaoTask && !macaoExercise.nodes.some(node => node.textContent.includes('Compute and compare price ceilings'))) {
        const prompt = brief(macaoTask, 'lae-slide-takeaway');
        prompt.classList.add('lae-exercise-prompt');
        macaoExercise.nodes.push(prompt);
      }
      // Present-only: slide 17 labels the three parts that spread fixed cost.
      const emptySeat = core.find(frame => frame.id === 'the-empty-seat-problem-and-unit-cost');
      const emptyOpening = emptySeat.nodes.find(node => node.matches('p') && !node.querySelector('.math.display'));
      if (emptyOpening) {
        emptyOpening.innerHTML =
          'Airlines amortise expensive aircraft across hundreds of seats. ' +
          'Many eVTOL concepts under discussion have only a handful of seats (class examples often use <strong>four</strong>).';
      }
      const drivers = document.createElement('div');
      drivers.className = 'lae-empty-drivers';
      drivers.innerHTML =
        '<div><b>Flights per day</b><strong>Utilization</strong><span>How often the aircraft flies</span></div>' +
        '<div><b>Seats per flight</b><strong>Seats</strong><span>Capacity available</span></div>' +
        '<div><strong>Load factor</strong><span>Share of seats filled</span></div>';
      const unitFormula = emptySeat.nodes.findIndex(node => node.querySelector('.math.display'));
      if (unitFormula >= 0) emptySeat.nodes.splice(unitFormula + 1, 0, drivers);
      if (!emptySeat.nodes.some(node => node.textContent.includes('Core lesson'))) {
        const lesson = document.createElement('p');
        lesson.className = 'lae-slide-takeaway lae-empty-lesson';
        lesson.innerHTML = '<strong>Core lesson:</strong> operators need both frequent operations <em>and</em> sufficient demand. Flying often does not help if the aircraft repeatedly flies empty.';
        emptySeat.nodes.push(lesson);
      }
      // Present-only talking points. Reading page and Notes keep the full text.
      const talking = (id, html) => {
        const frame = core.find(item => item.id === id);
        if (!frame) return;
        const box = document.createElement('div');
        box.className = 'lae-talking-points';
        box.innerHTML = html;
        frame.nodes = [box];
      };
      talking('one-completed-mission',
        '<p><strong>LAE</strong> is economic activity in low-altitude airspace, plus everything needed to complete a mission.</p>' +
        '<ul>' +
        '<li>Someone needs an <strong>outcome</strong>: delivery, inspection, or a medical transfer.</li>' +
        '<li>An <strong>operator</strong> flies or manages the aircraft.</li>' +
        '<li>Sites, energy, and maintenance.</li>' +
        '<li>Someone coordinates communications and traffic.</li>' +
        '<li>A customer or sponsor <strong>pays</strong>.</li>' +
        '<li>Finance, insurance, and other supporting services.</li>' +
        '</ul>');
      talking('how-lae-differs-from-traditional-aviation',
        '<ul>' +
        '<li><strong>Traditional:</strong> large aircraft, centralized airports, long high-altitude flights.</li>' +
        '<li><strong>LAE:</strong> short-distance, high-frequency, inside or between cities.</li>' +
        '<li>An <strong>entire ecosystem</strong> — sites, charging, digital coordination, insurance, maintenance — not only an airframe.</li>' +
        '<li>Different cost structures, operating models, and regulatory needs.</li>' +
        '</ul>');
      talking('four-ways-to-create-value-in-the-sky',
        '<ul>' +
        '<li><strong>Cargo and logistics</strong> — speed, reliability, or access.</li>' +
        '<li><strong>Passenger air mobility</strong> — door-to-door time savings.</li>' +
        '<li><strong>Industrial inspection</strong> — less disruption and risk.</li>' +
        '<li><strong>Emergency and public services</strong> — medical delivery, response, monitoring.</li>' +
        '</ul>' +
        '<p>Which of these creates enough value to cover cost?</p>');
      talking('value-of-time-vot',
        '<ul>' +
        '<li><strong>VOT:</strong> what a customer will pay to save time.</li>' +
        '<li>It varies by customer and by purpose.</li>' +
        '<li>Value of time saved = <strong>VOT × ΔT</strong>.</li>' +
        '</ul>');
      talking('generalized-cost-and-mode-choice',
        '<ul>' +
        '<li>Money cost: the fare.</li>' +
        '<li>Time cost: travel, waiting, boarding, transfers.</li>' +
        '<li><strong>GC = ticket price + VOT × travel time</strong>.</li><li>Also reliability, convenience, comfort, and perceived safety.</li>' +
        '<li>A faster mode can charge more, only up to the time it saves.</li>' +
        '</ul>');
      const waiting = core.find(frame => frame.id === 'door-to-door-friction-destroys-value-visual-1');
      if (waiting) {
        waiting.nodes = waiting.nodes.filter(node => {
          const text = node.textContent || '';
          return !text.includes('The next two examples apply VOT');
        });
      }
      const solved = core.find(frame => frame.id === 'finding-a-maximum-ticket-price-against-airport-express-equation-1');
      if (solved) {
        solved.nodes = solved.nodes.filter(node => {
          const text = node.textContent || '';
          return !text.includes('Actual demand also depends');
        });
      }
      talking('regulatory-sandboxes-in-hong-kong',
        '<ul>' +
        '<li>Test selected applications under <strong>controlled conditions</strong>.</li>' +
        '<li>Learn early, before wider deployment.</li>' +
        '<li>Reduce uncertainty before large investments.</li>' +
        '<li>Trial results help shape operating and safety requirements.</li>' +
        '<li>A sandbox does <strong>not</strong> remove safety requirements.</li>' +
        '<li>The Regulatory Sandbox is <strong>not</strong> Sandbox X.</li>' +
        '</ul>');
      talking('summary',
        '<ul>' +
        '<li>LAE is a <strong>whole system</strong>, not only an aircraft.</li>' +
        '<li>Value comes from time, cost or risk, access, or a mission other modes cannot do well.</li>' +
        '<li>Viability: willingness to pay, demand, utilization, load factor, and cost.</li>' +
        '<li>A sandbox supports testing. It does not remove safety duties.</li><li>Technology matters when it improves the economics of the full service.</li>' +
        '</ul>');

      const macao = core.find(frame => frame.id === 'hong-kongmacao-exercise-compare-price-ceilings-visual-1');
      if (macao) {
        const lead = macao.nodes.find(node => node.matches && node.matches('p') && (node.textContent || '').includes('Classroom exercise'));
        if (lead) lead.textContent = 'Setup only. VOT = HK$10 per minute. Classroom assumptions, not market fares.';
      }
      const split = core.find(frame => frame.id === 'illustrative-unit-economics-not-market-data-visual-1');
      if (split) {
        const lead = split.nodes.find(node => node.matches && node.matches('p') && (node.textContent || '').includes('HK$300'));
        if (lead) lead.textContent = 'Who keeps the HK$300?';
        const tail = split.nodes.find(node => node.matches && node.matches('p') && (node.textContent || '').includes('HK$50'));
        if (tail) tail.textContent = 'A HK$50 fare cut turns the HK$30 margin into a HK$20 loss.';
      }
      const empty = core.find(frame => frame.id === 'the-empty-seat-problem-and-unit-cost');
      if (empty) {
        empty.nodes = empty.nodes.filter(node => !(node.matches && node.matches('p') && (node.textContent || '').includes('Airlines amortise')));
        const lesson = empty.nodes.find(node => (node.textContent || '').includes('Core lesson'));
        if (lesson) lesson.textContent = 'Need both frequent flights and filled seats.';
      }

      const mapMoney = core.find(frame => frame.id === 'in-class-exercise-map-the-money');
      let mapMoneyAppendix = null;
      if (mapMoney) {
        mapMoneyAppendix = {
          ...mapMoney,
          id: 'in-class-exercise-map-the-money-appendix',
          title: 'In-class exercise: Map the Money',
          nodes: mapMoney.nodes.map(node => node.cloneNode(true)),
          appendix: true
        };
        const box = document.createElement('div');
        box.className = 'lae-talking-points';
        box.innerHTML =
          '<p>An air link between Hong Kong International Airport and Shenzhen airport.</p>' +
          '<table><thead><tr><th>Step</th><th>Prompt</th></tr></thead><tbody>' +
          '<tr><td>1. Fare ceiling</td><td>What is the most a traveller would pay for this air link, compared with the existing way of making the trip? Use VOT and generalized cost.</td></tr>' +
          '<tr><td>2. Who gets paid</td><td>Use the HK$300 fare split. Who along the value chain is paid, and what is left for the operator?</td></tr>' +
          '<tr><td>3. Cost per passenger</td><td>What is the cost per passenger? Use flights per day, seats, and load factor.</td></tr>' +
          '<tr><td>4. Meet in the middle</td><td>Does the fare a traveller will pay cover the cost per passenger? What does a lower load factor change?</td></tr>' +
          '</tbody></table>' +
          '<p class="lae-slide-takeaway lae-exercise-prompt"><strong>Apply the Week 1 tools: ceiling, who gets paid, then cost per passenger.</strong></p>';
        mapMoney.nodes = [box];
      }

      const rewriteText = (root, pairs) => {
        if (!root) return;
        const walk = node => {
          if (node.nodeType === Node.TEXT_NODE) {
            let value = node.nodeValue;
            pairs.forEach(([from, to]) => { if (value.includes(from)) value = value.split(from).join(to); });
            node.nodeValue = value;
            return;
          }
          [...node.childNodes].forEach(walk);
        };
        walk(root);
      };
      core.forEach(frame => {
        frame.nodes.forEach(node => rewriteText(node, [
          ['Scenario (illustrative):', 'Scenario:'],
          ['Airport Express (assumed for the exercise):', 'Airport Express:'],
          ['Air taxi (assumed):', 'Air taxi:'],
          ['Assumptions (classroom):', 'Assumptions:'],
          ['Setup only. VOT = HK$10 per minute. Classroom assumptions, not market fares.', 'VOT = HK$10 per minute.'],
          ['Classroom exercise. Consider a hypothetical air link between Hong Kong International Airport and Shenzhen airport. Setup only — no worked answers. Not an operating service.', 'An air link between Hong Kong International Airport and Shenzhen airport.']
        ]));
        frame.nodes.forEach(node => {
          const hits = [];
          const collect = el => {
            if (el.nodeType !== 1) return;
            const t = (el.textContent || '').trim();
            if (t === 'Not market shares · not firm names' || t.startsWith('Wide definition:')) hits.push(el);
            [...el.children].forEach(collect);
          };
          collect(node);
          hits.forEach(el => el.remove());
        });
      });
      const sandbox = core.find(frame => frame.id === 'regulatory-sandboxes-in-hong-kong');
      if (sandbox) {
        sandbox.nodes.forEach(node => {
          node.querySelectorAll('li').forEach(item => {
            if ((item.textContent || '').includes('Sandbox X')) item.remove();
          });
        });
      }

      const appendix = frames.filter(frame => !coreSet.has(frame.id));
      if (mapMoneyAppendix) appendix.unshift(mapMoneyAppendix);
      appendix.forEach(frame => { frame.appendix = true; });
      const divider = document.createElement('div');
      divider.className = 'lae-cover';
      divider.innerHTML = '<p class="lae-cover-label">LAE Course · Week 1</p><h2 class="lae-cover-heading">Appendix</h2><p class="lae-cover-subtitle">Optional detail, additional examples, and reference tables. The 21-slide class route ends here.</p>';
      const breakAfter = core.findIndex(frame => frame.id === 'a-three-step-viability-screen');
      const classFrames = [...core];
      classFrames.splice(breakAfter + 1, 0, breakFrame('break-before-slot-2', 1, 2,
        'Traveller choice, fare, regulation, and unit economics', core[breakAfter + 1].source));
      coreCount = classFrames.length;
      frames.splice(0, frames.length, ...classFrames, {
        id: 'appendix', title: 'Appendix · optional material', cover: true,
        source: sections[0], nodes: [divider], notes: [], appendixDivider: true
      }, ...appendix);
    } else console.warn('Week 1 presentation route has a missing frame; showing the complete deck in source order.');
  } else if (week?.[1] === '2') {
    // Three 45-minute slots: structure and HHI; costs and entry; pricing and sharing.
    const coreIds = [
      'title', 'learning-objectives', 'why-market-structure-matters-in-lae',
      'why-market-structure-matters-in-lae-visual-1',
      'what-economists-mean-by-market-structure-visual-1',
      'four-segments-four-competitive-logics', 'four-segments-four-competitive-logics-visual-1',
      'herfindahlhirschman-index-hhi', 'worked-illustration-classroom-shares-visual-1',
      'connecting-idea-what-hhi-does-not-tell-you',
      'fixed-cost-marginal-cost-and-average-cost-per-flight',
      'worked-illustration-rooftop-rent-visual-1',
      'economies-of-density-not-bigger-vehicles-visual-1',
      'entry-barriers-a-nasa-style-checklist', 'sunk-costs', 'limit-pricing',
      'worked-illustration-limit-price-and-shared-pads-visual-1',
      'hong-kong-experimentation-and-gba-scale',
      'bertrand-intuition', 'why-scarce-pads-change-the-story',
      'worked-illustration-capacity-vs-price-war-visual-1',
      'co-opetition-compete-on-service-share-the-roof',
      'worked-illustration-shared-rooftop-visual-1',
      'five-forces-as-a-closing-organiser',
      'in-class-exercise-one-corridor-one-chain-visual-1',
      'summary'
    ];
    const coreSet = new Set(coreIds);
    const core = frames.filter(frame => coreSet.has(frame.id));
    if (core.length === coreIds.length) {
      const classTitles = {
        'why-market-structure-matters-in-lae': 'From traditional aviation to LAE',
        'why-market-structure-matters-in-lae-visual-1': 'Week 2 map: sites along the value chain',
        'what-economists-mean-by-market-structure-visual-1': 'Define the market, then its structure',
        'four-segments-four-competitive-logics-visual-1': 'Four segments, four ways to compete',
        'worked-illustration-classroom-shares-visual-1': 'Equal shares or a dominant firm?',
        'fixed-cost-marginal-cost-and-average-cost-per-flight': 'Why flight volume changes average cost',
        'worked-illustration-rooftop-rent-visual-1': 'More flights spread pad rent',
        'economies-of-density-not-bigger-vehicles-visual-1': 'Density can reward an early operator',
        'worked-illustration-limit-price-and-shared-pads-visual-1': 'Shared pads lower an entrant’s cost',
        'worked-illustration-capacity-vs-price-war-visual-1': 'Scarce pads can soften a price war',
        'worked-illustration-shared-rooftop-visual-1': 'A shared roof cuts rent per flight',
        'five-forces-as-a-closing-organiser': 'Five forces as a closing organiser',
        'in-class-exercise-one-corridor-one-chain-visual-1': 'In-class exercise: one corridor, one chain'
      };

      // Present-only: Week 2 exercise slide carries setup + task under the prompt table.
      const w2Exercise = core.find(frame => frame.id === 'in-class-exercise-one-corridor-one-chain-visual-1');
      if (w2Exercise) {
        const w2Setup = [...w2Exercise.source.children].find(node =>
          node.matches('p') && node.textContent.includes('Classroom exercise'));
        if (w2Setup && !w2Exercise.nodes.some(node => node.textContent.includes('Classroom exercise'))) {
          w2Exercise.nodes.unshift(brief(w2Setup, 'lae-slide-context'));
        }
        const w2Task = [...w2Exercise.source.children].find(node =>
          node.matches('p') && node.textContent.trim().startsWith('Apply the Week 2 chain'));
        if (w2Task && !w2Exercise.nodes.some(node => node.textContent.includes('Apply the Week 2 chain'))) {
          const prompt = brief(w2Task, 'lae-slide-takeaway');
          prompt.classList.add('lae-exercise-prompt');
          w2Exercise.nodes.push(prompt);
        }
      }

      const breaks = {
        'connecting-idea-what-hhi-does-not-tell-you': {
          id: 'slot-2', slot: 2, topic: 'Cost and entry'
        },
        'hong-kong-experimentation-and-gba-scale': {
          id: 'slot-3', slot: 3, topic: 'Price competition and shared sites'
        }
      };
      const classFrames = [];
      core.forEach((frame, index) => {
        if (classTitles[frame.id]) frame.title = classTitles[frame.id];
        classFrames.push(frame);
        const nextSlot = breaks[frame.id];
        if (nextSlot) {
          classFrames.push(breakFrame(nextSlot.id, 2, nextSlot.slot, nextSlot.topic,
            core[index + 1]?.source || frame.source));
        }
      });
      const appendix = frames.filter(frame => !coreSet.has(frame.id));
      appendix.forEach(frame => { frame.appendix = true; });
      const divider = document.createElement('div');
      divider.className = 'lae-cover';
      divider.innerHTML = '<p class="lae-cover-label">LAE Course · Week 2</p><h2 class="lae-cover-heading">Appendix</h2><p class="lae-cover-subtitle">Optional detail and extra examples. The 26-slide class route ends here.</p>';
      coreCount = classFrames.length;
      frames.splice(0, frames.length, ...classFrames, {
        id: 'appendix', title: 'Appendix · optional material', cover: true,
        source: sections[0], nodes: [divider], notes: [], appendixDivider: true
      }, ...appendix);
    } else console.warn('Week 2 presentation route has a missing frame; showing the complete deck in source order.');
  } else if (week?.[1] === '3') {
    // Three 45-minute slots: cost stack; unit economics and revenue; breakeven and weather risk.
    const coreIds = [
      'title', 'learning-objectives', 'why-cost-and-revenue-structure-come-next',
      'capex-vs-opex', 'capex-vs-opex-visual-2',
      'a-simple-daily-economic-cost-approximation',
      'worked-illustration-investment-level-and-unit-cost-visual-1',
      'from-cost-stack-to-unit-economics-tool-chain-visual-1',
      'unit-economics-cask-and-mission-kilometres',
      'cask-cost-per-available-seat-kilometre',
      'worked-illustration-utilization-and-cask-visual-1',
      'cost-per-mission-kilometre', 'cost-per-mission-kilometre-visual-1',
      'revenue-models-more-than-one-transaction-type-visual-1',
      'revenue-management-not-fill-every-seat',
      'revenue-management-not-fill-every-seat-equation-1',
      'breakeven-volume', 'worked-illustration-price-and-breakeven-visual-1',
      'worked-illustration-load-factor-and-breakeven-flights-visual-1',
      'weather-downtime-and-risk-responses', 'managing-weather-risk',
      'profit-under-a-mixed-revenue-sketch',
      'worked-illustration-five-grounded-days-visual-1',
      'one-page-tool-map-from-investment-to-cash-visual-1', 'summary'
    ];
    const coreSet = new Set(coreIds);
    const core = frames.filter(frame => coreSet.has(frame.id));
    if (core.length === coreIds.length) {
      const classTitles = {
        'capex-vs-opex-visual-2': 'CAPEX / OPEX and fixed / variable are different axes',
        'worked-illustration-investment-level-and-unit-cost-visual-1': 'Investment level changes cost per mission',
        'from-cost-stack-to-unit-economics-tool-chain-visual-1': 'Cost to cash: the tool chain',
        'worked-illustration-utilization-and-cask-visual-1': 'More trips lower CASK',
        'cost-per-mission-kilometre-visual-1': 'More missions lower allocated cost per km',
        'revenue-models-more-than-one-transaction-type-visual-1': 'Who bears usage risk?',
        'revenue-management-not-fill-every-seat-equation-1': 'Revenue per flight',
        'worked-illustration-price-and-breakeven-visual-1': 'Price changes breakeven volume',
        'worked-illustration-load-factor-and-breakeven-flights-visual-1': 'Load factor changes breakeven flights',
        'worked-illustration-five-grounded-days-visual-1': 'Five grounded days: usage versus commitment',
        'one-page-tool-map-from-investment-to-cash-visual-1': 'From investment to cash'
      };
      const breaks = {
        'from-cost-stack-to-unit-economics-tool-chain-visual-1': {
          id: 'slot-2', slot: 2, topic: 'Unit economics and revenue'
        },
        'revenue-management-not-fill-every-seat-equation-1': {
          id: 'slot-3', slot: 3, topic: 'Breakeven and weather risk'
        }
      };
      const classFrames = [];
      core.forEach((frame, index) => {
        if (classTitles[frame.id]) frame.title = classTitles[frame.id];
        classFrames.push(frame);
        const nextSlot = breaks[frame.id];
        if (nextSlot) classFrames.push(breakFrame(nextSlot.id, 3, nextSlot.slot, nextSlot.topic,
          core[index + 1]?.source || frame.source));
      });
      const appendix = frames.filter(frame => !coreSet.has(frame.id));
      appendix.forEach(frame => { frame.appendix = true; });
      const divider = document.createElement('div');
      divider.className = 'lae-cover';
      divider.innerHTML = '<p class="lae-cover-label">LAE Course · Week 3</p><h2 class="lae-cover-heading">Appendix</h2><p class="lae-cover-subtitle">Optional detail, additional examples, and study prompts. The 25-slide class route ends here.</p>';
      coreCount = classFrames.length;
      frames.splice(0, frames.length, ...classFrames, {
        id: 'appendix', title: 'Appendix · optional material', cover: true,
        source: sections[0], nodes: [divider], notes: [], appendixDivider: true
      }, ...appendix);
    } else console.warn('Week 3 presentation route has a missing frame; showing the complete deck in source order.');
  }

  let classSlideCount = 0;
  frames.slice(0, coreCount).forEach(frame => {
    if (!frame.breakDivider) frame.classNumber = ++classSlideCount;
  });

  const launch = document.createElement('button');
  launch.type = 'button';
  launch.className = 'lae-present-launch';
  launch.textContent = isOrient ? 'Present Orient' : 'Present lesson';
  const pdf = [...page.querySelectorAll('a[href$=".pdf"]')].find(a => a.getAttribute('href').startsWith('slides/'));
  (page.querySelector('.lae-present-here') || pdf?.closest('p') || page.querySelector('h1') || page).insertAdjacentElement('afterend', launch);

  const dialog = document.createElement('dialog');
  dialog.className = 'lae-presentation';
  dialog.setAttribute('aria-label', 'Lesson presentation');
  dialog.innerHTML = `<div class="lae-present-toolbar"><label for="lae-slide-choice">Slide</label><select id="lae-slide-choice" aria-label="Choose slide"></select><span class="lae-slide-counter" aria-live="polite"></span><button type="button" data-close>Exit</button></div><div class="lae-present-layout"><section class="lae-slide" tabindex="-1"><h2 class="lae-slide-title"></h2><div class="lae-slide-body"></div><span class="lae-slide-hint" hidden>Scroll within this slide for more.</span></section><aside class="lae-present-notes" aria-label="Teaching notes" hidden><h3>Notes</h3><div class="lae-notes-body"></div></aside></div><div class="lae-present-controls"><div><button type="button" data-prev>← Previous</button><button type="button" data-next>Next →</button></div><div><button type="button" data-notes aria-pressed="false">Notes</button><button type="button" data-read>Read this section</button><button type="button" data-print>Print slides</button><button type="button" data-fullscreen>Full screen</button></div></div>`;
  document.body.append(dialog);
  const printDeck = document.createElement('div');
  printDeck.className = 'lae-print-deck';
  printDeck.setAttribute('aria-hidden', 'true');
  document.body.append(printDeck);
  const get = selector => dialog.querySelector(selector);
  const typesetMath = element => {
    if (!window.katex) return;
    for (const math of element.querySelectorAll('.math')) {
      if (math.querySelector('.katex')) continue;
      const tex = math.textContent.trim();
      if (tex) window.katex.render(tex, math, {
        displayMode: math.classList.contains('display'), throwOnError: false,
        macros: [], fleqn: false
      });
    }
  };
  const chooser = get('#lae-slide-choice');
  frames.forEach((frame, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = !coreCount ? `${index + 1}. ${frame.title}` :
      frame.appendixDivider ? 'Appendix · optional material' :
      frame.appendix ? `A${index - coreCount}. ${frame.title}` :
      frame.breakDivider ? frame.title : `${frame.classNumber}. ${frame.title}`;
    chooser.append(option);
  });
  let current = 0;
  let notesOpen = false;
  let ownsFullscreen = false;
  const urlFor = index => {
    const url = new URL(location.href);
    if (index === null) { url.searchParams.delete('present'); url.searchParams.delete('slide'); }
    else { url.searchParams.set('present', '1'); url.searchParams.set('slide', frames[index].id); }
    return url;
  };
  // Shrink text a little (never below 80%) when a slide would otherwise need scrolling.
  const fit = () => {
    const slide = get('.lae-slide');
    const body = get('.lae-slide-body');
    body.style.fontSize = '';
    for (let scale = 0.95; scale >= 0.8 && slide.scrollHeight > slide.clientHeight + 5; scale -= 0.05) {
      body.style.fontSize = `${scale.toFixed(2)}em`;
    }
  };
  const show = index => {
    current = Math.max(0, Math.min(frames.length - 1, index));
    const frame = frames[current];
    get('.lae-slide').classList.toggle('is-cover', !!frame.cover);
    get('.lae-slide-title').textContent = frame.cover ? '' : frame.title;
    get('.lae-slide-body').replaceChildren(...frame.nodes.map(clean));
    get('.lae-notes-body').replaceChildren(...frame.notes.map(clean));
    typesetMath(get('.lae-slide-body'));
    typesetMath(get('.lae-notes-body'));
    fit();
    get('.lae-slide-counter').textContent = !coreCount ? `${current + 1} / ${frames.length}` :
      current < coreCount ? (frame.breakDivider ? frame.title :
        `Class ${frame.classNumber} / ${classSlideCount}`) :
      current === coreCount ? 'Appendix · optional material' :
      `Appendix ${current - coreCount} / ${frames.length - coreCount - 1}`;
    chooser.value = String(current);
    get('[data-prev]').disabled = current === 0;
    get('[data-next]').disabled = current === frames.length - 1;
    get('.lae-slide').scrollTop = 0;
    get('.lae-present-notes').scrollTop = 0;
    history.replaceState(null, '', urlFor(current));
    get('.lae-slide').focus({preventScroll: true});
    requestAnimationFrame(() => { get('.lae-slide-hint').hidden = get('.lae-slide').scrollHeight <= get('.lae-slide').clientHeight + 5; });
  };
  window.addEventListener('resize', () => {
    if (dialog.open) { fit(); get('.lae-slide-hint').hidden = get('.lae-slide').scrollHeight <= get('.lae-slide').clientHeight + 5; }
  });
  const open = index => { if (!dialog.open) dialog.showModal(); show(index); };
  const close = (read = false) => {
    const source = frames[current].source;
    if (ownsFullscreen && document.fullscreenElement === dialog) document.exitFullscreen();
    ownsFullscreen = false;
    dialog.close();
    history.replaceState(null, '', urlFor(null));
    if (read) source.scrollIntoView({block: 'start'});
    else launch.focus({preventScroll: true});
  };
  launch.addEventListener('click', () => open(0));
  get('[data-close]').addEventListener('click', () => close());
  get('[data-read]').addEventListener('click', () => close(true));
  get('[data-prev]').addEventListener('click', () => show(current - 1));
  get('[data-next]').addEventListener('click', () => show(current + 1));
  chooser.addEventListener('change', () => show(Number(chooser.value)));
  get('[data-notes]').addEventListener('click', () => {
    notesOpen = !notesOpen;
    get('.lae-present-notes').hidden = !notesOpen;
    get('[data-notes]').setAttribute('aria-pressed', String(notesOpen));
    dialog.classList.toggle('show-notes', notesOpen);
    fit();
    get('.lae-slide-hint').hidden = get('.lae-slide').scrollHeight <= get('.lae-slide').clientHeight + 5;
  });
  get('[data-fullscreen]').addEventListener('click', async () => {
    if (document.fullscreenElement === dialog) { await document.exitFullscreen(); ownsFullscreen = false; }
    else if (dialog.requestFullscreen) { await dialog.requestFullscreen(); ownsFullscreen = true; }
  });
  get('[data-print]').addEventListener('click', () => {
    printDeck.replaceChildren(...frames.map((frame, index) => {
      const page = document.createElement('section');
      page.className = 'lae-print-slide';
      if (frame.cover) { page.classList.add('lae-print-cover'); page.append(...frame.nodes.map(clean)); }
      else {
        const heading = document.createElement('h2');
        heading.textContent = frame.appendix ? `A${index - coreCount}. ${frame.title}` : frame.title;
        page.append(heading, ...frame.nodes.map(clean));
      }
      return page;
    }));
    typesetMath(printDeck);
    document.body.classList.add('lae-printing');
    window.print();
  });
  window.addEventListener('afterprint', () => { document.body.classList.remove('lae-printing'); printDeck.replaceChildren(); });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('keydown', event => {
    if (event.target.closest('select,input,textarea')) return;
    if (['ArrowRight', 'PageDown'].includes(event.key) || (event.key === ' ' && !event.target.closest('button,a'))) { event.preventDefault(); show(current + 1); }
    if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); show(current - 1); }
    if (event.key === 'Home') { event.preventDefault(); show(0); }
    if (event.key === 'End') { event.preventDefault(); show(frames.length - 1); }
  });
  const params = new URLSearchParams(location.search);
  if (params.get('present') === '1') {
    const requested = params.get('slide')?.replace(/-part-[2-9]\d*$/, '');
    const index = frames.findIndex(frame => frame.id === requested);
    const initial = index < 0 ? 0 : index;
    if (document.readyState === 'complete') open(initial);
    else document.addEventListener('DOMContentLoaded', () => open(initial), {once: true});
  }
})();
