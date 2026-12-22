/* =========================================================
   Digital Rochak — Interactive Scripts
   Theme Toggle | Mobile Menu | Scroll Reveal | Nodes Canvas | WhatsApp Form
   ========================================================= */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "9779817379939";
  const THEME_STORAGE_KEY = "dr-theme";
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------
     1. Theme Toggle (Light / Dark with localStorage + OS sync)
     --------------------------------------------------------- */
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, persist) {
    htmlEl.setAttribute("data-theme", theme);
    if (themeToggleBtn) {
      const isLight = theme === "light";
      themeToggleBtn.setAttribute("aria-pressed", String(isLight));
      themeToggleBtn.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
      );
    }
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", theme === "light" ? "#F8FAFC" : "#080D18");
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch (err) {
        /* ignore storage restrictions */
      }
    }
  }

  // Sync button ARIA state with theme already set in <head>
  applyTheme(htmlEl.getAttribute("data-theme") === "light" ? "light" : "dark", false);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const current = htmlEl.getAttribute("data-theme") === "light" ? "light" : "dark";
      applyTheme(current === "light" ? "dark" : "light", true);
    });
  }

  // Follow device preference if visitor hasn't saved a manual choice
  const systemScheme = window.matchMedia("(prefers-color-scheme: light)");
  const onSystemThemeChange = (e) => {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY);
    } catch (err) {
      saved = null;
    }
    if (!saved) {
      applyTheme(e.matches ? "light" : "dark", false);
    }
  };
  if (typeof systemScheme.addEventListener === "function") {
    systemScheme.addEventListener("change", onSystemThemeChange);
  }

  /* ---------------------------------------------------------
     2. Sticky Header State & Mobile Menu
     --------------------------------------------------------- */
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  function setMenuOpen(open) {
    if (!navToggle || !navMenu) return;
    navMenu.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.contains("open");
      setMenuOpen(!isOpen);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("open") &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  const updateHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 18);
  };
  updateHeaderScroll();
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });

  /* ---------------------------------------------------------
     3. Active Section Highlighting
     --------------------------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-menu a.nav-link[href^="#"]'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedSections.length) {
    const homeSection = document.getElementById("home");
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (entry.target.id === "home") {
              navLinks.forEach((link) => link.classList.remove("active"));
            } else {
              const id = `#${entry.target.id}`;
              navLinks.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === id);
              });
            }
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    if (homeSection) navObserver.observe(homeSection);
    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ---------------------------------------------------------
     4. Scroll Reveal Animations
     --------------------------------------------------------- */
  const revealItems = document.querySelectorAll(".reveal");

  if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ---------------------------------------------------------
     5. Connected Nodes Background Canvas (Skills Section)
     --------------------------------------------------------- */
  const canvas = document.getElementById("nodes-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const parentSection = canvas.parentElement;
    let width = 0;
    let height = 0;
    let nodes = [];
    let rafId = null;
    let isSectionVisible = true;

    function getNodeColors() {
      const isLight = htmlEl.getAttribute("data-theme") === "light";
      return isLight
        ? { dot: "rgba(37, 99, 235, 0.36)", line: "rgba(6, 182, 212," }
        : { dot: "rgba(6, 182, 212, 0.55)", line: "rgba(59, 130, 246," };
    }

    function initCanvas() {
      if (!parentSection) return;
      const rect = parentSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Keep particle count light for fast mobile performance
      const count = Math.max(18, Math.min(46, Math.floor((width * height) / 26000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.8 + 1.3,
      }));
    }

    function drawFrame(moveNodes) {
      ctx.clearRect(0, 0, width, height);
      const colors = getNodeColors();
      const maxDist = width < 700 ? 115 : 155;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (moveNodes) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x <= 0 || a.x >= width) a.vx *= -1;
          if (a.y <= 0 || a.y >= height) a.vy *= -1;
        }

        // Draw dot
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = colors.dot;
        ctx.fill();

        // Draw connecting lines
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.34;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `${colors.line}${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }

    function startLoop() {
      if (rafId !== null || reducedMotionQuery.matches || !isSectionVisible) return;
      const tick = () => {
        if (!isSectionVisible || reducedMotionQuery.matches) {
          rafId = null;
          return;
        }
        drawFrame(true);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    initCanvas();
    if (reducedMotionQuery.matches) {
      drawFrame(false);
    } else {
      startLoop();
    }

    // Pause canvas animation when Skills section is off-screen
    if ("IntersectionObserver" in window && parentSection) {
      const canvasObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isSectionVisible = entry.isIntersecting;
            if (isSectionVisible) {
              if (reducedMotionQuery.matches) {
                drawFrame(false);
              } else {
                startLoop();
              }
            } else {
              stopLoop();
            }
          });
        },
        { threshold: 0.01 }
      );
      canvasObserver.observe(parentSection);
    }

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        initCanvas();
        if (reducedMotionQuery.matches) drawFrame(false);
      }, 150);
    });

    if (typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", () => {
        if (reducedMotionQuery.matches) {
          stopLoop();
          drawFrame(false);
        } else {
          startLoop();
        }
      });
    }

    // Redraw immediately when theme changes so node colors match instantly
    const themeObserver = new MutationObserver(() => {
      if (reducedMotionQuery.matches || !isSectionVisible) drawFrame(false);
    });
    themeObserver.observe(htmlEl, { attributes: true, attributeFilter: ["data-theme"] });
  }

  /* ---------------------------------------------------------
     6. Contact Form -> Open WhatsApp Pre-Filled
     --------------------------------------------------------- */
  const whatsappForm = document.getElementById("whatsapp-form");
  const formStatus = document.getElementById("form-status");

  if (whatsappForm) {
    whatsappForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameInput = document.getElementById("name");
      const phoneInput = document.getElementById("phone");
      const serviceInput = document.getElementById("service");
      const messageInput = document.getElementById("message");

      const fields = [nameInput, phoneInput, serviceInput, messageInput];
      let hasError = false;

      fields.forEach((field) => {
        if (!field) return;
        const empty = !field.value.trim();
        field.classList.toggle("invalid", empty);
        if (empty) hasError = true;
      });

      if (hasError) {
        if (formStatus) {
          formStatus.textContent = "Please fill in all fields before opening WhatsApp.";
          formStatus.classList.add("error");
        }
        return;
      }

      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const service = serviceInput.value.trim();
      const message = messageInput.value.trim();

      const composedText = [
        "Hello Digital Rochak,",
        "",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Service: ${service}`,
        `Message: ${message}`,
      ].join("\n");

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(composedText)}`;

      window.open(waUrl, "_blank", "noopener,noreferrer");

      if (formStatus) {
        formStatus.classList.remove("error");
        formStatus.textContent = "Opening WhatsApp... If it didn't open, ";
        const fallbackLink = document.createElement("a");
        fallbackLink.href = waUrl;
        fallbackLink.target = "_blank";
        fallbackLink.rel = "noopener noreferrer";
        fallbackLink.textContent = "click here to chat";
        formStatus.appendChild(fallbackLink);
        formStatus.appendChild(document.createTextNode("."));
      }
    });

    whatsappForm.querySelectorAll("input, select, textarea").forEach((field) => {
      field.addEventListener("input", () => field.classList.remove("invalid"));
    });
  }

  /* ---------------------------------------------------------
     7. Dynamic Copyright Year
     --------------------------------------------------------- */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
