/* ============================================
   SPARK-9 — MAIN APP ORCHESTRATION
   State management, event binding, transitions
   ============================================ */

(function () {
    'use strict';

    // ---- State ----
    const state = {
        introComplete: false,
        heroParticlesInitialized: false
    };

    // ---- Instances ----
    let introSequence = null;
    let particleSystem = null;
    let scrollAnimations = null;
    let teamInteractions = null;

    // ---- DOM Elements ----
    const introScreen = document.getElementById('intro-screen');
    const enterBtn = document.getElementById('enter-spark-btn');
    const mainContent = document.getElementById('main-content');
    const transitionOverlay = document.getElementById('transition-overlay');

    // ============================
    // INIT — Start intro on load
    // ============================
    function init() {
        // Start cinematic intro
        introSequence = new IntroSequence();
        introSequence.start();

        // Bind ENTER SPARK button
        if (enterBtn) {
            enterBtn.addEventListener('click', handleEnterSpark);
        }

        // Preload scroll animations (don't trigger yet)
        scrollAnimations = new ScrollAnimations();
    }

    // ============================
    // ENTER SPARK — Transition
    // ============================
    function handleEnterSpark(e) {
        if (state.introComplete) return;
        state.introComplete = true;

        // Get button position for radial expansion origin
        const rect = enterBtn.getBoundingClientRect();
        const cx = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
        const cy = ((rect.top + rect.height / 2) / window.innerHeight) * 100;

        // Set expansion origin
        transitionOverlay.style.setProperty('--cx', cx + '%');
        transitionOverlay.style.setProperty('--cy', cy + '%');

        // Phase 1: Spark expansion flash
        transitionOverlay.classList.add('active');
        introScreen.classList.add('exiting');

        // Phase 2: Fade out intro, show main content
        setTimeout(() => {
            // Hide intro
            introScreen.style.opacity = '0';
            introScreen.style.transition = 'opacity 0.5s ease';

            // Show main content
            mainContent.classList.add('visible');

            // Initialize hero particle system
            if (!state.heroParticlesInitialized) {
                particleSystem = new SparkParticleSystem();
                particleSystem.init();
                state.heroParticlesInitialized = true;
            }

            // Start scroll animations
            scrollAnimations.init();

            // Start team interactions
            teamInteractions = new TeamInteractions();
            teamInteractions.init();

            // Initialize portfolio lightbox
            initPortfolioLightbox();

            // Initialize footer parallax, particles and magnetic CTA
            initFooterParallax();
            initFooterParticles();
            initMagneticCTA();

            // Reveal hero content with stagger
            setTimeout(() => {
                scrollAnimations.revealHeroContent();
            }, 300);
        }, 800);

        // Phase 3: Clean up overlays
        setTimeout(() => {
            transitionOverlay.classList.add('fade-out');
            document.body.classList.remove('intro-active');

            setTimeout(() => {
                introScreen.style.display = 'none';
                transitionOverlay.style.display = 'none';

                // Destroy intro to free memory
                if (introSequence) introSequence.destroy();
            }, 600);
        }, 1400);
    }

    // ============================
    // Footer Parallax
    // ============================
    function initFooterParallax() {
        const footerSection = document.querySelector('.spark-footer-new');
        const parallaxBg = document.querySelector('.footer-glow-bg');
        if (!footerSection || !parallaxBg) return;

        window.addEventListener('scroll', () => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                parallaxBg.style.transform = '';
                return;
            }

            const rect = footerSection.getBoundingClientRect();
            const viewHeight = window.innerHeight;

            if (rect.top < viewHeight) {
                const scrolledIntoView = viewHeight - rect.top;
                const speed = 0.08;
                const translateY = scrolledIntoView * speed;
                parallaxBg.style.transform = `translate3d(-50%, calc(-50% + ${translateY}px), 0)`;
            }
        }, { passive: true });
    }

    // ============================
    // Footer Particles
    // ============================
    function initFooterParticles() {
        const canvas = document.getElementById('footer-particles') || document.getElementById('footer-particles-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let particles = [];
        let width = 0;
        let height = 0;

        function resize() {
            const rect = canvas.parentElement.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            canvas.width = width * window.devicePixelRatio;
            canvas.height = height * window.devicePixelRatio;
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';
            ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        }

        function createParticles() {
            const count = Math.min(30, Math.floor(width / 40));
            particles = [];
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    size: 0.5 + Math.random() * 1.5,
                    vx: (Math.random() - 0.5) * 0.15,
                    vy: -0.1 - Math.random() * 0.2, // Move upward slowly
                    opacity: 0.03 + Math.random() * 0.07
                });
            }
        }

        function draw() {
            if (!document.body.contains(canvas)) return;

            // Robust check: re-initialize if parent had 0 width/height originally
            if (width === 0 || height === 0) {
                resize();
                if (width > 0 && height > 0) {
                    createParticles();
                }
            }

            ctx.clearRect(0, 0, width, height);

            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                return;
            }

            ctx.fillStyle = '#D4A853';

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;

                // Wrap around edges
                if (p.x < 0) p.x = width;
                if (p.x > width) p.x = 0;
                if (p.y < 0) p.y = height;
                if (p.y > height) p.y = height;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(212, 168, 83, ${p.opacity})`;
                ctx.fill();
            }

            requestAnimationFrame(draw);
        }

        resize();
        createParticles();
        draw();

        window.addEventListener('resize', () => {
            resize();
            createParticles();
        }, { passive: true });
    }

    // ============================
    // Magnetic CTA Button
    // ============================
    function initMagneticCTA() {
        const btn = document.getElementById('btn-contact');
        if (!btn) return;

        btn.addEventListener('mousemove', (e) => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                btn.style.transform = '';
                return;
            }

            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            const strength = 0.35;
            btn.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0) scale(1.03)`;
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    }

    // ============================
    // Portfolio Lightbox
    // ============================
    function initPortfolioLightbox() {
        const lightbox = document.getElementById('portfolio-lightbox');
        if (!lightbox) return;

        const lightboxImg = document.getElementById('lightbox-img');
        const closeBtn = lightbox.querySelector('.lightbox-close');
        const prevBtn = lightbox.querySelector('.lightbox-prev');
        const nextBtn = lightbox.querySelector('.lightbox-next');
        const dotsContainer = lightbox.querySelector('.lightbox-dots');
        const cards = document.querySelectorAll('.portfolio-card');

        let currentImages = [];
        let currentIndex = 0;
        let touchStartX = 0;
        let touchEndX = 0;

        function openGallery(images, index = 0) {
            currentImages = images;
            currentIndex = index;
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
            showImage(currentIndex);
            renderDots();
        }

        function closeGallery() {
            lightbox.classList.remove('active');
            document.body.style.overflow = ''; // Restore scroll
            if (lightboxImg) {
                lightboxImg.classList.remove('loaded');
                lightboxImg.src = '';
            }
        }

        function showImage(index) {
            if (!lightboxImg || currentImages.length === 0) return;
            
            // Out transition
            lightboxImg.classList.remove('loaded');
            
            setTimeout(() => {
                lightboxImg.src = currentImages[index];
                
                // When new image is loaded, add the loaded class
                lightboxImg.onload = () => {
                    lightboxImg.classList.add('loaded');
                };
            }, 150);

            // Update active dot
            const dots = dotsContainer.querySelectorAll('.lightbox-dot');
            dots.forEach((dot, idx) => {
                if (idx === index) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });

            // Show/hide navigation arrows based on count
            if (currentImages.length <= 1) {
                prevBtn.style.display = 'none';
                nextBtn.style.display = 'none';
            } else {
                prevBtn.style.display = 'flex';
                nextBtn.style.display = 'flex';
            }
        }

        function showNext() {
            if (currentImages.length <= 1) return;
            currentIndex = (currentIndex + 1) % currentImages.length;
            showImage(currentIndex);
        }

        // Use custom name here to avoid shadowing
        function showPreviousImage() {
            if (currentImages.length <= 1) return;
            currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
            showImage(currentIndex);
        }

        function renderDots() {
            if (!dotsContainer) return;
            dotsContainer.innerHTML = '';
            if (currentImages.length <= 1) return;

            currentImages.forEach((_, idx) => {
                const dot = document.createElement('div');
                dot.className = 'lightbox-dot';
                if (idx === currentIndex) dot.classList.add('active');
                dot.addEventListener('click', () => {
                    currentIndex = idx;
                    showImage(currentIndex);
                });
                dotsContainer.appendChild(dot);
            });
        }

        // Attach event to cards
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                const imagesStr = card.getAttribute('data-images');
                if (!imagesStr) return;
                const images = imagesStr.split(',');
                openGallery(images, 0);
            });
        });

        // Close events
        closeBtn.addEventListener('click', closeGallery);
        lightbox.addEventListener('click', (e) => {
            // Close if clicking outside the image
            if (e.target === lightbox || e.target === lightbox.querySelector('.lightbox-content')) {
                closeGallery();
            }
        });

        // Navigation clicks
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showPreviousImage();
        });
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            showNext();
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') closeGallery();
            if (e.key === 'ArrowRight') showNext();
            if (e.key === 'ArrowLeft') showPreviousImage();
        });

        // Swipe gestures for mobile
        lightbox.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        lightbox.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });

        function handleSwipe() {
            const threshold = 50;
            if (touchEndX < touchStartX - threshold) {
                // Swipe Left -> Next
                showNext();
            }
            if (touchEndX > touchStartX + threshold) {
                // Swipe Right -> Prev
                showPreviousImage();
            }
        }
    }

    // ============================
    // Smooth scroll for nav links
    // ============================
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link) return;

        const targetId = link.getAttribute('href');
        const target = document.querySelector(targetId);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });

    // ============================
    // Boot
    // ============================
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
