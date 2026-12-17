(function () {
  "use strict";

  let siteData = null;
  let activeFilter = "all";

  const $ = (id) => document.getElementById(id);

  function setText(id, text) {
    const el = $(id);
    if (el && typeof text === "string") {
      el.textContent = text;
    }
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function trackEvent(eventName, params) {
    try {
      if (typeof window.fbq === "function") {
        window.fbq("track", eventName, params || {});
      }
      if (typeof window.gtag === "function") {
        window.gtag("event", eventName.toLowerCase(), params || {});
      }
    } catch (_) {
      // Ignore analytics errors if blocked by privacy extensions
    }
  }

  function initAnalytics(analytics) {
    if (!analytics) return;

    const pixelId = (analytics.metaPixelId || "").trim();
    if (/^\d{8,20}$/.test(pixelId)) {
      !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = "2.0";
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", pixelId);
      window.fbq("track", "PageView");
    }

    const gtagId = (analytics.googleTagId || "").trim();
    if (/^(G|AW|GT)-[A-Z0-9]+$/i.test(gtagId)) {
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gtagId);
      document.head.appendChild(script);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", gtagId);
    }
  }

  function renderHero(data) {
    const { school, hero, announcementBanner } = data;

    if (announcementBanner && announcementBanner.enabled) {
      setText("announcement-text", announcementBanner.text);
      setText("announcement-cta", (announcementBanner.ctaLabel || "Schedule a Visit") + " →");
    } else if ($("announcement-bar")) {
      $("announcement-bar").hidden = true;
    }

    if (school) {
      if ($("nav-logo") && school.logo) $("nav-logo").src = school.logo;
      if ($("footer-logo") && school.logo) $("footer-logo").src = school.logo;
      if ($("hero-mascot") && school.mascot) $("hero-mascot").src = school.mascot;
      if ($("contact-mascot") && school.mascot) $("contact-mascot").src = school.mascot;
      setText("nav-tagline", school.tagline);
      setText("hero-school-name", school.name);
      setText("footer-tagline", school.tagline + " • Old Panvel");
      setText("footer-copy", `© ${school.copyrightYear || "2026"} ${school.name}, Old Panvel. All rights reserved.`);
    }

    if (hero) {
      setText("hero-badge", hero.badge);
      setText("hero-headline", hero.headline);
      setText("hero-subheadline", hero.subheadline);
      setText("hero-primary-cta", hero.primaryCta);
      setText("hero-secondary-cta", hero.secondaryCta);
      setText("hero-mascot-caption", hero.mascotCaption);
      if ($("hero-image") && hero.heroImage) {
        $("hero-image").src = hero.heroImage;
        $("hero-image").alt = hero.heroImageAlt || "Kids Club classroom";
      }

      const list = $("hero-highlights");
      if (list && Array.isArray(hero.highlights)) {
        list.innerHTML = "";
        hero.highlights.forEach((item) => {
          const li = createEl("li");
          const dot = createEl("span", "", "✦");
          li.append(dot, createEl("span", "", item.text));
          list.appendChild(li);
        });
      }
    }
  }

  function renderPrograms(programs) {
    if (!programs) return;
    setText("programs-eyebrow", programs.eyebrow);
    setText("programs-title", programs.title);
    setText("programs-subtitle", programs.subtitle);

    const grid = $("programs-grid");
    if (!grid || !Array.isArray(programs.items)) return;
    grid.innerHTML = "";

    programs.items.forEach((prog) => {
      const card = createEl("article", "program-card");
      card.dataset.accent = prog.accent || "coral";

      const top = createEl("div", "program-top");
      top.append(
        createEl("span", "program-age", prog.age || ""),
        createEl("span", "program-badge", prog.badge || "")
      );

      const title = createEl("h3", "", prog.name);
      const desc = createEl("p", "", prog.description);
      const ul = createEl("ul");
      (prog.points || []).forEach((pt) => ul.appendChild(createEl("li", "", pt)));

      card.append(top, title, desc, ul);
      grid.appendChild(card);
    });
  }

  function extractYouTubeId(url) {
    const match = (url || "").match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return match ? match[1] : null;
  }

  function openLightbox(item) {
    const modal = $("lightbox-modal");
    const mediaBox = $("lightbox-media");
    if (!modal || !mediaBox) return;

    mediaBox.innerHTML = "";
    setText("lightbox-title", item.title || "");
    setText("lightbox-desc", item.caption || "");

    if (item.type === "video") {
      const ytId = extractYouTubeId(item.src);
      if (ytId) {
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1`;
        iframe.title = item.title || "Kids Club Video";
        iframe.allow = "autoplay; encrypted-media; picture-in-picture";
        iframe.allowFullscreen = true;
        mediaBox.appendChild(iframe);
      } else {
        const video = document.createElement("video");
        video.src = item.src;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        mediaBox.appendChild(video);
      }
    } else {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.title || "Kids Club Gallery Photo";
      mediaBox.appendChild(img);
    }

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
  }

  function renderGallery(gallery) {
    const section = $("gallery");
    const navLink = $("nav-gallery-link");
    const footerLink = $("footer-gallery-link");
    const isEnabled = gallery && gallery.enabled !== false;

    if (section) section.hidden = !isEnabled;
    if (navLink) navLink.hidden = !isEnabled;
    if (footerLink) footerLink.hidden = !isEnabled;

    if (!isEnabled) return;
    setText("gallery-eyebrow", gallery.eyebrow);
    setText("gallery-title", gallery.title);
    setText("gallery-subtitle", gallery.subtitle);

    const grid = $("gallery-grid");
    if (!grid || !Array.isArray(gallery.items)) return;
    grid.innerHTML = "";

    const filtered = gallery.items.filter((item) => activeFilter === "all" || item.type === activeFilter);
    if (filtered.length === 0) {
      grid.appendChild(createEl("p", "", "No items in this category yet—new moments coming soon!"));
      return;
    }

    filtered.forEach((item) => {
      const btn = createEl("button", "gallery-card");
      btn.type = "button";
      btn.addEventListener("click", () => openLightbox(item));

      const thumb = createEl("div", "gallery-thumb");
      if (item.type === "video") {
        const ytId = extractYouTubeId(item.src);
        if (item.poster || ytId) {
          const img = document.createElement("img");
          img.src = item.poster || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
          img.alt = item.title || "Video thumbnail";
          img.loading = "lazy";
          thumb.appendChild(img);
        } else {
          const vid = document.createElement("video");
          vid.src = item.src;
          vid.muted = true;
          vid.preload = "metadata";
          thumb.appendChild(vid);
        }
        const badge = createEl("div", "video-badge");
        badge.appendChild(createEl("span", "", "▶"));
        thumb.appendChild(badge);
      } else {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.title || "Kids Club photo";
        img.loading = "lazy";
        thumb.appendChild(img);
      }

      const meta = createEl("div", "gallery-meta");
      meta.append(
        createEl("span", "gallery-cat", item.category || (item.type === "video" ? "Video" : "Photo")),
        createEl("h3", "", item.title || ""),
        createEl("p", "", item.caption || "")
      );

      btn.append(thumb, meta);
      grid.appendChild(btn);
    });
  }

  function renderAbout(about) {
    if (!about) return;
    setText("about-eyebrow", about.eyebrow);
    setText("about-title", about.title);
    setText("teachers-title", about.teachersTitle);

    const paraBox = $("about-paragraphs");
    if (paraBox && Array.isArray(about.paragraphs)) {
      paraBox.innerHTML = "";
      about.paragraphs.forEach((p) => paraBox.appendChild(createEl("p", "", p)));
    }

    const pillars = $("about-pillars");
    if (pillars && Array.isArray(about.pillars)) {
      pillars.innerHTML = "";
      about.pillars.forEach((item) => {
        const card = createEl("div", "pillar-card");
        card.append(createEl("h3", "", item.title), createEl("p", "", item.text));
        pillars.appendChild(card);
      });
    }

    const teachers = $("teachers-grid");
    if (teachers && Array.isArray(about.teachers)) {
      teachers.innerHTML = "";
      about.teachers.forEach((t) => {
        const card = createEl("article", "teacher-card");
        card.append(
          createEl("span", "teacher-role", t.role),
          createEl("h4", "", t.name),
          createEl("p", "", t.bio)
        );
        teachers.appendChild(card);
      });
    }
  }

  function renderTestimonials(testimonials) {
    if (!testimonials) return;
    setText("testimonials-eyebrow", testimonials.eyebrow);
    setText("testimonials-title-lead", testimonials.titleLead || "Real parents.");
    setText("testimonials-title-highlight", testimonials.titleHighlight || "Real reviews.");
    setText("testimonials-title-note", (testimonials.titleNote || "Not scripted") + " 😊");
    setText("testimonials-subtitle", testimonials.subtitle);

    const grid = $("testimonials-grid");
    if (!grid || !Array.isArray(testimonials.items)) return;
    grid.innerHTML = "";

    testimonials.items.forEach((item) => {
      const hasVideo = Boolean((item.videoSrc || "").trim());
      const card = createEl(hasVideo ? "button" : "article", "review-card" + (hasVideo ? " is-playable" : ""));
      if (hasVideo) {
        card.type = "button";
        card.addEventListener("click", () =>
          openLightbox({
            type: "video",
            src: item.videoSrc,
            title: `${item.author}${item.detail ? " — " + item.detail : ""}`,
            caption: `“${item.quote}”`
          })
        );
      }

      const quote = createEl("p", "review-quote", `“${item.quote}”`);

      const videoBox = createEl("div", "review-video-box");
      const ytId = extractYouTubeId(item.videoSrc || "");
      if (item.poster || ytId) {
        const img = document.createElement("img");
        img.src = item.poster || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
        img.alt = `${item.author} video review`;
        img.loading = "lazy";
        videoBox.appendChild(img);
      } else if (hasVideo) {
        const vid = document.createElement("video");
        vid.src = item.videoSrc;
        vid.muted = true;
        vid.preload = "metadata";
        videoBox.appendChild(vid);
      } else {
        const label = createEl("span", "review-placeholder-label", "Parent video review slot");
        videoBox.appendChild(label);
      }

      const playBtn = createEl("span", "review-play-btn", "▶");
      playBtn.setAttribute("aria-hidden", "true");
      videoBox.appendChild(playBtn);

      const authorRow = createEl("div", "review-author-row");
      authorRow.append(
        createEl("span", "review-author-name", item.author || ""),
        createEl("span", "review-author-detail", item.detail || "")
      );

      card.append(quote, videoBox, authorRow);
      grid.appendChild(card);
    });
  }

  function renderFaq(faq) {
    if (!faq) return;
    setText("faq-eyebrow", faq.eyebrow);
    setText("faq-title", faq.title);

    const list = $("faq-list");
    if (!list || !Array.isArray(faq.items)) return;
    list.innerHTML = "";

    faq.items.forEach((item, idx) => {
      const details = createEl("details", "faq-item");
      if (idx === 0) details.open = true;
      details.append(createEl("summary", "", item.q), createEl("p", "", item.a));
      list.appendChild(details);
    });
  }

  function extractInstagramHandle(url) {
    try {
      const parsed = new URL(url);
      const seg = parsed.pathname.split("/").filter(Boolean)[0];
      return seg ? "@" + seg.replace(/^@/, "") : "";
    } catch (_) {
      return "";
    }
  }

  function renderContact(school) {
    if (!school) return;
    setText("contact-address", school.address);
    setText("contact-hours", school.hours);
    setText("privacy-email", school.email);
    setText("privacy-phone", school.phoneDisplay);

    if ($("contact-map-link") && school.mapLink) {
      $("contact-map-link").href = school.mapLink;
    }
    if ($("contact-phone-link")) {
      $("contact-phone-link").href = "tel:" + (school.phoneRaw || "+919820362922");
      $("contact-phone-link").textContent = school.phoneDisplay || "+91 98203 62922";
      $("contact-phone-link").addEventListener("click", () => trackEvent("Contact", { method: "phone" }));
    }

    const waNumber = String(school.whatsappNumber || "").replace(/[^\d]/g, "");
    const schoolName = school.name || "Kids Club";
    const waGreeting = `Hello ${schoolName}! I'd like to know more about admissions and school tours.`;
    const waUrl = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(waGreeting)}` : "";
    const waFloat = $("whatsapp-float");
    const waContact = $("contact-whatsapp-link");

    if (waFloat) {
      waFloat.hidden = !waUrl;
      if (waUrl) {
        waFloat.href = waUrl;
        waFloat.setAttribute("aria-label", `Chat with ${schoolName} on WhatsApp`);
        waFloat.addEventListener("click", () => trackEvent("Contact", { method: "whatsapp_float" }));
      }
    }
    if (waContact) {
      waContact.hidden = !waUrl;
      if (waUrl) {
        waContact.href = waUrl;
        waContact.setAttribute("aria-label", `Chat with ${schoolName} on WhatsApp`);
        waContact.addEventListener("click", () => trackEvent("Contact", { method: "whatsapp" }));
      }
    }

    if ($("contact-email-link")) {
      $("contact-email-link").href = "mailto:" + (school.email || "kidsclubpanvel@gmail.com");
      $("contact-email-link").textContent = school.email || "kidsclubpanvel@gmail.com";
      $("contact-email-link").addEventListener("click", () => trackEvent("Contact", { method: "email" }));
    }

    const rawIg = (school.instagramUrl || "").trim();
    const igUrl = /^https?:\/\//i.test(rawIg) ? rawIg : "";
    const igHandle = igUrl ? extractInstagramHandle(igUrl) : "";
    const igLabelSuffix = igHandle ? ` (${igHandle})` : "";

    if ($("contact-instagram-item")) $("contact-instagram-item").hidden = !igUrl;
    if ($("reviews-instagram-wrap")) $("reviews-instagram-wrap").hidden = !igUrl;
    if ($("footer-instagram-link")) $("footer-instagram-link").hidden = !igUrl;

    if (igUrl) {
      if (igHandle) {
        setText("contact-instagram-handle", igHandle);
        setText("reviews-instagram-handle", igHandle);
      }
      const igLinks = [
        { id: "contact-instagram-link", label: `Follow ${schoolName} on Instagram${igLabelSuffix}` },
        { id: "footer-instagram-link", label: `Follow ${schoolName} on Instagram${igLabelSuffix}` },
        { id: "reviews-instagram-link", label: `See daily moments on Instagram${igLabelSuffix}` }
      ];
      igLinks.forEach(({ id, label }) => {
        const el = $(id);
        if (!el) return;
        el.href = igUrl;
        el.setAttribute("aria-label", label);
        el.addEventListener("click", () => trackEvent("Contact", { method: "instagram" }));
      });
    }

    if ($("contact-map-iframe") && school.mapEmbedQuery) {
      $("contact-map-iframe").src =
        "https://www.google.com/maps?q=" + encodeURIComponent(school.mapEmbedQuery) + "&output=embed";
    }
  }

  function getInquiryPayload() {
    const parentName = $("parent-name").value.trim();
    const parentPhone = $("parent-phone").value.trim();
    const childName = $("child-name").value.trim();
    const program = $("program-select").value;
    const message = $("inquiry-message").value.trim();
    const feedback = $("form-feedback");

    if (!parentName || !parentPhone || !childName) {
      feedback.className = "form-feedback";
      feedback.textContent = "Please fill in your name, phone number, and child’s name/age.";
      return null;
    }

    feedback.className = "form-feedback ok";
    feedback.textContent = "Opening your message—thank you for reaching out to Kids Club!";

    const text = [
      "Hello Kids Club! I'd like to book a school tour / inquire about admissions.",
      `Parent Name: ${parentName}`,
      `Phone: ${parentPhone}`,
      `Child: ${childName}`,
      `Program: ${program}`,
      message ? `Notes: ${message}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    return { text, program };
  }

  function wireInteractions() {
    const toggle = $("menu-toggle");
    const nav = $("main-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
      nav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          nav.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeFilter = btn.dataset.filter || "all";
        if (siteData && siteData.gallery) renderGallery(siteData.gallery);
      });
    });

    const form = $("inquiry-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const payload = getInquiryPayload();
        if (!payload) return;
        const wa = (siteData && siteData.school && siteData.school.whatsappNumber) || "919820362922";
        trackEvent("Lead", { method: "whatsapp", program: payload.program });
        window.open(`https://wa.me/${wa}?text=${encodeURIComponent(payload.text)}`, "_blank", "noopener");
      });
    }

    const emailBtn = $("email-submit-btn");
    if (emailBtn) {
      emailBtn.addEventListener("click", () => {
        const payload = getInquiryPayload();
        if (!payload) return;
        const email = (siteData && siteData.school && siteData.school.email) || "kidsclubpanvel@gmail.com";
        trackEvent("Lead", { method: "email", program: payload.program });
        const subject = encodeURIComponent(`Admissions Tour Inquiry — ${payload.program}`);
        window.location.href = `mailto:${email}?subject=${subject}&body=${encodeURIComponent(payload.text)}`;
      });
    }

    const closeModal = (id) => {
      const m = $(id);
      if (!m) return;
      m.hidden = true;
      m.setAttribute("aria-hidden", "true");
      if (id === "lightbox-modal" && $("lightbox-media")) {
        $("lightbox-media").innerHTML = "";
      }
    };

    if ($("close-lightbox-btn")) {
      $("close-lightbox-btn").addEventListener("click", () => closeModal("lightbox-modal"));
    }
    if ($("close-privacy-btn")) {
      $("close-privacy-btn").addEventListener("click", () => closeModal("privacy-modal"));
    }
    if ($("open-privacy-btn")) {
      $("open-privacy-btn").addEventListener("click", () => {
        const m = $("privacy-modal");
        if (m) {
          m.hidden = false;
          m.setAttribute("aria-hidden", "false");
        }
      });
    }

    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", () => {
        const target = el.dataset.closeModal === "privacy" ? "privacy-modal" : "lightbox-modal";
        closeModal(target);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal("lightbox-modal");
        closeModal("privacy-modal");
      }
    });
  }

  async function boot() {
    wireInteractions();
    try {
      const res = await fetch("site-content.json", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load site-content.json");
      siteData = await res.json();
      initAnalytics(siteData.analytics);
      renderHero(siteData);
      renderPrograms(siteData.programs);
      renderGallery(siteData.gallery);
      renderAbout(siteData.about);
      renderTestimonials(siteData.testimonials);
      renderFaq(siteData.faq);
      renderContact(siteData.school);
    } catch (err) {
      console.error(err);
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
