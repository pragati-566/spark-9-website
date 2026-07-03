/* ============================================
   SPARK-9 — HERO PARTICLE SYSTEM
   Interactive 3D spark energy sculpture
   Canvas 2D with depth simulation
   ============================================ */

class SparkParticleSystem {
    constructor() {
        this.canvas = document.getElementById('hero-canvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.orbitalRings = [];
        this.energyTrails = [];
        this.running = false;
        this.time = 0;
        this.mouseX = 0;
        this.mouseY = 0;
        this.targetMouseX = 0;
        this.targetMouseY = 0;
        this.scrollY = 0;
        this.dpr = window.devicePixelRatio || 1;
        this.rotationAngle = 0;
        this.canvasRect = null;

        this.config = {
            particleCount: 400,
            ringCount: 4,
            coreSize: 25,
            maxOrbitRadius: 180,
            rotationSpeed: 0.08,
            mouseInfluence: 0.04,
            trailLength: 8,
            glowIntensity: 0.7
        };
    }

    init() {
        this.resize();
        this.createParticles();
        this.running = true;
        this.bindEvents();
        this.render(performance.now());
    }

    resize() {
        if (!this.canvas) return;
        const parent = this.canvas.parentElement;
        const w = parent.clientWidth;
        const h = parent.clientHeight;
        this.canvas.width = w * this.dpr;
        this.canvas.height = h * this.dpr;
        this.canvas.style.width = w + 'px';
        this.canvas.style.height = h + 'px';
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        this.width = w;
        this.height = h;
        this.centerX = w / 2;
        this.centerY = h / 2;
        this.canvasRect = this.canvas.getBoundingClientRect();
    }

    bindEvents() {
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            if (this.canvasRect) {
                this.targetMouseX = (e.clientX - this.canvasRect.left - this.width / 2) / this.width;
                this.targetMouseY = (e.clientY - this.canvasRect.top - this.height / 2) / this.height;
            }
        });
        window.addEventListener('scroll', () => {
            this.scrollY = window.scrollY;
        });
    }

    createParticles() {
        const { particleCount, ringCount, coreSize, maxOrbitRadius } = this.config;

        // Core cluster - dense center
        const coreCount = Math.floor(particleCount * 0.2);
        for (let i = 0; i < coreCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = Math.random() * coreSize;
            this.particles.push({
                // 3D position (projected to 2D)
                x3d: Math.sin(phi) * Math.cos(angle) * r,
                y3d: Math.sin(phi) * Math.sin(angle) * r,
                z3d: Math.cos(phi) * r,
                baseX: 0, baseY: 0, baseZ: 0,
                size: 1 + Math.random() * 2.5,
                opacity: 0.5 + Math.random() * 0.5,
                hue: Math.random() < 0.12 ? 200 : 35 + Math.random() * 15,
                saturation: 85 + Math.random() * 15,
                lightness: 55 + Math.random() * 20,
                type: 'core',
                orbitSpeed: (Math.random() - 0.5) * 0.5,
                orbitOffset: Math.random() * Math.PI * 2,
                pulseOffset: Math.random() * Math.PI * 2,
                trail: []
            });
        }

        // Orbital rings
        const ringParticles = Math.floor(particleCount * 0.5);
        const perRing = Math.floor(ringParticles / ringCount);
        for (let ring = 0; ring < ringCount; ring++) {
            const ringRadius = 40 + (maxOrbitRadius - 40) * (ring / (ringCount - 1));
            const tilt = (ring * 0.4) - 0.6; // Different tilt per ring

            for (let i = 0; i < perRing; i++) {
                const angle = (Math.PI * 2 * i) / perRing + Math.random() * 0.3;
                const radiusVar = ringRadius + (Math.random() - 0.5) * 15;
                const isBlue = Math.random() < 0.15;

                this.particles.push({
                    x3d: Math.cos(angle) * radiusVar,
                    y3d: Math.sin(angle) * radiusVar * Math.cos(tilt),
                    z3d: Math.sin(angle) * radiusVar * Math.sin(tilt),
                    baseX: 0, baseY: 0, baseZ: 0,
                    size: 0.8 + Math.random() * 1.8,
                    opacity: 0.3 + Math.random() * 0.5,
                    hue: isBlue ? 195 + Math.random() * 15 : 32 + Math.random() * 18,
                    saturation: isBlue ? 65 : 85 + Math.random() * 15,
                    lightness: isBlue ? 55 : 50 + Math.random() * 20,
                    type: 'ring',
                    ringIndex: ring,
                    orbitSpeed: 0.15 + ring * 0.05 + (Math.random() - 0.5) * 0.05,
                    orbitOffset: angle,
                    radiusBase: radiusVar,
                    tilt: tilt,
                    pulseOffset: Math.random() * Math.PI * 2,
                    trail: []
                });
            }
        }

        // Floating ambient sparks
        const ambientCount = particleCount - coreCount - ringParticles;
        for (let i = 0; i < ambientCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = maxOrbitRadius + 20 + Math.random() * 80;

            this.particles.push({
                x3d: Math.sin(phi) * Math.cos(angle) * r,
                y3d: Math.sin(phi) * Math.sin(angle) * r,
                z3d: Math.cos(phi) * r,
                baseX: 0, baseY: 0, baseZ: 0,
                size: 0.5 + Math.random() * 1.2,
                opacity: 0.1 + Math.random() * 0.25,
                hue: Math.random() < 0.3 ? 200 : 38 + Math.random() * 12,
                saturation: 70,
                lightness: 45 + Math.random() * 15,
                type: 'ambient',
                orbitSpeed: (Math.random() - 0.5) * 0.3,
                orbitOffset: Math.random() * Math.PI * 2,
                driftX: (Math.random() - 0.5) * 0.2,
                driftY: (Math.random() - 0.5) * 0.2,
                pulseOffset: Math.random() * Math.PI * 2,
                trail: []
            });
        }

        // Energy trails (connecting lines between particles)
        for (let ring = 0; ring < ringCount; ring++) {
            this.energyTrails.push({
                ring: ring,
                points: [],
                opacity: 0.08 + ring * 0.02
            });
        }
    }

    // 3D rotation (Y-axis + slight X tilt from mouse)
    rotatePoint(x, y, z, angleY, angleX) {
        // Y-axis rotation
        let x1 = x * Math.cos(angleY) - z * Math.sin(angleY);
        let z1 = x * Math.sin(angleY) + z * Math.cos(angleY);
        // X-axis rotation (mouse tilt)
        let y1 = y * Math.cos(angleX) - z1 * Math.sin(angleX);
        let z2 = y * Math.sin(angleX) + z1 * Math.cos(angleX);

        return { x: x1, y: y1, z: z2 };
    }

    // Project 3D to 2D with perspective
    project(x, y, z) {
        const fov = 500;
        const scale = fov / (fov + z);
        return {
            x: this.centerX + x * scale,
            y: this.centerY + y * scale,
            scale: scale
        };
    }

    render(timestamp) {
        if (!this.running) return;

        this.time = timestamp * 0.001;
        this.rotationAngle += this.config.rotationSpeed * 0.016; // 60fps normalized

        // Smooth mouse
        this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
        this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

        const ctx = this.ctx;
        const w = this.width;
        const h = this.height;

        // Clear
        ctx.clearRect(0, 0, w, h);

        // Scroll parallax offset
        const scrollOffset = this.scrollY * 0.15;

        // Mouse-driven rotation offsets
        const mouseRotY = this.mouseX * this.config.mouseInfluence * 2;
        const mouseRotX = this.mouseY * this.config.mouseInfluence;

        const totalRotY = this.rotationAngle + mouseRotY;
        const totalRotX = mouseRotX * 0.5;

        // Central glow
        const gradient = ctx.createRadialGradient(
            this.centerX, this.centerY - scrollOffset * 0.5, 0,
            this.centerX, this.centerY - scrollOffset * 0.5, 200
        );
        gradient.addColorStop(0, `rgba(212, 168, 83, ${0.06 * this.config.glowIntensity})`);
        gradient.addColorStop(0.3, `rgba(212, 168, 83, ${0.025 * this.config.glowIntensity})`);
        gradient.addColorStop(0.6, `rgba(77, 168, 218, ${0.008 * this.config.glowIntensity})`);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        // Sort particles by Z for depth ordering
        const projected = this.particles.map((p, idx) => {
            let x = p.x3d;
            let y = p.y3d;
            let z = p.z3d;

            // Animate ring particles orbital motion
            if (p.type === 'ring') {
                const orbitAngle = p.orbitOffset + this.time * p.orbitSpeed;
                const r = p.radiusBase + Math.sin(this.time * 0.5 + p.pulseOffset) * 5;
                x = Math.cos(orbitAngle) * r;
                y = Math.sin(orbitAngle) * r * Math.cos(p.tilt);
                z = Math.sin(orbitAngle) * r * Math.sin(p.tilt);
            } else if (p.type === 'core') {
                // Gentle pulsing for core
                const pulse = 1 + Math.sin(this.time * 1.5 + p.pulseOffset) * 0.15;
                x = p.x3d * pulse;
                y = p.y3d * pulse;
                z = p.z3d * pulse;
            } else if (p.type === 'ambient') {
                // Gentle drift
                x = p.x3d + Math.sin(this.time * 0.3 + p.orbitOffset) * 20;
                y = p.y3d + Math.cos(this.time * 0.2 + p.orbitOffset) * 20;
                z = p.z3d + Math.sin(this.time * 0.4 + p.pulseOffset) * 15;
            }

            // Apply 3D rotation
            const rotated = this.rotatePoint(x, y, z, totalRotY, totalRotX);

            // Apply scroll offset
            rotated.y -= scrollOffset * 0.5;

            // Project to 2D
            const proj = this.project(rotated.x, rotated.y, rotated.z);

            // Update trail
            p.trail.push({ x: proj.x, y: proj.y, scale: proj.scale });
            if (p.trail.length > this.config.trailLength) p.trail.shift();

            return {
                idx: idx,
                particle: p,
                x: proj.x,
                y: proj.y,
                z: rotated.z,
                scale: proj.scale
            };
        });

        // Sort by Z (back to front)
        projected.sort((a, b) => a.z - b.z);

        // Draw connection lines between nearby ring particles (energy web)
        ctx.lineWidth = 0.5;
        for (let i = 0; i < projected.length; i++) {
            const a = projected[i];
            if (a.particle.type !== 'ring') continue;

            for (let j = i + 1; j < Math.min(i + 15, projected.length); j++) {
                const b = projected[j];
                if (b.particle.type !== 'ring') continue;
                if (a.particle.ringIndex !== b.particle.ringIndex) continue;

                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 60) {
                    const alpha = (1 - dist / 60) * 0.06 * a.scale;
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(212, 168, 83, ${alpha})`;
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
        }

        // Draw particles
        for (const item of projected) {
            const p = item.particle;
            const { x, y, scale } = item;

            const adjustedSize = p.size * scale;
            const depthOpacity = Math.max(0.1, Math.min(1, scale));
            const pulse = 1 + Math.sin(this.time * 2 + p.pulseOffset) * 0.15;
            const finalOpacity = p.opacity * depthOpacity * pulse;

            // Draw trail
            if (p.trail.length > 2 && p.type !== 'ambient') {
                ctx.beginPath();
                ctx.moveTo(p.trail[0].x, p.trail[0].y);
                for (let t = 1; t < p.trail.length; t++) {
                    ctx.lineTo(p.trail[t].x, p.trail[t].y);
                }
                ctx.strokeStyle = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${finalOpacity * 0.15})`;
                ctx.lineWidth = adjustedSize * 0.4;
                ctx.stroke();
            }

            // Draw glow
            if (adjustedSize > 1 && p.type !== 'ambient') {
                ctx.beginPath();
                ctx.arc(x, y, adjustedSize * 3, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${finalOpacity * 0.04})`;
                ctx.fill();
            }

            // Draw particle
            ctx.beginPath();
            ctx.arc(x, y, adjustedSize, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${finalOpacity})`;
            ctx.shadowBlur = adjustedSize * 4;
            ctx.shadowColor = `hsla(${p.hue}, ${p.saturation}%, ${p.lightness}%, ${finalOpacity * 0.3})`;
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        // Outer glow ring (subtle)
        ctx.beginPath();
        ctx.arc(this.centerX, this.centerY - scrollOffset * 0.5, 140 + Math.sin(this.time * 0.5) * 10, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(212, 168, 83, ${0.015 + Math.sin(this.time * 0.8) * 0.005})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        requestAnimationFrame((t) => this.render(t));
    }

    destroy() {
        this.running = false;
    }
}

window.SparkParticleSystem = SparkParticleSystem;
