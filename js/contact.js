window.DX = window.DX || {};
DX.initContact = function () {
  const f = document.getElementById("form"), st = document.getElementById("formStatus");
  if (!f || !st) return;
  const rules = {
    name: v => v.trim().length >= 2 || "Enter your name.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email address.",
    subject: v => v.trim().length >= 3 || "Enter a subject.",
    message: v => v.trim().length >= 10 || "Message must be at least 10 characters."
  };
  const check = n => {
    const r = rules[n](f.elements[n].value);
    f.querySelector(`[data-for="${n}"]`).textContent = r === true ? "" : r;
    f.elements[n].setAttribute("aria-invalid", String(r !== true));
    return r === true;
  };
  Object.keys(rules).forEach(n => f.elements[n].addEventListener("blur", () => check(n)));
  f.addEventListener("submit", async e => {
    e.preventDefault();
    st.textContent = "";
    if (!Object.keys(rules).map(check).every(Boolean)) { st.textContent = "Fix the highlighted fields."; return; }
    const d = Object.fromEntries(new FormData(f));
    if (CONFIG.CONTACT_FORM_ENDPOINT) {
      try {
        const r = await fetch(CONFIG.CONTACT_FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(d) });
        if (!r.ok) throw new Error(r.status);
        st.textContent = "Message sent. Thank you.";
        f.reset();
      } catch { st.textContent = "Sending failed. Try again or email me directly."; }
    } else {
      location.href = `mailto:${CONFIG.EMAIL}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.message + "\n\nFrom: " + d.name + " <" + d.email + ">")}`;
      st.textContent = "Opening your email app. The message is sent only when you send it there.";
    }
  });
};
