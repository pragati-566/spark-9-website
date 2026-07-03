/* ============================================
   SPARK-9 — NUMBERS COUNTER ANIMATION
   Animated count-up for the "SPARK story in numbers" section
   ============================================ */

(function () {
    'use strict';

    function animateCounter(el, target, duration) {
        const start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-out cubic for premium feel
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + (target - start) * eased);

            el.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    function initNumberCounters() {
        const counters = document.querySelectorAll('[data-count-to]');
        if (!counters.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.dataset.countTo, 10);
                    const duration = target > 100 ? 2200 : 1600; // longer for bigger numbers

                    // Small delay for stagger effect
                    const card = el.closest('.numbers-card');
                    const delay = card ? parseInt(card.dataset.delay || '0') * 200 : 0;

                    setTimeout(() => {
                        animateCounter(el, target, duration);
                    }, delay + 300);

                    observer.unobserve(el);
                }
            });
        }, {
            root: null,
            rootMargin: '0px 0px -50px 0px',
            threshold: 0.3
        });

        counters.forEach(counter => observer.observe(counter));
    }

    // Boot
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initNumberCounters);
    } else {
        initNumberCounters();
    }
})();
