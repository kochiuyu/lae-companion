/* Reference articles and the four old course addresses share the same
   reading controls. The existing breadcrumb owns their menu assignments. */
(() => {
  'use strict';
  const study = window.laeStudy;
  if (study?.group !== 'reference') return;
  study.ready(() => {
    const {main, label, page} = study;
    const section = main.querySelector('.site-breadcrumbs .breadcrumb-item:nth-child(2)');
    if (section) {
      const item = [...document.querySelectorAll('#quarto-header .navbar-nav > .nav-item > a')]
        .find(link => label(link) === label(section));
      item?.classList.add('is-current');
    }
    // A moved-page notice has no outline to open.
    if (!document.querySelector('#TOC > ul')) document.querySelector('.read-menu')?.remove();

    // A lone Markdown fence from the feed is a typesetting artefact.
    if (page === 'industry') {
      const fence = main.querySelector('#industry-timeline + p');
      if (fence && !fence.children.length && /^`{6}$/.test(fence.textContent.trim())) fence.hidden = true;
    }
  });
})();
