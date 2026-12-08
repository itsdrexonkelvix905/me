// ===== CENTRAL CONFIG: replace every YOUR_* value. Unset values render as disabled buttons. =====

window.CONFIG = {
    EMAIL: "drexonkelvix@gmail.com",               // e.g. "name@example.com"
    GITHUB: "YOUR_GITHUB_URL",
    LINKEDIN: "YOUR_LINKEDIN_URL",
    INSTAGRAM: "YOUR_INSTAGRAM_URL",
    YOUTUBE: "YOUR_YOUTUBE_URL",
    TELEGRAM: "YOUR_TELEGRAM_URL",
    CV_FILE: "assets/documents/Derek-Johnson-Elvis-CV.pdf", // drop your CV here
    CONTACT_FORM_ENDPOINT: ""          // Formspree URL, e.g. "https://formspree.io/f/xxxx". Empty = mailto fallback
};

window.isSet = v => !!v && !/^YOUR_/.test(v);