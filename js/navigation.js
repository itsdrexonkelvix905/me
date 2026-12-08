DX.initNav = function () {
  const burger = document.getElementById("burger"), menu = document.getElementById("menu"), ind = document.getElementById("indicator");
  const links = [...menu.querySelectorAll("a")];
  const toggle = o => { menu.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); burger.setAttribute("aria-label", o ? "Close menu" : "Open menu"); };
  burger.addEventListener("click", () => toggle(!menu.classList.contains("open")));
  links.forEach(a => a.addEventListener("click", () => toggle(false)));
  document.addEventListener("keydown", e => e.key === "Escape" && toggle(false));
  function mark(id) { links.forEach(a => { const on = a.getAttribute("href") === "#" + id; a.classList.toggle("active", on); if (on) { ind.style.left = a.offsetLeft + "px"; ind.style.width = a.offsetWidth + "px"; } }); }
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && mark(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section").forEach(s => io.observe(s)); addEventListener("resize", () => mark(links.find(a => a.classList.contains("active"))?.getAttribute("href").slice(1) || "home"));
  const top = document.getElementById("toTop");
  addEventListener("scroll", () => top.classList.toggle("on", scrollY > 600), { passive: true });
  top.addEventListener("click", () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }));
};
