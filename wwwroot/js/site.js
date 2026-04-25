(() => {
  const root = document.documentElement;
  const storageKey = "site-theme";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initTheme() {
    const toggle = document.getElementById("theme-toggle");

    if (!toggle) {
      return;
    }

    const icon = toggle.querySelector(".theme-toggle-icon") || toggle;

    function applyTheme(theme) {
      const nextTheme = theme === "dark" ? "dark" : "light";
      root.setAttribute("data-theme", nextTheme);
      toggle.setAttribute("aria-pressed", String(nextTheme === "dark"));
      toggle.setAttribute("title", nextTheme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      icon.style.transform = nextTheme === "dark" ? "rotate(180deg)" : "rotate(0deg)";
    }

    applyTheme(root.getAttribute("data-theme") || "light");

    toggle.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      localStorage.setItem(storageKey, nextTheme);
    });
  }

  function initShell() {
    const sidebar = document.getElementById("sidebar");
    const hamburger = document.getElementById("hamburger");
    const overlay = document.getElementById("sidebar-overlay");

    if (!sidebar || !hamburger || !overlay) {
      return;
    }

    function closeSidebar() {
      sidebar.classList.remove("open");
      overlay.classList.remove("show");
    }

    hamburger.addEventListener("click", () => {
      sidebar.classList.toggle("open");
      overlay.classList.toggle("show");
    });

    overlay.addEventListener("click", closeSidebar);
    sidebar.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeSidebar));
  }

  function initPageSearch() {
    const input = document.getElementById("page-search");

    if (!input) {
      return;
    }

    input.addEventListener("input", () => {
      const term = input.value.trim().toLowerCase();
      const rows = document.querySelectorAll("tbody tr");

      rows.forEach((row) => {
        row.hidden = term.length > 0 && !row.textContent.toLowerCase().includes(term);
      });
    });
  }

  function initCommandPalette() {
    const openButton = document.getElementById("command-open");
    const overlay = document.getElementById("command-overlay");
    const input = document.getElementById("command-input");
    const items = Array.from(document.querySelectorAll(".command-item"));

    if (!openButton || !overlay || !input || items.length === 0) {
      return;
    }

    let focusedIndex = 0;

    function setFocused(index) {
      focusedIndex = Math.max(0, Math.min(index, items.length - 1));
      items.forEach((item, itemIndex) => item.classList.toggle("is-focused", itemIndex === focusedIndex && !item.hidden));
    }

    function filterItems() {
      const term = input.value.trim().toLowerCase();
      let firstVisible = -1;

      items.forEach((item, index) => {
        const haystack = `${item.textContent} ${item.dataset.commandText || ""}`.toLowerCase();
        item.hidden = term.length > 0 && !haystack.includes(term);

        if (!item.hidden && firstVisible === -1) {
          firstVisible = index;
        }
      });

      setFocused(firstVisible === -1 ? 0 : firstVisible);
    }

    function openPalette() {
      overlay.classList.add("open");
      overlay.setAttribute("aria-hidden", "false");
      input.value = "";
      filterItems();
      requestAnimationFrame(() => input.focus());
    }

    function closePalette() {
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
      openButton.focus();
    }

    openButton.addEventListener("click", openPalette);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) {
        closePalette();
      }
    });
    input.addEventListener("input", filterItems);

    document.addEventListener("keydown", (event) => {
      const wantsPalette = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";

      if (wantsPalette) {
        event.preventDefault();
        overlay.classList.contains("open") ? closePalette() : openPalette();
        return;
      }

      if (!overlay.classList.contains("open")) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        closePalette();
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const visibleItems = items.filter((item) => !item.hidden);
        const currentVisibleIndex = visibleItems.indexOf(items[focusedIndex]);
        const nextVisibleIndex = event.key === "ArrowDown"
          ? Math.min(currentVisibleIndex + 1, visibleItems.length - 1)
          : Math.max(currentVisibleIndex - 1, 0);
        const nextItem = visibleItems[nextVisibleIndex];

        if (nextItem) {
          setFocused(items.indexOf(nextItem));
          nextItem.scrollIntoView({ block: "nearest" });
        }
      }

      if (event.key === "Enter") {
        const item = items[focusedIndex];

        if (item && !item.hidden) {
          window.location.href = item.href;
        }
      }
    });

    setFocused(0);
  }

  function initReveal() {
    const targets = document.querySelectorAll(".hero-panel, .stat-card, .data-card, .form-panel, .action-panel");

    if (reduceMotion || targets.length === 0) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }

    targets.forEach((target) => target.classList.add("reveal"));

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    targets.forEach((target) => observer.observe(target));
  }

  function initAmbientCanvas() {
    const canvas = document.getElementById("ambient-canvas");

    if (!canvas || reduceMotion) {
      return;
    }

    const ctx = canvas.getContext("2d", { alpha: true });
    let width = 0;
    let height = 0;
    let dpr = 1;
    let lastFrame = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawRibbon(time, offset, colorA, colorB) {
      const yBase = height * offset;
      const sway = Math.sin(time * 0.00035 + offset * 10) * 34;
      const gradient = ctx.createLinearGradient(0, yBase - 80, width, yBase + 80);
      gradient.addColorStop(0, colorA);
      gradient.addColorStop(1, colorB);

      ctx.beginPath();
      ctx.moveTo(-80, yBase + sway);
      ctx.bezierCurveTo(width * 0.22, yBase - 96, width * 0.34, yBase + 120, width * 0.55, yBase + sway);
      ctx.bezierCurveTo(width * 0.76, yBase - 118, width * 0.88, yBase + 86, width + 80, yBase - sway);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = gradient;
      ctx.stroke();
    }

    function frame(time) {
      if (document.hidden) {
        requestAnimationFrame(frame);
        return;
      }

      if (time - lastFrame < 33) {
        requestAnimationFrame(frame);
        return;
      }

      lastFrame = time;
      ctx.clearRect(0, 0, width, height);
      drawRibbon(time, 0.22, "rgba(99,102,241,.20)", "rgba(34,197,94,.11)");
      drawRibbon(time + 900, 0.54, "rgba(56,189,248,.13)", "rgba(124,58,237,.17)");
      drawRibbon(time + 1700, 0.82, "rgba(34,197,94,.10)", "rgba(99,102,241,.15)");
      requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    requestAnimationFrame(frame);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initShell();
    initPageSearch();
    initCommandPalette();
    initReveal();
    initAmbientCanvas();
  });
})();
