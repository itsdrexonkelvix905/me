/* Mobile menu and active-section indicator. */
window.DX = window.DX || {};
DX.initNav = function () {
  const burger = document.getElementById("burger"), menu = document.getElementById("menu");
  if (!burger || !menu) return;
  const links = [...menu.querySelectorAll("a")];
  const toggle = open => {
    menu.classList.toggle("open", open);
    document.documentElement.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  burger.addEventListener("click", () => toggle(!menu.classList.contains("open")));
  links.forEach(a => a.addEventListener("click", () => toggle(false)));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("open")) { toggle(false); burger.focus(); }
  });
  matchMedia("(min-width: 901px)").addEventListener("change", () => toggle(false));

  // Sections without their own nav item light up the closest one (data-nav).
  const sections = [...document.querySelectorAll("main section[id]")];
  let ticking = false;
  const update = () => {
    ticking = false;
    const line = innerHeight * 0.4;
    let cur = sections[0];
    sections.forEach(s => { if (s.getBoundingClientRect().top <= line) cur = s; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = sections[sections.length - 1];
    const id = cur.dataset.nav || cur.id;
    links.forEach(a => {
      if (a.hash === "#" + id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    document.getElementById("nav").classList.toggle("scrolled", scrollY > 24);
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();
};
