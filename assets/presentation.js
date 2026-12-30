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

  // An authored screen may open with a short question. Editing the reading
  // paragraph must not silently merge that screen into its next example.
  const cues = window.laeProjector?.read() || {};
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
      for (const name of ['href', 'xlink:href', 'clip-path', 'fill', 'stroke', 'filter', 'style', 'marker-start', 'marker-mid', 'marker-end']) {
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
  const contentChildren = section => direct(section, ':not(h2):not(h3):not(section):not(script):not(style)')
    .flatMap(node => {
      if (!node.matches('.lesson-exercise')) return [node];
      if (node.matches('.exercise-closing')) return [];
      if (node.matches('.exercise-inline')) {
        // Keep the original placement of a short task inside a longer section.
        const intro = node.querySelector('.exercise-prompt > p')?.cloneNode(true);
        if (!intro) return [];
        intro.classList.add('exercise-opening');
        if (node.dataset.slideId.includes('-activity-')) intro.classList.add('exercise-activity');
        return [intro];
      }
      return [...node.querySelectorAll('.exercise-prompt > *, .exercise-followup > *')];
    });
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
    for (const node of children.filter(child => child.matches('.exercise-activity') || child.matches('p') &&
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
      node.matches('p:not(.exercise-opening)') && !node.querySelector('.math.display')) &&
      lead.nodes.reduce((length, node) => length + node.textContent.trim().length, 0) <= 450;
    if (shortProse && !cues[lead.id] && (lead.source === next.source || lead.source.contains(next.source))) {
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
      'title', 'learning-objectives',
      'one-completed-mission-visual-1', 'policy-band-vs-flying-limits-visual-1',
      'how-lae-differs-from-traditional-aviation',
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
      // Present-only: the LAE definition from "One completed mission" (now appendix) leads the mission-system diagram.
      const missionVisual = core.find(frame => frame.id === 'one-completed-mission-visual-1');
      if (missionVisual && !missionVisual.nodes.some(node => (node.textContent || '').includes('everything needed to complete a mission'))) {
        const def = document.createElement('p');
        def.className = 'lae-slide-context';
        def.innerHTML = '<strong>LAE</strong> is economic activity in low-altitude airspace, plus everything needed to complete a mission.';
        missionVisual.nodes.unshift(def);
      }
      // Present-only: the discussion question from "Four ways to create value" (now appendix) closes the four-services table.
      if (!familyTable.nodes.some(node => (node.textContent || '').includes('Which of these creates enough value'))) {
        const q = document.createElement('p');
        q.className = 'lae-slide-takeaway';
        q.textContent = 'Which of these creates enough value to cover cost?';
        familyTable.nodes.push(q);
      }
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
      // Present-only concise wording pass (Week 1). Reading page and Notes keep the full text.
      talking('learning-objectives',
        '<p>By the end of Week 1 you should be able to:</p><ul>' +
        '<li><strong>Define</strong> LAE; distinguish it from traditional aviation.</li>' +
        '<li><strong>Identify</strong> the main LAE business opportunities.</li>' +
        '<li><strong>Map</strong> who creates value and who gets paid.</li>' +
        '<li><strong>Explain</strong> how Hong Kong’s regulatory sandbox supports market development without waiving safety requirements.</li>' +
        '<li><strong>Use</strong> simple calculations to assess commercial viability.</li>' +
        '</ul>');
      {
        const f = core.find(item => item.id === 'a-three-step-viability-screen');
        if (f) f.nodes = f.nodes.map(node => {
          if (!(node.matches && node.matches('p') && (node.textContent || '').trim().startsWith('Core lesson: time savings'))) return node;
          const ul = document.createElement('ul');
          ul.className = 'lae-concise-lesson';
          ul.innerHTML = '<li><strong>Core lesson:</strong> time savings support willingness to pay.</li>' +
            '<li>But fare, demand, costs, and investment determine financial viability.</li>';
          return ul;
        });
      }
      {
        const f = core.find(item => item.id === 'finding-a-maximum-ticket-price-against-airport-express');
        if (f) f.nodes.forEach(node => {
          if (node.matches && node.matches('p') && (node.textContent || '').includes('what is the most a time-sensitive traveller')) {
            node.innerHTML = '<strong>Scenario:</strong> the most a time-sensitive traveller would pay for an air taxi rather than the Airport Express. <strong>VOT = HK$10 per minute</strong>.';
          }
        });
      }
      core.forEach(frame => frame.nodes.forEach(node => rewriteText(node, [
        ['What is the most a traveller would pay for this air link, compared with the existing way of making the trip? Use VOT and generalized cost.',
         'Maximum fare vs the existing trip? Use VOT and generalized cost.'],
        ['Use the HK$300 fare split. Who along the value chain is paid, and what is left for the operator?',
         'Use the HK$300 fare split: who gets paid, and what is left for the operator?'],
        ['Does the fare a traveller will pay cover the cost per passenger? What does a lower load factor change?',
         'Does the traveller’s fare cover the cost per passenger? Effect of a lower load factor?']
      ])));

      const sandbox = core.find(frame => frame.id === 'regulatory-sandboxes-in-hong-kong');
      if (sandbox) {
        sandbox.nodes.forEach(node => {
          node.querySelectorAll('li').forEach(item => {
            if ((item.textContent || '').includes('Sandbox X')) item.remove();
          });
        });
      }

      // Present-only first-time-learner clarity pass (Week 1). Wording only; reading page and Notes unchanged.
      {
        const byId = id => core.find(item => item.id === id);
        const mk = (tag, cls, html) => { const el = document.createElement(tag); if (cls) el.className = cls; el.innerHTML = html; return el; };
        const replaceTalking = (id, html) => { const f = byId(id); const box = f && f.nodes.find(n => n.matches && n.matches('.lae-talking-points')); if (box) box.innerHTML = html; };
        const swap = (root, from, to) => rewriteText(root, [[from, to]]);

        // Slide 2: spell out LAE on its first appearance in the deck.
        { const f = byId('learning-objectives'); if (f) f.nodes.forEach(n => swap(n, 'LAE; distinguish it', 'LAE (low-altitude economy); distinguish it')); }

        // Slide 4: explain SUA, AGL and CAD the first time they appear.
        { const f = byId('policy-band-vs-flying-limits-visual-1');
          if (f && !f.nodes.some(n => (n.textContent || '').includes('SUA = small unmanned aircraft'))) {
            const key = mk('p', 'lae-slide-context lae-learner-key',
              '<strong>SUA</strong> = small unmanned aircraft · <strong>AGL</strong> = above ground level · <strong>CAD</strong> = Civil Aviation Department');
            key.style.fontSize = '0.78em';
            f.nodes.push(key);
          } }

        // Slide 6: plain column headings; name the vertiport and load factor; explain the funding contrast.
        { const f = byId('how-to-read-each-family-economically-visual-1');
          if (f) f.nodes.forEach(n => {
            const ths = n.querySelectorAll ? [...n.querySelectorAll('th')] : [];
            ths.forEach(th => {
              const t = th.textContent.trim();
              if (t === 'Family') th.textContent = 'Service';
              if (t.startsWith('Typical binding constraints')) th.textContent = 'Typical limits';
            });
            swap(n, 'Vertiport access, load factor', 'Vertiport (take-off and landing site) access, load factor (share of seats filled)');
            swap(n, 'funding (availability vs usage)', 'funding (paid to be available vs paid per use)');
          }); }

        // Slide 7: define ΔT.
        replaceTalking('value-of-time-vot',
          '<ul>' +
          '<li><strong>VOT:</strong> what a customer will pay to save time.</li>' +
          '<li>It varies by customer and by purpose.</li>' +
          '<li>Value of time saved = <strong>VOT × ΔT</strong>, where <strong>ΔT</strong> = time saved compared with the best alternative.</li>' +
          '</ul>');

        // Slide 8: restore step 3 so the "three-step" screen shows three steps; say what NPV asks.
        { const f = byId('a-three-step-viability-screen');
          if (f && !f.nodes.some(n => (n.textContent || '').includes('justify the initial investment'))) {
            const ol = f.nodes.map(n => n.matches && n.matches('ol') ? n : (n.querySelector ? n.querySelector('ol') : null)).find(Boolean);
            if (ol) {
              // The profit equation (step 2) follows the list, so step 3 goes after the equation.
              const eq = [...f.nodes].find(n => n.querySelector && n.querySelector('.math.display'));
              const step3 = mk(eq ? 'p' : 'li', eq ? 'lae-learner-step3' : '',
                '<strong>3. Does the project justify the initial investment?</strong> (NPV, net present value: is the future profit enough to justify that investment?)');
              if (eq) { step3.style.marginTop = '0.2em'; f.nodes.splice(f.nodes.indexOf(eq) + 1, 0, step3); }
              else { step3.value = 3; ol.append(step3); }
            }
          } }

        // Slide 9: plain-English generalized cost; fix the dangling "Also" bullet and the clipped last bullet.
        replaceTalking('generalized-cost-and-mode-choice',
          '<ul>' +
          '<li><strong>Generalized cost (GC)</strong> puts money and time on one scale, so travellers can compare modes (ways of travelling).</li>' +
          '<li>Money cost: the fare. Time cost: travel, waiting, boarding, transfers.</li>' +
          '<li><strong>GC = ticket price + VOT × travel time</strong>.</li>' +
          '<li>Travellers also weigh reliability, convenience, comfort, and perceived safety.</li>' +
          '<li>All else equal, the traveller prefers the <strong>lower</strong> GC.</li>' +
          '<li>A faster mode can charge more, but only up to the value of the time it saves on the full journey.</li>' +
          '</ul>');

        // Slide 10: plain case label and the takeaway.
        { const f = byId('door-to-door-friction-destroys-value-visual-1');
          if (f) {
            f.nodes.forEach(n => swap(n, 'Case B: friction shock', 'Case B: long waits'));
            if (!f.nodes.some(n => (n.textContent || '').includes('fast aircraft does not guarantee')))
              f.nodes.push(mk('p', 'lae-slide-takeaway', 'A fast aircraft does not guarantee a valuable service: waiting can sharply reduce the value of the time saved.'));
          } }

        // Slide 11: complete the scenario sentence; say what GC_AE is.
        { const f = byId('finding-a-maximum-ticket-price-against-airport-express');
          if (f) {
            f.nodes.forEach(n => { if (n.matches && n.matches('p')) swap(n, '<strong>Scenario:</strong> the most', '<strong>Scenario:</strong> what is the most'); });
            f.nodes.forEach(n => { if (n.matches && n.matches('p') && n.innerHTML.includes('<strong>Scenario:</strong> the most')) n.innerHTML = n.innerHTML.replace('<strong>Scenario:</strong> the most', '<strong>Scenario:</strong> what is the most'); });
            if (!f.nodes.some(n => (n.textContent || '').includes('generalized cost of the Airport Express trip')))
              f.nodes.push(mk('p', 'lae-slide-context', '<strong>GC</strong> with subscript <strong>AE</strong> = the generalized cost of the Airport Express trip: its fare plus the value of its travel time.'));
          } }

        // Slide 11: the scenario is a question, so end it with a question mark.
        { const f = byId('finding-a-maximum-ticket-price-against-airport-express');
          if (f) f.nodes.forEach(n => swap(n, 'rather than the Airport Express. ', 'rather than the Airport Express? ')); }

        // Slide 12: define P and say what the result means.
        { const f = byId('finding-a-maximum-ticket-price-against-airport-express-equation-1');
          if (f) {
            f.nodes.forEach(n => { if (n.matches && n.matches('p')) swap(n, 'journey 8 minutes. Match the same generalized cost:', 'journey 8 minutes. P = the air-taxi fare. Set the air taxi’s generalized cost equal to the Airport Express’s:'); });
            if (!f.nodes.some(n => (n.textContent || '').includes('fare ceiling:')))
              f.nodes.push(mk('p', 'lae-slide-takeaway', '<strong>HK$275 is the fare ceiling:</strong> the highest air-taxi fare at which the traveller is still as well off as on the Airport Express.'));
          } }

        // Slide 13: restore the setup and say what to compute, without answers.
        { const f = byId('hong-kongmacao-exercise-compare-price-ceilings-visual-1');
          if (f) {
            const lead = f.nodes.find(n => n.matches && n.matches('p') && (n.textContent || '').includes('VOT = HK$10 per minute'));
            if (lead) lead.textContent = 'A proposed air option between Hong Kong and Macao takes 20 minutes, with an unknown fare P*. Compare it with the helicopter, bus, and ferry. VOT = HK$10 per minute.';
            f.nodes.forEach(n => { if (n.matches && n.matches('p')) swap(n, 'Compute and compare price ceilings for different substitutes.', 'For each substitute, find the highest air fare P* that gives the same generalized cost as that substitute. Then compare the three ceilings.'); });
          } }

        // Slide 14: name vertiport and UTM; fit the full table on one screen.
        { const f = byId('illustrative-unit-economics-not-market-data-visual-1');
          if (f) {
            const lead = f.nodes.find(n => n.matches && n.matches('p') && (n.textContent || '').includes('Who keeps the HK$300'));
            if (lead) { lead.textContent = 'Who keeps the HK$300? Vertiport = take-off and landing site; UTM = unmanned aircraft system traffic management.'; lead.style.fontSize = '0.85em'; }
            f.nodes.forEach(n => {
              const t = n.matches && n.matches('table') ? n : (n.querySelector ? n.querySelector('table.fare-split') : null);
              if (t) t.querySelectorAll('th,td').forEach(c => { c.style.paddingTop = '0.22em'; c.style.paddingBottom = '0.22em'; });
            });
          } }

        // Slide 15: define the sandbox before listing what it aims to do.
        { const f = byId('regulatory-sandboxes-in-hong-kong');
          const box = f && f.nodes.find(n => n.matches && n.matches('.lae-talking-points'));
          if (box && !box.textContent.includes('A regulatory sandbox lets')) {
            const p = mk('p', '', 'A <strong>regulatory sandbox</strong> lets companies and public agencies test selected LAE applications under controlled conditions. It aims to:');
            box.prepend(p);
            const first = box.querySelector('li');
            if (first && first.textContent.includes('Test selected applications')) first.innerHTML = 'Test safely on approved routes and operating conditions.';
          } }

        // Slide 16: say why seats are empty-seat problem; define eVTOL; restore the core lesson.
        { const f = byId('the-empty-seat-problem-and-unit-cost');
          if (f && !f.nodes.some(n => (n.textContent || '').includes('handful of seats'))) {
            const lead = mk('p', 'lae-slide-context',
              'Many <strong>eVTOL</strong> (electric vertical take-off and landing) concepts have only a handful of seats, often <strong>four</strong>. The fixed cost is then spread over few passengers.');
            lead.style.fontSize = '0.85em';
            f.nodes.unshift(lead);
          }
          if (f) { const lesson = f.nodes.find(n => (n.textContent || '').includes('Need both frequent flights'));
            if (lesson) lesson.textContent = 'Operators need both frequent flights and filled seats.'; }
        }

        // Slide 17: show how variable cost per passenger is worked out.
        { const f = byId('illustrative-comparison-visual-1');
          if (f && !f.nodes.some(n => (n.textContent || '').includes('paying passengers on that flight')))
            f.nodes.push(mk('p', 'lae-slide-takeaway', 'Variable cost per passenger = HK$100 per flight ÷ paying passengers per flight. Case A: 4 × 0.5 = 2, so 100 ÷ 2 = HK$50. Case B: 4 × 0.8 = 3.2, so 100 ÷ 3.2 = HK$31.25.'));
        }

      }


      const appendix = frames.filter(frame => !coreSet.has(frame.id));
      if (mapMoneyAppendix) appendix.unshift(mapMoneyAppendix);
      appendix.forEach(frame => { frame.appendix = true; });
      const divider = document.createElement('div');
      divider.className = 'lae-cover';
      divider.innerHTML = '<p class="lae-cover-label">LAE Course · Week 1</p><h2 class="lae-cover-heading">Appendix</h2><p class="lae-cover-subtitle">Optional detail, additional examples, and reference tables. The 19-slide class route ends here.</p>';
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
    // Lesson-2-aligned class route (Present-only). Reading page unchanged.
    // Moved to appendix: four-segments prose twin, "what HHI does not tell you".
    // Breaks moved to where Lesson 2 actually paused: after the four segments, after limit pricing.
    const coreIds = [
      'title', 'learning-objectives',
      'why-market-structure-matters-in-lae-visual-1',
      'what-economists-mean-by-market-structure-visual-1',
      'four-segments-four-competitive-logics',
      'herfindahlhirschman-index-hhi', 'worked-illustration-classroom-shares-visual-1',
      'fixed-cost-marginal-cost-and-average-cost-per-flight',
      'worked-illustration-rooftop-rent-visual-1',
      'entry-barriers-a-nasa-style-checklist', 'sunk-costs', 'limit-pricing',
      'worked-illustration-limit-price-and-shared-pads-visual-1',
      'hong-kong-experimentation-and-gba-scale',
      'bertrand-intuition',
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
        'in-class-exercise-one-corridor-one-chain-visual-1': 'Group exercise: one corridor, one chain',
        'four-segments-four-competitive-logics': 'Four segments, four ways to compete'
      };


      const breaks = {
        'four-segments-four-competitive-logics': {
          id: 'slot-2', slot: 2, topic: 'Concentration, cost and entry'
        },
        'limit-pricing': {
          id: 'slot-3', slot: 3, topic: 'Shared pads, price competition and five forces'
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
      // Present-only talking points for Week 2. Reading page and Notes keep the full text.
      const w2talking = (id, html) => {
        const frame = core.find(item => item.id === id);
        if (!frame) return;
        const box = document.createElement('div');
        box.className = 'lae-talking-points';
        box.innerHTML = html;
        frame.nodes = [box];
      };
      const w2drop = (id, phrases) => {
        const frame = core.find(item => item.id === id);
        if (!frame) return;
        frame.nodes.forEach(node => {
          const hits = [];
          const collect = el => {
            if (el.nodeType !== 1) return;
            const t = (el.textContent || '').trim();
            if (phrases.some(ph => t === ph || t.startsWith(ph))) hits.push(el);
            [...el.children].forEach(collect);
          };
          collect(node);
          hits.forEach(el => el.remove());
        });
      };
      const w2replace = (id, pairs) => {
        const frame = core.find(item => item.id === id);
        if (!frame) return;
        frame.nodes.forEach(root => {
          const walk = node => {
            if (node.nodeType === Node.TEXT_NODE) {
              let v = node.nodeValue;
              pairs.forEach(([a, b]) => { if (v.includes(a)) v = v.split(a).join(b); });
              node.nodeValue = v;
              return;
            }
            [...node.childNodes].forEach(walk);
          };
          walk(root);
        });
      };

      w2talking('learning-objectives',
        '<p>By the end of Week 2 you should be able to:</p><ol>' +
        '<li><strong>Explain</strong> how market structure shapes competition in different LAE services.</li>' +
        '<li><strong>Explain</strong> how utilization and route density can reduce average cost.</li>' +
        '<li><strong>Identify</strong> the main barriers that make entry costly or difficult.</li>' +
        '<li><strong>Connect</strong> the tools: define the market → HHI → sites and density → entry and limit pricing → price and capacity → sharing.</li>' +
        '<li><strong>Evaluate</strong> how Hong Kong and the wider GBA may contribute complementary capabilities.</li>' +
        '</ol>');

      w2talking('why-market-structure-matters-in-lae',
        '<ul>' +
        '<li><strong>Review: traditional aviation.</strong> Large aircraft, centralized airports, long flights, an airline network. The players are well known.</li>' +
        '<li><strong>Then LAE.</strong> Not a mini-airline: short-distance, high-frequency, an entire ecosystem — sites, charging, digital coordination, insurance, maintenance.</li>' +
        '<li>Many sites instead of one airport, so operators must coordinate landing, take-off and storage themselves.</li>' +
        '<li><strong>Week 2 question:</strong> in this corridor or segment, who has bargaining power, and why?</li>' +
        '</ul>');

      w2talking('what-economists-mean-by-market-structure-visual-1',
        '<p>Name the <strong>defined market</strong> first: product + geography + customer type.</p>' +
        '<table><thead><tr><th>Structure</th><th>Plain meaning</th><th>Effect on the Week 1 calculation</th></tr></thead><tbody>' +
        '<tr><td><strong>Monopoly</strong></td><td>One provider serves the defined market.</td><td>Week 1 assumed this: calculate the price, then viability.</td></tr>' +
        '<tr><td><strong>Oligopoly</strong></td><td>A small number of large players watch each other.</td><td>Price roughly holds; quantity is shared.</td></tr>' +
        '<tr><td><strong>Perfect competition</strong></td><td>Many small sellers of a homogeneous product.</td><td>Price falls toward cost plus a markup; only cost or other advantages remain.</td></tr>' +
        '</tbody></table>' +
        '<p>What moves a market from one to the next? <strong>Entry barriers.</strong></p>' +
        '<p>LAE is not one market: logistics, air taxis, inspection and EMS can be different competitive games.</p>');

      w2talking('four-segments-four-competitive-logics',
        '<p>Who rivals whom, and on what?</p><ol>' +
        '<li><strong>Last-mile logistics</strong> — competes with road and rider delivery; speed and cost rule.</li>' +
        '<li><strong>Passenger air taxis</strong> — time is the product.</li>' +
        '<li><strong>Industrial inspection and surveying</strong> — competes with satellites, balloons and planes; reliability, access and cost.</li>' +
        '<li><strong>Emergency medical services (EMS)</strong> — competes with helicopters; high willingness to pay.</li>' +
        '</ol>' +
        '<p>Which segment has the highest entry barrier? Which would you enter?</p>');

      {
        const f = core.find(item => item.id === 'herfindahlhirschman-index-hhi');
        if (f) {
          f.nodes = f.nodes.filter(n => {
            const t = n.textContent || '';
            return !t.startsWith('Concentration asks') && !t.startsWith('HHI is a concentration score');
          });
          f.nodes.forEach(n => {
            if (!n.querySelectorAll) return;
            n.querySelectorAll('li').forEach(li => {
              const t = li.textContent || '';
              if (t.startsWith('Policy use in this course')) li.remove();
              else if (t.includes('market share') && t.includes('percent'))
                li.textContent = 'Square each firm’s market share (in percent) and add them up. One firm with 100%: 100² = 10,000. Two equal firms: 50² + 50² = 5,000.';
            });
          });
          const tail = document.createElement('ul');
          tail.innerHTML = '<li>A higher HHI means market shares are more concentrated. How do alternatives and entry barriers affect competition here?</li><li>Governments also use HHI, for example when firms merge.</li>';
          f.nodes.push(tail);
        }
      }

      w2replace('worked-illustration-classroom-shares-visual-1', [['Scenario (illustrative):', 'Scenario:']]);
      {
        const f = core.find(item => item.id === 'worked-illustration-classroom-shares-visual-1');
        if (f) {
          f.nodes = f.nodes.filter(n => !(n.textContent || '').includes('Case B is far more concentrated'));
          const q = document.createElement('p');
          q.className = 'lae-slide-takeaway';
          q.innerHTML = '<strong>Which market would you enter, A or B?</strong>';
          f.nodes.push(q);
        }
      }

      w2replace('worked-illustration-rooftop-rent-visual-1', [['Assumptions (illustrative):', 'Assumptions:']]);
      w2replace('worked-illustration-limit-price-and-shared-pads-visual-1', [['Assumptions (illustrative):', 'Assumptions:']]);
      w2replace('worked-illustration-capacity-vs-price-war-visual-1', [['Assumptions (illustrative):', 'Assumptions:']]);
      {
        const f = core.find(item => item.id === 'worked-illustration-capacity-vs-price-war-visual-1');
        if (f) f.nodes.forEach(node => {
          if (!node.querySelectorAll) return;
          node.querySelectorAll('td').forEach(td => {
            if (!(td.textContent || '').includes('Scarcity can support margins')) return;
            const w = document.createTreeWalker(td, NodeFilter.SHOW_TEXT);
            let n; let cut = false;
            const rm = [];
            while ((n = w.nextNode())) {
              if (cut) { rm.push(n); continue; }
              const i = n.nodeValue.indexOf('not a promise');
              if (i >= 0) { n.nodeValue = n.nodeValue.slice(0, i).replace(/\s*—\s*$/, ''); cut = true; }
            }
            rm.forEach(x => x.parentNode.removeChild(x));
          });
        });
      }

      w2talking('entry-barriers-a-nasa-style-checklist',
        '<p>NASA’s UAM market work (2018) — three barriers:</p><ol>' +
        '<li><strong>Regulatory / certification</strong> — testing, documentation and approvals.</li>' +
        '<li><strong>Infrastructure availability</strong> — scarce sites, power and ground systems.</li>' +
        '<li><strong>Public perception</strong> — noise, privacy, or visual concerns.</li>' +
        '</ol>');

      w2talking('sunk-costs',
        '<ul>' +
        '<li><strong>Sunk cost:</strong> spending you cannot recover if you exit.</li>' +
        '<li>Examples: certification, building a pad or vertiport, building hospital connections.</li>' +
        '<li>High sunk entry costs deter start-ups — and protect whoever has already entered.</li>' +
        '</ul>');

      {
        const f = core.find(item => item.id === 'limit-pricing');
        if (f) {
          const formula = f.nodes.filter(n => !(n.matches && n.matches('p') && (n.textContent || '').includes('Limit pricing')));
          const list = document.createElement('ul');
          list.innerHTML =
            '<li>A high monopoly price attracts entry.</li>' +
            '<li><strong>Limit pricing:</strong> price low enough that an entrant cannot cover its average cost, including its sunk entry cost.</li>' +
            '<li>The entrant must pay the sunk cost; the incumbent already paid it.</li>' +
            '<li>Compare with the Week 1 maximum price customers will pay.</li>';
          f.nodes = [list, ...formula];
        }
      }

      {
        const f = core.find(item => item.id === 'worked-illustration-limit-price-and-shared-pads-visual-1');
        if (f) {
          f.nodes = f.nodes.filter(n => !(n.textContent || '').includes('moat'));
          const q = document.createElement('p');
          q.className = 'lae-slide-takeaway';
          q.innerHTML = 'Higher entry cost → more room to price without attracting entry. Does regulation require each firm to own its pad, or allow sharing?';
          f.nodes.push(q);
        }
      }

      w2talking('hong-kong-experimentation-and-gba-scale',
        '<ul>' +
        '<li><strong>GBA:</strong> aircraft, electronics, batteries and supply chains.</li>' +
        '<li><strong>Hong Kong:</strong> dense urban testing; finance, insurance, logistics, legal and professional services.</li>' +
        '<li><strong>Sandbox</strong> and <strong>Sandbox X</strong> (two distinct programmes): trials show what is viable.</li>' +
        '<li>Entering during a sandbox can mean lower sunk cost than entering later.</li>' +
        '<li>Cross-boundary routes need coordination, including different height limits.</li>' +
        '</ul>');

      {
        const f = core.find(item => item.id === 'bertrand-intuition');
        if (f) {
          const formula = f.nodes.filter(n => !(n.matches && n.matches('p') && (n.textContent || '').includes('homogeneous service')));
          const list = document.createElement('ul');
          list.innerHTML =
            '<li>Two operators, same service, unconstrained capacity: undercutting drives price toward marginal cost.</li>' +
            '<li>Escape the trap by being different: reliability (EMS), brand, landing location (passengers).</li>' +
            '<li>Most likely for drone delivery of goods.</li>';
          f.nodes = [list, ...formula];
        }
      }

      w2talking('five-forces-as-a-closing-organiser',
        '<ul>' +
        '<li><strong>Rivalry among operators.</strong> HHI; Bertrand undercutting; scarce pads.</li>' +
        '<li><strong>Threat of new entrants.</strong> Entry barriers, sunk costs, limit pricing, shared pads.</li>' +
        '<li><strong>Bargaining power of suppliers.</strong> Drone makers (OEMs); pad, vertiport and rooftop owners.</li>' +
        '<li><strong>Bargaining power of buyers.</strong> Many small customers vs a few large ones (e.g. hospitals).</li>' +
        '<li><strong>Threat of substitutes.</strong> Week 1: helicopter, bus or ferry on Hong Kong–Macao.</li>' +
        '</ul>');


      w2talking('summary',
        '<ul>' +
        '<li>Define the market before measuring concentration.</li>' +
        '<li><strong>Entry barriers</strong> decide whether a market stays profitable.</li>' +
        '<li>Scarce sites and density can lower average cost and make entry harder.</li>' +
        '<li>Scarce pads can soften a price war; sharing can cut fixed cost.</li>' +
        '<li>Five forces: is this market worth entering?</li>' +
        '</ul>');

      w2replace('worked-illustration-shared-rooftop-visual-1', [
        ['Assumptions (illustrative):', 'Assumptions:'],
        [' — if the access rules work', '']
      ]);
      w2talking('why-scarce-pads-change-the-story',
        '<ul>' +
        '<li>Pad or vertiport rules may cap how many movements each operator can run.</li>' +
        '<li>If total capacity is below demand, no firm can serve the whole market by cutting price.</li>' +
        '<li>So capacity limits can soften a price war.</li>' +
        '<li>Reliability, schedule, access and brand can also set services apart.</li>' +
        '</ul>');
      w2talking('co-opetition-compete-on-service-share-the-roof',
        '<p>Airlines compete for passengers but share lounges or codeshares. Early LAE operators may split the same way:</p>' +
        '<ul>' +
        '<li><strong>Compete</strong> on vehicle, app, reliability and brand.</li>' +
        '<li><strong>Cooperate</strong> on scarce landing sites, charging or digital traffic coordination.</li>' +
        '<li>Sharing lowers sunk cost for those inside; a new entrant may not get the same access.</li>' +
        '</ul>');

      // Present-only concise wording pass (Week 2). Reading page and Notes keep the full text.
      w2talking('learning-objectives',
        '<p>By the end of Week 2 you should be able to:</p><ol>' +
        '<li><strong>Explain</strong> how market structure shapes competition across LAE services.</li>' +
        '<li><strong>Explain</strong> how utilization and route density can reduce average cost.</li>' +
        '<li><strong>Identify</strong> the main barriers to entry.</li>' +
        '<li><strong>Connect</strong> the tools: define the market → HHI → sites and density → entry and limit pricing → price and capacity → sharing.</li>' +
        '<li><strong>Evaluate</strong> how Hong Kong and the wider GBA may contribute complementary capabilities.</li>' +
        '</ol>');
      w2replace('what-economists-mean-by-market-structure-visual-1', [
        ['One provider serves the defined market.', 'One provider.'],
        ['Week 1 assumed this: calculate the price, then viability.', 'Week 1 assumption: price, then viability.'],
        ['A small number of large players watch each other.', 'A few large players, watching each other.'],
        ['Many small sellers of a homogeneous product.', 'Many small sellers; homogeneous product.'],
        ['Price falls toward cost plus a markup; only cost or other advantages remain.', 'Price nears cost plus a markup; only cost or other advantages remain.'],
        ['LAE is not one market: logistics, air taxis, inspection and EMS can be different competitive games.', 'LAE is not one market: logistics, air taxis, inspection and EMS can compete differently.']
      ]);
      w2replace('herfindahlhirschman-index-hhi', [
        ['Square each firm’s market share (in percent) and add them up. One firm with 100%: 100² = 10,000. Two equal firms: 50² + 50² = 5,000.',
         'Square each firm’s share (in percent) and add them up. One firm with 100%: 100² = 10,000. Two equal firms: 50² + 50² = 5,000.'],
        ['; four equal 25% firms contribute ', '§DROP§']
      ]);
      {
        const f = core.find(item => item.id === 'herfindahlhirschman-index-hhi');
        if (f) f.nodes.forEach(node => {
          if (!node.querySelectorAll) return;
          node.querySelectorAll('li').forEach(li => {
            const w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
            let n; let cut = false; const rm = [];
            while ((n = w.nextNode())) {
              if (cut) { rm.push(n); continue; }
              const i = n.nodeValue.indexOf('§DROP§');
              if (i >= 0) { n.nodeValue = n.nodeValue.slice(0, i) + '.'; cut = true; }
            }
            rm.forEach(x => x.parentNode.removeChild(x));
          });
        });
      }
      w2replace('fixed-cost-marginal-cost-and-average-cost-per-flight', [
        ['To see why landing pads and utilization dominate LAE competition, separate two cost ideas:',
         'Why landing pads and utilization dominate LAE competition: two cost ideas.']
      ]);
      w2replace('limit-pricing', [
        ['price low enough that an entrant cannot cover its average cost, including its sunk entry cost.',
         'price low enough that an entrant cannot cover its average cost (including sunk entry cost).'],
        ['The entrant must pay the sunk cost; the incumbent already paid it.',
         'Entrant: must still pay the sunk cost. Incumbent: already paid it.']
      ]);
      w2replace('co-opetition-compete-on-service-share-the-roof', [
        ['Airlines compete for passengers but share lounges or codeshares. Early LAE operators may split the same way:',
         'Airlines compete for passengers but share lounges or codeshares. Early LAE operators may do the same:']
      ]);

      // Caveat lines inside Week 2 diagrams (Present only; the SVG on the reading page is unchanged).
      {
        const f = core.find(item => item.id === 'economies-of-density-not-bigger-vehicles-visual-1');
        if (f) f.nodes.forEach(node => {
          if (!node.querySelectorAll) return;
          node.querySelectorAll('svg text').forEach(t => {
            const v = (t.textContent || '').trim();
            if (v === 'Density feedback — not automatic monopoly') t.textContent = 'Density feedback';
            else if (v.includes('schematic only')) t.textContent = 'More volume on the same pad / corridor';
            else if (v === '⚠' || v === 'Not automatic monopoly' || v.startsWith('Entry · regulation · rival pads')) t.remove();
          });
          node.querySelectorAll('svg rect[y="300"]').forEach(r => r.remove());
          node.querySelectorAll('.wdiag-cap, figcaption').forEach(c => {
            if ((c.textContent || '').includes('not automatic monopoly')) c.remove();
          });
        });
      }

      // First-time learner pass (Week 2, Present only). Reading page and Notes keep the full text.
      w2replace('learning-objectives', [
        ['how utilization and route density can reduce average cost.',
         'how utilization and route density (more flights on the same corridor or pad) can reduce average cost.'],
        ['define the market → HHI →', 'define the market → HHI (concentration score) →'],
        ['the wider GBA may', 'the wider Greater Bay Area (GBA) may']
      ]);
      w2replace('what-economists-mean-by-market-structure-visual-1', [
        ['One provider.', 'One provider serves the defined market.'],
        ['Week 1 assumption: price, then viability.', 'Week 1 assumed one provider: set the price, then check viability.'],
        ['Many small sellers; homogeneous product.', 'Many small sellers of a homogeneous product (customers see the offers as the same).'],
        ['Price nears cost plus a markup;', 'Price falls toward cost plus a markup;'],
        ['inspection and EMS can compete differently.', 'inspection and emergency medical services (EMS) can compete differently.']
      ]);
      {
        const f = core.find(item => item.id === 'what-economists-mean-by-market-structure-visual-1');
        if (f) f.nodes.forEach(node => {
          if (!node.querySelectorAll) return;
          node.querySelectorAll('p').forEach(pEl => {
            if ((pEl.textContent || '').trim() === 'What moves a market from one to the next? Entry barriers.')
              pEl.innerHTML = 'What moves a market from one to the next? <strong>Entry barriers</strong> — what makes it hard for new firms to enter.';
          });
        });
      }
      w2replace('four-segments-four-competitive-logics', [
        ['time is the product.', 'time is the product: customers pay for minutes saved.']
      ]);
      w2replace('herfindahlhirschman-index-hhi', [
        ['Square each firm’s share (in percent)', 'Square each firm’s market share (in percent)']
      ]);
      {
        const f = core.find(item => item.id === 'herfindahlhirschman-index-hhi');
        if (f) {
          const key = document.createElement('p');
          key.className = 'lae-slide-takeaway';
          key.innerHTML = '<em>s</em><sub>i</sub> = firm <em>i</em>’s market share in percent · <em>N</em> = number of firms';
          const at = f.nodes.findIndex(n => n.querySelector && n.querySelector('.katex-display, .math.display'));
          if (at >= 0) f.nodes.splice(at + 1, 0, key); else f.nodes.unshift(key);
        }
      }
      {
        const f = core.find(item => item.id === 'fixed-cost-marginal-cost-and-average-cost-per-flight');
        if (f) {
          const key = document.createElement('p');
          key.className = 'lae-slide-takeaway';
          key.innerHTML = 'ATC = average total cost per flight. More flights spread the fixed cost.';
          f.nodes.push(key);
        }
      }
      w2replace('entry-barriers-a-nasa-style-checklist', [
        ['NASA’s UAM market work (2018)', 'NASA’s urban air mobility (UAM) market work (2018)']
      ]);
      w2replace('limit-pricing', [
        ['Entrant: must still pay the sunk cost. Incumbent: already paid it.',
         'Entrant (a new firm): must still pay the sunk cost. Incumbent (the firm already in the market): already paid it.'],
        ['Compare with the Week 1 maximum price customers will pay.',
         'Compare this limit price with the Week 1 maximum price customers will pay.']
      ]);
      {
        const f = core.find(item => item.id === 'limit-pricing');
        if (f) {
          const key = document.createElement('p');
          key.className = 'lae-slide-takeaway';
          key.innerHTML = '<em>P</em><sub>Limit</sub> = limit price · <em>AC</em> = average cost · <em>MC</em> = marginal cost · <em>Q</em> = expected flights';
          f.nodes.push(key);
        }
      }
      {
        const f = core.find(item => item.id === 'worked-illustration-limit-price-and-shared-pads-visual-1');
        if (f) f.nodes.forEach(node => {
          if (!node.querySelectorAll) return;
          node.querySelectorAll('td').forEach(c => {
            const src = c.querySelector('.math');
            if (src && (src.textContent || '').replace(/\s+/g, '') === 'AC_{\\text{Entrant}}' && c.querySelectorAll('.math').length === 1)
              c.innerHTML = '<em>AC</em><sub>Entrant</sub> = sunk entry cost ÷ 10,000 + <em>MC</em>';
          });
        });
      }
      w2replace('hong-kong-experimentation-and-gba-scale', [
        ['GBA:', 'Greater Bay Area (GBA):']
      ]);
      {
        const f = core.find(item => item.id === 'bertrand-intuition');
        if (f) f.title = 'Bertrand intuition: price competition';
      }
      w2replace('bertrand-intuition', [
        ['Two operators, same service, unconstrained capacity:', 'Two operators, same service (a homogeneous product: customers see the offers as the same), unconstrained capacity:']
      ]);
      w2replace('co-opetition-compete-on-service-share-the-roof', [
        ['share lounges or codeshares.', 'share lounges or codeshares (sell seats on each other’s flights).']
      ]);
      w2replace('five-forces-as-a-closing-organiser', [
        ['Drone makers (OEMs);', 'Drone makers (OEMs, original equipment manufacturers);']
      ]);
      const appendix = frames.filter(frame => !coreSet.has(frame.id));
      appendix.forEach(frame => { frame.appendix = true; });
      // Present-only: appendix HHI slide states what HHI tells you. Reading page keeps the original section.
      {
        const f = appendix.find(item => item.id === 'connecting-idea-what-hhi-does-not-tell-you');
        if (f) {
          f.title = 'Connecting idea: what HHI tells you';
          const box = document.createElement('div');
          box.className = 'lae-talking-points';
          box.innerHTML =
            '<ul>' +
            '<li>HHI is a concentration score, built from each firm’s market share.</li>' +
            '<li>A higher HHI means market shares are more concentrated. To assess competition, also check buyers’ alternatives, entry barriers and how firms behave.</li>' +
            '<li>Why might those shares persist? A busy operator can spread <strong>fixed cost</strong> across many flights. Can a new entrant reach a similar cost per flight?</li>' +
            '</ul>';
          f.nodes = [box];
        }
      }
      const divider = document.createElement('div');
      divider.className = 'lae-cover';
      divider.innerHTML = '<p class="lae-cover-label">LAE Course · Week 2</p><h2 class="lae-cover-heading">Appendix</h2><p class="lae-cover-subtitle">Optional detail and extra examples. The 21-slide class route ends here.</p>';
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
      'capex-vs-opex-visual-2',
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
      // Present-only: keep the CAPEX/OPEX definitions from the prose slide now in the appendix.
      const costAxes = core.find(frame => frame.id === 'capex-vs-opex-visual-2');
      if (costAxes && !costAxes.nodes.some(node => (node.textContent || '').includes('money spent up front on assets'))) {
        const def = document.createElement('p');
        def.className = 'lae-slide-context';
        def.innerHTML = '<strong>CAPEX</strong> is capital expenditure (money spent up front on assets). <strong>OPEX</strong> is operating expenditure (money spent to keep running).';
        costAxes.nodes.unshift(def);
      }
      // Present-only concise wording pass (Week 3). Reading page and Notes keep the full text.
      const w3set = (id, html) => {
        const frame = core.find(item => item.id === id);
        if (!frame) return;
        const box = document.createElement('div');
        box.className = 'lae-talking-points';
        box.innerHTML = html;
        frame.nodes = [box];
      };
      const w3edit = (id, fn) => {
        const frame = core.find(item => item.id === id);
        if (frame) frame.nodes.forEach(node => fn(node));
      };
      const w3replace = (id, pairs) => w3edit(id, root => {
        const walk = node => {
          if (node.nodeType === Node.TEXT_NODE) {
            let v = node.nodeValue;
            pairs.forEach(([a, b]) => { if (v.includes(a)) v = v.split(a).join(b); });
            node.nodeValue = v;
            return;
          }
          [...node.childNodes].forEach(walk);
        };
        walk(root);
      });
      const w3dropP = (id, startsWith) => {
        const frame = core.find(item => item.id === id);
        if (frame) frame.nodes = frame.nodes.filter(node =>
          !(node.matches && node.matches('p') && (node.textContent || '').trim().startsWith(startsWith)));
      };
      const w3dropLi = (id, startsWith) => w3edit(id, root => {
        if (!root.querySelectorAll) return;
        root.querySelectorAll('li').forEach(li => {
          if ((li.textContent || '').trim().startsWith(startsWith)) li.remove();
        });
      });

      // Phrases split across <strong> need element-level replacement.
      const w3html = (id, pairs) => w3edit(id, root => {
        if (!root.querySelectorAll) return;
        const els = root.matches && root.matches('p,li') ? [root] : [];
        root.querySelectorAll('p,li').forEach(el => els.push(el));
        els.forEach(el => pairs.forEach(([a, b]) => { if (el.innerHTML.includes(a)) el.innerHTML = el.innerHTML.split(a).join(b); }));
      });
      w3html('a-simple-daily-economic-cost-approximation', [
        ['Treat the formula as an <strong>economic-cost sketch</strong>, not complete accounting depreciation or a full cash-flow statement.',
         'An <strong>economic-cost sketch</strong>, not full accounting depreciation or a cash-flow statement.']
      ]);
      w3html('cask-cost-per-available-seat-kilometre', [
        ['A low CASK does <strong>not</strong> guarantee profit: the operator must still fill seats and earn enough revenue.',
         'Low CASK does <strong>not</strong> guarantee profit: seats must still be filled.']
      ]);
      w3html('managing-weather-risk', [
        [' Subscriptions and reservation fees transfer risk <strong>only if</strong> customers accept the terms and see real value. None of these tools is a free hedge.',
         ' Subscriptions and reservation fees transfer risk <strong>only if</strong> customers accept the terms and see real value.']
      ]);
      w3set('learning-objectives',
        '<p>By the end of Week 3 you should be able to:</p><ol>' +
        '<li><strong>Distinguish</strong> CAPEX from OPEX, and fixed OPEX from variable cost.</li>' +
        '<li><strong>Calculate</strong> CASK and cost per mission-kilometre.</li>' +
        '<li><strong>Estimate</strong> breakeven volume; explain how price, load factor, and utilization affect viability.</li>' +
        '<li><strong>Compare</strong> pay-per-use, subscription, availability-based, and complementary revenue models.</li>' +
        '<li><strong>Evaluate</strong> how weather downtime and Hong Kong–GBA cost differences affect strategy.</li>' +
        '</ol>');
      w3set('why-cost-and-revenue-structure-come-next',
        '<ul>' +
        '<li><strong>Feasible is not viable.</strong> Connect asset cost, daily operations, capacity, demand, pricing, and risk.</li>' +
        '<li><strong>Two reviews, one case:</strong><ul>' +
        '<li>How do charging, maintenance, and turnaround cap daily missions?</li>' +
        '<li>Could subscriptions or availability contracts make revenue more predictable?</li>' +
        '</ul></li>' +
        '</ul>');
      // "In words" lines repeat the formula beside them.
      w3dropP('a-simple-daily-economic-cost-approximation', 'In words:');
      w3replace('a-simple-daily-economic-cost-approximation', [
        ['Treat the formula as an economic-cost sketch, not complete accounting depreciation or a full cash-flow statement.',
         'An economic-cost sketch, not full accounting depreciation or a cash-flow statement.']
      ]);
      w3set('unit-economics-cask-and-mission-kilometres',
        '<p><strong>Unit economics</strong>: revenue and cost for <strong>one</strong> unit of activity.</p><ul>' +
        '<li><strong>Passenger service</strong> — per flight, seat-km, or paying passenger-trip.</li>' +
        '<li><strong>Cargo or public-service work</strong> — per mission, mission-km, or kg delivered.</li>' +
        '</ul>');
      w3dropP('cask-cost-per-available-seat-kilometre', 'In words:');
      // Keep the available seat-kilometre definition: it is not repeated on the formula.
      w3replace('cask-cost-per-available-seat-kilometre', [
        ['More productive use can spread some fixed operating costs over more seat-km.',
         'More use spreads fixed operating costs over more seat-km.'],
        ['A low CASK does not guarantee profit: the operator must still fill seats and earn enough revenue.',
         'Low CASK does not guarantee profit: seats must still be filled.']
      ]);
      w3replace('cost-per-mission-kilometre', [
        ['Longer missions create more mission-km mechanically — compare routes with attention to length, payload, quality, and complexity.',
         'Longer missions add mission-km mechanically: compare routes on length, payload, quality, and complexity.']
      ]);
      w3replace('cost-per-mission-kilometre-visual-1', [
        ['Volume can cut allocated unit cost; capacity, demand, turnaround, and service rules constrain how much volume you can actually run (Week 2 density logic returns here).',
         'Volume can cut allocated unit cost, but capacity, demand, turnaround, and service rules limit it (Week 2 density logic).']
      ]);
      w3set('revenue-management-not-fill-every-seat',
        '<p><strong>Revenue management</strong> allocates limited capacity and adjusts prices to raise <strong>total expected contribution</strong>.</p><ul>' +
        '<li>Selling too cheaply can fill seats but destroy revenue.</li>' +
        '<li>Holding seats for later high-value demand can raise contribution.</li>' +
        '<li>Weigh price, booking time, segment, demand, cancellations, and capacity.</li>' +
        '</ul>');
      w3replace('revenue-management-not-fill-every-seat-equation-1', [
        ['A simple passenger-revenue identity — in words, seats offered times the share occupied by paying passengers times the average fare they pay:',
         'Seats offered × share occupied by paying passengers × average fare:'],
        ['Maximising load factor alone is the wrong goal if fares collapse.',
         'Maximising load factor alone fails if fares collapse.']
      ]);
      w3replace('weather-downtime-and-risk-responses', [
        ['Severe weather can hit an LAE business through several channels at once:',
         'Severe weather hits several channels at once:']
      ]);
      w3replace('managing-weather-risk', [
        [' Subscriptions and reservation fees transfer risk only if customers accept the terms and see real value. None of these tools is a free hedge.',
         ' Subscriptions and reservation fees transfer risk only if customers accept the terms and see real value.']
      ]);
      w3dropP('profit-under-a-mixed-revenue-sketch', 'In words:');
      w3replace('worked-illustration-load-factor-and-breakeven-flights-visual-1', [
        ['Fractional passengers are averages across many flights. Higher load factor can cut required flights ',
         'Fractional passengers are averages. Higher load factor cuts required flights ']
      ]);
      w3replace('one-page-tool-map-from-investment-to-cash-visual-1', [
        ['If step 6’s required activity exceeds step 4’s physical capacity, the model is inconsistent — fix price, cost, capacity, or the product before defending the case.',
         'If step 6’s required activity exceeds step 4’s capacity, fix price, cost, capacity, or the product.']
      ]);
      // First-time learner pass (Week 3, Present only). Reading page and Notes keep the full text.
      // Every added phrase comes from the Week 3 reading page or the site glossary.
      const w3frame = id => core.find(item => item.id === id);
      const w3note = (id, html, where = 'end') => {
        const f = w3frame(id);
        if (!f) return;
        const p = document.createElement('p');
        p.className = where === 'start' ? 'lae-slide-context' : 'lae-slide-takeaway';
        p.innerHTML = html;
        if (where === 'start') f.nodes.unshift(p);
        else if (where === 'after-table') {
          const at = f.nodes.findIndex(n => (n.matches && n.matches('table')) || (n.querySelector && n.querySelector('table')));
          if (at >= 0) f.nodes.splice(at + 1, 0, p); else f.nodes.push(p);
        } else f.nodes.push(p);
      };

      // Slide 2: acronyms appear here before any definition.
      w3set('learning-objectives',
        '<p>By the end of Week 3 you should be able to:</p><ol>' +
        '<li><strong>Distinguish</strong> CAPEX (capital expenditure, money spent up front on assets) from OPEX (operating expenditure, money spent to keep running), and fixed OPEX from variable cost.</li>' +
        '<li><strong>Calculate</strong> CASK (cost per available seat-kilometre) and cost per mission-kilometre.</li>' +
        '<li><strong>Estimate</strong> breakeven volume; explain how price, load factor, and utilization affect viability.</li>' +
        '<li><strong>Compare</strong> pay-per-use, subscription, availability-based, and complementary revenue models.</li>' +
        '<li><strong>Evaluate</strong> how weather downtime and Hong Kong–Greater Bay Area (GBA) cost differences affect strategy.</li>' +
        '</ol>');

      // Slide 3: the reading page spells out the opening line and the two reviews.
      w3set('why-cost-and-revenue-structure-come-next',
        '<ul>' +
        '<li><strong>Feasible is not viable.</strong> A technically feasible LAE service is not automatically commercially viable. Connect asset cost, daily operations, capacity, demand, pricing, and risk.</li>' +
        '<li><strong>Two reviews, one case.</strong> Imagine two reviews of the same business case:<ul>' +
        '<li>How do charging, maintenance, and turnaround cap daily missions?</li>' +
        '<li>Could subscriptions or availability contracts make revenue more predictable?</li>' +
        '</ul></li>' +
        '</ul>');

      // Slide 5: define residual value (glossary wording) and give the reading page's "in words" line.
      w3note('a-simple-daily-economic-cost-approximation',
        'In words: take net asset cost (asset cost minus expected residual value), spread it over useful operating days, then add that day’s operating spend.<br>Residual value = the value an asset is expected to retain at the end of a project or lease.',
        'after-table');
      {
        const f = w3frame('a-simple-daily-economic-cost-approximation');
        if (f) {
          const at = f.nodes.findIndex(n => n.querySelector && n.querySelector('.katex-display, .math.display'));
          const key = f.nodes[f.nodes.length - 1];
          if (at >= 0 && key && key.classList && key.classList.contains('lae-slide-takeaway')) {
            f.nodes.pop();
            f.nodes.splice(at + 1, 0, key);
          }
        }
      }

      // Slide 6: show the division behind cost per mission.
      {
        const f = w3frame('worked-illustration-investment-level-and-unit-cost-visual-1');
        if (f) f.nodes.forEach(n => {
          if (!n.querySelectorAll) return;
          n.querySelectorAll('tr').forEach(tr => {
            const cells = [...tr.children];
            if (cells.length === 3 && (cells[0].textContent || '').trim() === 'Cost per mission') {
              cells[1].innerHTML = '13,479 ÷ 50 ≈ <strong>HK$270</strong>';
              cells[2].innerHTML = '11,288 ÷ 50 ≈ <strong>HK$226</strong>';
            }
          });
        });
      }

      // Slide 7: expand MRO and spell out the diagram subtitle.
      {
        const f = w3frame('from-cost-stack-to-unit-economics-tool-chain-visual-1');
        if (f) f.nodes.forEach(n => {
          if (!n.querySelectorAll) return;
          n.querySelectorAll('svg text').forEach(t => {
            const v = (t.textContent || '').trim();
            if (v === 'Crew · energy · MRO · fees') t.textContent = 'Crew · energy · maintenance (MRO) · fees';
            else if (v === 'Lock the stack before polishing a CASK') t.textContent = 'Build the cost stack first, then calculate CASK';
          });
        });
      }

      // Slide 8: define seat-km and mission-km.
      w3replace('unit-economics-cask-and-mission-kilometres', [
        ['per flight, seat-km, or paying passenger-trip.', 'per flight, seat-km (one seat flown one kilometre), or paying passenger-trip.'],
        ['per mission, mission-km, or kg delivered.', 'per mission, mission-km (one mission flown one kilometre), or kg delivered.']
      ]);

      // Slide 12: restore the reading page assumptions, which the Present table dropped.
      {
        const f = w3frame('cost-per-mission-kilometre-visual-1');
        if (f && !f.nodes.some(n => (n.textContent || '').includes('average mission'))) {
          const p = document.createElement('p');
          p.innerHTML = '<strong>Assumptions (illustrative):</strong> daily operating cost HK$12,000; average mission <strong>8 km</strong>.';
          f.nodes.unshift(p);
        }
        if (f) f.nodes.forEach(n => {
          if (!n.querySelectorAll) return;
          n.querySelectorAll('tr').forEach(tr => {
            const cells = [...tr.children];
            if (cells.length !== 3) return;
            const label = (cells[0].textContent || '').trim();
            if (label === 'Mission-km') {
              cells[1].textContent = '20 × 8 = 160';
              cells[2].textContent = '100 × 8 = 800';
            } else if (label === 'Cost per mission-km') {
              cells[1].textContent = '12,000 ÷ 160 = HK$75';
              cells[2].textContent = '12,000 ÷ 800 = HK$15';
            } else if (label === 'Allocated cost per mission') {
              cells[1].innerHTML = '75 × 8 = <strong>HK$600</strong>';
              cells[2].innerHTML = '15 × 8 = <strong>HK$120</strong>';
            }
          });
        });
      }

      // Slide 13: say what "usage risk" means, in the reading page's words.
      w3note('revenue-models-more-than-one-transaction-type-visual-1',
        'Usage risk = the risk of empty seats or grounded days, when usage revenue does not arrive but fixed OPEX continues.', 'start');

      // Slide 16: say what breakeven volume is (glossary wording).
      w3replace('breakeven-volume', [
        ['For one consistent service unit (flight, passenger, delivery, or mission):',
         'Breakeven volume: how many flights, passengers, or missions you need to cover fixed cost. Use one consistent service unit:']
      ]);

      // Slide 18: show where each column comes from.
      {
        const f = w3frame('worked-illustration-load-factor-and-breakeven-flights-visual-1');
        if (f) f.nodes.forEach(n => {
          if (!n.querySelectorAll) return;
          n.querySelectorAll('tr').forEach(tr => {
            const cells = [...tr.children];
            if (cells.length !== 5) return;
            const lf = (cells[0].textContent || '').trim();
            if (lf === '40%') {
              cells[1].textContent = '4 × 40% = 1.6';
              cells[2].textContent = '1.6 × 500 = HK$800';
              cells[3].textContent = '800 − 100 = HK$700';
              cells[4].innerHTML = '20,000 ÷ 700 ≈ <strong>29</strong>';
            } else if (lf === '90%') {
              cells[1].textContent = '4 × 90% = 3.6';
              cells[2].textContent = '3.6 × 500 = HK$1,800';
              cells[3].textContent = '1,800 − 100 = HK$1,700';
              cells[4].innerHTML = '20,000 ÷ 1,700 ≈ <strong>12</strong>';
            }
          });
        });
      }

      // Slide 22: show the multiplications behind the revenue and variable-cost rows.
      {
        const f = w3frame('worked-illustration-five-grounded-days-visual-1');
        if (f) f.nodes.forEach(n => {
          if (!n.querySelectorAll) return;
          n.querySelectorAll('tr').forEach(tr => {
            const cells = [...tr.children];
            if (cells.length !== 3) return;
            const label = (cells[0].textContent || '').trim();
            if (label === 'Usage / contract revenue') cells[1].textContent = '1,250 × 500 = HK$625,000';
            else if (label === 'Variable cost') {
              cells[1].textContent = '1,250 × 100 = HK$125,000';
              cells[2].textContent = '1,250 × 100 = HK$125,000';
            }
          });
        });
      }

      // Slide 23: spell out the short output cells.
      {
        const f = w3frame('one-page-tool-map-from-investment-to-cash-visual-1');
        if (f) f.nodes.forEach(n => {
          if (!n.querySelectorAll) return;
          n.querySelectorAll('td').forEach(td => {
            const t = (td.textContent || '').trim();
            if (t === 'Fare × load (or mission price − variable)')
              td.textContent = 'Fare × load factor (or mission price − variable cost)';
            else if (t === 'Mixed-revenue profit + hedge costs')
              td.textContent = 'Mixed-revenue profit + cost of risk protection (hedge)';
          });
        });
      }
    } else console.warn('Week 3 presentation route has a missing frame; showing the complete deck in source order.');
  } else if (week?.[1] === '4') {
    // Present-only Week 4 class route. Reading page unchanged.
    // Week 4 had no curated route (full deck, "N / 44"). Repeated table/equation twins move to the appendix.
    const movedIds = [
      'worked-illustration-airport-service-prices-visual-1',
      'managerial-demand-funnel-equation-1',
      'worked-illustration-demand-vs-capacity-visual-1',
      'worked-illustration-taxi-vs-air-mobility-visual-1',
      'worked-illustration-discount-and-revenue-visual-1',
      'worked-illustration-uniform-vs-two-products-visual-1',
      'transparent-acceptance-adjustment-visual-1',
      'one-page-tool-map-from-trips-to-cash-visual-1',
      'putting-week-4-together',
      'study-checklist',
      'study-checklist-points-7',
      'looking-ahead-to-week-5'
    ];
    const movedSet = new Set(movedIds);
    const classFrames = frames.filter(frame => !movedSet.has(frame.id));
    const moved = movedIds.map(id => frames.find(frame => frame.id === id));
    if (moved.every(Boolean) && classFrames.length === frames.length - movedIds.length) {
      const appendix = frames.filter(frame => movedSet.has(frame.id));
      appendix.forEach(frame => { frame.appendix = true; });
      const divider = document.createElement('div');
      divider.className = 'lae-cover';
      divider.innerHTML = '<p class="lae-cover-label">LAE Course · Week 4</p><h2 class="lae-cover-heading">Appendix</h2><p class="lae-cover-subtitle">Optional detail and repeated tables. The 32-slide class route ends here.</p>';
      coreCount = classFrames.length;
      frames.splice(0, frames.length, ...classFrames, {
        id: 'appendix', title: 'Appendix · optional material', cover: true,
        source: sections[0], nodes: [divider], notes: [], appendixDivider: true
      }, ...appendix);

      const core = classFrames;
      const find = id => core.find(item => item.id === id);
      const w4edit = (id, fn) => { const frame = find(id); if (frame) frame.nodes.forEach(node => fn(node)); };
      const w4replace = (id, pairs) => w4edit(id, root => {
        const walk = node => {
          if (node.nodeType === Node.TEXT_NODE) {
            let v = node.nodeValue;
            pairs.forEach(([a, b]) => { if (v.includes(a)) v = v.split(a).join(b); });
            node.nodeValue = v;
            return;
          }
          [...node.childNodes].forEach(walk);
        };
        walk(root);
      });
      const w4dropP = (id, startsWith) => {
        const frame = find(id);
        if (frame) frame.nodes = frame.nodes.filter(node =>
          !(node.matches && node.matches('p') && (node.textContent || '').trim().startsWith(startsWith)));
      };
      const w4html = (id, pairs) => w4edit(id, root => {
        if (!root.querySelectorAll) return;
        const els = root.matches && root.matches('p,li') ? [root] : [];
        root.querySelectorAll('p,li').forEach(el => els.push(el));
        els.forEach(el => pairs.forEach(([a, b]) => { if (el.innerHTML.includes(a)) el.innerHTML = el.innerHTML.split(a).join(b); }));
      });
      const w4note = (id, html, where = 'before') => {
        const frame = find(id);
        if (!frame) return;
        const p = document.createElement('p');
        p.className = 'lae-slide-context';
        p.innerHTML = html;
        if (where === 'before') frame.nodes.unshift(p); else frame.nodes.push(p);
      };

      // Content carried over from moved slides that the kept slide lacks.
      const funnelEq = moved.find(frame => frame.id === 'managerial-demand-funnel-equation-1');
      const funnel = find('managerial-demand-funnel');
      if (funnel && funnelEq) {
        const served = funnelEq.nodes.find(node => node.matches && node.matches('p') && node.querySelector('.math.display')
          && (node.textContent || '').includes('Served'));
        const potentialIdx = funnel.nodes.findIndex(node => node.matches && node.matches('p') && node.querySelector('.math.display'));
        if (served && potentialIdx >= 0 && !funnel.nodes.some(node => (node.textContent || '').includes('Served passenger-trips'))) {
          funnel.nodes.splice(potentialIdx + 1, 0, served.cloneNode(true));
        }
      }
      w4note('worked-illustration-demand-vs-capacity-visual-2',
        'Capacity: 300 flights/day × 4 seats × 80% load = 960 passenger-trips/day.', 'after');
      w4note('transparent-acceptance-adjustment-visual-2',
        'Base 4,200/day: factor 0.9 → 3,780/day; factor 0.6 → 2,520/day.', 'after');

      // Present-only concise wording pass (Week 4). Reading page and Notes keep the full text.
      w4replace('would-customers-actually-choose-it', [
        ['Imagine a proposed airport air-mobility service in Hong Kong. The aircraft may be technically able to complete the trip quickly. Customers still compare',
         'A proposed airport air-mobility service in Hong Kong may fly the trip quickly. Customers still compare'],
        ['The commercial question is not only whether the service can fly. It is whether',
         'The commercial question is not only whether it can fly, but whether']
      ]);
      const link = find('link-back-to-week-3-and-week-1');
      if (link) {
        const src = link.nodes.find(node => node.matches && node.matches('p'));
        const gcLink = src?.querySelector('a');
        const dt = src?.querySelector('.math');
        const box = document.createElement('ul');
        box.innerHTML = '<li><strong>Week 3</strong> gave a <strong>required activity</strong> (missions or flights per day to cover fixed cost).</li>' +
          '<li><strong>Week 4</strong> asks whether <strong>demand at a viable price</strong> can deliver it, after capacity binds.</li>' +
          '<li><strong>Week 1</strong>: friction and access time can destroy ' + (dt ? dt.outerHTML : 'ΔT') + ' even when cruise is fast (' + (gcLink ? gcLink.outerHTML : 'generalized cost') + ').</li>' +
          '<li>This week puts these ideas into a demand-modelling toolkit.</li>';
        link.nodes = link.nodes.map(node => node === src ? box : node);
      }
      w4html('willingness-to-pay-and-a-simple-demand-curve', [
        ['Customers differ because they value time, reliability, comfort, and urgency differently. When price exceeds WTP for one option, the customer may leave <em>that</em> option — not necessarily leave travel altogether.',
         'Customers differ in how they value time, reliability, comfort, and urgency. If price exceeds WTP for one option, the customer may leave <em>that</em> option, not necessarily travel altogether.']
      ]);
      // "In words" lines restate the formula or its symbol list.
      w4dropP('linear-demand-classroom-form', 'In words:');
      w4replace('caution-from-wtp-to-a-forecast', [
        ['a survey does not automatically yield a reliable demand curve.', 'a survey does not automatically give a reliable demand curve.'],
        ['validation against behaviour where possible.', 'check against behaviour where possible.'],
        ['Individual WTP is not the same object as Week 1’s', 'Individual WTP is not Week 1’s'],
        ['A market demand curve aggregates many customers’ choices under competition, information, and capacity.',
         'A market demand curve aggregates many customers’ choices.'],
        ['and call it a Hong Kong forecast.', 'as a Hong Kong forecast.']
      ]);
      w4html('what-demand-modelling-is-and-is-not', [
        ['Present forecasts as <strong>ranges or scenarios</strong>, not a single certain number.',
         'Present forecasts as <strong>ranges or scenarios</strong>.'],
        ['NASA-sponsored UAM market work separates unconstrained and constrained markets:',
         'NASA-sponsored UAM market work separates unconstrained and constrained markets:'],
        [' Use that <em>logic</em> in class. Do <strong>not</strong> copy NASA dollar / TAM figures into a Hong Kong business case as local demand. Do not treat NASA as Hong Kong law or as an HKSAR government number.',
         '']
      ]);
      w4dropP('what-demand-modelling-is-and-is-not', 'Once modelling limits are clear');
      w4dropP('managerial-demand-funnel', 'In words:');
      w4html('managerial-demand-funnel', [
        ['Assignment allocates trips on a network — do not treat it as an arbitrary demand haircut.',
         'Assignment allocates trips on a network, not an arbitrary demand haircut.'],
        ['Mode share is an <em>outcome</em> of GC, preferences, and constraints — not a free parameter you dial to hit a target.',
         'Mode share is an <em>outcome</em> of GC, preferences, and constraints, not a dial to hit a target.'],
        ['you have rewritten the story, not estimated demand.', 'you rewrite the story, not estimate demand.']
      ]);
      w4html('generalized-cost-and-door-to-door-comparison', [
        ['Avoid <strong>double counting</strong> (for example putting the same weather delay in both expected time and a separate penalty unless the terms capture different effects).',
         'Avoid <strong>double counting</strong>: do not put the same weather delay in both expected time and a separate penalty, unless they capture different effects.'],
        ['Lower GC raises attractiveness but does <strong>not</strong> imply every customer switches — preferences differ; forecasts stay probabilistic.',
         'Lower GC raises attractiveness but does <strong>not</strong> mean every customer switches: preferences differ.']
      ]);
      w4html('elasticity-of-demand', [
        ['does <strong>not</strong> mean unlimited ability to charge — budgets, procurement, contracts, and policy still bind.',
         'does <strong>not</strong> mean unlimited pricing power: budgets, procurement, contracts, and policy still bind.']
      ]);
      w4replace('elasticity-of-demand', [
        ['Elasticity can vary by price, segment, period, and alternatives. Small-change approximations are weaker for large price moves.',
         'Elasticity can vary by price, segment, period, and alternatives; small-change approximations weaken for large price moves.'],
        ['does not mean unlimited ability to charge — budgets, procurement, contracts, and policy still bind.',
         'does not mean unlimited pricing power: budgets, procurement, contracts, and policy still bind.'],
        ['Own-price elasticity measured in isolation (no alternatives in the survey) can understate switching when MTR or taxi quality changes.',
         'Own-price elasticity measured without alternatives can understate switching when MTR or taxi quality changes.']
      ]);
      w4dropP('heterogeneity-and-differentiated-products', 'In words:');
      w4replace('heterogeneity-and-differentiated-products', [
        ['Managers may offer different products, booking rules, service levels, memberships, or time-based prices — if operationally feasible, transparent, lawful, and acceptable.',
         'Managers may offer different products, booking rules, service levels, memberships, or time-based prices, if feasible, transparent, lawful, and acceptable.']
      ]);
      w4replace('public-acceptance-as-scenarios-airmour-lens', [
        [' was an EU-funded research and innovation project on sustainable urban air mobility. It focused strongly on emergency medical services. Its guidebook links',
         ' was an EU-funded urban air mobility project, focused strongly on emergency medical services. Its guidebook links'],
        [' — so acceptance is part of planning, not only a demand discount',
         ', so acceptance is part of planning, not only a demand discount']
      ]);
      w4dropP('transparent-acceptance-adjustment', 'In words:');
      w4replace('transparent-acceptance-adjustment', [
        ['Avoid double counting if acceptance already sits inside mode share or GC. Over time replace assumptions with',
         'Avoid double counting if acceptance is already in mode share or GC. Later, replace assumptions with'],
        ['AiRMOUR’s EMS (emergency medical) focus is a research lens, not a claim that Hong Kong medical missions already enjoy high acceptance or cleared corridors.',
         'AiRMOUR’s emergency-medical focus is a research lens, not a claim about Hong Kong medical acceptance.']
      ]);
      w4replace('scenario-analysis-and-shocks-equation-1', [
        ['Model each channel explicitly — do not apply one unexplained “shock penalty” to revenue.',
         'Model each channel explicitly, not with one unexplained “shock penalty”.'],
        ['(Week 3 weather channels return here)', '(Week 3 weather channels)']
      ]);
      w4replace('worked-illustration-weekly-capacity-shock-visual-1', [
        ['Raising fare to HK$600 alone yields HK$42,000 only if all 70 customers still travel.',
         'A fare rise to HK$600 alone yields HK$42,000 only if all 70 still travel.']
      ]);
      w4replace('hong-kong-and-the-gba-demand-hypotheses', [
        ['Hypotheses for analysis, not universal conclusions. Use route-specific data on customers, alternatives, access, capacity, and regulation.',
         'Hypotheses for analysis, not universal conclusions: use route-specific data on customers, alternatives, access, capacity, and regulation.'],
        ['raise the bar for GC advantage in Hong Kong; that is a',
         'raise the bar for a GC advantage in Hong Kong. This is a'],
        ['Hypotheses need a sequence. The', 'The']
      ]);

      // First-time learner pass (Week 4, Present only). Reading page and Notes keep the full text.
      // Every added phrase comes from the Week 4 reading page, Week 1, or the site glossary.
      const w4L = id => core.find(item => item.id === id);
      const w4svgText = (id, map) => {
        const f = w4L(id);
        if (!f) return;
        f.nodes.forEach(n => {
          if (!n.querySelectorAll) return;
          n.querySelectorAll('svg text').forEach(t => {
            const v = (t.textContent || '').trim();
            if (Object.prototype.hasOwnProperty.call(map, v)) map[v](t);
          });
        });
      };
      const w4svgAddLine = (t, text, dy, size) => {
        const c = t.cloneNode(false);
        c.textContent = text;
        c.setAttribute('y', String(parseFloat(t.getAttribute('y')) + dy));
        if (size) { c.setAttribute('font-size', size); c.setAttribute('font-weight', '400'); }
        t.parentNode.insertBefore(c, t.nextSibling);
        return c;
      };
      const w4words = (id, html) => {
        const f = w4L(id);
        if (!f || f.nodes.some(n => (n.textContent || '').trim().startsWith('In words:'))) return;
        const p = document.createElement('p');
        p.innerHTML = html;
        const at = f.nodes.findIndex(n => n.matches && n.matches('p') && n.querySelector('.math.display'));
        f.nodes.splice(at >= 0 ? at : 0, 0, p);
      };

      // Slide 4: ΔT is Week 1 notation ("time saved relative to the best alternative").
      {
        const f = w4L('link-back-to-week-3-and-week-1');
        if (f) f.nodes.forEach(n => {
          if (!n.querySelectorAll) return;
          n.querySelectorAll('li').forEach(li => {
            const txt = li.textContent || '';
            if (!txt.includes('destroy') || txt.includes('time saved')) return;
            const dt = li.querySelector('.math');
            if (!dt) return;
            dt.after(document.createTextNode(' (time saved relative to the best alternative)'));
          });
        });
      }

      // Slide 6: restore the reading page's "In words" line.
      w4words('linear-demand-classroom-form',
        'In words: expected quantity falls linearly as price rises; the intercept is model demand at a zero price, and the slope says how many units drop for each Hong Kong dollar of price increase.');

      // Slide 8: show the revenue multiplication.
      w4svgText('worked-illustration-airport-service-prices-visual-2', {
        'Revenue': t => {
          const x = parseFloat(t.getAttribute('x'));
          t.textContent = x < 360 ? 'Revenue = 300 × 5,600' : 'Revenue = 500 × 4,000';
        }
      });

      // Slide 9: UAM appears without expansion (glossary: urban air mobility).
      w4replace('what-demand-modelling-is-and-is-not', [
        ['NASA-sponsored UAM market work', 'NASA-sponsored UAM (urban air mobility) market work']
      ]);

      // Slide 11: restore the reading page's "In words" line.
      w4words('managerial-demand-funnel',
        'In words: start from relevant trips, keep only the share on your corridor, then keep only the share that chooses your mode — that product is <strong>potential</strong> passenger-trips. Served trips cannot exceed available capacity.');

      // Slide 12: the capacity line sits below the fold (scroll hint). Shrink the diagram so it is visible.
      // Slide 13: expand VOT (reading page: "value of time (VOT)").
      w4html('generalized-cost-and-door-to-door-comparison', [
        ['</span> converts time to money.', '</span> (value of time) converts time to money.']
      ]);

      // Slide 14: show the GC arithmetic (appendix table: 350 + 15(45) + 50; 800 + 15(12) + 80).
      w4svgText('worked-illustration-taxi-vs-air-mobility-visual-2', {
        'GC HK$1,075': t => { t.setAttribute('y', '180'); w4svgAddLine(t, '350 + 15 × 45 + 50', 22, '12'); },
        'GC HK$1,060': t => { t.setAttribute('y', '180'); w4svgAddLine(t, '800 + 15 × 12 + 80', 22, '12'); }
      });

      // Slide 17: show where +10% and +40% come from (elasticity × 20% price cut).
      w4svgText('worked-illustration-discount-and-revenue-visual-2', {
        'Vol +10% → 110': t => { t.textContent = 'Vol +10% (0.5 × 20%) → 110'; },
        'Vol +40% → 140': t => { t.textContent = 'Vol +40% (2.0 × 20%) → 140'; }
      });

      // Slide 18: restore the reading page's "In words" line for the revenue sum; it belongs just above the formula.
      {
        const f = w4L('heterogeneity-and-differentiated-products');
        if (f && !f.nodes.some(n => (n.textContent || '').trim().startsWith('In words:'))) {
          const p = document.createElement('p');
          p.innerHTML = 'In words: total revenue is the sum across products of each product’s price times the quantity that product attracts at that price.';
          const at = f.nodes.findIndex(n => n.matches && n.matches('p') && n.querySelector('.math.display'));
          if (at >= 0) f.nodes.splice(at, 0, p); else f.nodes.push(p);
        }
      }

      // Slide 19: show the uniform-fare revenue multiplication.
      w4svgText('worked-illustration-uniform-vs-two-products-visual-2', {
        'Revenue': t => { t.textContent = 'Revenue = 500 × (4,000 + 2,000)'; }
      });

      // Slide 20: expand EASA on first use (glossary: European Union Aviation Safety Agency).
      w4replace('public-acceptance-as-scenarios-airmour-lens', [
        ['EASA societal-acceptance work', 'EASA (European Union Aviation Safety Agency) societal-acceptance work']
      ]);

      // Slide 21: restore the reading page's "In words" line.
      w4words('transparent-acceptance-adjustment',
        'In words: take a base demand figure and multiply by an explicit acceptance factor you chose for the scenario — then defend that factor.');

      // Slide 22: the worked numbers sit below the fold (scroll hint). Show them inside the diagram and drop the hidden line.
      w4svgText('transparent-acceptance-adjustment-visual-2', {
        'e.g. factor 0.9 · defend it': t => { t.textContent = 'e.g. factor 0.9 · defend it'; w4svgAddLine(t, '4,200 × 0.9 = 3,780/day', 0, '11'); },
        'e.g. factor 0.6 · defend it': t => { t.textContent = 'e.g. factor 0.6 · defend it'; w4svgAddLine(t, '4,200 × 0.6 = 2,520/day', 0, '11'); }
      });
      {
        const f = w4L('transparent-acceptance-adjustment-visual-2');
        if (f) {
          f.nodes.forEach(n => {
            if (!n.querySelectorAll) return;
            n.querySelectorAll('svg text').forEach(t => {
              if (/^4,200 × 0\.[96] =/.test((t.textContent || '').trim())) t.setAttribute('y', '226');
            });
          });
          f.nodes = f.nodes.filter(n => !(n.matches && n.matches('p.lae-slide-context') && (n.textContent || '').startsWith('Base 4,200/day')));
        }
      }

      // Slide 25: show the arithmetic behind served trips, revenue, margin, and the HK$600 fare check.
      {
        const f = w4L('worked-illustration-weekly-capacity-shock-visual-1');
        if (f) f.nodes.forEach(n => {
          if (!n.querySelectorAll) return;
          n.querySelectorAll('tr').forEach(tr => {
            const cells = [...tr.children];
            if (cells.length !== 3) return;
            const label = (cells[0].textContent || '').trim();
            if (label === 'Served trips') {
              cells[2].textContent = '100 × (1 − 30%) = 70';
            } else if (label === 'Revenue') {
              cells[1].textContent = '100 × 500 = HK$50,000';
              cells[2].textContent = '70 × 500 = HK$35,000';
            } else if (label === 'Margin before variable cost') {
              cells[1].innerHTML = '50,000 − 40,000 = <strong>HK$10,000</strong>';
              cells[2].innerHTML = '35,000 − 40,000 = <strong>−HK$5,000</strong>';
            }
          });
          (n.matches && n.matches('p') ? [n] : [...n.querySelectorAll('p')]).forEach(p => {
            const t = p.textContent || '';
            if (t.includes('yields HK$42,000') && !t.includes('70 × 600')) {
              p.innerHTML = p.innerHTML.replace('yields HK$42,000', 'yields 70 × 600 = HK$42,000');
            }
          });
        });
      }

      // Slide 27: GBA is not expanded anywhere in the Week 4 deck (Week 1 / glossary: Greater Bay Area).
      w4replace('hong-kong-and-the-gba-demand-hypotheses', [
        ['Hypotheses for analysis, not universal conclusions:', 'GBA = Greater Bay Area. Hypotheses for analysis, not universal conclusions:']
      ]);

      // Slide 29: the appendix table spells out OD as origin–destination.
      w4svgText('one-page-tool-map-from-trips-to-cash-visual-2', {
        '2 · OD / corridor': t => { t.textContent = '2 · OD (origin–destination) / corridor'; }
      });

      // Week 4 follow-up (Present only): cannibalization gloss, plain words for "haircut", slide 12 box fit.
      {
        // Slide 19: plain-English gloss for cannibalization.
        w4svgText('worked-illustration-uniform-vs-two-products-visual-2', {
          'Still check cost · capacity · cannibalization · fairness': t => {
            t.textContent = 'Still check cost · capacity · cannibalization (higher-fare buyers switching to the cheaper offer) · fairness';
          }
        });

        // Slide 19: widen the check banner so the longer gloss fits inside it (cannibalization banner).
        {
          const f = w4L('worked-illustration-uniform-vs-two-products-visual-2');
          if (f) f.nodes.forEach(n => {
            if (!n.querySelectorAll) return;
            n.querySelectorAll('svg rect').forEach(rect => {
              if (rect.getAttribute('x') === '60' && rect.getAttribute('y') === '238' && rect.getAttribute('width') === '600') {
                rect.setAttribute('x', '40');
                rect.setAttribute('width', '640');
              }
            });
          });
        }

        // Slides 11 and 22: replace "haircut" with plain English.
        w4replace('managerial-demand-funnel', [
          ['not an arbitrary demand haircut.', 'not an arbitrary cut to demand.']
        ]);
        w4svgText('transparent-acceptance-adjustment-visual-2', {
          'Defend the factor · no hidden haircuts': t => { t.textContent = 'Defend the factor · no hidden markdowns'; }
        });

        // Slide 12: the white subtitle is wider than the dark blue "Served activity" box. Widen the box to fit it.
        {
          const f = w4L('worked-illustration-demand-vs-capacity-visual-2');
          if (f) f.nodes.forEach(n => {
            if (!n.querySelectorAll) return;
            n.querySelectorAll('svg rect').forEach(rect => {
              if (rect.getAttribute('x') === '220' && rect.getAttribute('y') === '292' && rect.getAttribute('width') === '280') {
                rect.setAttribute('x', '190');
                rect.setAttribute('width', '340');
              }
            });
          });
        }
      }
    } else console.warn('Week 4 presentation route has a missing frame; showing the complete deck in source order.');
  }

  if (week?.[1] === '5') {
    // First-time learner pass (Week 5, Present only). Reading page and Notes keep the full text.
    // Every added phrase comes from the Week 5 reading page, earlier weeks, or the site glossary.
    const w5find = id => frames.find(item => item.id === id);
    const w5replace = (id, pairs) => {
      const f = w5find(id);
      if (!f) return;
      f.nodes.forEach(root => {
        const walk = node => {
          if (node.nodeType === Node.TEXT_NODE) {
            let v = node.nodeValue;
            pairs.forEach(([a, b]) => { if (v.includes(a)) v = v.split(a).join(b); });
            node.nodeValue = v;
            return;
          }
          [...node.childNodes].forEach(walk);
        };
        walk(root);
      });
    };
    const w5svg = (id, map) => {
      const f = w5find(id);
      if (!f) return;
      f.nodes.forEach(n => {
        if (!n.querySelectorAll) return;
        n.querySelectorAll('svg text').forEach(t => {
          const v = (t.textContent || '').trim();
          if (Object.prototype.hasOwnProperty.call(map, v)) map[v](t);
        });
      });
    };
    const w5cells = (id, fn) => {
      const f = w5find(id);
      if (!f) return;
      f.nodes.forEach(n => {
        if (!n.querySelectorAll) return;
        n.querySelectorAll('tr').forEach(tr => fn([...tr.children], tr));
      });
    };
    const w5missing = [];

    // Slide 2: GBA is first used here (Week 1: Greater Bay Area).
    w5replace('learning-objectives', [['the wider GBA as hypotheses', 'the wider GBA (Greater Bay Area) as hypotheses']]);

    // Slide 5: co-opetition gloss (glossary: cooperate on shared assets while competing on service).
    w5replace('link-back-to-weeks-24', [['and co-opetition pressure.', 'and co-opetition pressure (cooperating on shared assets while competing on service).']]);

    // Slide 6: EASA (glossary: European Union Aviation Safety Agency).
    w5replace('three-classroom-vertiport-archetypes-visual-1', [['EASA’s prototype vertiport', 'EASA (European Union Aviation Safety Agency)’s prototype vertiport']]);

    // Slide 7: MRO (glossary: maintenance, repair, and overhaul).
    w5svg('three-classroom-vertiport-archetypes-visual-2', {
      'charge · process · MRO': t => {
        t.textContent = 'charge · process ·';
        const c = t.cloneNode(false);
        c.textContent = 'MRO (maintenance, repair, overhaul)';
        c.setAttribute('y', String(parseFloat(t.getAttribute('y')) + 16));
        c.setAttribute('font-size', '9.5');
        t.parentNode.insertBefore(c, t.nextSibling);
      }
    });

    // Slide 8: SUA (Week 1: small unmanned aircraft).
    w5replace('archetypes-are-classroom-labels', [['current SUA / aviation / planning instruments', 'current SUA (small unmanned aircraft) / aviation / planning instruments']]);

    // Slide 10: C2 (glossary: command-and-control link) and the clipped "env."
    w5svg('site-selection-as-a-multi-criteria-decision-visual-1', {
      'Charge · C2': t => { t.textContent = 'Charge · C2 link'; },
      '· staffing': t => { t.textContent = '· command & control'; },
      'Lease · env.': t => { t.textContent = 'Lease · environment'; t.setAttribute('font-size', '11'); }
    });

    // Slides 13–14: show the sum behind generalized site cost; expand VOT on the diagram.
    w5cells('worked-illustration-two-archetypes-visual-1', cells => {
      if (cells.length !== 3 || (cells[0].textContent || '').trim() !== 'Generalized site cost/day') return;
      cells[1].innerHTML = '5,000 + 8,000 + 12,000 = <strong>HK$25,000</strong>';
      cells[2].innerHTML = '1,000 + 2,000 + 4,500 = <strong>HK$7,500</strong>';
    });
    w5svg('worked-illustration-two-archetypes-visual-2', {
      '100 trips/day · VOT HK$15/min (classroom)': t => { t.textContent = '100 trips/day · VOT (value of time) HK$15/min (classroom)'; },
      'Infra HK$5,000 + OPEX 8,000': t => { t.textContent = 'Infra HK$5,000 + OPEX 8,000 + access 12,000'; },
      'Infra HK$1,000 + OPEX 2,000': t => { t.textContent = 'Infra HK$1,000 + OPEX 2,000 + access 4,500'; }
    });

    // Slide 18: K and FC notation; show where 75% and 20% come from (slide 17 table).
    w5svg('worked-illustration-visual-2', {
      'Fixed daily FC': t => { t.textContent = 'Fixed daily cost'; },
      'K_reliable ×': t => { t.textContent = 'Reliable capacity ×'; },
      'share of K_rel': t => { t.textContent = 'share of capacity'; },
      '≈ 75% of reliable capacity': t => {
        // Two lines so the arithmetic stays inside the rounded box (300 wide).
        const ns = 'http://www.w3.org/2000/svg';
        t.textContent = '';
        t.setAttribute('font-size', '13');
        t.setAttribute('y', '212');
        [['15,000 ÷ (100 × 200)', '0'], ['≈ 75% of reliable capacity', '1.25em']].forEach(([txt, dy]) => {
          const sp = document.createElementNS(ns, 'tspan');
          sp.setAttribute('x', t.getAttribute('x'));
          sp.setAttribute('dy', dy);
          sp.textContent = txt;
          t.appendChild(sp);
        });
      },
      '≈ 20% of reliable capacity': t => {
        // Two lines so the arithmetic stays inside the rounded box (300 wide).
        const ns = 'http://www.w3.org/2000/svg';
        t.textContent = '';
        t.setAttribute('font-size', '13');
        t.setAttribute('y', '212');
        [['4,000 ÷ (100 × 200)', '0'], ['≈ 20% of reliable capacity', '1.25em']].forEach(([txt, dy]) => {
          const sp = document.createElementNS(ns, 'tspan');
          sp.setAttribute('x', t.getAttribute('x'));
          sp.setAttribute('dy', dy);
          sp.textContent = txt;
          t.appendChild(sp);
        });
      }
    });

    // Slide 19: liquidity = cash on hand (reading page §5: "protects cash on hand (liquidity)").
    {
      const f = w5find('staged-ramp-up-and-liquidity');
      if (f) {
        f.title = 'Staged ramp-up and liquidity (cash on hand)';
        f.nodes.forEach(n => {
          if (n.matches && n.matches('h1,h2,h3,.lae-slide-title') && (n.textContent || '').trim() === 'Staged ramp-up and liquidity') n.textContent = f.title;
        });
      }
    }
    w5replace('staged-ramp-up-and-liquidity', [['needs working capital for early losses', 'needs working capital for early losses']]);
    {
      const f = w5find('staged-ramp-up-and-liquidity');
      if (f && !/cash on hand/.test(f.nodes.map(n => n.textContent || '').join(' '))) {
        // title gloss if the phrase is absent from the body
      }
    }

    // Slides 20–21: show the subtraction behind surplus and shortfall.
    w5cells('worked-illustration-funding-the-ramp-up-visual-1', cells => {
      if (cells.length !== 3 || !/Operating result/.test(cells[0].textContent || '')) return;
      cells[1].innerHTML = '4M − 2M = <strong>Surplus HK$2M</strong>';
      cells[2].innerHTML = '2M − 1M = <strong>Shortfall HK$1M</strong>';
    });
    w5svg('worked-illustration-funding-the-ramp-up-visual-2', {
      'Surplus HK$2M': t => { t.textContent = 'Surplus 4M − 2M = HK$2M'; },
      'Shortfall HK$1M': t => { t.textContent = 'Shortfall 2M − 1M = HK$1M'; }
    });

    // Slides 23–24: show surplus and simple-return arithmetic.
    w5cells('worked-illustration-downtime-stress-visual-1', cells => {
      if (cells.length !== 3) return;
      const label = (cells[0].textContent || '').trim();
      if (label === 'Operating surplus') {
        cells[1].textContent = '4M − 2.5M = HK$1.5M';
        cells[2].textContent = '4M × (1 − 20%) − 2.5M = 3.2M − 2.5M = HK$0.7M';
      } else if (label === 'Simple return') {
        cells[1].innerHTML = '1.5M / 10M = <strong>15%</strong>';
        cells[2].innerHTML = '0.7M / 10M = <strong>7%</strong>';
      }
    });
    w5svg('worked-illustration-downtime-stress-visual-2', {
      'Surplus HK$1.5M': t => { t.textContent = 'Surplus 4M − 2.5M = HK$1.5M'; },
      'Surplus HK$0.7M': t => { t.textContent = 'Surplus 3.2M − 2.5M = HK$0.7M'; },
      '15%': t => { t.textContent = '1.5M / 10M = 15%'; t.setAttribute('font-size', '18'); },
      '7%': t => { t.textContent = '0.7M / 10M = 7%'; t.setAttribute('font-size', '18'); }
    });

    // Slide 25: CAPEX / OPEX (glossary; Week 3 wording).
    w5replace('infrastructure-capex-and-opex', [
      [' may include site acquisition', ' (CAPEX, capital expenditure: upfront investment) may include site acquisition'],
      [' may include staffing and security', ' (operating expenditure: recurring running costs) may include staffing and security']
    ]);

    // Slides 27–28: show the daily allocation division (CAPEX ÷ 3,650 useful days).
    w5cells('daily-infrastructure-cost-economic-sketch-visual-1', cells => {
      if (cells.length !== 3 || (cells[0].textContent || '').trim() !== 'Daily allocation') return;
      cells[1].textContent = '18.25M / 3,650 = HK$5,000';
      cells[2].textContent = '3.65M / 3,650 = HK$1,000';
    });
    w5svg('daily-infrastructure-cost-economic-sketch-visual-2', {
      'Alloc. HK$5k + OPEX HK$10k': t => { t.textContent = 'Alloc. 18.25M / 3,650 = HK$5k + OPEX HK$10k'; },
      'Alloc. HK$1k + OPEX HK$3k': t => { t.textContent = 'Alloc. 3.65M / 3,650 = HK$1k + OPEX HK$3k'; }
    });

    // Slide 32: EMS (Week 4: emergency medical).
    w5svg('illustrative-peak-pricing-rule-design-choice-not-a-regulation-visual-2', {
      'EMS · public-service': t => {
        t.textContent = 'EMS (emergency medical)';
        t.setAttribute('font-size', '11');
        const c = t.cloneNode(false);
        c.textContent = '· public service';
        c.setAttribute('y', String(parseFloat(t.getAttribute('y')) + 15));
        t.parentNode.insertBefore(c, t.nextSibling);
      }
    });

    // Slide 36: show the division behind cost per trip (4,000 served trips/day, slide 35).
    w5cells('generalized-cost-per-served-trip-visual-1', cells => {
      if (cells.length !== 3 || (cells[0].textContent || '').trim() !== 'Cost per trip') return;
      cells[1].textContent = '15,000 / 4,000 = HK$3.75';
      cells[2].textContent = '45,000 / 4,000 = HK$11.25';
    });

  }

  if (week?.[1] === '6') {
    // First-time learner pass (Week 6, Present only). Reading page and Notes keep the full text.
    // Every added phrase comes from the Week 6 reading page, earlier weeks, or the site glossary.
    const w6find = id => frames.find(item => item.id === id);
    const w6each = (id, fn) => {
      const f = w6find(id);
      if (!f) return;
      f.nodes.forEach(n => fn(n, f));
    };
    const w6replace = (id, pairs) => w6each(id, root => {
      const walk = node => {
        if (node.nodeType === Node.TEXT_NODE) {
          let v = node.nodeValue;
          pairs.forEach(([a, b]) => { if (v.includes(a)) v = v.split(a).join(b); });
          node.nodeValue = v;
          return;
        }
        [...node.childNodes].forEach(walk);
      };
      walk(root);
    });
    const w6svg = (id, map) => w6each(id, n => {
      if (!n.querySelectorAll) return;
      const texts = [...(n.matches && n.matches('svg text') ? [n] : []), ...n.querySelectorAll('svg text')];
      texts.forEach(t => {
        const v = (t.textContent || '').trim();
        if (Object.prototype.hasOwnProperty.call(map, v)) map[v](t);
      });
    });
    const w6cells = (id, fn) => w6each(id, n => {
      if (!n.querySelectorAll) return;
      const rows = [...(n.matches && n.matches('tr') ? [n] : []), ...n.querySelectorAll('tr')];
      rows.forEach(tr => fn([...tr.children], tr));
    });
    const w6lines = (t, lines, size) => {
      // Replace an SVG text with stacked <tspan> lines, keeping it centred on its x.
      const ns = 'http://www.w3.org/2000/svg';
      t.textContent = '';
      if (size) t.setAttribute('font-size', String(size));
      lines.forEach(([txt, dy]) => {
        const sp = document.createElementNS(ns, 'tspan');
        sp.setAttribute('x', t.getAttribute('x'));
        sp.setAttribute('dy', dy);
        sp.textContent = txt;
        t.appendChild(sp);
      });
    };

    // Slide 4: CAPEX / OPEX first used in Week 6 here (Week 3 wording).
    w6replace('link-back-to-weeks-35', [['separated CAPEX, fixed OPEX, and variable cost', 'separated CAPEX (capital expenditure, money spent up front on assets), fixed OPEX (operating expenditure, money spent to keep running), and variable cost']]);

    // Slide 10: show the subtraction behind economic profit (revenue HK$1M, slide 9).
    w6cells('worked-illustration-three-archetypes-visual-1', cells => {
      if (cells.length !== 4 || (cells[0].textContent || '').trim() !== 'Economic profit') return;
      cells[1].innerHTML = '1M − 200k − 333k − 0 = <strong>HK$467k</strong>';
      cells[2].innerHTML = '1M − 100k − 0 − 800k = <strong>HK$100k</strong>';
      cells[3].innerHTML = '1M − 150k − 33k − 700k = <strong>HK$117k</strong>';
    });

    // Slide 15: p is not defined in the symbol list ("usage revenue is price times quantity").
    w6each('usage-vs-availability-payments', n => {
      const lists = [...(n.matches && n.matches('ul') ? [n] : []), ...(n.querySelectorAll ? n.querySelectorAll('ul') : [])];
      lists.forEach(ul => {
        const first = ul.querySelector('li');
        if (first && /^A\s*—\s*availability payment/.test((first.textContent || '').trim()) && !ul.querySelector('.w6-p-def')) {
          const li = document.createElement('li');
          li.className = 'w6-p-def';
          li.innerHTML = '<em>p</em> — price';
          ul.insertBefore(li, first);
        }
      });
    });

    // Slide 17: SPV (reading page caption: special-purpose vehicle).
    w6svg('usage-vs-availability-payments-visual-1', {
      'Operator / SPV bears': t => { t.textContent = 'Operator / SPV (special-purpose vehicle) bears'; t.setAttribute('font-size', '11'); }
    });

    // Slide 19: show revenue and result arithmetic.
    w6cells('worked-illustration-payment-design-and-risk-visual-1', cells => {
      if (cells.length !== 3) return;
      const label = (cells[0].textContent || '').trim();
      if (label === 'Revenue') {
        cells[1].textContent = '300 × 1,000 = HK$300k';
        cells[2].textContent = '650k + 300 × 200 = 650k + 60k = HK$710k';
      } else if (label === 'Operating result') {
        cells[1].innerHTML = '300k − 560k = <strong>Loss HK$260k</strong>';
        cells[2].innerHTML = '710k − 560k = <strong>Profit HK$150k</strong> (before deductions)';
      }
    });

    // Slide 20: F and VC abbreviations.
    w6svg('worked-illustration-payment-design-and-risk-visual-2', {
      'F=500k · VC=200/mission · 300 missions (classroom)': t => { t.textContent = 'Fixed cost 500k · variable cost 200/mission · 300 missions (classroom)'; }
    });

    // Slide 22: NPV (Week 1: net present value).
    w6replace('decision-tree-screen', [['Ordinary NPV can', 'Ordinary NPV (net present value) can']]);

    // Slide 23: show where the net payoffs come from (HK$100M if favourable, otherwise zero; HK$50M commitment; HK$5M to wait).
    w6cells('worked-illustration-value-of-staging-visual-1', cells => {
      if (cells.length !== 3) return;
      const label = (cells[0].textContent || '').trim();
      if (label === 'Favourable net') {
        cells[1].textContent = '100M − 50M = HK$50M';
        cells[2].textContent = 'Invest later → 100M − 50M − 5M = HK$45M';
      } else if (label === 'Unfavourable net') {
        cells[1].textContent = '0 − 50M = −HK$50M';
        cells[2].textContent = 'Do not invest → −HK$5M';
      }
    });

    // Slide 24: show the expected-value arithmetic from the slide 23 table.
    w6svg('worked-illustration-value-of-staging-visual-2', {
      '+50 / −50 · each 50%': t => { t.textContent = '0.5 × 50M + 0.5 × (−50M) = 0'; },
      'Decide after information': t => { t.textContent = '0.5 × 45M + 0.5 × (−5M) = 20M'; }
    });

    // Slide 27: show the fixed-cost division (HK$40,000/day, slide 26) and the ~44% drop.
    w6cells('facility-cost-per-movement-visual-1', cells => {
      if (cells.length !== 3) return;
      const label = (cells[0].textContent || '').trim();
      if (label === 'Fixed per movement') {
        cells[1].textContent = '40,000 / 50 = HK$800';
        cells[2].textContent = '40,000 / 100 = HK$400';
      }
    });
    w6replace('facility-cost-per-movement-visual-1', [['(~44% lower)', '((900 − 500) / 900 ≈ 44% lower)']]);

    // Slide 28: same division on the diagram.
    w6svg('facility-cost-per-movement-visual-2', {
      'Fixed HK$800 + var HK$100': t => { t.textContent = 'Fixed 40,000 / 50 = HK$800 + var HK$100'; },
      'Fixed HK$400 + var HK$100': t => { t.textContent = 'Fixed 40,000 / 100 = HK$400 + var HK$100'; },
      'Fixed/M + variable · facility cost ≠ operator ticket': t => { t.textContent = 'Fixed per movement + variable · facility cost ≠ operator ticket'; }
    });

    // Slide 31: EMS / XB abbreviations (slide 30 table: emergency response, cross-boundary procedures).
    w6svg('institutional-approaches-comparators-visual-2', {
      'Infra · EMS · XB': t => { w6lines(t, [['Infra · emergency', '0'], ['response · cross-boundary', '1.2em']], 9); t.setAttribute('y', String(parseFloat(t.getAttribute('y')) - 5)); },
      'Professional svc': t => { t.textContent = 'Professional services'; }
    });

    // Slide 32: term sheet (glossary: short outline of the proposed commercial deal before full contract drafting).
    w6replace('term-sheet-thinking-risk-to-the-best-party', [['Principle:', 'Term sheet: a short outline of the proposed commercial deal before full contract drafting. Principle:']]);

    // Approved quick calls: plain-English glosses on first use.
    w6replace('three-business-model-archetypes', [['two-sided liquidity, trusted data', 'two-sided liquidity (enough active buyers and operators on both sides to match reliably), trusted data']]);
    w6replace('who-bears-which-risk', [['Vague force-majeure language', 'Vague force-majeure language (force majeure: extraordinary events outside either party’s control, such as severe weather)']]);
    w6cells('term-sheet-thinking-risk-to-the-best-party-visual-1', cells => {
      cells.forEach(c => {
        if ((c.textContent || '').trim() === 'Bankable, predictable cash flow' && !c.querySelector('.w6-bankable')) {
          c.innerHTML = 'Bankable<span class="w6-bankable"> (credible enough for lenders or investors to fund)</span>, predictable cash flow';
        }
      });
    });


    // Slide 36: "W4 demand · W5 capacity" overflows its box; spell out and split onto two lines. AP = availability payment.
    w6svg('one-page-tool-map-from-architecture-to-term-sheet-visual-2', {
      'W4 demand · W5 capacity': t => { w6lines(t, [['Week 4 demand ·', '0'], ['Week 5 capacity', '1.15em']], 10); t.setAttribute('y', String(parseFloat(t.getAttribute('y')) - 6)); },
      'Usage / AP': t => { t.textContent = 'Usage / availability'; t.setAttribute('font-size', '10'); },
      '7 · Co-opete': t => { t.textContent = '7 · Co-opetition'; }
    });
  }

  if (week?.[1] === '7') {
    // First-time learner pass (Week 7, Present only). Reading page and Notes keep the full text.
    // Every added phrase comes from the Week 7 reading page, earlier weeks, or the site glossary.
    const w7find = id => frames.find(item => item.id === id);
    const w7each = (id, fn) => {
      const f = w7find(id);
      if (!f) return;
      f.nodes.forEach(n => fn(n, f));
    };
    const w7replace = (id, pairs) => w7each(id, root => {
      const walk = node => {
        if (node.nodeType === Node.TEXT_NODE) {
          let v = node.nodeValue;
          pairs.forEach(([a, b]) => { if (v.includes(a)) v = v.split(a).join(b); });
          node.nodeValue = v;
          return;
        }
        [...node.childNodes].forEach(walk);
      };
      walk(root);
    });
    const w7svg = (id, map) => w7each(id, n => {
      if (!n.querySelectorAll) return;
      const texts = [...(n.matches && n.matches('svg text') ? [n] : []), ...n.querySelectorAll('svg text')];
      texts.forEach(t => {
        const v = (t.textContent || '').trim();
        if (Object.prototype.hasOwnProperty.call(map, v)) map[v](t);
      });
    });
    const w7cells = (id, fn) => w7each(id, n => {
      if (!n.querySelectorAll) return;
      const rows = [...(n.matches && n.matches('tr') ? [n] : []), ...n.querySelectorAll('tr')];
      rows.forEach(tr => fn([...tr.children], tr));
    });

    const w7lines = (t, lines, size) => {
      const ns = 'http://www.w3.org/2000/svg';
      t.textContent = '';
      if (size) t.setAttribute('font-size', String(size));
      lines.forEach(([txt, dy]) => {
        const sp = document.createElementNS(ns, 'tspan');
        sp.setAttribute('x', t.getAttribute('x'));
        sp.setAttribute('dy', dy);
        sp.textContent = txt;
        t.appendChild(sp);
      });
    };

    // Slide 4: KPI and PPP first used in Week 7 here (Week 6 wording).
    w7replace('link-back-to-week-6', [
      ['availability payments, KPIs, and', 'availability payments, KPIs (key performance indicators), and'],
      ['A neat PPP term sheet', 'A neat PPP (public–private partnership) term sheet']
    ]);

    // Slides 5 and 11: "issuer" is unclear; say what the pointer is.
    w7replace('regulation-and-competitive-readiness', [['; Week 6 Readings issuer)', '; source listed in Week 6 Readings)']]);
    w7replace('hong-kongs-risk-based-sua-frame-and-sandbox-x-visual-2', [['issuer on Week 6 Readings / Official status', 'source listed in Week 6 Readings / Official status']]);

    // Slide 6: contribution (Week 3 / glossary: revenue minus variable cost) and "lead".
    w7replace('value-of-earlier-market-readiness', [
      ['Use contribution (not revenue alone).', 'Use contribution (not revenue alone): revenue minus variable cost, before fixed cost.']
    ]);

    // Slide 9: the colon points to a table that is on Slide 11 (diagram on Slide 10 comes first).
    w7replace('hong-kongs-risk-based-sua-frame-and-sandbox-x', [['Keep two trial programmes distinct', 'Keep two trial programmes distinct — diagram on slide [[hong-kongs-risk-based-sua-frame-and-sandbox-x-visual-1]], table on slide [[hong-kongs-risk-based-sua-frame-and-sandbox-x-visual-2]]']]);

    // Slide 9: approved quick call — drop the stray trailing colon after "(Who decides what?)".
    w7each('hong-kongs-risk-based-sua-frame-and-sandbox-x', root => {
      const walk = node => {
        if (node.nodeType === Node.TEXT_NODE) {
          if (/^\)\s*:\s*$/.test(node.nodeValue) && node.previousSibling && /Who decides what\?/.test(node.previousSibling.textContent || '')) {
            const holder = node.parentNode;
            if (holder && /Keep two trial programmes distinct/.test(holder.textContent || '')) node.nodeValue = ')';
          }
          return;
        }
        [...node.childNodes].forEach(walk);
      };
      walk(root);
    });

    // Slide 14: show the subtraction behind the net avoided cost.
    w7cells('value-of-a-controlled-trial-visual-1', cells => {
      if (cells.length !== 3) return;
      if ((cells[0].textContent || '').trim() !== 'Expected redesign / net') return;
      const strong = cells[2].querySelector('strong');
      if (strong && /illustrative net avoided cost HK\$3M/.test(strong.textContent)) strong.textContent = 'illustrative net avoided cost 8M − 5M = HK$3M';
    });

    // Slide 17: SRD (glossary: Safety Requirements Document).
    w7svg('bvlos-and-advanced-operations-visual-1', {
      'SRD': t => { w7lines(t, [['SRD', '0'], ['(Safety Requirements', '1.15em'], ['Document)', '1.15em']], 11); t.setAttribute('y', String(parseFloat(t.getAttribute('y')) - 12)); }
    });

    // Slide 19: TC (reading page §6: type certificate).
    w7svg('approval-permission-and-certification-do-not-conflate-visual-2', {
      'Not the same as aircraft TC': t => { t.textContent = 'Not the same as aircraft type certificate (TC)'; }
    });

    // Slide 20: "table below" is on Slide 22; "peel off" is informal.
    w7replace('compliance-investment-appraisal', [
      ['then peel off compliance cost and delay cost', 'then subtract compliance cost and delay cost'],
      ['English labels in the table below', 'English labels in the table on slide [[reading-the-compliance-screen-visual-1]]']
    ]);

    // Slide 22: show the subtraction.
    w7cells('reading-the-compliance-screen-visual-1', cells => {
      if (cells.length !== 3) return;
      if ((cells[0].textContent || '').trim() !== 'Expected value before delay cost') return;
      const set = (c, txt) => { const s = c.querySelector('strong'); if (s) s.textContent = txt; else c.textContent = txt; };
      set(cells[1], '21M − 15M = HK$6M');
      set(cells[2], '12M − 15M = −HK$3M');
    });

    // Slide 23: spell out the symbols and EV.
    w7svg('reading-the-compliance-screen-visual-2', {
      'Compliance HK$15M · 70% EV +HK$6M / 40% −HK$3M': t => { t.textContent = 'Compliance HK$15M · 70% expected value +HK$6M / 40% −HK$3M'; },
      'C_comp=HK$15M · V_proj if approved=HK$30M (classroom)': t => { t.textContent = 'Compliance cost HK$15M · project value if approved HK$30M (classroom)'; },
      'EV before delay': t => { t.textContent = 'Expected value before delay'; }
    });

    // Slide 26: show the three-year arithmetic (annual expected loss HK$2M → HK$0.5M, Slide 25).
    w7cells('the-safety-case-and-risk-cost-visual-1', cells => {
      if (cells.length !== 3) return;
      const label = (cells[0].textContent || '').trim();
      if (label === 'Three-year expected loss') {
        cells[1].textContent = '3 × 2M = HK$6M';
        cells[2].textContent = '3 × 0.5M = HK$1.5M';
      } else if (label === 'Total / comparison') {
        const s = cells[2].querySelector('strong');
        cells[2].textContent = '1.5M + 3M = HK$4.5M → ';
        const b = document.createElement('strong');
        b.textContent = 'illustrative expected saving 6M − 4.5M = HK$1.5M';
        cells[2].appendChild(b);
      }
    });

    // Slide 27: EL = expected loss.
    w7svg('the-safety-case-and-risk-cost-visual-2', {
      'Risk cost = prevention + insurance + retained EL': t => { t.textContent = 'Risk cost = prevention + insurance + retained expected loss (EL)'; },
      'EL = Σ Pr × consequence · classroom control appraisal': t => { t.textContent = 'Expected loss = Σ Pr × consequence · classroom control appraisal'; },
      'Retained EL': t => { t.textContent = 'Retained expected loss'; },
      '3y EL HK$6M': t => { t.textContent = '3-year expected loss: 3 × 2M = HK$6M'; },
      '3y EL HK$1.5M · + control': t => { t.textContent = '3-year expected loss: 3 × 0.5M = HK$1.5M · + control'; }
    });

    // Slide 30: LATMS (glossary: Smart Low-altitude Traffic Management System).
    w7svg('u-space-utm-and-coordination-cost-visual-1', {
      'Smart LATMS = planned / trial': t => { w7lines(t, [['Smart LATMS (low-altitude', '0'], ['traffic management) = planned / trial', '1.15em']], 11); t.setAttribute('y', String(parseFloat(t.getAttribute('y')) - 7)); }
    });

    // Slide 31: monthly = daily × 30 operating days (Slide 29).
    w7cells('u-space-utm-and-coordination-cost-visual-2', cells => {
      if (cells.length !== 3) return;
      if ((cells[0].textContent || '').trim() !== 'Monthly cost') return;
      const set = (c, txt) => { const s = c.querySelector('strong'); if (s) s.textContent = txt; else c.textContent = txt; };
      set(cells[1], '30 × 30,000 = HK$900,000');
      set(cells[2], '30 × 15,000 = HK$450,000');
    });

    // Slide 32: name the two comparators (glossary).
    w7replace('comparing-regulatory-pathways-without-false-rankings', [['国令761 and EASA SC-VTOL on', '国令761 (Mainland State Council UAS flight management ordinance) and EASA SC-VTOL (special condition for small VTOL aircraft) on']]);


    // Slide 40: abbreviations.
    w7svg('phased-regulatory-roadmap-visual-2', {
      'Phased reg · test → trial → scale': t => { t.textContent = 'Phased roadmap · test → trial → scale'; },
      'Evidence: C2 · nav · weather': t => { t.textContent = 'Evidence: C2 link · navigation · weather'; }
    });

    // Slide 42: terse labels.
    w7svg('one-page-tool-map-from-cap.-448g-to-roadmap-visual-2', {
      '5 · E[value]': t => { t.textContent = '5 · Expected value'; t.setAttribute('font-size', '11'); },
      'Defined op': t => { t.textContent = 'Defined operation'; }
    });
  }

  if (week?.[1] === '8') {
    // First-time learner pass (Week 8, Present only). Reading page and Notes keep the full text.
    // Every added phrase comes from the Week 8 reading page, earlier weeks, or the site glossary.
    const w8find = id => frames.find(item => item.id === id);
    const w8each = (id, fn) => {
      const f = w8find(id);
      if (!f) return;
      f.nodes.forEach(n => fn(n, f));
    };
    const w8walk = (root, fn) => {
      const walk = node => {
        if (node.nodeType === Node.TEXT_NODE) { fn(node); return; }
        [...node.childNodes].forEach(walk);
      };
      walk(root);
    };
    const w8replace = (id, pairs) => w8each(id, root => w8walk(root, node => {
      let v = node.nodeValue;
      pairs.forEach(([a, b]) => { if (v.includes(a)) v = v.split(a).join(b); });
      node.nodeValue = v;
    }));
    const w8els = (root, sel) => [...(root.matches && root.matches(sel) ? [root] : []), ...(root.querySelectorAll ? root.querySelectorAll(sel) : [])];
    const w8svg = (id, map) => w8each(id, n => {
      w8els(n, 'svg text').forEach(t => {
        const v = (t.textContent || '').trim();
        if (Object.prototype.hasOwnProperty.call(map, v)) map[v](t);
      });
    });
    const w8lines = (t, lines, size) => {
      const ns = 'http://www.w3.org/2000/svg';
      t.textContent = '';
      if (size) t.setAttribute('font-size', String(size));
      lines.forEach(([txt, dy]) => {
        const sp = document.createElementNS(ns, 'tspan');
        sp.setAttribute('x', t.getAttribute('x'));
        sp.setAttribute('dy', dy);
        sp.textContent = txt;
        t.appendChild(sp);
      });
    };
    // Turn a prose paragraph into bullets, splitting at sentence ends that are followed by a capital letter.
    const w8bullets = (id, startsWith, items) => w8each(id, root => {
      w8els(root, 'p').forEach(p => {
        if (!(p.textContent || '').trim().startsWith(startsWith)) return;
        const ul = document.createElement('ul');
        ul.className = 'w8-bullets';
        items.forEach(html => { const li = document.createElement('li'); li.innerHTML = html; ul.appendChild(li); });
        p.replaceChildren(ul);
        p.style.margin = '0';
      });
    });
    // A short clarifying line added after a table (or at the end of the slide body).
    const w8note = (id, html, cls) => {
      const f = w8find(id);
      if (!f) return;
      const p = document.createElement('p');
      p.className = cls || 'w8-note';
      p.innerHTML = html;
      p.style.marginTop = '0.8em';
      f.nodes.push(p);
    };

    // Slide 3: long second bullet split into the question and the three rule trade-offs.
    w8each('the-800-am-capacity-conflict', root => {
      w8els(root, 'li').forEach(li => {
        const txt = (li.textContent || '').trim();
        if (!txt.startsWith('Should priority depend on')) return;
        li.innerHTML = 'Should priority depend on arrival time, reservation, social value, price, or a predefined public-service rule? Every rule solves one problem and creates another:' +
          '<ul><li>Queues favour early requesters.</li><li>Prices favour high willingness to pay.</li>' +
          '<li>Priority rules protect designated missions but need clear triggers.</li></ul>';
      });
    });

    // Slide 4: one paragraph becomes three link-back bullets.
    w8bullets('link-back-to-weeks-57', 'Week 5 treated scarce', [
      'Week 5 treated scarce <strong>site</strong> slots.',
      'Week 7 showed that advanced operations need Cap. <strong>448G</strong> permission and that Sandbox evidence is not a commercial franchise.',
      'Week 8 treats scarce <strong>airspace</strong> access as a related allocation problem: even with permission and a pad, the corridor–time pair may still bind.'
    ]);

    // Slide 5: opening prose paragraph becomes four bullets.
    w8bullets('the-airspace-bottleneck', 'Airspace capacity is', [
      'Airspace capacity is <strong>not</strong> simply a fixed number of drones per minute.',
      'Safe capacity depends on route geometry, separation, aircraft performance, surveillance, communications, weather, contingency routes, human oversight, and interactions with other airspace users.',
      'Vertiport capacity, charging, passenger processing, and available stands may bind <strong>before</strong> the corridor itself.',
      'Demand above reliable capacity creates delay, displacement, cancellation, or the need for another route or time.'
    ]);

    // Slide 13: the "200" is the total delay value from the table on Slide 14; show the sum.
    w8each('worked-delay-screen', root => {
      w8els(root, 'p').forEach(p => {
        if (!/External delay cost/.test(p.textContent || '')) return;
        if (p.querySelector('.w8-delay-sum')) return;
        const span = document.createElement('span');
        span.className = 'w8-delay-sum';
        span.innerHTML = '<br>HK$200/min = HK$100 + HK$60 + HK$40 per minute across the three delayed flights (table on slide [[worked-delay-screen-visual-1]]).';
        p.appendChild(span);
      });
    });

    // Slide 17: FCFS expanded (table on Slide 18: first-come-first-served); reading-page §2 is Slide 8.
    w8svg('mechanism-design-and-slot-allocation-visual-1', {
      'Schedule · rotation · FCFS': t => { t.textContent = 'Schedule · rotation · first-come-first-served (FCFS)'; t.setAttribute('font-size', '11'); },
      'No linked slot → reject / reschedule — not an unsafe flight. Diagnose the bind first (Week 8 §2).': t => {
        t.textContent = 'No linked slot → reject / reschedule — not an unsafe flight. Check the constraint first (slide [[diagnose-before-you-allocate]]).';
      }
    });

    // Slide 20: OPEX expanded (Week 3 / glossary: operating expenditure).
    w8replace('what-a-bidder-can-afford', [['total company revenue and OPEX.', 'total company revenue and OPEX (operating expenditure).']]);


    // Slide 22: show the subtraction behind each maximum affordable payment.
    w8note('what-a-bidder-can-afford-visual-1', 'Operator A: HK$2,000 − HK$1,200 − HK$300 = <strong>HK$500</strong>. Operator B: HK$2,000 − HK$600 − HK$300 = <strong>HK$1,100</strong>.');

    // Slide 23: ledger arithmetic sits 0.7 px below its box; lift it. Ledger labels name the exercise.
    w8svg('what-a-bidder-can-afford-visual-2', {
      '800 − 400 − 100': t => t.setAttribute('y', '276'),
      '2,000 − 600 − 400': t => t.setAttribute('y', '276'),
      'Ledger · cargo': t => { t.textContent = 'Exercise ledger · cargo'; },
      'Ledger · passenger': t => { t.textContent = 'Exercise ledger · passenger'; }
    });

    // Slide 24: opening prose becomes three bullets.
    w8bullets('network-effects-and-shared-information', 'A network effect exists', [
      'A <strong>network effect</strong> exists when participation by additional compatible users increases the value of the network to existing users.',
      'Common interfaces and timely information may improve route planning, conflict detection, situational awareness, and coordination.',
      'More participants can also increase congestion, cybersecurity exposure, monitoring needs, and system complexity.'
    ]);

    // Slide 26: opening prose becomes bullets; drop the instruction-style "do not write" phrasing on the slide.
    w8bullets('digital-coordination-and-interoperability', 'Week 7 introduced U-space', [
      'Week 7 introduced <strong>U-space</strong> (EU framework) and <strong>UTM</strong> as broader traffic-management labels.',
      '<strong>U-space is not Hong Kong law</strong> (Glossary · U-space).',
      'Hong Kong’s traffic-management system remains a technical study / development topic on official pages.',
      'Sandbox X UTM demonstration modules are selected batches on Key numbers, not a published city-wide capacity.'
    ]);

    // Slide 29: show the daily and monthly steps (1,000 operations/day, 30 operating days/month, Slide 28).
    w8note('what-to-count-visual-1', 'Steps, at 1,000 operations/day and 30 operating days/month: less-integrated HK$30 × 1,000 = HK$30,000/day; × 30 = <strong>HK$900,000</strong>/month. Interoperable HK$12,000 + HK$3 × 1,000 = HK$15,000/day; × 30 = <strong>HK$450,000</strong>/month.');

    // Slide 30: UAS expanded (glossary: Unmanned Aircraft System); "(absolute facts)" is internal wording.
    w8replace('spectrum-and-cross-boundary-access-absolute-facts', [['available for UAS under', 'available for UAS (unmanned aircraft systems) under']]);

    // Slide 35: show how each present value is discounted at the 10% rate from Slide 34.
    w8note('reading-the-roadmap-npv-visual-1', 'Present value = net cash flow ÷ (1 + 10%)<sup>year</sup>: HK$10M ÷ 1.10 ≈ HK$9.1M; HK$40M ÷ 1.10<sup>2</sup> ≈ HK$33.1M; HK$50M ÷ 1.10<sup>3</sup> ≈ HK$37.6M. Roadmap NPV ≈ HK$79.7M − HK$50M ≈ <strong>HK$29.7M</strong>.');

    // Slide 38: diagram title sits 1.1 px above the outer box; move it down. Short labels expanded.
    w8svg('one-page-tool-map-from-bottleneck-to-roadmap-visual-2', {
      'From bottleneck to roadmap': t => t.setAttribute('y', '31'),
      '7 · Interop': t => { t.textContent = '7 · Interoperability'; t.setAttribute('font-size', '9'); },
      '3 · Peak charge': t => { t.textContent = '3 · Peak-charge screen'; t.setAttribute('font-size', '9'); }
    });
  }

  if (week?.[1] === '9') {
    // First-time learner pass (Week 9, Present only). Reading page and Notes keep the full text.
    // Every added phrase comes from the Week 9 reading page, earlier weeks, or the site glossary.
    const w9find = id => frames.find(item => item.id === id);
    const w9each = (id, fn) => {
      const f = w9find(id);
      if (!f) return;
      f.nodes.forEach(n => fn(n, f));
    };
    const w9walk = (root, fn) => {
      const walk = node => {
        if (node.nodeType === Node.TEXT_NODE) { fn(node); return; }
        [...node.childNodes].forEach(walk);
      };
      walk(root);
    };
    const w9replace = (id, pairs) => w9each(id, root => w9walk(root, node => {
      let v = node.nodeValue;
      pairs.forEach(([a, b]) => { if (v.includes(a)) v = v.split(a).join(b); });
      node.nodeValue = v;
    }));
    const w9els = (root, sel) => [...(root.matches && root.matches(sel) ? [root] : []), ...(root.querySelectorAll ? root.querySelectorAll(sel) : [])];
    const w9svg = (id, map) => w9each(id, n => {
      w9els(n, 'svg text').forEach(t => {
        const v = (t.textContent || '').trim();
        if (Object.prototype.hasOwnProperty.call(map, v)) map[v](t);
      });
    });
    const w9bullets = (id, startsWith, items, lead) => w9each(id, root => {
      w9els(root, 'p').forEach(p => {
        if (!(p.textContent || '').trim().startsWith(startsWith)) return;
        const ul = document.createElement('ul');
        ul.className = 'w9-bullets';
        items.forEach(html => { const li = document.createElement('li'); li.innerHTML = html; ul.appendChild(li); });
        if (lead) { const lp = document.createElement('p'); lp.textContent = lead; lp.style.marginBottom = '0.3em'; p.replaceChildren(lp, ul); }
        else p.replaceChildren(ul);
        p.style.margin = '0';
      });
    });
    const w9note = (id, html) => {
      const f = w9find(id);
      if (!f) return;
      const p = document.createElement('p');
      p.className = 'w9-note';
      p.innerHTML = html;
      p.style.marginTop = '0.8em';
      f.nodes.push(p);
    };

    // Slide 3: the opening paragraph and the long link-back bullet become scannable bullets.
    w9bullets('from-commercial-value-to-social-value', 'Imagine several LAE services', [
      'Imagine several LAE services operating across Hong Kong.',
      'Users may benefit from faster delivery, inspection, emergency response, or passenger travel.',
      'Nearby communities may experience noise, privacy concerns, visual effects, or unequal access to benefits.'
    ]);
    w9each('from-commercial-value-to-social-value', root => {
      w9els(root, 'li').forEach(li => {
        if (!(li.textContent || '').trim().startsWith('Link back to Weeks 4')) return;
        if (li.querySelector('ul')) return;
        li.innerHTML = '<strong>Link back to Weeks 4–8.</strong><ul>' +
          '<li>Week 4 gave choice behaviour and willingness to pay.</li>' +
          '<li>Weeks 5–6 gave site and facility costs.</li>' +
          '<li>Week 7 gave the permission envelope (Cap. 448G; Sandbox ≠ Sandbox X).</li>' +
          '<li>Week 8 gave scarce airspace allocation.</li>' +
          '<li>Week 9 asks whether the commercial case that survived those screens also improves outcomes for users, neighbours, workers, and taxpayers — and how to size that case without inventing corridor data.</li></ul>';
      });
    });

    // Slide 5: "F" is fixed cost (Slide 4: "variable cost (then fixed cost)").
    w9svg('three-lenses-keep-them-separate-visual-1', {
      'variable cost (then F)?': t => { t.textContent = 'variable cost (then fixed cost)?'; }
    });

    // Slide 10: closing prose becomes three bullets.
    w9bullets('revenue-and-contribution', 'Use passenger-trips', [
      'Use passenger-trips, parcels, inspections, or missions <strong>consistently</strong>.',
      'Revenue is not cash flow or profit and does not by itself justify infrastructure investment.',
      'Compare contribution and longer-term cash flows with fixed operating cost and investment cost (Week 6 facility logic; Week 8 roadmap NPV with <em>CF</em><sub>t</sub>).'
    ]);

    // Slide 12: show the subtraction and the × 330 annual steps.
    w9note('daily-and-annual-contribution-visual-1', 'Steps: daily contribution HK$102,400 − HK$30,720 = <strong>HK$71,680</strong>. Annual: HK$102,400 × 330 ≈ HK$33.8M; HK$30,720 × 330 ≈ HK$10.1M; HK$71,680 × 330 ≈ <strong>HK$23.7M</strong>.');

    // Slide 19: reading-page §2 is the worked illustration on Slide 11.
    w9svg('acceptance-scenario-with-a-capacity-cap-visual-2', {
      'from §2 table': t => { t.textContent = 'from slide [[worked-illustration-funnel-contribution-visual-1]] table'; }
    });

    // Slide 24: show the weighted profit sum and where each profit comes from (revenue − HK$5M cost).
    w9each('three-scenario-example-visual-1', root => {
      w9els(root, 'p').forEach(p => {
        if (!/Expected profit/.test(p.textContent || '')) return;
        if (p.querySelector('.w9-profit-sum')) return;
        const span = document.createElement('span');
        span.className = 'w9-profit-sum';
        span.innerHTML = '<br>Profit = revenue − HK$5M cost: HK$10M → HK$5M; HK$8M → HK$3M; HK$4M → −HK$1M. Expected profit = 0.2(5) + 0.5(3) + 0.3(−1) = <strong>HK$2.2M</strong>.';
        p.appendChild(span);
      });
    });

    // Slide 25: the Base scenario is labelled "Modal case"; use "Central case" as on Slides 22–23.
    w9svg('three-scenario-example-visual-2', {
      'Modal case': t => { t.textContent = 'Central case'; }
    });

    // Slide 30: show how the multipliers combine the noise and access percentages.
    w9note('classroom-scenarios-visual-1', 'Multipliers: 0.96 = 1 − 4% + 0%, and 1.02 = 1 − 1% + 3%. HK$8M × 0.96 = <strong>HK$7.68M</strong>; HK$8M × 1.02 = <strong>HK$8.16M</strong>.');

    // Slide 34: AP is the availability payment named in the Slide 32 table.
    w9svg('measurable-outcomes-not-labels-visual-1', {
      'Subsidies · AP': t => {
        const ns = 'http://www.w3.org/2000/svg';
        t.textContent = '';
        [['Subsidies ·', '0'], ['availability payments', '13']].forEach(([txt, dy]) => {
          const sp = document.createElementNS(ns, 'tspan');
          sp.setAttribute('x', t.getAttribute('x'));
          sp.setAttribute('dy', dy);
          sp.textContent = txt;
          t.appendChild(sp);
        });
      }
    });


    // Slide 37: "corr." abbreviated.
    w9svg('integrated-dashboard-classroom-visual-2', {
      'Ranges · corr.': t => { t.textContent = 'Ranges · correlations'; }
    });

    // Slide 39: the opening chain of short sentences becomes bullets.
    w9bullets('putting-week-9-together', 'Pull the thread', [
      'Separate commercial from social value.',
      'Size the funnel with capacity.',
      'Map one channel per barrier.',
      'Use expected value.',
      'Attribute OHKF correctly.',
      'Apply hedonics and equity with care.',
      'Then refuse HK$350bn as your SAM.'
    ], 'Pull the thread:');
  }

  if (week?.[1] === '10') {
    // First-time learner pass (Week 10, Present only). Reading page and Notes keep the full text.
    // Every added phrase comes from the Week 10 reading page, earlier weeks, or the site glossary.
    const w0find = id => frames.find(item => item.id === id);
    const w0each = (id, fn) => {
      const f = w0find(id);
      if (!f) return;
      f.nodes.forEach(n => fn(n, f));
    };
    const w0walk = (root, fn) => {
      const walk = node => {
        if (node.nodeType === Node.TEXT_NODE) { fn(node); return; }
        [...node.childNodes].forEach(walk);
      };
      walk(root);
    };
    const w0els = (root, sel) => [...(root.matches && root.matches(sel) ? [root] : []), ...(root.querySelectorAll ? root.querySelectorAll(sel) : [])];
    const w0svg = (id, map) => w0each(id, n => {
      w0els(n, 'svg text').forEach(t => {
        const v = (t.textContent || '').trim();
        if (Object.prototype.hasOwnProperty.call(map, v)) map[v](t);
      });
    });
    const w0note = (id, html) => {
      const f = w0find(id);
      if (!f) return;
      const p = document.createElement('p');
      p.className = 'w10-note';
      p.innerHTML = html;
      p.style.marginTop = '0.8em';
      f.nodes.push(p);
    };
    const w0list = (items, tag) => {
      const ul = document.createElement(tag || 'ul');
      items.forEach(html => { const li = document.createElement('li'); li.innerHTML = html; ul.appendChild(li); });
      return ul;
    };
    // Turn a paragraph into bullets (optionally after a lead line).
    const w0bullets = (id, startsWith, items, lead) => w0each(id, root => {
      w0els(root, 'p').forEach(p => {
        if (!(p.textContent || '').trim().startsWith(startsWith)) return;
        const ul = w0list(items);
        if (lead) { const lp = document.createElement('p'); lp.innerHTML = lead; lp.style.marginBottom = '0.3em'; p.replaceChildren(lp, ul); }
        else p.replaceChildren(ul);
        p.style.margin = '0';
      });
    });
    // Turn one list item's trailing prose into sub-bullets, keeping its leading <strong> label.
    const w0sub = (id, startsWith, label, items) => w0each(id, root => {
      w0els(root, 'li').forEach(li => {
        if (!(li.textContent || '').trim().startsWith(startsWith)) return;
        if (li.querySelector('ul')) return;
        li.replaceChildren();
        const s = document.createElement('strong');
        s.textContent = label;
        li.append(s, w0list(items));
      });
    });

    // Slide 3: opening paragraph, first bullet, link-back and connecting idea become scannable bullets.
    w0bullets('can-an-lae-service-be-sustainable-and-viable', 'Imagine a proposed', [
      'Imagine a proposed electric-aircraft corridor near a dense urban community.',
      'The service may reduce travel time or improve delivery and public-service performance.',
      'Electricity use, vehicle manufacturing, noise, visual effects, data collection, and infrastructure still create impacts.'
    ]);
    w0sub('can-an-lae-service-be-sustainable-and-viable', '“Electric” does not', '“Electric” does not automatically mean zero-emission, quiet, private, equitable, or publicly accepted.', [
      'The binding constraint for a project may be noise, privacy, greenhouse-gas emissions, energy demand, or unequal distribution of benefits — often more than one at once.',
      'Week 9 asked who gains and who bears costs; this week builds the measurement tools.'
    ]);
    w0sub('can-an-lae-service-be-sustainable-and-viable', 'Link back to Weeks 6', 'Link back to Weeks 6–9.', [
      'Week 6 availability payments and Week 8 public-service priority already encode who pays for non-commercial missions.',
      'Week 9 hedonic and distribution tables ask who bears noise and who gains access.',
      'Week 10 turns those questions into operational metrics: marginal external cost screens, privacy-control cost, Scope 2 / LCA boundaries, and KPIs with owners and corrective action.'
    ]);
    w0sub('can-an-lae-service-be-sustainable-and-viable', 'Connecting idea.', 'Connecting idea.', [
      'A business case that shows positive contribution (Week 9 funnel) can still fail social licence if noise, privacy, or equity leftovers are left unmanaged.',
      'Sustainability is a set of constraints and a measurement discipline — not a marketing label for electric propulsion.'
    ]);

    // Slide 9: show the five-year arithmetic and the saving (as on the Slide 10 diagram).
    w0note('worked-illustration-quieter-technology-visual-1', 'Steps: without upgrade 5 × HK$1.5M = <strong>HK$7.5M</strong>; with upgrade HK$3M + 5 × HK$0.3M = <strong>HK$4.5M</strong>. Five-year saving = HK$7.5M − HK$4.5M = <strong>HK$3M</strong>.');

    // Slide 10: CF is the cash flow named on Slide 9.
    w0svg('worked-illustration-quieter-technology-visual-2', {
      'Put quieter-tech in the CF path (or as a capacity cut) — then discount': t => { t.textContent = 'Put quieter-tech in the cash-flow path (or as a capacity cut) — then discount'; }
    });

    // Slide 13: show the processing multiplication and the annual sum.
    w0note('two-privacy-designs-visual-1', 'Steps: processing 50,000 × HK$4 = HK$200k; 50,000 × HK$8 = HK$400k. Annual cost = processing + fixed: HK$200k + HK$600k = <strong>HK$800k</strong>; HK$400k + HK$1M = <strong>HK$1.4M</strong> (A = 0).');

    // Slide 14: FOV is field of view (Slide 11: "Minimize field of view…").
    w0svg('two-privacy-designs-visual-2', {
      'FOV · retention · identifiers': t => { t.textContent = 'Field of view · retention · identifiers'; }
    });

    // Slide 17: "on page" is a reading-page reference; the classroom example is on Slides 15–16.
    w0svg('carbon-cost-scenarios-appraisal-aid-not-a-claimed-cad-tax-visual-3', {
      'Classroom example on page': t => { t.textContent = 'Classroom example on slides [[carbon-cost-scenarios-appraisal-aid-not-a-claimed-cad-tax-visual-1]]–[[carbon-cost-scenarios-appraisal-aid-not-a-claimed-cad-tax-visual-2]]'; }
    });

    // Slide 19: MRO = maintenance, repair, and overhaul (glossary).
    w0svg('ghg-inventory-and-life-cycle-assessment-visual-1', {
      '(aircraft, batteries, infra, MRO…)': t => { t.textContent = '(aircraft, batteries, infra, maintenance…)'; }
    });

    // Slide 22: show the multiplications behind the two results.
    w0note('two-grid-factors-visual-1', 'Steps: e<sub>op</sub> = E<sub>kWh</sub> × f<sub>grid</sub>: 50 × 0.8 = <strong>40 kg CO₂e/operation</strong>; 50 × 0.2 = <strong>10 kg CO₂e/operation</strong>.');

    // Slide 25: show the additions behind the totals.
    w0note('two-electricity-mixes-visual-1', 'Steps: total = electricity + allocated embodied: 40 + 12 = <strong>52 kg CO₂e/operation</strong>; 10 + 12 = <strong>22 kg CO₂e/operation</strong>.');

    // Slide 28: short labels expanded from Slide 27 ("Infrastructure maintenance, surveying…")
    // and Week 1 ("Cargo / logistics").
    w0svg('public-acceptance-by-use-case-visual-1', {
      'Infra / survey': t => { t.textContent = 'Infrastructure / survey'; },
      'Cargo / logistic': t => { t.textContent = 'Cargo / logistics'; }
    });

    // Slide 31: show the net and opportunity-cost arithmetic.
    w0note('twenty-priority-slots-visual-1', 'Steps: net with priority slots = HK$32,000 − HK$2,000 = <strong>HK$30,000/day</strong>. Opportunity cost vs all-commercial = HK$40,000 − HK$30,000 = <strong>HK$10,000/day</strong>.');

    // Slide 33: "Opp. cost" abbreviated.
    w0svg('what-the-commitment-does-not-show-visual-1', {
      'Opp. cost ~HK$10k/day': t => { t.textContent = 'Opportunity cost ~HK$10k/day'; }
    });

    // Slide 37: pax-km = passenger-km (Slide 34 table: "kg CO₂e / passenger-km").
    w0svg('mitigation-scorecard-visual-2', {
      'pax-km · LCA': t => { t.textContent = 'passenger-km · LCA'; }
    });

    // Slide 39: short labels expanded from the tool-map caption and Slide 38 table;
    // the diagram title sits 1.1 px above the outer box, so move it down.
    w0svg('one-page-tool-map-from-externality-to-kpi-visual-2', {
      'From externality to KPI': t => t.setAttribute('y', '31'),
      '5 · Grid f': t => { t.textContent = '5 · Grid factor'; },
      '7 · Accept': t => { t.textContent = '7 · Acceptance'; },
      '8 · Public $': t => { t.textContent = '8 · Public service'; },
      'Funded PS': t => { t.textContent = 'Funded commitment'; },
      'Owner + fix': t => { t.textContent = 'Owner + action'; }
    });

    // Slide 40: the opening chain of short sentences becomes bullets.
    w0bullets('putting-week-10-together', 'Pull the thread', [
      'Measure externalities.',
      'Design for privacy.',
      'Treat carbon as an appraisal dial.',
      'Keep GHG and LCA boundaries distinct.',
      'Separate acceptance from licence.',
      'Fund equity commitments.',
      'Set KPIs with owners.',
      'Electric alone is not sufficient.'
    ], 'Pull the thread:');
    // Slide 40: each of the two closing bullets holds two points; split them.
    const w10splitAt = (li, start) => {
      const walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const i = node.nodeValue.indexOf(start);
        if (i < 0) continue;
        const tail = node.splitText(i);
        const li2 = document.createElement('li');
        let cur = tail;
        while (cur) { const nx = cur.nextSibling; li2.appendChild(cur); cur = nx; }
        let up = tail.parentNode;
        while (up && up !== li) {
          let sib = up.nextSibling;
          while (sib) { const nx = sib.nextSibling; li2.appendChild(sib); sib = nx; }
          up = up.parentNode;
        }
        li.after(li2);
        node.nodeValue = node.nodeValue.replace(/\s+$/, '');
        li2.normalize();
        const first = li2.firstChild;
        if (first && first.nodeType === Node.TEXT_NODE) first.nodeValue = first.nodeValue.replace(/^\s+/, '');
        return true;
      }
      return false;
    };
    w0each('putting-week-10-together', root => {
      w0els(root, 'li').forEach(li => {
        if (li.dataset.w10split) return;
        const t = (li.textContent || '').trim();
        if (t.startsWith('Address externalities with a mix') && t.includes('Privacy needs lawful purpose')) {
          li.dataset.w10split = '1';
          w10splitAt(li, 'Privacy needs lawful purpose');
        } else if (t.startsWith('Corporate GHG scopes and LCA') && t.includes('Acceptance varies by use case')) {
          li.dataset.w10split = '1';
          w10splitAt(li, 'Acceptance varies by use case');
        }
      });
    });


    // Slide 37: spell out ESG (Week 9: "ESG (environmental, social and governance) reporting").
    w0svg('mitigation-scorecard-visual-2', {
      'No universal LAE ESG score — name boundary and owner': t => { t.textContent = 'No universal LAE environmental, social and governance (ESG) score — name boundary and owner'; }
    });

  }

  if (week?.[1] === '11') {
    // First-time learner pass (Week 11, Present only). Reading page and Notes keep the full text.
    // Every added phrase comes from the Week 11 reading page, earlier weeks, or the site glossary.
    const w1find = id => frames.find(item => item.id === id);
    const w1each = (id, fn) => {
      const f = w1find(id);
      if (!f) return;
      f.nodes.forEach(n => fn(n, f));
    };
    const w1els = (root, sel) => [...(root.matches && root.matches(sel) ? [root] : []), ...(root.querySelectorAll ? root.querySelectorAll(sel) : [])];
    const w1svg = (id, map) => w1each(id, n => {
      w1els(n, 'svg text').forEach(t => {
        const v = (t.textContent || '').trim();
        if (Object.prototype.hasOwnProperty.call(map, v)) map[v](t);
      });
    });
    const w1list = (items, tag) => {
      const ul = document.createElement(tag || 'ul');
      items.forEach(html => { const li = document.createElement('li'); li.innerHTML = html; ul.appendChild(li); });
      return ul;
    };
    // Split a list item into several items at the given sentence starts (wording unchanged).
    const w1splitLi = (id, startsWith, cuts) => w1each(id, root => {
      w1els(root, 'li').forEach(li => {
        if (li.dataset.w11split) return;
        if (!(li.textContent || '').trim().startsWith(startsWith)) return;
        li.dataset.w11split = '1';
        cuts.forEach(start => {
          const walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
          let node;
          while ((node = walker.nextNode())) {
            const i = node.nodeValue.indexOf(start);
            if (i < 0) continue;
            const tail = node.splitText(i);
            const li2 = document.createElement('li');
            let cur = tail;
            while (cur) { const nx = cur.nextSibling; li2.appendChild(cur); cur = nx; }
            let up = tail.parentNode;
            while (up && up !== li) {
              let sib = up.nextSibling;
              while (sib) { const nx = sib.nextSibling; li2.appendChild(sib); sib = nx; }
              up = up.parentNode;
            }
            li.after(li2);
            node.nodeValue = node.nodeValue.replace(/\s+$/, '');
            li2.normalize();
            break;
          }
        });
      });
    });

    // Slide 3: two bullets each hold two sentences; give each sentence its own bullet.
    w1splitLi('seeing-the-whole-system', 'Synthesis means tracing', ['Ask which assumption']);

    // Slide 4: the opening prose paragraph becomes bullets (wording unchanged);
    // the four examples that follow it become its sub-bullets.
    {
      const f = w1find('the-integration-challenge');
      if (f) {
        const i = f.nodes.findIndex(n => n.nodeType === 1 && n.tagName === 'P' && (n.textContent || '').trim().startsWith('Integration means the pieces'));
        const j = f.nodes.findIndex((n, k) => k > i && i >= 0 && n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName));
        if (i >= 0 && j > i) {
          const p = f.nodes[i];
          const html = p.innerHTML;
          const cuts = [' Do not keep', ' Business-model components'];
          const idx = cuts.map(c => html.indexOf(c));
          if (idx.every(x => x >= 0)) {
            const parts = [html.slice(0, idx[0]), html.slice(idx[0], idx[1]), html.slice(idx[1]).replace(/:\s*$/, ':')];
            const ul = w1list(parts.map(s => s.trim()));
            ul.lastElementChild.appendChild(f.nodes[j]);
            p.replaceChildren(ul);
            p.style.margin = '0';
            f.nodes.splice(j, 1);
          }
        }
      }
    }
    // Slide 12: "Ops / infra" abbreviated (Slide 11: "Infrastructure and operations").
    w1svg('integrated-strategy-template-visual-1', {
      '4 Ops / infra': t => { t.textContent = '4 Ops / infrastructure'; }
    });

    // Slide 13: AAM = advanced air mobility (glossary; Week 11 readings).
    w1each('airport-corridor-screening-illustrative-chain-visual-1', root => {
      w1els(root, 'p').forEach(p => {
        const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (node.nodeValue.includes('FAA AAM Implementation Plan')) {
            node.nodeValue = node.nodeValue.replace('FAA AAM Implementation Plan', 'FAA Advanced Air Mobility (AAM) Implementation Plan');
            break;
          }
        }
      });
    });

    // Slide 19: short labels expanded from the Slide 18 table.
    w1svg('the-decision-makers-lens-visual-2', {
      'contrib, cash,': t => { t.textContent = 'contribution, cash,'; },
      'A/C + ops?': t => { t.textContent = 'aircraft and'; },
      'alts, revise': t => { t.textContent = 'alternatives, revise'; }
    });
    w1each('the-decision-makers-lens-visual-2', n => {
      w1els(n, 'svg text').forEach(t => {
        if ((t.textContent || '').trim() !== 'aircraft and') return;
        const next = t.nextElementSibling;
        if (next && (next.textContent || '').trim() === 'operation?') return;
        const y = parseFloat(t.getAttribute('y') || '0');
        const dy = next ? parseFloat(next.getAttribute('y') || '0') - y : 16;
        const line = t.cloneNode(false);
        line.textContent = 'operation?';
        line.setAttribute('y', String(y + (dy > 0 ? dy : 16)));
        t.after(line);
      });
    });

    // Slide 22: "alt" abbreviated (Slide 21 table: "competing alternative").
    w1svg('weak-vs-strong-evidence-visual-2', {
      'Define market + competing alt': t => { t.textContent = 'Define market + competing alternative'; },
      'E[Π] without downside': t => { t.textContent = 'Expected profit (E[Π]) without downside'; }
    });

    // Slide 23: short labels expanded from the Slide 20 table.
    w1svg('weak-vs-strong-evidence-visual-3', {
      'Contrib': t => { t.textContent = 'Contribution'; },
      'Quant case': t => { t.textContent = 'Quantitative case'; }
    });

    // Slide 15: KPI = key performance indicator (Week 6 and Week 10; glossary).
    w1each('risk-register-and-decision-gated-roadmap-visual-1', root => {
      w1els(root, 'td').forEach(td => {
        if ((td.textContent || '').trim() === 'Exposure and complaint KPI') td.textContent = 'Exposure and complaint key performance indicator (KPI)';
      });
    });

    // Slide 17: the closing "Connecting idea" paragraph becomes two bullets (wording unchanged).
    {
      const f = w1find('permission-timing-and-gates');
      if (f) {
        const i = f.nodes.findIndex(n => n.nodeType === 1 && n.tagName === 'P' && (n.textContent || '').trim().startsWith('Connecting idea.') && !(n.dataset && n.dataset.w11done));
        if (i >= 0) {
          const p = f.nodes[i];
          const html = p.innerHTML;
          const cut = html.indexOf(' Each material risk');
          if (cut > 0) {
            p.dataset.w11done = '1';
            p.replaceChildren(w1list([html.slice(0, cut).trim(), html.slice(cut).trim()]));
            p.style.margin = '0';
          }
        }
      }
    }

    // Slide 32: TAM = total addressable market (Week 9: "TAM / SAM / SOM (total addressable ...)").
    w1each('study-checklist-points-7', root => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue.includes('(TAM-as-forecast')) { node.nodeValue = node.nodeValue.replace('(TAM-as-forecast', '(TAM = total addressable market, used as a forecast'); }
        else if (node.nodeValue.trim() === 'TAM' && (node.nextSibling || (node.parentNode && node.parentNode.nextSibling))) {
          const nx = node.nextSibling || node.parentNode.nextSibling;
          if ((nx.textContent || '').startsWith('-as-forecast')) {
            node.nodeValue = node.nodeValue.replace('TAM', 'TAM = total addressable market');
            nx.textContent = (nx.textContent || '').replace('-as-forecast', ', used as a forecast');
          }
        }
      }
    });

    // Slide 28: the opening chain of short sentences becomes bullets (wording unchanged).
    w1each('putting-week-11-together', root => {
      w1els(root, 'p').forEach(p => {
        if (!(p.textContent || '').trim().startsWith('Pull the thread.')) return;
        const text = p.textContent.trim().replace(/^Pull the thread\.\s*/, '');
        const items = text.split(/(?<=\.)\s+/).filter(Boolean);
        const lead = document.createElement('p');
        lead.textContent = 'Pull the thread:';
        lead.style.marginBottom = '0.3em';
        const ul = document.createElement('ul');
        items.forEach(s => { const li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
        p.replaceChildren(lead, ul);
        p.style.margin = '0';
      });
    });
  }

  if (week?.[1] === '12') {
    // First-time learner pass (Week 12, Present only). Reading page and Notes keep the full text.
    // Every added phrase comes from the Week 12 reading page, earlier weeks, the Formulas page, or the site glossary.
    const w2find = id => frames.find(item => item.id === id);
    const w2each = (id, fn) => {
      const f = w2find(id);
      if (!f) return;
      f.nodes.forEach(n => fn(n, f));
    };
    const w2els = (root, sel) => [...(root.matches && root.matches(sel) ? [root] : []), ...(root.querySelectorAll ? root.querySelectorAll(sel) : [])];
    const w2svg = (id, map) => w2each(id, n => {
      w2els(n, 'svg text').forEach(t => {
        const v = (t.textContent || '').trim();
        if (Object.prototype.hasOwnProperty.call(map, v)) map[v](t);
      });
    });
    // Replace plain text inside a frame, keeping inline markup (links, bold, math) intact.
    const w2text = (id, from, to) => w2each(id, root => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue.includes(from)) { node.nodeValue = node.nodeValue.replace(from, to); return; }
      }
    });
    const w2list = items => {
      const ul = document.createElement('ul');
      items.forEach(html => { const li = document.createElement('li'); li.innerHTML = html; ul.appendChild(li); });
      return ul;
    };
    // Turn a prose paragraph into bullets, cutting before each given sentence start (wording unchanged).
    const w2para = (id, startsWith, cuts, asItems) => {
      const f = w2find(id);
      if (!f) return;
      const p = f.nodes.find(n => n.nodeType === 1 && n.tagName === 'P' && (n.textContent || '').trim().startsWith(startsWith) && !(n.dataset && n.dataset.w12done));
      if (!p) return;
      let html = p.innerHTML.trim();
      const idx = cuts.map(c => html.indexOf(c));
      if (idx.some(i => i <= 0)) return;
      p.dataset.w12done = '1';
      const bounds = [0, ...idx, html.length];
      const parts = [];
      for (let k = 0; k < bounds.length - 1; k++) parts.push(html.slice(bounds[k], bounds[k + 1]).trim());
      if (asItems) {
        const lead = document.createElement('p');
        lead.innerHTML = parts.shift();
        lead.style.marginBottom = '0.3em';
        p.replaceChildren(lead, w2list(parts));
      } else {
        p.replaceChildren(w2list(parts));
      }
      p.style.margin = '0';
    };
    // Split a list item into several items at the given sentence starts (wording unchanged).
    const w2splitLi = (id, startsWith, cuts) => w2each(id, root => {
      w2els(root, 'li').forEach(li => {
        if (li.dataset.w12split) return;
        if (!(li.textContent || '').trim().startsWith(startsWith)) return;
        li.dataset.w12split = '1';
        cuts.forEach(start => {
          const walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
          let node;
          while ((node = walker.nextNode())) {
            const i = node.nodeValue.indexOf(start);
            if (i < 0) continue;
            const tail = node.splitText(i);
            const li2 = document.createElement('li');
            let cur = tail;
            while (cur) { const nx = cur.nextSibling; li2.appendChild(cur); cur = nx; }
            let up = tail.parentNode;
            while (up && up !== li) {
              let sib = up.nextSibling;
              while (sib) { const nx = sib.nextSibling; li2.appendChild(sib); sib = nx; }
              up = up.parentNode;
            }
            li.after(li2);
            node.nodeValue = node.nodeValue.replace(/\s+$/, '');
            li2.normalize();
            break;
          }
        });
      });
    });

    // Slide 3: the opening three-sentence paragraph becomes three bullets (wording unchanged).
    w2para('the-next-horizon', 'The final week asks', [' A larger network', ' Growth should follow']);

    // Slide 4: the opening paragraph becomes two bullets (wording unchanged).
    w2para('from-corridors-to-networks', 'A corridor is one link.', [' Adding nodes raises']);

    // Slide 6: site-internal label "Named identity on the hub" becomes a plain pointer to the Formulas page.
    w2text('counting-possible-connections', 'Named identity on the hub:', 'Formula reference:');

    // Slide 8: FAA document names spelled out (Week 12 Readings: "Urban Air Mobility (UAM) Concept of Operations";
    // Week 11 Present: "FAA Advanced Air Mobility (AAM) Implementation Plan"). Closing paragraph becomes a bullet.
    w2text('possibilities-not-routes', 'FAA UAM ConOps and AAM Implementation Plan', 'FAA Urban Air Mobility (UAM) Concept of Operations (ConOps) and Advanced Air Mobility (AAM) Implementation Plan');
    {
      const f = w2find('possibilities-not-routes');
      if (f) {
        const i = f.nodes.findIndex(n => n.nodeType === 1 && n.tagName === 'P' && (n.textContent || '').trim().startsWith('Networks need coordination.'));
        const j = f.nodes.findIndex((n, k) => k < i && n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName));
        if (i >= 0 && j >= 0) {
          const li = document.createElement('li');
          li.innerHTML = f.nodes[i].innerHTML;
          f.nodes[j].appendChild(li);
          f.nodes[i].remove();
          f.nodes.splice(i, 1);
        }
      }
    }

    // Slide 11: the dense paragraph under the formula becomes bullets (wording unchanged).
    w2para('digital-coordination-business-case', 'Include software, communications', [' Savings depend on', ' Marginal digital cost', ' The preferred design', ' This is the same spirit']);

    // Slide 12: "cyber" abbreviated (Slide 11: "cybersecurity").
    w2svg('digital-coordination-business-case-visual-1', {
      'Include oversight · cyber · exceptions · U-space ≠ HK law': t => { t.textContent = 'Include oversight · cybersecurity · exceptions · U-space ≠ HK law'; }
    });

    // Slide 14: "CF" = cash flow, "Y1" = year 1 (Slide 13 table: "first-year saving").
    w2svg('value-of-better-risk-evidence-illustrative-visual-2', {
      'Risk evidence · put $ in the same CF path': t => { t.textContent = 'Risk evidence · put $ in the same cash-flow (CF) path'; },
      'Total Y1': t => { t.textContent = 'Total year 1'; },
      'First-year save HK$0.5M · evidence cost + premium in same CF': t => { t.textContent = 'First-year save HK$0.5M · evidence cost + premium in same cash flow (CF)'; }
    });

    // Slide 16: SOM = serviceable obtainable market (glossary).
    w2svg('possible-hong-kong-service-roles-visual-1', {
      'OHKF HK$350bn = value-added projection only · ≠ SOM / GDP / gov target': t => { t.textContent = 'OHKF HK$350bn = value-added projection only · ≠ SOM (serviceable obtainable market) / GDP / gov target'; }
    });

    // Slide 17: the closing paragraph becomes three bullets (wording unchanged).
    w2para('leasing-appraisal-risk-does-not-disappear', 'Depreciation is an accounting allocation', [' The lessor retains', ' Lease receipts are contractual']);

    // Slide 20: "CF" = cash flow (Slide 19 table: "Cash flow HK$150k before credit loss").
    w2svg('monthly-lease-scenario-visual-2', {
      'CF before credit loss': t => { t.textContent = 'Cash flow before credit loss'; }
    });

    // Slide 22: the closing transition paragraph becomes two bullets (wording unchanged).
    {
      const f = w2find('rules-and-comparators');
      const p = f && f.nodes.find(n => n.nodeType === 1 && n.tagName === 'P' && (n.textContent || '').trim().startsWith('Roles and networks feed the exam.'));
      if (p && !p.dataset.w12done) {
        const html = p.innerHTML;
        const cut = html.indexOf(' The <strong>five-step exam method</strong>');
        if (cut > 0) {
          p.dataset.w12done = '1';
          p.replaceChildren(w2list([html.slice(0, cut).trim(), html.slice(cut).trim()]));
          p.style.margin = '0';
        }
      }
    }

    // Slide 20: "asset-mgmt" abbreviated (Slide 19 table: "financing/asset-management").
    w2svg('monthly-lease-scenario-visual-2', {
      'Financing / asset-mgmt HK$150k': t => { t.textContent = 'Financing / asset-management HK$150k'; }
    });

    // Slide 22: EASA = European Union Aviation Safety Agency (glossary).
    w2text('rules-and-comparators', 'EASA SC-VTOL', 'EASA (European Union Aviation Safety Agency) SC-VTOL');

    // Slide 26: P_PS = public-service payment (Week 10).
    w2each('adding-charges-and-shocks', root => {
      w2els(root, 'li').forEach(li => {
        if (li.dataset.w12pps) return;
        const m = [...li.querySelectorAll('.math, .katex')].find(k => k.classList.contains('math') && ((k.textContent || '').includes('P_{\\mathrm{PS}}') || /P\s*PS/.test(k.textContent || '')));
        if (!m) return;
        li.dataset.w12pps = '1';
        (m.closest('.math') || m).after(document.createTextNode(' (public-service payment)'));
      });
    });

    // Slide 27: KPIs = key performance indicators (Week 6, Week 10).
    w2each('quantitative-toolkit-recap-visual-1', root => {
      w2els(root, 'td').forEach(td => {
        if ((td.textContent || '').trim().endsWith(', KPIs')) td.textContent = td.textContent.trim().replace(/, KPIs$/, ', key performance indicators (KPIs)');
      });
    });

    // Slide 29: the closing transition paragraph becomes a bullet.
    {
      const f = w2find('reading-the-exam-shock');
      if (f) {
        const i = f.nodes.findIndex(n => n.nodeType === 1 && n.tagName === 'P' && (n.textContent || '').trim().startsWith('Method without judgment fails.'));
        const j = f.nodes.findIndex((n, k) => k < i && n.nodeType === 1 && /^(UL|OL)$/.test(n.tagName));
        if (i >= 0 && j >= 0) {
          const li = document.createElement('li');
          li.innerHTML = f.nodes[i].innerHTML;
          f.nodes[j].appendChild(li);
          f.nodes[i].remove();
          f.nodes.splice(i, 1);
        }
      }
    }

    // Slide 34: the opening chain of short sentences becomes bullets (wording unchanged).
    w2each('putting-week-12-together', root => {
      if (root.nodeType !== 1 || root.tagName !== 'P' || root.dataset.w12done) return;
      if (!(root.textContent || '').trim().startsWith('Pull the thread.')) return;
      root.dataset.w12done = '1';
      const text = root.textContent.trim().replace(/^Pull the thread\.\s*/, '');
      const items = text.split(/(?<=\.)\s+/).filter(Boolean);
      const lead = document.createElement('p');
      lead.textContent = 'Pull the thread:';
      lead.style.marginBottom = '0.3em';
      root.replaceChildren(lead, w2list(items.map(s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;'))));
      root.style.margin = '0';
    });

    // Slide 17 (approved follow-up): define L_t on first use, reusing the Slide 18 symbol line verbatim.
    {
      const f = w2find('leasing-appraisal-risk-does-not-disappear');
      const g = w2find('leasing-appraisal-risk-does-not-disappear-points-6');
      if (f && g) {
        const isLt = li => /^\s*\$?L_\{?t\}?\$?\s*—\s*expected credit \(and related\) loss accrual for the period\s*$/.test(li.textContent || '');
        let src = null;
        g.nodes.forEach(n => w2els(n, 'li').forEach(li => { if (!src && isLt(li)) src = li; }));
        f.nodes.forEach(n => w2els(n, 'ul').forEach(ul => {
          const lis = [...ul.children].filter(c => c.tagName === 'LI');
          const last = lis[lis.length - 1];
          if (!src || !last || ul.dataset.w12lt) return;
          if (!/—\s*insurance\s*$/.test(last.textContent || '')) return;
          if (lis.some(li => { const a = li.querySelector('annotation'); return a && a.textContent.trim() === 'L_{t}'; })) return;
          ul.dataset.w12lt = '1';
          ul.appendChild(src.cloneNode(true));
        }));
      }
    }
  }

  // Every exercise has one prompt and one debrief in the lesson. Reading links keep
  // their anchors, including the old Week 1 bookmark for the fare exercise.
  for (const task of page.querySelectorAll('.lesson-exercise[data-slide-id]')) {
    const prompt = task.querySelector('.exercise-prompt');
    const answer = task.querySelector('.exercise-debrief');
    const second = task.querySelector('.exercise-followup');
    if (!prompt || !answer) continue;
    const heading = task.querySelector('.exercise-heading')?.textContent.trim();
    const notes = [prompt, ...(second ? [second] : []), answer];
    const bind = (id, body, title) => {
      const existing = frames.find(frame => frame.id === id);
      const frame = {id, title: title || existing?.title || 'Group exercise',
        source: task, nodes: [...body.children], notes};
      if (existing) {
        Object.assign(existing, frame);
      } else if (task.classList.contains('exercise-closing')) {
        const at = frames.findIndex(f => f.id === 'summary');
        if (at < 0) return;
        frames.splice(at, 0, frame);
        if (coreCount) ++coreCount;
      } else console.warn('Unmatched exercise in the reading page', id);
    };
    bind(task.dataset.slideId, prompt, heading);
    if (second) bind(second.dataset.slideId, second, 'Defend your recommendation');
  }


  // Appendix learner pass (Weeks 1–4 Present appendices only). Only frames marked appendix are touched;
  // class slides, reading pages, and weeks without an appendix are unchanged.
  // Added wording comes from the same week's reading page, class slides, earlier weeks, the Formulas page, or the glossary.
  if (['1', '2', '3', '4'].includes(week?.[1]) && frames.some(frame => frame.appendix)) {
    const apFind = id => frames.find(item => item.id === id && item.appendix && !item.appendixDivider);
    const apEach = (id, fn) => {
      const f = apFind(id);
      if (!f) return;
      f.nodes.forEach(n => fn(n, f));
    };
    const apEls = (root, sel) => [...(root.matches && root.matches(sel) ? [root] : []), ...(root.querySelectorAll ? root.querySelectorAll(sel) : [])];
    // Replace plain text inside an appendix frame, keeping inline markup (links, bold, math) intact.
    const apText = (id, from, to) => {
      let done = false;
      apEach(id, root => {
        if (done) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (node.nodeValue.includes(from)) { node.nodeValue = node.nodeValue.replace(from, to); done = true; return; }
        }
      });
    };
    const apSvg = (id, map) => apEach(id, n => {
      apEls(n, 'svg text').forEach(t => {
        const v = (t.textContent || '').trim();
        if (Object.prototype.hasOwnProperty.call(map, v)) map[v](t);
      });
    });
    // Replace the visible text of a section-reference link (§n) inside an appendix frame.
    const apLink = (id, refText, to) => apEach(id, root => {
      apEls(root, 'a').forEach(a => {
        if ((a.textContent || '').trim() === refText && !a.dataset.aplink) { a.dataset.aplink = '1'; a.textContent = to; }
      });
    });
    // Replace a parenthetical citation such as "(Key numbers; Readings)" whose text spans links.
    const apDropCite = (id, labels) => apEach(id, root => {
      apEls(root, 'p, li').forEach(el => {
        const links = [...el.querySelectorAll('a')];
        for (let i = 0; i < links.length; i++) {
          const group = links.slice(i, i + labels.length);
          if (group.length < labels.length) break;
          if (!group.every((a, k) => (a.textContent || '').trim() === labels[k])) continue;
          // must be directly preceded by "(" and followed by ")"
          const before = group[0].previousSibling, after = group[group.length - 1].nextSibling;
          if (!before || before.nodeType !== 3 || !/\(\s*$/.test(before.nodeValue)) continue;
          if (!after || after.nodeType !== 3 || !/^\s*\)/.test(after.nodeValue)) continue;
          before.nodeValue = before.nodeValue.replace(/\s*\(\s*$/, '');
          after.nodeValue = after.nodeValue.replace(/^\s*\)\s*/, after.nodeValue.match(/^\s*\)(\s*)/)[1] ? ' ' : '');
          let n = group[0];
          const stop = after;
          while (n && n !== stop) { const nx = n.nextSibling; n.remove(); n = nx; }
          return;
        }
      });
    });
    // Relabel section-reference links (§n) by their target anchor.
    const apHref = (id, targets) => apEach(id, root => {
      apEls(root, 'a').forEach(a => {
        const h = a.getAttribute('href');
        if (targets[h] && /§/.test(a.textContent || '')) a.textContent = targets[h];
      });
    });
    const apList = items => {
      const ul = document.createElement('ul');
      items.forEach(html => { const li = document.createElement('li'); li.innerHTML = html; ul.appendChild(li); });
      return ul;
    };
    // Turn a prose paragraph into bullets, cutting before each given sentence start (wording unchanged apart from listed edits).
    const apPara = (id, startsWith, cuts) => {
      const f = apFind(id);
      if (!f) return;
      const p = f.nodes.find(n => n.nodeType === 1 && n.tagName === 'P' && (n.textContent || '').trim().startsWith(startsWith) && !(n.dataset && n.dataset.apdone));
      if (!p) return;
      const html = p.innerHTML.trim();
      const idx = cuts.map(c => html.indexOf(c));
      if (idx.some(i => i <= 0)) return;
      p.dataset.apdone = '1';
      const bounds = [0, ...idx, html.length];
      const parts = [];
      for (let k = 0; k < bounds.length - 1; k++) parts.push(html.slice(bounds[k], bounds[k + 1]).trim());
      p.replaceChildren(apList(parts));
      p.style.margin = '0';
    };

    if (week[1] === '1') {
      // A3: site-internal "Issuers on this site" and page pointers; the paragraph becomes bullets.
      apText('policy-band-vs-flying-limits', 'Issuers on this site include', 'Sources include');
      apDropCite('policy-band-vs-flying-limits', ['Key numbers', 'Readings']);
      apPara('policy-band-vs-flying-limits', 'In Hong Kong policy language', [' Sources include', ' That ', ' It is ']);

      // A5: the dense opening paragraph becomes three bullets.
      apPara('scope-labels-keep-them-distinct-visual-1', 'Hong Kong law', [' Weight classes run', ' Everyday']);

      // A7: reading-page § numbers become Present slide pointers.
      {
        const f = apFind('what-different-cost-structure-means-in-practice');
        const targets = { '#the-empty-seat-problem-and-unit-cost': 'class slide [[the-empty-seat-problem-and-unit-cost]]', '#the-lae-value-chain-who-creates-value-and-who-gets-paid': 'class slide [[illustrative-unit-economics-not-market-data-visual-1]]', '#operating-restrictions-raise-unit-cost': 'Appendix [[operating-restrictions-raise-unit-cost-visual-1]]' };
        if (f) f.nodes.forEach(n => apEls(n, 'a').forEach(a => {
          const h = a.getAttribute('href');
          if (targets[h] && /^§/.test((a.textContent || '').trim())) a.textContent = targets[h];
        }));
      }

      // A10: §12 is the Greater Bay Area section, Appendix A34.
      apHref('why-the-nesting-matters-for-analysis', { '#working-with-the-greater-bay-area': 'Appendix [[working-with-the-greater-bay-area]]' });

      // A19: §8.1, §9 and §11 become Present slide pointers.
      apHref('connecting-the-three-steps-worked-intuition', { '#door-to-door-friction-destroys-value': 'class slide [[door-to-door-friction-destroys-value-visual-1]]', '#illustrative-unit-economics-not-market-data': 'class slide [[illustrative-unit-economics-not-market-data-visual-1]]', '#regulatory-sandboxes-in-hong-kong': 'class slide [[regulatory-sandboxes-in-hong-kong]]' });

      // A25: reading-page wording "This section asks".
      apEach('roles-visual-1', root => {
        apEls(root, 'p').forEach(p => {
          if ((p.textContent || '').trim() !== 'Concepts and tools are in place. This section asks who makes what along the chain.' || p.dataset.apdone) return;
          p.dataset.apdone = '1';
          p.innerHTML = p.innerHTML.replace('Concepts and tools are in place. This section asks ', '');
          const st = p.querySelector('strong');
          if (st && st.textContent.startsWith('who')) st.textContent = 'Who' + st.textContent.slice(3);
          p.innerHTML = p.innerHTML.replace(/\.\s*$/, '') + ':';
        });
      });

      // A27: M&L = maintenance and labour (class slide 14 table: "Maintenance and labour HK$50").
      apSvg('illustrative-unit-economics-not-market-data-visual-2', {
        'After energy 20 + M&L 50': t => { t.textContent = 'After energy 20 + maintenance & labour 50'; }
      });

      // A31: site-internal wording.
      apEach('keep-two-hong-kong-programmes-separate-visual-1', root => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (node.nodeValue.includes('On this site you must ')) { node.nodeValue = node.nodeValue.replace('On this site you must ', 'You must '); break; }
        }
      });
    }

    if (week[1] === '2') {
      // A1: Week 1 §2 is Week 1 class slide 5.
      apHref('why-market-structure-matters-in-lae', { './week-01.html#how-lae-differs-from-traditional-aviation': 'Week 1’s comparison with traditional aviation' });

      // A2: §§7–10 are class slides 10–12 and 15–18.
      apText('link-back-to-week-1', '§§7–10 (entry barriers, scarce pads, co-opetition)', 'Class slides [[entry-barriers-a-nasa-style-checklist]]–[[limit-pricing]] and [[bertrand-intuition]]–[[worked-illustration-shared-rooftop-visual-1]] (entry barriers, scarce pads, co-opetition)');

      // A3: OD = origin–destination (Week 4 tool map).
      apSvg('what-economists-mean-by-market-structure-visual-2', {
        'Same OD /': t => { t.textContent = 'Same origin–destination'; },
        'same mission?': t => { t.textContent = '(OD) / same mission?'; }
      });

      // A17: site-internal column header.
      apEach('absolute-programme-facts-do-not-invent-shares-visual-1', root => {
        apEls(root, 'th').forEach(th => {
          if ((th.textContent || '').trim() === 'Issuer-backed reading on this site') th.textContent = 'Issuer-backed reading';
        });
      });

      // A19 (quick call approved 22 Dec): contents-style list gets a lead-in.
      {
        const f = apFind('price-competition-when-capacity-is-scarce');
        if (f && !f.nodes.some(n => n.dataset && n.dataset.aplead)) {
          const at = f.nodes.findIndex(n => n.nodeType === 1 && (n.matches('ul') || n.querySelector('ul')));
          if (at >= 0) {
            const lead = document.createElement('p');
            lead.dataset.aplead = '1';
            lead.textContent = 'In this part of the appendix:';
            const target = f.nodes[at];
            if (target.matches('ul')) f.nodes.splice(at, 0, lead);
            else target.querySelector('ul').before(lead);
          }
        }
      }

      // A22: §5 is class slide 9 (ATC HK$1,717); §10 is class slide 17 (co-opetition).
      apHref('connecting-idea-bertrand-atc-and-hhi', { '#worked-illustration-rooftop-rent': 'class slide [[worked-illustration-rooftop-rent-visual-1]]', '#co-opetition-compete-on-service-share-the-roof': 'class slide [[co-opetition-compete-on-service-share-the-roof]]' });
    }

    if (week[1] === '3') {
      // A12: LF = load factor (diagram box already says "Load factor"); Rev = revenue.
      apSvg('revenue-management-not-fill-every-seat-visual-1', {
        'Seats × LF × fare — fill ≠ contribution': t => { t.textContent = 'Seats × load factor (LF) × fare — fill ≠ contribution'; },
        'High LF + wrecked fares → fail': t => { t.textContent = 'High LF (load factor) + wrecked fares → fail'; }
      });

      // A16: LF = load factor; VC = variable cost; CM = contribution margin.
      apSvg('worked-illustration-load-factor-and-breakeven-flights-visual-2', {
        'LF → breakeven · 40% ≈29 / 90% ≈12 flights': t => { t.textContent = 'Load factor (LF) → breakeven · 40% ≈29 / 90% ≈12 flights'; },
        '4 seats · fare HK$500 · F=HK$20k/day · VC HK$100/flight': t => { t.textContent = '4 seats · fare HK$500 · F=HK$20k/day · VC (variable cost) HK$100/flight'; },
        'Higher LF cuts required flights if fare & costs hold — fractional pax are averages': t => { t.textContent = 'Higher load factor (LF) cuts required flights if fare & costs hold — fractional pax are averages'; }
      });

      // A2 (quick call approved 22 Dec): contents-style list gets a lead-in.
      {
        const f = apFind('capex-opex-and-a-daily-economic-cost-sketch');
        if (f && !f.nodes.some(n => n.dataset && n.dataset.aplead)) {
          const at = f.nodes.findIndex(n => n.nodeType === 1 && (n.matches('ul') || n.querySelector('ul')));
          if (at >= 0) {
            const lead = document.createElement('p');
            lead.dataset.aplead = '1';
            lead.textContent = 'In this part of the appendix:';
            const target = f.nodes[at];
            if (target.matches('ul')) f.nodes.splice(at, 0, lead);
            else target.querySelector('ul').before(lead);
          }
        }
      }

      // A18 (quick call approved 22 Dec): "the base-case table above" is not in the Present deck;
      // class slide 24 starts from the Week 3 load-factor case on class slide 18.
      apText('sensitivity-habit-classroom-method-activity-1', 'using the base-case table above', 'using the Week 3 load-factor case (class slide [[worked-illustration-load-factor-and-breakeven-flights-visual-1]] with four seats, average fare HK$500, fixed cost HK$20,000/day, variable cost HK$100/flight)');

      // A24: abbreviations in the tool map.
      apSvg('one-page-tool-map-from-investment-to-cash-visual-2', {
        'At real util.': t => { t.textContent = 'At real utilization'; },
        'Rev − VC / unit': t => { t.textContent = 'Revenue − VC / unit'; }
      });
    }

    if (week[1] === '4') {
      // A7: the table omits the base demand; class slide 21 states it.
      {
        const f = apFind('transparent-acceptance-adjustment-visual-1');
        if (f) {
          const table = f.nodes.map(n => n.nodeType === 1 ? (n.matches('table') ? n : n.querySelector('table')) : null).find(Boolean);
          const hasBase = f.nodes.some(n => /4,200/.test(n.textContent || ''));
          if (table && !hasBase) {
            const p = document.createElement('p');
            p.textContent = 'The example starts with 4,200 potential trips per day before adjustment (class slide [[transparent-acceptance-adjustment]]).';
            const top = f.nodes.includes(table) ? table : f.nodes.find(n => n.nodeType === 1 && n.contains(table));
            if (top === table) {
              f.nodes.splice(f.nodes.indexOf(table), 0, p);
            } else if (top) {
              table.before(p);
            }
          }
        }
      }
    }
  }

  // Apply the teaching order only after the lesson examples have been prepared.
  const route = window.laeClassRoutes?.[week?.[1]];
  if (route) {
    const available = frames.filter(f => !f.appendixDivider && !f.breakDivider);
    const byId = new Map(available.map(f => [f.id, f]));
    const order = route.flatMap(slot => slot.slides);
    const chosen = new Set(order);
    if (order.every(id => byId.has(id)) && chosen.size === order.length &&
        chosen.size < available.length && byId.size === available.length) {
      const core = [];
      route.forEach(({topic, timing, slides}, i) => {
        const start = byId.get(slides[0]);
        if (i > 0) {
          const pause = breakFrame(`slot-${i + 1}`, week[1], i + 1, topic, start.source);
          const time = document.createElement('p');
          time.className = 'lae-slot-timing';
          time.textContent = timing;
          pause.nodes[0].append(time);
          core.push(pause);
        }
        const note = document.createElement('p');
        note.className = 'lae-teaching-time';
        note.textContent = `Slot ${i + 1} · ${topic} ${timing}`;
        start.notes = [note, ...start.notes];
        slides.forEach(id => core.push(byId.get(id)));
      });
      const extra = available.filter(f => !chosen.has(f.id));
      available.forEach(f => { f.appendix = !chosen.has(f.id); });
      const divider = document.createElement('div');
      divider.className = 'lae-cover';
      divider.innerHTML = `<p class="lae-cover-label">LAE Course · Week ${week[1]}</p>
        <h2 class="lae-cover-heading">Appendix</h2><p class="lae-cover-subtitle">${extra.length} optional slides for questions and review.</p>`;
      coreCount = core.length;
      frames.splice(0, frames.length, ...core, {
        id: 'appendix', title: 'Appendix · optional material', cover: true,
        source: sections[0], nodes: [divider], notes: [], appendixDivider: true
      }, ...extra);
    } else {
      console.warn('Lesson order changed. Keeping all slides.', order.filter(id => !byId.has(id)));
    }
  }

  let classSlideCount = 0;
  frames.slice(0, coreCount).forEach(frame => {
    if (!frame.breakDivider) frame.classNumber = ++classSlideCount;
  });

  const slideTitle = frame => !frame.cover && cues[frame.id]?.title || frame.title;
  const launch = document.createElement('button');
  launch.type = 'button';
  launch.className = 'lae-present-launch';
  launch.textContent = isOrient ? 'Present Orient' : 'Present lesson';
  const pdf = [...page.querySelectorAll('a[href$=".pdf"]')].find(a => a.getAttribute('href').startsWith('slides/'));
  const actions = page.querySelector('.lesson-actions > p') || page.querySelector('.lesson-actions');
  if (actions) actions.prepend(launch);
  else (page.querySelector('.lae-present-here') || pdf?.closest('p') || page.querySelector('h1') || page).insertAdjacentElement('afterend', launch);

  const dialog = document.createElement('dialog');
  dialog.className = 'lae-presentation';
  dialog.setAttribute('aria-label', 'Lesson presentation');
  // Quarto assigns every aside to its page margin. Keep Notes inside this dialog’s own grid.
  dialog.innerHTML = `
    <div class="lae-present-toolbar">
      <div class="lae-navigation">
        <button type="button" data-teach aria-pressed="false" aria-keyshortcuts="T"
          title="Step through diagrams and pause for predictions and answers with the arrow keys or a clicker (T)">Teach</button>
        <button type="button" data-prev aria-label="Previous slide" title="Previous slide (Left arrow)">←</button>
        <select id="lae-slide-choice" aria-label="Choose slide"></select>
        <button type="button" data-next aria-label="Next slide" title="Next slide (Right arrow)"><span class="lae-next-label"></span>→</button>
      </div>
      <span class="lae-slide-counter" aria-live="polite"></span>
      <div class="lae-present-controls">
        <button type="button" data-zoom aria-label="Enlarge original diagram" hidden>Diagram</button>
        <button type="button" data-notes aria-pressed="false">Notes</button>
        <button type="button" data-read aria-label="Read this section">Read</button>
        <button type="button" data-print aria-label="Print slides">Print</button>
        <button type="button" data-fullscreen aria-pressed="false">Full screen</button>
        <button type="button" data-close>Exit</button>
      </div>
      <span class="lae-screen-message" role="status" hidden></span>
    </div>
    <div class="lae-present-layout">
      <section class="lae-slide" tabindex="-1" aria-labelledby="lae-current-heading">
        <h2 id="lae-current-heading" class="lae-slide-title"></h2>
        <div class="lae-slide-space"><div class="lae-slide-body"></div></div>
        <div class="lae-slide-actions" hidden>
          <button type="button" data-check aria-pressed="false" hidden>Show answer</button>
          <div class="lae-part" hidden>
            <button type="button" data-before aria-label="Previous part">←</button>
            <span aria-live="polite"></span>
            <button type="button" data-after aria-label="Next part">→</button>
          </div>
        </div>
      </section>
      <div class="lae-present-notes" role="complementary" aria-label="Teaching notes" hidden><h3>Notes</h3><div class="lae-notes-body"></div></div>
    </div>
    <div class="lae-original" hidden></div>`;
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
      // A shortened example may leave an empty inline math wrapper.
      if (!tex) { math.remove(); continue; }
      window.katex.render(tex, math, {
        displayMode: math.classList.contains('display'), throwOnError: false,
        macros: [], fleqn: false
      });
    }
  };
  const chooser = get('#lae-slide-choice');
  frames.forEach((frame, index) => {
    const option = document.createElement('option');
    option.value = String(index);
    option.dataset.slide = frame.id;
    option.textContent = !coreCount ? `${index + 1}. ${slideTitle(frame)}` :
      frame.appendixDivider ? 'Appendix · optional material' :
      frame.appendix ? `A${index - coreCount}. ${slideTitle(frame)}` :
      frame.breakDivider ? frame.title : `${frame.classNumber}. ${slideTitle(frame)}`;
    chooser.append(option);
  });
  const teaching = get('[data-teach]');
  const guided = () => dialog.classList.contains('is-teaching');
  function setMode(active) {
    dialog.classList.toggle('is-teaching',!!active);
    teaching.setAttribute('aria-pressed',String(!!active));
    teaching.title = active ? 'Use normal slide navigation (T)' :
      'Use the clicker to step through diagrams and pause for predictions and answers (T)';
  }
  let current = 0;
  let notesOpen = false;
  let ownsFullscreen = false;
  const urlFor = index => {
    const url = new URL(location.href);
    url.searchParams.delete('diagram');
    url.searchParams.delete('tech');
    if (index === null) { url.searchParams.delete('present'); url.searchParams.delete('slide'); }
    else { url.searchParams.set('present', '1'); url.searchParams.set('slide', frames[index].id); }
    if (index !== null && guided()) url.searchParams.set('teach','1');
    else url.searchParams.delete('teach');
    if (index !== null) url.hash = '';
    return url;
  };
  const indexById = new Map(frames.map((frame, i) => [frame.id, i]));
  const displayNumber = i => frames[i].appendix ? `A${i - coreCount}` : frames[i].classNumber || i + 1;
  // Diagram labels and short cross-references use the same identifiers as the route.
  for (const frame of frames) {
    for (const node of frame.nodes) {
      if (!node.textContent.includes('[[')) continue;
      const pointers = node.matches?.('a') ? [node] : node.querySelectorAll?.('a') || [];
      for (const a of pointers) {
        const pointer = a.textContent.match(/\[\[([a-z0-9.-]+)\]\]/);
        if (pointer && indexById.has(pointer[1])) {
          a.dataset.slideRef = pointer[1];
          a.dataset.numbered = '1';
        }
      }
      const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const t = walk.currentNode;
        t.data = t.data.replace(/\[\[([a-z0-9.-]+)\]\]/g, (token, id) =>
          indexById.has(id) ? displayNumber(indexById.get(id)) : token);
      }
    }
  }
  const numberLinks = root => {
    // Give a reading reference a useful destination even with Ctrl-click.
    for (const link of root.querySelectorAll('a[href^="#"]:not([data-slide-ref])')) {
      const id = link.getAttribute('href').slice(1);
      if (!id || !document.getElementById(id) || id.startsWith('lae-present-')) continue;
      const url = urlFor(null);
      url.hash = id;
      link.href = url;
      if (id === 'readings' && sources && root !== printDeck) {
        link.dataset.readings = '';
        link.setAttribute('aria-haspopup','dialog');
      } else if (root !== printDeck) {
        link.target = '_blank';
        link.rel = 'noopener';
      }
    }
    for (const link of root.querySelectorAll('a[data-slide-ref]')) {
      const i = indexById.get(link.dataset.slideRef);
      if (i === undefined) continue;
      link.href = urlFor(i);
      link.dataset.slideNumber = displayNumber(i);
      if (!link.dataset.numbered) link.append(` (slide ${displayNumber(i)})`);
    }
  };
  // Quarto's disclosure targets use classes that also match the reading
  // behind this copy. Give each copy independent, keyboard-ready controls.
  const localDisclosures = root => {
    for (const toggle of root.querySelectorAll('.callout-header[data-bs-toggle="collapse"]')) {
      const callout = toggle.closest('.callout');
      const content = callout?.querySelector('.callout-body');
      if (!content) continue;
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      details.className = 'lae-reference-note';
      details.open = toggle.getAttribute('aria-expanded') === 'true';
      summary.textContent = callout.title || toggle.textContent.trim();
      details.append(summary,...content.childNodes);
      callout.replaceWith(details);
    }
  };
  // A bare #readings link would scroll the page behind the open slide.
  // Show that week's actual sources and keep the current question in place.
  const sources = page.querySelector('#readings');
  function openReadings(origin) {
    if (!sources) return;
    const popup = document.createElement('dialog');
    popup.className = 'lae-reading-list';
    popup.setAttribute('aria-labelledby','lae-sources-title');
    const head = document.createElement('div');
    head.className = 'lae-sources-head';
    const name = document.createElement('h2');
    name.id = 'lae-sources-title';
    name.textContent = (week ? 'Week '+parseInt(week[1],10)+' ' : '')+'Readings';
    const back = document.createElement('button');
    back.type = 'button';
    back.textContent = 'Back to slide';
    back.addEventListener('click', () => popup.close());
    head.append(name,back);
    const copy = clean(sources);
    copy.querySelector(':scope > h2')?.remove();
    // The opening list is course navigation. Lead with the cited documents.
    const pages = copy.querySelector(':scope > ul');
    if (pages && copy.querySelector(':scope > section')) {
      const extra = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = 'Course links';
      extra.className = 'lae-reference-note';
      extra.append(summary,pages);
      copy.append(extra);
    }
    localDisclosures(copy);
    for (const a of copy.querySelectorAll('a[href]')) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    popup.append(head,copy);
    popup.addEventListener('close', () => {
      popup.remove();
      if (dialog.open && origin.isConnected) origin.focus({preventScroll:true});
    }, {once:true});
    document.body.append(popup);
    popup.showModal();
    back.focus({preventScroll:true});
  }
  dialog.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[data-readings]');
    if (!link || !sources) return;
    event.preventDefault();
    openReadings(link);
  });

  // Source paragraphs keep their reading links. Only the projected and printed
  // copies get the slide numbers for this order.
  let returnIndex = null;
  const backToTask = document.createElement('button');
  backToTask.type = 'button';
  backToTask.hidden = true;
  backToTask.textContent = 'Back to exercise';
  get('[data-next]').after(backToTask);
  const leaveReference = () => {
    returnIndex = null;
    backToTask.hidden = true;
  };
  backToTask.addEventListener('click', () => {
    if (returnIndex !== null) show(returnIndex);
  });
  dialog.addEventListener('click', event => {
    const link = event.target.closest('a[data-slide-ref]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const i = indexById.get(link.dataset.slideRef);
    if (i === undefined) return;
    event.preventDefault();
    const origin = returnIndex ?? current;
    show(i);
    if (i !== origin) {
      returnIndex = origin;
      backToTask.textContent = frames[origin].source.classList.contains('lesson-exercise')
        ? 'Back to exercise' : 'Back to previous slide';
      backToTask.hidden = false;
      fit();
    }
  });

  // Keep table semantics, using the column names as inline labels on small screens.
  function prepareTables(root) {
    for (const table of root.querySelectorAll('table')) {
      const heads = table.tHead?.rows;
      if (heads?.length !== 1 || table.querySelector('[colspan], [rowspan]')) continue;
      const labels = [...heads[0].cells].map(th => {
        const name = th.cloneNode(true);
        for (const m of name.querySelectorAll('.katex-mathml')) m.remove();
        return name.textContent.trim();
      });
      if (labels.length < 2 || !labels.some(Boolean)) continue;
      table.classList.add('lae-labelled');
      for (const group of table.tBodies) {
        for (const row of group.rows) {
          [...row.cells].forEach((cell, i) => {
            if (!labels[i]) return;
            const label = document.createElement('span');
            label.className = 'lae-cell-heading';
            label.setAttribute('aria-hidden', 'true');
            label.textContent = labels[i];
            cell.prepend(label);
          });
        }
      }
    }
  }

  const projection = window.laeProjector?.attach(dialog, prepareTables, typesetMath);
  teaching.hidden = !projection;
  function syncNavigation() {
    const next = get('[data-next]'), prev = get('[data-prev]');
    const forward = projection?.action(1)?.label;
    const back = projection?.action(-1)?.label;
    next.disabled = !forward && current===frames.length-1;
    prev.disabled = !back && !current;
    get('.lae-next-label').textContent = forward || (guided() ? 'Slide' : '');
    const moves = {Step:'Next step',Answer:'Show answer',Reveal:'Show result',Part:'Next part'};
    const backMoves = {Step:'Previous step',Question:'Return to question',Result:'End comparison',Part:'Previous part'};
    const nextName=moves[forward] || 'Next slide', prevName=backMoves[back] || 'Previous slide';
    next.setAttribute('aria-label',nextName);
    prev.setAttribute('aria-label',prevName);
    next.title=nextName+' (Right arrow)';
    prev.title=prevName+' (Left arrow)';
  }
  dialog.addEventListener('lae:steps',syncNavigation);
  const fit = () => {
    if (!dialog.open) return;
    const notes = get('.lae-notes-body');
    if (!get('.lae-present-notes').hidden) window.laeFitEquations?.(notes);
    if (projection) projection.fit();
    else window.laeFitEquations?.(get('.lae-slide-body'));
    syncNavigation();
  };
  const show = (index, reverse = false, keepReference = false) => {
    clearTimeout(pendingScreen);
    if (!keepReference) leaveReference();
    current = Math.max(0, Math.min(frames.length - 1, index));
    const frame = frames[current];
    get('.lae-slide').classList.toggle('is-cover', !!frame.cover);
    get('.lae-slide-title').textContent = frame.cover ? '' : slideTitle(frame);
    get('.lae-slide-body').replaceChildren(...frame.nodes.map(clean));
    dialog.classList.toggle('is-break', !!frame.breakDivider);
    get('.lae-notes-body').replaceChildren(...frame.notes.map(clean));
    numberLinks(get('.lae-slide-body'));
    localDisclosures(get('.lae-notes-body'));
    numberLinks(get('.lae-notes-body'));
    window.laeVisuals?.prepare(dialog,frame.id);
    window.laeFlight?.prepare(dialog,frame.id);
    projection?.draw(frame, cues[frame.id]);
    typesetMath(get('.lae-slide-body'));
    typesetMath(get('.lae-notes-body'));
    prepareTables(get('.lae-slide-body'));
    prepareTables(get('.lae-notes-body'));
    get('[data-zoom]').hidden = !get('.lae-slide-body .wdiag svg, .lae-original .wdiag svg');
    get('[data-notes]').disabled = !frame.notes.length;
    get('[data-read]').disabled = !!(frame.breakDivider || frame.appendixDivider);
    get('.lae-screen-message').hidden = true;
    dialog.classList.toggle('show-notes', notesOpen && !!frame.notes.length);
    get('.lae-present-notes').hidden = !notesOpen || !frame.notes.length;
    get('[data-notes]').setAttribute('aria-pressed', String(notesOpen && !!frame.notes.length));
    get('.lae-slide-counter').textContent = !coreCount ? `${current + 1} / ${frames.length}` :
      current < coreCount ? (frame.breakDivider ? frame.title :
        `Class ${frame.classNumber} / ${classSlideCount}`) :
      current === coreCount ? 'Appendix · optional material' :
      `Appendix ${current - coreCount} / ${frames.length - coreCount - 1}`;
    chooser.value = String(current);
    fit();
    if (reverse && guided()) {
      projection?.lastStep();
      syncNavigation();
    }
    get('.lae-slide').scrollTop = 0;
    get('.lae-slide').scrollLeft = 0;
    get('.lae-present-notes').scrollTop = 0;
    history.replaceState(null, '', urlFor(current));
    get('.lae-slide').focus({preventScroll: true});
  };
  const move = delta => {
    if (projection?.advance(delta)) return;
    const index=current+delta;
    if (index>=0 && index<frames.length) show(index,delta<0);
  };
  teaching.addEventListener('click',()=>{
    setMode(!guided());
    show(current,false,true);
  });
  window.addEventListener('load', () => document.fonts.ready.then(() => { if (dialog.open) fit(); }), {once: true});
  window.addEventListener('resize', () => {
    if (dialog.open) fit();
  });
  document.fonts?.addEventListener('loadingdone', () => { if (dialog.open) fit(); });
  const open = index => { if (!dialog.open) dialog.showModal(); show(index); };
  // A worked example can open its own slide without reloading the notes.
  // Keep the live controls, selected answers and reading position intact.
  let readingOrigin = null;
  page.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest('a.example-slide');
    if (!anchor || anchor.origin !== location.origin || anchor.pathname !== location.pathname) return;
    const params = new URL(anchor.href).searchParams;
    const index = indexById.get(params.get('slide'));
    if (index == null || dialog.open) return;
    event.preventDefault();
    readingOrigin = {anchor, hash: location.hash, y: window.scrollY,
      top: anchor.getBoundingClientRect().top, width: document.documentElement.clientWidth};
    setMode(!!projection && params.get('teach') === '1');
    open(index);
    window.laeVisuals?.launch(params.get('diagram'));
    window.laeFlight?.launch(params.get('tech'));
  });
  const screen = get('[data-fullscreen]');
  const screenMessage = get('.lae-screen-message');
  let pendingScreen = 0;
  const screenUnavailable = () => {
    if (!dialog.open || document.fullscreenElement) return;
    screenMessage.textContent = 'Full screen is unavailable here. Continue in this window or use the browser’s full-screen command.';
    screenMessage.hidden = false;
    get('.lae-slide').focus({preventScroll: true});
    fit();
  };
  const onScreenChange = () => {
    clearTimeout(pendingScreen);
    screenMessage.hidden = true;
    if (!document.fullscreenElement) ownsFullscreen = false;
    screen.setAttribute('aria-pressed', String(!!document.fullscreenElement));
    screen.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    if (dialog.open) {
      get('.lae-slide').focus({preventScroll: true});
      fit();
    }
  };
  document.addEventListener('fullscreenchange', onScreenChange);
  const close = (read = false) => {
    clearTimeout(pendingScreen);
    const source = frames[current].source;
    const url = urlFor(null);
    if (ownsFullscreen && document.fullscreenElement === document.documentElement) {
      document.exitFullscreen().catch(() => {});
    }
    ownsFullscreen = false;
    dialog.close();
    setMode(false);
    projection?.reset();
    if (read && source.id) url.hash = source.id;
    else if (readingOrigin) url.hash = readingOrigin.hash;
    history.replaceState(null, '', url);
    if (read) {
      if (!source.hasAttribute('tabindex')) source.tabIndex = -1;
      source.focus({preventScroll: true});
      source.scrollIntoView({block: 'start'});
    } else if (readingOrigin) {
      // Opening the dialog can temporarily remove the page scrollbar, which
      // changes line breaks in the notes. Return to the same line on close.
      const {anchor, y, top, width} = readingOrigin;
      anchor.focus({preventScroll: true});
      const destination = width === document.documentElement.clientWidth ? y :
        window.scrollY + anchor.getBoundingClientRect().top - Math.min(top, window.innerHeight * .7);
      window.scrollTo({top: destination, behavior: 'instant'});
    } else launch.focus({preventScroll: true});
    readingOrigin = null;
  };
  get('.lae-slide-body').addEventListener('click', event => {
    if (event.target.closest('.wdiag') && !event.target.closest('a,button')) get('[data-zoom]').click();
  });
  get('[data-zoom]').addEventListener('click', () => {
    get('.lae-slide-body .wdiag, .lae-original .wdiag')?.dispatchEvent(new CustomEvent('lae:enlarge', {bubbles: true}));
  });
  launch.addEventListener('click', () => open(0));
  get('[data-close]').addEventListener('click', () => close());
  get('[data-read]').addEventListener('click', () => close(true));
  get('[data-prev]').addEventListener('click', () => move(-1));
  get('[data-next]').addEventListener('click', () => move(1));
  chooser.addEventListener('change', () => show(Number(chooser.value)));
  get('[data-notes]').addEventListener('click', () => {
    notesOpen = !notesOpen;
    get('.lae-present-notes').hidden = !notesOpen;
    get('[data-notes]').setAttribute('aria-pressed', String(notesOpen));
    dialog.classList.toggle('show-notes', notesOpen);
    fit();
  });
  screen.addEventListener('click', async () => {
    screenMessage.hidden = true;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        // Dialogs cannot request full screen. Keep the modal on top of the document.
        // Some embedded browsers leave the promise pending without sending an error.
        clearTimeout(pendingScreen);
        pendingScreen = setTimeout(screenUnavailable, 2000);
        await document.documentElement.requestFullscreen();
        ownsFullscreen = true;
        if (!dialog.open) await document.exitFullscreen();
      }
      onScreenChange();
    } catch {
      clearTimeout(pendingScreen);
      screenUnavailable();
    }
  });
  get('[data-print]').addEventListener('click', () => {
    printDeck.replaceChildren(...frames.map((frame, index) => {
      const page = document.createElement('section');
      page.className = 'lae-print-slide';
      if (frame.cover) { page.classList.add('lae-print-cover'); page.append(...frame.nodes.map(clean)); }
      else {
        const heading = document.createElement('h2');
        heading.textContent = frame.appendix ? `A${index - coreCount}. ${slideTitle(frame)}` : frame.title;
        page.append(heading, ...frame.nodes.map(clean));
      }
      return page;
    }));
    numberLinks(printDeck);
    typesetMath(printDeck);
    document.body.classList.add('lae-printing');
    window.print();
  });
  window.addEventListener('afterprint', () => { document.body.classList.remove('lae-printing'); printDeck.replaceChildren(); });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
    const key=event.key;
    if (event.target.closest('textarea,summary,[contenteditable=true]')) return;
    // Native arrows and Home/End still adjust a slider. A clicker can
    // advance without requiring an extra click to move focus off it.
    if (event.target.closest('input,select') &&
        !(event.target.matches('input[type=range]') && (key.toLowerCase()==='t' ||
          (guided() && ['PageDown','PageUp',' '].includes(key))))) return;
    if (key.toLowerCase()==='t' && !teaching.hidden) {
      event.preventDefault();
      if (!event.repeat) teaching.click();
      return;
    }
    const next=['ArrowRight','PageDown'].includes(key) || (key===' ' && !event.target.closest('button,a'));
    if (next || ['ArrowLeft','PageUp'].includes(key)) {
      event.preventDefault();
      if (!guided() || !event.repeat) move(next?1:-1);
      return;
    }
    if (event.key === 'Home') { event.preventDefault(); show(0); }
    if (event.key === 'End') { event.preventDefault(); show(frames.length - 1); }
  });
  const params = new URLSearchParams(location.search);
  if (params.get('present') === '1') {
    setMode(!!projection && params.get('teach')==='1');
    const rawId = params.get('slide');
    const requested = frames.some(frame => frame.id === rawId) ? rawId : rawId?.replace(/-part-[2-9]\d*$/, '');
    const index = frames.findIndex(frame => frame.id === requested);
    const initial = index < 0 ? 0 : index;
    if (document.readyState === 'complete') open(initial);
    else document.addEventListener('DOMContentLoaded', () => open(initial), {once: true});
  }
})();
