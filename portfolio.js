(() => {
  'use strict';
  // Upgrade existing thumbnail links to buttons; without JavaScript the links
  // still open YouTube directly. No embedded player is requested until activation.
  document.querySelectorAll('a.video-preview').forEach(preview => {
    const watch = new URL(preview.href);
    const id = watch.searchParams.get('v');
    const title = preview.closest('.demo')?.querySelector('h3')?.textContent.trim();
    if (watch.origin !== 'https://www.youtube.com' || watch.pathname !== '/watch' ||
        !id || !/^[A-Za-z0-9_-]{11}$/.test(id) || !title) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = preview.className;
    button.setAttribute('aria-label', 'Play ' + title + ' (YouTube)');
    button.append(...preview.childNodes);
    preview.replaceWith(button);
    button.addEventListener('click', () => {
      const player = document.createElement('iframe');
      player.className = 'video-player';
      player.title = title + ' — YouTube player';
      player.tabIndex = 0;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      player.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1';
      button.replaceWith(player);
      player.focus({ preventScroll: true });
    }, { once: true });
  });

  const filters = document.querySelector('.filters');
  const search = document.querySelector('#project-search');
  const controls = document.querySelector('#project-search-controls');
  const clear = document.querySelector('#clear-project-search');
  const status = document.querySelector('#filter-status');
  const empty = document.querySelector('#project-no-results');
  if (!filters || !search || !controls || !clear || !status || !empty) return;
  const buttons = [...filters.querySelectorAll('[data-filter]')];
  const sections = [...document.querySelectorAll('#projects, #products, #career-projects')];
  const cards = [...document.querySelectorAll('#projects [data-category], #products .online-card, #career-projects .online-card')];
  const categories = card => {
    const list = (card.dataset.category || '').split(/\s+/).filter(Boolean);
    const text = card.textContent.toLowerCase();
    if (card.closest('#products')) list.push('independent');
    if (card.closest('#career-projects')) list.push('archive');
    if (/medical|surgical|healthcare|dicom/.test(text)) list.push('medical');
    if (/game|arcade|gameplay/.test(text)) list.push('games');
    if (/education|classroom|learning|teacher/.test(text)) list.push('education');
    if (/\bxr\b|\bvr\b|mixed.reality|training|simulation/.test(text) && !list.includes('medical')) list.push('other');
    return list;
  };
  const entries = cards.map(card => ({card, categories: categories(card), text: card.textContent.toLowerCase()}));
  const disclosures = [...document.querySelectorAll('[data-repository-disclosure]')];
  let category = 'all';
  let filtering = false;
  let disclosureStates = disclosures.map(disclosure => disclosure.open);
  function applyFilter() {
    const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const isFiltering = category !== 'all' || words.length > 0;
    if (isFiltering && !filtering) disclosureStates = disclosures.map(disclosure => disclosure.open);
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    entries.forEach(({card,categories,text}) => {
      card.hidden = (category !== 'all' && !categories.includes(category)) || !words.every(word => text.includes(word));
    });
    document.querySelectorAll('#projects [data-studio], #products .studio, #career-projects .work-details').forEach(group => {
      group.hidden = !cards.some(card => group.contains(card) && !card.hidden);
    });
    sections.filter(section => section.id !== 'projects').forEach(section => {
      section.hidden = !cards.some(card => section.contains(card) && !card.hidden);
    });
    // Match counts are independent of disclosure state. Reveal secondary
    // matches during a search, and restore the user's normal browsing state
    // when All is selected and the query is cleared.
    disclosures.forEach((disclosure, index) => {
      const hasMatches = cards.some(card => disclosure.contains(card) && !card.hidden);
      disclosure.hidden = !hasMatches;
      if (isFiltering) disclosure.open = hasMatches;
      else if (filtering) disclosure.open = disclosureStates[index];
    });
    filtering = isFiltering;
    const count = cards.filter(card => !card.hidden).length;
    status.textContent = count + (count === 1 ? ' project found.' : ' projects found.');
    empty.hidden = count !== 0;
  }
  function reset() { category = 'all'; search.value = ''; applyFilter(); }
  filters.hidden = false; controls.hidden = false;
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (button && buttons.includes(button)) { category = button.dataset.filter; applyFilter(); }
  });
  search.addEventListener('input', applyFilter);
  clear.addEventListener('click', () => { reset(); search.focus(); });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"], a[href^="/#"]');
    if (!link || !link.hash) return;
    let target; try { target = document.getElementById(decodeURIComponent(link.hash.slice(1))); } catch { return; }
    if (target?.closest('[hidden]')) reset();
  });
  window.addEventListener('hashchange', () => {
    let target; try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
    if (target?.closest('[hidden]')) reset();
  });
  applyFilter();
})();
