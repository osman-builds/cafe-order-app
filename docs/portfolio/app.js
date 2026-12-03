// Abdullahi Osman — Portfolio Interactions (Strict CSP, Zero Inline Handlers)
(function () {
    const THEME_KEY = 'osman_portfolio_theme_v1';

    function applyTheme(mode) {
        const isLight = mode === 'light';
        document.documentElement.classList.toggle('light', isLight);
        const label = document.getElementById('themeLabel');
        if (label) {
            label.textContent = isLight ? 'Dark' : 'Light';
        }
    }

    function init() {
        const saved = localStorage.getItem(THEME_KEY) || 'dark';
        applyTheme(saved);

        const themeBtn = document.getElementById('themeToggleBtn');
        if (themeBtn) {
            themeBtn.addEventListener('click', () => {
                const next = document.documentElement.classList.contains('light') ? 'dark' : 'light';
                localStorage.setItem(THEME_KEY, next);
                applyTheme(next);
            });
        }

        const menuBtn = document.getElementById('mobileMenuToggle');
        const mobileMenu = document.getElementById('mobileMenuPanel');
        if (menuBtn && mobileMenu) {
            menuBtn.addEventListener('click', () => {
                const isOpen = mobileMenu.classList.toggle('open');
                menuBtn.setAttribute('aria-expanded', String(isOpen));
            });

            mobileMenu.addEventListener('click', (event) => {
                if (event.target?.closest?.('a')) {
                    mobileMenu.classList.remove('open');
                    menuBtn.setAttribute('aria-expanded', 'false');
                }
            });
        }
    }

    document.addEventListener('DOMContentLoaded', init);
})();
