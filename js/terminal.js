/* Small self-typing terminal card. Decorative: the same facts are in the page text. */
window.DX = window.DX || {};
DX.initTerminal = function () {
  const out = document.getElementById("termOut");
  if (!out) return;
  const scenes = [
    ["whoami", "Derek Johnson Elvis (DREXON)"],
    ["cat focus.txt", "Cybersecurity and penetration testing\nSoftware development\nAI engineering and automation"],
    ["cat motto.txt", "Learn. Build. Test. Document. Improve."]
  ];
  const line = (text, cls) => {
    const el = document.createElement("div");
    if (cls) el.className = cls;
    el.textContent = text;
    out.appendChild(el);
    return el;
  };
  const P = "root@dr3x0n:~$ ";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    scenes.forEach(([c, t]) => { line(P + c, "cmd"); line(t); });
    return;
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function run() {
    for (const [c, t] of scenes) {
      const el = line(P, "cmd");
      for (const ch of c) { el.textContent += ch; await wait(45); }
      await wait(200);
      line(t);
      await wait(500);
    }
  }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); run(); } }, { threshold: 0.3 });
  io.observe(out);
};
