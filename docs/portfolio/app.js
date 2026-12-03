// Abdullahi Osman — Interactive Canvas 2D World, Project Solar System & DevOps Boss Fight (Strict CSP)
(function () {
    const THEME_KEY = 'osman_portfolio_theme_v1';
    const EMAIL = 'abdullahiosman6543@gmail.com';
    const REDUCED_MOTION = Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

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
            { cls: 't-muted', text: '  "roles": ["DevOps", "Cloud", "Full-Stack", "AppSec", "AI-Native SWE"]' },
            { cls: 't-amber', text: '}' }
        ]
    };

    const PROJECTS = {
        subtracker: {
            key: 'subtracker',
            short: 'Sub Tracker',
            color: '#38bdf8',
            orbitRadius: 72,
            speed: 0.011,
            badge: 'Azure VM · Production',
            status: '● LIVE ON AZURE',
            flow: ['Cloudflare', 'Azure VM', 'Laravel'],
            role: 'Cloud · DevOps · Web App',
            title: 'Digital Subscription Tracker',
            desc: 'Live personal finance web application that tracks recurring subscriptions, monitors monthly spend, and eliminates surprise renewals.',
            bullets: [
                'Provisioned and operated on a live Microsoft Azure Virtual Machine behind Cloudflare DNS & HTTPS.',
                'Built with Laravel and relational database persistence for recurring billing cycles and spend analytics.',
                'Hands-on Linux server setup, reverse proxy routing, and production operations.'
            ],
            tags: ['Laravel', 'PHP', 'Azure VM', 'Cloudflare', 'Linux Ops'],
            liveUrl: 'https://mysubshield.me',
            repoUrl: 'https://github.com/osman-builds/digital-subscription-tracker'
        },
        emberbrew: {
            key: 'emberbrew',
            short: 'Ember & Brew',
            color: '#f59e0b',
            orbitRadius: 112,
            speed: 0.008,
            badge: 'Installable Offline PWA',
            status: '● 23/23 PASS',
            flow: ['Offline PWA', 'Strict CSP', 'Laravel 13'],
            role: 'Full-Stack · CI/CD · OWASP',
            title: 'Ember & Brew Café Platform',
            desc: 'Specialty café storefront, Cashier POS, live Kitchen Kanban board, and store analytics with installable offline mobile PWA.',
            bullets: [
                'Laravel 13 + MySQL with many-to-many order pivots, RBAC Policies/Gates, and 23 PHPUnit tests (260 assertions).',
                'Hardened with zero-unsafe-inline strict CSP, OWASP headers, rate-limited checkout, and PII masking.',
                'SHA-pinned GitHub Actions CI/CD, clean SonarCloud quality gate, and Playwright mobile/offline E2E checks.'
            ],
            tags: ['Laravel 13', 'PWA', 'PHPUnit', 'Playwright', 'SonarCloud'],
            liveUrl: 'https://cafe.mysubshield.me',
            repoUrl: 'https://github.com/osman-builds/cafe-order-app'
        },
        byteshield: {
            key: 'byteshield',
            short: 'ByteShield',
            color: '#10b981',
            orbitRadius: 148,
            speed: 0.0055,
            badge: 'Privacy-First Android',
            status: '● ENCRYPTED',
            flow: ['Biometrics', '.NET MAUI', 'Local Vault'],
            role: 'Android · Mobile Security',
            title: 'ByteShield',
            desc: 'Native Android security app built with .NET MAUI safeguarding digital identity via local-first encrypted storage and strict data hygiene.',
            bullets: [
                'Local-first encrypted vault keeping sensitive identity data protected directly on-device.',
                'Biometric authentication integration for fast yet hardened mobile access control.',
                'Engineered in C# with privacy-by-design architecture and clean mobile tooling.'
            ],
            tags: ['C#', '.NET MAUI', 'Android', 'Encryption', 'Biometrics'],
            liveUrl: '',
            repoUrl: 'https://github.com/osman-builds/ByteShield'
        }
    };

    const PROJECT_ORDER = ['subtracker', 'emberbrew', 'byteshield'];

    // ---------------- THEME & NAVIGATION ----------------
    function applyTheme(mode) {
        const isLight = mode === 'light';
        document.documentElement.classList.toggle('light', isLight);
        const label = document.getElementById('themeLabel');
        if (label) {
            label.textContent = isLight ? 'Dark' : 'Light';
        }
    }

    async function copyEmail(button) {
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

    // ---------------- INTERACTIVE TERMINAL ----------------
    let activeTypingTimer = null;

    function buildTerminalLine(entry, withCursor) {
        const p = document.createElement('p');
        p.className = 'term-line';
        if (entry.prefix) {
            const pr = document.createElement('span');
            pr.className = 't-prompt';
            pr.textContent = entry.prefix;
            p.appendChild(pr);
        }
        const sp = document.createElement('span');
        sp.className = entry.cls;
        sp.textContent = entry.text;
        p.appendChild(sp);
        if (withCursor) {
            const cur = document.createElement('span');
            cur.className = 'cursor-blink';
            cur.setAttribute('aria-hidden', 'true');
            p.appendChild(cur);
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

        if (REDUCED_MOTION) {
            lines.forEach((entry, idx) => out.appendChild(buildTerminalLine(entry, idx === lines.length - 1)));
            return;
        }

        let i = 0;
        out.appendChild(buildTerminalLine(lines[0], lines.length === 1));
        i = 1;
        activeTypingTimer = setInterval(() => {
            if (i >= lines.length) {
                clearInterval(activeTypingTimer);
                activeTypingTimer = null;
                return;
            }
            out.appendChild(buildTerminalLine(lines[i], i === lines.length - 1));
            i += 1;
        }, 110);
    }

    // ---------------- CANVAS 1: CYBER-OPS ROOFTOP SKYLINE ----------------
    function initSkylineCanvas() {
        const canvas = document.getElementById('opsCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let w = 900;
        let h = 240;
        const stars = Array.from({ length: 46 }, (_, i) => ({
            x: ((i * 97) % 100) / 100,
            y: ((i * 53) % 58) / 100,
            phase: i * 0.7
        }));
        const buildings = [
            { x: 0.02, bw: 0.08, bh: 0.48, color: '#0f172a' },
            { x: 0.11, bw: 0.07, bh: 0.62, color: '#111c33' },
            { x: 0.19, bw: 0.1, bh: 0.42, color: '#0c1528' },
            { x: 0.31, bw: 0.09, bh: 0.56, color: '#13203b' },
            { x: 0.42, bw: 0.14, bh: 0.36, color: '#16243d', rooftop: true },
            { x: 0.58, bw: 0.09, bh: 0.64, color: '#111d36' },
            { x: 0.69, bw: 0.08, bh: 0.5, color: '#0e192e' },
            { x: 0.79, bw: 0.11, bh: 0.58, color: '#13213c' },
            { x: 0.91, bw: 0.08, bh: 0.44, color: '#0d1629' }
        ];
        const packets = [
            { t: 0.1, speed: 0.004, color: '#38bdf8' },
            { t: 0.45, speed: 0.005, color: '#10b981' },
            { t: 0.78, speed: 0.0045, color: '#f59e0b' }
        ];
        const bursts = [];

        function resize() {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
            w = Math.max(320, Math.round(rect.width));
            h = Math.max(180, Math.round(rect.height));
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        canvas.addEventListener('click', (event) => {
            const rect = canvas.getBoundingClientRect();
            const bx = event.clientX - rect.left;
            const by = event.clientY - rect.top;
            const colors = ['#f59e0b', '#10b981', '#38bdf8'];
            for (let k = 0; k < 14; k += 1) {
                const angle = (Math.PI * 2 * k) / 14;
                const spd = 1.4 + (k % 3) * 0.8;
                bursts.push({
                    x: bx,
                    y: by,
                    vx: Math.cos(angle) * spd,
                    vy: Math.sin(angle) * spd,
                    life: 32,
                    color: colors[k % colors.length]
                });
            }
        });

        let tick = 0;
        function drawFrame() {
            tick += 1;
            const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
            skyGrad.addColorStop(0, '#050814');
            skyGrad.addColorStop(0.65, '#0b1429');
            skyGrad.addColorStop(1, '#151e34');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, w, h);

            // Subtle cyber horizon glow
            const glow = ctx.createRadialGradient(w * 0.5, h * 0.88, 10, w * 0.5, h * 0.88, w * 0.42);
            glow.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
            glow.addColorStop(0.55, 'rgba(16, 185, 129, 0.08)');
            glow.addColorStop(1, 'transparent');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);

            // Twinkling pixel stars
            stars.forEach((s) => {
                const alpha = 0.35 + 0.55 * Math.abs(Math.sin(tick * 0.03 + s.phase));
                ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
                ctx.fillRect(Math.round(s.x * w), Math.round(s.y * h), 2, 2);
            });

            // Orbiting telemetry arc connecting Edge -> Azure VM -> Vault
            const n1 = { x: w * 0.14, y: h * 0.36 };
            const n2 = { x: w * 0.49, y: h * 0.24 };
            const n3 = { x: w * 0.84, y: h * 0.36 };
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(n1.x, n1.y);
            ctx.quadraticCurveTo(w * 0.32, h * 0.14, n2.x, n2.y);
            ctx.quadraticCurveTo(w * 0.67, h * 0.14, n3.x, n3.y);
            ctx.stroke();
            ctx.setLineDash([]);

            // Node badges
            [
                { pt: n1, label: 'EDGE TLS', col: '#38bdf8' },
                { pt: n2, label: 'AZURE VM', col: '#f59e0b' },
                { pt: n3, label: 'APPSEC', col: '#10b981' }
            ].forEach((node) => {
                ctx.fillStyle = node.col;
                ctx.fillRect(node.pt.x - 4, node.pt.y - 4, 8, 8);
                ctx.fillStyle = '#cbd5e1';
                ctx.font = '700 10px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText(node.label, node.pt.x, node.pt.y - 10);
            });

            // Flying telemetry packets
            packets.forEach((pkt) => {
                pkt.t = (pkt.t + pkt.speed) % 1;
                const px = n1.x + (n3.x - n1.x) * pkt.t;
                const arc = Math.sin(pkt.t * Math.PI) * (h * 0.16);
                const py = n1.y - arc;
                ctx.fillStyle = pkt.color;
                ctx.fillRect(px - 3, py - 3, 6, 6);
            });

            // Pixel skyline buildings + glowing server windows
            buildings.forEach((b, bi) => {
                const bx = Math.round(b.x * w);
                const bw = Math.round(b.bw * w);
                const bh = Math.round(b.bh * h);
                const by = h - bh;
                ctx.fillStyle = b.color;
                ctx.fillRect(bx, by, bw, bh);
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
                ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

                // Blinking server LEDs / lit windows
                for (let row = by + 10; row < h - 10; row += 14) {
                    for (let col = bx + 8; col < bx + bw - 10; col += 12) {
                        const seed = (bi * 17 + row + col) % 11;
                        if (seed < 4) {
                            const blink = (seed === 0 && (Math.floor(tick / 25) + bi) % 2 === 0);
                            ctx.fillStyle = blink ? '#10b981' : 'rgba(245, 158, 11, 0.45)';
                            ctx.fillRect(col, row, 5, 4);
                        }
                    }
                }

                // Rooftop developer desk & animated pixel engineer!
                if (b.rooftop) {
                    const deskX = bx + Math.round(bw * 0.22);
                    const deskY = by - 12;
                    // Desk & glowing monitor
                    ctx.fillStyle = '#334155';
                    ctx.fillRect(deskX, deskY + 8, 42, 4);
                    ctx.fillStyle = '#38bdf8';
                    ctx.fillRect(deskX + 24, deskY - 2, 14, 10);
                    ctx.fillStyle = '#e0f2fe';
                    ctx.fillRect(deskX + 26, deskY, 10, 6);
                    // Pixel engineer head & torso (subtle typing bob)
                    const bob = Math.floor(tick / 18) % 2;
                    ctx.fillStyle = '#fbbf24';
                    ctx.fillRect(deskX + 8, deskY - 8 + bob, 8, 8);
                    ctx.fillStyle = '#10b981';
                    ctx.fillRect(deskX + 6, deskY + bob, 12, 10 - bob);
                }
            });

            // Click telemetry bursts
            for (let i = bursts.length - 1; i >= 0; i -= 1) {
                const p = bursts[i];
                p.x += p.vx;
                p.y += p.vy;
                p.life -= 1;
                if (p.life <= 0) {
                    bursts.splice(i, 1);
                } else {
                    ctx.fillStyle = p.color;
                    ctx.globalAlpha = p.life / 32;
                    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
                    ctx.globalAlpha = 1;
                }
            }

            if (!REDUCED_MOTION) {
                globalThis.requestAnimationFrame(drawFrame);
            }
        }

        resize();
        globalThis.addEventListener('resize', resize);
        drawFrame();
    }

    // ---------------- CANVAS 2: PROJECT SOLAR SYSTEM ----------------
    function renderProjectInspector(projectKey) {
        const panel = document.getElementById('projectInspector');
        if (!panel) return;
        const proj = PROJECTS[projectKey] || PROJECTS.subtracker;

        document.querySelectorAll('.planet-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.project === proj.key);
        });

        panel.textContent = '';

        // Mini Architecture Strip
        const arch = document.createElement('div');
        arch.className = 'arch-preview font-mono';
        const bar = document.createElement('div');
        bar.className = 'arch-bar';
        const leftSpan = document.createElement('span');
        leftSpan.textContent = proj.badge.toUpperCase();
        const rightSpan = document.createElement('span');
        rightSpan.className = 't-ok';
        rightSpan.textContent = proj.status;
        bar.append(leftSpan, rightSpan);

        const flow = document.createElement('div');
        flow.className = 'arch-flow';
        proj.flow.forEach((step, idx) => {
            const box = document.createElement('span');
            box.className = 'arch-box';
            box.textContent = step;
            flow.appendChild(box);
            if (idx < proj.flow.length - 1) {
                const arrow = document.createElement('span');
                arrow.className = 'arch-arrow';
                arrow.textContent = '→';
                flow.appendChild(arrow);
            }
        });
        arch.append(bar, flow);
        panel.appendChild(arch);

        // Role + Title
        const roleEl = document.createElement('div');
        roleEl.className = 'role-kicker font-mono';
        roleEl.textContent = proj.role;
        const titleEl = document.createElement('h3');
        titleEl.textContent = proj.title;
        const descEl = document.createElement('p');
        descEl.textContent = proj.desc;
        panel.append(roleEl, titleEl, descEl);

        // Bullet list
        const ul = document.createElement('ul');
        ul.className = 'project-list';
        proj.bullets.forEach((b) => {
            const li = document.createElement('li');
            li.textContent = b;
            ul.appendChild(li);
        });
        panel.appendChild(ul);

        // Tech Tags
        const tagsWrap = document.createElement('div');
        tagsWrap.className = 'tags';
        proj.tags.forEach((t) => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.textContent = t;
            tagsWrap.appendChild(span);
        });
        panel.appendChild(tagsWrap);

        // Action Links
        const actions = document.createElement('div');
        actions.className = proj.liveUrl ? 'project-actions' : 'project-actions single';
        if (proj.liveUrl) {
            const liveLink = document.createElement('a');
            liveLink.href = proj.liveUrl;
            liveLink.target = '_blank';
            liveLink.rel = 'noopener';
            liveLink.className = 'btn btn-primary btn-sm';
            liveLink.textContent = 'Launch Live App ↗';
            actions.appendChild(liveLink);
        }
        const repoLink = document.createElement('a');
        repoLink.href = proj.repoUrl;
        repoLink.target = '_blank';
        repoLink.rel = 'noopener';
        repoLink.className = 'btn btn-secondary btn-sm';
        repoLink.textContent = proj.liveUrl ? 'GitHub Repo' : 'Inspect Source on GitHub ↗';
        actions.appendChild(repoLink);
        panel.appendChild(actions);
    }

    function initSolarSystem() {
        const canvas = document.getElementById('orbitCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let selectedKey = 'subtracker';
        const angles = { subtracker: 0.4, emberbrew: 2.5, byteshield: 4.5 };
        let planetCoords = [];
        let w = 480;
        let h = 320;

        function resize() {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
            w = Math.max(280, Math.round(rect.width));
            h = Math.max(260, Math.round(rect.height));
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function selectProject(key) {
            selectedKey = key;
            renderProjectInspector(key);
            if (REDUCED_MOTION) drawOrbit();
        }

        document.querySelectorAll('.planet-btn').forEach((btn) => {
            btn.addEventListener('click', () => selectProject(btn.dataset.project));
        });

        canvas.addEventListener('click', (event) => {
            const rect = canvas.getBoundingClientRect();
            const mx = event.clientX - rect.left;
            const my = event.clientY - rect.top;
            let bestKey = null;
            let bestDist = 42;
            planetCoords.forEach((p) => {
                const dist = Math.hypot(mx - p.x, my - p.y);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestKey = p.key;
                }
            });
            if (bestKey) selectProject(bestKey);
        });

        function drawOrbit() {
            ctx.fillStyle = '#070b15';
            ctx.fillRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2;
            const scale = Math.min(w, h) / 340;

            // Central Agentic AI Core
            const sunGlow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 48 * scale);
            sunGlow.addColorStop(0, 'rgba(245, 158, 11, 0.95)');
            sunGlow.addColorStop(0.45, 'rgba(16, 185, 129, 0.35)');
            sunGlow.addColorStop(1, 'transparent');
            ctx.fillStyle = sunGlow;
            ctx.beginPath();
            ctx.arc(cx, cy, 48 * scale, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.arc(cx, cy, 18 * scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#070b15';
            ctx.font = '800 9px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('AI CORE', cx, cy);

            planetCoords = [];
            PROJECT_ORDER.forEach((key) => {
                const p = PROJECTS[key];
                const isSelected = key === selectedKey;
                if (!REDUCED_MOTION) {
                    angles[key] += isSelected ? p.speed * 0.45 : p.speed;
                }
                const r = p.orbitRadius * scale;

                // Orbit ring
                ctx.strokeStyle = isSelected ? p.color : 'rgba(148, 163, 184, 0.18)';
                ctx.lineWidth = isSelected ? 2 : 1;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.stroke();

                const px = cx + Math.cos(angles[key]) * r;
                const py = cy + Math.sin(angles[key]) * r;
                const pr = (isSelected ? 14 : 11) * scale;
                planetCoords.push({ key, x: px, y: py });

                // Planet glow
                if (isSelected) {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
                    ctx.beginPath();
                    ctx.arc(px, py, pr + 7, 0, Math.PI * 2);
                    ctx.fill();
                }

                // Planet body
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(px, py, pr, 0, Math.PI * 2);
                ctx.fill();

                // Label
                ctx.fillStyle = isSelected ? '#ffffff' : '#94a3b8';
                ctx.font = isSelected ? '700 11px "JetBrains Mono", monospace' : '600 10px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                ctx.fillText(p.short, px, py + pr + 5);
            });

            if (!REDUCED_MOTION) {
                globalThis.requestAnimationFrame(drawOrbit);
            }
        }

        resize();
        globalThis.addEventListener('resize', resize);
        renderProjectInspector(selectedKey);
        drawOrbit();
    }

    // ---------------- CANVAS 3: PLAYABLE DEVOPS BOSS FIGHT ----------------
    function initBossBattle() {
        const canvas = document.getElementById('bossCanvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const state = {
            prodHp: 100,
            bossHp: 120,
            maxBossHp: 120,
            wins: 0,
            busy: false,
            over: false,
            hitFlash: 0,
            shake: 0,
            floaters: [],
            confetti: []
        };

        const MOVES = {
            ai: { label: 'Agentic AI Patch', min: 24, max: 32, heal: 0, color: '#f59e0b' },
            csp: { label: 'Strict CSP Shield', min: 14, max: 20, heal: 22, color: '#10b981' },
            tests: { label: 'PHPUnit + Playwright', min: 20, max: 42, heal: 0, color: '#38bdf8' },
            deploy: { label: 'Azure CI/CD Blast', min: 30, max: 38, heal: 0, color: '#fb923c' }
        };

        const BOSS_ATTACKS = [
            { name: 'XSS Injection', dmg: 16 },
            { name: 'Unpinned Action Supply Chain Hit', dmg: 18 },
            { name: '3AM Memory Leak', dmg: 15 },
            { name: 'Scope Creep Surge', dmg: 14 }
        ];

        function secureRandom() {
            const buf = new Uint32Array(1);
            globalThis.crypto.getRandomValues(buf);
            return buf[0] / 0x100000000;
        }

        function randInt(min, max) {
            return Math.floor(secureRandom() * (max - min + 1)) + min;
        }

        function setLog(text) {
            const log = document.getElementById('battleLog');
            if (log) log.textContent = text;
        }

        function updateBars() {
            const prodBar = document.getElementById('prodHpBar');
            const bossBar = document.getElementById('bossHpBar');
            const prodTxt = document.getElementById('prodHpText');
            const bossTxt = document.getElementById('bossHpText');
            const statusTag = document.getElementById('bossStatusTag');
            const scoreEl = document.getElementById('battleScore');

            if (prodBar) prodBar.style.width = `${Math.max(0, state.prodHp)}%`;
            if (bossBar) bossBar.style.width = `${Math.max(0, Math.round((state.bossHp / state.maxBossHp) * 100))}%`;
            if (prodTxt) prodTxt.textContent = `${state.prodHp} / 100`;
            if (bossTxt) bossTxt.textContent = `${state.bossHp} / ${state.maxBossHp}`;
            if (statusTag) {
                statusTag.textContent = state.bossHp <= 0
                    ? '✓ PROD DEPLOYED · 0 VULNS!'
                    : `● PROD UPTIME: ${state.prodHp}%`;
            }
            if (scoreEl) scoreEl.textContent = `Deploys Won: ${state.wins}`;

            document.querySelectorAll('.move-btn').forEach((btn) => {
                btn.disabled = state.busy || state.over;
            });
        }

        function spawnConfetti(w, h) {
            const colors = ['#f59e0b', '#10b981', '#38bdf8', '#fb7185'];
            for (let i = 0; i < 36; i += 1) {
                state.confetti.push({
                    x: w * 0.5,
                    y: h * 0.45,
                    vx: (secureRandom() - 0.5) * 7,
                    vy: -secureRandom() * 6 - 1,
                    color: colors[i % colors.length],
                    life: 70
                });
            }
        }

        function performMove(moveKey) {
            if (state.busy || state.over) return;
            const move = MOVES[moveKey];
            if (!move) return;

            state.busy = true;
            const dmg = randInt(move.min, move.max);
            state.bossHp = Math.max(0, state.bossHp - dmg);
            state.hitFlash = 14;
            state.shake = 10;
            state.floaters.push({ text: `-${dmg}`, color: move.color, x: 0.54, y: 0.34, life: 40 });

            let msg = `> You used ${move.label} for ${dmg} dmg!`;
            if (move.heal > 0) {
                state.prodHp = Math.min(100, state.prodHp + move.heal);
                state.floaters.push({ text: `+${move.heal} HP`, color: '#10b981', x: 0.24, y: 0.52, life: 40 });
                msg += ` Hardened CSP restored +${move.heal}% uptime.`;
            }

            if (state.bossHp <= 0) {
                state.over = true;
                state.busy = false;
                state.wins += 1;
                spawnConfetti(canvas.clientWidth || 400, canvas.clientHeight || 220);
                setLog('> VICTORY! VULN-HYDRA defeated — 0 vulnerabilities, deployed cleanly to Azure! (Available May–Aug 2027!)');
                updateBars();
                return;
            }

            setLog(msg);
            updateBars();

            setTimeout(() => {
                const atk = BOSS_ATTACKS[randInt(0, BOSS_ATTACKS.length - 1)];
                state.prodHp = Math.max(0, state.prodHp - atk.dmg);
                state.floaters.push({ text: `-${atk.dmg}`, color: '#fb7185', x: 0.24, y: 0.48, life: 40 });
                if (state.prodHp <= 0) {
                    state.over = true;
                    setLog(`> VULN-HYDRA struck with ${atk.name} (-${atk.dmg})! Prod rolled back — hit Reset Battle for a rematch.`);
                } else {
                    setLog(`${msg}\n> VULN-HYDRA counters with ${atk.name} (-${atk.dmg}% uptime)!`);
                }
                state.busy = false;
                updateBars();
            }, 460);
        }

        function resetBattle() {
            state.prodHp = 100;
            state.bossHp = state.maxBossHp;
            state.busy = false;
            state.over = false;
            state.hitFlash = 0;
            state.shake = 0;
            state.confetti = [];
            setLog('> VULN-HYDRA blocks the May 2027 release pipeline! Pick an engineering move to deploy cleanly.');
            updateBars();
        }

        document.querySelectorAll('.move-btn').forEach((btn) => {
            btn.addEventListener('click', () => performMove(btn.dataset.move));
        });
        document.getElementById('resetBossBtn')?.addEventListener('click', resetBattle);

        let w = 420;
        let h = 230;
        let tick = 0;

        function resize() {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
            w = Math.max(280, Math.round(rect.width));
            h = Math.max(200, Math.round(rect.height));
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function drawArena() {
            tick += 1;
            ctx.fillStyle = '#050811';
            ctx.fillRect(0, 0, w, h);

            // Retro arena floor grid
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
            ctx.lineWidth = 1;
            for (let y = h * 0.68; y < h; y += 16) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
                ctx.stroke();
            }

            // Engineer Shield Avatar (left side)
            const ex = w * 0.2;
            const ey = h * 0.56 + (REDUCED_MOTION ? 0 : Math.sin(tick * 0.08) * 3);
            ctx.fillStyle = '#10b981';
            ctx.fillRect(ex - 12, ey, 24, 28);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(ex - 9, ey - 14, 18, 14);
            ctx.fillStyle = '#050811';
            ctx.fillRect(ex + 1, ey - 10, 5, 4);
            // Shield aura
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
            ctx.lineWidth = 2;
            ctx.strokeRect(ex + 15, ey - 2, 7, 26);

            // Pixel-Art VULN-HYDRA Boss (right side)
            let shakeX = 0;
            if (state.shake > 0) {
                shakeX = state.shake % 2 === 0 ? 6 : -6;
                state.shake -= 1;
            }
            if (state.hitFlash > 0) state.hitFlash -= 1;

            const bx = w * 0.66 + shakeX;
            const by = h * 0.34 + (REDUCED_MOTION ? 0 : Math.sin(tick * 0.06) * 5);

            if (state.bossHp > 0) {
                const bodyCol = state.hitFlash > 0 ? '#ffffff' : '#e11d48';
                const accentCol = state.hitFlash > 0 ? '#fde047' : '#9f1239';
                // 3 Hydra Heads + Pixel Torso
                ctx.fillStyle = accentCol;
                ctx.fillRect(bx - 34, by + 16, 68, 42);
                ctx.fillStyle = bodyCol;
                ctx.fillRect(bx - 42, by - 4, 22, 22);
                ctx.fillRect(bx - 12, by - 16, 26, 26);
                ctx.fillRect(bx + 20, by - 4, 22, 22);
                // Glowing eyes
                ctx.fillStyle = '#fde047';
                ctx.fillRect(bx - 36, by + 2, 5, 5);
                ctx.fillRect(bx - 5, by - 8, 6, 6);
                ctx.fillRect(bx + 26, by + 2, 5, 5);
                // Boss label
                ctx.fillStyle = '#fb7185';
                ctx.font = '700 10px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText('VULN-HYDRA', bx, by + 74);
            } else {
                ctx.fillStyle = '#34d399';
                ctx.font = '800 14px "JetBrains Mono", monospace';
                ctx.textAlign = 'center';
                ctx.fillText('✓ SHIPPED TO PROD!', w * 0.56, h * 0.44);
                ctx.fillStyle = '#fbbf24';
                ctx.font = '700 11px "JetBrains Mono", monospace';
                ctx.fillText('0 VULNS · MAY–AUG 2027 READY', w * 0.56, h * 0.56);
            }

            // Floating damage/heal popups
            for (let i = state.floaters.length - 1; i >= 0; i -= 1) {
                const f = state.floaters[i];
                f.y -= 0.005;
                f.life -= 1;
                if (f.life <= 0) {
                    state.floaters.splice(i, 1);
                } else {
                    ctx.fillStyle = f.color;
                    ctx.font = '800 13px "JetBrains Mono", monospace';
                    ctx.textAlign = 'center';
                    ctx.fillText(f.text, w * f.x, h * f.y);
                }
            }

            // Victory confetti
            for (let i = state.confetti.length - 1; i >= 0; i -= 1) {
                const c = state.confetti[i];
                c.x += c.vx;
                c.y += c.vy;
                c.vy += 0.18;
                c.life -= 1;
                if (c.life <= 0) {
                    state.confetti.splice(i, 1);
                } else {
                    ctx.fillStyle = c.color;
                    ctx.fillRect(c.x, c.y, 5, 5);
                }
            }

            if (!REDUCED_MOTION) {
                globalThis.requestAnimationFrame(drawArena);
            }
        }

        resize();
        globalThis.addEventListener('resize', resize);
        updateBars();
        drawArena();
    }

    // ---------------- PIPELINE PULSE ----------------
    function startPipelinePulse() {
        if (REDUCED_MOTION) return;
        const nodes = [...document.querySelectorAll('#pipelineTrack .pipe-node')];
        if (!nodes.length) return;
        let current = 0;
        setInterval(() => {
            nodes.forEach((n, i) => n.classList.toggle('active-step', i === current));
            current = (current + 1) % nodes.length;
        }, 2100);
    }

    // ---------------- INIT ----------------
    function init() {
        applyTheme(localStorage.getItem(THEME_KEY) || 'dark');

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
                    void copyEmail(btn);
                });
            }
        });

        renderTerminal('profile');
        initSkylineCanvas();
        initSolarSystem();
        initBossBattle();
        startPipelinePulse();
    }

    document.addEventListener('DOMContentLoaded', init);
})();
