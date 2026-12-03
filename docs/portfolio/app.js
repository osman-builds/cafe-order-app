// Abdullahi Osman — Interactive Terminal, Pipeline & Theme Engine (Strict CSP)
(function () {
    const THEME_KEY = 'osman_portfolio_theme_v1';
    const EMAIL = 'abdullahiosman6543@gmail.com';

    const TERMINAL_VIEWS = {
        profile: [
            { cls: 't-cmd', prefix: '$ ', text: 'whoami --verbose' },
            { cls: 't-amber', text: 'Abdullahi Osman — AI-Native Systems & DevOps Engineer' },
            { cls: 't-muted', text: 'Education : Final-Year B.Sc. Software Engineering @ UNITEN (1 sem left)' },
            { cls: 't-ok', text: 'Seeking   : 12-Week Internship (May – August 2027)' },
            { cls: 't-sky', text: 'Focus     : Web Apps · Azure DevOps · CI/CD · OWASP AppSec · Agentic AI' },
            { cls: 't-muted', text: 'Mindset   : Ship real systems, automate tests, harden security.' }
        ],
        deploy: [
            { cls: 't-cmd', prefix: '$ ', text: './ship.sh --verify --deploy' },
            { cls: 't-sky', text: '[1/4] Azure VM + Cloudflare TLS -> https://mysubshield.me (200 OK)' },
            { cls: 't-sky', text: '[2/4] GitHub Actions (SHA-pinned) -> https://cafe.mysubshield.me (200 OK)' },
            { cls: 't-ok', text: '[3/4] PHPUnit feature suite -> 23 passed, 260 assertions' },
            { cls: 't-ok', text: '[4/4] Playwright mobile + offline PWA -> 9/9 passed, 0 overflow' },
            { cls: 't-amber', text: 'READY: All production endpoints healthy.' }
        ],
        security: [
            { cls: 't-cmd', prefix: '$ ', text: 'audit --owasp --csp --sonar' },
            { cls: 't-ok', text: '✓ Content-Security-Policy : strict (0 unsafe-inline)' },
            { cls: 't-ok', text: '✓ Authorization           : Laravel Policies & Gates (403 enforced)' },
            { cls: 't-ok', text: '✓ Mobile Vault (Android)  : .NET MAUI local encryption + biometrics' },
            { cls: 't-ok', text: '✓ Supply Chain & Static   : SHA-pinned Actions · SRI · SonarCloud clean' },
            { cls: 't-muted', text: 'Result: Security-first by default.' }
        ],
        contact: [
            { cls: 't-cmd', prefix: '$ ', text: 'cat contact.json' },
            { cls: 't-amber', text: '{' },
            { cls: 't-sky', text: '  "email": "abdullahiosman6543@gmail.com",' },
            { cls: 't-sky', text: '  "github": "https://github.com/osman-builds",' },
            { cls: 't-ok', text: '  "internship_window": "May – August 2027 (12 weeks)",' },
            { cls: 't-muted', text: '  "roles": ["DevOps", "Full-Stack", "Cloud", "AppSec", "AI-Native SWE"]' },
            { cls: 't-amber', text: '}' }
        ]
    };

    let activeTypingTimer = null;

    function applyTheme(mode) {
        const isLight = mode === 'light';
        document.documentElement.classList.toggle('light', isLight);
        const label = document.getElementById('themeLabel');
        if (label) {
            label.textContent = isLight ? 'Dark' : 'Light';
        }
    }

    function createLineElement(entry, withCursor) {
        const p = document.createElement('p');
        p.className = 'term-line';
        if (entry.prefix) {
            const promptSpan = document.createElement('span');
            promptSpan.className = 't-prompt';
            promptSpan.textContent = entry.prefix;
            p.appendChild(promptSpan);
        }
        const textSpan = document.createElement('span');
        textSpan.className = entry.cls;
        textSpan.textContent = entry.text;
        p.appendChild(textSpan);

        if (withCursor) {
            const cursor = document.createElement('span');
            cursor.className = 'cursor-blink';
            cursor.setAttribute('aria-hidden', 'true');
            p.appendChild(cursor);
        }
        return p;
    }

    function renderTerminal(viewKey) {
        const out = document.getElementById('terminalOutput');
        if (!out) return;
        const lines = TERMINAL_VIEWS[viewKey] || TERMINAL_VIEWS.profile;

        if (activeTypingTimer) {
            clearInterval(activeTypingTimer);
            activeTypingTimer = null;
        }

        document.querySelectorAll('.term-tab').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.term === viewKey);
        });

        out.textContent = '';
        const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) {
            lines.forEach((entry, idx) => {
                out.appendChild(createLineElement(entry, idx === lines.length - 1));
            });
            return;
        }

        let index = 0;
        out.appendChild(createLineElement(lines[0], lines.length === 1));
        index = 1;

        activeTypingTimer = setInterval(() => {
            if (index >= lines.length) {
                clearInterval(activeTypingTimer);
                activeTypingTimer = null;
                return;
            }
            out.appendChild(createLineElement(lines[index], index === lines.length - 1));
            index += 1;
        }, 120);
    }

    function startPipelinePulse() {
        const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) return;
        const nodes = [...document.querySelectorAll('#pipelineTrack .pipe-node')];
        if (!nodes.length) return;
        let current = 0;
        setInterval(() => {
            nodes.forEach((n, i) => n.classList.toggle('active-step', i === current));
            current = (current + 1) % nodes.length;
        }, 2100);
    }

    function initScrollReveal() {
        const items = document.querySelectorAll('.reveal');
        const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion || !('IntersectionObserver' in globalThis)) {
            items.forEach((el) => el.classList.add('visible'));
            return;
        }
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        items.forEach((el) => observer.observe(el));
    }

    async function copyEmailToClipboard(button) {
        const original = button.textContent;
        try {
            await globalThis.navigator.clipboard.writeText(EMAIL);
            button.textContent = 'Copied ✓';
        } catch {
            button.textContent = EMAIL;
        }
        setTimeout(() => {
            button.textContent = original;
        }, 2000);
    }

    function init() {
        const saved = localStorage.getItem(THEME_KEY) || 'dark';
        applyTheme(saved);

        document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
            const next = document.documentElement.classList.contains('light') ? 'dark' : 'light';
            localStorage.setItem(THEME_KEY, next);
            applyTheme(next);
        });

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

        document.querySelectorAll('.term-tab').forEach((btn) => {
            btn.addEventListener('click', () => renderTerminal(btn.dataset.term));
        });

        ['copyEmailHero', 'copyEmailFooter'].forEach((id) => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', () => {
                    void copyEmailToClipboard(btn);
                });
            }
        });

        renderTerminal('profile');
        startPipelinePulse();
        initScrollReveal();
    }

    document.addEventListener('DOMContentLoaded', init);
})();
