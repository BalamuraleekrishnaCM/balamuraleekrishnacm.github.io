(() => {
  const filters = document.querySelector('.filters');
  const search = document.querySelector('#project-search');
  const status = document.querySelector('#filter-status');
  if (!filters || !search || !status) return;
  const buttons = [...filters.querySelectorAll('[data-filter]')];
  const projects = [...document.querySelectorAll('#projects [data-category]')];
  const studio = document.querySelector('[data-studio]');
  let category = 'all';
  function applyFilter() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    for (const project of projects) {
      const text = project.textContent.toLowerCase();
      project.hidden = (category !== 'all' && !project.dataset.category.split(' ').includes(category)) || !terms.every(term => text.includes(term));
    }
    if (studio) studio.hidden = !studio.querySelector('[data-category]:not([hidden])');
    const count = projects.filter(project => !project.hidden).length;
    status.textContent = count + (count === 1 ? ' project shown.' : ' projects shown.');
  }
  filters.hidden = false;
  search.closest('.project-search').hidden = false;
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button || !buttons.includes(button)) return;
    category = button.dataset.filter;
    applyFilter();
  });
  search.addEventListener('input', applyFilter);
  function revealHash() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.closest('[hidden]')) { category = 'all'; search.value = ''; applyFilter(); }
  }
  window.addEventListener('hashchange', revealHash);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && document.getElementById(link.hash.slice(1))?.closest('[hidden]')) {category = 'all'; search.value = ''; applyFilter();}
  });
  applyFilter();
  revealHash();
})();
