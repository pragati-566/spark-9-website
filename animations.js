/* ============================================
   SPARK-9 — SCROLL ANIMATIONS & REVEALS
   Intersection Observer + Parallax + Mouse tracking
   ============================================ */

class ScrollAnimations {
    constructor() {
        this.heroLeft = null;
        this.scrollIndicator = null;
        this.sections = [];
        this.parallaxElements = [];
        this.revealElements = [];
        this.ticking = false;
    }

    init() {
        this.cacheElements();
        this.setupIntersectionObserver();
        this.setupScrollListener();
        this.setupNavScroll();
    }

    cacheElements() {
        this.heroLeft = document.querySelector('.hero-left');
        this.scrollIndicator = document.querySelector('.scroll-indicator');
        this.revealElements = document.querySelectorAll('[data-reveal]');
        this.headlineLines = document.querySelectorAll('.headline-line');
        this.heroDescription = document.querySelector('.hero-description');
        this.heroButtons = document.querySelector('.hero-buttons');
        this.nav = document.querySelector('.main-nav');
    }

    // ---- Intersection Observer for scroll reveals ----
    setupIntersectionObserver() {
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -80px 0px',
            threshold: 0.1
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const delay = parseInt(el.dataset.delay || '0') * 150;

                    setTimeout(() => {
                        el.classList.add('revealed');
                    }, delay);

                    observer.unobserve(el);
                }
            });
        }, observerOptions);

        this.revealElements.forEach(el => observer.observe(el));
    }

    // ---- Hero content reveal (triggered from main.js) ----
    revealHeroContent() {
        // Staggered headline reveal
        this.headlineLines.forEach((line, i) => {
            setTimeout(() => {
                line.classList.add('revealed');
            }, 300 + i * 200);
        });

        // Description
        setTimeout(() => {
            if (this.heroDescription) this.heroDescription.classList.add('revealed');
        }, 900);

        // Buttons
        setTimeout(() => {
            if (this.heroButtons) this.heroButtons.classList.add('revealed');
        }, 1100);

        // Scroll indicator
        setTimeout(() => {
            if (this.scrollIndicator) this.scrollIndicator.classList.add('revealed');
        }, 1500);
    }

    // ---- Nav scroll effect ----
    setupNavScroll() {
        // Check on scroll
        const checkNav = () => {
            if (this.nav) {
                if (window.scrollY > 50) {
                    this.nav.classList.add('scrolled');
                } else {
                    this.nav.classList.remove('scrolled');
                }
            }
        };

        window.addEventListener('scroll', checkNav, { passive: true });
        checkNav();
    }

    // ---- Parallax on scroll ----
    setupScrollListener() {
        const heroRight = document.querySelector('.hero-right');
        const heroLeftEl = document.querySelector('.hero-left');
        const bgLines = document.querySelectorAll('.bg-line');

        window.addEventListener('scroll', () => {
            if (this.ticking) return;
            this.ticking = true;

            requestAnimationFrame(() => {
                const scrollY = window.scrollY;
                const vh = window.innerHeight;

                // Hero parallax
                if (heroRight && scrollY < vh) {
                    const progress = scrollY / vh;
                    heroRight.style.transform = `translateY(${scrollY * 0.1}px)`;
                    heroLeftEl.style.transform = `translateY(${scrollY * 0.05}px)`;
                }

                // Fade scroll indicator
                if (this.scrollIndicator && scrollY < vh) {
                    const fadeProgress = Math.max(0, 1 - scrollY / (vh * 0.3));
                    this.scrollIndicator.style.opacity = fadeProgress;
                }

                // Background lines parallax
                bgLines.forEach((line, i) => {
                    const speed = 0.02 + i * 0.01;
                    line.style.transform = `translateY(${scrollY * speed}px)`;
                });

                this.ticking = false;
            });
        }, { passive: true });
    }
}

window.ScrollAnimations = ScrollAnimations;
