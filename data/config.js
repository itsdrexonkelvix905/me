
/* ============================================================
   DREXON PORTFOLIO — CENTRAL CONFIGURATION
   Derek Johnson Elvis | DREXON
   ============================================================ */

window.CONFIG = {

    // ========================================================
    // CONTACT
    // ========================================================

    EMAIL: "drexonkelvix@gmail.com",

    WHATSAPP: "https://wa.me/255624222544",

    // ========================================================
    // PROFESSIONAL NETWORK
    // ========================================================

    GITHUB: "https://github.com/itsdrexonkelvix905",

    LINKEDIN: "https://www.linkedin.com/in/derek-elvis-2813a63b2/",

    // ========================================================
    // SOCIAL MEDIA
    // ========================================================

    X: "https://x.com/drexonkelvix905",

    FACEBOOK: "https://www.facebook.com/share/1A4fjdP1wg/",

    INSTAGRAM: "https://www.instagram.com/drexonkelvix905/",

    YOUTUBE: "https://youtube.com/@drexonkelvix905",

    TELEGRAM: "https://t.me/dr3x0n",

    REDDIT: "https://www.reddit.com/u/drexonkelvix905/",

    // ========================================================
    // DOCUMENTS
    // ========================================================

    CV_FILE: "assets/documents/Derek-Johnson-Elvis-CV.pdf",

    // ========================================================
    // CONTACT FORM
    // ========================================================

    CONTACT_FORM_ENDPOINT: ""

};

// ============================================================
// CONFIG VALIDATION
// ============================================================

window.isSet = function(value) {
    return Boolean(
        value &&
        typeof value === "string" &&
        !/^YOUR_/.test(value)
    );
};
