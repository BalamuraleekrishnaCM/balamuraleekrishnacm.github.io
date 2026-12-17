(() => {
    const root = document.documentElement;
    const key = 'portfolio-theme';
    const themes = ['system', 'light', 'dark'];
    let theme = 'system';

    try {
        const saved = localStorage.getItem(key);
        if (themes.includes(saved)) theme = saved;
    } catch {
        // The system setting still works when storage is unavailable.
    }

    function applyTheme() {
        if (theme === 'system') {
            delete root.dataset.theme;
        } else {
            root.dataset.theme = theme;
        }
    }

    applyTheme();

    document.addEventListener('DOMContentLoaded', () => {
        const group = document.querySelector('[data-theme-buttons]');
        const select = document.querySelector('[data-theme-control]');
        const buttons = group ? [...group.querySelectorAll('button')] : [];

        function selectTheme(value) {
            if (!themes.includes(value)) return;
            theme = value;
            applyTheme();
            updateButtons();
            try {
                localStorage.setItem(key, theme);
            } catch {
                // The selection still applies to the current page.
            }
        }

        function updateButtons() {
            buttons.forEach(button => {
                button.setAttribute('aria-pressed', String(button.value === theme));
            });
        }

        if (group) {
            updateButtons();
            buttons.forEach(button => {
                button.addEventListener('click', () => selectTheme(button.value));
            });
            group.hidden = false;
        }
        if (select) {
            select.value = theme;
            select.closest('label').hidden = false;
            select.addEventListener('change', () => selectTheme(select.value));
        }
    });
})();

// Optional accessibility preferences, independent of the color theme.
(() => {
  const root = document.documentElement;
  const options = {contrast:['default','high','color-safe'], text:['default','large'], motion:['default','reduced']};
  const values = {};
  for (const [key, choices] of Object.entries(options)) {
    let value = 'default';
    try { const saved = localStorage.getItem('portfolio-a11y-'+key); if (choices.includes(saved)) value = saved; } catch {}
    values[key] = value; root.dataset[key] = value;
  }
  document.addEventListener('DOMContentLoaded', () => {
    const footer = document.querySelector('footer'); if (!footer) return;
    const panel = document.createElement('details'); panel.className = 'accessibility-settings';
    const title = document.createElement('summary'); title.textContent = 'Accessibility settings'; panel.append(title);
    const labels = {contrast:'Color and contrast', text:'Text size', motion:'Motion'};
    const names = {'default':'Default','high':'High contrast','color-safe':'Color vision friendly','large':'Large text','reduced':'Reduced motion'};
    for (const [key, choices] of Object.entries(options)) {
      const label = document.createElement('label'); label.textContent = labels[key];
      const select = document.createElement('select');
      for (const choice of choices) { const option = document.createElement('option'); option.value = choice; option.textContent = names[choice]; select.append(option); }
      select.value = values[key]; select.addEventListener('change', () => { root.dataset[key] = select.value; try {localStorage.setItem('portfolio-a11y-'+key, select.value);} catch {} });
      label.append(select); panel.append(label);
    }
    footer.before(panel);
  });
})();
