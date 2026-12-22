/* DREXON — renders the data files into the page. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = n => `<i data-lucide="${n}" aria-hidden="true"></i>`;
  const ext = (url, label) => url ? `<a class="link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon("arrow-up-right")}</a>` : "";
  const tags = a => `<ul class="tags">${(a || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
  const num = i => String(i + 1).padStart(2, "0");

  function availability() {
    const a = CONFIG.AVAILABILITY;
    $$("[data-status]").forEach(el => {
      el.textContent = a.text;
      el.classList.toggle("closed", !a.open);
    });
  }

  function contactLinks() {
    const list = [["GitHub", CONFIG.GITHUB], ["LinkedIn", CONFIG.LINKEDIN], ["WhatsApp", CONFIG.WHATSAPP], ["Telegram", CONFIG.TELEGRAM], ["X", CONFIG.X], ["Instagram", CONFIG.INSTAGRAM], ["YouTube", CONFIG.YOUTUBE], ["Facebook", CONFIG.FACEBOOK], ["Reddit", CONFIG.REDDIT]];
    $("#socials").innerHTML = list.filter(([, u]) => u).map(([n, u]) => `<li>${ext(u, n)}</li>`).join("");
  }

  function cv() {
    if (!CONFIG.CV_FILE) return;
    $$("[data-cv]").forEach(a => { a.href = CONFIG.CV_FILE; a.hidden = false; });
  }

  function skills() {
    $$("[data-skills]").forEach(el => {
      el.innerHTML = (SKILLS[el.dataset.skills] || []).map(([n, l]) => `<li><span>${esc(n)}</span><small>${esc(l)}</small></li>`).join("");
    });
  }

  function certs() {
    const grid = $("#certGrid");
    grid.innerHTML = CERTS.map((c, i) => `
      <article class="cert reveal">
        <button class="frame" type="button" data-cert="${i}" aria-label="View certificate: ${esc(c.title)}">
          <img src="${esc(c.file)}" alt="${esc(c.title)} certificate" loading="lazy" decoding="async">
        </button>
        <p class="meta">${esc(c.type)} · ${esc(c.date)}</p>
        <h3>${esc(c.title)}</h3>
        <p class="muted">${esc(c.org)}${c.id ? `<br>ID ${esc(c.id)}` : ""}</p>
        <p class="links">${ext(c.verify, "Verify credential")}${ext(c.document, "Open PDF")}</p>
      </article>`).join("") + (CONFIG.SHOW_PLACEHOLDERS ? `
      <div class="cert slot reveal">
        <div class="frame"><img src="assets/certificates/placeholder.svg" alt="Empty slot for a future certificate" loading="lazy"></div>
      </div>` : "");
    grid.addEventListener("click", e => {
      const b = e.target.closest("[data-cert]");
      if (!b) return;
      const c = CERTS[b.dataset.cert];
      openModal(`<h3>${esc(c.title)}</h3><p class="muted">${esc(c.org)} · ${esc(c.date)}</p><img src="${esc(c.file)}" alt="${esc(c.title)} certificate">`);
    });
  }

  function labs() {
    $("#labList").innerHTML = LABS.map((l, i) => {
      const shots = l.screenshots.length ? l.screenshots : ["assets/labs/placeholder.svg"];
      const links = ext(l.docs, "Read documentation") + ext(l.github, "View code on GitHub");
      return `
      <details class="lab reveal"${i === 0 ? " open" : ""}>
        <summary><span class="n">${num(i)}</span><h3>${esc(l.name)}</h3><span class="plus" aria-hidden="true"></span></summary>
        <div class="lab-body">
          <div><p>${esc(l.desc)}</p>${tags(l.tech)}<p class="links">${links || '<span class="muted">Write-up and code not published yet.</span>'}</p></div>
          <div class="shots">${shots.map(s => `<img src="${esc(s)}" alt="${esc(l.name)} screenshot" loading="lazy">`).join("")}</div>
        </div>
      </details>`;
    }).join("");
  }

  function projects() {
    $("#projectList").innerHTML = PROJECTS.map((p, i) => `
      <article class="project reveal">
        <div class="frame${p.fit === "contain" ? " contain" : ""}"><img src="${esc(p.image)}" alt="${esc(p.name)} preview" loading="lazy" decoding="async"></div>
        <div>
          <p class="meta">${num(i)} · ${esc(p.cat)} · ${esc(p.status)}</p>
          <h3>${esc(p.name)}</h3>
          <p class="muted">${esc(p.desc)}</p>
          ${tags(p.tech)}
          <p class="links">${ext(p.github, "View code on GitHub")}${ext(p.demo, "Visit live site")}</p>
        </div>
      </article>`).join("");
  }

  function journey() {
    $("#timeline").innerHTML = JOURNEY.map(j => `
      <li class="reveal">
        <span class="when">${esc(j.date || "Earlier")}</span>
        <div><p class="meta">${esc(j.tag)}</p><h3>${esc(j.t)}</h3><p class="muted">${esc(j.d)}</p></div>
      </li>`).join("");
  }

  // Write-ups appear only once data/writeups.js has a real entry.
  function writeups() {
    const list = window.WRITEUPS || [];
    if (!list.length) return;
    $("#writeups").hidden = false;
    $("#writeupList").innerHTML = list.map((w, i) => `<li><button class="link" type="button" data-w="${i}">${esc(w.title)}${icon("arrow-up-right")}</button><p class="muted">${esc(w.desc)}</p></li>`).join("");
    $("#writeupList").addEventListener("click", e => {
      const b = e.target.closest("[data-w]");
      if (!b) return;
      const w = list[b.dataset.w];
      openModal(`<h3>${esc(w.title)}</h3>${(w.body || []).map(p => `<p>${esc(p)}</p>`).join("")}`);
    });
  }

  function counts() {
    const values = { certs: CERTS.length, projects: PROJECTS.length, labs: LABS.length };
    $$("[data-count]").forEach(el => { el.textContent = values[el.dataset.count]; });
  }

  function openModal(html) {
    $("#modalBody").innerHTML = html;
    $("#modal").showModal();
    window.lucide?.createIcons();
  }

  function reveals() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    document.documentElement.classList.add("anim");
    els.forEach(el => io.observe(el));
  }

  document.addEventListener("DOMContentLoaded", () => {
    availability(); contactLinks(); skills(); certs(); labs(); projects(); journey(); writeups(); counts(); cv();
    $("#year").textContent = new Date().getFullYear();
    const modal = $("#modal");
    $("#modalClose").addEventListener("click", () => modal.close());
    modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
    DX.initNav(); DX.initTerminal(); DX.initContact();
    reveals();
    window.lucide?.createIcons();
  });
})();
