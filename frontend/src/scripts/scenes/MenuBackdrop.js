export class MenuBackdrop {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
    this.rafId = null;
    this.particles = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.5,
      speed: 0.015 + Math.random() * 0.03,
      color: Math.random() > 0.5 ? '#38BDF8' : '#A855F7'
    }));
  }

  start() {
    if (this.rafId) return;
    const tick = () => {
      this.time += 0.016;
      this.draw();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  draw() {
    const w = this.canvas.width = window.innerWidth;
    const h = this.canvas.height = window.innerHeight;
    const ctx = this.ctx;

    // Deep atmospheric sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#070B19');
    sky.addColorStop(0.55, '#121A36');
    sky.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Distant purple energy nebula
    const neb = ctx.createRadialGradient(w * 0.78, h * 0.42, 20, w * 0.78, h * 0.42, w * 0.35);
    neb.addColorStop(0, 'rgba(168, 85, 247, 0.36)');
    neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, w, h);

    // Distant mountains
    ctx.fillStyle = '#0D1326';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.18, h * 0.58);
    ctx.lineTo(w * 0.38, h * 0.72);
    ctx.lineTo(w * 0.62, h * 0.52);
    ctx.lineTo(w * 0.85, h * 0.68);
    ctx.lineTo(w, h * 0.56);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Right side: Dark futuristic castle & giant purple dimensional portal
    const castleX = w * 0.78;
    const castleY = h * 0.62;
    ctx.fillStyle = '#090D1C';
    ctx.fillRect(castleX - 70, castleY - 120, 140, 140);
    ctx.fillRect(castleX - 95, castleY - 90, 30, 110);
    ctx.fillRect(castleX + 65, castleY - 105, 30, 125);
    // Castle glowing windows
    ctx.fillStyle = '#A855F7';
    ctx.fillRect(castleX - 10, castleY - 80, 20, 35);

    // Giant purple portal
    const pulse = Math.sin(this.time * 3) * 6;
    const portalGrad = ctx.createRadialGradient(castleX, castleY - 155, 8, castleX, castleY - 155, 75 + pulse);
    portalGrad.addColorStop(0, '#FFFFFF');
    portalGrad.addColorStop(0.35, '#C084FC');
    portalGrad.addColorStop(0.7, 'rgba(147, 51, 234, 0.45)');
    portalGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = portalGrad;
    ctx.beginPath();
    ctx.ellipse(castleX, castleY - 155, 52 + pulse * 0.4, 82 + pulse * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left side: Floating island + waterfall + Zyro silhouette
    const islX = w * 0.18;
    const islY = h * 0.68 + Math.sin(this.time * 1.5) * 6;

    // Waterfall
    const wfGrad = ctx.createLinearGradient(0, islY + 10, 0, h);
    wfGrad.addColorStop(0, 'rgba(56, 189, 248, 0.7)');
    wfGrad.addColorStop(1, 'rgba(56, 189, 248, 0.05)');
    ctx.fillStyle = wfGrad;
    ctx.fillRect(islX + 25, islY + 15, 22, h - islY);

    // Floating Island
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.moveTo(islX - 110, islY);
    ctx.lineTo(islX + 110, islY);
    ctx.lineTo(islX + 60, islY + 55);
    ctx.lineTo(islX - 40, islY + 65);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#10B981';
    ctx.fillRect(islX - 110, islY - 8, 220, 12);

    // Glowing blue crystals on island
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(islX - 80, islY - 8);
    ctx.lineTo(islX - 70, islY - 38);
    ctx.lineTo(islX - 60, islY - 8);
    ctx.fill();

    // Zyro standing on island (idle + scarf wave)
    const zy = islY - 8;
    const bob = Math.sin(this.time * 3) * 1.5;
    ctx.fillStyle = '#1E2235';
    ctx.fillRect(islX - 12, zy - 38 + bob, 24, 24);
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(islX + 2, zy - 26 + bob, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F5E8D3';
    ctx.beginPath();
    ctx.roundRect(islX - 10, zy - 56 + bob, 20, 18, 7);
    ctx.fill();
    // Orange-red scarf
    ctx.fillStyle = '#FF5A36';
    const sw = Math.sin(this.time * 5) * 4;
    ctx.beginPath();
    ctx.moveTo(islX - 6, zy - 38 + bob);
    ctx.quadraticCurveTo(islX - 24, zy - 40 + sw, islX - 34, zy - 30 + sw);
    ctx.lineTo(islX - 28, zy - 25 + sw);
    ctx.closePath();
    ctx.fill();

    // Floating particles
    for (const p of this.particles) {
      p.y -= p.speed * 0.016;
      if (p.y < 0) p.y = 1;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

