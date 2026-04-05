// ── FLUXO CAROUSEL ──
(function () {
    const container = document.getElementById('new-fluxo-root');
    if (!container) return;

    const INTERVAL = 3500;
    const slides = Array.from(container.querySelectorAll('.carousel-slide'));
    const thumbs = Array.from(container.querySelectorAll('.thumb'));
    const progress = container.querySelector('#fluxo-progress');

    thumbs.forEach((thumb, i) => thumb.setAttribute('data-index', i));

    let current = 0;
    let timer = null;

    function goTo(idx) {
        if (slides.length === 0) return;
        slides[current].classList.remove('active');
        thumbs[current].classList.remove('active');

        current = (idx + slides.length) % slides.length;

        slides[current].classList.add('active');
        thumbs[current].classList.add('active');

        resetTimer();
        startProgress();
    }

    function startProgress() {
        if (!progress) return;
        progress.classList.remove('animating');
        progress.style.width = '0%';
        void progress.offsetWidth;
        progress.classList.add('animating');
        progress.style.width = '100%';
    }

    function resetTimer() {
        clearTimeout(timer);
        timer = setTimeout(() => goTo(current + 1), INTERVAL);
    }

    thumbs.forEach(thumb => {
        thumb.addEventListener('click', () => {
            const idx = parseInt(thumb.getAttribute('data-index'));
            if (idx !== current) goTo(idx);
        });
    });

    const carousel = container.querySelector('#fluxo-carousel');
    if (carousel) {
        carousel.addEventListener('mouseenter', () => {
            clearTimeout(timer);
            if (progress) progress.classList.remove('animating');
        });
        carousel.addEventListener('mouseleave', () => {
            resetTimer();
            startProgress();
        });
    }

    resetTimer();
    startProgress();
})();

// ── BACKGROUND LIGHT BEAMS ──
(function () {
    const lightBeamsContainer = document.querySelector('.light-beams');
    if (!lightBeamsContainer) return;

    const beams = lightBeamsContainer.querySelectorAll('.beam');
    const beamData = [
        { left: '10%', duration: '8s', delay: '0s' },
        { left: '25%', duration: '12s', delay: '2s' },
        { left: '40%', duration: '10s', delay: '5s' },
        { left: '55%', duration: '15s', delay: '1s' },
        { left: '70%', duration: '9s', delay: '4s' },
        { left: '85%', duration: '11s', delay: '3s' },
        { left: '15%', duration: '14s', delay: '6s' },
        { left: '45%', duration: '7s', delay: '2s' },
        { left: '65%', duration: '13s', delay: '0s' },
        { left: '95%', duration: '10s', delay: '7s' },
    ];

    beams.forEach((beam, index) => {
        if (beamData[index]) {
            beam.style.setProperty('left', beamData[index].left);
            beam.style.setProperty('--duration', beamData[index].duration);
            beam.style.setProperty('--delay', beamData[index].delay);
        }
    });
})();


// ── HACKER COUNTER ANIMATION ──
const HackerAnimation = (function () {
    const HACKER_CHARS = '0123456789';
    const ANIMATION_DURATION = 1200; // milliseconds
    const ANIMATION_STEPS = 40;
    const OBSERVER_THRESHOLD = 0.3;

    function animate(el) {
        const target = parseInt(el.dataset.target, 10);
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const duration = ANIMATION_DURATION; // Use constant
        const steps = ANIMATION_STEPS; // Use constant
        const interval = duration / steps;
        let frame = 0;

        const timer = setInterval(() => {
            frame++;
            const progress = frame / steps;
            const ease = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(ease * target);

            const scrambles = Math.max(0, 3 - Math.floor(progress * 5));
            const display = String(current);
            let scrambled = '';

            for (let i = 0; i < display.length; i++) {
                scrambled += i >= display.length - scrambles
                    ? HACKER_CHARS[Math.floor(Math.random() * HACKER_CHARS.length)] // Use constant
                    : display[i];
            }

            el.textContent = prefix + scrambled + suffix;

            if (frame >= steps) {
                clearInterval(timer);
                el.textContent = prefix + target + suffix;
            }
        }, interval);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animate(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: OBSERVER_THRESHOLD }); // Use constant

    function init() {
        document.querySelectorAll('.hacker-num').forEach(el => {
            if (!el.dataset.initialized) {
                el.textContent = (el.dataset.prefix || '') + '0' + (el.dataset.suffix || '');
                observer.observe(el);
                el.dataset.initialized = "true";
            }
        });
    }

    init();

    return { animate, init };
})();

// ── PRICING TOGGLE ──
(function () {
    const toggle = document.getElementById('pricing-toggle');
    if (!toggle) return;

    const monthlyLabel = document.getElementById('label-monthly');
    const yearlyLabel = document.getElementById('label-yearly');
    const priceElements = document.querySelectorAll('.pricing .hacker-num');
    const annualInfos = document.querySelectorAll('.card-info-annual');

    toggle.addEventListener('click', () => {
        const isYearly = toggle.classList.toggle('active');
        
        monthlyLabel.classList.toggle('active', !isYearly);
        yearlyLabel.classList.toggle('active', isYearly);

        priceElements.forEach((el, index) => {
            const newPrice = isYearly ? el.dataset.yearly : el.dataset.monthly;
            el.dataset.target = newPrice;
            HackerAnimation.animate(el);
            
            if (annualInfos[index]) {
                annualInfos[index].style.display = isYearly ? 'block' : 'none';
            }
        });
    });
})();


// ── CUSTOM CURSOR (desktop only) ──
(function () {
    const DESKTOP_BREAKPOINT = 769; // px
    if (window.innerWidth < DESKTOP_BREAKPOINT) return;

    const ring = document.getElementById('cursor-ring');
    const dot = document.getElementById('cursor-dot');
    const glow = document.getElementById('cursor-glow');
    if (!ring || !dot || !glow) return;

    const CURSOR_SEGMENTS = 18;
    const LERP_FACTOR_RING = 0.22;
    const LERP_FACTOR_TRAIL = 0.28;

    const SEGMENT_BASE_SIZE_MIN = 4;
    const SEGMENT_BASE_SIZE_MAX = 12;
    const SEGMENT_SIZE_DECAY = 0.5;

    const SEGMENT_OPACITY_MIN = 0.15;
    const SEGMENT_OPACITY_MAX = 0.9;
    const SEGMENT_OPACITY_DECAY = 0.04;

    const SEGMENT_BG_COLOR_MIN_ALPHA = 0.95;
    const SEGMENT_BG_COLOR_BASE_ALPHA = 0.65;
    const SEGMENT_BG_COLOR_ALPHA_INCREMENT = 0.02;

    const ENLARGED_RING_WIDTH = '44px';
    const ENLARGED_RING_HEIGHT = '44px';
    const ENLARGED_RING_BORDER_COLOR = 'rgba(211,227,255,1)';
    const ENLARGED_RING_BOX_SHADOW = '0 0 20px rgba(0,161,255,0.8), inset 0 0 15px rgba(255,255,255,0.5)';
    const ENLARGED_SIZE_BOOST = 2;

    const DEFAULT_RING_WIDTH = '28px';
    const DEFAULT_RING_HEIGHT = '28px';
    const DEFAULT_RING_BORDER_COLOR = 'rgba(0,161,255,0.85)';
    const DEFAULT_RING_BOX_SHADOW = '0 0 15px rgba(0,161,255,0.6), inset 0 0 10px rgba(0,161,255,0.4)';
    const DEFAULT_SIZE_BOOST = 0;


    let rafId;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let sizeBoost = DEFAULT_SIZE_BOOST;

    const segEls = [];
    const segX = new Array(CURSOR_SEGMENTS).fill(targetX);
    const segY = new Array(CURSOR_SEGMENTS).fill(targetY);

    function createSegment(i) {
        const el = document.createElement('div');
        el.classList.add('cursor-trail-segment'); // Add the new class
        const baseSize = Math.max(SEGMENT_BASE_SIZE_MIN, SEGMENT_BASE_SIZE_MAX - i * SEGMENT_SIZE_DECAY);
        const opacity = Math.max(SEGMENT_OPACITY_MIN, SEGMENT_OPACITY_MAX - i * SEGMENT_OPACITY_DECAY);

        // Set dynamic properties as CSS Custom Properties
        el.style.setProperty('--segment-width', `${baseSize}px`);
        el.style.setProperty('--segment-height', `${baseSize}px`);
        el.style.setProperty('--segment-bg', `rgba(0,161,255,${Math.min(SEGMENT_BG_COLOR_MIN_ALPHA, SEGMENT_BG_COLOR_BASE_ALPHA + SEGMENT_BG_COLOR_ALPHA_INCREMENT * (CURSOR_SEGMENTS - i))})`);
        el.style.setProperty('--segment-box-shadow', `0 0 0 2px rgba(0,161,255,0.08),0 0 18px rgba(0,161,255,0.25),inset 0 0 6px rgba(255,255,255,0.06)`);
        el.style.setProperty('--segment-opacity', `${opacity}`);

        document.body.appendChild(el);
        return el;
    }

    for (let i = 0; i < CURSOR_SEGMENTS; i++) segEls[i] = createSegment(i);

    function updateSizes() {
        for (let i = 0; i < CURSOR_SEGMENTS; i++) {
            const size = Math.max(SEGMENT_BASE_SIZE_MIN, SEGMENT_BASE_SIZE_MAX - i * SEGMENT_SIZE_DECAY) + sizeBoost;
            segEls[i].style.setProperty('--segment-width', `${size}px`);
            segEls[i].style.setProperty('--segment-height', `${size}px`);
        }
    }

    function setTranslate(el, x, y) {
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }

    function snap(x, y) {
        setTranslate(ring, x, y);
        setTranslate(dot, x, y);
        setTranslate(glow, x, y);
        for (let i = 0; i < CURSOR_SEGMENTS; i++) {
            segX[i] = x;
            segY[i] = y;
            setTranslate(segEls[i], x, y);
        }
    }

    function animate() {
        currentX += (targetX - currentX) * LERP_FACTOR_RING;
        currentY += (targetY - currentY) * LERP_FACTOR_RING;

        setTranslate(ring, currentX, currentY);
        setTranslate(dot, targetX, targetY);
        setTranslate(glow, currentX, currentY);

        segX[0] += (targetX - segX[0]) * LERP_FACTOR_TRAIL;
        segY[0] += (targetY - segY[0]) * LERP_FACTOR_TRAIL;
        setTranslate(segEls[0], segX[0], segY[0]);

        for (let i = 1; i < CURSOR_SEGMENTS; i++) {
            segX[i] += (segX[i - 1] - segX[i]) * LERP_FACTOR_TRAIL;
            segY[i] += (segY[i - 1] - segY[i]) * LERP_FACTOR_TRAIL;
            setTranslate(segEls[i], segX[i], segY[i]);
        }

        rafId = requestAnimationFrame(animate);
    }

    function hide() {
        ring.style.opacity = '0';
        dot.style.opacity = '0';
        glow.style.opacity = '0';
        segEls.forEach(el => el.style.opacity = '0');
    }

    function show() {
        ring.style.opacity = '0.9'; // This opacity value is still magic, could be a const if needed.
        dot.style.opacity = '1';
        glow.style.opacity = '1';
        segEls.forEach((el, i) => {
            el.style.setProperty('--segment-opacity', `${Math.max(SEGMENT_OPACITY_MIN, SEGMENT_OPACITY_MAX - i * SEGMENT_OPACITY_DECAY)}`); // Use constant
        });
    }

    function enlargeCursor() {
        ring.style.width = ENLARGED_RING_WIDTH;
        ring.style.height = ENLARGED_RING_HEIGHT;
        ring.style.borderColor = ENLARGED_RING_BORDER_COLOR;
        ring.style.boxShadow = ENLARGED_RING_BOX_SHADOW;
        sizeBoost = ENLARGED_SIZE_BOOST;
        updateSizes();
    }

    function resetCursor() {
        ring.style.width = DEFAULT_RING_WIDTH;
        ring.style.height = DEFAULT_RING_HEIGHT;
        ring.style.borderColor = DEFAULT_RING_BORDER_COLOR;
        ring.style.boxShadow = DEFAULT_RING_BOX_SHADOW;
        sizeBoost = DEFAULT_SIZE_BOOST;
        updateSizes();
    }

    function bindInteractiveHover() {
        document.querySelectorAll('a, button, [role="button"]').forEach(el => {
            el.addEventListener('mouseenter', enlargeCursor);
            el.addEventListener('mouseleave', resetCursor);
        });
    }

    snap(targetX, targetY);
    show();
    updateSizes();
    rafId = requestAnimationFrame(animate);

    window.addEventListener('mousemove', e => { targetX = e.clientX; targetY = e.clientY; }, { passive: true });
    window.addEventListener('mouseenter', show);
    window.addEventListener('mouseleave', hide);
    window.addEventListener('mousedown', () => setTranslate(ring, currentX, currentY));
    window.addEventListener('mouseup', resetCursor);

    document.addEventListener('visibilitychange', () => {
        document.hidden ? cancelAnimationFrame(rafId) : (rafId = requestAnimationFrame(animate));
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindInteractiveHover);
    } else {
        bindInteractiveHover();
    }
})();

// ── SCROLL FADE + BLUR BIDIRECIONAL ──
document.addEventListener('DOMContentLoaded', () => {
    let lastScrollY = window.scrollY;

    const OBSERVER_THRESHOLD_BOTTOM = 0; // Simplificado para 0
    const OBSERVER_ROOT_MARGIN = '0px'; // Simplificado para '0px'
    const STAGGER_FACTOR = 4;
    const STAGGER_DELAY_INCREMENT = 0.07;
    const STAGGER_DELAY_MAX = 0.21;

    const selector = [
        'section h1',
        'section h2',
        'section h3',
        'section p',
        'section img:not(#bg-video):not(.avatar)',
        '.stat-item',
        '.result-card',
        '.testimonial-pill',
        '.feature-card',
        '.pricing-card',
        '.support-card',
        '.btn-primary',
        '.hero-tag',
        '.hero-actions',
        '.hero-social'
    ].join(', ');

    const elements = [];
    document.querySelectorAll(selector).forEach(el => {
        if (el.closest('.no-scroll-fade')) return;
        el.classList.add('sf');
        elements.push(el);
    });

    // Atraso escalonado por ordem no DOM
    // elements.forEach((el, i) => { // Linha comentada temporariamente
    //     el.style.transitionDelay = `${Math.min(i % STAGGER_FACTOR * STAGGER_DELAY_INCREMENT, STAGGER_DELAY_MAX)}s`;
    // });

    const observer = new IntersectionObserver((entries) => {
        const scrollingDown = window.scrollY >= lastScrollY;

        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.remove('sf-out-top');
                entry.target.classList.add('sf-in');
            } else {
                entry.target.classList.remove('sf-in');
                if (scrollingDown) {
                    entry.target.classList.add('sf-out-top');
                } else {
                    entry.target.classList.remove('sf-out-top');
                }
            }
        });

        lastScrollY = window.scrollY;
    }, {
        threshold: [0], // Simplificado para [0]
        rootMargin: `0px 0px ${OBSERVER_ROOT_MARGIN} 0px`
    });

    elements.forEach(el => observer.observe(el));

    window.addEventListener('scroll', () => {
        lastScrollY = window.scrollY;
    }, { passive: true });
})();


// ── MOBILE MENU TOGGLE ──
(function() {
    const toggle = document.getElementById('mobile-toggle');
    const nav = document.getElementById('nav-links');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
        nav.classList.toggle('active');
        const isActive = nav.classList.contains('active');
        toggle.innerHTML = isActive 
            ? '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
            : '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>';
    });

    // Fechar ao clicar em um link
    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('active');
            toggle.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>';
        });
    });
})();
