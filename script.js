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

  // Follow OS theme changes only while the user hasn't picked a manual preference
  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemThemeChange = (event) => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === "dark" || stored === "light") return;
      } catch {
        // Ignore storage restrictions
      }
      applyTheme(event.matches ? "dark" : "light");
    };
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onSystemThemeChange);
    }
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
  // once per unique URL to avoid duplicate requests before user supplies files.
  const probeCache = new Map();

  function revealReplaceableImage(img, src) {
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
  }

  const replaceableImgs = document.querySelectorAll("img[data-replaceable-src]");
  replaceableImgs.forEach((img) => {
    if (!(img instanceof HTMLImageElement)) return;
    const src = img.dataset.replaceableSrc;
    if (!src) return;

    if (!probeCache.has(src)) {
      probeCache.set(
        src,
        new Promise((resolve) => {
          const probe = new Image();
          probe.onload = () => resolve(true);
          probe.onerror = () => resolve(false);
          probe.src = src;
        })
      );
    }

    probeCache.get(src).then((exists) => {
      if (exists) {
        revealReplaceableImage(img, src);
      } else {
        // Keep clean intentional placeholder visible
        img.hidden = true;
      }
    });
  });

  // Fallback protection for standard images (including failures prior to DOMContentLoaded)
  const showFallback = (img) => {
    img.hidden = true;
    const fallback = img.parentElement?.querySelector(".media-fallback");
    if (fallback instanceof HTMLElement) {
      fallback.hidden = false;
    }
  };

  const mediaImgs = document.querySelectorAll("img.media-img");
  mediaImgs.forEach((img) => {
    if (!(img instanceof HTMLImageElement)) return;
    if (img.complete && img.naturalWidth === 0) {
      showFallback(img);
      return;
    }
    img.addEventListener("error", () => showFallback(img));
  });
}

/* ==========================================================================
   4. MOBILE NAVIGATION & ACTIVE SECTION TRACKING
   ========================================================================== */

function initNavigation() {
  const header = document.querySelector(".site-header");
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

    document.addEventListener("click", (event) => {
      if (drawer.hidden || !header) return;
      if (event.target instanceof Node && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener(
      "resize",
      () => {
        if (window.innerWidth >= 900 && !drawer.hidden) {
          setMenuOpen(false);
        }
      },
      { passive: true }
    );
  }

  // Highlight active desktop & mobile nav link on scroll
  const desktopLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));
  const mobileLinks = Array.from(document.querySelectorAll(".mobile-nav-drawer .mobile-nav-link"));
  const allNavLinks = [...desktopLinks, ...mobileLinks];

  const sectionIds = new Set(
    desktopLinks
      .map((link) => link.getAttribute("href"))
      .filter((href) => Boolean(href && href.startsWith("#")))
      .map((href) => href.slice(1))
  );
  const sections = Array.from(sectionIds)
    .map((id) => document.getElementById(id))
    .filter((el) => el instanceof HTMLElement);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          allNavLinks.forEach((link) => {
            const match = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("is-active", match);
            if (match) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-20% 0px -65% 0px" }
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

      cards.forEach((c) => {
        c.classList.remove("is-selected");
        c.setAttribute("aria-pressed", "false");
      });
      card.classList.add("is-selected");
      card.setAttribute("aria-pressed", "true");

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

      filterButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");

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

  // Track user edits so repeated "Enquire" clicks update auto-filled drafts
  // without overwriting a custom message the visitor typed themselves.
  const contactMsgEl = document.getElementById("contact-message");
  if (contactMsgEl instanceof HTMLTextAreaElement) {
    contactMsgEl.addEventListener("input", () => {
      delete contactMsgEl.dataset.autofilled;
    });
  }

  // Product / Service Enquiry button -> prefill contact form
  const enquiryButtons = document.querySelectorAll(".js-product-enquire");
  enquiryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const itemName = btn.getAttribute("data-product") || "General Enquiry";
      const contactForm = document.getElementById("contact-form");
      const contactConfirm = document.getElementById("contact-confirmation");
      const subjectInput = document.getElementById("contact-subject");
      const messageInput = document.getElementById("contact-message");

      if (contactForm instanceof HTMLFormElement) {
        contactForm.hidden = false;
        clearFormErrors(contactForm);
      }
      if (contactConfirm) {
        contactConfirm.hidden = true;
      }

      if (subjectInput instanceof HTMLInputElement) {
        subjectInput.value = `Enquiry: ${itemName}`;
        setFieldError(subjectInput, "contact-subject-error", "");
      }
      if (
        messageInput instanceof HTMLTextAreaElement &&
        (!messageInput.value.trim() || messageInput.dataset.autofilled === "true")
      ) {
        messageInput.value = `As-salāmu ʿalaykum, I would like more information regarding ${itemName}.`;
        messageInput.dataset.autofilled = "true";
        setFieldError(messageInput, "contact-message-error", "");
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
      const bookingForm = document.getElementById("booking-form");
      const bookingConfirm = document.getElementById("booking-confirmation");
      const selectEl = document.getElementById("booking-type");

      if (bookingForm instanceof HTMLFormElement) {
        bookingForm.hidden = false;
        clearFormErrors(bookingForm);
      }
      if (bookingConfirm) {
        bookingConfirm.hidden = true;
      }

      if (selectEl instanceof HTMLSelectElement && serviceValue) {
        const optionExists = Array.from(selectEl.options).some(
          (opt) => opt.value === serviceValue
        );
        if (optionExists) {
          selectEl.value = serviceValue;
          setFieldError(selectEl, "booking-type-error", "");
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
 * Returns today's local date formatted as YYYY-MM-DD for date input validation.
 * @returns {string}
 */
function getTodayIsoDate() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * @param {HTMLElement | null} inputEl
 * @param {string} errorId
 * @param {string} errorMsg
 */
function setFieldError(inputEl, errorId, errorMsg) {
  const errorEl = document.getElementById(errorId);
  const fieldWrapper = inputEl ? inputEl.closest(".form-field") : null;
  const hasError = Boolean(errorMsg);

  if (fieldWrapper) {
    fieldWrapper.classList.toggle("has-error", hasError);
  }
  if (inputEl) {
    if (hasError) {
      inputEl.setAttribute("aria-invalid", "true");
    } else {
      inputEl.removeAttribute("aria-invalid");
    }
  }
  if (errorEl) {
    errorEl.textContent = errorMsg;
  }
}

/**
 * Clears all validation error states inside a form.
 * @param {HTMLFormElement} form
 */
function clearFormErrors(form) {
  form.querySelectorAll(".form-field.has-error").forEach((wrapper) => {
    wrapper.classList.remove("has-error");
  });
  form.querySelectorAll("[aria-invalid='true']").forEach((el) => {
    el.removeAttribute("aria-invalid");
  });
  form.querySelectorAll(".field-error").forEach((errEl) => {
    errEl.textContent = "";
  });
}

/**
 * Focuses the first invalid field inside a form for keyboard/mobile accessibility.
 * @param {HTMLFormElement} form
 */
function focusFirstInvalid(form) {
  const firstInvalid = form.querySelector("[aria-invalid='true']");
  if (firstInvalid instanceof HTMLElement) {
    firstInvalid.focus();
  }
}

/**
 * Clears a field's inline error as soon as the user updates it.
 * @param {HTMLFormElement} form
 */
function bindLiveErrorClearing(form) {
  form.querySelectorAll("input, select, textarea").forEach((el) => {
    const clear = () => {
      if (el.getAttribute("aria-invalid") !== "true") return;
      const errorId = el.getAttribute("aria-describedby");
      if (errorId) {
        setFieldError(el instanceof HTMLElement ? el : null, errorId, "");
      }
    };
    el.addEventListener("input", clear);
    el.addEventListener("change", clear);
  });
}

function initForms() {
  // Set minimum date on booking date picker to today
  const dateInput = document.getElementById("booking-date");
  if (dateInput instanceof HTMLInputElement) {
    dateInput.min = getTodayIsoDate();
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
    bindLiveErrorClearing(bookingForm);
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

      const todayIso = getTodayIsoDate();
      if (!prefDateEl.value) {
        setFieldError(prefDateEl, "booking-date-error", "Please choose a preferred date.");
        valid = false;
      } else if (prefDateEl.value < todayIso) {
        setFieldError(prefDateEl, "booking-date-error", "Please choose today or a future date.");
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

      if (!valid) {
        focusFirstInvalid(bookingForm);
        return;
      }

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
        if (bookingConfirm) {
          bookingConfirm.hidden = false;
          bookingConfirm.focus({ preventScroll: true });
        }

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
      clearFormErrors(bookingForm);
      lastBookingWaText = "";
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
    bindLiveErrorClearing(learnForm);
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

      if (!valid) {
        focusFirstInvalid(learnForm);
        return;
      }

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
        if (learnConfirm) {
          learnConfirm.hidden = false;
          learnConfirm.focus({ preventScroll: true });
        }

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
      clearFormErrors(learnForm);
      lastLearnWaText = "";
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
    bindLiveErrorClearing(contactForm);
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

      if (!valid) {
        focusFirstInvalid(contactForm);
        return;
      }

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
        if (contactConfirm) {
          contactConfirm.hidden = false;
          contactConfirm.focus({ preventScroll: true });
        }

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
      clearFormErrors(contactForm);
      const msgEl = document.getElementById("contact-message");
      if (msgEl instanceof HTMLTextAreaElement) {
        delete msgEl.dataset.autofilled;
      }
      lastContactWaText = "";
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
    const hasWord = (words) =>
      words.some((w) => {
        const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?:[^\\p{L}\\p{N}]|$)`, "iu").test(query);
      });

    // Medical safety boundary check
    const medicalKeywords = [
      "diagnose",
      "diagnosis",
      "cure",
      "cures",
      "cured",
      "cancer",
      "diabetes",
      "symptom",
      "symptoms",
      "pain",
      "fever",
      "illness",
      "disease",
      "diseases",
      "prescription",
      "prescribe",
      "dosage",
      "treat",
      "treatment",
      "medicine for",
    ];
    if (hasWord(medicalKeywords)) {
      return {
        text: "Please note that this simulated website guide cannot diagnose medical conditions, prescribe treatments, or make disease-cure claims. For urgent or clinical health concerns, please consult a qualified medical professional. If you would like to request a Prophetic Medicine consultation or general enquiry with Al-Monb'ah, I can direct you below.",
        actions: [
          { label: "Book a Consultation", target: "#book-session" },
          { label: "Contact Al-Monb'ah", target: "#contact" },
        ],
      };
    }

    if (hasWord(["salam", "salaam", "salām", "assalamu", "hello", "hi", "hey", "marhaba"])) {
      return {
        text: "Wa ʿalaykum as-salām! Welcome to Al-Monb'ah. How can I guide you today—Products, Services, Booking a Consultation, Learning directly from the Ustādh, or Contact?",
        actions: [
          { label: "Browse Products", target: "#products" },
          { label: "Book Session", target: "#book-session" },
          { label: "Learn from Ustādh", target: "#learn" },
        ],
      };
    }

    if (query === "about" || query.includes("al-monb") || hasWord(["who", "brand", "mission"])) {
      return {
        text: "Al-Monb'ah is a Prophetic Medicine brand centred on natural offerings, structured consultations, and direct traditional learning with the Ustādh. You can read the brand mission and Ustādh profile in the About Us section.",
        actions: [
          { label: "Read About Us", target: "#about" },
          { label: "Meet the Ustādh", target: "#ustadh-heading" },
        ],
      };
    }

    if (query === "products" || hasWord(["product", "products", "honey", "oil", "oils", "herb", "herbs", "herbal", "price", "prices", "cost", "buy"])) {
      return {
        text: "Our Products Catalogue is organised into Oils & Extracts, Raw Honey, Herbal Blends, and Care & Essentials. Product names, descriptions, and prices are currently structured placeholders—you can filter categories and enquire directly on any item.",
        actions: [
          { label: "Browse Products", target: "#products" },
          { label: "Send Product Enquiry", target: "#contact" },
        ],
      };
    }

    if (query === "services" || hasWord(["service", "services", "workshop", "workshops", "consultation", "consultations"])) {
      return {
        text: "Al-Monb'ah lists four structured service slots—including consultations, natural lifestyle guidance, follow-up sessions, and community workshops. Selecting any service pre-fills your request in the booking or contact form.",
        actions: [{ label: "View Services", target: "#services" }],
      };
    }

    if (query === "booking" || hasWord(["book", "booking", "session", "sessions", "appointment", "appointments", "schedule"])) {
      return {
        text: "To request a consultation, head to the Book a Session section and enter your name, contact details, preferred consultation type, date, and time. Note that this initial frontend generates a preview confirmation and WhatsApp summary while backend scheduling integration is pending.",
        actions: [{ label: "Go to Booking Form", target: "#book-session" }],
      };
    }

    if (query === "learn" || hasWord(["learn", "learning", "study", "studying", "student", "students", "ustadh", "ustādh", "teach", "teacher", "mentor", "mentorship", "class", "classes"])) {
      return {
        text: "If you wish to learn Prophetic Medicine directly from the Ustādh, we have a dedicated section separate from consultation bookings. You can submit the Prospective Student Enquiry form or message the Ustādh directly via WhatsApp.",
        actions: [
          { label: "Learn from the Ustādh", target: "#learn" },
          { label: "View Ustādh Profile", target: "#ustadh-heading" },
        ],
      };
    }

    if (query === "contact" || hasWord(["contact", "whatsapp", "email", "address", "location", "phone", "hours"])) {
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
