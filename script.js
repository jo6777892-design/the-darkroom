"use strict";

const elements = {
  body: document.body,
  name: document.getElementById("photographer-name"),
  role: document.getElementById("photographer-role"),
  openingArt: document.getElementById("opening-art"),
  contactFrames: document.getElementById("contact-frames"),
  gallery: document.getElementById("gallery"),
  galleryHeading: document.getElementById("gallery-heading"),
  galleryCategory: document.getElementById("gallery-category"),
  galleryDescription: document.getElementById("gallery-description"),
  negativeStripLabel: document.getElementById("negative-strip-label"),
  printsLabel: document.getElementById("prints-label"),
  printsTrack: document.getElementById("prints-track"),
  lightsToggle: document.getElementById("lights-toggle"),
  languageToggle: document.getElementById("language-toggle"),
  bookingAction: document.getElementById("booking-action"),
  bookingNote: document.getElementById("booking-note"),
  lightbox: document.getElementById("lightbox"),
  lightboxArt: document.getElementById("lightbox-art"),
  lightboxTitle: document.getElementById("lightbox-title"),
  lightboxClose: document.getElementById("lightbox-close"),
  flipCard: document.getElementById("flip-card"),
  flipToggle: document.getElementById("flip-toggle"),
  storyPlace: document.getElementById("story-place"),
  storyDate: document.getElementById("story-date"),
  storyCamera: document.getElementById("story-camera"),
  loadError: document.getElementById("load-error")
};

let portfolio;
let language = "ar";
let activePhoto;
let activeCategoryId;
let lightsOn = false;
let printObserver;

function text(value) {
  if (typeof value === "string") return value;
  return value && value[language] ? value[language] : "";
}

function formatCount(value) {
  return new Intl.NumberFormat(language, { minimumIntegerDigits: 2, useGrouping: false }).format(value);
}

function make(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function setCopy() {
  const copy = portfolio.ui[language];
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.querySelector('meta[name="description"]').content = copy.description;
  elements.negativeStripLabel.textContent = copy.negativeStrip.replace("{count}", formatCount(portfolio.categories.length));

  document.querySelectorAll("[data-ui]").forEach((element) => {
    const key = element.dataset.ui;
    if (copy[key] !== undefined) element.textContent = copy[key];
  });
  document.querySelectorAll("[data-ui-aria]").forEach((element) => {
    const key = element.dataset.uiAria;
    if (copy[key] !== undefined) element.setAttribute("aria-label", copy[key]);
  });

  elements.name.textContent = text(portfolio.photographer.name);
  elements.role.textContent = text(portfolio.photographer.role);
  if (!elements.openingArt.firstElementChild) {
    const image = make("img");
    image.fetchPriority = "high";
    image.decoding = "async";
    elements.openingArt.append(image);
  }
  elements.openingArt.firstElementChild.src = portfolio.openingImage.image;
  elements.openingArt.firstElementChild.alt = text(portfolio.openingImage.alt);
  elements.lightsToggle.textContent = lightsOn ? copy.lightsOff : copy.lightsOn;
  elements.lightsToggle.setAttribute("aria-pressed", String(lightsOn));
  elements.languageToggle.setAttribute("aria-label", copy.language);
  elements.bookingNote.textContent = copy.bookingMissing;
  const number = String(portfolio.photographer.whatsappNumber || "").replace(/\D/g, "");
  const hasValidNumber = /^\d{8,15}$/.test(number);
  elements.bookingAction.setAttribute("aria-disabled", String(!hasValidNumber));
  elements.bookingAction.tabIndex = hasValidNumber ? 0 : -1;

  if (hasValidNumber) {
    elements.bookingAction.href = `https://wa.me/${number}?text=${encodeURIComponent(text(portfolio.bookingMessage))}`;
    elements.bookingNote.hidden = true;
  } else {
    elements.bookingAction.removeAttribute("href");
    elements.bookingNote.hidden = false;
  }

  if (activePhoto) updateLightboxCopy();
}

function renderContactSheet() {
  elements.contactFrames.replaceChildren();

  portfolio.categories.forEach((category, index) => {
    const button = make("button", "contact-frame");
    button.type = "button";
    button.setAttribute("aria-controls", "gallery");
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", `${text(category.title)} — ${text(portfolio.ui[language].contactSheetHint)}`);

    const art = make("span", "frame-art");
    const image = make("img");
    image.src = category.image;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    art.append(image);

    const number = make("span", "frame-number", formatCount(index + 1));
    number.setAttribute("aria-hidden", "true");
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    circle.classList.add("grease-circle");
    circle.setAttribute("viewBox", "0 0 100 100");
    circle.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M50 4 C76 1 96 21 96 48 C97 73 77 96 50 96 C23 96 4 78 4 51 C3 25 22 5 50 4Z");
    circle.append(path);

    const caption = make("span", "frame-copy");
    caption.append(
      make("strong", "", text(category.title)),
      make("span", "", text(portfolio.ui[language].developed))
    );
    button.append(art, number, circle, caption);
    button.addEventListener("click", () => openGallery(category, button));
    elements.contactFrames.append(button);
  });
}

function observePrintImages() {
  if (printObserver) printObserver.disconnect();
  const printButtons = elements.printsTrack.querySelectorAll(".print-open");
  if (!("IntersectionObserver" in window)) {
    printButtons.forEach((button) => button.classList.add("is-visible"));
    return;
  }

  printObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { root: elements.printsTrack, threshold: 0.08 });

  printButtons.forEach((button) => printObserver.observe(button));
}

function openGallery(category, selectedButton, options = {}) {
  activeCategoryId = category.id;
  elements.contactFrames.querySelectorAll(".contact-frame").forEach((button) => {
    button.setAttribute("aria-pressed", String(button === selectedButton));
  });

  elements.gallery.hidden = false;
  elements.gallery.classList.remove("is-opening");
  requestAnimationFrame(() => elements.gallery.classList.add("is-opening"));
  elements.galleryCategory.textContent = text(category.title);
  elements.galleryDescription.textContent = text(category.description);
  elements.printsLabel.textContent = portfolio.ui[language].printsLabel.replace("{count}", formatCount(category.photos.length));
  elements.printsTrack.replaceChildren();

  category.photos.forEach((photo) => {
    const article = make("article", "hanging-print");
    const button = make("button", "print-open");
    button.type = "button";
    button.setAttribute("aria-label", `${text(photo.title)} — ${text(portfolio.ui[language].printStory)}`);

    const image = make("img");
    image.src = photo.image;
    image.alt = text(photo.alt);
    image.loading = "lazy";
    image.decoding = "async";
    const caption = make("span", "print-caption");
    caption.append(
      make("strong", "", text(photo.title)),
      make("span", "", text(portfolio.ui[language].placeholder))
    );
    button.append(image, caption);
    button.addEventListener("click", () => openLightbox(photo));
    article.append(button);
    elements.printsTrack.append(article);
  });

  observePrintImages();
  if (!options.preserveFocus) {
    elements.gallery.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    elements.galleryHeading.focus({ preventScroll: true });
  }
}

function updateLightboxCopy() {
  const copy = portfolio.ui[language];
  const flipped = elements.flipCard.classList.contains("is-flipped");
  elements.lightboxTitle.textContent = text(activePhoto.title);
  elements.storyPlace.textContent = text(activePhoto.place);
  elements.storyDate.textContent = text(activePhoto.date);
  elements.storyCamera.textContent = text(activePhoto.camera);
  elements.flipToggle.textContent = flipped ? copy.flipToPhoto : copy.flipToStory;
  elements.flipToggle.setAttribute("aria-pressed", String(flipped));
  elements.flipCard.querySelector(".flip-front").setAttribute("aria-hidden", String(flipped));
  elements.flipCard.querySelector(".flip-back").setAttribute("aria-hidden", String(!flipped));
}

function openLightbox(photo) {
  activePhoto = photo;
  const image = make("img");
  image.src = photo.image;
  image.alt = text(photo.alt);
  image.decoding = "async";
  elements.lightboxArt.replaceChildren(image);
  elements.flipCard.classList.remove("is-flipped");
  updateLightboxCopy();
  elements.lightbox.showModal();
}

function setLights() {
  lightsOn = !lightsOn;
  elements.body.classList.toggle("lights-on", lightsOn);
  elements.lightsToggle.textContent = lightsOn ? portfolio.ui[language].lightsOff : portfolio.ui[language].lightsOn;
  elements.lightsToggle.setAttribute("aria-pressed", String(lightsOn));
}

function init() {
  elements.languageToggle.addEventListener("click", () => {
    language = language === "ar" ? "en" : "ar";
    setCopy();
    renderContactSheet();
    if (!elements.gallery.hidden) {
      const selected = portfolio.categories.find((category) => category.id === activeCategoryId);
      if (selected) {
        const button = elements.contactFrames.children[portfolio.categories.indexOf(selected)];
        openGallery(selected, button || elements.contactFrames.firstElementChild, { preserveFocus: true });
      }
    }
  });

  elements.lightsToggle.addEventListener("click", setLights);
  elements.lightboxClose.addEventListener("click", () => elements.lightbox.close());
  elements.flipToggle.addEventListener("click", () => {
    elements.flipCard.classList.toggle("is-flipped");
    updateLightboxCopy();
  });
  elements.lightbox.addEventListener("click", (event) => {
    if (event.target === elements.lightbox) elements.lightbox.close();
  });
  elements.lightbox.addEventListener("close", () => {
    activePhoto = undefined;
    elements.flipCard.classList.remove("is-flipped");
    elements.flipToggle.setAttribute("aria-pressed", "false");
  });

  setCopy();
  renderContactSheet();
}

fetch("data.json")
  .then((response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  })
  .then((data) => {
    if (!data.photographer || !Array.isArray(data.categories) || !data.ui?.ar || !data.ui?.en) {
      throw new Error("Portfolio data is missing required fields.");
    }
    portfolio = data;
    init();
  })
  .catch((error) => {
    console.error("The Darkroom could not load its portfolio data.", error);
    elements.loadError.textContent = document.documentElement.lang === "ar"
      ? "تعذّر تحميل data.json. شغّل الموقع عبر خادم محلي أو GitHub Pages."
      : "Could not load data.json. Serve the site locally or through GitHub Pages.";
    elements.loadError.hidden = false;
  });
