/* ============================================================
   DREXON TERMINAL (v3): self-playing, no user input
   Types commands and prints output in an endless loop.
   Namespace: DX   |   Returns destroy()
   ============================================================ */
window.DX = window.DX || {};

DX.initTerminal = function () {
  const term = document.getElementById("term");
  const out = document.getElementById("termOut");
  if (!term || !out || term.dataset.running === "true") return;
  term.dataset.running = "true";

  // No longer interactive: drop the input row, hide the decoration from screen readers
  const inp = document.getElementById("termIn");
  if (inp) (inp.closest(".term-line") || inp).remove();
  term.setAttribute("aria-hidden", "true");

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PROMPT = "root@drexon:~$";
  const FOCUS = ["Cybersecurity", "Computer Engineering", "AI & Automation", "Software Development"];
  const OBJECTIVE = "Learn. Build. Test. Document. Improve.";
  const BANNER = [
    "██████╗ ██████╗ ███████╗██╗  ██╗ ██████╗ ███╗   ██╗",
    "██╔══██╗██╔══██╗██╔════╝╚██╗██╔╝██╔═══██╗████╗  ██║",
    "██║  ██║██████╔╝█████╗   ╚███╔╝ ██║   ██║██╔██╗ ██║",
    "██║  ██║██╔══██╗██╔══╝   ██╔██╗ ██║   ██║██║╚██╗██║",
    "██████╔╝██║  ██║███████╗██╔╝ ██╗╚██████╔╝██║ ╚████║",
    "╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝"
  ].join("\n");
  const BANNER_SMALL = "╔═══════════════╗\n║  D R E X O N  ║\n╚═══════════════╝";

  // ---------- Scenes: [command, output]. Skills/projects come from your data files if present ----------
  const data = k => { const d = window[k] || (DX.data && DX.data[k]); return d ? (Array.isArray(d) ? d : Object.values(d)) : []; };
  const scenes = () => {
    const s = [["whoami", "root\nDerek Johnson Elvis (DREXON)"], ["cat focus.txt", FOCUS.join("\n")]];
    const sk = Object.entries(window.SKILLS || (DX.data && DX.data.SKILLS) || {}).slice(0, 3).map(([c, items]) =>
      c + ": " + (Array.isArray(items) ? items.slice(0, 4).map(i => Array.isArray(i) ? i[0] : (i && i.name) || String(i)).join(", ") : ""));
    if (sk.length) s.push(["skills", sk.join("\n")]);
    const pr = data("PROJECTS").slice(0, 3).map(p => "- " + (p.name || p.title) + (p.status ? " [" + p.status + "]" : ""));
    if (pr.length) s.push(["projects", pr.join("\n")]);
    s.push(["cat objective.txt", OBJECTIVE]);
    return s;
  };

  // ---------- DOM helpers ----------
  const clear = () => { out.textContent = ""; };
  const add = (text, cls = "o") => {
    const el = document.createElement("div");
    el.className = "terminal-line " + cls;
    el.textContent = text || "\u00a0";
    out.appendChild(el);
    out.scrollTop = out.scrollHeight;
    return el;
  };
  const banner = () => out.clientWidth && out.clientWidth < 480 ? BANNER_SMALL : BANNER;

  function prompt() {                                   // "root@drexon:~$ " + typed text + blinking block
    const el = add(PROMPT + " ", "c"), typed = document.createElement("span"), cur = document.createElement("span");
    cur.textContent = "█";
    if (!reduce && cur.animate) cur.animate(
      [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0, offset: .5 }, { opacity: 0 }],
      { duration: 1000, iterations: Infinity });
    el.append(typed, cur);
    return { typed, cur };
  }

  // ---------- Timing: pauses while off-screen or tab hidden, stops on destroy ----------
  let alive = true, visible = true;
  const STOP = {};
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const wait = async ms => {
    await sleep(ms);
    while (alive && (!visible || document.hidden)) await sleep(250);
    if (!alive) throw STOP;
  };
  const io = "IntersectionObserver" in window ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; }) : null;
  if (io) io.observe(term);

  async function run() {
    for (;;) {
      clear();
      add(banner(), "banner");
      await wait(700);
      for (const [cmd, text] of scenes()) {
        const p = prompt();
        await wait(700);
        for (const ch of cmd) { p.typed.textContent += ch; await wait(35 + Math.random() * 55); }
        await wait(250);
        p.cur.remove();
        for (const line of text.split("\n")) { add(line); await wait(80); }
        await wait(1400);
      }
      prompt();                                         // idle blinking prompt before restarting
      await wait(3500);
    }
  }

  if (reduce) {                                         // static final state, no loop
    add(banner(), "banner");
    scenes().forEach(([cmd, text]) => { add(PROMPT + " " + cmd, "c"); text.split("\n").forEach(l => add(l)); });
    prompt();
  } else {
    run().catch(e => { if (e !== STOP) console.error(e); });
  }

  return function destroy() {
    alive = false;
    if (io) io.disconnect();
    delete term.dataset.running;
  };
};