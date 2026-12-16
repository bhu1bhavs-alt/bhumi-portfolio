// Each piece carries its own crop of a single studio scene and a polished rim.
(() => {
  const mount = document.querySelector(".glass");
  const photo = document.querySelector(".idcard img");
  const create = (w, h) => {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    return el;
  };
  const grid = Float32Array.from({ length: 65536 }, () => Math.random());
  function noise(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = ease(x - i),
      v = ease(y - j);
    const sample = (a, b) => grid[(a & 255) + ((b & 255) << 8)];
    return (
      (sample(i, j) * (1 - u) + sample(i + 1, j) * u) * (1 - v) +
      (sample(i, j + 1) * (1 - u) + sample(i + 1, j + 1) * u) * v
    );
  }
  function cloud(x, y) {
    let sum = 0,
      weight = 0.48;
    for (let k = 0; k < 6; k++) {
      sum += weight * noise(x, y);
      const q = 1.68 * x + 1.24 * y;
      y = 1.68 * y - 1.24 * x;
      x = q;
      weight *= 0.53;
    }
    return sum;
  }
  function lighting(w, h, cx, unit) {
    const tex = create(520, Math.round((520 * h) / w)),
      g = tex.getContext("2d"),
      data = g.createImageData(tex.width, tex.height);
    for (let j = 0; j < tex.height; j++)
      for (let i = 0; i < tex.width; i++) {
        const x = ((i / tex.width) * w - cx) / unit,
          y = ((j / tex.height) * h) / unit;
        const dist = Math.abs(x);
        const edge =
          y < 0.54
            ? 0.18 + 0.021 * Math.sin(y * 5)
            : Math.min(0.41, 0.18 + (y - 0.54) * 2.75);
        const mask =
          ease(clamp((dist - edge + 0.045) / 0.112)) *
          ease(clamp((0.91 - dist) / 0.52));
        if (!mask) continue;
        const a = cloud(x * 5, y * 4),
          b = cloud(x * 7 + a * 4, y * 5 + 3 * a),
          f = cloud(x * 8 + b * 4, y * 7 + b * 2);
        const light =
          mask *
          (0.45 + 0.72 * Math.sin(y * 2.3)) *
          (0.5 + 1.35 * f * f + Math.max(0, f - 0.57) * 2.6);
        const offset = (j * tex.width + i) * 4;
        data.data[offset] = 255;
        data.data[offset + 1] = Math.max(0, light - 1) * 52;
        data.data[offset + 2] = 21;
        data.data[offset + 3] = Math.max(0, light * 228);
      }
    g.putImageData(data, 0, 0);
    return tex;
  }
  function rounded(c, pts, radius) {
    c.beginPath();
    const start = pts[0],
      end = pts.at(-1);
    c.moveTo((start[0] + end[0]) / 2, (start[1] + end[1]) / 2);
    pts.forEach(([a, b], i) => {
      const next = pts[(i + 1) % pts.length];
      c.arcTo(a, b, next[0], next[1], radius);
    });
    c.closePath();
  }
  let pieces = [],
    aimX = 0,
    aimY = 0,
    mx = 0,
    my = 0,
    raf,
    timeout;
  function build() {
    if (!photo.naturalWidth) return;
    const W = mount.clientWidth,
      H = mount.clientHeight;
    const d = Math.min(2, 1920 / W, devicePixelRatio * 1.25),
      w = Math.round(W * d),
      h = Math.round(H * d);
    if (!w || !h) return;
    const mobile = innerWidth <= 760,
      center = mobile ? 0.5 : 0.728,
      unit = mobile ? Math.min(h, 1.32 * w) : Math.min(h, w * 0.62);
    const back = create(w, h),
      c = back.getContext("2d");
    c.fillStyle = "#09080c";
    c.fillRect(0, 0, w, h);
    const width = 1.81 * unit,
      top = -0.082 * unit;
    c.drawImage(photo, center * w - width / 2, top, width, width * 0.75);
    const dark = c.createLinearGradient(0, 0, w, 0);
    dark.addColorStop(0, "#050d10");
    dark.addColorStop(0.32, "#0a0a0c");
    dark.addColorStop(0.59, "#0a050800");
    if (!mobile) {
      c.fillStyle = dark;
      c.fillRect(0, 0, w, h);
    }
    c.globalCompositeOperation = "screen";
    c.drawImage(lighting(w, h, center * w, unit), 0, 0, w, h);
    const green = c.createRadialGradient(0.31 * w, 0, 0, 0.31 * w, 0, w * 0.35);
    green.addColorStop(0, "#005b3990");
    green.addColorStop(1, "#00332900");
    if (!mobile) {
      c.fillStyle = green;
      c.fillRect(0, 0, w, h);
    }
    c.globalCompositeOperation = "source-over";
    const j = mobile ? [0.16, 0.66] : [0.457, 0.628],
      k = [center - 0.018, (0.615 * unit) / h];
    const l = [center - (0.224 * unit) / w, (0.384 * unit) / h],
      r = [center + (0.228 * unit) / w, (0.38 * unit) / h];
    const shapes = [
      [
        [0, 0],
        [mobile ? 0.04 : 0.211, 0],
        j,
        [mobile ? 0.04 : 0.326, 1],
        [0, 1],
      ],
      [[mobile ? 0.04 : 0.211, 0], [mobile ? 0.084 : 0.467, 0], l, k, j],
      [[mobile ? 0.084 : 0.467, 0], [mobile ? 0.968 : 0.937, 0], r, k, l],
      [
        [mobile ? 0.968 : 0.937, 0],
        [1, 0],
        [1, 1],
        [mobile ? 0.92 : 0.897, 1],
        k,
        r,
      ],
      [j, k, [mobile ? 0.92 : 0.897, 1], [mobile ? 0.04 : 0.326, 1]],
    ];
    const paths = [
      [-0.68, -0.15, -9, 38],
      [-0.28, -0.86, -24, -48],
      [0.07, -0.82, 9, 46],
      [0.69, 0.06, 15, -62],
      [0.14, 0.82, -12, 43],
    ];
    pieces.forEach((p) => p.el.remove());
    pieces = shapes.map((shape, n) => {
      let pts = shape.map(([x, y]) => [x * w, y * h]);
      const xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]);
      const left = Math.floor(Math.min(...xs)),
        up = Math.floor(Math.min(...ys));
      const el = create(
        Math.ceil(Math.max(...xs)) - left,
        Math.ceil(Math.max(...ys)) - up,
      );
      const g = el.getContext("2d");
      g.translate(-left, -up);
      rounded(g, pts, Math.min(w * 0.016, h * 0.035));
      g.clip();
      g.drawImage(back, 0, 0);
      const bevel = g.createLinearGradient(
        left,
        up,
        left + el.width,
        up + el.height,
      );
      [
        "#692033",
        "#151419",
        "#84b7bd",
        "#180811",
        "#fdf0ef",
        "#a91332",
        "#1a0a12",
        "#f3334c",
      ].forEach((color, i) => bevel.addColorStop(i / 7, color));
      g.strokeStyle = "#08030a";
      g.lineWidth = 5 * d;
      g.stroke();
      g.strokeStyle = bevel;
      g.lineWidth = 3.6 * d;
      g.stroke();
      g.strokeStyle = "#ffffff40";
      g.lineWidth = 0.9 * d;
      g.stroke();
      const sheen = g.createLinearGradient(
        left,
        up,
        left + el.width * 0.45,
        up + el.height,
      );
      sheen.addColorStop(0, "#bceaff10");
      sheen.addColorStop(0.4, "#d4edff00");
      sheen.addColorStop(1, "#18000914");
      g.fillStyle = sheen;
      g.fillRect(0, 0, w, h);
      el.style.cssText =
        "left:" +
        (left / w) * 100 +
        "%;top:" +
        (up / h) * 100 +
        "%;width:" +
        (el.width / w) * 100 +
        "%;height:" +
        (el.height / h) * 100 +
        "%;";
      mount.append(el);
      return { el, path: paths[n] };
    });
    mount.classList.add("ready");
    paint();
  }
  function paint() {
    const amount = Number(home.style.getPropertyValue("--out")) || 0;
    pieces.forEach(({ el, path: [dx, dy, rz, ry] }, i) => {
      const f = amount * (1 + 0.14 * Math.sin(i * 4));
      const x = dx * (mount.clientWidth * f + 2.2 + mx * 4),
        y = dy * (mount.clientHeight * f + 2.2 + my * 4);
      el.style.transform =
        "translate3d(" +
        x +
        "px," +
        y +
        "px," +
        (i % 2 ? 1 : -1) * f * 92 +
        "px) rotateY(" +
        (ry * f + mx * dx * 3) +
        "deg) rotateX(" +
        dy * (f * 26 + my * 4) +
        "deg) rotateZ(" +
        rz * f +
        "deg)";
    });
  }
  function follow() {
    mx += (aimX - mx) * 0.115;
    my += (aimY - my) * 0.115;
    paint();
    raf =
      Math.abs(aimX - mx) + Math.abs(aimY - my) > 0.002
        ? requestAnimationFrame(follow)
        : null;
  }
  home.addEventListener("pointermove", (e) => {
    if (reduced.matches || e.pointerType === "touch") return;
    aimX = e.clientX / innerWidth - 0.5;
    aimY = e.clientY / innerHeight - 0.5;
    if (!raf) raf = requestAnimationFrame(follow);
  });
  new MutationObserver(paint).observe(home, {
    attributes: true,
    attributeFilter: ["style"],
  });
  new ResizeObserver(() => {
    clearTimeout(timeout);
    timeout = setTimeout(build, 130);
  }).observe(mount);
  photo.addEventListener("load", build, { once: true });
})();
