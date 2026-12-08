DX.initAnimations = function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.out" });

  const $ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const REVEAL = ".card,.tl-item,.sk-card,.reveal";
  const HERO_ITEMS = ".hero .headline,.hero .lead,.hero .actions,.hero .socials,.hero-side";
  const mm = gsap.matchMedia();

  const setCounter = (el, v) => {
    el.textContent = (el.dataset.prefix || "") + Math.round(v).toLocaleString() + (el.dataset.suffix || "");
  };

  /* ---------- Reduced motion: show final state, no animation ---------- */
  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set([REVEAL, "#nav", "#heroTitle span", HERO_ITEMS], { autoAlpha: 1, x: 0, y: 0 });
    gsap.set("#tlFill", { height: "100%" });
    $(".bar i").forEach(b => { b.style.width = (b.dataset.w || 0) + "%"; });
    $("[data-count]").forEach(el => setCounter(el, +el.dataset.count || 0));
  });

  /* ---------- Full motion ---------- */
  mm.add("(prefers-reduced-motion: no-preference)", () => {

    // 1) Hero intro as one timeline
    const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
    intro
      .from("#nav", { yPercent: -100, autoAlpha: 0, duration: .8 })
      .from("#heroTitle span", { yPercent: 110, autoAlpha: 0, rotate: 3, duration: 1.1, stagger: .12, ease: "power4.out" }, "-=.4")
      .from(HERO_ITEMS, { y: 28, autoAlpha: 0, stagger: .1, duration: .8 }, "-=.6");

    // 2) Scroll progress bar (needs <div id="progress"> with transform-origin:left; transform:scaleX(0))
    if ($("#progress").length) {
      gsap.to("#progress", {
        scaleX: 1, ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: .3 }
      });
    }

    // 3) Nav hides when scrolling down, returns when scrolling up
    let navHidden = false;
    ScrollTrigger.create({
      start: 120, end: "max",
      onUpdate: self => {
        const down = self.direction === 1;
        if (down === navHidden) return;
        navHidden = down;
        gsap.to("#nav", { yPercent: down ? -110 : 0, duration: .4, overwrite: "auto" });
      }
    });

    // 4) Reveals on scroll (direction via data-from="left|right|up|scale")
    $(REVEAL).forEach(el => {
      const f = el.dataset.from;
      gsap.set(el, {
        autoAlpha: 0,
        x: f === "left" ? -48 : f === "right" ? 48 : 0,
        y: f === "left" || f === "right" ? 0 : 32,
        scale: f === "scale" ? .92 : 1
      });
    });
    ScrollTrigger.batch(REVEAL, {
      start: "top 88%", once: true,
      onEnter: batch => gsap.to(batch, {
        x: 0, y: 0, scale: 1, autoAlpha: 1,
        stagger: .08, duration: .85, overwrite: "auto"
      })
    });

    // 5) Timeline line fills + each item lights up when reached
    gsap.to("#tlFill", {
      height: "100%", ease: "none",
      scrollTrigger: { trigger: "#timeline", start: "top 70%", end: "bottom 70%", scrub: true }
    });
    $(".tl-item").forEach(item => {
      ScrollTrigger.create({
        trigger: item, start: "top 70%",
        toggleClass: { targets: item, className: "is-active" }
      });
    });

    // 6) Skill bars
    $(".bar i").forEach(b => {
      gsap.fromTo(b, { width: 0 }, {
        width: (b.dataset.w || 0) + "%", duration: 1.3, ease: "power2.out",
        scrollTrigger: { trigger: b, start: "top 95%", once: true }
      });
    });

    // 7) Number counters: <span data-count="120" data-suffix="+">0</span>
    $("[data-count]").forEach(el => {
      const o = { v: 0 };
      setCounter(el, 0);
      gsap.to(o, {
        v: +el.dataset.count || 0, duration: 1.6, ease: "power1.out",
        onUpdate: () => setCounter(el, o.v),
        scrollTrigger: { trigger: el, start: "top 90%", once: true }
      });
    });

    // 8) Parallax: <div data-speed="0.2"> (positive = moves up slower/faster)
    $("[data-speed]").forEach(el => {
      gsap.to(el, {
        y: () => -(parseFloat(el.dataset.speed) || 0) * 120,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true }
      });
    });
    if ($(".hero-side").length) {
      gsap.to(".hero-side", {
        yPercent: -12, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });
    }
  });

  /* ---------- Pointer effects: only on devices with hover + motion allowed ---------- */
  mm.add("(hover: hover) and (prefers-reduced-motion: no-preference)", () => {
    const off = [];
    const on = (el, ev, fn) => { el.addEventListener(ev, fn); off.push(() => el.removeEventListener(ev, fn)); };

    // 3D tilt with moving glare (CSS can use var(--mx) and var(--my))
    $(".tilt").forEach(c => {
      gsap.set(c, { transformPerspective: 900, transformStyle: "preserve-3d" });
      const rx = gsap.quickTo(c, "rotateX", { duration: .4, ease: "power2.out" });
      const ry = gsap.quickTo(c, "rotateY", { duration: .4, ease: "power2.out" });
      const lift = gsap.quickTo(c, "z", { duration: .4, ease: "power2.out" });
      on(c, "pointermove", e => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry((px - .5) * 10);
        rx(-(py - .5) * 10);
        lift(20);
        c.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        c.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      on(c, "pointerleave", () => { rx(0); ry(0); lift(0); });
    });

    // Magnetic buttons
    $(".mag").forEach(b => {
      const xTo = gsap.quickTo(b, "x", { duration: .5, ease: "elastic.out(1, .6)" });
      const yTo = gsap.quickTo(b, "y", { duration: .5, ease: "elastic.out(1, .6)" });
      on(b, "pointermove", e => {
        const r = b.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .3);
        yTo((e.clientY - r.top - r.height / 2) * .4);
      });
      on(b, "pointerleave", () => { xTo(0); yTo(0); });
    });

    // Soft glow that follows the cursor: <div id="glow"></div> (position:fixed; pointer-events:none)
    const glow = document.getElementById("glow");
    if (glow) {
      gsap.set(glow, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
      const gx = gsap.quickTo(glow, "x", { duration: .6 });
      const gy = gsap.quickTo(glow, "y", { duration: .6 });
      on(window, "pointermove", e => { gsap.to(glow, { autoAlpha: 1, duration: .3, overwrite: "auto" }); gx(e.clientX); gy(e.clientY); });
      on(document.documentElement, "pointerleave", () => gsap.to(glow, { autoAlpha: 0, duration: .3 }));
    }

    return () => off.forEach(fn => fn());
  });

  /* ---------- Keep trigger positions correct after layout shifts ---------- */
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh, { once: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
};