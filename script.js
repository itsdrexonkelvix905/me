// ============================================================
// DREXON PORTFOLIO — MAIN SCRIPT
// Derek Johnson Elvis | DREXON
// ============================================================

window.DX = window.DX || {};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const WRITEUP_CATS = [
  "Web Security",
  "Penetration Testing",
  "Linux Privilege Escalation",
  "Network Security",
  "CTF Write-ups",
  "Vulnerability Analysis",
  "AI and Automation",
  "Tutorials",
  "Technical Notes"
];

const CERT_CATS = [
  "Cybersecurity",
  "Networking",
  "Programming",
  "Other Achievements"
];

const hasValue = value =>
  value !== undefined &&
  value !== null &&
  String(value).trim() !== "" &&
  !String(value).startsWith("YOUR_");

const esc = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

const img = (src, alt = "Portfolio image") => {
  if (!hasValue(src)) {
    return `<div class="ph">Image not added yet</div>`;
  }

  return `
    <img
      src="${esc(src)}"
      alt="${esc(alt)}"
      loading="lazy"
      decoding="async"
      onerror="
        const fallback = document.createElement('div');
        fallback.className = 'ph';
        fallback.textContent = 'Image unavailable';
        this.replaceWith(fallback);
      "
    >
  `;
};

const icon = name =>
  `<i data-lucide="${esc(name)}" aria-hidden="true"></i>`;

const linkBtn = (url, label, cls = "btn") =>
  hasValue(url)
    ? `
      <a
        class="${cls}"
        href="${esc(url)}"
        target="_blank"
        rel="noopener noreferrer">
        ${label}
      </a>
    `
    : `
      <span
        class="${cls}"
        aria-disabled="true"
        title="Not available yet">
        ${label}
      </span>
    `;

const safeArray = value =>
  Array.isArray(value) ? value : [];

DX.reduced = () =>
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

DX.toast = message => {
  const toast = document.createElement("div");

  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;

  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 4000);
};


// ============================================================
// STATIC CONTENT
// ============================================================

function setupCV() {
  const file = CONFIG?.CV_FILE || "";
  const missing = !hasValue(file);

  $$("[data-cv]").forEach(link => {
    if (!missing) {
      link.href = file;
    } else {
      link.removeAttribute("href");
    }

    link.innerHTML = icon("download") + "Download CV";

    link.addEventListener("click", event => {
      if (missing) {
        event.preventDefault();
        DX.toast("CV not added yet. Add your PDF in the configured location.");
      }
    });
  });
}


// ============================================================
// SOCIAL LINKS
// ============================================================

function renderSocials() {
  if (typeof CONFIG === "undefined") return;

  const socials = [
    ["github", "GitHub", CONFIG.GITHUB],
    ["linkedin", "LinkedIn", CONFIG.LINKEDIN],
    ["instagram", "Instagram", CONFIG.INSTAGRAM],
    ["youtube", "YouTube", CONFIG.YOUTUBE],
    ["send", "Telegram", CONFIG.TELEGRAM],
    ["twitter", "X", CONFIG.X],
    ["facebook", "Facebook", CONFIG.FACEBOOK],
    ["message-circle", "WhatsApp", CONFIG.WHATSAPP],
    ["reddit", "Reddit", CONFIG.REDDIT]
  ];

  $$("[data-socials]").forEach(container => {
    container.innerHTML = socials.map(([iconName, label, url]) => {
      if (hasValue(url)) {
        return `
          <a
            href="${esc(url)}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="${esc(label)}"
            title="${esc(label)}">
            ${icon(iconName)}
          </a>
        `;
      }

      return `
        <span
          class="social-disabled"
          aria-disabled="true"
          title="${esc(label)}: set the link in data/config.js">
          ${icon(iconName)}
        </span>
      `;
    }).join("");
  });
}


// ============================================================
// RENDER STATIC CONTENT
// ============================================================

function renderStatic() {
  const year = $("#year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  $$("[data-img]").forEach(element => {
    element.innerHTML = img(
      element.dataset.img,
      element.dataset.alt || "Portfolio image"
    );
  });

  renderSocials();
  setupCV();

  const email = $("[data-email]");
  const emailText = $("[data-email-text]");

  if (email && emailText) {
    if (hasValue(CONFIG?.EMAIL)) {
      email.href = "mailto:" + CONFIG.EMAIL;
      emailText.textContent = CONFIG.EMAIL;
    } else {
      email.removeAttribute("href");
      email.setAttribute("aria-disabled", "true");
      emailText.textContent = "Email not set yet";
    }
  }

  const timeline = $("#timeline");

  if (timeline && typeof JOURNEY !== "undefined") {
    timeline.innerHTML = safeArray(JOURNEY).map(item => `
      <article class="card tl-item">
        <span class="st ${esc(String(item.s || "").replace(/\s/g, ""))}">
          ${esc(item.s)}
          ${item.date ? " · " + esc(item.date) : ""}
        </span>

        <h3>${esc(item.t)}</h3>
        <p>${esc(item.d)}</p>
      </article>
    `).join("");
  }

  const skillsGrid = $("#skillsGrid");

  if (skillsGrid && typeof SKILLS !== "undefined") {
    skillsGrid.innerHTML = Object.entries(SKILLS || {})
      .map(([category, skills]) => `
        <article class="card sk-card">
          <h3>${esc(category)}</h3>

          ${safeArray(skills).map(skill => `
            <div class="sk">
              <div>
                <span>${esc(skill[0])}</span>

                ${skill[2] ? `
                  <div class="bar">
                    <i data-w="${Math.min(100, Math.max(0, Number(skill[2]) || 0))}"></i>
                  </div>
                ` : ""}
              </div>

              <small>${esc(skill[1])}</small>
            </div>
          `).join("")}
        </article>
      `).join("");
  }
}


// ============================================================
// PROJECTS
// ============================================================

function renderProjects() {
  const grid = $("#projectGrid");

  if (!grid || typeof PROJECTS === "undefined") return;

  const projects = safeArray(PROJECTS);

  grid.innerHTML = projects.length
    ? projects.map((project, index) => `
      <article class="card tilt">

        <div class="thumb project-thumb">
          ${img(project.image, project.name + " screenshot")}
        </div>

        <span class="st ${esc(String(project.status || "").replace(/\s/g, ""))}">
          ${esc(project.status)}
        </span>

        <span class="muted">${esc(project.cat)}</span>

        <h3>${esc(project.name)}</h3>

        <p>${esc(project.desc)}</p>

        <div class="project-tech">
          ${safeArray(project.tech).map(technology => `
            <span class="tag">${esc(technology)}</span>
          `).join("")}
        </div>

        <div class="actions">
          <button class="btn" type="button" data-proj="${index}">
            View details
          </button>

          ${linkBtn(project.github, "GitHub")}
          ${linkBtn(project.demo, "Live demo")}
        </div>

      </article>
    `).join("")
    : `<p class="empty">No projects added yet.</p>`;

  $$("[data-proj]", grid).forEach(button => {
    button.addEventListener("click", () => {
      const project = projects[Number(button.dataset.proj)];

      if (!project) return;

      openModal(`
        <div class="project-modal">

          <h3>${esc(project.name)}</h3>

          <span class="st">
            ${esc(project.status)} · ${esc(project.cat)}
          </span>

          <div class="modal-project-image">
            ${img(project.image, project.name + " screenshot")}
          </div>

          <p>${esc(project.desc)}</p>

          <div class="project-tech">
            ${safeArray(project.tech).map(technology => `
              <span class="tag">${esc(technology)}</span>
            `).join("")}
          </div>

          <div class="actions">
            ${linkBtn(project.github, "GitHub")}
            ${linkBtn(project.demo, "Live demo")}
          </div>

        </div>
      `);
    });
  });
}


// ============================================================
// FILTER CHIPS
// ============================================================

function chips(element, categories, callback) {
  if (!element) return;

  element.innerHTML = ["All", ...categories]
    .map((category, index) => `
      <button
        class="chip"
        type="button"
        aria-pressed="${index === 0}"
        data-c="${esc(category)}">
        ${esc(category)}
      </button>
    `).join("");

  element.addEventListener("click", event => {
    const button = event.target.closest(".chip");

    if (!button || !element.contains(button)) return;

    $$(".chip", element).forEach(chip => {
      chip.setAttribute("aria-pressed", String(chip === button));
    });

    callback(button.dataset.c);
  });
}


// ============================================================
// WRITE-UPS
// ============================================================

function renderWriteups() {
  const grid = $("#wsGrid");
  const filters = $("#wsFilters");
  const search = $("#wsSearch");

  if (!grid || typeof WRITEUPS === "undefined") return;

  let category = "All";
  let query = "";
  let firstRender = true;

  const writeups = safeArray(WRITEUPS);

  const draw = () => {
    const list = writeups.filter(writeup => {
      const text = [
        writeup.title,
        writeup.desc,
        ...safeArray(writeup.tags)
      ].join(" ").toLowerCase();

      return (
        (category === "All" || writeup.cat === category) &&
        text.includes(query)
      );
    });

    grid.innerHTML = list.length
      ? list.map(writeup => `
        <article class="card">

          <div class="thumb">
            ${img(writeup.cover, writeup.title + " cover")}
          </div>

          <span class="muted">
            ${esc(writeup.cat)}
            ${writeup.date ? " · " + esc(writeup.date) : ""}
            ${writeup.read ? " · " + esc(writeup.read) : ""}
          </span>

          <h3>${esc(writeup.title)}</h3>

          <p>${esc(writeup.desc)}</p>

          <div>
            ${safeArray(writeup.tags).map(tag => `
              <span class="tag">${esc(tag)}</span>
            `).join("")}
          </div>

          <div class="actions">
            <button
              class="btn"
              type="button"
              data-w="${esc(writeup.id)}">
              Read article
            </button>
          </div>

        </article>
      `).join("")
      : `
        <p class="empty">
          No write-ups match your search.
        </p>
      `;

    if (!firstRender && window.gsap && !DX.reduced()) {
      gsap.from(`${"#wsGrid"} .card`, {
        y: 22,
        scale: 0.97,
        opacity: 0,
        stagger: 0.06,
        duration: 0.5,
        ease: "power3.out",
        clearProps: "opacity,transform"
      });
    }

    firstRender = false;

    $$("[data-w]", grid).forEach(button => {
      button.addEventListener("click", () => {
        const writeup = writeups.find(
          item => String(item.id) === button.dataset.w
        );

        if (!writeup) return;

        openModal(`
          <div class="writeup-modal">

            <h3>${esc(writeup.title)}</h3>

            <span class="muted">
              ${esc(writeup.cat)}
              ${writeup.date ? " · " + esc(writeup.date) : ""}
              ${writeup.read ? " · " + esc(writeup.read) : ""}
            </span>

            ${img(writeup.cover, writeup.title + " cover")}

            ${safeArray(writeup.body).map(paragraph => `
              <p>${esc(paragraph)}</p>
            `).join("")}

          </div>
        `);
      });
    });

    window.lucide?.createIcons();
  };

  chips(filters, WRITEUP_CATS, selected => {
    category = selected;
    draw();
  });

  if (search) {
    search.addEventListener("input", event => {
      query = event.target.value.trim().toLowerCase();
      draw();
    });
  }

  draw();
}


// ============================================================
// CERTIFICATES
// ============================================================

function renderCerts() {
  const grid = $("#certGrid");
  const filters = $("#certFilters");

  if (!grid || typeof CERTS === "undefined") return;

  let category = "All";

  const certificates = safeArray(CERTS);

  const isPdf = file =>
    /\.pdf(?:$|[?#])/i.test(String(file || ""));

  const draw = () => {
    const list = certificates.filter(certificate =>
      category === "All" || certificate.cat === category
    );

    grid.innerHTML = list.length
      ? list.map(certificate => {
        const originalIndex = certificates.indexOf(certificate);

        return `
          <article class="card">

            <div class="thumb cert-thumb">
              ${isPdf(certificate.file)
                ? `
                  <div class="ph cert-pdf-placeholder">
                    <i data-lucide="file-pdf"></i>
                    <span>PDF Certificate</span>
                  </div>
                `
                : img(certificate.file, certificate.title)}
            </div>

            <span class="muted">
              ${esc(certificate.cat)}
              ${certificate.placeholder ? " · placeholder" : ""}
            </span>

            <h3>${esc(certificate.title)}</h3>

            <p>
              ${esc(certificate.org)}
              ${certificate.date ? " · " + esc(certificate.date) : ""}
              ${certificate.id ? "<br>ID: " + esc(certificate.id) : ""}
            </p>

            <div class="actions">

              <button
                class="btn"
                type="button"
                data-cert="${originalIndex}"
                ${certificate.placeholder ? "disabled" : ""}>
                View certificate
              </button>

              ${linkBtn(certificate.verify, "Verify")}

            </div>

          </article>
        `;
      }).join("")
      : `<p class="empty">No certificates in this category.</p>`;

    $$("[data-cert]", grid).forEach(button => {
      button.addEventListener("click", () => {
        const certificate =
          certificates[Number(button.dataset.cert)];

        if (!certificate || certificate.placeholder) return;

        const file = certificate.file;

        if (!hasValue(file)) {
          DX.toast("Certificate file is not available.");
          return;
        }

        const content = isPdf(file)
          ? `
            <iframe
              class="certificate-pdf"
              src="${esc(file)}"
              title="${esc(certificate.title)}"
              loading="lazy">
            </iframe>
          `
          : `
            <div class="certificate-modal-image">
              ${img(file, certificate.title)}
            </div>
          `;

        openModal(`
          <div class="certificate-modal">

            <h3>${esc(certificate.title)}</h3>

            <p>
              ${esc(certificate.org)}
              ${certificate.date ? " · " + esc(certificate.date) : ""}
            </p>

            ${content}

            <div class="actions">
              ${linkBtn(file, "Open certificate")}
              ${linkBtn(certificate.verify, "Verify")}
            </div>

          </div>
        `);
      });
    });

    window.lucide?.createIcons();
  };

  chips(filters, CERT_CATS, selected => {
    category = selected;
    draw();
  });

  draw();
}


// ============================================================
// MODAL
// ============================================================

function openModal(html) {
  const modal = $("#modal");
  const body = $("#modalBody");

  if (!modal || !body) {
    console.error("Modal elements not found.");
    return;
  }

  body.innerHTML = html;

  if (!modal.open) {
    modal.showModal();
  }

  window.lucide?.createIcons();
}

function setupModal() {
  const modal = $("#modal");

  if (!modal) return;

  $("#modalClose")?.addEventListener("click", () => {
    modal.close();
  });

  modal.addEventListener("click", event => {
    if (event.target === modal) {
      modal.close();
    }
  });

  modal.addEventListener("close", () => {
    const body = $("#modalBody");

    if (body) {
      body.innerHTML = "";
    }
  });
}


// ============================================================
// INTRO
// ============================================================

function runIntro() {
  const intro = $("#intro");

  if (!intro) {
    startSite();
    return;
  }

  const boot = $("#boot");
  const welcome = $("#welcome");
  const logo = $("#introLogo");
  const canvas = $("#introCanvas");
  const skipButton = $("#skipIntro");
  const enterButton = $("#enterBtn");

  let seen = false;

  try {
    seen = sessionStorage.getItem("drexon_intro") === "1";
  } catch {}

  if (seen || DX.reduced()) {
    intro.remove();
    startSite();
    return;
  }

  let scene = null;
  let finished = false;

  const onKey = event => {
    if (event.key === "Escape") done();
  };

  const done = () => {
    if (finished) return;

    finished = true;

    try {
      sessionStorage.setItem("drexon_intro", "1");
    } catch {}

    document.removeEventListener("keydown", onKey);

    intro.style.pointerEvents = "none";
    document.body.style.overflow = "";

    startSite();

    const end = () => {
      if (scene) {
        scene.destroy?.();
      }

      if (window.gsap && logo) {
        gsap.killTweensOf(logo);
      }

      intro.remove();
    };

    if (window.gsap) {
      gsap.to(intro, {
        opacity: 0,
        scale: 1.08,
        filter: "blur(8px)",
        duration: 0.7,
        ease: "power2.in",
        onComplete: end
      });
    } else {
      end();
    }
  };

  document.body.style.overflow = "hidden";

  if (canvas && typeof DX.makeScene === "function") {
    scene = DX.makeScene(canvas, "intro");
    scene?.start?.();
  }

  if (!scene && canvas) {
    canvas.hidden = true;
  }

  const lines = [
    "INITIALIZING DREXON SYSTEM...",
    "LOADING INTERFACE...",
    "ESTABLISHING CONNECTION...",
    "IDENTITY VERIFIED."
  ];

  skipButton?.addEventListener("click", done);
  enterButton?.addEventListener("click", done);

  document.addEventListener("keydown", onKey);

  const showWelcome = () => {
    welcome?.classList.add("on");

    if (welcome) {
      welcome.style.opacity = "1";
    }

    enterButton?.focus();
  };

  if (!window.gsap) {
    if (boot) {
      boot.textContent = lines.join("\n");
    }

    if (logo) {
      logo.style.opacity = "1";
    }

    showWelcome();
    return;
  }

  const timeline = gsap.timeline();

  if (logo) {
    timeline.fromTo(
      logo,
      {
        opacity: 0,
        scale: 0.6,
        rotationX: 40,
        filter: "blur(14px)"
      },
      {
        opacity: 1,
        scale: 1,
        rotationX: 0,
        filter: "blur(0px)",
        duration: 1,
        ease: "power3.out"
      }
    );

    // soft pulsing glow behind the logo while the intro runs
    timeline.add(() => {
      gsap.to(logo, {
        textShadow: "0 0 26px rgba(34,211,238,.55)",
        duration: 1.6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }, 1);
  }

  lines.forEach((line, index) => {
    timeline.add(() => {
      if (boot) {
        boot.textContent += (index ? "\n" : "") + line;
      }
    }, index * 0.55 + 0.3);
  });

  if (welcome) {
    // GSAP drives the transform here, so switch off the CSS transition
    welcome.style.transition = "none";

    timeline.fromTo(
      welcome,
      {
        opacity: 0,
        y: 20,
        scale: 0.94
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.7,
        ease: "power3.out",
        onStart: () => welcome.classList.add("on")
      },
      2.6
    );
  }

  timeline.add(() => enterButton?.focus(), 3.2);
}


// ============================================================
// SITE START
// ============================================================

let started = false;

function startSite() {
  if (started) return;

  started = true;

  const canvas = $("#heroCanvas");

  let hero = null;

  if (canvas && typeof DX.makeScene === "function") {
    hero = DX.makeScene(canvas, "hero");
  }

  if (hero) {
    hero.start?.();
  } else if (canvas) {
    canvas.hidden = true;
  }

  try {
    DX.initAnimations?.();
  } catch (error) {
    console.error("initAnimations:", error);
  }

  // hero content rises in one by one
  try {
    if (window.gsap && !DX.reduced()) {
      gsap.from(
        [
          "#heroKicker",
          "#heroTitle",
          ".hero .headline",
          ".hero .lead",
          ".hero .actions",
          ".hero .socials",
          ".hero-side"
        ],
        {
          y: 28,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          delay: 0.15,
          ease: "power3.out",
          clearProps: "opacity,transform"
        }
      );
    }
  } catch (error) {
    console.error("hero reveal:", error);
  }

  if (hero && window.gsap && window.ScrollTrigger) {
    ScrollTrigger.create({
      trigger: "#home",
      start: "top top",
      end: "bottom top",
      onUpdate: progress => {
        hero.setScroll?.(progress.progress);
      }
    });
  }
}


// ============================================================
// INITIALIZATION
// ============================================================

function init() {
  const getGlobal = name => {
    try {
      return window[name];
    } catch {
      return undefined;
    }
  };

  DX.data = {
    CONFIG: getGlobal("CONFIG"),
    SKILLS: getGlobal("SKILLS"),
    PROJECTS: getGlobal("PROJECTS"),
    JOURNEY: getGlobal("JOURNEY"),
    CERTS: getGlobal("CERTS"),
    WRITEUPS: getGlobal("WRITEUPS")
  };

  const steps = [
    renderStatic,
    renderProjects,
    renderWriteups,
    renderCerts,
    setupModal
  ];

  steps.forEach(step => {
    try {
      step();
    } catch (error) {
      console.error("DREXON:", step.name, error);
    }
  });

  [
    "initTerminal",
    "initNav",
    "initContact"
  ].forEach(name => {
    try {
      if (typeof DX[name] === "function") {
        DX[name]();
      }
    } catch (error) {
      console.error("DREXON:", name, error);
    }
  });

  window.lucide?.createIcons();

  runIntro();
}


// ============================================================
// DOM READY
// ============================================================

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}