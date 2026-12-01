"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const backToTop = document.querySelector(".back-to-top");
const contactForm = document.querySelector("#contact-form");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      navLinks.classList.remove("is-open");
    }
  });
}

if (backToTop) {
  const updateBackToTop = () => {
    backToTop.classList.toggle("is-visible", window.scrollY > 500);
  };
  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

const revealElements = document.querySelectorAll(".reveal");
if (reducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
}

const typedTitle = document.querySelector("#typed-title");
if (typedTitle && !reducedMotion) {
  const phrases = ["Aspiring Full Stack Developer", "building for the web", "turning ideas into websites"];
  let phraseIndex = 0;
  let characterIndex = phrases[0].length;
  let deleting = true;

  const typeNext = () => {
    const phrase = phrases[phraseIndex];
    if (deleting) {
      characterIndex -= 1;
      typedTitle.textContent = phrase.slice(0, characterIndex);
      if (characterIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }
    } else {
      const nextPhrase = phrases[phraseIndex];
      characterIndex += 1;
      typedTitle.textContent = nextPhrase.slice(0, characterIndex);
      if (characterIndex >= nextPhrase.length) {
        deleting = true;
        window.setTimeout(typeNext, 1500);
        return;
      }
    }
    window.setTimeout(typeNext, deleting ? 55 : 85);
  };
  window.setTimeout(typeNext, 1800);
}

if (contactForm) {
  const fields = [
    { input: contactForm.elements.namedItem("name"), error: document.querySelector("#name-error"), message: "Please enter your name (at least 2 characters)." },
    { input: contactForm.elements.namedItem("email"), error: document.querySelector("#email-error"), message: "Please enter a valid email address." },
    { input: contactForm.elements.namedItem("message"), error: document.querySelector("#message-error"), message: "Please enter a message of at least 10 characters." }
  ];
  const status = document.querySelector("#form-status");

  const validateField = ({ input, error, message }) => {
    const valid = input.checkValidity();
    input.setAttribute("aria-invalid", String(!valid));
    error.textContent = valid ? "" : message;
    return valid;
  };

  fields.forEach((field) => {
    field.input.addEventListener("input", () => {
      if (field.input.hasAttribute("aria-invalid")) validateField(field);
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const isValid = fields.map(validateField).every(Boolean);
    if (!isValid) {
      status.textContent = "Please correct the highlighted fields and try again.";
      fields.find((field) => !field.input.checkValidity())?.input.focus();
      return;
    }

    const contactLink = document.querySelector(".contact-email");
    const recipient = contactLink ? contactLink.href.replace(/^mailto:/, "") : "";
    if (recipient === "you@example.com") {
      status.textContent = "Please replace you@example.com in index.html with your email address before using this form.";
      return;
    }
    if (!recipient) {
      status.textContent = "Add your email address to the contact section before using this form.";
      return;
    }

    const name = contactForm.elements.namedItem("name").value.trim();
    const email = contactForm.elements.namedItem("email").value.trim();
    const message = contactForm.elements.namedItem("message").value.trim();
    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    status.textContent = "Your email app is opening with your message.";
    contactForm.reset();
    fields.forEach(({ input }) => input.removeAttribute("aria-invalid"));
  });
}

