/* ==========================================================================
   AL-MONB'AH — PROPHETIC MEDICINE
   Vanilla JavaScript (ES6+, No Frameworks)

   TABLE OF CONTENTS:
   1. Configuration & Editable Placeholders (SITE_CONFIG)
   2. Theme Switcher (Light / Dark + localStorage)
   3. Replaceable Image Assets & Fallback Handling
   4. Mobile Navigation & Scroll Active States
   5. Smart Visitor Funnel
   6. Product Category Filtering & Enquiry Prefill
   7. Service Selection & Form Prefill
   8. Form Validation & Confirmation (Booking, Learning, Contact)
   9. WhatsApp Configurable Integration
   10. Simulated Website Assistant (Structured for Future AI Backend)
   11. Back-to-Top & Initialization
   ========================================================================== */

/**
 * 1. CONFIGURATION & EDITABLE PLACEHOLDERS
 * Replace placeholder values below with verified business details.
 * Do not place private API keys in frontend JavaScript.
 */
const SITE_CONFIG = {
  brandName: "Al-Monb'ah",
  // Replace with international digits only (no '+' or spaces), e.g. "447700900123"
  whatsappNumber: "[INSERT WHATSAPP NUMBER]",
  businessEmail: "[INSERT BUSINESS EMAIL]",
  socialLinks: {
    Instagram: "[INSERT SOCIAL MEDIA LINK]",
    YouTube: "[INSERT SOCIAL MEDIA LINK]",
    Telegram: "[INSERT SOCIAL MEDIA LINK]",
  },
  // Future backend endpoints (currently null — frontend-only mode)
  futureEndpoints: {
    bookingApi: null, // e.g. "/api/bookings"
    learningApi: null, // e.g. "/api/learning-enquiries"
    contactApi: null, // e.g. "/api/contact"
    assistantApi: null, // e.g. "/api/assistant"
  },
};

/* ==========================================================================
   UTILITY HELPERS
   ========================================================================== */

/**
 * @param {string} message
 */
function showToast(message) {
  const toastEl = document.getElementById("toast-region");
  if (!toastEl) return;

  toastEl.textContent = message;
  toastEl.hidden = false;

  const prevTimer = Number(toastEl.dataset.timerId || "0");
  if (prevTimer) {
    window.clearTimeout(prevTimer);
  }

  const timerId = window.setTimeout(() => {
    toastEl.hidden = true;
  }, 4200);
  toastEl.dataset.timerId = String(timerId);
}

/**
 * Smoothly scrolls to a section selector and optionally focuses an input.
 * @param {string} targetSelector
 * @param {string | null} focusSelector
 */
function navigateToSection(targetSelector, focusSelector = null) {
  const target = document.querySelector(targetSelector);
  if (!target) return;

  target.scrollIntoView({ behavior: "smooth", block: "start" });

  if (focusSelector) {
    window.setTimeout(() => {
      const focusEl = document.querySelector(focusSelector);
      if (focusEl instanceof HTMLElement) {
        focusEl.focus({ preventScroll: true });
      }
    }, 450);
  }
}

/**
 * Checks whether the configured WhatsApp number contains real digits.
 * @returns {string | null}
 */
function getConfiguredWhatsappDigits() {
  const raw = SITE_CONFIG.whatsappNumber || "";
  if (raw.includes("INSERT")) return null;
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 8 ? digits : null;
}

/**
 * Triggers WhatsApp chat using configurable number, or shows helpful notice
 * when still using the placeholder number.
 * @param {string} message
 */
function launchWhatsApp(message) {
  const digits = getConfiguredWhatsappDigits();
  if (!digits) {
    showToast(
      `WhatsApp placeholder active (${SITE_CONFIG.whatsappNumber}). Set SITE_CONFIG.whatsappNumber in script.js to launch chat with: "${message}"`
    );
    return;
  }

  const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * Populates a <dl> confirmation summary safely using textContent.
 * @param {HTMLElement | null} container
 * @param {Array<{label: string, value: string}>} rows
 */
function renderSummaryRows(container, rows) {
  if (!container) return;
  container.textContent = "";

  rows.forEach((row) => {
    const wrapper = document.createElement("div");
    wrapper.className = "summary-row";

    const dt = document.createElement("dt");
    dt.textContent = row.label;

    const dd = document.createElement("dd");
    dd.textContent = row.value || "—";

    wrapper.appendChild(dt);
    wrapper.appendChild(dd);
    container.appendChild(wrapper);
  });
}

/* ==========================================================================
   2. THEME SWITCHER (LIGHT / DARK + LOCALSTORAGE)
   ========================================================================== */

function initThemeSwitcher() {
  const STORAGE_KEY = "almonbah_theme";
  const toggleBtn = document.getElementById("theme-toggle");
  const root = document.documentElement;

  /**
   * @param {"light" | "dark"} theme
   */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (toggleBtn) {
      const isDark = theme === "dark";
      toggleBtn.setAttribute("aria-pressed", String(isDark));
      toggleBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
      );
    }
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(STORAGE_KEY);
  } catch {
    savedTheme = null;
  }

  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme);
  } else {
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage restrictions
      }
    });
  }
}

/* ==========================================================================
   3. REPLACEABLE IMAGE ASSETS (logo.png, ustadh-portrait.jpg) & FALLBACKS
   ========================================================================== */

function initImageSlots() {
  // Probe replaceable placeholder images (logo.png, ustadh-portrait.jpg)
  // without causing broken image frames before user supplies files.
  const replaceableImgs = document.querySelectorAll("img[data-replaceable-src]");
  replaceableImgs.forEach((img) => {
    if (!(img instanceof HTMLImageElement)) return;
    const src = img.dataset.replaceableSrc;
    if (!src) return;

    const probe = new Image();
    probe.onload = () => {
      img.src = src;
      img.hidden = false;

      const parent = img.parentElement;
      if (parent) {
        if (parent.classList.contains("logo-slot")) {
          parent.classList.add("has-logo");
          const mark = parent.querySelector(".logo-placeholder-mark");
          if (mark instanceof HTMLElement) mark.hidden = true;
        }
        if (parent.classList.contains("portrait-frame")) {
          const placeholder = parent.querySelector(".portrait-placeholder");
          if (placeholder instanceof HTMLElement) placeholder.hidden = true;
        }
      }
    };
    probe.onerror = () => {
      // Keep clean intentional placeholder visible
      img.hidden = true;
    };
    probe.src = src;
  });

  // Fallback protection for standard images
  const mediaImgs = document.querySelectorAll("img.media-img");
  mediaImgs.forEach((img) => {
    if (!(img instanceof HTMLImageElement)) return;
    img.addEventListener("error", () => {
      img.hidden = true;
      const fallback = img.parentElement?.querySelector(".media-fallback");
      if (fallback instanceof HTMLElement) {
        fallback.hidden = false;
      }
    });
  });
}

/* ==========================================================================
   4. MOBILE NAVIGATION & ACTIVE SECTION TRACKING
   ========================================================================== */

function initNavigation() {
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const drawer = document.getElementById("mobile-nav-drawer");

  function setMenuOpen(open) {
    if (!menuToggle || !drawer) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
    drawer.hidden = !open;
  }

  if (menuToggle && drawer) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isExpanded);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  // Highlight active desktop nav link on scroll
  const navLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));
  const sections = navLinks
    .map((link) => {
      const href = link.getAttribute("href");
      return href ? document.querySelector(href) : null;
    })
    .filter((el) => el instanceof HTMLElement);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const match = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("is-active", match);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
  }
}

/* ==========================================================================
   5. SMART VISITOR FUNNEL
   ========================================================================== */

function initVisitorFunnel() {
  const cards = document.querySelectorAll(".funnel-card");
  const suggestionBox = document.getElementById("funnel-suggestion");
  const suggestionText = document.getElementById("funnel-suggestion-text");
  const suggestionCta = document.getElementById("funnel-suggestion-cta");

  if (!cards.length || !suggestionBox || !suggestionText || !(suggestionCta instanceof HTMLAnchorElement)) {
    return;
  }

  const guidanceMap = {
    products: {
      text: "Next step: Filter Al-Monb'ah's product catalogue by category and submit an enquiry on any item.",
      ctaLabel: "Go to Products Catalogue",
      href: "#products",
    },
    services: {
      text: "Next step: Review available Prophetic Medicine services and select the one that fits your needs.",
      ctaLabel: "Explore Services",
      href: "#services",
    },
    book: {
      text: "Next step: Choose your consultation type, preferred date, and time window in the booking form.",
      ctaLabel: "Open Booking Form",
      href: "#book-session",
    },
    learn: {
      text: "Next step: Visit the dedicated Ustādh learning section to message him or submit a student enquiry.",
      ctaLabel: "Go to Learn from Ustādh",
      href: "#learn",
    },
  };

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.getAttribute("data-funnel-id") || "products";
      const target = card.getAttribute("data-funnel-target") || "#products";

      cards.forEach((c) => c.classList.remove("is-selected"));
      card.classList.add("is-selected");

      const guide = guidanceMap[id];
      if (guide) {
        suggestionText.textContent = guide.text;
        suggestionCta.textContent = guide.ctaLabel;
        suggestionCta.setAttribute("href", guide.href);
        suggestionBox.hidden = false;
      }

      navigateToSection(target);
    });
  });
}

/* ==========================================================================
   6. PRODUCT CATEGORY FILTERING & ENQUIRY PREFILL
   ========================================================================== */

function initProducts() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const productCards = document.querySelectorAll(".product-card");
  const countLabel = document.getElementById("catalog-count");
  const totalCount = productCards.length;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      let visibleCount = 0;
      productCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const shouldShow = filter === "all" || category === filter;
        if (card instanceof HTMLElement) {
          card.hidden = !shouldShow;
        }
        if (shouldShow) visibleCount += 1;
      });

      if (countLabel) {
        countLabel.textContent = `Showing ${visibleCount} of ${totalCount} items`;
      }
    });
  });

  // Product / Service Enquiry button -> prefill contact form
  const enquiryButtons = document.querySelectorAll(".js-product-enquire");
  enquiryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const itemName = btn.getAttribute("data-product") || "General Enquiry";
      const subjectInput = document.getElementById("contact-subject");
      const messageInput = document.getElementById("contact-message");

      if (subjectInput instanceof HTMLInputElement) {
        subjectInput.value = `Enquiry: ${itemName}`;
      }
      if (messageInput instanceof HTMLTextAreaElement && !messageInput.value.trim()) {
        messageInput.value = `As-salāmu ʿalaykum, I would like more information regarding ${itemName}.`;
      }

      navigateToSection("#contact", "#contact-name");
      showToast(`Prepared enquiry form for ${itemName}.`);
    });
  });
}

/* ==========================================================================
   7. SERVICE SELECTION -> BOOKING FORM PREFILL
   ========================================================================== */

function initServices() {
  const selectButtons = document.querySelectorAll(".js-select-service");
  selectButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const serviceValue = btn.getAttribute("data-service") || "";
      const selectEl = document.getElementById("booking-type");

      if (selectEl instanceof HTMLSelectElement && serviceValue) {
        const optionExists = Array.from(selectEl.options).some(
          (opt) => opt.value === serviceValue
        );
        if (optionExists) {
          selectEl.value = serviceValue;
        }
      }

      navigateToSection("#book-session", "#booking-name");
      showToast("Selected service in the consultation booking form.");
    });
  });
}

/* ==========================================================================
   8. FORM VALIDATION & CONFIRMATION INTERFACES
   ========================================================================== */

/**
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * @param {string} phone
 * @returns {boolean}
 */
function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7;
}

/**
 * @param {HTMLElement | null} inputEl
 * @param {string} errorId
 * @param {string} errorMsg
 */
function setFieldError(inputEl, errorId, errorMsg) {
  const errorEl = document.getElementById(errorId);
  const fieldWrapper = inputEl ? inputEl.closest(".form-field") : null;

  if (fieldWrapper) {
    fieldWrapper.classList.toggle("has-error", Boolean(errorMsg));
  }
  if (errorEl) {
    errorEl.textContent = errorMsg;
  }
}

function initForms() {
  // Set minimum date on booking date picker to today
  const dateInput = document.getElementById("booking-date");
  if (dateInput instanceof HTMLInputElement) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  // --- E. Booking Form ---
  const bookingForm = document.getElementById("booking-form");
  const bookingConfirm = document.getElementById("booking-confirmation");
  const bookingSummary = document.getElementById("booking-summary-list");
  const bookingSubmitBtn = document.getElementById("booking-submit-btn");
  const bookingSendWa = document.getElementById("booking-send-wa");
  const bookingResetBtn = document.getElementById("booking-reset-btn");
  let lastBookingWaText = "";

  if (bookingForm instanceof HTMLFormElement) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameEl = document.getElementById("booking-name");
      const phoneEl = document.getElementById("booking-phone");
      const emailEl = document.getElementById("booking-email");
      const typeEl = document.getElementById("booking-type");
      const prefDateEl = document.getElementById("booking-date");
      const timeEl = document.getElementById("booking-time");
      const msgEl = document.getElementById("booking-message");

      if (
        !(nameEl instanceof HTMLInputElement) ||
        !(phoneEl instanceof HTMLInputElement) ||
        !(emailEl instanceof HTMLInputElement) ||
        !(typeEl instanceof HTMLSelectElement) ||
        !(prefDateEl instanceof HTMLInputElement) ||
        !(timeEl instanceof HTMLSelectElement) ||
        !(msgEl instanceof HTMLTextAreaElement)
      ) {
        return;
      }

      let valid = true;

      if (nameEl.value.trim().length < 2) {
        setFieldError(nameEl, "booking-name-error", "Please enter your full name.");
        valid = false;
      } else {
        setFieldError(nameEl, "booking-name-error", "");
      }

      if (!isValidPhone(phoneEl.value)) {
        setFieldError(phoneEl, "booking-phone-error", "Please enter a valid phone number.");
        valid = false;
      } else {
        setFieldError(phoneEl, "booking-phone-error", "");
      }

      if (!isValidEmail(emailEl.value)) {
        setFieldError(emailEl, "booking-email-error", "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailEl, "booking-email-error", "");
      }

      if (!typeEl.value) {
        setFieldError(typeEl, "booking-type-error", "Please select a consultation type.");
        valid = false;
      } else {
        setFieldError(typeEl, "booking-type-error", "");
      }

      if (!prefDateEl.value) {
        setFieldError(prefDateEl, "booking-date-error", "Please choose a preferred date.");
        valid = false;
      } else {
        setFieldError(prefDateEl, "booking-date-error", "");
      }

      if (!timeEl.value) {
        setFieldError(timeEl, "booking-time-error", "Please select a preferred time slot.");
        valid = false;
      } else {
        setFieldError(timeEl, "booking-time-error", "");
      }

      if (!valid) return;

      if (bookingSubmitBtn instanceof HTMLButtonElement) {
        bookingSubmitBtn.disabled = true;
        bookingSubmitBtn.textContent = "Preparing Confirmation...";
      }

      window.setTimeout(() => {
        const rows = [
          { label: "Full Name", value: nameEl.value.trim() },
          { label: "Phone", value: phoneEl.value.trim() },
          { label: "Email", value: emailEl.value.trim() },
          { label: "Consultation Type", value: typeEl.value },
          { label: "Preferred Date", value: prefDateEl.value },
          { label: "Preferred Time", value: timeEl.value },
          { label: "Message", value: msgEl.value.trim() || "None provided" },
        ];

        renderSummaryRows(bookingSummary, rows);
        lastBookingWaText = `As-salāmu ʿalaykum, I would like to request a consultation at Al-Monb'ah.\nName: ${nameEl.value.trim()}\nType: ${typeEl.value}\nDate: ${prefDateEl.value}\nTime: ${timeEl.value}\nPhone: ${phoneEl.value.trim()}`;

        bookingForm.hidden = true;
        if (bookingConfirm) bookingConfirm.hidden = false;

        if (bookingSubmitBtn instanceof HTMLButtonElement) {
          bookingSubmitBtn.disabled = false;
          bookingSubmitBtn.textContent = "Request Consultation";
        }
      }, 280);
    });
  }

  if (bookingSendWa) {
    bookingSendWa.addEventListener("click", () => launchWhatsApp(lastBookingWaText));
  }

  if (bookingResetBtn && bookingForm instanceof HTMLFormElement && bookingConfirm) {
    bookingResetBtn.addEventListener("click", () => {
      bookingForm.reset();
      bookingConfirm.hidden = true;
      bookingForm.hidden = false;
    });
  }

  // --- F. Learning Directly from the Ustādh Form ---
  const learnForm = document.getElementById("learning-form");
  const learnConfirm = document.getElementById("learning-confirmation");
  const learnSummary = document.getElementById("learning-summary-list");
  const learnSubmitBtn = document.getElementById("learn-submit-btn");
  const learnSendWa = document.getElementById("learning-send-wa");
  const learnResetBtn = document.getElementById("learning-reset-btn");
  let lastLearnWaText = "";

  if (learnForm instanceof HTMLFormElement) {
    learnForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameEl = document.getElementById("learn-name");
      const emailEl = document.getElementById("learn-email");
      const phoneEl = document.getElementById("learn-phone");
      const interestEl = document.getElementById("learn-interest");
      const formatEl = document.getElementById("learn-format");
      const notesEl = document.getElementById("learn-notes");

      if (
        !(nameEl instanceof HTMLInputElement) ||
        !(emailEl instanceof HTMLInputElement) ||
        !(phoneEl instanceof HTMLInputElement) ||
        !(interestEl instanceof HTMLSelectElement) ||
        !(formatEl instanceof HTMLSelectElement) ||
        !(notesEl instanceof HTMLTextAreaElement)
      ) {
        return;
      }

      let valid = true;

      if (nameEl.value.trim().length < 2) {
        setFieldError(nameEl, "learn-name-error", "Please enter your full name.");
        valid = false;
      } else {
        setFieldError(nameEl, "learn-name-error", "");
      }

      if (!isValidEmail(emailEl.value)) {
        setFieldError(emailEl, "learn-email-error", "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailEl, "learn-email-error", "");
      }

      if (!isValidPhone(phoneEl.value)) {
        setFieldError(phoneEl, "learn-phone-error", "Please enter a valid phone or WhatsApp number.");
        valid = false;
      } else {
        setFieldError(phoneEl, "learn-phone-error", "");
      }

      if (!interestEl.value) {
        setFieldError(interestEl, "learn-interest-error", "Please choose your learning interest.");
        valid = false;
      } else {
        setFieldError(interestEl, "learn-interest-error", "");
      }

      if (!formatEl.value) {
        setFieldError(formatEl, "learn-format-error", "Please select your preferred study format.");
        valid = false;
      } else {
        setFieldError(formatEl, "learn-format-error", "");
      }

      if (notesEl.value.trim().length < 8) {
        setFieldError(notesEl, "learn-notes-error", "Please briefly share your learning intention.");
        valid = false;
      } else {
        setFieldError(notesEl, "learn-notes-error", "");
      }

      if (!valid) return;

      if (learnSubmitBtn instanceof HTMLButtonElement) {
        learnSubmitBtn.disabled = true;
        learnSubmitBtn.textContent = "Preparing Enquiry...";
      }

      window.setTimeout(() => {
        const rows = [
          { label: "Full Name", value: nameEl.value.trim() },
          { label: "Email", value: emailEl.value.trim() },
          { label: "WhatsApp / Phone", value: phoneEl.value.trim() },
          { label: "Learning Interest", value: interestEl.value },
          { label: "Preferred Format", value: formatEl.value },
          { label: "Notes", value: notesEl.value.trim() },
        ];

        renderSummaryRows(learnSummary, rows);
        lastLearnWaText = `As-salāmu ʿalaykum Ustādh, I am interested in learning directly from you.\nName: ${nameEl.value.trim()}\nInterest: ${interestEl.value}\nFormat: ${formatEl.value}\nNotes: ${notesEl.value.trim()}`;

        learnForm.hidden = true;
        if (learnConfirm) learnConfirm.hidden = false;

        if (learnSubmitBtn instanceof HTMLButtonElement) {
          learnSubmitBtn.disabled = false;
          learnSubmitBtn.textContent = "Submit Learning Interest";
        }
      }, 280);
    });
  }

  if (learnSendWa) {
    learnSendWa.addEventListener("click", () => launchWhatsApp(lastLearnWaText));
  }

  if (learnResetBtn && learnForm instanceof HTMLFormElement && learnConfirm) {
    learnResetBtn.addEventListener("click", () => {
      learnForm.reset();
      learnConfirm.hidden = true;
      learnForm.hidden = false;
    });
  }

  // --- G. Contact Form ---
  const contactForm = document.getElementById("contact-form");
  const contactConfirm = document.getElementById("contact-confirmation");
  const contactSummary = document.getElementById("contact-summary-list");
  const contactSubmitBtn = document.getElementById("contact-submit-btn");
  const contactSendWa = document.getElementById("contact-send-wa");
  const contactResetBtn = document.getElementById("contact-reset-btn");
  let lastContactWaText = "";

  if (contactForm instanceof HTMLFormElement) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameEl = document.getElementById("contact-name");
      const emailEl = document.getElementById("contact-email");
      const subjectEl = document.getElementById("contact-subject");
      const msgEl = document.getElementById("contact-message");

      if (
        !(nameEl instanceof HTMLInputElement) ||
        !(emailEl instanceof HTMLInputElement) ||
        !(subjectEl instanceof HTMLInputElement) ||
        !(msgEl instanceof HTMLTextAreaElement)
      ) {
        return;
      }

      let valid = true;

      if (nameEl.value.trim().length < 2) {
        setFieldError(nameEl, "contact-name-error", "Please enter your full name.");
        valid = false;
      } else {
        setFieldError(nameEl, "contact-name-error", "");
      }

      if (!isValidEmail(emailEl.value)) {
        setFieldError(emailEl, "contact-email-error", "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailEl, "contact-email-error", "");
      }

      if (subjectEl.value.trim().length < 2) {
        setFieldError(subjectEl, "contact-subject-error", "Please enter an enquiry subject.");
        valid = false;
      } else {
        setFieldError(subjectEl, "contact-subject-error", "");
      }

      if (msgEl.value.trim().length < 6) {
        setFieldError(msgEl, "contact-message-error", "Please enter your message.");
        valid = false;
      } else {
        setFieldError(msgEl, "contact-message-error", "");
      }

      if (!valid) return;

      if (contactSubmitBtn instanceof HTMLButtonElement) {
        contactSubmitBtn.disabled = true;
        contactSubmitBtn.textContent = "Preparing Message...";
      }

      window.setTimeout(() => {
        const rows = [
          { label: "Full Name", value: nameEl.value.trim() },
          { label: "Email", value: emailEl.value.trim() },
          { label: "Subject", value: subjectEl.value.trim() },
          { label: "Message", value: msgEl.value.trim() },
        ];

        renderSummaryRows(contactSummary, rows);
        lastContactWaText = `As-salāmu ʿalaykum Al-Monb'ah.\nName: ${nameEl.value.trim()}\nSubject: ${subjectEl.value.trim()}\nMessage: ${msgEl.value.trim()}`;

        contactForm.hidden = true;
        if (contactConfirm) contactConfirm.hidden = false;

        if (contactSubmitBtn instanceof HTMLButtonElement) {
          contactSubmitBtn.disabled = false;
          contactSubmitBtn.textContent = "Send Enquiry";
        }
      }, 280);
    });
  }

  if (contactSendWa) {
    contactSendWa.addEventListener("click", () => launchWhatsApp(lastContactWaText));
  }

  if (contactResetBtn && contactForm instanceof HTMLFormElement && contactConfirm) {
    contactResetBtn.addEventListener("click", () => {
      contactForm.reset();
      contactConfirm.hidden = true;
      contactForm.hidden = false;
    });
  }
}

/* ==========================================================================
   9. WHATSAPP & SOCIAL PLACEHOLDER HANDLERS
   ========================================================================== */

function initWhatsAppAndSocials() {
  const waButtons = document.querySelectorAll(".js-whatsapp-btn");
  waButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const msg =
        btn.getAttribute("data-wa-message") ||
        "As-salāmu ʿalaykum, I would like to connect with Al-Monb'ah.";
      launchWhatsApp(msg);
    });
  });

  const emailLink = document.getElementById("display-email-link");
  if (emailLink instanceof HTMLAnchorElement) {
    if (!SITE_CONFIG.businessEmail.includes("INSERT")) {
      emailLink.href = `mailto:${SITE_CONFIG.businessEmail}`;
      emailLink.textContent = SITE_CONFIG.businessEmail;
    } else {
      emailLink.addEventListener("click", (e) => {
        e.preventDefault();
        showToast("Placeholder email active. Update SITE_CONFIG.businessEmail in script.js.");
      });
    }
  }

  const socialLinks = document.querySelectorAll(".js-social-placeholder");
  socialLinks.forEach((link) => {
    if (!(link instanceof HTMLAnchorElement)) return;
    const network = link.getAttribute("data-network") || "";
    const configuredUrl =
      SITE_CONFIG.socialLinks[network] || "[INSERT SOCIAL MEDIA LINK]";

    if (!configuredUrl.includes("INSERT")) {
      link.href = configuredUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = network;
    } else {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        showToast(
          `${network} link placeholder active. Add your official ${network} URL in SITE_CONFIG.socialLinks.`
        );
      });
    }
  });
}

/* ==========================================================================
   10. SIMULATED WEBSITE ASSISTANT
   Organised with an AssistantService adapter so a real backend API
   (e.g., fetch('/api/assistant')) can be plugged in later without
   exposing any API keys in frontend JavaScript.
   ========================================================================== */

const AssistantService = {
  mode: "simulated",

  /**
   * Generates a structured reply from predefined knowledge.
   * Never diagnoses medical conditions or asserts unverified cure claims.
   * @param {string} rawQuery
   * @returns {Promise<{text: string, actions: Array<{label: string, target: string}>}>}
   */
  async getReply(rawQuery) {
    const query = rawQuery.trim().toLowerCase();

    // Medical safety boundary check
    const medicalKeywords = [
      "diagnose",
      "diagnosis",
      "cure",
      "cancer",
      "diabetes",
      "symptom",
      "pain",
      "fever",
      "illness",
      "disease",
      "prescription",
      "dosage",
      "treat",
      "medicine for",
    ];
    if (medicalKeywords.some((kw) => query.includes(kw))) {
      return {
        text: "Please note that this simulated website guide cannot diagnose medical conditions, prescribe treatments, or make disease-cure claims. For urgent or clinical health concerns, please consult a qualified medical professional. If you would like to request a Prophetic Medicine consultation or general enquiry with Al-Monb'ah, I can direct you below.",
        actions: [
          { label: "Book a Consultation", target: "#book-session" },
          { label: "Contact Al-Monb'ah", target: "#contact" },
        ],
      };
    }

    if (query === "about" || query.includes("al-monb") || query.includes("who") || query.includes("brand")) {
      return {
        text: "Al-Monb'ah is a Prophetic Medicine brand centred on natural offerings, structured consultations, and direct traditional learning with the Ustādh. You can read the brand mission and Ustādh profile in the About Us section.",
        actions: [
          { label: "Read About Us", target: "#about" },
          { label: "Meet the Ustādh", target: "#ustadh-heading" },
        ],
      };
    }

    if (query === "products" || query.includes("product") || query.includes("honey") || query.includes("oil") || query.includes("herb") || query.includes("price")) {
      return {
        text: "Our Products Catalogue is organised into Oils & Extracts, Raw Honey, Herbal Blends, and Care & Essentials. Product names, descriptions, and prices are currently structured placeholders—you can filter categories and enquire directly on any item.",
        actions: [
          { label: "Browse Products", target: "#products" },
          { label: "Send Product Enquiry", target: "#contact" },
        ],
      };
    }

    if (query === "services" || query.includes("service")) {
      return {
        text: "Al-Monb'ah lists four structured service slots—including consultations, natural lifestyle guidance, follow-up sessions, and community workshops. Selecting any service pre-fills your request in the booking or contact form.",
        actions: [{ label: "View Services", target: "#services" }],
      };
    }

    if (query === "booking" || query.includes("book") || query.includes("session") || query.includes("appointment")) {
      return {
        text: "To request a consultation, head to the Book a Session section and enter your name, contact details, preferred consultation type, date, and time. Note that this initial frontend generates a preview confirmation and WhatsApp summary while backend scheduling integration is pending.",
        actions: [{ label: "Go to Booking Form", target: "#book-session" }],
      };
    }

    if (query === "learn" || query.includes("learn") || query.includes("study") || query.includes("student") || query.includes("ustadh") || query.includes("teach")) {
      return {
        text: "If you wish to learn Prophetic Medicine directly from the Ustādh, we have a dedicated section separate from consultation bookings. You can submit the Prospective Student Enquiry form or message the Ustādh directly via WhatsApp.",
        actions: [
          { label: "Learn from the Ustādh", target: "#learn" },
          { label: "View Ustādh Profile", target: "#ustadh-heading" },
        ],
      };
    }

    if (query === "contact" || query.includes("contact") || query.includes("whatsapp") || query.includes("email") || query.includes("address") || query.includes("location")) {
      return {
        text: "You can reach Al-Monb'ah through the Contact section via the enquiry form, configurable WhatsApp chat, business email, or location details.",
        actions: [{ label: "Go to Contact Section", target: "#contact" }],
      };
    }

    return {
      text: "Welcome to Al-Monb'ah. I am a simulated guide using predefined responses to help you navigate our website. Choose a topic below—About Al-Monb'ah, Products, Services, Booking a Session, Learning from the Ustādh, or Contact.",
      actions: [
        { label: "Products", target: "#products" },
        { label: "Book Session", target: "#book-session" },
        { label: "Learn from Ustādh", target: "#learn" },
      ],
    };
  },
};

function initAssistant() {
  const toggleBtn = document.getElementById("assistant-toggle");
  const closeBtn = document.getElementById("assistant-close");
  const panel = document.getElementById("assistant-panel");
  const messagesEl = document.getElementById("assistant-messages");
  const form = document.getElementById("assistant-form");
  const input = document.getElementById("assistant-input");
  const quickBtns = document.querySelectorAll(".quick-prompt-btn");

  if (
    !toggleBtn ||
    !closeBtn ||
    !panel ||
    !messagesEl ||
    !(form instanceof HTMLFormElement) ||
    !(input instanceof HTMLInputElement)
  ) {
    return;
  }

  let hasGreeted = false;

  /**
   * @param {"user" | "bot"} sender
   * @param {string} text
   * @param {Array<{label: string, target: string}>} actions
   */
  function appendMessage(sender, text, actions = []) {
    const bubble = document.createElement("div");
    bubble.className = `chat-msg ${sender === "user" ? "chat-msg-user" : "chat-msg-bot"}`;

    const p = document.createElement("p");
    p.textContent = text;
    bubble.appendChild(p);

    if (actions.length > 0) {
      const actionWrap = document.createElement("div");
      actionWrap.className = "chat-msg-actions";

      actions.forEach((act) => {
        const navBtn = document.createElement("button");
        navBtn.type = "button";
        navBtn.className = "chat-nav-btn";
        navBtn.textContent = act.label;
        navBtn.addEventListener("click", () => {
          navigateToSection(act.target);
          setOpen(false);
        });
        actionWrap.appendChild(navBtn);
      });

      bubble.appendChild(actionWrap);
    }

    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function setOpen(open) {
    panel.hidden = !open;
    toggleBtn.setAttribute("aria-expanded", String(open));

    if (open && !hasGreeted) {
      hasGreeted = true;
      appendMessage(
        "bot",
        "As-salāmu ʿalaykum and welcome to Al-Monb'ah. I am a simulated guide here to help you explore our Prophetic Medicine products, services, consultation booking, or direct learning with the Ustādh.",
        [
          { label: "Explore Products", target: "#products" },
          { label: "Book Session", target: "#book-session" },
          { label: "Learn from Ustādh", target: "#learn" },
        ]
      );
    }

    if (open) {
      input.focus();
    }
  }

  async function handleUserQuery(text, displayLabel = null) {
    const trimmed = text.trim();
    if (!trimmed) return;

    appendMessage("user", displayLabel || trimmed);
    const reply = await AssistantService.getReply(trimmed);
    appendMessage("bot", reply.text, reply.actions);
  }

  toggleBtn.addEventListener("click", () => {
    const isOpen = !panel.hidden;
    setOpen(!isOpen);
  });

  closeBtn.addEventListener("click", () => {
    setOpen(false);
    toggleBtn.focus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  quickBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const topic = btn.getAttribute("data-prompt") || "";
      const label = btn.textContent || topic;
      handleUserQuery(topic, label);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = input.value;
    if (!val.trim()) return;
    input.value = "";
    handleUserQuery(val);
  });
}

/* ==========================================================================
   11. BACK TO TOP & INITIALIZATION
   ========================================================================== */

function initBackToTop() {
  const btn = document.getElementById("back-to-top");
  if (!btn) return;

  const updateVisibility = () => {
    btn.hidden = window.scrollY < 420;
  };

  window.addEventListener("scroll", updateVisibility, { passive: true });
  updateVisibility();

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function initFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initThemeSwitcher();
  initImageSlots();
  initNavigation();
  initVisitorFunnel();
  initProducts();
  initServices();
  initForms();
  initWhatsAppAndSocials();
  initAssistant();
  initBackToTop();
  initFooterYear();
});
