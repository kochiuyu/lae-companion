/* Keep the original KaTeX and MathML in place. If the expression is wider
   than the page, break a second, visual copy at its own operators. */
(() => {
  'use strict';
  const span = name => {
    const s = document.createElement('span');
    s.className = name;
    return s;
  };

  // The course uses arithmetic and aligned rows. A braced subscript, text
  // label, parenthesised product or command argument stays together.
  function terms(row) {
    const parts = [];
    let start = 0, op = '', depth = 0;
    const symbols = /\\[a-zA-Z]+|\\.|[{}()+\-=,]/g;
    for (const match of row.matchAll(symbols)) {
      const token = match[0];
      if (token === '{' || token === '(') { depth++; continue; }
      if (token === '}' || token === ')') { depth--; continue; }
      if (depth || !['+', '-', '=', '\\times', '\\cdot', '\\approx', '\\implies', ','].includes(token)) continue;
      const expr = row.slice(start, match.index).trim();
      if (!expr) {
        // An aligned continuation can begin with a sign before a long fraction.
        if (!op && !parts.length && ['+', '-', '=', '\\times'].includes(token)) {
          op = token;
          start = match.index + token.length;
        }
        continue;
      }
      parts.push([op, expr + (token === ',' ? ',' : '')]);
      op = token === ',' ? '' : token;
      start = match.index + token.length;
    }
    parts.push([op, row.slice(start).trim()]);
    return parts;
  }

  function fraction(text) {
    const match = /^\\frac\s*\{/.exec(text);
    if (!match) return;
    let start = match[0].length, depth = 1;
    const fields = [];
    for (let i = start; i < text.length; i++) {
      if (text[i] === '\\') { i++; continue; }
      if (text[i] === '{') depth++;
      if (text[i] !== '}' || --depth) continue;
      fields.push(text.slice(start, i));
      if (fields.length === 2) {
        const suffix = text.slice(i + 1).trim();
        return /^[.,]?$/.test(suffix) ? [...fields, suffix] : null;
      }
      const rest = /^\s*\{/.exec(text.slice(i + 1));
      if (!rest) return;
      i += rest[0].length;
      start = i + 1;
      depth = 1;
    }
  }

  function atom(tex) {
    const node = span('lae-atom');
    window.katex.render(tex, node, { displayMode: false, output: 'html', throwOnError: true });
    for (const t of node.querySelectorAll('.katex-html .text .mord')) {
      if (!t.childElementCount) t.textContent = t.textContent.replace(/\u00a0/g, ' ');
    }
    return node;
  }
  function line(tex) {
    const row = span('lae-equation-row');
    for (const [op, chunk] of terms(tex)) {
      const group = span('lae-term');
      if (op) group.append(atom(op));
      const f = fraction(chunk);
      if (f) {
        const ratio = span('lae-fraction');
        ratio.append(line(f[0]), line(f[1]));
        group.append(ratio);
        if (f[2]) group.append(atom(f[2]));
      } else {
        group.append(atom(chunk));
      }
      row.append(group);
    }
    return row;
  }
  function flow(tex) {
    const strip = tex.replace(/\\(?:begin|end)\{aligned\}/g, '')
      .replace(/&/g, '').replace(/\\quad\b/g, ' ');
    const copy = span('lae-equation-lines');
    copy.setAttribute('aria-hidden', 'true');
    for (const raw of strip.split('\\\\')) {
      const row = raw.replace(/\\ /g, ' ').trim();
      if (row) copy.append(line(row));
    }
    return copy;
  }

  function fit(root) {
    if (!root || !window.katex) return;
    for (const math of root.querySelectorAll('.math.display > .katex-display')) {
      if (!math.clientWidth) continue;
      const original = math.querySelector(':scope > .katex');
      const tex = original?.querySelector('annotation')?.textContent;
      if (!tex) continue;
      math.classList.remove('lae-flowing');
      math.style.removeProperty('--math-scale');
      const width = math.clientWidth;
      const natural = Math.max(math.scrollWidth, original.scrollWidth);
      if (natural <= width + 1) continue;
      if (width / natural > .89) {
        math.style.setProperty('--math-scale', String((width - 3) / natural));
        if (math.scrollWidth <= width + 1 && original.scrollWidth <= width + 1) continue;
      }
      math.style.removeProperty('--math-scale');
      try {
        if (!math.querySelector(':scope > .lae-equation-lines')) math.append(flow(tex));
        math.classList.add('lae-flowing');
      } catch {
        // Unfamiliar notation always retains its original typesetting.
        math.classList.remove('lae-flowing');
      }
    }
  }
  window.laeFitEquations = fit;
  const reading = () => fit(document.querySelector('main'));
  window.addEventListener('load', () => document.fonts.ready.then(reading), { once: true });
  window.addEventListener('resize', reading);
  document.addEventListener('shown.bs.collapse', event => fit(event.target));
  document.addEventListener('toggle', event => {
    if (event.target.matches?.('details[open]')) fit(event.target);
  }, true);
})();
