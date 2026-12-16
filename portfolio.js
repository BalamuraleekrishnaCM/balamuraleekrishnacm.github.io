(() => {
  'use strict';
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
  let category = 'all';
  function applyFilter() {
    const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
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
    const count = cards.filter(card => !card.hidden).length;
    status.textContent = count + (count === 1 ? ' project shown.' : ' projects shown.');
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
