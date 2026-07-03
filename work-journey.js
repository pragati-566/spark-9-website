/* ============================================
   SPARK-9 — WORK JOURNEY (Premium Showcase)
   Timeline menus, phone viewports, tilted cards
   ============================================ */

class WorkJourney {
    constructor() {
        this.section = document.querySelector('.wj-section-premium');
        this.menuCards = document.querySelectorAll('.wj-menu-card');
        this.phoneScreenCards = document.querySelectorAll('.wj-phone-screen-card');
        this.phoneMock = document.getElementById('wj-phone-mock');
        this.stackedCards = document.querySelectorAll('.wj-stacked-card');
        
        this.activeStep = 0;
        this.ticking = false;
    }

    init() {
        if (!this.section) return;
        this.setupMenuClicks();
        this.setupMouseTilt();
        this.setupScrollReveal();
        this.switchStep(0); // Start with first step
    }

    setupMenuClicks() {
        this.menuCards.forEach((card, index) => {
            card.addEventListener('click', () => {
                this.switchStep(index);
            });
        });
    }

    switchStep(index) {
        this.activeStep = index;

        // 1. Update left timeline active card
        this.menuCards.forEach((card, idx) => {
            if (idx === index) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });

        // 2. Update phone screen active card
        this.phoneScreenCards.forEach((screen, idx) => {
            if (idx === index) {
                screen.classList.add('active');
            } else {
                screen.classList.remove('active');
            }
        });

        // 3. Update right column stacked cards focus
        // Steps 0, 1 -> Card 0 (Swadhistam)
        // Steps 2, 3 -> Card 1 (Pizza)
        // Step 4     -> Card 2 (Florist)
        let targetCardIndex = 0;
        if (index === 2 || index === 3) targetCardIndex = 1;
        else if (index === 4) targetCardIndex = 2;

        this.stackedCards.forEach((card, idx) => {
            if (idx === targetCardIndex) {
                card.classList.add('focused');
            } else {
                card.classList.remove('focused');
            }
        });
    }

    setupMouseTilt() {
        if (!this.phoneMock) return;

        this.section.addEventListener('mousemove', (e) => {
            if (window.innerWidth < 768) return; // Disable on small screens
            
            const rect = this.section.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Subtle 3D tilt calculation
            const tiltX = -(y / rect.height) * 12;
            const tiltY = (x / rect.width) * 12;
            
            this.phoneMock.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.02)`;
        });

        this.section.addEventListener('mouseleave', () => {
            this.phoneMock.style.transform = 'rotateX(1deg) rotateY(1deg) scale(1)';
        });
    }

    setupScrollReveal() {
        // Optional scroll listener to auto-highlight steps on scroll
        window.addEventListener('scroll', () => {
            if (this.ticking) return;
            this.ticking = true;
            
            requestAnimationFrame(() => {
                const rect = this.section.getBoundingClientRect();
                const viewHeight = window.innerHeight;
                
                // If section is in viewport
                if (rect.top < viewHeight * 0.5 && rect.bottom > viewHeight * 0.5) {
                    const totalHeight = rect.height;
                    const scrolledIntoSection = Math.abs(rect.top);
                    const progress = scrolledIntoSection / (totalHeight - viewHeight * 0.5);
                    
                    const calculatedStep = Math.max(0, Math.min(4, Math.floor(progress * 5)));
                    if (calculatedStep !== this.activeStep) {
                        this.switchStep(calculatedStep);
                    }
                }
                
                this.ticking = false;
            });
        }, { passive: true });
    }
}

window.WorkJourney = WorkJourney;
