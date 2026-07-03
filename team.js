/* ============================================
   SPARK-9 — TEAM SECTION INTERACTIONS
   Counter animations, mouse spotlight, mosaic effects
   ============================================ */

class TeamInteractions {
    constructor() {
        this.countersAnimated = false;
        this.spotlight = document.getElementById('team-spotlight');
        this.teamSection = document.querySelector('.team-section-new');
    }

    init() {
        this.setupCounterObserver();
        this.setupMouseSpotlight();
    }

    // ---- Animated Counters ----
    setupCounterObserver() {
        const statsSection = document.querySelector('.team-stats-section');
        if (!statsSection) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.countersAnimated) {
                    this.countersAnimated = true;
                    this.animateCounters();
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.3
        });

        observer.observe(statsSection);
    }

    animateCounters() {
        const counters = document.querySelectorAll('.team-stat-number[data-count]');
        
        counters.forEach((counter, index) => {
            const target = parseInt(counter.dataset.count);
            const duration = 2000; // 2 seconds
            const delay = index * 200; // Stagger

            setTimeout(() => {
                const startTime = performance.now();

                const update = (currentTime) => {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);

                    // Ease out cubic for smooth deceleration
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const current = Math.round(eased * target);

                    counter.textContent = current;

                    if (progress < 1) {
                        requestAnimationFrame(update);
                    } else {
                        counter.textContent = target;
                    }
                };

                requestAnimationFrame(update);
            }, delay);
        });
    }

    // ---- Mouse-follow Spotlight ----
    setupMouseSpotlight() {
        if (!this.teamSection || !this.spotlight) return;

        this.teamSection.addEventListener('mousemove', (e) => {
            const rect = this.teamSection.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            this.spotlight.style.left = x + 'px';
            this.spotlight.style.top = y + 'px';
        });
    }
}

window.TeamInteractions = TeamInteractions;
