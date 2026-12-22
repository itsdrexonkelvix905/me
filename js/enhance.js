/* Appearance settings, status badges, details and local content editing. */
(() => {
  const read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const edits = read("dx-edits");
  const sets = { p: PROJECTS, l: LABS };
  Object.entries(edits).forEach(([k, v]) => { const o = sets[k[0]]?.[k.slice(1)]; if (o) Object.assign(o, v); });

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const defaults = { theme: "black", accent: "#8B3DFF", anim: !calm, cursor: false, sound: false, intensity: 1, density: "spacious", type: "medium", bg: "solid", edit: false };
  const colors = { purple: "#8B3DFF", orange: "#FF7A1A", blue: "#3B82F6", red: "#FF3344", lime: "#A3E635" };
  const stored = read("dx-prefs").theme;
  let s = { ...defaults, theme: colors[stored] ? stored : "purple" };
  const root = document.documentElement;
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const safe = u => /^(https:\/\/|assets\/)/.test(u || "");
  const label = v => v.replace(/_/g, " ");

  function apply() {
    Object.assign(root.dataset, { theme: s.theme, density: s.density, type: s.type, bg: s.bg, anim: s.anim && !calm ? "on" : "off" });
    root.style.setProperty("--accent", colors[s.theme]);
    root.style.setProperty("--on-accent", s.theme === "purple" ? "#fff" : "#000");
    root.style.setProperty("--m", s.intensity);
    const c = document.getElementById("cur");
    if (c) c.hidden = !s.cursor;
    document.querySelectorAll("[data-editbtn]").forEach(b => b.hidden = !s.edit);
  }
  apply();

  function dialog(id, name) {
    const d = el("dialog", { id });
    d.setAttribute("aria-label", name);
    d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    document.body.append(d);
    return d;
  }
  const closer = '<button class="link" type="button" data-close>Close</button>';

  document.addEventListener("DOMContentLoaded", () => {
    const info = dialog("info", "Details");

    const pop = document.getElementById("themes");
    pop.innerHTML = Object.entries(colors)
      .map(([v, c]) => [v, v === "lime" ? "Lime Green" : v[0].toUpperCase() + v.slice(1), c])
      .map(([v, t, c]) => `<button type="button" data-t="${v}"><i style="background:${c}"></i>${t}<b>Active</b></button>`).join("");
    const mark = () => pop.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === s.theme));
    pop.addEventListener("click", e => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      s.theme = b.dataset.t; save("dx-prefs", s);
      const go = () => { apply(); mark(); };
      if (document.startViewTransition && root.dataset.anim === "on") document.startViewTransition(go); else go();
      pop.hidePopover();
    });
    pop.addEventListener("toggle", mark);

    const statuses = { p: ["NOT_STARTED", "PLANNING", "IN_PROGRESS", "COMPLETED", "ARCHIVED"], l: ["NOT_STARTED", "IN_PROGRESS", "UNDER_REVIEW", "COMPLETED"] };
    const fields = { p: ["desc", "tech", "progress", "image", "docs", "details", "github", "demo"], l: ["desc", "tech", "difficulty", "category", "objectives", "screenshots", "writeup", "docs", "github", "completed"] };
    const names = { desc: "Description", tech: "Technologies", docs: "Documentation URL", demo: "Live demo URL", github: "GitHub URL", writeup: "Write-up", completed: "Completion date" };
    const lists = ["tech", "objectives", "screenshots"];
    const title = k => names[k] || k[0].toUpperCase() + k.slice(1);

    function details(t, i) {
      const o = sets[t][i];
      info.innerHTML = `<h3>${esc(o.name)}</h3><span class="badge">${esc(label(o.status))}</span>` + fields[t].map(k => {
        const v = o[k];
        if (!v || !v.length && typeof v !== "number") return "";
        if (["docs", "github", "demo"].includes(k)) return safe(v) ? `<p><a class="link" href="${esc(v)}" target="_blank" rel="noopener noreferrer">${title(k)}</a></p>` : "";
        if (k === "image" || k === "screenshots") return [].concat(v).filter(safe).map(u => `<img src="${esc(u)}" alt="${esc(o.name)} image">`).join("");
        return `<p><strong>${title(k)}:</strong> ${esc([].concat(v).join(", "))}${k === "progress" ? "%" : ""}</p>`;
      }).join("") + closer;
      info.showModal();
    }

    function edit(t, i) {
      const o = sets[t][i];
      info.innerHTML = `<h3>Edit ${esc(o.name)}</h3><p class="muted">Saved in this browser only. Visitors do not see these edits.</p><form style="display:block">
        <label>Status<select name="status">${statuses[t].map(v => `<option value="${v}"${v === o.status ? " selected" : ""}>${label(v)}</option>`).join("")}</select></label>
        ${fields[t].map(k => `<label>${title(k)}${lists.includes(k) ? " (comma separated)" : ""}<textarea name="${k}" rows="${k === "desc" || k === "writeup" ? 3 : 1}">${esc([].concat(o[k] ?? []).join(", "))}</textarea></label>`).join("")}
        <button class="link" type="submit">Save changes</button></form><button class="link" type="button" data-reset>Reset this item</button>${closer}`;
      const commit = () => { if (save("dx-edits", edits)) location.reload(); else alert("This browser blocked storage, so nothing was saved."); };
      info.querySelector("form").onsubmit = e => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        lists.forEach(k => { if (k in d) d[k] = d[k].split(",").map(x => x.trim()).filter(Boolean); });
        if (d.progress) d.progress = Math.min(100, Math.max(0, Number(d.progress) || 0));
        edits[t + i] = d; commit();
      };
      info.querySelector("[data-reset]").onclick = () => { delete edits[t + i]; commit(); };
      info.showModal();
    }

    [["p", ".project", ":scope > div:last-child"], ["l", ".lab", ".lab-body > div"]].forEach(([t, sel, target]) => {
      document.querySelectorAll(sel).forEach((card, i) => {
        const o = sets[t][i], box = card.querySelector(target);
        box.append(el("span", { className: "badge", textContent: label(o.status) + (o.progress || o.progress === 0 ? (o.progress === "" ? "" : ` · ${o.progress}%`) : "") }));
        const more = el("button", { type: "button", className: "link", textContent: "View details", onclick: () => details(t, i) });
        const ed = el("button", { type: "button", className: "link", textContent: "Edit", hidden: !s.edit, onclick: () => edit(t, i) });
        ed.dataset.editbtn = "";
        box.append(more, " ", ed);
      });
    });

    const bar = el("div", { id: "bar" }), cur = el("div", { id: "cur", hidden: true });
    const up = el("button", { id: "up", type: "button", className: "icb", hidden: true, innerHTML: '<i data-lucide="arrow-up"></i>', onclick: () => scrollTo({ top: 0 }) });
    up.setAttribute("aria-label", "Scroll to top");
    document.body.append(bar, up, cur);
    const onScroll = () => { bar.style.scale = `${scrollY / Math.max(1, root.scrollHeight - innerHeight)} 1`; up.hidden = scrollY < 600; };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
    addEventListener("pointermove", e => { if (s.cursor) { cur.style.left = e.clientX + "px"; cur.style.top = e.clientY + "px"; } });

    let audio;
    addEventListener("click", e => {
      if (!s.sound || !e.target.closest("button,a,summary")) return;
      audio ||= new AudioContext();
      const o = audio.createOscillator(), g = audio.createGain();
      g.gain.value = .03; o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + .04);
    });

    const count = new IntersectionObserver(es => es.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      count.unobserve(target);
      if (root.dataset.anim === "off") return;
      const end = +target.textContent; let n = 0;
      const t = setInterval(() => { target.textContent = ++n; if (n >= end) clearInterval(t); }, 120);
    }));
    document.querySelectorAll("[data-count]").forEach(x => count.observe(x));
    document.querySelectorAll("#socials a").forEach(a => {
      const d = BRANDS[a.textContent.trim()];
      if (d) a.innerHTML = `<svg class="brand-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${esc(a.textContent.trim())}`;
    });
    apply(); window.lucide?.createIcons();
  });
})();
