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
        const control = document.querySelector('.theme-control');
        if (!control) return;

        const buttons = [...control.querySelectorAll('[data-theme-option]')];
        function updateButtons() {
            for (const button of buttons) {
                button.setAttribute('aria-pressed', String(button.dataset.themeOption === theme));
            }
        }

        updateButtons();
        control.hidden = false;
        control.addEventListener('click', (event) => {
            const button = event.target.closest('[data-theme-option]');
            if (!button) return;

            theme = button.dataset.themeOption;
            applyTheme();
            updateButtons();
            try {
                localStorage.setItem(key, theme);
            } catch {
                // The selection still applies to the current page.
            }
        });
    });
})();
