/* ==========================================================================
   Casa Royale Hostel - Main Interactive JavaScript (Phase 3 Final)
   Team Nexus | CSC-114 ICT Website Project, Bahria University Islamabad
   Features:
   1. Responsive Mobile Menu Toggle & Comfort Theme Switcher
   2. Scroll-Reveal IntersectionObserver Animations
   3. Interactive 3D Room Tour Mode Switcher, Hotspot Pins & Pan/Zoom Modal
   4. Dynamic Hostel Fee & Semester Estimator (Rooms Page)
   5. Filterable Photo Gallery & Keyboard-Accessible Lightbox (Facilities Page)
   6. Live FAQ Search & Accordion (Rules Page) & Campus Commute Estimator (Contact)
   7. Client-Side Enquiry Form Validation & Reference Ticket Generator (Enquire)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     1. Mobile Navigation Toggle & Comfort Theme Persistence
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");
  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  const themeToggle = document.getElementById("theme-toggle");
  if (localStorage.getItem("crh-theme") === "dark") {
    document.body.classList.add("comfort-dark");
  }
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const dark = document.body.classList.toggle("comfort-dark");
      localStorage.setItem("crh-theme", dark ? "dark" : "light");
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll-Reveal Animations
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length > 0) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("reveal-pending");
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    revealEls.forEach((el) => {
      el.classList.add("reveal-pending");
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     3. Interactive 3D Room Explorer, Hotspots & Walkthrough Modal (Home)
     ------------------------------------------------------------------------ */
  const tourContainer = document.getElementById("tour-cards-container");
  const modeButtons = document.querySelectorAll("[data-tour-mode]");
  if (tourContainer && modeButtons.length > 0) {
    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        modeButtons.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");

        const mode = btn.getAttribute("data-tour-mode");
        tourContainer.classList.remove("mode-360", "mode-details");
        if (mode === "360") tourContainer.classList.add("mode-360");
        if (mode === "details") tourContainer.classList.add("mode-details");
      });
    });
  }

  const readout = document.getElementById("hotspot-readout");
  document.querySelectorAll(".hotspot").forEach((pin) => {
    pin.addEventListener("click", () => {
      const title = pin.getAttribute("data-spot-title");
      const desc = pin.getAttribute("data-spot-desc");
      if (readout) {
        readout.innerHTML = `<strong>${title}:</strong> ${desc}`;
      }
    });
  });

  const tourModal = document.getElementById("tour-modal");
  const modalImg = document.getElementById("modal-room-img");
  const modalTitle = document.getElementById("modal-room-title");
  const modalDesc = document.getElementById("modal-room-desc");
  const roomCatalog = {
    standard: {
      title: "Standard Private Room — 3D Walkthrough",
      img: "room-standard.jpg",
      pano: "room-standard-360.jpg",
      desc: "Private single room (12 ft x 10 ft) with orthopedic single bed, timber study desk, rolling chair, window blind, and attached tiled washroom. Sample rate: PKR 15,000/month."
    },
    studio: {
      title: "Modern Single Studio — 3D Walkthrough",
      img: "room-studio.jpg",
      pano: "room-studio-360.jpg",
      desc: "Bright single studio (14 ft x 11 ft) with floor-to-ceiling daylight window, ergonomic mesh chair, overhead book shelving, and attached washroom. Sample rate: PKR 18,000/month."
    }
  };

  /* 360-degree viewer: drag to look around.
     - If room-xxx-360.jpg exists (a 2:1 panorama), it spins like a real 360 view.
     - Otherwise it falls back to the normal photo with drag-to-pan and zoom. */
  const stage = document.getElementById("tour-stage");
  const panoView = document.getElementById("pano-view");
  const stageHint = document.getElementById("stage-hint");
  let currentKey = null;
  let panX = 0, panY = 0, zoomed = false;
  let panoOn = false, panoLoop = false, panoX = 0, panoY = 0, panoZoom = 2, panoRatio = 2;
  let autoSpin = false;
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function photoScale() { return zoomed ? 1.8 : 1.12; }
  function clampPhoto() {
    if (!stage) return;
    const sc = photoScale();
    const maxX = stage.clientWidth * (sc - 1) / (2 * sc);
    const maxY = stage.clientHeight * (sc - 1) / (2 * sc);
    panX = Math.max(-maxX, Math.min(maxX, panX));
    panY = Math.max(-maxY, Math.min(maxY, panY));
  }
  function applyStageTransform() {
    if (!modalImg) return;
    clampPhoto();
    modalImg.style.transform = `scale(${photoScale()}) translate(${panX}px, ${panY}px)`;
  }

  function panoSize() {
    const h = stage.clientHeight * panoZoom;
    return { w: h * panoRatio, h: h };
  }
  function renderPano() {
    if (!panoOn || !panoView) return;
    const size = panoSize();
    const maxY = Math.max(0, size.h - stage.clientHeight);
    panoY = Math.max(0, Math.min(maxY, panoY));
    if (!panoLoop) {
      const maxX = Math.max(0, size.w - stage.clientWidth);
      panoX = Math.max(0, Math.min(maxX, panoX));
    }
    panoView.style.backgroundSize = `${size.w}px ${size.h}px`;
    panoView.style.backgroundPosition = `${-panoX}px ${-panoY}px`;
  }
  function centerPano() {
    const size = panoSize();
    panoY = Math.max(0, (size.h - stage.clientHeight) / 2);
    if (!panoLoop) panoX = Math.max(0, (size.w - stage.clientWidth) / 2);
  }
  function setHint(text) { if (stageHint) stageHint.textContent = text; }

  function spinLoop() {
    if (!autoSpin || !panoOn || !panoLoop || tourModal.hidden) { autoSpin = false; return; }
    panoX += 0.35;
    renderPano();
    requestAnimationFrame(spinLoop);
  }

  function openTour(key) {
    const data = roomCatalog[key];
    if (!data || !tourModal || !stage) return;
    currentKey = key;
    autoSpin = false;
    panoOn = false;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalImg.src = data.img;
    modalImg.hidden = false;
    if (panoView) panoView.hidden = true;
    panX = 0; panY = 0; zoomed = false;
    setHint("Drag to look around");
    tourModal.hidden = false;
    applyStageTransform();

    if (data.pano && panoView) {
      const probe = new Image();
      probe.onload = () => {
        if (tourModal.hidden || currentKey !== key) return;
        panoRatio = probe.naturalWidth / probe.naturalHeight;
        panoLoop = Math.abs(panoRatio - 2) < 0.15;   // true 360 panoramas are 2:1
        panoZoom = 2;
        panoOn = true;
        panoView.style.backgroundImage = `url("${data.pano}")`;
        modalImg.hidden = true;
        panoView.hidden = false;
        panoX = 0;
        centerPano();
        renderPano();
        setHint(panoLoop ? "360\u00b0 view \u2013 drag to look around" : "Wide view \u2013 drag to look around");
        if (panoLoop && !reduceMotion) { autoSpin = true; requestAnimationFrame(spinLoop); }
      };
      probe.src = data.pano;
    }
  }

  document.querySelectorAll(".open-3d-btn").forEach((btn) => {
    btn.addEventListener("click", () => openTour(btn.getAttribute("data-room")));
  });

  /* Clicking the "360 INTERACTIVE" tag (or the photo, in 360 mode) opens the viewer */
  document.querySelectorAll(".tour-card").forEach((card) => {
    const key = card.getAttribute("data-room-id");
    const pill = card.querySelector(".tour-pill-right");
    if (pill) {
      pill.setAttribute("role", "button");
      pill.setAttribute("tabindex", "0");
      pill.setAttribute("title", "Open 360\u00b0 view");
      pill.addEventListener("click", () => openTour(key));
      pill.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openTour(key); }
      });
    }
    const media = card.querySelector(".tour-media");
    if (media && tourContainer) {
      media.addEventListener("click", (e) => {
        if (tourContainer.classList.contains("mode-360") && !e.target.closest(".hotspot, .open-3d-btn")) openTour(key);
      });
    }
  });

  const modeHint = document.getElementById("mode-hint");
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!modeHint) return;
      const mode = btn.getAttribute("data-tour-mode");
      modeHint.hidden = mode !== "360";
    });
  });

  const closeTourBtn = document.getElementById("close-tour-modal");
  if (closeTourBtn && tourModal) {
    closeTourBtn.addEventListener("click", () => { tourModal.hidden = true; autoSpin = false; });
    tourModal.addEventListener("click", (e) => {
      if (e.target === tourModal) { tourModal.hidden = true; autoSpin = false; }
    });
  }

  /* Drag to look around (mouse, touch and pen) */
  if (stage) {
    let dragging = false, sx = 0, sy = 0, bx = 0, by = 0;
    stage.addEventListener("pointerdown", (e) => {
      dragging = true; autoSpin = false;
      sx = e.clientX; sy = e.clientY;
      bx = panoOn ? panoX : panX; by = panoOn ? panoY : panY;
      stage.classList.add("is-dragging");
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (panoOn) {
        panoX = bx - dx; panoY = by - dy;
        renderPano();
      } else {
        const sc = photoScale();
        panX = bx + dx / sc; panY = by + dy / sc;
        applyStageTransform();
      }
    });
    const stopDrag = () => { dragging = false; stage.classList.remove("is-dragging"); };
    stage.addEventListener("pointerup", stopDrag);
    stage.addEventListener("pointercancel", stopDrag);
  }

  const panLeft = document.getElementById("pan-left");
  const panRight = document.getElementById("pan-right");
  const zoomToggle = document.getElementById("zoom-toggle");
  const resetView = document.getElementById("reset-view");
  if (panLeft) panLeft.addEventListener("click", () => {
    autoSpin = false;
    if (panoOn) { panoX -= 140; renderPano(); } else { panX += 28; applyStageTransform(); }
  });
  if (panRight) panRight.addEventListener("click", () => {
    autoSpin = false;
    if (panoOn) { panoX += 140; renderPano(); } else { panX -= 28; applyStageTransform(); }
  });
  if (zoomToggle) zoomToggle.addEventListener("click", () => {
    autoSpin = false;
    if (panoOn) { panoZoom = panoZoom === 2 ? 3 : 2; centerPano(); renderPano(); }
    else { zoomed = !zoomed; applyStageTransform(); }
  });
  if (resetView) resetView.addEventListener("click", () => {
    autoSpin = false;
    if (panoOn) { panoZoom = 2; panoX = 0; centerPano(); renderPano(); }
    else { panX = 0; panY = 0; zoomed = false; applyStageTransform(); }
  });

  /* ------------------------------------------------------------------------
     4. About Page Floor Plan Zone Switcher
     ------------------------------------------------------------------------ */
  const zoneInfo = document.getElementById("zone-info");
  const zoneDescriptions = {
    all: "<strong>Full Hostel Layout:</strong> Three residential room wings (Single, Double-Sharing, Triple-Sharing), each connected directly to its own private washroom, alongside three communal utility zones: Kitchen, Dining Area, and Laundry.",
    single: "<strong>Single Room Wing:</strong> Private single occupancy room with direct door access to an attached washroom, ideal for focused study.",
    double: "<strong>Double-Sharing Room Wing:</strong> Balanced twin-occupancy layout with separate desks and direct attached washroom access.",
    triple: "<strong>Triple-Sharing Room Wing:</strong> Spacious three-resident room connected to an attached washroom and close to the laundry zone.",
    shared: "<strong>Communal Spaces:</strong> Dedicated Kitchen, Hygienic Dining Area, and Automated Laundry room separated from quiet sleeping quarters."
  };
  const floorplanImg = document.getElementById("floorplan-img");
  const zoneImages = {
    all: "room-plan.jpg",
    single: "layout-single.jpg",
    double: "layout-double.jpg",
    triple: "layout-triple.jpg",
    shared: "layout-shared.jpg"
  };
  if (floorplanImg) {
    // If a zone image is missing, fall back to the full layout picture
    floorplanImg.addEventListener("error", () => {
      if (!floorplanImg.src.endsWith("room-plan.jpg")) floorplanImg.src = "room-plan.jpg";
    });
  }
  document.querySelectorAll("[data-zone]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-zone]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const key = btn.getAttribute("data-zone");
      if (floorplanImg && zoneImages[key]) {
        floorplanImg.src = zoneImages[key];
      }
      if (zoneInfo && zoneDescriptions[key]) {
        zoneInfo.innerHTML = zoneDescriptions[key];
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Rooms Page Interactive Fee & Semester Estimator
     ------------------------------------------------------------------------ */
  const calcForm = document.getElementById("fee-calc-form");
  function updateFeeEstimate() {
    if (!calcForm) return;
    const baseRent = Number(document.getElementById("calc-room").value);
    const months = Number(document.getElementById("calc-months").value);
    let addons = 0;
    if (document.getElementById("addon-mess").checked) addons += 8000;
    if (document.getElementById("addon-laundry").checked) addons += 2000;
    if (document.getElementById("addon-net").checked) addons += 1500;

    const discountRate = months === 4 ? 0.05 : (months === 8 ? 0.10 : 0);
    const grossRent = baseRent * months;
    const discountAmount = Math.round(grossRent * discountRate);
    const securityDeposit = 10000;
    const totalPayable = (grossRent - discountAmount) + (addons * months) + securityDeposit;

    const fmt = (n) => `PKR ${n.toLocaleString("en-PK")}`;
    document.getElementById("out-base").textContent = fmt(baseRent);
    document.getElementById("out-addons").textContent = `${fmt(addons)} / mo`;
    document.getElementById("out-discount").textContent = `-${fmt(discountAmount)}`;
    document.getElementById("out-security").textContent = fmt(securityDeposit);
    document.getElementById("out-total").textContent = fmt(totalPayable);
  }
  if (calcForm) {
    calcForm.addEventListener("change", updateFeeEstimate);
    updateFeeEstimate();
  }

  /* ------------------------------------------------------------------------
     6. Facilities Page Filterable Gallery & Lightbox Modal
     ------------------------------------------------------------------------ */
  const galleryItems = document.querySelectorAll(".gallery-item");
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const filter = btn.getAttribute("data-filter");
      galleryItems.forEach((item) => {
        const cat = item.getAttribute("data-category");
        item.classList.toggle("is-hidden", filter !== "all" && cat !== filter);
      });
    });
  });

  const lightboxModal = document.getElementById("lightbox-modal");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCap = document.getElementById("lightbox-caption");
  const closeLightbox = document.getElementById("close-lightbox");

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      if (!lightboxModal) return;
      const img = item.querySelector("img");
      const cap = item.querySelector("figcaption");
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCap.textContent = cap ? cap.textContent : "Gallery Preview";
      lightboxModal.hidden = false;
    });
  });

  if (closeLightbox && lightboxModal) {
    closeLightbox.addEventListener("click", () => { lightboxModal.hidden = true; });
    lightboxModal.addEventListener("click", (e) => {
      if (e.target === lightboxModal) lightboxModal.hidden = true;
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (tourModal && !tourModal.hidden) tourModal.hidden = true;
      if (lightboxModal && !lightboxModal.hidden) lightboxModal.hidden = true;
    }
  });

  /* ------------------------------------------------------------------------
     7. Rules Page FAQ Accordion & Live Search Filter
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!expanded));
      const panel = trigger.closest(".faq-item").querySelector(".faq-panel");
      if (panel) panel.hidden = expanded;
    });
  });

  const faqSearch = document.getElementById("faq-search");
  if (faqSearch) {
    faqSearch.addEventListener("input", () => {
      const q = faqSearch.value.trim().toLowerCase();
      document.querySelectorAll(".faq-item").forEach((item) => {
        const match = item.textContent.toLowerCase().includes(q);
        item.classList.toggle("is-hidden", !match);
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Contact Page Campus Commute Estimator
     ------------------------------------------------------------------------ */
  const campusSelect = document.getElementById("campus-select");
  const commuteResult = document.getElementById("commute-result");
  const campusMap = {
    bahria: "<strong>Bahria University (E-8):</strong> ~2.4 km &bull; Approx. 6&ndash;8 minutes drive via Margalla Road / Nazim-ud-Din Road.",
    air: "<strong>Air University (E-9):</strong> ~2.8 km &bull; Approx. 7&ndash;10 minutes drive via E-9 Gate.",
    fast: "<strong>FAST-NUCES (H-11/4):</strong> ~11.5 km &bull; Approx. 18&ndash;22 minutes via Srinagar Highway.",
    comsats: "<strong>COMSATS University (Park Road):</strong> ~16.0 km &bull; Approx. 25&ndash;30 minutes via Islamabad Expressway."
  };
  if (campusSelect && commuteResult) {
    campusSelect.addEventListener("change", () => {
      commuteResult.innerHTML = campusMap[campusSelect.value] || "";
    });
  }

  /* ------------------------------------------------------------------------
     9. Enquiry Form Client-Side Validation & Reference Ticket Generator
     ------------------------------------------------------------------------ */
  const enquiryForm = document.getElementById("enquiry-form");
  if (enquiryForm) {
    enquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameInput = document.getElementById("name");
      const emailInput = document.getElementById("email");
      const phoneInput = document.getElementById("phone");
      const roomInput = document.getElementById("room");
      const msgInput = document.getElementById("msg");

      const setError = (input, errId, message) => {
        const errEl = document.getElementById(errId);
        if (errEl) errEl.textContent = message;
        input.classList.toggle("is-invalid", Boolean(message));
      };

      let isValid = true;
      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const phoneVal = phoneInput.value.trim();
      const msgVal = msgInput.value.trim();

      if (nameVal.length < 3 || nameVal.length > 60) {
        setError(nameInput, "err-name", "Please enter your full name (3 to 60 characters).");
        isValid = false;
      } else {
        setError(nameInput, "err-name", "");
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(emailVal)) {
        setError(emailInput, "err-email", "Please enter a valid email address (e.g. name@domain.com).");
        isValid = false;
      } else {
        setError(emailInput, "err-email", "");
      }

      const phoneRegex = /^(\+92|0)3\d{2}[-\s]?\d{7}$/;
      if (!phoneRegex.test(phoneVal)) {
        setError(phoneInput, "err-phone", "Enter a valid Pakistani mobile number (e.g. 0300-1234567).");
        isValid = false;
      } else {
        setError(phoneInput, "err-phone", "");
      }

      if (msgVal.length < 15 || msgVal.length > 500) {
        setError(msgInput, "err-msg", "Please enter a message between 15 and 500 characters.");
        isValid = false;
      } else {
        setError(msgInput, "err-msg", "");
      }

      if (!isValid) return;

      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const ticketCode = `CRH-2026-${randomCode}`;

      document.getElementById("ticket-placeholder").hidden = true;
      const receipt = document.getElementById("ticket-receipt");
      receipt.hidden = false;
      document.getElementById("ticket-id").textContent = ticketCode;
      document.getElementById("t-name").textContent = nameVal;
      document.getElementById("t-room").textContent = roomInput.value;
      document.getElementById("t-contact").textContent = `${phoneVal} | ${emailVal}`;

      enquiryForm.reset();
    });

    const copyBtn = document.getElementById("copy-ticket-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const code = document.getElementById("ticket-id").textContent;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(code);
        }
        copyBtn.textContent = "Copied!";
        setTimeout(() => { copyBtn.textContent = "Copy Reference ID"; }, 1800);
      });
    }
  }
});
