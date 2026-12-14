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
        const control = document.querySelector('[data-theme-control]');
        if (!control) return;

        control.value = theme;
        control.closest('label').hidden = false;
        control.addEventListener('change', () => {
            theme = control.value;
            applyTheme();
            try {
                localStorage.setItem(key, theme);
            } catch {
                // The selection still applies to the current page.
            }
        });
    });
})();
