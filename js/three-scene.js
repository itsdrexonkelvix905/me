// Three.js scenes: intro (logo rings + particles) and hero (moving grid + floating shapes).
// Fails gracefully: returns null when WebGL / THREE is unavailable.
window.DX = window.DX || {};

DX.makeScene = function (canvas, mode) {
  if (!window.THREE || !canvas) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  } catch (e) { return null; }

  const isIntro = mode === "intro";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // palette: cyan (P) + green (B), with a small amount of violet (V) for depth
  const P = 0x22D3EE, B = 0x34D399, V = 0x8B5CF6;
  const cP = new THREE.Color(P), cB = new THREE.Color(B), cV = new THREE.Color(V), cSoft = new THREE.Color(0xa5f3fc);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(60, 1, .1, 100);
  cam.position.z = isIntro ? 7 : 9;

  const extra = [];                       // textures etc. to dispose later
  const off = [];                         // listener cleanups
  const on = (target, ev, fn, opts) => { target.addEventListener(ev, fn, opts); off.push(() => target.removeEventListener(ev, fn, opts)); };

  /* ---------- Particles: spherical shell, two-tone, soft round sprites ---------- */
  const sprite = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(.4, "rgba(255,255,255,.5)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); extra.push(t); return t;
  })();

  const COUNT = isIntro ? 700 : 900;
  const pos = new Float32Array(COUNT * 3), col = new Float32Array(COUNT * 3), tmp = new THREE.Color();
  for (let i = 0; i < COUNT; i++) {
    const r = 4 + Math.random() * 10, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3]     = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    pos[i * 3 + 2] = r * Math.cos(ph);
    tmp.copy(cB).lerp(cP, Math.random()).lerp(cSoft, .3);
    if (Math.random() < .12) tmp.lerp(cV, .6);              // a few violet specks
    col.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  pg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const points = new THREE.Points(pg, new THREE.PointsMaterial({
    size: .14, map: sprite, vertexColors: true, transparent: true, opacity: .8,
    depthWrite: false, blending: THREE.AdditiveBlending
  }));
  scene.add(points);

  /* ---------- Mode specific objects ---------- */
  const spinners = [];   // { mesh, sx, sy, sz }
  let grid = null, core = null, ring2 = null;

  if (isIntro) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, .02, 8, 120), new THREE.MeshBasicMaterial({ color: P }));
    ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.1, .012, 8, 120), new THREE.MeshBasicMaterial({ color: B, transparent: true, opacity: .6 }));
    ring2.rotation.x = 1.2;
    core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 1), new THREE.MeshBasicMaterial({ color: B, wireframe: true, transparent: true, opacity: .25 }));
    scene.add(ring, ring2, core);
    spinners.push({ mesh: ring, sx: 0, sy: 0, sz: .25 }, { mesh: ring2, sx: 0, sy: .4, sz: 0 }, { mesh: core, sx: -.2, sy: .3, sz: 0 });
  } else {
    grid = new THREE.GridHelper(40, 40, P, 0x12303a);
    grid.position.y = -4;
    grid.material.transparent = true; grid.material.opacity = .7;
    scene.add(grid);
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(
        i % 2 ? new THREE.OctahedronGeometry(.6) : new THREE.IcosahedronGeometry(.6),
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? B : (i % 3 === 1 ? P : V), wireframe: true, transparent: true, opacity: .45 })
      );
      // keep the centre clear so hero text stays readable
      const side = Math.random() < .5 ? -1 : 1;
      m.position.set(side * (2.5 + Math.random() * 6), (Math.random() - .5) * 6, -2 - Math.random() * 4);
      m.scale.setScalar(.8 + Math.random() * .7);
      m.userData = { y0: m.position.y, ph: Math.random() * 6.28 };
      scene.add(m);
      spinners.push({ mesh: m, sx: .2 * (i % 2 ? 1 : -1), sy: .3, sz: 0, float: true });
    }
  }

  /* ---------- State, input ---------- */
  let mx = 0, my = 0, scrollP = 0, run = false, raf = 0, last = 0, time = 0, wasRunning = false;
  const move = (x, y) => { mx = x / innerWidth - .5; my = y / innerHeight - .5; };
  on(window, "pointermove", e => move(e.clientX, e.clientY), { passive: true });
  on(window, "touchmove", e => { const t = e.touches[0]; if (t) move(t.clientX, t.clientY); }, { passive: true });

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
  }

  function update(dt) {
    time += dt;
    const k = 1 - Math.exp(-dt * 2.5);                       // frame-rate independent smoothing
    points.rotation.y = time * .03 + scrollP * .6;
    points.rotation.x = scrollP * .5;
    points.material.opacity = .72 + Math.sin(time * .9) * .08; // particles gently breathe
    for (const s of spinners) {
      s.mesh.rotation.x += s.sx * dt; s.mesh.rotation.y += s.sy * dt; s.mesh.rotation.z += s.sz * dt;
      if (s.float) s.mesh.position.y = s.mesh.userData.y0 + Math.sin(time * .6 + s.mesh.userData.ph) * .3;
    }
    if (core) core.scale.setScalar(1 + Math.sin(time * 1.5) * .04);
    if (ring2) ring2.material.opacity = .5 + Math.sin(time * 1.2) * .15; // outer ring pulses
    if (grid) grid.position.z = (time * .8) % 1;              // endless forward motion
    cam.position.x += (mx * 1.6 - cam.position.x) * k;
    cam.position.y += (-my * 1.0 - cam.position.y) * k;
    cam.lookAt(0, 0, 0);
  }

  const draw = () => renderer.render(scene, cam);

  function frame(now) {
    if (!run) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, .05);            // clamp after tab switches
    last = now;
    update(dt); draw();
  }

  /* ---------- Resize ---------- */
  let ro = null;
  if (window.ResizeObserver) { ro = new ResizeObserver(() => { size(); if (!run) draw(); }); ro.observe(canvas); }
  else on(window, "resize", () => { size(); if (!run) draw(); });
  size();

  /* ---------- WebGL context loss ---------- */
  on(canvas, "webglcontextlost", e => { e.preventDefault(); wasRunning = run; api.stop(); });
  on(canvas, "webglcontextrestored", () => { if (wasRunning) api.start(); else draw(); });

  /* ---------- Public API ---------- */
  const api = {
    start() {
      if (reduceMotion) { update(0); draw(); return; }        // one static frame, no loop
      if (run) return;
      run = true; last = performance.now(); raf = requestAnimationFrame(frame);
    },
    stop() { run = false; cancelAnimationFrame(raf); },
    // 0..1 page scroll progress (e.g. from ScrollTrigger onUpdate: self => scene.setScroll(self.progress))
    setScroll(p) { scrollP = Math.max(0, Math.min(1, p)); if (!run) { update(0); draw(); } },
    destroy() {
      api.stop();
      off.forEach(fn => fn());
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach(m => m.dispose());
      });
      extra.forEach(t => t.dispose());
      renderer.dispose();
    }
  };

  // Hero only renders while visible
  let io = null;
  if (!isIntro && window.IntersectionObserver) {
    io = new IntersectionObserver(entries => {
      const e = entries[entries.length - 1];
      e.isIntersecting ? api.start() : api.stop();
    });
    io.observe(canvas);
  }

  return api;
};