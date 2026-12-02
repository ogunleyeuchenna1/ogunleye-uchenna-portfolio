document.documentElement.classList.add("js");

const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");

function closeMenu() {
  if (!menuToggle || !primaryNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  primaryNav.classList.remove("is-open");
}

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Open navigation" : "Close navigation",
    );
    primaryNav.classList.toggle("is-open", !isOpen);
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}

const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const phoneInput = contactForm.querySelector("#sender-phone");
  const messageInput = contactForm.querySelector("#sender-message");
  const whatsappText = contactForm.querySelector("#whatsapp-text");

  contactForm.addEventListener("submit", (event) => {
    phoneInput.value = phoneInput.value.trim();
    messageInput.value = messageInput.value.trim();
    phoneInput.setCustomValidity(
      phoneInput.value ? "" : "Please enter your phone number.",
    );
    messageInput.setCustomValidity(
      messageInput.value ? "" : "Please enter a message.",
    );
    whatsappText.value = "";

    if (!phoneInput.value || !messageInput.value) {
      event.preventDefault();
      contactForm.reportValidity();
      return;
    }

    whatsappText.value = `Hi Uchenna, my phone number is ${phoneInput.value}.\n\n${messageInput.value}`;
  });
  [phoneInput, messageInput].forEach((input) => {
    input.addEventListener("input", () => input.setCustomValidity(""));
  });
}

const themeToggle = document.querySelector(".theme-toggle");
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle?.setAttribute(
    "aria-label",
    `Switch to ${theme === "light" ? "dark" : "light"} theme`,
  );
  themeToggle?.setAttribute("aria-pressed", String(theme === "light"));
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "light" ? "#f6f6f7" : "#0b0b0c");
}
try {
  applyTheme(
    localStorage.getItem("portfolio-theme") === "light" ? "light" : "dark",
  );
} catch {
  applyTheme("dark");
}
themeToggle?.addEventListener("click", () => {
  const theme =
    document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyTheme(theme);
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {
    /* Theme works without storage. */
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());

const revealItems = document.querySelectorAll("[data-reveal]");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let revealObserver;

function setupScrollReveals() {
  revealObserver?.disconnect();
  const canAnimate =
    "IntersectionObserver" in window && !motionPreference.matches;
  document.documentElement.classList.toggle("motion-ready", canAnimate);

  if (!canAnimate) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0, rootMargin: "0px 0px -32px 0px" },
  );
  revealItems.forEach((item) => {
    if (!item.classList.contains("is-visible")) revealObserver.observe(item);
  });
}

setupScrollReveals();
motionPreference.addEventListener("change", setupScrollReveals);

// Keyboard navigation must never land on a visually hidden link or field.
document.addEventListener("focusin", (event) => {
  const section = event.target.closest("[data-reveal]");
  if (section) {
    section.classList.add("is-visible");
    revealObserver?.unobserve(section);
  }
});

// One scheduled update per frame keeps native scrolling responsive.
const scrollProgress = document.querySelector(".scroll-progress");
let scrollFrame = null;
function scheduleScrollProgress() {
  if (scrollFrame !== null || !scrollProgress) return;
  scrollFrame = requestAnimationFrame(() => {
    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress =
      scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    scrollProgress.style.setProperty(
      "--scroll-progress",
      Math.max(0, Math.min(1, progress)),
    );
    scrollFrame = null;
  });
}
window.addEventListener("scroll", scheduleScrollProgress, { passive: true });
window.addEventListener("resize", scheduleScrollProgress);
window.addEventListener("pageshow", scheduleScrollProgress);
if ("ResizeObserver" in window) {
  new ResizeObserver(scheduleScrollProgress).observe(document.body);
}
scheduleScrollProgress();

if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        document.querySelectorAll(".nav-link").forEach((link) => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", active);
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-10% 0px -55% 0px", threshold: 0 },
  );
  document
    .querySelectorAll("main > section[id]")
    .forEach((section) => navObserver.observe(section));
}
