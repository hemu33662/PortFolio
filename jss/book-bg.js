const canvas = document.getElementById('hero-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];

// Configuration
const particleCount = 35;
const connectionDistance = 150;
const mouseDistance = 180;
const particleSpeed = 0.5;

// BookVault Palette
const bookColors = [
    '#3b82f6', // Primary Blue
    '#10b981', // Accent Emerald
    '#8b5cf6', // Secondary Purple
    '#06b6d4'  // Cyan
];

function resize() {
    if (!canvas.parentElement) return;
    width = canvas.width = canvas.parentElement.offsetWidth;
    height = canvas.height = canvas.parentElement.offsetHeight;
}

window.addEventListener('resize', resize);

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * particleSpeed;
        this.vy = (Math.random() - 0.5) * particleSpeed;

        this.color = bookColors[Math.floor(Math.random() * bookColors.length)];
        this.w = 20 + Math.random() * 10;
        this.h = this.w * 0.72;
        this.opacity = 0.3 + Math.random() * 0.4;
        this.rotation = (Math.random() - 0.5) * 0.8;
        this.rotationSpeed = (Math.random() - 0.5) * 0.008;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;

        if (this.x < -20) this.x = width + 20;
        if (this.x > width + 20) this.x = -20;
        if (this.y < -20) this.y = height + 20;
        if (this.y > height + 20) this.y = -20;

        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouseDistance && distance > 0) {
            const force = (mouseDistance - distance) / mouseDistance;
            this.x -= (dx / distance) * force * 2;
            this.y -= (dy / distance) * force * 2;
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = this.opacity;

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;

        const hw = this.w / 2;
        const hh = this.h / 2;
        const dip = this.h * 0.14;

        // Open Book Outline (Left + Right Pages)
        ctx.beginPath();
        // Top edges
        ctx.moveTo(-hw, -hh);
        ctx.quadraticCurveTo(-hw * 0.5, -hh - dip * 0.4, 0, -hh + dip);
        ctx.quadraticCurveTo(hw * 0.5, -hh - dip * 0.4, hw, -hh);
        // Right edge
        ctx.lineTo(hw, hh);
        // Bottom edges
        ctx.quadraticCurveTo(hw * 0.5, hh - dip * 0.4, 0, hh + dip);
        ctx.quadraticCurveTo(-hw * 0.5, hh - dip * 0.4, -hw, hh);
        // Left edge
        ctx.closePath();
        ctx.stroke();

        // Center Spine
        ctx.beginPath();
        ctx.moveTo(0, -hh + dip);
        ctx.lineTo(0, hh + dip);
        ctx.stroke();

        // Subtle Page Lines
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-hw * 0.72, -hh * 0.25);
        ctx.lineTo(-hw * 0.25, -hh * 0.15);
        ctx.moveTo(-hw * 0.72, hh * 0.2);
        ctx.lineTo(-hw * 0.25, hh * 0.3);
        ctx.moveTo(hw * 0.25, -hh * 0.15);
        ctx.lineTo(hw * 0.72, -hh * 0.25);
        ctx.moveTo(hw * 0.25, hh * 0.3);
        ctx.lineTo(hw * 0.72, hh * 0.2);
        ctx.stroke();

        ctx.restore();
    }
}

const mouse = { x: -9999, y: -9999 };
window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});

function init() {
    resize();
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < connectionDistance) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 * (1 - distance / connectionDistance)})`;
                ctx.lineWidth = 0.5;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animate);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
animate();
