document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLangHint();
    initTypewriter();
    initSkillsMarquee();
    initRimLight();
    initGlassSheet();
    initProjectFilter();
    initScrollNav();
    initMobileMenu();
    initSmoothScroll();
    initNameFit();
    initReveal();
    initSectionIcons();
    initHoverIcons();
    handleRouting();

    const modal = document.getElementById('project-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }
});

window.addEventListener('popstate', handleRouting);

/** Oculta palabras del nombre de la topbar de atrás hacia adelante si no caben */
function initNameFit() {
    const name = document.querySelector('.site-header .name');
    const topBar = document.querySelector('.site-header .top-bar');
    if (!name || !topBar) return;

    const words = [...name.querySelectorAll('.name-word')];
    if (words.length < 2) return;

    const fit = () => {
        words.forEach(w => w.classList.remove('is-hidden'));

        // Quita LOPEZ, luego BEDOYA… dejando al menos la primera palabra
        for (let i = words.length - 1; i >= 1; i--) {
            if (name.scrollWidth <= name.clientWidth + 1) break;
            words[i].classList.add('is-hidden');
        }
    };

    fit();
    // El ancho cambia cuando termina de cargar la tipografía: volver a medir
    document.fonts?.addEventListener('loadingdone', fit);
    // Safari no siempre lanza ese evento: se pide la tipografía del nombre y se mide al tenerla
    document.fonts?.load(`700 1em "EB Garamond"`, name.textContent).then(fit, () => {});
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(fit).observe(topBar);
    }
}

function handleRouting() {
    const hash = window.location.hash.substring(1);
    if (!hash) {
        closeModal(true);
        return;
    }

    if (hash === 'exp' || hash === 'experience') {
        closeModal(true);
        scrollToId('experience');
        return;
    }
    if (hash === 'edu' || hash === 'education') {
        closeModal(true);
        scrollToId('education');
        return;
    }
    if (['about', 'projects', 'contact', 'hero'].includes(hash)) {
        closeModal(true);
        scrollToId(hash);
        return;
    }

    openProject(hash);
}

function scrollToId(id) {
    const el = document.getElementById(id);
    if (!el) return;

    // Cierra el menú mobile antes de medir/scroll (cambia alturas)
    const menu = document.getElementById('menu');
    const toggle = document.getElementById('toggle-menu');
    if (menu && menu.classList.contains('open')) {
        menu.classList.remove('open');
        if (toggle) {
            toggle.classList.remove('active');
            toggle.setAttribute('aria-expanded', 'false');
        }
        document.body.style.overflow = '';
    }

    const runScroll = () => {
        // Alinear el inicio del contenedor de sección justo debajo del chrome sticky
        const top = el.getBoundingClientRect().top + window.scrollY - getScrollOffset(id);
        animateScrollTo(Math.max(0, top));
    };

    // Esperar un frame para que el layout se asiente tras cerrar el menú
    requestAnimationFrame(() => requestAnimationFrame(runScroll));
}

let _scrollAnimFrame = null;
let _forcedNavId = null;

function easeOutQuint(t) {
    return 1 - Math.pow(1 - t, 5);
}

function animateScrollTo(targetY) {
    if (_scrollAnimFrame) {
        cancelAnimationFrame(_scrollAnimFrame);
        _scrollAnimFrame = null;
    }

    const startY = window.scrollY;
    const distance = targetY - startY;
    if (Math.abs(distance) < 1) {
        _forcedNavId = null;
        updateActiveNav();
        return;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
        window.scrollTo(0, targetY);
        _forcedNavId = null;
        updateActiveNav();
        return;
    }

    // Duración según distancia: más sutil, con techo para no alargar de más
    const duration = Math.min(1400, Math.max(700, Math.abs(distance) * 0.55));
    const startTime = performance.now();

    const step = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = easeOutQuint(t);
        window.scrollTo(0, startY + distance * eased);
        if (t < 1) {
            _scrollAnimFrame = requestAnimationFrame(step);
        } else {
            _scrollAnimFrame = null;
            _forcedNavId = null;
            updateActiveNav();
        }
    };

    _scrollAnimFrame = requestAnimationFrame(step);
}

function getScrollOffset(id) {
    const compact = document.getElementById('header-compact');
    const nav = document.querySelector('.nav-menu');
    const isDesktop = window.matchMedia('(min-width: 992px)').matches;
    const root = document.documentElement;

    const compactH = parseFloat(root.style.getPropertyValue('--compact-header-h'))
        || compact?.querySelector('.header-compact-inner')?.offsetHeight
        || compact?.offsetHeight
        || 78;
    const navH = parseFloat(root.style.getPropertyValue('--nav-h'))
        || nav?.offsetHeight
        || 68;

    // Mobile: solo topbar chica
    if (!isDesktop) {
        return compactH;
    }

    // Desktop: anticipar compact+nav en secciones bajo el hero
    const willShowCompact = Boolean(id && id !== 'about' && id !== 'hero');
    const showCompact = willShowCompact
        || document.body.classList.contains('has-compact-header')
        || (compact && compact.classList.contains('visible'));

    if (showCompact) {
        return compactH + navH - 1;
    }

    return navH;
}

const LANG = document.documentElement.lang || 'es';

const TRANSLATIONS = {
    es: {
        typewriter: [
            "utilizo una visión integral, de la estrategia al código.",
            "diseño directamente en código prototipos fieles al producto final.",
            "uso la IA para clarificar datos y agilizar entregas en producción.",
            "me baso en métricas que validan cada decisión.",
            "mantengo la flexibilidad para iterar y ajustar el rumbo.",
            "diseño microinteracciones que elevan la experiencia."
        ],
        categories: {
            product: 'UX / UI / Producto',
            animation: 'Diseño gráfico y animación',
            all: 'Todos'
        },
        ui: {
            role: "Mi Rol",
            client: "Cliente / App",
            platform: "Plataforma",
            focus: "Enfoque Estratégico",
            challenge: "Desafío / Contexto",
            solution: "Solución UX/UI",
            themeLight: "Ver en modo claro",
            themeDark: "Ver en modo oscuro",
            toggleDark: "OSCURO",
            toggleLight: "CLARO",
            nextProject: "Siguiente proyecto"
        }
    },
    en: {
        typewriter: [
            "I apply a holistic vision, from strategy to code.",
            "I design directly in code, so prototypes match the final product.",
            "I use AI to make sense of data and ship faster.",
            "I rely on metrics that validate every decision.",
            "I maintain the flexibility to iterate and adjust course.",
            "I design microinteractions that elevate the experience."
        ],
        categories: {
            product: 'UX / UI / Product',
            animation: 'Graphic & motion design',
            all: 'All'
        },
        ui: {
            role: "My Role",
            client: "Client / App",
            platform: "Platform",
            focus: "Strategic Focus",
            challenge: "Challenge / Context",
            solution: "UX/UI Solution",
            themeLight: "View in light mode",
            themeDark: "View in dark mode",
            toggleDark: "DARK",
            toggleLight: "LIGHT",
            nextProject: "Next project"
        }
    }
};

const T = TRANSLATIONS[LANG] || TRANSLATIONS.es;
// DB comes from data.js

/** En la página en inglés, sugiere la versión en español si el navegador está en español */
function initLangHint() {
    const hint = document.getElementById('lang-hint');
    if (!hint || !/^es\b/i.test(navigator.language || '')) return;
    if (localStorage.getItem('language') || localStorage.getItem('langHintClosed')) return;

    hint.hidden = false;
    document.getElementById('lang-hint-close').addEventListener('click', () => {
        hint.hidden = true;
        localStorage.setItem('langHintClosed', '1');
    });
}

function initTypewriter() {
    const textElement = document.getElementById('typewriter-text');
    if (!textElement) return;

    const phrases = T.typewriter;
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        const current = phrases[phraseIndex];
        if (isDeleting) {
            textElement.textContent = current.substring(0, charIndex - 1);
            charIndex--;
        } else {
            textElement.textContent = current.substring(0, charIndex + 1);
            charIndex++;
        }

        let delay = isDeleting ? 18 : 36;

        if (!isDeleting && charIndex === current.length) {
            delay = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            delay = 320;
        }

        setTimeout(type, delay);
    }

    setTimeout(type, 400);
}

/** Duplica la lista de habilidades para que la cinta (CSS) se repita sin cortes */
// El lado contrario al cursor se enciende y se levanta, con un muelle suave
const RIM_TARGETS = '.btn-cv, .btn-primary, .social a, .filter-tab:not(.active), .project-card, .project-card-btn, .close-x, .skills-arrow, .modal-next-project-card';
const RIM_SPEED = 9; // más alto = más rápido
const rimStates = new Map();
let rimFrame = null;
let rimTime = 0;

function initRimLight() {
    document.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        let el = event.target.closest?.(RIM_TARGETS);
        while (el) {
            const box = el.getBoundingClientRect();
            const x = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
            const y = Math.min(Math.max((event.clientY - box.top) / box.height, 0), 1);
            let state = rimStates.get(el);
            if (!state) {
                state = { now: [0, 0, 0], speed: [0, 0, 0], goal: [0, 0, 0] }; // x, y, brillo
                rimStates.set(el, state);
                // la entrada de las tarjetas ya terminó: su transición lenta no debe frenar la inclinación
                if (el.classList.contains('is-visible')) el.classList.remove('reveal', 'is-visible');
                el.classList.add('is-lit');
            }
            state.goal = [1 - 2 * x, 1 - 2 * y, 1];
            el = el.parentElement?.closest(RIM_TARGETS); // un botón dentro de una tarjeta
        }
        wakeRim();
    }, { passive: true });
    document.addEventListener('pointerout', wakeRim, { passive: true });
}

function wakeRim() {
    if (rimFrame || !rimStates.size) return;
    rimTime = performance.now();
    rimFrame = requestAnimationFrame(stepRim);
}

function stepRim(time) {
    const seconds = Math.min(Math.max(time - rimTime, 0), 32) / 1000;
    rimTime = time;
    let moving = false;

    rimStates.forEach((state, el) => {
        const hovered = el.isConnected && el.matches(RIM_TARGETS) && el.matches(':hover');
        if (!hovered) state.goal = [0, 0, 0];

        let settled = true;
        state.now.forEach((value, i) => {
            // muelle sin rebote: arranca y frena de forma gradual
            state.speed[i] += (RIM_SPEED ** 2 * (state.goal[i] - value) - 2 * RIM_SPEED * state.speed[i]) * seconds;
            state.now[i] += state.speed[i] * seconds;
            if (Math.abs(state.goal[i] - state.now[i]) > 0.002 || Math.abs(state.speed[i]) > 0.01) settled = false;
        });

        if (settled && !hovered) {
            el.classList.remove('is-lit');
            ['--float-x', '--float-y', '--glow', '--tilt', '--lift', '--depth'].forEach(name => el.style.removeProperty(name));
            rimStates.delete(el);
            return;
        }
        paintRim(el, state.now);
        if (!settled) moving = true;
    });

    rimFrame = moving ? requestAnimationFrame(stepRim) : null;
}

function paintRim(el, [floatX, floatY, glow]) {
    // cuanto más grande, menos grados: así todos se levantan de forma parecida
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    const side = Math.max(width, height, 1);
    const depth = Math.max(side * 2.2, 260);
    const reach = Math.hypot(floatX, floatY); // 0 en el centro, 1 en un borde
    const tilt = Math.min(3200 / side, 11) * reach;
    const angle = tilt * Math.PI / 180;
    // sube el conjunto para que el punto bajo el cursor no se hunda ni se escape
    const sink = reach ? Math.sin(angle) * (floatX ** 2 * width + floatY ** 2 * height) / (2 * reach) : 0;
    const lift = sink + depth * (1 - Math.cos(angle) + 0.025 * Math.min(reach, 1));

    el.style.setProperty('--float-x', floatX.toFixed(3));
    el.style.setProperty('--float-y', floatY.toFixed(3));
    el.style.setProperty('--glow', Math.min(Math.max(glow, 0), 1).toFixed(3));
    el.style.setProperty('--tilt', `${tilt.toFixed(3)}deg`);
    el.style.setProperty('--lift', `${lift.toFixed(2)}px`);
    el.style.setProperty('--depth', `${depth.toFixed(0)}px`);
}

// Copia los trazos del símbolo dentro del ícono para poder mover cada uno
function inlineIcon(icon) {
    const use = icon.querySelector('use');
    const symbol = use && document.querySelector(use.getAttribute('href'));
    if (!symbol) return false;
    icon.setAttribute('viewBox', symbol.getAttribute('viewBox'));
    icon.dataset.icon = symbol.id.replace('icon-', '');
    icon.replaceChildren(...[...symbol.children].map(shape => shape.cloneNode(true)));
    return true;
}

// Los íconos de la barra y el de descarga se mueven mientras el cursor está encima.
// Al salir, cada trazo termina su vuelta y para, sin saltos
function initHoverIcons() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    document.querySelectorAll('.nav-link, .main-nav a, .btn-cv').forEach(link => {
        const icon = link.querySelector('.icon');
        if (!icon || !inlineIcon(icon)) return;
        const active = () => link.matches(':hover, :focus-visible');
        let ending = false;

        const start = () => icon.classList.add('is-playing');
        const stop = () => {
            if (ending || active() || !icon.classList.contains('is-playing')) return;
            ending = true;
            const animations = icon.getAnimations({ subtree: true });
            animations.forEach(({ effect }) => {
                effect.updateTiming({ iterations: (effect.getComputedTiming().currentIteration || 0) + 1 });
            });
            Promise.allSettled(animations.map(a => a.finished)).then(() => {
                ending = false;
                icon.classList.remove('is-playing');
                if (active()) requestAnimationFrame(start); // volvió antes de que terminara
            });
        };

        link.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') start(); });
        link.addEventListener('focus', () => { if (link.matches(':focus-visible')) start(); });
        link.addEventListener('pointerleave', stop);
        link.addEventListener('blur', stop);
    });
}

// Anima el ícono del título cuando aparece su sección: unas pocas veces y para.
// Se repite solo si la sección sale de la pantalla y vuelve a entrar.
function initSectionIcons() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ready = new WeakSet();

    const play = (icon) => {
        if (!ready.has(icon)) return;
        ready.delete(icon);
        icon.classList.add('is-playing');
        const running = icon.getAnimations({ subtree: true }).map(a => a.finished);
        Promise.allSettled(running).then(() => icon.classList.remove('is-playing'));
    };

    // no cuenta como visible hasta pasar la barra inferior de idioma y modo
    const enter = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) play(e.target); });
    }, { rootMargin: '0px 0px -15% 0px', threshold: 1 });
    const leave = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (!e.isIntersecting) ready.add(e.target); });
    });

    document.querySelectorAll('.section-label .icon').forEach(icon => {
        if (!inlineIcon(icon)) return;
        ready.add(icon);
        enter.observe(icon);
        leave.observe(icon);
    });
}

// Une el vidrio de las barras en una sola lámina mientras están quietas y juntas
function initGlassSheet() {
    if (!window.CSS?.supports('clip-path', "path('M0 0H1V1H0Z')")) return;

    const sheet = document.createElement('div');
    sheet.className = 'glass-sheet';
    sheet.setAttribute('aria-hidden', 'true');
    document.body.append(sheet);

    const fixedBars = document.querySelectorAll('.header-compact-inner, .nav-menu');
    const stickyBars = document.querySelectorAll('.section-label, .project-filter-sticky');
    // desde 1200px el título va en su propia columna y no lleva vidrio
    const labelsInColumn = window.matchMedia('(min-width: 1200px)');
    const EARLY = 160; // se separan antes de que una barra empiece a pasar bajo otra
    let shape = '';
    let frame = null;
    let until = 0;

    const draw = () => {
        let merged = true;
        let next = '';
        const add = ({ left, top, right, bottom }) => { next += `M${left} ${top}H${right}V${bottom}H${left}Z`; };

        fixedBars.forEach(bar => {
            const box = bar.getBoundingClientRect();
            if (box.width && box.bottom > 0 && box.top < window.innerHeight) add(box);
        });
        stickyBars.forEach(bar => {
            const holder = bar.closest('.hsticky') || bar;
            const box = bar.getBoundingClientRect();
            const limit = parseFloat(getComputedStyle(holder).top) || 0;
            const stuck = Math.abs(box.top - limit) < 1;
            const leaving = box.bottom > 0 && box.top < limit - 1;
            const aboutToLeave = stuck && holder.parentElement.getBoundingClientRect().bottom - box.bottom < EARLY;
            if (leaving || aboutToLeave) merged = false;

            const hasGlass = !(labelsInColumn.matches && bar.classList.contains('section-label'));
            bar.classList.toggle('is-stuck', stuck && hasGlass);
            if (stuck && hasGlass) add(box);
        });

        merged = merged && next !== '';
        if (merged && next !== shape) {
            shape = next;
            sheet.style.clipPath = `path('${next}')`;
        }
        document.body.classList.toggle('is-merged', merged);
        frame = performance.now() < until ? requestAnimationFrame(draw) : null;
    };
    // sigue un momento más: la cabecera entra y sale con una transición
    const follow = () => {
        until = performance.now() + 600;
        if (!frame) frame = requestAnimationFrame(draw);
    };

    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    new ResizeObserver(follow).observe(document.body);
    follow();
}

function initSkillsMarquee() {
    const list = document.querySelector('.skills-cloud');
    if (!list) return;

    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    list.after(copy);
    const strip = list.closest('.skills-strip');
    strip.classList.add('is-moving');

    const es = document.documentElement.lang.startsWith('es');
    addSkillsArrow(strip, 'is-prev', es ? 'Habilidades anteriores' : 'Previous skills', -1);
    addSkillsArrow(strip, 'is-next', es ? 'Más habilidades' : 'More skills', 1);
}

const SKILLS_MOVE_MS = 1100;
let skillsMoves = []; // un movimiento por clic; si se pulsa seguido, se suman sin cortes
let skillsFrame = null;

function addSkillsArrow(strip, className, label, direction) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `skills-arrow ${className}`;
    button.setAttribute('aria-label', label);
    button.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#icon-arrow-right"/></svg>';
    button.addEventListener('click', () => {
        skillsMoves.push({ distance: skillsStep(strip, direction), start: performance.now(), progress: 0 });
        if (!skillsFrame) skillsFrame = requestAnimationFrame(now => moveSkills(strip, now));
    });
    strip.append(button);
}

// Distancia para que la última habilidad visible pase a la otra punta
function skillsStep(strip, direction) {
    const { left: origin, width } = strip.getBoundingClientRect(); // el panel no siempre empieza en 0
    const inset = Math.max(width * 0.08, 76); // libra el difuminado del borde y la flecha
    const start = inset;
    const end = width - inset;

    const list = strip.querySelector('.skills-cloud');
    const loop = list.offsetWidth;
    // se mide donde va a quedar la cinta, no donde está a mitad de un movimiento
    const total = skillsMoves.reduce((sum, m) => sum + m.distance * (1 - m.progress), 0);
    const pending = ((total % loop) + loop) % loop; // varias vueltas acumuladas equivalen a una
    const pills = [0, 1, 2, 3].flatMap(turn => [...list.children].map(pill => {
        const box = pill.getBoundingClientRect();
        const left = box.left - origin - pending + turn * loop;
        return { left, right: left + box.width };
    })).sort((a, b) => a.left - b.left);

    if (direction > 0) {
        const next = pills.filter(p => p.left > start + 1);
        return (next.filter(p => p.left < end).pop() || next[0]).left - start;
    }
    const previous = pills.filter(p => p.right < end - 1);
    return (previous.find(p => p.right > start) || previous.pop()).right - end;
}

// Adelanta o atrasa la misma animación de la cinta, así nunca llega a un final
function moveSkills(strip, now) {
    let delta = 0;
    skillsMoves.forEach(move => {
        const time = Math.min(Math.max((now - move.start) / SKILLS_MOVE_MS, 0), 1);
        const progress = 0.5 - Math.cos(Math.PI * time) / 2; // arranca y frena suave
        delta += move.distance * (progress - move.progress);
        move.progress = progress;
    });
    skillsMoves = skillsMoves.filter(move => move.progress < 1);

    // las dos copias comparten el mismo tiempo: si una diera la vuelta antes, se vería un hueco
    const lists = [...strip.querySelectorAll('.skills-cloud')];
    const animations = lists.map(list => list.getAnimations()[0]).filter(Boolean);
    if (animations.length) {
        const duration = animations[0].effect.getTiming().duration;
        const time = animations[0].currentTime + delta / lists[0].offsetWidth * duration;
        animations.forEach(animation => {
            animation.currentTime = ((time % duration) + duration) % duration;
        });
    }

    skillsFrame = skillsMoves.length ? requestAnimationFrame(next => moveSkills(strip, next)) : null;
}

function initProjectFilter() {
    const tabs = document.querySelectorAll('#project-filter-tabs .filter-tab');
    if (!tabs.length) return;

    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('filter');
    const initial = (fromUrl && ['product', 'animation', 'all'].includes(fromUrl))
        ? fromUrl
        : 'product';

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const filter = tab.dataset.filter;
            tabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');
            filterProjects(filter);
            setFilterInUrl(filter);
        });
    });

    const activeTab = [...tabs].find(t => t.dataset.filter === initial) || tabs[0];
    tabs.forEach(t => {
        const on = t === activeTab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    filterProjects(initial);
}

function setFilterInUrl(filter) {
    const url = new URL(window.location.href);
    if (filter === 'product') url.searchParams.delete('filter');
    else url.searchParams.set('filter', filter);
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}

function filterProjects(filter) {
    const list = document.getElementById('project-list');
    const heading = document.getElementById('projects-heading');
    if (!list) return;

    list.querySelectorAll('.project-card').forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !show);
    });

    if (heading) {
        heading.textContent = T.categories[filter] || T.categories.product;
    }
}

function initReveal() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = document.querySelectorAll('.reveal, .animate-in');

    if (reduceMotion) {
        nodes.forEach(el => el.classList.add('is-visible'));
        return;
    }

    if (!('IntersectionObserver' in window)) {
        nodes.forEach(el => el.classList.add('is-visible'));
        return;
    }

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 });

    nodes.forEach(el => io.observe(el));
}

function syncStickyOffsets() {
    const root = document.documentElement;
    const inner = document.querySelector('.header-compact-inner');
    const nav = document.querySelector('.nav-menu');

    if (inner) {
        const compactH = inner.offsetHeight || Math.round(inner.getBoundingClientRect().height) || 78;
        root.style.setProperty('--compact-header-h', `${compactH}px`);
    }

    if (nav) {
        const navH = nav.offsetHeight || Math.round(nav.getBoundingClientRect().height) || 68;
        root.style.setProperty('--nav-h', `${navH}px`);
    }
}

function initScrollNav() {
    const compact = document.getElementById('header-compact');
    const header = document.querySelector('.site-header');
    if (!compact) return;

    const onScroll = () => {
        const isDesktop = window.matchMedia('(min-width: 992px)').matches;
        let show = true;

        if (isDesktop && header) {
            const threshold = Math.max(header.offsetHeight * 0.55, 120);
            show = window.scrollY > threshold;
            compact.classList.toggle('visible', show);
        } else {
            compact.classList.add('visible');
            show = true;
        }

        compact.setAttribute('aria-hidden', show ? 'false' : 'true');
        document.body.classList.toggle('has-compact-header', isDesktop && show);
        updateActiveNav();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
        syncStickyOffsets();
        onScroll();
    });
    syncStickyOffsets();
    onScroll();
}

function updateActiveNav() {
    const sections = ['about', 'projects', 'experience', 'education', 'contact'];
    const offset = getScrollOffset() + 40;
    let current = null;

    if (_forcedNavId && sections.includes(_forcedNavId)) {
        current = _forcedNavId;
    } else {
        const docH = Math.max(
            document.documentElement.scrollHeight,
            document.body.scrollHeight
        );
        const nearBottom = window.scrollY + window.innerHeight >= docH - 120;

        // Al final de la página, Contacto no siempre cruza el offset → forzar active
        if (nearBottom) {
            current = 'contact';
        } else {
            sections.forEach(id => {
                const el = document.getElementById(id);
                if (!el) return;
                if (el.getBoundingClientRect().top - offset <= 0) current = id;
            });
        }
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href') || '';
        const isActive = current && href === `#${current}`;
        link.classList.toggle('active', Boolean(isActive));
    });
}

function initMobileMenu() {
    const toggle = document.getElementById('toggle-menu');
    const menu = document.getElementById('menu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
        const open = menu.classList.toggle('open');
        toggle.classList.toggle('active', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.style.overflow = open ? 'hidden' : '';
    });

    menu.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            menu.classList.remove('open');
            toggle.classList.remove('active');
            toggle.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        });
    });
}

function initSmoothScroll() {
    document.querySelectorAll('a.js-scroll-trigger[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const id = anchor.getAttribute('href').slice(1);
            const target = document.getElementById(id);
            if (!target) return;
            e.preventDefault();

            _forcedNavId = id;
            updateActiveNav();

            scrollToId(id);
            history.pushState(null, null, `#${id}`);
        });
    });
}

const LOTTIE_PLAYER = 'https://unpkg.com/@lottiefiles/lottie-player@2.0.12/dist/lottie-player.js';

/** El reproductor de Lottie solo se descarga al abrir un proyecto que lo usa */
function loadLottiePlayer() {
    if (document.querySelector(`script[src="${LOTTIE_PLAYER}"]`)) return;
    const script = document.createElement('script');
    script.src = LOTTIE_PLAYER;
    document.head.appendChild(script);
}

function icon(name) {
    return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
}

/** Los proyectos se abren por hash (#id): lo llama handleRouting */
function openProject(id) {
    const p = DB.projects.find(x => x.id === id);
    if (!p) {
        closeModal(true);
        return;
    }

    if (p.sections.some(sec => sec.lotties)) loadLottiePlayer();

    const body = document.getElementById('modal-body');
    const stickyTitle = document.getElementById('modal-sticky-title');
    const modalHeader = document.querySelector('.modal-header');
    const sectionBanner = document.getElementById('modal-section-banner');

    if (stickyTitle) stickyTitle.textContent = p.title;

    if (sectionBanner) {
        sectionBanner.classList.remove('visible');
        sectionBanner.textContent = '';
    }

    attachModalScrollBehavior(body, modalHeader, sectionBanner);

    let metaHTML = '';
    if (p.details) {
        metaHTML = `
            <div class="project-meta-grid">
                <div class="meta-row">
                    <div class="meta-label">${T.ui.role}</div>
                    <div class="meta-value">${p.details.role}</div>
                </div>
                <div class="meta-row">
                    <div class="meta-label">${T.ui.client}</div>
                    <div class="meta-value">${p.details.client}</div>
                </div>
                <div class="meta-row">
                    <div class="meta-label">${T.ui.platform}</div>
                    <div class="meta-value">${p.details.platform}</div>
                </div>
                <div class="meta-row">
                    <div class="meta-label">${T.ui.focus}</div>
                    <div class="meta-value">${p.details.focus || ''}</div>
                </div>
            </div>
        `;
    }

    body.innerHTML = `
        <h2 class="modal-title">${p.title}</h2>
        <div style="margin-bottom:20px;">${(p.tags || []).map(t => `<span class="pill-modal">${t}</span>`).join('')}</div>

        <div class="modal-hero-split">
            <div class="hero-img-box">
                <img src="${p.image}" alt="${p.title}" onerror="this.style.display='none'">
            </div>
            <div class="hero-info-box">
                <div class="info-block">
                    <h3>${T.ui.challenge}</h3>
                    <p>${p.challenge || '...'}</p>
                </div>
                <div class="info-block">
                    <h3>${T.ui.solution}</h3>
                    <p>${p.description || '...'}</p>
                </div>
            </div>
        </div>

        ${metaHTML}

        <div id="modal-project-sections">
            ${(p.sections || []).map(sec => {
                let lottieHTML = '';
                if (sec.lotties && sec.lotties.length > 0) {
                    lottieHTML = `
                        <div class="lottie-grid">
                            ${sec.lotties.map(url => `
                                <div class="lottie-item">
                                    <lottie-player src="${url}" background="transparent" speed="1" loop autoplay></lottie-player>
                                </div>
                            `).join('')}
                        </div>
                    `;
                }

                return `
                <div class="modal-section">
                    <div class="section-header">
                        <h4 class="section-title">${sec.title}</h4>
                        <p class="section-desc">${sec.description}</p>
                    </div>
                    ${sec.image ? `<img src="${sec.image}" class="section-full-img" alt="${sec.title}" onerror="this.style.display='none'">` : ''}
                    ${lottieHTML}
                    <div class="section-detail">${sec.detail}</div>
                </div>`;
            }).join('')}
        </div>

        ${(() => {
            const currentIndex = DB.projects.findIndex(proj => proj.id === id);
            if (currentIndex !== -1 && DB.projects.length > 1) {
                const nextIndex = (currentIndex + 1) % DB.projects.length;
                const nextProject = DB.projects[nextIndex];
                const nextTagline = document.querySelector(`.project-card[data-id="${nextProject.id}"] .project-card-desc`)?.innerHTML || '';
                return `
                    <div class="modal-next-project-wrapper">
                        <hr class="modal-divider">
                        <a class="modal-next-project-card" href="#${nextProject.id}">
                            <div class="next-project-content">
                                <span class="next-project-pre">${T.ui.nextProject}</span>
                                <h3 class="next-project-title">${nextProject.title}</h3>
                                <p class="next-project-tagline">${nextTagline}</p>
                            </div>
                            <div class="next-project-media">
                                <div class="next-project-image">
                                    <img src="${nextProject.image}" alt="${nextProject.title}" onerror="this.style.display='none'">
                                </div>
                                <div class="next-project-arrow">
                                    ${icon('arrow-right')}
                                </div>
                            </div>
                        </a>
                    </div>
                `;
            }
            return '';
        })()}
    `;

    body.scrollTop = 0;

    const modal = document.getElementById('project-modal');
    modal.classList.add('active');
    document.body.classList.add('modal-open');
}

function attachModalScrollBehavior(scrollContainer, modalHeader, sectionBanner) {
    if (!scrollContainer) return;

    scrollContainer.onscroll = () => {
        if (modalHeader) {
            if (scrollContainer.scrollTop > 20) modalHeader.classList.add('scrolled');
            else modalHeader.classList.remove('scrolled');
        }

        if (!sectionBanner) return;

        const sections = scrollContainer.querySelectorAll('.modal-section');
        const modalRect = scrollContainer.getBoundingClientRect();
        const modalTop = modalRect.top;
        let activeTitle = '';

        sections.forEach(sec => {
            const titleEl = sec.querySelector('.section-title');
            if (!titleEl) return;
            const secRect = sec.getBoundingClientRect();
            if (secRect.top < modalTop + 81) {
                activeTitle = titleEl.textContent;
            }
        });

        if (activeTitle) {
            sectionBanner.textContent = activeTitle;
            sectionBanner.classList.add('visible');
        } else {
            sectionBanner.classList.remove('visible');
        }
    };
}

function closeModal(fromRouting = false) {
    const sectionBanner = document.getElementById('modal-section-banner');
    if (sectionBanner) sectionBanner.classList.remove('visible');

    const modal = document.getElementById('project-modal');
    if (!modal) return;

    if (!fromRouting && window.location.hash !== '') {
        const hash = window.location.hash.substring(1);
        const pageSections = ['about', 'projects', 'experience', 'education', 'contact', 'hero', 'exp', 'edu'];
        if (!pageSections.includes(hash)) {
            window.history.pushState(null, null, window.location.pathname + window.location.search);
        }
    }

    modal.classList.remove('active');
    document.body.classList.remove('modal-open');
}

function setThemeIcon(isDark) {
    ['', 'Mobile'].forEach(suffix => {
        const use = document.querySelector(`#themeIconWrap${suffix} use`);
        const text = document.getElementById(`themeText${suffix}`);
        if (use) use.setAttribute('href', `#icon-${isDark ? 'moon' : 'sun'}`);
        if (text) text.textContent = isDark ? T.ui.toggleDark : T.ui.toggleLight;
    });
    document.getElementById('themeToggleBtn')
        ?.setAttribute('data-tooltip', isDark ? T.ui.themeLight : T.ui.themeDark);
}

/** La clase .dark ya la puso el script del <head>; aquí solo se sincroniza el botón */
function initTheme() {
    setThemeIcon(document.documentElement.classList.contains('dark'));
}

function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    const newThemeDark = !isDark;

    function applyTheme() {
        if (newThemeDark) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
        setThemeIcon(newThemeDark);
    }

    if (!document.startViewTransition) {
        applyTheme();
    } else {
        document.startViewTransition(() => applyTheme());
    }
}
