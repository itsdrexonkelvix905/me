// Main: renders data into the page, runs the intro, and starts the modules.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const WRITEUP_CATS = ["Web Security", "Penetration Testing", "Linux Privilege Escalation", "Network Security", "CTF Write-ups", "Vulnerability Analysis", "AI and Automation", "Tutorials", "Technical Notes"];
const CERT_CATS = ["Cybersecurity", "Networking", "Programming", "Other Achievements"];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const img = (src, alt) => `<img loading="lazy" src="${esc(src)}" alt="${esc(alt)}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'ph',textContent:'Add image: '+this.getAttribute('src')}))">`;
const icon = n => `<i data-lucide="${n}"></i>`;
const linkBtn = (url, label, cls = "btn") => isSet(url) ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>` : `<span class="${cls}" aria-disabled="true" title="Not available yet">${label}</span>`;

function renderStatic() {
  $("#year").textContent = new Date().getFullYear();
  $$("[data-img]").forEach(e => e.innerHTML = img(e.dataset.img, e.dataset.alt));
  const socials = [["github", "GitHub", CONFIG.GITHUB], ["linkedin", "LinkedIn", CONFIG.LINKEDIN], ["instagram", "Instagram", CONFIG.INSTAGRAM], ["youtube", "YouTube", CONFIG.YOUTUBE], ["send", "Telegram", CONFIG.TELEGRAM]];
  $$("[data-socials]").forEach(w => w.innerHTML = socials.map(([i, l, u]) => isSet(u)
    ? `<a href="${esc(u)}" target="_blank" rel="noopener" aria-label="${l}">${icon(i)}</a>` : `<a aria-disabled="true" role="link" aria-label="${l} (not set)" title="${l}: set the link in data/config.js">${icon(i)}</a>`).join(""));
  $$("[data-cv]").forEach(a => { a.href = CONFIG.CV_FILE; a.innerHTML = icon("download") + "Download CV"; a.addEventListener("click", async e => { // CV may not be uploaded yet
    try { const r = await fetch(CONFIG.CV_FILE, { method: "HEAD" }); if (!r.ok) throw 0; } catch { e.preventDefault(); alert("CV not added yet. Put your PDF at " + CONFIG.CV_FILE); } }); });
  const em = $("[data-email]"); if (isSet(CONFIG.EMAIL)) { em.href = "mailto:" + CONFIG.EMAIL; $("[data-email-text]").textContent = CONFIG.EMAIL; } else { em.removeAttribute("href"); em.setAttribute("aria-disabled", "true"); $("[data-email-text]").textContent = "Email not set yet (data/config.js)"; }
  $("#timeline").insertAdjacentHTML("beforeend", JOURNEY.map(j => `<article class="card tl-item"><span class="st ${esc(j.s.replace(" ", ""))}">${esc(j.s)}${j.date ? " · " + esc(j.date) : ""}</span><h3>${esc(j.t)}</h3><p>${esc(j.d)}</p></article>`).join(""));
  $("#skillsGrid").innerHTML = Object.entries(SKILLS).map(([k, v]) => `<article class="card sk-card"><h3>${esc(k)}</h3>${v.map(s => `<div class="sk"><div><span>${esc(s[0])}</span>${s[2] ? `<div class="bar"><i data-w="${+s[2]}"></i></div>` : ""}</div><small>${esc(s[1])}</small></div>`).join("")}</article>`).join("");
}

function renderProjects() {
  $("#projectGrid").innerHTML = PROJECTS.map((p, i) => `<article class="card tilt"><div class="thumb">${img(p.image, p.name + " screenshot")}</div>
    <span class="st ${esc(p.status.replace(" ", ""))}">${esc(p.status)}</span> <span class="muted">${esc(p.cat)}</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
    <div>${p.tech.map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>
    <div class="actions"><button class="btn" data-proj="${i}">View details</button>${linkBtn(p.github, "GitHub")}${linkBtn(p.demo, "Live demo")}</div></article>`).join("");
  $$("[data-proj]").forEach(b => b.addEventListener("click", () => { const p = PROJECTS[b.dataset.proj];
    openModal(`<h3>${esc(p.name)}</h3><span class="st">${esc(p.status)} · ${esc(p.cat)}</span>${img(p.image, p.name + " screenshot")}<p>${esc(p.desc)}</p><div>${p.tech.map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div><div class="actions">${linkBtn(p.github, "GitHub")}${linkBtn(p.demo, "Live demo")}</div>`); }));
}

function chips(el, cats, cb) {
  el.innerHTML = ["All", ...cats].map((c, i) => `<button class="chip" aria-pressed="${i === 0}" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  el.addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; $$(".chip", el).forEach(x => x.setAttribute("aria-pressed", x === b)); cb(b.dataset.c); });
}

function renderWriteups() {
  let cat = "All", q = "";
  const draw = () => {
    const list = WRITEUPS.filter(w => (cat === "All" || w.cat === cat) && (w.title + w.desc + w.tags.join(" ")).toLowerCase().includes(q));
    $("#wsGrid").innerHTML = list.length ? list.map(w => `<article class="card"><div class="thumb">${img(w.cover, w.title + " cover")}</div><span class="muted">${esc(w.cat)}${w.date ? " · " + esc(w.date) : ""} · ${esc(w.read)}</span><h3>${esc(w.title)}</h3><p>${esc(w.desc)}</p><div>${w.tags.map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div><div class="actions"><button class="btn" data-w="${esc(w.id)}">Read article</button></div></article>`).join("")
      : `<p class="empty">No write-ups match. Clear the search or pick another category.</p>`;
    if (window.gsap) gsap.from("#wsGrid .card", { y: 16, opacity: 0, stagger: .05, duration: .4 });
    $$("[data-w]").forEach(b => b.addEventListener("click", () => { const w = WRITEUPS.find(x => x.id === b.dataset.w);
      openModal(`<h3>${esc(w.title)}</h3><span class="muted">${esc(w.cat)}${w.date ? " · " + esc(w.date) : ""} · ${esc(w.read)}</span>${img(w.cover, w.title + " cover")}${w.body.map(p => `<p>${esc(p)}</p>`).join("")}`); }));
  };
  chips($("#wsFilters"), WRITEUP_CATS, c => { cat = c; draw(); });
  $("#wsSearch").addEventListener("input", e => { q = e.target.value.trim().toLowerCase(); draw(); });
  draw();
}

function renderCerts() {
  let cat = "All";
  const draw = () => {
    const list = CERTS.filter(c => cat === "All" || c.cat === cat);
    $("#certGrid").innerHTML = list.map((c, i) => `<article class="card"><div class="thumb">${img(c.file.match(/\.pdf$/i) ? "" : c.file, c.title)}</div>
      <span class="muted">${esc(c.cat)}${c.placeholder ? " · placeholder" : ""}</span><h3>${esc(c.title)}</h3><p>${esc(c.org)}${c.date ? " · " + esc(c.date) : ""}${c.id ? "<br>ID: " + esc(c.id) : ""}</p>
      <div class="actions"><button class="btn" data-cert="${CERTS.indexOf(c)}" ${c.placeholder ? "disabled aria-disabled=true" : ""}>View certificate</button>${linkBtn(c.verify, "Verify")}</div></article>`).join("");
    $$("[data-cert]").forEach(b => b.addEventListener("click", () => { const c = CERTS[b.dataset.cert];
      openModal(`<h3>${esc(c.title)}</h3>` + (/\.pdf$/i.test(c.file) ? `<iframe src="${esc(c.file)}" title="${esc(c.title)}" style="width:100%;height:60vh;border:0;margin-top:1rem"></iframe>` : img(c.file, c.title))); }));
  };
  chips($("#certFilters"), CERT_CATS, c => { cat = c; draw(); }); draw();
}

function openModal(html) { $("#modalBody").innerHTML = html; $("#modal").showModal(); lucide?.createIcons(); }

function runIntro() {
  const intro = $("#intro"), boot = $("#boot"), welcome = $("#welcome");
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let seen = false; try { seen = sessionStorage.getItem("drexon_intro") === "1"; } catch {}
  const done = () => { try { sessionStorage.setItem("drexon_intro", "1"); } catch {} scene?.destroy(); if (window.gsap && !reduce) gsap.to(intro, { opacity: 0, scale: 1.08, duration: .7, onComplete: () => intro.remove() }); else intro.remove(); document.body.style.overflow = ""; startSite(); };
  if (seen || reduce) { intro.remove(); startSite(); return; }
  document.body.style.overflow = "hidden";
  const scene = DX.makeScene($("#introCanvas"), "intro"); scene?.start(); if (!scene) $("#introCanvas").hidden = true; // fallback: text-only intro
  const lines = ["INITIALIZING DREXON SYSTEM...", "LOADING INTERFACE...", "ESTABLISHING CONNECTION...", "IDENTITY VERIFIED."];
  $("#skipIntro").addEventListener("click", done); $("#enterBtn").addEventListener("click", done);
  const showWelcome = () => { welcome.classList.add("on"); welcome.style.opacity = 1; $("#enterBtn").focus(); };
  if (!window.gsap) { boot.textContent = lines.join("\n"); $("#introLogo").style.opacity = 1; showWelcome(); return; }
  const tl = gsap.timeline();
  tl.fromTo("#introLogo", { opacity: 0, scale: .6, rotationX: 40 }, { opacity: 1, scale: 1, rotationX: 0, duration: 1, ease: "power3.out" });
  lines.forEach((l, i) => tl.add(() => boot.textContent += (i ? "\n" : "") + l, i * .55 + .3));
  tl.fromTo(welcome, { opacity: 0, scale: .9 }, { opacity: 1, scale: 1, duration: .6, onStart: () => welcome.classList.add("on") }, 2.6);
  tl.add(() => $("#enterBtn").focus(), 3.2);
}

let started = false;
function startSite() {
  if (started) return; started = true;
  const hero = DX.makeScene($("#heroCanvas"), "hero"); if (hero) hero.start(); else $("#heroCanvas").hidden = true;
  DX.initAnimations();
}

document.addEventListener("DOMContentLoaded", () => {
  renderStatic(); renderProjects(); renderWriteups(); renderCerts();
  DX.initTerminal(); DX.initNav(); DX.initContact();
  $("#modalClose").addEventListener("click", () => $("#modal").close());
  $("#modal").addEventListener("click", e => e.target === $("#modal") && $("#modal").close());
  try { lucide.createIcons(); } catch {}
  runIntro();
});
