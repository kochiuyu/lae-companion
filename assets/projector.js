/* The reading page owns the text, evidence and projection cues. The screen
   copy can change without altering section anchors, prints or full notes. */
(() => {
  'use strict';
  if (!document.body.matches('.page-week, .page-orient')) return;
  const el = (tag, cls = '', content) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content != null) node.textContent = content;
    if (tag === 'button') node.type = 'button';
    return node;
  };
  function read() {
    try { return JSON.parse(document.querySelector('script.lae-projection')?.textContent || '{}'); }
    catch (error) { console.warn('Using the full lesson for projection.', error); return {}; }
  }

  // A schematic harbour, independent of the route examples and site maps.
  function waterfront() {
    const strip = el('div','lae-waterfront');
    strip.setAttribute('aria-hidden','true');
    strip.innerHTML = '<svg viewBox="0 0 1440 224" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">'
      + '<path fill="#503669" d="M-3800 140V94H-650L-345 51 -225 97 -92 28 0 45V178H-3800ZM1440 15 1647 116 1805 54 1932 114 2038 62 2470 90H5400V178H1440Z"/>'
      + '<path fill="#745080" d="M-3800 153H-670L-345 116 -213 128 -82 74 0 93V186H-3800ZM1440 80 1502 96 1556 124 1667 105 1736 127 1884 100 2147 121 2432 141H5400V189H1440Z"/>'
      + '<path fill="#3b2a55" d="M-3800 181V163H-327V139H-196V165H-162V147H-98V82H-81V162H-54V104H-24V147H0V181ZM1440 181V144H1467V110H1499V153H1520V134H1540V144H1585V164H1775V148H1885V159H5400V181Z"/><path fill="#231835" d="M-3800 181H5400V224H-3800Z"/><path stroke="#ab80a5" stroke-width="2" d="M-3800 182H5400M1455 195H1515M1523 202H1625M-276 207H-161M-146 196H-15"/>'
      + '<path fill="#503669" d="M0 45 42 55 99 80 174 88 230 66 306 105 401 102 475 138 542 129 634 164 736 129 810 135 940 98 980 110 1119 53 1199 89 1239 87 1294 46 1354 51 1440 15V190H0Z"/>'
      + '<path fill="#745080" d="M0 93 140 115 240 97 334 141 415 123 491 151 624 172 740 162 895 112 960 139 1020 119 1106 128 1180 99 1231 125 1404 74 1440 80V188H0Z"/>'
      + '<path fill="#261b3b" d="M0 117H44V91H77V144H99V110H133V180H156V132H176V81H210V167H233V115H260V138H275V78H310V145H350V100L370 88 382 98V172H395V137H435V148H473V177H525V190H0Z"/>'
      + '<path fill="#9570a1" d="M79 184V67L110 53V184M215 181V36L253 75V181M310 181V61L319 43 334 39 349 43 358 61V181"/>'
      + '<g fill="none" stroke="#dec0d0" stroke-width="2"><path d="M83 68V177M92 64V176M101 60V165M215 28V181L253 145 215 110 253 75H215L253 110 215 146 253 181V75M222 19V42M232 21V52M311 62H357M314 54H353M321 46V171M333 43V171M346 46V171M162 112H172M271 160H298M54 102V125M65 102V137"/></g>'
      + '<path fill="#3b2a55" d="M0 151H31V134H60V173H128V147H148V107H175V174H199V161H267V141H295V180H370V146H412V169H494V181H550V193H0ZM861 189V174H956V153H1003V185H1144V171H1195V151H1210V105H1254V155H1288V116H1317V162H1346V92H1370V122H1384V137H1413V109H1440V191Z"/>'
      + '<g stroke="#e5bd81" stroke-width="3" fill="none"><path d="M154 119H168M154 130H168M154 141H168M372 155H399M268 153H285M268 164H285M957 162H985M1218 116H1246M1218 128H1246M1218 140H1246M1353 107H1365M1353 119H1365M1353 131H1365M1353 143H1365M1353 155H1365"/></g>'
      + '<g stroke="#c79fb1" fill="none" stroke-width="2.5"><circle cx="469" cy="145" r="33"/><path d="M469 111V178M435 145H503M445 121L493 169M445 169L493 121M454 180L469 145 484 180"/><circle cx="469" cy="145" r="3"/></g>'
      + '<g stroke="#b4ded5" fill="none"><path stroke-width="3" d="M773 160Q865 154 915 78 1025 219 1135 78 1191 152 1273 157"/><path stroke-width="2" d="M815 151V166M840 143V166M865 131V166M890 110V166M940 107V166M965 127V166M990 141V166M1015 148V166M1040 147V166M1065 139V166M1090 124V166M1115 101V166M1160 105V166M1185 129V166M1210 144V166M1235 151V166"/><path stroke-width="7" d="M775 166H1274M915 71V184M1135 71V184"/></g>'
      + '<path fill="#231835" d="M0 181H1440V224H0Z"/><path fill="none" stroke="#ab80a5" stroke-width="2" d="M0 182H1440M32 194H191M235 189H352M232 195H261M195 205H282M316 197H401M334 211H460M955 189H1107M1019 196H1152M924 208H1032M1200 190H1394M1324 201H1399M885 189H896M820 206H867M32 211H92"/>'
      + '<path fill="#c0dfd5" d="M600 177H630L640 161H684L692 177H724L702 191H618Z"/><path fill="none" stroke="#301e45" stroke-width="4" stroke-dasharray="8 4" d="M639 170H685M622 181H706"/><path stroke="#d8ab79" stroke-width="3" d="M547 191H597M505 197H669M618 204H714"/>'
      + '<g stroke="#f0c879" stroke-width="3.5" fill="none"><path class="lae-trace" pathLength="1" d="M371 83Q500 4 711 36"/><path stroke-dasharray="7 9" d="M808 44Q1021 69 1229 96"/><circle cx="365" cy="87" r="6"/><circle cx="1236" cy="97" r="6"/></g>'
      + '<g class="lae-aircraft" fill="#ffe5a8" transform="translate(756,38) rotate(4)"><path d="M-24 -2 -11 -8H12Q18 -8 28 2L20 7H-12L-34 0 -39 -11H-32ZM-13 7 -21 15H-4L3 7Z"/><path fill="#35204d" d="M5 -5H12Q16 -5 21 1H5ZM-5 -5H1V1H-5Z"/><path stroke="#ffe5a8" stroke-width="3" d="M-15 0 -22 -14M15 0 22 -14M-36 -15H-8M8 -15H36"/></g></svg>';
    return strip;
  }

  // Pictograms describe the roles and physical operations in a sequence.
  // Keep a numbered route for a numerical or abstract sequence.
  const pictograms = [
    ['Clinic|Emergency|Response','M3 21H21M5 20V4H19V20M9 9H15M12 6V12M10 21V16H14V21'],
    ['Operator|Air|Departure|Aircraft|Overflight','M5 9L9 14H15L19 9M2 6H9M15 6H22M5 6V9M19 6V9M9 14V11H15V14M9 17L6 20M15 17L18 20M8 11H16'],
    ['Handover|Inputs|Suppliers|Cargo|Assets|Goods|Collection','M3 7 12 3 21 7V17L12 21 3 17ZM3 7 12 11 21 7M12 11V21M8 5 16 9V13'],
    ['Test|Laboratory|Trial','M8 3H16M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3M7 15Q9 13 12 15T17 15'],
    ['Customer|Passenger|Entrant|Buyer|Owner|Need|Users','M16 7A4 4 0 1 1 8 7 4 4 0 1 1 16 7M4 21V19C4 12 20 12 20 19V21'],
    ['People|Staff|Community|Passengers|Residents|Society|Households|Demand|Customers|Market|Queue','M12 8A3 3 0 1 1 6 8 3 3 0 1 1 12 8M2 20V18C2 12 16 12 16 18V20M16 5C20 5 20 11 16 11M18 14Q22 15 22 20'],
    ['Arrival|Site owner|Pad|Site|Sites|Facility|Roof|Infrastructure|Ground|Access','M3 18H21M5 21H19M6 18V14H18V18M8 3V11M16 3V11M8 7H16'],
    ['Delivery|Outcome|Decide|Decisions|Decision|Permission|Approval|Verify|Check|Result|Respond|Priority','M4 12 10 18 20 6'],
    ['Investment|Invest|Growth|Expand|Create|Contribution|Value|Net effect|Benefit|Receipts|Financial result','M3 3V21H21M6 16 11 10 15 13 21 5H15M21 5V11'],
    ['Risk|Shock|Hazard|Stress|Constraint|Restriction','M10 5Q12 1 14 5L22 19Q23 21 20 21H4Q1 21 2 19ZM12 9V14M12 17V17.3'],
    ['Charge|Charging|Intensity|Energy','M13 2 4 14H11L10 22 20 9H13Z'],
    ['Corridor|Airspace|Coordinate|Systems|Platform|Network','M4 18Q12 5 20 18M7 19Q12 11 17 19M2 14Q12 0 22 14M11 21H13'],
    ['Turnaround|Recover|Adapt|Control|Operations|Operate|Coordination|Integrate|Integrator','M3 11A9 9 0 0 1 19 6L21 9M21 4V9H16M21 13A9 9 0 0 1 5 18L3 15M3 20V15H8'],
    ['Review|Inspect|Observe|Inspection|Compare|Monitor|Trace|Evidence|Assess','M17 10A7 7 0 1 1 3 10 7 7 0 1 1 17 10M15 15 21 21'],
    ['Propose|Plan|Define|Contract|Purpose|Apply|Specification|Specify|Model','M6 4H9M15 4H18Q20 4 20 6V20Q20 22 18 22H6Q4 22 4 20V6Q4 4 6 4M9 2H15V6H9ZM8 11H16M8 16H13'],
    ['Routes|Route|Leg|Destinations|Travel|Journey|Service|Mission|Trips|Geography','M7 6A2.5 2.5 0 1 1 2 6 2.5 2.5 0 1 1 7 6M7 6H17A3 3 0 1 1 17 12H7A3 3 0 1 0 7 18H16M21 18A2.5 2.5 0 1 1 16 18 2.5 2.5 0 1 1 21 18'],
    ['Cash|Money|Payment|Funding|Price|Pricing|Capture|Cost|Costs|Unit cost|Spending|Variable cost|Buy|Per use','M3 5H21V19H3ZM16 12A4 4 0 1 1 8 12 4 4 0 1 1 16 12M5.5 12H5.7M18.5 12H18.7'],
    ['Choice|Fare|Bookings|Choose air|Book|Ticket|Sales','M3 5H21V9A3 3 0 1 0 21 15V19H3V15A3 3 0 1 0 3 9ZM14 5V7M14 11V13M14 17V19'],
    ['Seats|Capacity','M6 4A2 2 0 1 1 10 4 2 2 0 1 1 6 4M4 9V15Q4 19 9 19H16M9 9 10 15H17L20 21M10 11H15'],
    ['Eligible|Allocation|Allocate|Screen|Shares','M3 4H21L14 13V19L10 21V13Z'],
    ['Served|Calculate|Volume|Measure|Breakeven|Unit|Activity|Target|Mature|Throughput','M4 21V14H8V21ZM10 21V9H14V21ZM16 21V3H20V21Z'],
    ['Insurance|Insure|Readiness|Assurance|Absorb|Retention','M12 3 21 6 20 13Q19 18 12 22 5 18 4 13L3 6ZM8 12 11 15 16 9'],
    ['Delay|Timing|Stage|Opening|Frequency|Extra time|Baseline|Time|Event','M21 12A9 9 0 1 1 3 12 9 9 0 1 1 21 12M12 6V12L17 15'],
    ['Exit|Start|Extend|Act|Offer|Enter','M10 4H4V20H10M9 12H22M16 6 22 12 16 18'],
    ['Ask|Question|Assumption','M6 8A6 5 0 1 1 15 12Q12 13 12 16M12 20V20.3'],
    ['Entrant|Extend|Expand','M7 21H3V4H14V8M8 13H22M15 7 22 13 15 19'],
    ['Investment|Maturity|Invest','M4 10H20M4 20H20M2 22H22M6 13V17M12 13V17M18 13V17M2 7H22L12 2Z'],
    ['Compare|Alternative|Choice','M12 3V21M8 21H16M4 6 20 6M6 6 2 14H10ZM18 6 14 14H22ZM2 14Q6 19 10 14M14 14Q18 19 22 14'],
    ['Destinations|Destination|Journey','M20 10C20 16 12 22 12 22S4 16 4 10A8 8 0 0 1 20 10ZM15 10A3 3 0 1 1 9 10 3 3 0 1 1 15 10'],
    ['Trips','M4 16H20C22 16 22 12 20 11L17 10 14 6H8L5 10 3 11Q1 15 4 16ZM8 6V10H18M5 16V18M19 16V18'],
    ['Mode|Rail','M5 16V6Q5 3 12 3T19 6V16ZM5 10H19M9 6V9M9 16 5 21M15 16 19 21M7 19H17M8 13H9M15 13H16'],
    ['Absorb|Stage|Step','M2 18H8V12H14V6H22M2 22H22'],
    ['Observe|Monitor','M2 12Q12 -3 22 12 12 27 2 12ZM15 12A3 3 0 1 1 9 12 3 3 0 1 1 15 12'],
    ['Apply|Submit|Deliver','M3 4H21V20H3ZM4 6 12 13 20 6'],
    ['Event|Release','M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M7 14H9M15 14H17M7 17H9'],
    ['Departure|Takeoff','M3 20H21M5 15 2 10 5 9 8 11 12 9 7 4 10 3 16 7 20 5Q23 6 21 8Z'],
    ['Auction|Award','M14 4 8 10M17 7 11 13M20 9 12 2M13 15 5 8M14 10 21 17M2 21H14M4 18H12']
  ];
  const glyphs = new Map(pictograms.flatMap(([terms,path]) => terms.split('|').map(term => [term,path])));
  function sign(path) {
    const ns = 'http://www.w3.org/2000/svg';
    const root = document.createElementNS(ns,'svg');
    root.setAttribute('viewBox','0 0 24 24');
    root.setAttribute('aria-hidden','true');
    const shape = document.createElementNS(ns,'path');
    shape.setAttribute('d',path);
    root.append(shape);
    return root;
  }

  function attach(dialog, prepareTables, typesetMath) {
    const get = sel => dialog.querySelector(sel);
    const slide = get('.lae-slide'), title = get('.lae-slide-title');
    const space = get('.lae-slide-space'), body = get('.lae-slide-body');
    const actions = get('.lae-slide-actions'), check = get('[data-check]');
    const more = get('.lae-part'), before = get('[data-before]'), after = get('[data-after]');
    const figure = get('.lae-original');
    const settings = new Map();
    let links = [], current, answer, original, page = 0, groups = [];
    const reset = () => settings.clear();

    const notify = () => dialog.dispatchEvent(new Event('lae:steps'));
    const guided = () => dialog.classList.contains('is-teaching');
    // A presenter remote sends PageUp/PageDown. Walk a visual, an answer
    // or a small-screen continuation within its existing slide number.
    function action(delta) {
      if (!slide.clientWidth) return null;
      if (!more.hidden && page+delta>=0 && page+delta<groups.length) {
        return {label:'Part', run:()=>turn(delta)};
      }
      if (!guided()) return null;
      const forward = delta>0;
      const stages = [...body.querySelectorAll('.lae-stop')];
      const active = stages.findIndex(b=>b.getAttribute('aria-pressed')==='true');
      const step = stages[active+delta];
      if (step && active>=0) return {label:'Step',run:()=>step.click()};
      if (!check.hidden && forward === (check.getAttribute('aria-pressed')==='false')) {
        return {label:forward?'Answer':'Question',run:()=>check.click()};
      }
      const reveal = body.querySelector('.lae-reveal:not([hidden])');
      if (reveal && forward === !!body.querySelector('.lae-experiment[data-asking]')) {
        return {label:forward?'Reveal':'Question',run:()=>reveal.click()};
      }
      if (!forward) {
        const pair = body.querySelector('.lae-compare[aria-pressed=true]');
        if (pair) return {label:'Result',run:()=>pair.click()};
      }
      return null;
    }
    function advance(dir) {
      const task = action(dir);
      if (!task) return false;
      task.run();
      slide.focus({preventScroll:true});
      return true;
    }
    function lastStep() {
      if (!guided()) return;
      // Back across a slide boundary returns to the last visible step first.
      const last = [...body.querySelectorAll('.lae-stop')].at(-1);
      if (last) last.click();
      if (!check.hidden && check.getAttribute('aria-pressed')==='false') check.click();
      body.querySelector('.lae-experiment[data-asking] .lae-reveal')?.click();
      if (groups.length>1) {visiblePart(groups.length-1); resizeBody();}
    }

    // *Emphasis*, [n]th lesson link, or a short piece of inline arithmetic
    // between backticks. Keep a calculation and its answer on one line.
    // Never interpret cue strings as HTML. Anchors retain the live slide number.
    function write(target, text) {
      for (const part of String(text ?? '').replace(/(\d) (ft|kg|m|km|h|min|kWh|g|hr|km²|kt)\b/g,'$1\u00a0$2').split(/(\x60[^\x60]+\x60|\*[^*]+\*|\[\d+\])/g)) {
        if (!part) continue;
        const ref = part.match(/^\[(\d+)\]$/);
        if (ref && links[+ref[1] - 1]) {
          const link = links[+ref[1]-1].cloneNode(true);
          // A question as a link title reads awkwardly mid-sentence.
          if (link.textContent === 'Who decides what?') link.textContent = 'Regulator roles';
          if (link.textContent === 'How does LAE work?') link.textContent = 'Business map';
          if (link.textContent === 'What is LAE?') link.textContent = 'LAE primer';
          if (link.dataset.slideRef && /^(breakeven|coordination) table\b/i.test(link.textContent)) {
            link.textContent = link.textContent.replace(' table',' example');
          }
          target.append(link);
        }
        else if (part.startsWith('`') && part.endsWith('`')) target.append(write(el('span','lae-run'),part.slice(1,-1)));
        else if (part.startsWith('*') && part.endsWith('*')) target.append(el('strong', '', part.slice(1, -1)));
        else target.append(part);
      }
      return target;
    }
    // A task may point back to several examples. Keep these shortcuts out
    // of the question itself. Addresses and numbers come from the lesson.
    function related(refs) {
      const nav = el('div','lae-related');
      nav.setAttribute('role','navigation');
      nav.setAttribute('aria-label','Related examples and sources');
      for (const [index,caption] of refs) {
        const item = links[index-1]?.cloneNode(true);
        if (!item) continue;
        const number = item.dataset.slideNumber;
        item.textContent = '';
        if (number) {
          item.append(el('span','lae-ref-number',number));
          item.setAttribute('aria-label',caption+' (slide '+number+')');
        }
        item.append(document.createTextNode((number ? ' ' : '')+caption));
        nav.append(item);
      }
      return nav;
    }
    const line = (cls, text) => write(el('p', cls), text);
    function list(rows) {
      const pairs = rows.every(r => r.length > 1);
      const parent = el(pairs ? 'dl' : 'ul', pairs ? 'lae-pairs' : 'lae-points');
      for (const [subject, reason] of rows) {
        const row = el(pairs ? 'div' : 'li', 'lae-line');
        if (pairs) row.append(write(el('dt'), subject), write(el('dd'), reason));
        else write(row, subject);
        parent.append(row);
      }
      return parent;
    }
    function matrix(rows) {
      const table = el('table','lae-matrix');
      const head = table.createTHead(), data = table.createTBody();
      rows.forEach((row, i) => {
        const tr = (i === 0 ? head : data).insertRow();
        row.forEach((value, col) => {
          const cell = write(el(i && col ? 'td' : 'th'), value);
          if (cell.tagName === 'TH') cell.scope = i ? 'row' : 'col';
          if (col > 0 && row.length && rows.slice(1).every(r => /^(?:[*−+≈~$<>≤≥\- ]|HK\$)*\d/.test(r[col]))) cell.classList.add('lae-numeric');
          tr.append(cell);
        });
      });
      return table;
    }
    function numbers(items) {
      const strip = el('div','lae-quantities');
      for (const [value, label] of items) {
        const n = el('div','lae-quantity');
        n.append(write(el('b'), value), write(el('span'), label));
        strip.append(n);
      }
      return strip;
    }
    function bars(items) {
      const chart = el('div','lae-bars');
      const top = Math.max(...items.map(r => Math.abs(+r[1])), 1e-6);
      for (const [label, n, text] of items) {
        const row = el('div','lae-bar'), slot = el('span','lae-track');
        const fill = el('span','lae-fill');
        fill.style.setProperty('--ratio', Math.abs(n) / top);
        slot.setAttribute('aria-hidden','true');
        slot.append(fill);
        row.append(write(el('span'), label), slot, write(el('b'), text || n));
        chart.append(row);
      }
      return chart;
    }
    // Compare the parts and the total on one shared scale. The values and
    // their labels remain readable even when a segment is too thin for text.
    function breakdown([head, ...rows]) {
      const chart = el('div','lae-breakdown');
      chart.setAttribute('role','table');
      chart.setAttribute('aria-label',head[1]+' and '+head[2]+' in '+head[0]);
      const highest = Math.max(...rows.map(([,a,b])=>a+b), 1e-9);
      const digits = Math.max(...rows.flatMap(row=>row.slice(1).map(n=>(String(n).split('.')[1] || '').length)));
      const fmt = new Intl.NumberFormat('en-HK',{minimumFractionDigits:digits,maximumFractionDigits:digits});
      const append = (labels, parts) => {
        const row = el('div','lae-account');
        row.setAttribute('role','row');
        labels.forEach((label,i)=>{
          const node = el('span','',label);
          node.setAttribute('role',!parts?'columnheader':i?'cell':'rowheader');
          row.append(node);
        });
        if (parts) {
          const track = el('div','lae-account-track');
          track.setAttribute('aria-hidden','true');
          for (const n of parts) {
            const fill = el('span');
            fill.style.width = n / highest * 100 + '%';
            track.append(fill);
          }
          row.append(track);
        }
        chart.append(row);
      };
      append(head);
      for (const [name,a,b] of rows) append([name,...[a,b,a+b].map(x=>fmt.format(x))],[a,b]);
      return chart;
    }
    function pathway(stages, state, scene) {
      const root = el('div','lae-path'), rail = el('div','lae-stages');
      rail.setAttribute('role','group');
      rail.setAttribute('aria-label','Explore each step');
      rail.style.setProperty('--stages', stages.length);
      const detail = el('div','lae-explain');
      detail.setAttribute('aria-live','polite');
      function select(i) {
        state.stage = i;
        illustration?.update(i);
        [...rail.children].forEach((b,k) => b.setAttribute('aria-pressed',String(i === k)));
        rail.style.setProperty('--stage', i);
        [...detail.children].forEach((p,k) => p.setAttribute('aria-hidden',String(i !== k)));
      }
      const illustration = scene && window.laeScene?.(scene, stages, el);
      const icons = stages.map(([label]) => glyphs.get(label));
      const illustrate = icons.every(Boolean) && new Set(icons).size === icons.length;
      stages.forEach(([label, info], i) => {
        const b = el('button','lae-stop');
        const marker = el('span','lae-dot',illustrate ? '' : i+1);
        if (illustrate) marker.append(sign(icons[i]),el('span','lae-index',i+1));
        b.setAttribute('aria-keyshortcuts',String(i+1));
        b.title = 'Explore ' + label + ' (' + (i+1) + ')';
        b.append(marker,el('span','',label));
        b.addEventListener('click', () => { select(i); notify(); });
        b.addEventListener('keydown', e => {
          const d = {ArrowRight:1,ArrowLeft:-1,ArrowDown:1,ArrowUp:-1}[e.key];
          if (!d) return;
          if ((e.key === 'ArrowRight' && i === stages.length-1) || (e.key === 'ArrowLeft' && i === 0)) return;
          e.preventDefault();
          const pos = (i+d+stages.length)%stages.length;
          select(pos);
          notify();
          rail.children[pos].focus({preventScroll:true});
        });
        rail.append(b);
        detail.append(line('lae-detail',info));
      });
      if (illustration) {
        root.classList.add('lae-illustrated');
        root.dataset.scene = scene;
        root.append(illustration.node);
      }
      root.append(rail,detail);
      select(guided() ? 0 : state.stage || 0);
      return root;
    }

    // An intact original remains available via Diagram. Presenter view retains
    // the full source, including table cells and the longer exercise debrief.
    function draw(frame, cue) {
      current = frame;
      groups = [];
      page = 0;
      original = answer = null;
      check.hidden = actions.hidden = more.hidden = true;
      figure.replaceChildren();
      slide.querySelector(".lae-waterfront")?.remove();
      body.className = 'lae-slide-body';
      body.style.removeProperty('font-size');
      slide.toggleAttribute('data-appendix', !!frame.appendix);
      slide.dataset.lesson = frame.id;
      title.removeAttribute('style');
      links = [...body.querySelectorAll('a[href]')];
      const state = settings.get(frame.id) || {};
      settings.set(frame.id, state);
      if (frame.cover) {
        slide.append(waterfront());
        // Timing stays in print and in the first teaching slide's notes.
        if (frame.breakDivider) body.querySelector('.lae-slot-timing')?.remove();
        const heading = body.querySelector('.lae-cover-heading');
        if (cue?.title && heading) heading.textContent = cue.title;
        heading?.setAttribute('id','lae-cover-title');
        slide.setAttribute('aria-labelledby','lae-cover-title');
        const subtitle = body.querySelector('.lae-cover-subtitle');
        if (cue?.sub && subtitle) subtitle.textContent = cue.sub;
        if (frame.breakDivider && subtitle) subtitle.textContent = subtitle.textContent.replace(/^Next: /,'Next · ');
        return;
      }
      slide.setAttribute('aria-labelledby','lae-current-heading');
      if (!cue) return;
      const out = document.createDocumentFragment();
      if (cue.lead) out.append(line('lae-lead',cue.lead));
      if (cue.numbers) out.append(numbers(cue.numbers));
      if (cue.rows) out.append(list(cue.rows));
      if (cue.path) out.append(pathway(cue.path,state,cue.scene));
      if (cue.scene==='pitch' && cue.segments?.length === cue.table?.length-1 && window.laeScene) {
        const stages=cue.segments.map((name,i)=>[name,cue.table[i+1][1],cue.table[i+1][0]]);
        out.append(pathway(stages,state,cue.scene));
      } else if (cue.table) {
        const table = cue.table === true ? body.querySelector('table') : matrix(cue.table);
        if (table) out.append(table);
      }
      if (cue.bars) out.append(bars(cue.bars));
      if (cue.breakdown) out.append(breakdown(cue.breakdown));
      if (cue.equation) {
        const block = el('div','lae-formula');
        if (cue.equation === true) block.append(...body.querySelectorAll('.math.display'));
        else block.append(el('span','math display',cue.equation));
        if (block.children.length) out.append(block);
      }
      const drawing = body.querySelector('.wdiag');
      if (cue.figure && drawing) out.append(drawing);
      if (cue.lab && window.laeExperiments) {
        const lab = window.laeExperiments(cue.lab, state, el, fit, cue.ask, guided(), notify);
        if (lab) out.append(lab);
      }
      if (cue.close) out.append(line('lae-key',cue.close));
      if (cue.refs) out.append(related(cue.refs));
      if (!out.childNodes.length) return;
      if (drawing && !cue.figure) figure.replaceChildren(drawing);
      body.replaceChildren(out);
      body.classList.add('lae-curated');
      if (cue.check || cue.solution || cue.work) {
        const reply = document.createDocumentFragment();
        if (cue.solution) reply.append(matrix(cue.solution));
        if (cue.check) reply.append(list(cue.check));
        if (cue.work) {
          // Keep the same rule visible as its numbers are substituted. As with
          // an exercise, A toggles the answer and a clicker works in Teach.
          const [given, calculation, result] = cue.work;
          const applied = el('div', 'lae-formula lae-applied');
          applied.append(el('span','math display',calculation));
          reply.append(line('lae-lead',given), applied);
          if (cue.account) reply.append(breakdown(cue.account));
          reply.append(line('lae-key',result));
          typesetMath?.(reply);
        }
        prepareTables?.(reply);
        answer = [...reply.children];
        original = [...body.children];
        const rule = body.querySelector('.lae-formula');
        if (cue.work && rule) answer.splice(1,0,rule);
        actions.hidden = check.hidden = false;
        check.setAttribute('aria-pressed','false');
        check.dataset.label = cue.work ? 'Show working' : 'Show answer';
        check.textContent = check.dataset.label;
      }
    }

    check.addEventListener('click', () => {
      if (!answer) return;
      const on = check.getAttribute('aria-pressed') === 'false';
      check.setAttribute('aria-pressed',String(on));
      check.textContent = on ? 'Back to question' : check.dataset.label;
      body.replaceChildren(...(on ? answer : original));
      page = 0;
      fit();
      notify();
      slide.focus({preventScroll:true});
    });

    function visiblePart(index) {
      page = Math.max(0,Math.min(index,groups.length-1));
      groups.forEach((members,i) => members.forEach(row => row.toggleAttribute('data-turn',i !== page)));
      before.disabled = !page;
      after.disabled = page === groups.length - 1;
      get('.lae-part span').textContent = 'Part ' + (page+1) + ' of ' + groups.length;
    }
    function turn(change) {
      if (groups.length < 2 || page+change < 0 || page+change >= groups.length) return false;
      visiblePart(page+change);
      resizeBody();
      notify();
      slide.focus({preventScroll:true});
      return true;
    }
    before.addEventListener('click', () => turn(-1));
    after.addEventListener('click', () => turn(1));
    check.setAttribute('aria-keyshortcuts','A');
    check.title = 'Toggle the worked answer (A)';
    dialog.addEventListener('keydown', event => {
      if (!event.metaKey && !event.ctrlKey && !event.altKey && !event.defaultPrevented &&
          !event.target.closest('select,input:not([type=range]),textarea,summary,[contenteditable=true],.lae-present-notes') && slide.clientWidth) {
        const key = event.key.toLowerCase();
        const mode = key==='c' ? '.lae-compare' : key==='a' ? '.lae-reveal' : '';
        const control = mode && body.querySelector(mode+':not([hidden])');
        const item = /^[1-9]$/.test(event.key) &&
          body.querySelectorAll('.lae-stop, .lae-preset')[Number(event.key)-1];
        if (item || control || (!check.hidden && event.key.toLowerCase() === 'a')) {
          event.preventDefault();
          if (!event.repeat) (item || control || check).click();
          return;
        }
      }
      if (!more.hidden && !event.target.closest('select,input,textarea,summary,[contenteditable=true],.lae-stages,.lae-present-notes') &&
          !event.metaKey && !event.ctrlKey && !event.altKey && !event.defaultPrevented) {
        // Horizontal arrows and Page Up/Down use the same action as the toolbar.
        const step = {ArrowDown:1,ArrowUp:-1}[event.key];
        if (step && turn(step)) event.preventDefault();
      }
    });

    // Measure the real text after the fonts load, including KaTeX. Never scale
    // the whole dialog or use a screen-wide font cap on a large projector.
    function largest(min, max, fits) {
      min = Math.floor(min);
      max = Math.max(min,Math.floor(max));
      if (fits(max)) return max;
      if (!fits(min)) return min;
      while (max - min > 1) {
        const mid = Math.floor((min + max) / 2);
        if (fits(mid)) min = mid;
        else max = mid;
      }
      fits(min);
      return min;
    }
    function resizeTitle(w,h) {
      if (current.cover) return;
      const ceiling = Math.min(w*(w < h ? .066 : .05),h*.093);
      const floor = Math.max(17,Math.min(w*.031,h*.066));
      const cap = Math.max(floor,ceiling);
      title.style.whiteSpace = 'nowrap';
      const px = largest(floor,cap,n => {
        title.style.fontSize = n+'px';
        return title.scrollWidth <= w+1;
      });
      title.style.whiteSpace = '';
      if (title.scrollHeight > h*.22 && px >= floor) {
        largest(15,px,n => {
          title.style.fontSize = n+'px';
          return title.scrollHeight < h*.22;
        });
      }
    }
    // Screen equations have short, complete forms in the lesson cues.
    // Measure the unbroken row itself, never the reader's wrapped copy.
    // Scale just the expression when needed, keeping the prose at full size.
    function fitFormula(display) {
      const row = display.querySelector(':scope > .katex, :scope > .lae-live-sum:not([hidden])');
      if (!row || !display.clientWidth) return;
      if (display.classList.contains('lae-flowing')) {
        display.classList.remove('lae-flowing');
        display.style.removeProperty('--math-scale');
      }
      row.style.removeProperty('--lae-ratio');
      const available = display.clientWidth - 4;
      const natural = row.offsetWidth;
      if (natural > available && available > 0) {
        row.style.setProperty('--lae-ratio',String(available / natural));
      }
    }
    function sizing() {
      const w = space.clientWidth, h = space.clientHeight;
      const small = w < 700 || h < 360;
      const min = small ? 16 : Math.max(18,Math.min(w*.0175,h*.041));
      let max = Math.min(w*.058,h*.122);
      const portrait = slide.classList.contains('lae-portrait');
      if (w < 700 || portrait) max = Math.min(w*.088,h*.103);
      if (current.cover) max = Math.min(w < 700 || portrait ? w*.068 : w*.036,h*.096);
      if (body.querySelector('.lae-experiment')) max = Math.min(w < 700 || portrait ? w*.057 : w*.032,h*.071);
      const svg = body.querySelector('.wdiag svg');
      const formulas = body.querySelectorAll('.math.display > .katex-display, .lae-reading');
      const blocks = body.querySelectorAll('.lae-account, .lae-stop, dt, .lae-bar > span:first-child, .lae-quantity b, .lae-reading strong, .lae-knob, .lae-case-value, .lae-case-name, .lae-assumption strong, .lae-measure, .lae-setting, .lae-case-caption');
      const fits = n => {
        body.style.fontSize = n+'px';
        for (const display of formulas) fitFormula(display);
        if (svg) {
          const art = svg.closest('.wdiag');
          svg.style.setProperty('--diagram-height',h-3+'px');
          const excess = body.offsetHeight-h+3;
          if (excess > 0) svg.style.setProperty('--diagram-height',Math.max(0,svg.clientHeight-excess)+'px');
          if (art.offsetHeight < Math.min(h*.53,w*.27)) return false;
        }
        if (body.scrollHeight > h-1 || body.scrollWidth > w+1) return false;
        for (const stop of blocks) {
          if (stop.scrollWidth > stop.clientWidth+1) return false;
        }
        for (const m of formulas) {
          if (m.scrollWidth > m.clientWidth+1) return false;
        }
        return true;
      };
      return {w,h,min,max:Math.max(max,15),fits};
    }

    function resizeBody() {
      const {max,fits} = sizing();
      largest(7,max,fits);
    }

    // A 4:3 screen or a tall phone can have room above and below content
    // that already fits. Use that room without taking any away from a table,
    // illustration, or the text size that passed the normal fit.
    function useSpareHeight(w, base, limit) {
      const height = slide.clientHeight;
      if (current.cover || slide.clientWidth >= height * 1.55 ||
          space.clientHeight - body.scrollHeight < 10) return;
      const portrait = slide.classList.contains('lae-portrait');
      const original = parseFloat(title.style.fontSize);
      const cap = Math.min(w * (portrait ? .082 : .06), height * .095);
      if (original < Math.floor(cap)) {
        // Keep a clear single-line projector heading on one line so that
        // the graph or worked example gets first use of the extra space.
        const lines = portrait || original < w*.044 ? 2 : 1;
        title.style.overflowWrap = 'normal';
        largest(original,cap,n => {
          title.style.fontSize = n+'px';
          return title.scrollWidth <= w+1 && title.clientHeight <= n*1.1*lines+1 &&
            space.clientHeight >= body.scrollHeight+4;
        });
        title.style.overflowWrap = '';
      }
      if (base < Math.floor(limit) || space.clientHeight - body.scrollHeight < 10 ||
          body.querySelector('.wdiag, .math.display')) return;
      const example = body.querySelector('.lae-experiment');
      const ratio = example ? (portrait ? .07 : .041) : (portrait ? .094 : .066);
      const max = Math.min(w*ratio,space.clientHeight*(example ? .077 : .12));
      if (max >= base+1) largest(base,max,sizing().fits);
    }

    function fit() {
      if (!dialog.open || !current || !slide.clientWidth) return;
      for (const node of body.querySelectorAll('[data-turn]')) node.removeAttribute('data-turn');
      groups = [];
      more.hidden = true;
      const noActions = check.hidden && !actions.querySelector(':is([data-vx],[data-flight]):not([hidden])');
      actions.hidden = noActions;
      slide.classList.toggle('lae-portrait', slide.clientWidth < slide.clientHeight*.96);
      resizeTitle(space.clientWidth, slide.clientHeight);
      const {w,h,min,max,fits} = sizing();
      if (!h || !w) return;
      // On portrait phones and beside Notes, turn a dense table by complete
      // rows, with its column labels. Keep graphics, examples and headings whole.
      if ((w < 720 || h < 370) && !current.cover && !fits(min)) {
        const rows = [...body.querySelectorAll(':scope > table > tbody > tr, :scope > .lae-pairs > div, :scope > .lae-points > li')];
        if (rows.length > 1) {
          more.hidden = actions.hidden = false;
          const test = sizing().fits;
          rows.forEach(r => r.setAttribute('data-turn',''));
          let batch = [];
          for (const item of rows) {
            item.removeAttribute('data-turn');
            if (batch.length && (item.parentElement !== batch[0].parentElement || !test(min))) {
              groups.push(batch);
              batch.forEach(r => r.setAttribute('data-turn',''));
              batch = [];
            }
            batch.push(item);
          }
          groups.push(batch);
          // Keep the interpretation of a worked answer together if the
          // calculation table has filled the phone screen.
          const last = groups.at(-1), prior = groups.at(-2);
          if (prior?.length > 1 && last.length === 1 && prior.at(-1).parentElement === last[0].parentElement) {
            const peer=prior.at(-1);
            peer.removeAttribute('data-turn');
            if (test(min)) last.unshift(prior.pop());
            else peer.setAttribute('data-turn','');
          }
          if (groups.length > 1) {
            visiblePart(page);
            resizeBody();
            return;
          }
          more.hidden = true;
          actions.hidden = noActions;
        }
      }
      page = 0;
      const base = largest(7,max,fits);
      useSpareHeight(w,base,max);
      const art = slide.querySelector('.lae-waterfront');
      if (art) {
        const room = slide.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom;
        const height = Math.min(slide.clientWidth * .29, slide.clientHeight * .32, room - 12);
        art.hidden = height < 35;
        const h = Math.max(1, Math.floor(height));
        const width = Math.max(1440,slide.clientWidth * 224 / h);
        art.firstElementChild.setAttribute('viewBox',[(1440-width)/2,0,width,224].join(' '));
        art.style.height = h+'px';
      }
    }
    return {draw, fit, reset, action, advance, lastStep};
  }
  window.laeProjector = {read, attach};
})();

