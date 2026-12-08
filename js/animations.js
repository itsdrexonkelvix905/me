DX.initAnimations = function () {
  if (!window.gsap || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.from("#nav", { y: -70, opacity: 0, duration: .8, ease: "power3.out" });
  gsap.from("#heroTitle span", { y: 60, opacity: 0, duration: 1, ease: "power4.out" });
  gsap.from(".hero .headline,.hero .lead,.hero .actions,.hero .socials,.hero-side", { y: 24, opacity: 0, stagger: .12, delay: .3, duration: .8 });
  // Cards reveal on scroll (batched; not repeated on every element)
  ScrollTrigger.batch(".card,.tl-item,.sk-card,.reveal", { start: "top 88%", once: true,
    onEnter: b => gsap.fromTo(b, { y: 28, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, duration: .7, overwrite: true }) });
  gsap.to("#tlFill", { height: "100%", ease: "none", scrollTrigger: { trigger: "#timeline", start: "top 70%", end: "bottom 70%", scrub: true } });
  document.querySelectorAll(".bar i").forEach(b => gsap.to(b, { width: b.dataset.w + "%", duration: 1.1, scrollTrigger: { trigger: b, start: "top 95%", once: true } }));
  // 3D tilt on project cards
  if (matchMedia("(hover:hover)").matches) {
    document.querySelectorAll(".tilt").forEach(c => {
      c.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); gsap.to(c, { rotateY: ((e.clientX - r.left) / r.width - .5) * 8, rotateX: -((e.clientY - r.top) / r.height - .5) * 8, transformPerspective: 800, duration: .3 }); });
      c.addEventListener("pointerleave", () => gsap.to(c, { rotateX: 0, rotateY: 0, duration: .5 }));
    });
    document.querySelectorAll(".mag").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .2, y: (e.clientY - r.top - r.height / 2) * .3, duration: .3 }); });
      b.addEventListener("pointerleave", () => gsap.to(b, { x: 0, y: 0, duration: .4 }));
    });
  }
};
