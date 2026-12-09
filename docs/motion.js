(() => {
  "use strict";
  const tau = Math.PI * 2;

  function fit(canvas) {
    const { width, height } = canvas.getBoundingClientRect();
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * density));
    canvas.height = Math.max(1, Math.round(height * density));
    const ctx = canvas.getContext("2d");
    ctx.setTransform(density, 0, 0, density, 0, 0);
    return { ctx, width, height };
  }

  // Sample a tubular surface around a trefoil. Keep the points fixed in model space.
  function sampleKnot() {
    const points = [];
    for (let ring = 0; ring < 196; ring++) {
      const t = (tau * ring) / 196;
      const radius = 1 + 0.43 * Math.cos(3 * t);
      const center = [
        radius * Math.cos(2 * t),
        radius * Math.sin(2 * t),
        0.65 * Math.sin(3 * t),
      ];
      const dr = -1.29 * Math.sin(3 * t);
      const dx = dr * Math.cos(2 * t) - 2 * radius * Math.sin(2 * t);
      const dy = dr * Math.sin(2 * t) + 2 * radius * Math.cos(2 * t);
      const dz = 1.95 * Math.cos(3 * t);
      const length = Math.hypot(dx, dy, dz),
        planar = Math.hypot(dx, dy);
      const nx = -dy / planar,
        ny = dx / planar;
      for (let side = 0; side < 58; side++) {
        const v = (tau * side) / 58 + 0.22 * Math.sin(3 * t);
        const u = 0.32 * Math.cos(v),
          w = 0.32 * Math.sin(v);
        points.push({
          x: center[0] + nx * u - (dz / length) * ny * w,
          y: center[1] + ny * u + (dz / length) * nx * w,
          z: center[2] + (planar / length) * w,
          tint: (Math.sin(t + 0.45) + 1) / 2,
        });
      }
    }
    return points;
  }

  const canvas = document.querySelector("#sculpture");
  const control = document.querySelector("#motion-toggle");
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const points = sampleKnot();
  let surface,
    angle = 0.14,
    frame = 0,
    last = 0;
  let playing = !media.matches,
    visible = true;
  const shades = Array.from({ length: 18 }, (_, hue) =>
    Array.from({ length: 18 }, (_, depth) => {
      const blend = hue / 17,
        light = 0.5 + (depth / 17) * 0.5;
      const rgb = [68 + 110 * blend, 242 - 91 * blend, 217 + 38 * blend].map(
        (value) => Math.round(value * light),
      );
      return "rgb(" + rgb.join(",") + ")";
    }),
  );

  function draw() {
    const { ctx, width, height } = surface;
    const scale = Math.min(width * 0.225, height * 0.265);
    const c = Math.cos(angle),
      s = Math.sin(angle);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2, height * 0.51);
    ctx.rotate(-0.16);
    // Draw distant points first so the near side stays legible at crossings.
    const layers = Array.from({ length: 18 }, () => []);
    for (const p of points) {
      const x = p.x * c - p.z * s,
        z0 = p.x * s + p.z * c;
      const y = p.y * 0.86 - z0 * 0.51,
        z = p.y * 0.51 + z0 * 0.86;
      const zoom = scale / (1 - z * 0.085);
      const depth = Math.max(0, Math.min(17, Math.floor((z + 1.85) * 4.8)));
      layers[depth].push([x * zoom, y * zoom, Math.round(p.tint * 17)]);
    }
    for (let layer = 0; layer < layers.length; layer++) {
      const size = Math.max(0.72, scale * (0.0057 + layer * 0.00024));
      for (const [x, y, hue] of layers[layer]) {
        ctx.fillStyle = shades[hue][layer];
        ctx.fillRect(x, y, size, size);
      }
    }
    ctx.restore();
  }

  function animate(time) {
    if (time - last >= 34) {
      if (last) angle += Math.min(time - last, 80) * 0.000105;
      last = time;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function updatePlayback() {
    cancelAnimationFrame(frame);
    last = 0;
    control.textContent = playing ? "Pause motion" : "Play motion";
    if (playing && visible && !document.hidden)
      frame = requestAnimationFrame(animate);
  }
  control.hidden = false;
  control.addEventListener("click", () => {
    playing = !playing;
    updatePlayback();
  });
  media.addEventListener("change", () => {
    playing = !media.matches;
    updatePlayback();
  });
  document.addEventListener("visibilitychange", updatePlayback);

  const graph = document.querySelector("#graph");
  function drawGraph() {
    const { ctx, width, height } = fit(graph);
    const nodes = [
      [0.16, 0.38],
      [0.24, 0.68],
      [0.3, 0.21],
      [0.34, 0.48],
      [0.41, 0.77],
      [0.46, 0.3],
      [0.53, 0.54],
      [0.6, 0.17],
      [0.62, 0.76],
      [0.69, 0.41],
      [0.77, 0.64],
      [0.82, 0.28],
      [0.87, 0.47],
      [0.12, 0.73],
      [0.49, 0.9],
      [0.73, 0.11],
    ];
    for (let a = 0; a < nodes.length; a++) {
      const [x, y] = nodes[a];
      nodes.slice(a + 1).forEach(([u, v]) => {
        if (Math.hypot((u - x) * 1.45, (v - y) * 0.64) < 0.41) {
          ctx.strokeStyle = "rgba(163,153,242,.45)";
          ctx.beginPath();
          ctx.moveTo(x * width, y * height);
          ctx.lineTo(u * width, v * height);
          ctx.stroke();
        }
      });
    }
    nodes.forEach(([x, y], i) => {
      const r = i === 6 ? 7 : (i % 3) + 2;
      ctx.beginPath();
      ctx.fillStyle = "#a59bec26";
      ctx.arc(x * width, y * height, r * 2.1, 0, tau);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = i === 6 ? "#e0d9ff" : "#a89ae8";
      ctx.arc(x * width, y * height, r, 0, tau);
      ctx.fill();
    });
  }

  function resize() {
    surface = fit(canvas);
    draw();
    drawGraph();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  new ResizeObserver(drawGraph).observe(graph);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(canvas);
  updatePlayback();
})();
