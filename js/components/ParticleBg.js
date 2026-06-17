// Vortex OTT - Floating Circle Particles Background (Canvas)
window.Vortex = window.Vortex || {};

window.Vortex.ParticleBg = {
  canvas: null,
  ctx: null,
  particles: [],
  maxParticles: 40,
  animationFrameId: null,
  mouse: { x: null, y: null, radius: 150 },

  init(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");
    this.resizeCanvas();
    this.createParticles();
    this.bindEvents();
    this.animate();
  },

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },

  bindEvents() {
    window.addEventListener("resize", () => this.resizeCanvas());
    window.addEventListener("mousemove", (e) => {
      this.mouse.x = e.x;
      this.mouse.y = e.y;
    });
    window.addEventListener("mouseleave", () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  },

  createParticles() {
    this.particles = [];
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push(this.generateParticle(true));
    }
  },

  generateParticle(randomY = false) {
    const size = Math.random() * 8 + 2; // radius between 2 and 10px
    return {
      x: Math.random() * this.canvas.width,
      y: randomY ? Math.random() * this.canvas.height : this.canvas.height + size + 10,
      size: size,
      speedX: (Math.random() - 0.5) * 0.4,
      speedY: -(Math.random() * 0.6 + 0.2), // float upwards
      opacity: Math.random() * 0.5 + 0.1,
      maxOpacity: Math.random() * 0.6 + 0.2,
      pulseSpeed: Math.random() * 0.01 + 0.005,
      pulseDir: 1,
      color: `rgba(${255}, ${Math.floor(Math.random() * 30)}, ${Math.floor(Math.random() * 55 + 20)},`
    };
  },

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.x += p.speedX;
      p.y += p.speedY;

      // Pulse opacity
      p.opacity += p.pulseSpeed * p.pulseDir;
      if (p.opacity >= p.maxOpacity || p.opacity <= 0.05) {
        p.pulseDir *= -1;
      }

      // Mouse interactive push
      if (this.mouse.x !== null && this.mouse.y !== null) {
        const dx = p.x - this.mouse.x;
        const dy = p.y - this.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < this.mouse.radius) {
          const force = (this.mouse.radius - dist) / this.mouse.radius;
          p.x += (dx / dist) * force * 1.5;
          p.y += (dy / dist) * force * 1.5;
        }
      }

      // Draw particle as a glowing circle
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `${p.color} ${p.opacity})`;
      this.ctx.shadowBlur = p.size * 2;
      this.ctx.shadowColor = "rgba(255, 10, 52, 0.4)";
      this.ctx.fill();

      // Recycle particles that float off the top or sides
      if (p.y < -p.size || p.x < -p.size || p.x > this.canvas.width + p.size) {
        this.particles[i] = this.generateParticle(false);
      }
    }

    this.ctx.shadowBlur = 0; // Reset shadow blur
    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }
};
