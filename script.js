(() => {
  const canvas = document.getElementById('heartCanvas');
  const ctx = canvas.getContext('2d');
  const TAU = Math.PI * 2;
  const lineCount = 50;
  let w = 0, h = 0, dpr = 1, start = performance.now();

  // Классическая параметрическая форма сердца.
  function heartPoint(t, scale = 1) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
    return { x: x * scale, y: y * scale };
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function draw(now) {
    ctx.clearRect(0, 0, w, h);
    const elapsed = (now - start) / 1000;
    const progress = Math.min(1, elapsed / 3.15);
    const ease = 1 - Math.pow(1 - progress, 3);
    const cx = w / 2, cy = h * .49;
    const scale = Math.min(w / 39, h / 34) * .91;
    const colors = ['#f3b4ff', '#d58aff', '#ad72ff', '#f28bd1', '#a8a0ff'];

    // Мягкое свечение в центре.
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, scale * 19);
    halo.addColorStop(0, 'rgba(204,105,255,.13)');
    halo.addColorStop(1, 'rgba(204,105,255,0)');
    ctx.fillStyle = halo; ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Пятьдесят живых контурных линий, каждая раскрывается по своей фазе.
    for (let i = 0; i < lineCount; i++) {
      const layer = i / (lineCount - 1);
      const reveal = Math.max(0, Math.min(1, (progress - layer * .13) / .87));
      if (reveal <= 0) continue;
      const phase = i * .31;
      const inset = (i - 24.5) * .105;
      const alpha = .32 + .52 * (1 - Math.abs(layer - .5) * 1.3);
      ctx.beginPath();
      const steps = 220;
      for (let j = 0; j <= steps * reveal; j++) {
        const t = (j / steps) * TAU;
        const p = heartPoint(t, 1);
        const wave = Math.sin(t * 3 + phase + elapsed * 1.15) * .24
                   + Math.sin(t * 5 - phase * .7 - elapsed * .8) * .11;
        const radial = 1 + inset * .012 + wave * (.55 + layer * .45);
        const x = cx + p.x * scale * radial;
        const y = cy + p.y * scale * radial;
        if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      const grad = ctx.createLinearGradient(cx - scale * 18, cy + scale * 10, cx + scale * 18, cy - scale * 12);
      grad.addColorStop(0, colors[(i + 2) % colors.length]);
      grad.addColorStop(.48, colors[i % colors.length]);
      grad.addColorStop(1, colors[(i + 1) % colors.length]);
      ctx.strokeStyle = grad;
      ctx.globalAlpha = alpha * reveal;
      ctx.lineWidth = i % 5 === 0 ? 1.25 : .78;
      ctx.shadowColor = colors[i % colors.length];
      ctx.shadowBlur = i % 4 === 0 ? 10 : 4;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // Несколько мерцающих искр вокруг сердца.
    for (let k = 0; k < 18; k++) {
      const a = k * 2.399 + elapsed * .12;
      const radius = scale * (17.5 + 1.3 * Math.sin(elapsed * .8 + k));
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius * .72;
      const twinkle = .25 + .75 * (Math.sin(elapsed * 2 + k * 1.7) ** 2);
      ctx.fillStyle = `rgba(239,190,255,${twinkle * progress * .75})`;
      ctx.beginPath(); ctx.arc(x, y, k % 3 === 0 ? 1.5 : .8, 0, TAU); ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();
  requestAnimationFrame(draw);
})();