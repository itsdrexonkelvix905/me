
/* ============================================================
   DREXON INTERACTIVE TERMINAL
   Linux-inspired root shell
   Namespace: DX
   ============================================================ */

DX.initTerminal = function () {
  const terminal = document.getElementById("term");
  const out = document.getElementById("termOut");
  const inp = document.getElementById("termIn");

  if (!terminal || !out || !inp) return;

  // Prevent duplicate initialization
  if (inp.dataset.initialized === "true") return;
  inp.dataset.initialized = "true";

  const hist = [];
  let hi = 0;

  const USER = "root@dr3x0n";
  const PROMPT = "root@drexon:~";

  const banner = `
██████╗ ██████╗ ███████╗██╗  ██╗ ██████╗ ███╗   ██╗
██╔══██╗██╔══██╗██╔════╝╚██╗██╔╝██╔═══██╗████╗  ██║
██║  ██║██████╔╝█████╗   ╚███╔╝ ██║   ██║██╔██╗ ██║
██║  ██║██╔══██╗██╔══╝   ██╔██╗ ██║   ██║██║╚██╗██║
██████╔╝██║  ██║███████╗██╔╝ ██╗╚██████╔╝██║ ╚████║
╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝
Computer Engineering Student | Cybersecurity
`;

  const focus = [
    "Cybersecurity",
    "Computer Engineering",
    "AI & Automation",
    "Software Development"
  ];

  const objective = "Learn. Build. Test. Document. Improve.";

  // ----------------------------------------------------------
  // OUTPUT
  // ----------------------------------------------------------

  const print = (text, cls = "o") => {
    if (text == null) return;

    const line = document.createElement("div");
    line.className = "terminal-line " + cls;
    line.textContent = String(text);

    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  };

  const commandEcho = command => {
    const line = document.createElement("div");
    line.className = "terminal-line c";
    line.textContent = "$ " + command;

    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
  };

  const clear = () => {
    out.textContent = "";
  };

  // ----------------------------------------------------------
  // DATA HELPERS
  // ----------------------------------------------------------

  const getData = key => {
    const data = window[key];

    if (!data) return [];

    return Array.isArray(data) ? data : Object.values(data);
  };

  const getSkills = () => {
    const data = window.SKILLS || {};

    return Object.entries(data)
      .map(([category, items]) => {
        const names = Array.isArray(items)
          ? items.map(s => Array.isArray(s) ? s[0] : s.name || s)
          : [];

        return category + ":\n  " + names.join(", ");
      })
      .join("\n\n") || "Skills data not available.";
  };

  const getProjects = () => {
    const data = getData("PROJECTS");

    return data.length
      ? data.map(p =>
          "- " + p.name + " [" + p.status + "]"
        ).join("\n")
      : "No projects available.";
  };

  const getJourney = () => {
    const data = getData("JOURNEY");

    return data.length
      ? data.map(j =>
          "- " + (j.t || j.title) +
          " (" + (j.s || j.status) + ")"
        ).join("\n")
      : "Journey data not available.";
  };

  // ----------------------------------------------------------
  // COMMANDS
  // ----------------------------------------------------------

  const cmds = {

    help: () => `
Available commands:

  whoami              Display identity
  about               About DREXON

  cat focus.txt       Display focus areas
  cat objective.txt   Display objective

  skills              Technical skills
  projects            Featured projects
  journey             Education and career journey
  certs               Certifications
  leadership          Leadership experience
  writeups            Technical writeups
  socials             Social media links
  contact             Contact information

  ls                  List files
  pwd                 Current directory
  date                Current date
  neofetch            DREXON system profile
  clear               Clear terminal
  help                Show available commands
`,

    whoami: () =>
      USER + "\nDerek Johnson Elvis (DREXON)",

    about: () =>
      "Derek Johnson Elvis (DREXON)\n" +
      "Computer Engineering Student | Cybersecurity\n" +
      "Dar es Salaam Institute of Technology (DIT).\n" +
      "Focused on cybersecurity, AI, automation and software development.",

    "cat focus.txt": () => focus.join("\n"),

    "cat objective.txt": () => objective,

    skills: getSkills,

    projects: getProjects,

    journey: getJourney,

    certs: () => {
      const data = getData("CERTS");

      return data.length
        ? data.map(c =>
            "- " + (c.name || c.title) +
            (c.issuer ? " | " + c.issuer : "")
          ).join("\n")
        : "Certification data not available.";
    },

    leadership: () => {
      const data = getData("LEADERSHIP");

      return data.length
        ? data.map(l =>
            "- " + (l.title || l.name) +
            (l.description ? "\n  " + l.description : "")
          ).join("\n")
        : "Leadership information not available.";
    },

    writeups: () => {
      const data = getData("WRITEUPS");

      return data.length
        ? data.map(w =>
            "- " + (w.title || w.name)
          ).join("\n")
        : "No writeups available yet.";
    },

    socials: () => {
      const c = window.CONFIG || {};

      return [
        "GitHub: " + (c.GITHUB || "Not configured"),
        "LinkedIn: " + (c.LINKEDIN || "Not configured"),
        "Email: " + (c.EMAIL || "Not configured")
      ].join("\n");
    },

    contact: () => {
      const c = window.CONFIG || {};

      return [
        "CONTACT INFORMATION",
        "-------------------",
        "Email: " + (c.EMAIL || "Not configured"),
        "GitHub: " + (c.GITHUB || "Not configured"),
        "LinkedIn: " + (c.LINKEDIN || "Not configured"),
        "",
        "Use the Contact section on this website."
      ].join("\n");
    },

    ls: () =>
      "about.txt  focus.txt  objective.txt\n" +
      "skills/  projects/  journey/  certs/\n" +
      "leadership/  writeups/  socials.txt",

    pwd: () => "/home/drexon",

    date: () => new Date().toString(),

    neofetch: () => `
       root@drexon
       -----------
       USER:       ${USER}
       NAME:       Derek Johnson Elvis
       OS:         DREXON Portfolio
       ROLE:       Computer Engineering Student
       FOCUS:      Cybersecurity
       INTERESTS:  AI & Automation
       SHELL:      DREXON Interactive Terminal
       STATUS:     Learning & Building
       `,

    clear: () => {
      clear();
      return null;
    }
  };

  // ----------------------------------------------------------
  // COMMAND EXECUTION
  // ----------------------------------------------------------

  function execute(raw) {
    const command = raw.trim();
    if (!command) return;

    commandEcho(command);

    const normalized = command.toLowerCase();

    if (normalized === "clear") {
      clear();
      return;
    }

    if (cmds[normalized]) {
      try {
        const result = cmds[normalized]();
        if (result !== null) print(result);
      } catch (error) {
        print("Error executing command: " + error.message, "err");
      }

      return;
    }

    print(
      "bash: " + command.split(/\s+/)[0] +
      ": command not found. Type 'help' for available commands.",
      "err"
    );
  }

  // ----------------------------------------------------------
  // AUTOCOMPLETE
  // ----------------------------------------------------------

  const suggestions = [
    ...Object.keys(cmds),
    "cat focus.txt",
    "cat objective.txt"
  ];

  function autocomplete() {
    const value = inp.value.trim().toLowerCase();

    if (!value) return;

    const matches = suggestions.filter(command =>
      command.startsWith(value)
    );

    if (matches.length === 1) {
      inp.value = matches[0];
    } else if (matches.length > 1) {
      print(matches.join("    "), "info");
    }
  }

  // ----------------------------------------------------------
  // STARTUP
  // ----------------------------------------------------------

  function startup() {
    clear();

    print(PROMPT, "prompt");
    print(banner.trim(), "banner");

    print("");
    print("$ whoami", "c");
    print(USER);

    print("");
    print("$ cat focus.txt", "c");
    print(focus.join("\n"));

    print("");
    print("$ cat objective.txt", "c");
    print(objective);

    print("");
    print("Type 'help' to explore the terminal.", "info");
  }

  // ----------------------------------------------------------
  // INPUT EVENTS
  // ----------------------------------------------------------

  inp.addEventListener("keydown", e => {

    if (e.key === "ArrowUp") {
      if (hi > 0) hi--;
      inp.value = hist[hi] || "";
      e.preventDefault();
      return;
    }

    if (e.key === "ArrowDown") {
      if (hi < hist.length) hi++;
      inp.value = hist[hi] || "";
      e.preventDefault();
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      autocomplete();
      return;
    }

    if (e.key !== "Enter") return;

    e.preventDefault();

    const value = inp.value;
    inp.value = "";

    if (!value.trim()) return;

    hist.push(value.trim());
    hi = hist.length;

    execute(value);
  });

  terminal.addEventListener("click", () => inp.focus());

  startup();
};

// ============================================================
// END DREXON TERMINAL
// ============================================================
