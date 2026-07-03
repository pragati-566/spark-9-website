/* ============================================
   SPARK-9 — CINEMATIC INTRO SEQUENCE
   Spark birth → Energy gathering → Logo reveal → ENTER SPARK button
   ============================================ */

class IntroSequence {
    constructor() {
        this.canvas = document.getElementById('intro-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.logo = document.getElementById('intro-logo');
        this.enterBtn = document.getElementById('enter-spark-btn');
        this.btnSparks = document.getElementById('btn-sparks');

        this.particles = [];
        this.trailParticles = [];
        this.phase = 0; // 0=void, 1=spark-birth, 2=gathering, 3=logo, 4=button, 5=idle
        this.startTime = 0;
        this.running = true;
        this.mouseX = 0;
        this.mouseY = 0;
        this.centerX = 0;
        this.centerY = 0;
        this.dpr = window.devicePixelRatio || 1;

        this.resize();
        this.bindEvents();
    }

    resize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        this.canvas.width = w * this.dpr;
        this.canvas.height = h * this.dpr;
        this.canvas.style.width = w + 'px';
        this.canvas.style.height = h + 'px';
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.centerX = w / 2;
        this.centerY = h / 2;
    }

    bindEvents() {
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        // Button hover spark effect
        if (this.enterBtn) {
            this.enterBtn.addEventListener('mouseenter', () => this.startBtnSparks());
            this.enterBtn.addEventListener('mouseleave', () => this.stopBtnSparks());
        }
    }

    // ---- Particle creation ----
    createBirthParticle() {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.3 + Math.random() * 1.5;
        const isBlue = Math.random() < 0.15;
        return {
            x: this.centerX,
            y: this.centerY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 1 + Math.random() * 2.5,
            opacity: 0.5 + Math.random() * 0.5,
            life: 1,
            decay: 0.003 + Math.random() * 0.005,
            hue: isBlue ? 200 : 35 + Math.random() * 15,
            saturation: isBlue ? 70 : 90 + Math.random() * 10,
            lightness: isBlue ? 60 : 55 + Math.random() * 15,
            trail: [],
            maxTrail: 6 + Math.floor(Math.random() * 8)
        };
    }

    createGatherParticle(targetX, targetY) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 200 + Math.random() * 300;
        const isBlue = Math.random() < 0.12;
        return {
            x: this.centerX + Math.cos(angle) * dist,
            y: this.centerY + Math.sin(angle) * dist,
            targetX: targetX,
            targetY: targetY,
            vx: 0,
            vy: 0,
            size: 1 + Math.random() * 2,
            opacity: 0,
            life: 1,
            decay: 0,
            hue: isBlue ? 200 : 35 + Math.random() * 15,
            saturation: isBlue ? 70 : 90 + Math.random() * 10,
            lightness: isBlue ? 60 : 55 + Math.random() * 15,
            trail: [],
            maxTrail: 5 + Math.floor(Math.random() * 5),
            gathered: false,
            gatherSpeed: 0.01 + Math.random() * 0.02
        };
    }

    createAmbientParticle() {
        const isBlue = Math.random() < 0.2;
        return {
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            size: 0.5 + Math.random() * 1.5,
            opacity: 0.1 + Math.random() * 0.3,
            life: 1,
            decay: 0,
            hue: isBlue ? 200 : 35 + Math.random() * 15,
            saturation: isBlue ? 50 : 80,
            lightness: isBlue ? 50 : 50 + Math.random() * 10,
            trail: [],
            maxTrail: 0,
            pulse: Math.random() * Math.PI * 2,
            pulseSpeed: 0.01 + Math.random() * 0.02
        };
    }

    // ---- Generate logo shape target positions ----
    generateLogoTargets(count) {
        const targets = [];
        const cx = this.centerX;
        const cy = this.centerY - 30;

        // Arc - outer ring
        for (let i = 0; i < count * 0.4; i++) {
            const angle = -0.5 + (Math.PI * 2.2) * (i / (count * 0.4));
            const radius = 55 + Math.random() * 8;
            targets.push({
                x: cx + Math.cos(angle) * radius,
                y: cy + Math.sin(angle) * radius
            });
        }

        // Star points - 8-pointed star
        const starPoints = 8;
        for (let i = 0; i < count * 0.35; i++) {
            const angle = (Math.PI * 2 * i) / (count * 0.35);
            const isPoint = (i % Math.floor(count * 0.35 / starPoints)) < 3;
            const radius = isPoint ? 30 + Math.random() * 15 : 10 + Math.random() * 12;
            targets.push({
                x: cx + Math.cos(angle) * radius,
                y: cy + Math.sin(angle) * radius
            });
        }

        // Center glow cluster
        for (let i = 0; i < count * 0.25; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.random() * 8;
            targets.push({
                x: cx + Math.cos(angle) * radius,
                y: cy + Math.sin(angle) * radius
            });
        }

        return targets;
    }

    // ---- Phases ----
    startPhase1() {
        // Spark birth - particles emit from center
        this.phase = 1;
        this.particles = [];

        // Ambient particles
        for (let i = 0; i < 30; i++) {
            this.particles.push(this.createAmbientParticle());
        }
    }

    startPhase2() {
        // Gathering - particles move toward logo shape
        this.phase = 2;
        const targets = this.generateLogoTargets(120);
        this.gatherParticles = targets.map(t => this.createGatherParticle(t.x, t.y));
    }

    startPhase3() {
        // Logo reveal
        this.phase = 3;
        if (this.logo) {
            this.logo.classList.add('visible');
        }
    }

    startPhase4() {
        // Button appear
        this.phase = 4;
        if (this.enterBtn) {
            this.enterBtn.classList.add('visible');
        }
    }

    // ---- Button spark effects ----
    btnSparkInterval = null;

    startBtnSparks() {
        this.btnSparkInterval = setInterval(() => {
            if (!this.btnSparks) return;
            const spark = document.createElement('span');
            spark.className = 'btn-spark-particle';
            const rect = this.enterBtn.getBoundingClientRect();

            // Random position on border
            const side = Math.floor(Math.random() * 4);
            let x, y;
            switch (side) {
                case 0: x = Math.random() * rect.width; y = 0; break;
                case 1: x = rect.width; y = Math.random() * rect.height; break;
                case 2: x = Math.random() * rect.width; y = rect.height; break;
                case 3: x = 0; y = Math.random() * rect.height; break;
            }

            const tx = (Math.random() - 0.5) * 60;
            const ty = (Math.random() - 0.5) * 60 - 20;
            spark.style.left = x + 'px';
            spark.style.top = y + 'px';
            spark.style.setProperty('--tx', tx + 'px');
            spark.style.setProperty('--ty', ty + 'px');
            this.btnSparks.appendChild(spark);

            setTimeout(() => spark.remove(), 1000);
        }, 60);
    }

    stopBtnSparks() {
        if (this.btnSparkInterval) {
            clearInterval(this.btnSparkInterval);
            this.btnSparkInterval = null;
        }
    }

    // ---- Render ----
    update(time) {
        if (!this.running) return;

        const elapsed = Math.max(0, (performance.now() - this.startTime) / 1000);

        // Phase transitions (timed)
        if (this.phase === 0 && elapsed > 0.3) this.startPhase1();
        if (this.phase === 1 && elapsed > 1.5) this.startPhase2();
        if (this.phase === 2 && elapsed > 3.5) this.startPhase3();
        if (this.phase === 3 && elapsed > 4.5) this.startPhase4();
        if (this.phase === 4 && elapsed > 5.0) this.phase = 5;

        const ctx = this.ctx;
        const w = window.innerWidth;
        const h = window.innerHeight;

        // Clear with fade trail
        ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.fillRect(0, 0, w, h);

        // Mouse influence
        const mx = (this.mouseX - this.centerX) * 0.02;
        const my = (this.mouseY - this.centerY) * 0.02;

        // Phase 1: Birth particles
        if (this.phase >= 1) {
            // Emit new particles during birth phase
            if (this.phase === 1 && this.particles.length < 100) {
                for (let i = 0; i < 3; i++) {
                    this.particles.push(this.createBirthParticle());
                }
            }

            // Update & draw ambient particles
            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];

                if (p.pulse !== undefined) {
                    p.pulse += p.pulseSpeed;
                    p.opacity = 0.1 + Math.sin(p.pulse) * 0.15;
                }

                p.x += p.vx + mx * 0.3;
                p.y += p.vy + my * 0.3;
                p.life -= p.decay;

                if (p.life <= 0) {
                    this.particles.splice(i, 1);
                    if (this.phase === 1) {
                        this.particles.push(this.createBirthParticle());
                    }
                    continue;
                }

                // Trail
                if (p.maxTrail > 0) {
                    p.trail.push({ x: p.x, y: p.y });
                    if (p.trail.length > p.maxTrail) p.trail.shift();
                }

                // Draw trail
                if (p.trail.length > 1) {
                    for (let t = 0; t < p.trail.length - 1; t++) {
                        const alpha = (t / p.trail.length) * p.opacity * p.life * 0.3;
                        ctx.beginPath();
                        ctx.strokeStyle = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${alpha})`;
                        ctx.lineWidth = p.size * 0.5;
                        ctx.moveTo(p.trail[t].x, p.trail[t].y);
                        ctx.lineTo(p.trail[t + 1].x, p.trail[t + 1].y);
                        ctx.stroke();
                    }
                }

                // Draw particle
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${p.opacity * p.life})`;
                ctx.shadowBlur = 15;
                ctx.shadowColor = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${p.opacity * p.life * 0.5})`;
                ctx.fill();
                ctx.shadowBlur = 0;
            }
        }

        // Phase 2: Gathering particles
        if (this.phase >= 2 && this.gatherParticles) {
            for (let i = 0; i < this.gatherParticles.length; i++) {
                const p = this.gatherParticles[i];

                // Ease toward target
                const dx = p.targetX - p.x;
                const dy = p.targetY - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist > 1) {
                    p.x += dx * p.gatherSpeed;
                    p.y += dy * p.gatherSpeed;
                    p.gatherSpeed = Math.min(p.gatherSpeed + 0.0005, 0.08);
                } else {
                    p.gathered = true;
                    // Gentle orbit when gathered
                    const orbitAngle = time * 0.0003 + i * 0.1;
                    p.x = p.targetX + Math.cos(orbitAngle) * 2;
                    p.y = p.targetY + Math.sin(orbitAngle) * 2;
                }

                // Fade in
                p.opacity = Math.min(p.opacity + 0.02, 0.6 + Math.random() * 0.3);

                // Mouse parallax on gathered particles
                if (p.gathered) {
                    p.x += mx * 0.5;
                    p.y += my * 0.5;
                }

                // Trail
                p.trail.push({ x: p.x, y: p.y });
                if (p.trail.length > p.maxTrail) p.trail.shift();

                // Draw trail
                if (p.trail.length > 1) {
                    for (let t = 0; t < p.trail.length - 1; t++) {
                        const alpha = (t / p.trail.length) * p.opacity * 0.25;
                        ctx.beginPath();
                        ctx.strokeStyle = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${alpha})`;
                        ctx.lineWidth = p.size * 0.4;
                        ctx.moveTo(p.trail[t].x, p.trail[t].y);
                        ctx.lineTo(p.trail[t + 1].x, p.trail[t + 1].y);
                        ctx.stroke();
                    }
                }

                // Draw
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${p.opacity})`;
                ctx.shadowBlur = 12;
                ctx.shadowColor = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${p.opacity * 0.4})`;
                ctx.fill();
                ctx.shadowBlur = 0;
            }
        }

        // Central glow (phases 1-2)
        if (this.phase >= 1 && this.phase <= 3) {
            const glowIntensity = this.phase === 1 ? Math.min((elapsed - 0.3) / 1, 0.6) :
                this.phase === 2 ? 0.6 - (elapsed - 1.5) * 0.1 : 0.2;
            const gradient = ctx.createRadialGradient(
                this.centerX + mx, this.centerY - 30 + my, 0,
                this.centerX + mx, this.centerY - 30 + my, 120
            );
            gradient.addColorStop(0, `rgba(212, 168, 83, ${glowIntensity * 0.15})`);
            gradient.addColorStop(0.3, `rgba(212, 168, 83, ${glowIntensity * 0.06})`);
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, w, h);
        }

        // Phase 5: Idle ambient - keep gentle particles floating
        if (this.phase === 5) {
            // Add ambient particles if needed
            if (this.particles.length < 20) {
                this.particles.push(this.createAmbientParticle());
            }
        }

        requestAnimationFrame((t) => this.update(t));
    }

    start() {
        document.body.classList.add('intro-active');
        this.startTime = performance.now();
        requestAnimationFrame((t) => this.update(t));
    }

    destroy() {
        this.running = false;
        this.stopBtnSparks();
    }
}

// Export for main.js
window.IntroSequence = IntroSequence;
