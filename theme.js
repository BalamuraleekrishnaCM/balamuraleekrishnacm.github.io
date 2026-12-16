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
