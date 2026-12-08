/* ============================================================
   NAVIGATION (v2): mobile menu, active-section indicator, back-to-top
   Namespace: DX   |   Returns a destroy() function
   ============================================================ */
window.DX = window.DX || {};

DX.initNav = function () {
  const burger = document.getElementById("burger");
  const menu = document.getElementById("menu");
  const ind = document.getElementById("indicator");
  const topBtn = document.getElementById("toTop");
  if (!burger || !menu) return;

  // Prevent duplicate initialization
  if (menu.dataset.navReady === "true") return;
  menu.dataset.navReady = "true";

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const behavior = () => (reduce.matches ? "auto" : "smooth");
  const links = [...menu.querySelectorAll("a")];

  const off = [];
  const on = (target, ev, fn, opts) => {
    target.addEventListener(ev, fn, opts);
    off.push(() => target.removeEventListener(ev, fn, opts));
  };

  const isOpen = () => menu.classList.contains("open");
  const burgerVisible = () => getComputedStyle(burger).display !== "none";

  // ----------------------------------------------------------
  // MOBILE MENU
  // ----------------------------------------------------------
  function toggle(open, restoreFocus) {
    menu.classList.toggle("open", open);
    document.documentElement.classList.toggle("menu-open", open);   // CSS can lock body scroll
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (!open && restoreFocus) burger.focus();
  }

  on(burger, "click", () => toggle(!isOpen()));

  // Close on outside click / tap
  on(document, "pointerdown", e => {
    if (isOpen() && !menu.contains(e.target) && !burger.contains(e.target)) toggle(false);
  });

  // Escape closes (and returns focus); Tab stays inside the open mobile menu
  on(document, "keydown", e => {
    if (e.key === "Escape" && isOpen()) {
      toggle(false, menu.contains(document.activeElement) || document.activeElement === burger);
      return;
    }
    if (e.key === "Tab" && isOpen() && burgerVisible()) {
      const items = [burger, ...links].sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ----------------------------------------------------------
  // ACTIVE SECTION + INDICATOR
  // ----------------------------------------------------------
  const byId = new Map();
  links.forEach(a => { if (a.hash) byId.set(a.hash.slice(1), a); });
  const sections = [...document.querySelectorAll("main section[id]")].filter(s => byId.has(s.id));

  let current = null, locked = false, lockTimer = 0;

  function place(a, instant) {
    if (!ind || !a || !a.offsetWidth) return;       // hidden (e.g. collapsed mobile menu): skip
    if (instant) ind.style.transition = "none";
    ind.style.left = a.offsetLeft + "px";
    ind.style.width = a.offsetWidth + "px";
    if (instant) { void ind.offsetWidth; ind.style.transition = ""; }
  }

  function setActive(id, instant) {
    const a = byId.get(id);
    if (!a || id === current) return;
    current = id;
    links.forEach(l => {
      const is = l === a;
      l.classList.toggle("active", is);
      if (is) l.setAttribute("aria-current", "location"); else l.removeAttribute("aria-current");
    });
    place(a, instant);
  }

  // While a click-triggered smooth scroll runs, ignore the observer (avoids flicker through sections)
  function lock() {
    locked = true;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => { locked = false; onScroll(); }, 1000);
  }
  on(window, "scrollend", () => {
    if (!locked) return;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => { locked = false; onScroll(); }, 80);
  });

  const io = new IntersectionObserver(entries => {
    if (locked) return;
    entries.forEach(e => e.isIntersecting && setActive(e.target.id));
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(s => io.observe(s));

  // Smooth anchor navigation with focus management and URL hash
  links.forEach(a => on(a, "click", e => {
    const id = a.hash && a.pathname === location.pathname ? a.hash.slice(1) : "";
    const target = id && document.getElementById(id);
    toggle(false);
    if (!target) return;                              // external / unknown link: default behaviour
    e.preventDefault();
    lock();
    setActive(id);
    target.scrollIntoView({ behavior: behavior(), block: "start" });   // honours CSS scroll-margin-top
    try { history.pushState(null, "", "#" + id); } catch (_) { /* file:// etc. */ }
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }));

  on(window, "hashchange", () => {
    const id = location.hash.slice(1);
    if (byId.has(id)) setActive(id);
  });

  // Keep the indicator correct on resize / font load / menu layout changes
  let rafPlace = 0;
  const replace = () => {
    cancelAnimationFrame(rafPlace);
    rafPlace = requestAnimationFrame(() => place(byId.get(current), true));
  };
  let ro = null;
  if (window.ResizeObserver) { ro = new ResizeObserver(replace); ro.observe(menu); }
  on(window, "resize", () => {
    if (isOpen() && !burgerVisible()) toggle(false);  // grew to desktop width: reset mobile state
    replace();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(replace);

  // ----------------------------------------------------------
  // SCROLL: back-to-top visibility + page edges (rAF-throttled)
  // ----------------------------------------------------------
  let ticking = false, topShown = null;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;

      if (topBtn) {
        const show = scrollY > Math.max(400, innerHeight * .6);
        if (show !== topShown) {
          topShown = show;
          topBtn.classList.toggle("on", show);
          topBtn.tabIndex = show ? 0 : -1;            // hidden button must not be tabbable
          topBtn.setAttribute("aria-hidden", String(!show));
        }
      }

      // The observer band can miss the first / last section on short pages: handle the edges
      if (!locked && sections.length) {
        const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
        if (atBottom) setActive(sections[sections.length - 1].id);
        else if (scrollY < 40) setActive(sections[0].id);
      }
    });
  }
  on(window, "scroll", onScroll, { passive: true });

  if (topBtn) on(topBtn, "click", () => scrollTo({ top: 0, behavior: behavior() }));

  // ----------------------------------------------------------
  // INITIAL STATE
  // ----------------------------------------------------------
  const hashId = location.hash.slice(1);
  setActive(byId.has(hashId) ? hashId : (sections[0] && sections[0].id), true);
  onScroll();

  return function destroy() {
    off.forEach(fn => fn());
    io.disconnect();
    if (ro) ro.disconnect();
    clearTimeout(lockTimer);
    cancelAnimationFrame(rafPlace);
    delete menu.dataset.navReady;
  };
};