/**
 * NEXGOLD CORE SCRIPT v3.2
 * Organização: init → MegaMenu → Navbar →
 * Cursor → Canvas → Chat → Auth → GSAP → Form
 */

const API_BASE = (
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === 'localhost' ||
    window.location.protocol === 'file:'
) ? 'http://127.0.0.1:3001' : window.location.origin;

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initMegaMenu();
    initCustomCursor();
    initCanvasBackground();
    initAIChat();
    initGSAP();
    initAuthState();
    initFormHandling();
    initHubModal();
});

/* =========================================
   MEGA MENU
   
   O painel fica DENTRO do <nav>, então o
   mouse nunca "sai" do nav quando vai para
   o painel. Fechamento acontece só quando:
   - Clica no backdrop
   - Pressiona ESC
   - Clica em qualquer mega-link
   - Clica num trigger já aberto (toggle)
========================================= */
function initMegaMenu() {
    const navbar   = document.getElementById('navbar');
    const panel    = document.getElementById('mega-menu-panel');
    const backdrop = document.getElementById('mega-backdrop');
    const triggers = document.querySelectorAll('.nav-item-mega[data-mega]');

    if (!panel || !backdrop) return;

    const contentIds = {
        'quem-somos': 'mega-quem-somos',
        'services':   'mega-services',
        'resultados': 'mega-resultados',
    };

    let activeKey = null;

    function openMenu(key) {
        // Desativa conteúdo anterior
        Object.values(contentIds).forEach(id => {
            document.getElementById(id)?.classList.remove('is-active');
        });
        triggers.forEach(t => t.classList.remove('is-open'));

        // Ativa novo conteúdo
        document.getElementById(contentIds[key])?.classList.add('is-active');
        document.querySelector(`[data-mega="${key}"]`)?.classList.add('is-open');

        panel.classList.add('is-open');
        backdrop.classList.add('is-visible');
        navbar?.classList.add('mega-open');

        activeKey = key;
    }

    function closeMenu() {
        Object.values(contentIds).forEach(id => {
            document.getElementById(id)?.classList.remove('is-active');
        });
        triggers.forEach(t => t.classList.remove('is-open'));

        panel.classList.remove('is-open');
        backdrop.classList.remove('is-visible');
        navbar?.classList.remove('mega-open');

        activeKey = null;
    }

    // Toggle ao clicar no trigger
    triggers.forEach(trigger => {
        trigger.querySelector('.nav-mega-trigger')?.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            const key = trigger.dataset.mega;
            activeKey === key ? closeMenu() : openMenu(key);
        });
    });

    // Fechar ao clicar no backdrop
    backdrop.addEventListener('click', closeMenu);

    // Fechar com ESC
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && activeKey) closeMenu();
    });

    // Fechar ao clicar em qualquer mega-link (para navegar)
    panel.querySelectorAll('.mega-link').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Fechar quando o mouse sai do navbar completo
    // (o painel está DENTRO do nav, então isso só dispara
    //  quando o cursor sai da área total do nav+painel)
    navbar?.addEventListener('mouseleave', closeMenu);
}

/* =========================================
   MEGA HUB MODAL
========================================= */
function initHubModal() {
    const hubData = {
        saas: {
            title: 'SaaS Architecture V3',
            code: 'import { CloudSystem } from "@nexgold/core";\n\nconst cluster = new CloudSystem({\n  nodes: 1024,\n  autoScale: true,\n  redundancy: "MULTI_REGION"\n});\n\nawait cluster.deploy();',
            ui: `<div style="padding:20px;text-align:center;">
                    <div style="font-size:3rem;color:#D4AF37;margin-bottom:15px;"><i class="fa-solid fa-server"></i></div>
                    <h3 style="color:#fff;margin-bottom:10px;">99.99% Uptime SLA</h3>
                    <div style="background:rgba(0,255,136,0.1);color:#00ff88;padding:10px;border-radius:8px;">Sistema Estável e Escalando</div>
                 </div>`
        },
        ecommerce: {
            title: 'E-commerce Checkout',
            code: 'import { VegasCheckout } from "@nexgold/payments";\n\nconst cart = VegasCheckout.init({\n  upsell: true,\n  oneClickBuy: true,\n  gateway: "Stripe_VIP"\n});\n\ncart.on("purchase", (usd) => {\n  firePixels();\n});',
            ui: `<div style="padding:20px;text-align:center;">
                    <h3 style="color:#fff;margin-bottom:20px;">Cart: Tênis Premium V3</h3>
                    <button style="width:100%;padding:15px;background:#00C851;border:none;border-radius:8px;color:#fff;font-weight:bold;cursor:pointer;">Finalizar Compra — R$990</button>
                 </div>`
        },
        crm: {
            title: 'CRM Dashboard',
            code: 'function calcLTV(client) {\n  const mrr   = client.monthly;\n  const churn = client.churnRate;\n  return (mrr / churn) * 1.5;\n}\n\n// Rendering Real-time Graph',
            ui: `<div style="padding:20px;">
                    <h3 style="color:#fff;margin-bottom:15px;">Active Leads</h3>
                    <div style="height:10px;background:#333;border-radius:5px;margin-bottom:10px;">
                        <div style="height:100%;background:#D4AF37;width:85%;border-radius:5px;"></div>
                    </div>
                    <p style="color:#ccc;font-size:.8rem;">Conversion Rate: 8.5%</p>
                 </div>`
        },
        trafego: {
            title: 'Tráfego Pago AI',
            code: 'const ads = await MetaAdManager.connect();\n\nif (ads.CPA > target) {\n  killAd();\n} else {\n  scaleBudget(200);\n}',
            ui: `<div style="padding:20px;text-align:center;">
                    <div style="font-size:3rem;color:#00ff88;margin-bottom:15px;"><i class="fa-solid fa-rocket"></i></div>
                    <h3 style="color:#fff;margin-bottom:10px;">ROAS Atual: 4.8x</h3>
                    <div style="background:rgba(255,255,255,0.05);padding:10px;border-radius:8px;color:#ccc;">Escalando Orçamento...</div>
                 </div>`
        }
    };

    window.openHubModal = function(type) {
        const data    = hubData[type];
        const modal   = document.getElementById('tech-modal');
        const codeEl  = document.getElementById('live-code-content');
        const uiEl    = document.getElementById('live-ui-content');
        const titleEl = document.getElementById('modal-title-text');

        if (!modal || !data) return;

        titleEl.textContent = data.title;
        codeEl.textContent  = '';
        uiEl.innerHTML      = '';
        uiEl.classList.remove('fade-in');
        modal.classList.add('active');

        // Efeito digitador
        let i = 0;
        function type() {
            if (i < data.code.length) {
                codeEl.textContent += data.code[i++];
                setTimeout(type, 14);
            } else {
                uiEl.innerHTML = data.ui;
                // forçar reflow para a transição funcionar
                requestAnimationFrame(() => uiEl.classList.add('fade-in'));
            }
        }
        type();
    };

    window.closeHubModal = function() {
        const modal  = document.getElementById('tech-modal');
        const codeEl = document.getElementById('live-code-content');
        const uiEl   = document.getElementById('live-ui-content');
        modal?.classList.remove('active');
        if (codeEl) codeEl.textContent = '';
        if (uiEl)   { uiEl.innerHTML = ''; uiEl.classList.remove('fade-in'); }
    };

    // Fechar com ESC ou clique no overlay
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') window.closeHubModal();
    });
    document.getElementById('tech-modal')?.addEventListener('click', e => {
        if (e.target === e.currentTarget) window.closeHubModal();
    });
}

/* =========================================
   NAVBAR — scroll state
========================================= */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }, { passive: true });
}

/* =========================================
   CURSOR PERSONALIZADO
========================================= */
function initCustomCursor() {
    const dot     = document.querySelector('[data-cursor-dot]');
    const outline = document.querySelector('[data-cursor-outline]');
    if (!dot || !outline) return;
    if (window.matchMedia('(pointer: coarse)').matches) {
        dot.style.display = outline.style.display = 'none';
        return;
    }
    window.addEventListener('mousemove', e => {
        dot.style.left = outline.style.left = `${e.clientX}px`;
        dot.style.top  = outline.style.top  = `${e.clientY}px`;
    });
}

/* =========================================
   BACKGROUND CANVAS (partículas)
========================================= */
function initCanvasBackground() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let w, h, particles = [];

    function resize() {
        w = canvas.width  = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x  = Math.random() * w;
            this.y  = Math.random() * h;
            this.vx = (Math.random() - .5) * .4;
            this.vy = (Math.random() - .5) * .4;
            this.r  = Math.random() * 1.5;
        }
        update() {
            this.x += this.vx; this.y += this.vy;
            if (this.x < 0 || this.x > w) this.vx *= -1;
            if (this.y < 0 || this.y > h) this.vy *= -1;
        }
        draw() {
            ctx.fillStyle = 'rgba(212,175,55,0.4)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    window.addEventListener('resize', resize, { passive: true });
    resize();
    for (let i = 0; i < 60; i++) particles.push(new Particle());

    (function animate() {
        ctx.clearRect(0, 0, w, h);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    })();
}

/* =========================================
   CHAT IA (SIDE DRAWER)
========================================= */
function initAIChat() {
    const widget     = document.getElementById('ia-chat-widget');
    const modal      = document.getElementById('chat-modal');
    const closeBtn   = document.getElementById('close-chat');
    const input      = document.getElementById('chat-input');
    const sendBtn    = document.getElementById('send-chat-btn');
    const msgBox     = document.getElementById('chat-messages');

    if (!widget || !modal) return;

    widget.addEventListener('click', () => {
        modal.classList.add('active');
        input?.focus();
        const badge = widget.querySelector('.chat-badge');
        if (badge) badge.style.display = 'none';
    });

    closeBtn?.addEventListener('click', () => modal.classList.remove('active'));

    input?.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = this.scrollHeight + 'px';
    });

    input?.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send(input.value);
        }
    });
    sendBtn?.addEventListener('click', () => send(input.value));

    async function send(text) {
        if (!text?.trim()) return;
        appendMsg('user', text);
        input.value = '';
        input.style.height = 'auto';

        try {
            const res  = await fetch(`${API_BASE}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ message: text })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                appendMsg('bot', data.reply);
            } else if (res.status === 401 || res.status === 403) {
                appendMsg('bot', 'Por favor, faça login para utilizar a IA.');
            } else {
                appendMsg('bot', data.message || 'Ocorreu um problema. Tente novamente.');
            }
        } catch {
            appendMsg('bot', 'Erro de conexão. Verifique sua internet.');
        }
    }

    function appendMsg(sender, text) {
        const wrap = document.createElement('div');
        wrap.className = `msg ${sender}-msg fade-in-up`;

        const content = document.createElement('div');
        content.className = 'msg-content';
        content.textContent = text;

        const time = document.createElement('span');
        time.className = 'msg-time';
        time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        wrap.append(content, time);
        msgBox.appendChild(wrap);
        msgBox.scrollTop = msgBox.scrollHeight;
    }
}

/* =========================================
   AUTH STATE
========================================= */
async function initAuthState() {
    try {
        const res  = await fetch(`${API_BASE}/api/auth/me`, { credentials: 'include' });
        const data = await res.json();
        if (!data.success) return;

        const loginText = document.getElementById('nav-login-text');
        const loginBtn  = document.getElementById('nav-login-btn');

        if (loginText && loginBtn) {
            let name = (data.nome || data.email || 'CONTA').split('@')[0];
            loginText.textContent = name.toUpperCase();
            loginBtn.href = data.role === 'admin' ? '/admin.html' : 'javascript:void(0)';

            if (data.role !== 'admin') {
                loginBtn.title   = 'Sair da Conta';
                loginBtn.onclick = () => {
                    document.cookie = 'token=; Max-Age=-99999999; path=/;';
                    window.location.reload();
                };
            }
        }

        if (data.role === 'admin') {
            document.getElementById('nav-item-admin')?.style?.setProperty('display', 'block');
        }
    } catch {
        // silently ignore — usuário não está logado
    }
}

/* =========================================
   GSAP SCROLL ANIMATIONS
========================================= */
function initGSAP() {
    if (typeof gsap === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    document.querySelectorAll('section, .glass-panel').forEach(el => {
        gsap.from(el, {
            scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none none' },
            opacity: 0, y: 30, duration: 1, ease: 'power2.out'
        });
    });
}

/* =========================================
   FORM HANDLING
========================================= */
function initFormHandling() {
    document.getElementById('lead-form')?.addEventListener('submit', e => {
        e.preventDefault();
        alert('Formulário enviado! Em breve entraremos em contato.');
    });
}