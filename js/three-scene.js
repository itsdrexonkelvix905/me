// Three.js scenes: intro (logo ring + particles) and hero (grid + floating shapes). Fails gracefully.
window.DX = window.DX || {};
DX.makeScene = function (canvas, mode) {
  if (!window.THREE) return null;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" }); }
  catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .1, 100);
  cam.position.z = mode === "intro" ? 7 : 9;
  const P = 0x8B3DFF, B = 0x3B82F6;
  const pts = new Float32Array(900 * 3).map(() => (Math.random() - .5) * 22);
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pts, 3));
  const points = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xaaaaee, size: .035, transparent: true, opacity: .7 }));
  scene.add(points);
  const objs = [];
  if (mode === "intro") {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4, .02, 8, 120), new THREE.MeshBasicMaterial({ color: P }));
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 1), new THREE.MeshBasicMaterial({ color: B, wireframe: true, transparent: true, opacity: .25 }));
    scene.add(ring, core); objs.push(ring, core);
  } else {
    const grid = new THREE.GridHelper(40, 40, P, 0x1b1d2e); grid.position.y = -4; scene.add(grid);
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(i % 2 ? new THREE.OctahedronGeometry(.6) : new THREE.IcosahedronGeometry(.6),
        new THREE.MeshBasicMaterial({ color: i % 3 ? P : B, wireframe: true, transparent: true, opacity: .45 }));
      m.position.set((Math.random() - .5) * 14, (Math.random() - .5) * 6, -2 - Math.random() * 4); scene.add(m); objs.push(m);
    }
  }
  let mx = 0, my = 0, run = false, raf = 0, t0 = performance.now();
  const move = (x, y) => { mx = x / innerWidth - .5; my = y / innerHeight - .5; };
  addEventListener("pointermove", e => move(e.clientX, e.clientY), { passive: true });
  addEventListener("touchmove", e => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  addEventListener("resize", size); size();
  function frame(now) {
    if (!run) return; raf = requestAnimationFrame(frame);
    const t = (now - t0) / 1000;
    points.rotation.y = t * .03; objs.forEach((o, i) => { o.rotation.x = t * .2 * (i % 2 ? 1 : -1); o.rotation.y = t * .3; });
    cam.position.x += (mx * 1.6 - cam.position.x) * .04; cam.position.y += (-my * 1.0 - cam.position.y) * .04; cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
  }
  const api = { start() { if (!run) { run = true; raf = requestAnimationFrame(frame); } }, stop() { run = false; cancelAnimationFrame(raf); },
    destroy() { api.stop(); renderer.dispose(); } };
  if (mode === "hero") new IntersectionObserver(([e]) => e.isIntersecting ? api.start() : api.stop()).observe(canvas);
  return api;
};
