// Short-lived strands are sampled by distance so a fast mouse leaves a continuous path.
(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "trail";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  let trail = [],
    sparks = [],
    running = false,
    drag = null,
    angle = 0,
    speed = 0,
    last = 0;
  function size() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  size();
  addEventListener("resize", size);
  const panel = document.querySelector(".idcard");
  function wake() {
    if (!running) {
      running = true;
      requestAnimationFrame(draw);
    }
  }
  panel.addEventListener("pointerdown", (e) => {
    if (reduced.matches) return;
    panel.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, angle };
    speed = 0;
    wake();
  });
  function release() {
    drag = null;
    wake();
  }
  panel.addEventListener("lostpointercapture", release);
  window.addEventListener("pointerup", () => {
    if (drag) release();
  });
  window.addEventListener(
    "pointermove",
    (e) => {
      if (reduced.matches) return;
      const x = e.clientX,
        y = e.clientY,
        t = performance.now();
      if (drag) {
        const next = Math.max(
          -38,
          Math.min(38, drag.angle - (x - drag.x) * 0.18),
        );
        speed = (next - angle) * 0.52;
        angle = next;
      }
      const prev = trail.at(-1),
        dist = prev ? Math.hypot(x - prev.x, y - prev.y) : 0;
      if (dist > 3 && t - prev.t < 100) {
        for (let i = 0; i < Math.min(9, dist / 6); i++) {
          const f = Math.random();
          sparks.push({
            x: x + (prev.x - x) * f,
            y: y + (prev.y - y) * f,
            t,
            dx: (Math.random() - 0.5) * 62,
            dy: (Math.random() - 0.5) * 68,
          });
        }
      }
      trail.push({ x, y, t, k: Math.random() * 6.28 });
      wake();
    },
    { passive: true },
  );
  function draw(t) {
    const dt = Math.min(2, Math.max(0.3, (t - last) / 16.67));
    last = t;
    if (!drag) {
      speed -= angle * 0.042 * dt;
      speed *= 0.915 ** dt;
      angle += speed * dt;
    }
    panel.style.rotate = angle + "deg";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    trail = trail.filter((p) => t - p.t < 255).slice(-50);
    sparks = sparks.filter((p) => t - p.t < 320).slice(-90);
    ctx.globalCompositeOperation = "lighter";
    const tip = trail.at(-1);
    if (tip) {
      const glow = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 52);
      glow.addColorStop(0, "#ff355480");
      glow.addColorStop(0.23, "#e2002d36");
      glow.addColorStop(1, "#ff002000");
      ctx.globalAlpha = clamp(1 - (t - tip.t) / 250);
      ctx.fillStyle = glow;
      ctx.fillRect(tip.x - 52, tip.y - 52, 104, 104);
      for (let j = 0; j < 7; j++) {
        let a = null;
        for (let i = 0; i < trail.length; i++) {
          const p = trail[i],
            u = clamp((t - p.t) / 255),
            spread = j === 0 ? 0 : Math.sin(u * Math.PI) * (3 + j * 1.5);
          const x = p.x + Math.cos(p.k + j) * spread,
            y = p.y + Math.sin(p.k + j) * spread;
          if (a && p.t - a.t < 100) {
            ctx.globalAlpha = (1 - u) ** 1.3;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(x, y);
            ctx.strokeStyle =
              j === 0 ? "#ff929b" : j === 2 ? "#ff435488" : "#fa00195c";
            ctx.lineWidth = j === 0 ? 1.25 : 0.76;
            ctx.stroke();
            if (!j) {
              ctx.lineWidth = 7;
              ctx.strokeStyle = "#fc001c33";
              ctx.stroke();
            }
          }
          a = { x, y, t: p.t };
        }
      }
    }
    for (const p of sparks) {
      const u = clamp((t - p.t) / 320);
      ctx.globalAlpha = 1 - u;
      ctx.strokeStyle = "#ff2548";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(p.x + u * p.dx, p.y + u * p.dy);
      ctx.lineTo(p.x + (u + 0.14) * p.dx, p.y + (u + 0.14) * p.dy);
      ctx.stroke();
    }
    running = !!(
      drag ||
      trail.length ||
      sparks.length ||
      Math.abs(angle) + Math.abs(speed) > 0.06
    );
    if (running) requestAnimationFrame(draw);
    else panel.style.rotate = "0deg";
  }
})();
