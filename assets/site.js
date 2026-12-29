(() => {
  const DEFAULT_LANG = "en";
  let lang = localStorage.getItem("lang") === "fa" ? "fa" : DEFAULT_LANG;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const langBtn = document.getElementById("langBtn");
  const themeBtn = document.getElementById("themeBtn");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  // Optional Night-Book dark mode (strictly defaults to Light Cream Paper)
  let theme = localStorage.getItem("theme") === "night" ? "night" : "light";
  function applyTheme() {
    if (theme === "night") {
      document.documentElement.setAttribute("data-theme", "night");
      if (themeMeta) themeMeta.setAttribute("content", "#151821");
    } else {
      document.documentElement.removeAttribute("data-theme");
      if (themeMeta) themeMeta.setAttribute("content", "#F6F2E9");
    }
    syncLitChips();
    if (themeBtn) {
      themeBtn.textContent = theme === "night" ? "☀" : "☾";
      themeBtn.setAttribute("aria-pressed", theme === "night" ? "true" : "false");
      themeBtn.setAttribute(
        "aria-label",
        theme === "night"
          ? (lang === "fa" ? "بازگشت به کاغذ کرم روز" : "Switch to light cream paper theme")
          : (lang === "fa" ? "حالت کتاب شب" : "Switch to night-book dark theme")
      );
      themeBtn.title = theme === "night"
        ? (lang === "fa" ? "بازگشت به کاغذ کرم روز (T)" : "Switch to light cream paper theme (T)")
        : (lang === "fa" ? "حالت کتاب شب (T)" : "Switch to night-book dark theme (T)");
    }
  }
  function toggleTheme() {
    theme = theme === "night" ? "light" : "night";
    try { localStorage.setItem("theme", theme); } catch {}
    applyTheme();
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", toggleTheme);
  }

  // Live Subtitle Demo
  const demoSub = document.getElementById("demoSub");
  const demoBtn = document.getElementById("demoBtn");
  const demoStatus = document.getElementById("demoStatus");
  const demoFile = document.getElementById("demoFile");
  const sampleBtns = Array.from(document.querySelectorAll("[data-sample]"));

  const SAMPLES = [
    {
      file: "episode-01.srt",
      bad: "سلام دنیا! زیرنویس فارسی درست است.",
      good: "سلام دنیا! زیرنویس فارسی درست است."
    },
    {
      file: "mixed-en-fa.srt",
      bad: "این نسخه روی Windows 11 و Ubuntu کار می‌کند.",
      good: "این نسخه روی Windows 11 و Ubuntu کار می‌کند."
    },
    {
      file: "zwnj-test.srt",
      bad: "من نمی‌خواهم دوباره حروف بریده ببینم — 100%!",
      good: "من نمی‌خواهم دوباره حروف بریده ببینم — 100%!"
    }
  ];

  let demoFixed = false;
  let sampleIdx = 0;

  function updateDemoUI() {
    if (!demoSub || !demoBtn) return;
    const s = SAMPLES[sampleIdx];
    demoSub.textContent = demoFixed ? s.good : s.bad;
    demoSub.className = "sub-line " + (demoFixed ? "good" : "bad");
    if (demoFile) demoFile.textContent = s.file;
    demoBtn.textContent = demoFixed
      ? (lang === "fa" ? "دوباره خرابش کن" : "Break it again")
      : (lang === "fa" ? "با SubHardener درستش کن 🦆" : "Fix it with SubHardener 🦆");
    if (demoStatus) {
      demoStatus.textContent = demoFixed
        ? (lang === "fa"
            ? "حروف چسبان، نیم‌فاصله و ترتیب فارسی/انگلیسی مرتب شد (پیش‌نمایش مرورگر از خروجی SubHardener)."
            : "Connected shaping, ZWNJ, and mixed Persian/English order (browser preview of SubHardener's output).")
        : (lang === "fa"
            ? "نمای خراب رایج در پلیرهایی که متن راست‌به‌چپ و حروف فارسی را بد نمایش می‌دهند."
            : "Typical broken preview in players that handle Persian RTL and shaping badly.");
    }
    sampleBtns.forEach((b, i) => b.classList.toggle("active", i === sampleIdx));
  }

  // 1-click Copy command buttons
  const copyButtons = Array.from(document.querySelectorAll("[data-copy-cmd]"));
  function syncCopyLabels() {
    copyButtons.forEach((btn) => {
      if (!btn.classList.contains("copied")) {
        btn.textContent = lang === "fa" ? "کپی" : "Copy";
      }
    });
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.querySelectorAll("[data-en]").forEach((el) => {
      const val = el.dataset[lang];
      if (typeof val === "string") {
        el.textContent = val;
      }
    });
    const titleEl = document.querySelector("title[data-title-en]");
    if (titleEl) {
      document.title = lang === "fa" ? titleEl.dataset.titleFa : titleEl.dataset.titleEn;
    }
    if (langBtn) {
      langBtn.textContent = lang === "fa" ? "English" : "فارسی";
      langBtn.setAttribute("aria-label", lang === "fa" ? "Switch to English" : "تغییر زبان به فارسی");
      langBtn.title = lang === "fa" ? "Switch to English (L)" : "تغییر زبان به فارسی (L)";
    }
    if (toTopBtn) {
      const topLabel = lang === "fa" ? "بازگشت به بالا" : "Back to top";
      toTopBtn.setAttribute("aria-label", topLabel);
      toTopBtn.title = topLabel;
    }
    try { localStorage.setItem("lang", lang); } catch {}
    applyTheme();
    syncCopyLabels();
    updateDemoUI();
  }

  function toggleLang() {
    lang = lang === "fa" ? "en" : "fa";
    applyLang();
  }

  if (langBtn) {
    langBtn.addEventListener("click", toggleLang);
  }

  // Keyboard shortcuts: T toggles theme, L toggles language
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const t = e.target;
    if (t && (t.isContentEditable || (t.closest && t.closest("input, textarea, select, [contenteditable]")))) {
      return;
    }
    const key = (e.key || "").toLowerCase();
    if (key === "t" && themeBtn) {
      toggleTheme();
    } else if (key === "l" && langBtn) {
      toggleLang();
    }
  });

  // Floating Back-to-Top Paper Stamp
  const toTopBtn = document.createElement("button");
  toTopBtn.className = "to-top";
  toTopBtn.id = "toTopBtn";
  toTopBtn.type = "button";
  toTopBtn.textContent = "↑";
  toTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });
  document.body.appendChild(toTopBtn);

  // Top Reading Progress Hairline (project pages) + Back-to-Top visibility via rAF
  const readProgress = document.querySelector(".read-progress");
  let scrollRaf = false;
  function updateScrollUI() {
    scrollRaf = false;
    const y = window.scrollY || document.documentElement.scrollTop || 0;
    toTopBtn.classList.toggle("show", y > 420);
    if (readProgress) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, (y / max) * 100));
      readProgress.style.width = pct.toFixed(2) + "%";
    }
  }
  function onScrollChange() {
    if (scrollRaf) return;
    scrollRaf = true;
    window.requestAnimationFrame(updateScrollUI);
  }
  window.addEventListener("scroll", onScrollChange, { passive: true });
  window.addEventListener("resize", onScrollChange, { passive: true });
  updateScrollUI();

  // Lightweight Scroll-Reveal on below-the-fold cards/sections (never hides Hero)
  if (!reduced && "IntersectionObserver" in window) {
    const candidates = Array.from(document.querySelectorAll(
      ".section-head, .project-card, .demo-box, .index-card, .skills-row, .shot, .feature-item, .callout, .cmd-box, .table-wrap, .cross-link"
    ));
    const belowFold = candidates.filter((el) => {
      if (el.closest(".hero, .project-hero, .notfound-wrap, header")) return false;
      return el.getBoundingClientRect().top >= window.innerHeight * 0.96;
    });
    if (belowFold.length > 0) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.06, rootMargin: "0px 0px -20px 0px" });
      belowFold.forEach((el) => {
        el.classList.add("reveal");
        io.observe(el);
      });
    }
  }

  if (demoBtn) {
    demoBtn.addEventListener("click", () => {
      demoFixed = !demoFixed;
      updateDemoUI();
    });
  }

  sampleBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      sampleIdx = idx;
      updateDemoUI();
    });
  });

  // Live Tehran & London telemetry clocks
  const londonEl = document.getElementById("londonClock");
  const tehranEl = document.getElementById("tehranClock");
  function updateClocks() {
    if (!londonEl && !tehranEl) return;
    try {
      const fmt = (tz) =>
        new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(new Date());
      if (tehranEl) tehranEl.textContent = fmt("Asia/Tehran");
      if (londonEl) londonEl.textContent = fmt("Europe/London");
    } catch {}
  }
  updateClocks();
  setInterval(updateClocks, 30000);

  // Playful Hero Origami Mars Easter Egg: paper speech bubble + 5 floating stars
  const heroArtBtn = document.getElementById("heroArtBtn");
  const heroQuip = document.getElementById("heroQuip");
  if (heroArtBtn && heroQuip) {
    const QUIPS_EN = [
      "Coffee status: still cold ☕",
      "0 telemetry, 100% quack 🦆",
      "RTL checked ✓",
      "Sol 402 — all systems nominal 🪐"
    ];
    const QUIPS_FA = [
      "وضعیت قهوه: همچنان سرد ☕",
      "صفر تله‌متری، صد درصد کواک 🦆",
      "راست‌به‌چپ بررسی شد ✓",
      "روز ۴۰۲ مریخ — همه‌چیز روبه‌راه 🪐"
    ];
    let quipIdx = 0;
    let quipTimer = null;

    function spawnPaperStars(cx, cy) {
      if (reduced) return;
      const svgMarkup = '<svg viewBox="0 0 12 12" width="100%" height="100%" aria-hidden="true"><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12 4.5 7.5 0 6l4.5-1.5z" fill="currentColor"/></svg>';
      const colors = ["#2246B8", "#E95D2C", "#2246B8", "#E95D2C", "#22A06B"];
      for (let i = 0; i < 5; i++) {
        const sp = document.createElement("span");
        sp.className = "paper-star";
        sp.innerHTML = svgMarkup;
        sp.style.color = colors[i % colors.length];
        sp.style.left = Math.round(cx + (i - 2) * 26) + "px";
        sp.style.top = Math.round(cy + (Math.random() - 0.5) * 18) + "px";
        document.body.appendChild(sp);
        const dx = (Math.random() - 0.5) * 44;
        const dy = -(46 + Math.random() * 44);
        const dur = 760 + Math.random() * 240;
        if (sp.animate) {
          sp.animate([
            { transform: "translate(0,0) scale(0.5) rotate(0deg)", opacity: 0 },
            { transform: `translate(${(dx * 0.4).toFixed(1)}px, ${(dy * 0.4).toFixed(1)}px) scale(1.15) rotate(35deg)`, opacity: 1, offset: 0.28 },
            { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(0.25) rotate(95deg)`, opacity: 0 }
          ], { duration: dur, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" });
        }
        setTimeout(() => sp.remove(), dur + 60);
      }
    }

    heroArtBtn.addEventListener("click", () => {
      const list = lang === "fa" ? QUIPS_FA : QUIPS_EN;
      heroQuip.textContent = list[quipIdx % list.length];
      quipIdx++;
      heroQuip.classList.add("show");
      if (quipTimer) clearTimeout(quipTimer);
      quipTimer = setTimeout(() => heroQuip.classList.remove("show"), 2600);
      const r = heroArtBtn.getBoundingClientRect();
      spawnPaperStars(r.left + r.width * 0.5, r.top + r.height * 0.26);
    });
  }

  // Accessible Screenshot Lightbox (← / → / Esc, 1x1 transparent GIF placeholder)
  const zoomTriggers = Array.from(document.querySelectorAll("[data-zoom]"));
  if (zoomTriggers.length > 0) {
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML = [
      '<button class="lightbox-close" type="button" aria-label="Close">×</button>',
      '<div class="lightbox-stage"><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt=""></div>',
      '<div class="lightbox-cap"></div>',
      '<div class="lightbox-bar">',
      '  <button class="lightbox-nav" type="button" data-lb-prev aria-label="Previous screenshot">←</button>',
      '  <span data-lb-count>1 / 1</span>',
      '  <button class="lightbox-nav" type="button" data-lb-next aria-label="Next screenshot">→</button>',
      '</div>'
    ].join("");
    const lbImg = lb.querySelector("img");
    const lbCap = lb.querySelector(".lightbox-cap");
    const lbCount = lb.querySelector("[data-lb-count]");
    const lbClose = lb.querySelector(".lightbox-close");
    const lbPrev = lb.querySelector("[data-lb-prev]");
    const lbNext = lb.querySelector("[data-lb-next]");
    document.body.appendChild(lb);

    let activeIdx = 0;

    function showSlide(idx) {
      activeIdx = (idx + zoomTriggers.length) % zoomTriggers.length;
      const trg = zoomTriggers[activeIdx];
      if (!trg.dataset.zoom) return;
      lbImg.src = trg.dataset.zoom;
      lbImg.alt = trg.dataset.alt || "";
      const figCap = trg.closest("figure")?.querySelector("figcaption");
      lbCap.textContent = figCap ? figCap.textContent : (trg.dataset.alt || "");
      lbCount.textContent = `${activeIdx + 1} / ${zoomTriggers.length}`;
      const multi = zoomTriggers.length > 1;
      lbPrev.hidden = !multi;
      lbNext.hidden = !multi;
      lbCount.hidden = !multi;
    }

    const close = () => lb.classList.remove("open");
    lbClose.addEventListener("click", close);
    lbPrev.addEventListener("click", (e) => { e.stopPropagation(); showSlide(activeIdx - 1); });
    lbNext.addEventListener("click", (e) => { e.stopPropagation(); showSlide(activeIdx + 1); });
    lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") showSlide(activeIdx - 1);
      else if (e.key === "ArrowRight") showSlide(activeIdx + 1);
    });

    zoomTriggers.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        showSlide(i);
        lb.classList.add("open");
      });
    });
  }

  // Clipboard helper
  async function writeClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(text); return true; } catch {}
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const cmd = btn.dataset.copyCmd || "";
      if (!cmd) return;
      const ok = await writeClipboard(cmd);
      if (ok) {
        btn.classList.add("copied");
        btn.textContent = lang === "fa" ? "کپی شد ✓" : "Copied ✓";
        setTimeout(() => {
          btn.classList.remove("copied");
          syncCopyLabels();
        }, 1800);
      }
    });
  });

  // Live GitHub API Stars (> 0 only) & total Release Downloads (> 0 only), 10-min sessionStorage cache
  const statGroups = Array.from(document.querySelectorAll("[data-gh-stats]"));
  const GH_TTL_MS = 10 * 60 * 1000;
  const numFmt = new Intl.NumberFormat("en-US");

  async function fetchJsonTimed(url, ms) {
    const ctrl = new AbortController();
    const tid = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, {
        signal: ctrl.signal,
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      clearTimeout(tid);
    }
  }

  async function loadRepoStats(slug) {
    const cacheKey = "gh_stats_" + slug;
    try {
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
      if (cached && typeof cached.ts === "number" && (Date.now() - cached.ts < GH_TTL_MS)) {
        return cached;
      }
    } catch {}

    const [repoData, releasesData] = await Promise.all([
      fetchJsonTimed(`https://api.github.com/repos/${slug}`, 5500),
      fetchJsonTimed(`https://api.github.com/repos/${slug}/releases?per_page=100`, 5500)
    ]);
    if (!repoData || typeof repoData.stargazers_count !== "number") return null;

    let downloads = 0;
    let tag = "";
    if (Array.isArray(releasesData)) {
      for (const rel of releasesData) {
        if (!rel || rel.draft) continue;
        if (!tag && rel.tag_name) tag = String(rel.tag_name);
        if (Array.isArray(rel.assets)) {
          for (const a of rel.assets) {
            if (a && typeof a.download_count === "number") {
              downloads += a.download_count;
            }
          }
        }
      }
    }

    const payload = { ts: Date.now(), stars: repoData.stargazers_count, downloads, tag };
    try { sessionStorage.setItem(cacheKey, JSON.stringify(payload)); } catch {}
    return payload;
  }

  if (statGroups.length > 0) {
    const slugs = Array.from(new Set(statGroups.map((el) => el.dataset.ghStats).filter(Boolean)));
    slugs.forEach(async (slug) => {
      const stats = await loadRepoStats(slug);
      if (!stats) return;
      statGroups
        .filter((el) => el.dataset.ghStats === slug)
        .forEach((el) => {
          const items = [];
          if (stats.stars > 0) items.push({ text: `★ ${numFmt.format(stats.stars)}`, title: "GitHub Stars" });
          if (stats.downloads > 0) items.push({ text: `↓ ${numFmt.format(stats.downloads)}`, title: "Total Release Downloads" });
          if (stats.tag) {
            const verBadge = el.closest(".badge-row")?.querySelector(".badge-ver");
            if (verBadge) verBadge.textContent = stats.tag;
          }
          el.textContent = "";
          items.forEach((item) => {
            const span = document.createElement("span");
            span.className = "badge badge-gh";
            span.title = item.title;
            span.textContent = item.text;
            el.appendChild(span);
          });
          el.hidden = items.length === 0;
        });
    });
  }

  // Random colorful hover for project card chips (zero size shift)
  const CHIP_PALETTES = {
    light: [
      { bg: "rgba(34, 160, 107, 0.14)", bd: "#22A06B", tx: "#145D3E", glow: "rgba(34, 160, 107, 0.28)" },
      { bg: "rgba(34, 70, 184, 0.13)", bd: "#2246B8", tx: "#162E7D", glow: "rgba(34, 70, 184, 0.26)" },
      { bg: "rgba(233, 93, 44, 0.15)", bd: "#E95D2C", tx: "#993210", glow: "rgba(233, 93, 44, 0.28)" },
      { bg: "rgba(124, 58, 237, 0.13)", bd: "#7C3AED", tx: "#4C1D95", glow: "rgba(124, 58, 237, 0.26)" },
      { bg: "rgba(219, 39, 119, 0.13)", bd: "#DB2777", tx: "#831843", glow: "rgba(219, 39, 119, 0.26)" }
    ],
    night: [
      { bg: "rgba(59, 209, 143, 0.18)", bd: "#3BD18F", tx: "#D5FBE9", glow: "rgba(59, 209, 143, 0.36)" },
      { bg: "rgba(123, 160, 255, 0.19)", bd: "#7BA0FF", tx: "#E3ECFF", glow: "rgba(123, 160, 255, 0.36)" },
      { bg: "rgba(255, 130, 82, 0.20)", bd: "#FF8252", tx: "#FFE5DA", glow: "rgba(255, 130, 82, 0.36)" },
      { bg: "rgba(167, 139, 250, 0.20)", bd: "#A78BFA", tx: "#EFE9FF", glow: "rgba(167, 139, 250, 0.36)" },
      { bg: "rgba(244, 114, 182, 0.20)", bd: "#F472B6", tx: "#FFE4F1", glow: "rgba(244, 114, 182, 0.36)" }
    ]
  };
  const projectChips = Array.from(document.querySelectorAll(".project-card .chip"));
  let lastChipIdx = -1;
  function paintChip(chip, idx) {
    const pal = (theme === "night" ? CHIP_PALETTES.night : CHIP_PALETTES.light)[idx];
    if (!pal) return;
    chip.style.setProperty("--chip-bg", pal.bg);
    chip.style.setProperty("--chip-bd", pal.bd);
    chip.style.setProperty("--chip-tx", pal.tx);
    chip.style.setProperty("--chip-glow", pal.glow);
    chip.dataset.chipIdx = String(idx);
    chip.classList.add("is-lit");
  }
  function syncLitChips() {
    projectChips.forEach((chip) => {
      if (chip.classList.contains("is-lit") && chip.dataset.chipIdx !== undefined) {
        paintChip(chip, Number(chip.dataset.chipIdx));
      }
    });
  }
  projectChips.forEach((chip) => {
    chip.addEventListener("pointerenter", () => {
      let idx = Math.floor(Math.random() * 5);
      if (idx === lastChipIdx) idx = (idx + 1) % 5;
      lastChipIdx = idx;
      paintChip(chip, idx);
    });
    chip.addEventListener("pointerleave", () => {
      chip.classList.remove("is-lit");
    });
  });

  // Soft mouse cursor glow + custom rendered duck cursor (desktop fine pointer only)
  const finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    // Preload all 4 cursor variants (theme + beak-open) so swaps never flicker
    [
      "/cursors/astronaut-duck-cursor-light-48.png",
      "/cursors/astronaut-duck-cursor-dark-48.png",
      "/cursors/astronaut-duck-cursor-light-open-48.png",
      "/cursors/astronaut-duck-cursor-dark-open-48.png"
    ].forEach((src) => {
      const pre = new Image();
      pre.src = src;
    });
    const setDuckActive = (active) => {
      document.documentElement.classList.toggle("is-duck-active", active);
    };
    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType && e.pointerType === "touch") return;
      setDuckActive(true);
    }, { passive: true });
    window.addEventListener("pointerup", () => setDuckActive(false), { passive: true });
    window.addEventListener("pointercancel", () => setDuckActive(false), { passive: true });
    window.addEventListener("blur", () => setDuckActive(false));
  }
  if (finePointer && !reduced) {
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    const glowCore = document.createElement("div");
    glowCore.className = "cursor-glow-core";
    glow.appendChild(glowCore);

    const trailDots = [0.24, 0.16, 0.105].map((ease, i) => {
      const dot = document.createElement("div");
      dot.className = "cursor-trail-dot";
      dot.setAttribute("aria-hidden", "true");
      document.body.appendChild(dot);
      return { el: dot, x: -200, y: -200, ease, scale: 1 - i * 0.22, alpha: 0.78 - i * 0.2 };
    });

    const ring = document.createElement("div");
    ring.className = "cursor-bounce-ring";
    ring.setAttribute("aria-hidden", "true");
    const ringInner = document.createElement("div");
    ringInner.className = "cursor-bounce-ring-inner";
    ring.appendChild(ringInner);

    // Unified rendered duck cursor replacing the OS cursor (hotspot offset -5,-8 via CSS margin)
    const duck = document.createElement("div");
    duck.className = "custom-duck-cursor";
    duck.setAttribute("aria-hidden", "true");
    const duckInner = document.createElement("div");
    duckInner.className = "custom-duck-cursor-inner";
    duck.appendChild(duckInner);

    document.body.appendChild(glow);
    document.body.appendChild(ring);
    document.body.appendChild(duck);
    // Hide native cursor ONLY once the custom duck element is mounted in DOM
    document.documentElement.classList.add("has-custom-duck");

    const EDGE_MARGIN = 28;
    const MIN_SPEED = 0.35; // px/ms into the wall (catches realistic moderate flicks)
    const PREDICT_MS = 80; // predict wall crossing within 80ms
    const MAX_SAMPLE_DT = 180; // ignore stale gaps after idle pauses
    const MAX_SAMPLES = 4;
    const COOLDOWN_MS = 500;
    const BOUNCE_MS = 620;
    const DUCK_LERP = 0.55; // tight tracking so clicking feels exact

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let gx = -200, gy = -200, dx = -200, dy = -200, tx = -200, ty = -200;
    let glowRaf = 0, restartRaf = 0;
    let visible = false, pointerInside = false, bounceEnabled = true;
    let samples = []; // { x, y, t }
    let lastBounceT = -Infinity;
    let bounceTimer = 0, hideTimer = 0;

    const motionMQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    if (motionMQ && motionMQ.addEventListener) {
      motionMQ.addEventListener("change", (ev) => {
        bounceEnabled = !ev.matches;
        document.documentElement.classList.toggle("has-custom-duck", bounceEnabled);
        if (!bounceEnabled) {
          clearBounceClasses();
          setOpacityAll("0");
        }
      });
    }

    window.addEventListener("resize", () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
    }, { passive: true });

    function clearBounceClasses() {
      glow.classList.remove("is-bouncing");
      glow.removeAttribute("data-bounce-edge");
      ring.classList.remove("is-rippling");
      duck.classList.remove("is-bouncing");
      if (restartRaf) {
        window.cancelAnimationFrame(restartRaf);
        restartRaf = 0;
      }
      if (bounceTimer) {
        clearTimeout(bounceTimer);
        bounceTimer = 0;
      }
      if (!pointerInside && !visible) {
        setOpacityAll("0");
      }
    }

    function clamp(val, min, max) {
      return val < min ? min : (val > max ? max : val);
    }

    function setOpacityAll(val) {
      glow.style.opacity = val;
      duck.style.opacity = val;
      for (let i = 0; i < trailDots.length; i++) {
        trailDots[i].el.style.opacity = val === "0" ? "0" : String(trailDots[i].alpha);
      }
    }

    function recordSample(x, y, t) {
      if (samples.length > 0 && t <= samples[samples.length - 1].t) {
        samples[samples.length - 1].x = x;
        samples[samples.length - 1].y = y;
        return;
      }
      samples.push({ x, y, t });
      while (samples.length > MAX_SAMPLES) samples.shift();
      while (samples.length > 1 && (t - samples[0].t) > MAX_SAMPLE_DT) samples.shift();
    }

    function getVelocity() {
      const n = samples.length;
      if (n < 2) return null;
      const last = samples[n - 1];
      const prev = samples[n - 2];
      const first = samples[0];
      const dtLast = last.t - prev.t;
      const dtAvg = last.t - first.t;
      if (dtLast <= 0 || dtLast > MAX_SAMPLE_DT) return null;
      const vxLast = (last.x - prev.x) / dtLast;
      const vyLast = (last.y - prev.y) / dtLast;
      if (dtAvg > 0 && dtAvg <= MAX_SAMPLE_DT) {
        const vxAvg = (last.x - first.x) / dtAvg;
        const vyAvg = (last.y - first.y) / dtAvg;
        // Take the stronger reading along each axis without letting a late decel hide a flick
        return {
          vx: Math.abs(vxAvg) > Math.abs(vxLast) && (vxAvg * vxLast >= 0) ? vxAvg : vxLast,
          vy: Math.abs(vyAvg) > Math.abs(vyLast) && (vyAvg * vyLast >= 0) ? vyAvg : vyLast,
          vxAvg,
          vyAvg,
          vxLast,
          vyLast
        };
      }
      return { vx: vxLast, vy: vyLast, vxAvg: vxLast, vyAvg: vyLast, vxLast, vyLast };
    }

    function triggerWallBounce(edge, x, y, speed) {
      const now = performance.now();
      if (!bounceEnabled || (now - lastBounceT) < COOLDOWN_MS) return;
      lastBounceT = now;
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = 0;
      }

      const boost = clamp(speed / 1.4, 1.0, 1.15);
      const dist = Math.round(92 * boost);
      const duckDist = Math.round(98 * boost);

      let bx = 0, by = 0, sqx = 0.58, sqy = 1.38, stx = 1.2, sty = 0.86;
      let dbx = 0, dby = 0, dsqx = 0.62, dsqy = 1.34, drot = 30;
      let rx = clamp(x, 6, vw - 6);
      let ry = clamp(y, 6, vh - 6);

      if (edge === "left") {
        bx = dist; dbx = duckDist; rx = 6; ry = clamp(y, 28, vh - 28); drot = 30;
      } else if (edge === "right") {
        bx = -dist; dbx = -duckDist; rx = vw - 6; ry = clamp(y, 28, vh - 28); drot = -30;
      } else if (edge === "top") {
        by = dist; dby = duckDist; rx = clamp(x, 28, vw - 28); ry = 6;
        sqx = 1.38; sqy = 0.58; stx = 0.86; sty = 1.2; dsqx = 1.34; dsqy = 0.62; drot = -24;
      } else {
        by = -dist; dby = -duckDist; rx = clamp(x, 28, vw - 28); ry = vh - 6;
        sqx = 1.38; sqy = 0.58; stx = 0.86; sty = 1.2; dsqx = 1.34; dsqy = 0.62; drot = 24;
      }

      // Kick the tracked halo/comet inward while the duck's outer coords stay tied to real pointer
      gx = clamp(tx + bx * 0.62, 0, vw);
      gy = clamp(ty + by * 0.62, 0, vh);

      glow.style.setProperty("--bx", `${bx}px`);
      glow.style.setProperty("--by", `${by}px`);
      glow.style.setProperty("--sqx", String(sqx));
      glow.style.setProperty("--sqy", String(sqy));
      glow.style.setProperty("--stx", String(stx));
      glow.style.setProperty("--sty", String(sty));
      glow.setAttribute("data-bounce-edge", edge);

      ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;

      duck.style.setProperty("--dbx", `${dbx}px`);
      duck.style.setProperty("--dby", `${dby}px`);
      duck.style.setProperty("--dsqx", String(dsqx));
      duck.style.setProperty("--dsqy", String(dsqy));
      duck.style.setProperty("--drot", `${drot}deg`);

      const applyBounceClasses = () => {
        setOpacityAll("1");
        glow.setAttribute("data-bounce-edge", edge);
        glow.classList.add("is-bouncing");
        ring.classList.add("is-rippling");
        duck.classList.add("is-bouncing");
      };

      // Restart cleanly without synchronous layout reflow if triggered right after cooldown
      const wasActive = glow.classList.contains("is-bouncing");
      if (bounceTimer) {
        clearTimeout(bounceTimer);
        bounceTimer = 0;
      }
      if (wasActive) {
        glow.classList.remove("is-bouncing");
        ring.classList.remove("is-rippling");
        duck.classList.remove("is-bouncing");
        if (restartRaf) window.cancelAnimationFrame(restartRaf);
        restartRaf = window.requestAnimationFrame(() => {
          restartRaf = 0;
          applyBounceClasses();
        });
      } else {
        applyBounceClasses();
      }

      if (!glowRaf) glowRaf = window.requestAnimationFrame(stepGlow);
      bounceTimer = window.setTimeout(() => {
        clearBounceClasses();
        if (!pointerInside) {
          visible = false;
          setOpacityAll("0");
        }
      }, BOUNCE_MS);
    }

    function detectEdgeHit(x, y, vel, isExit) {
      if (!vel) return null;
      const vx = vel.vx;
      const vy = vel.vy;
      const projX = x + vx * PREDICT_MS;
      const projY = y + vy * PREDICT_MS;

      let bestEdge = null;
      let bestSpeed = MIN_SPEED;

      const MAX_PREDICT_ZONE = 120;
      const nearLeft = x <= EDGE_MARGIN || (x <= MAX_PREDICT_ZONE && projX <= 0) || (isExit && (x <= EDGE_MARGIN * 2.5 || vx < 0));
      const nearRight = x >= vw - EDGE_MARGIN || (x >= vw - MAX_PREDICT_ZONE && projX >= vw) || (isExit && (x >= vw - EDGE_MARGIN * 2.5 || vx > 0));
      const nearTop = y <= EDGE_MARGIN || (y <= MAX_PREDICT_ZONE && projY <= 0) || (isExit && (y <= EDGE_MARGIN * 2.5 || vy < 0));
      const nearBottom = y >= vh - EDGE_MARGIN || (y >= vh - MAX_PREDICT_ZONE && projY >= vh) || (isExit && (y >= vh - EDGE_MARGIN * 2.5 || vy > 0));

      const leftSpeed = -Math.min(vx, vel.vxAvg, vel.vxLast);
      const rightSpeed = Math.max(vx, vel.vxAvg, vel.vxLast);
      const topSpeed = -Math.min(vy, vel.vyAvg, vel.vyLast);
      const bottomSpeed = Math.max(vy, vel.vyAvg, vel.vyLast);

      // For exit events where pointer vanished outward, require projected crossing near the wall
      const exitCrossLeft = !isExit || x <= 0 || projX <= EDGE_MARGIN;
      const exitCrossRight = !isExit || x >= vw || projX >= vw - EDGE_MARGIN;
      const exitCrossTop = !isExit || y <= 0 || projY <= EDGE_MARGIN;
      const exitCrossBottom = !isExit || y >= vh || projY >= vh - EDGE_MARGIN;

      if (nearLeft && exitCrossLeft && leftSpeed >= bestSpeed) { bestEdge = "left"; bestSpeed = leftSpeed; }
      if (nearRight && exitCrossRight && rightSpeed >= bestSpeed) { bestEdge = "right"; bestSpeed = rightSpeed; }
      if (nearTop && exitCrossTop && topSpeed >= bestSpeed) { bestEdge = "top"; bestSpeed = topSpeed; }
      if (nearBottom && exitCrossBottom && bottomSpeed >= bestSpeed) { bestEdge = "bottom"; bestSpeed = bottomSpeed; }

      return bestEdge ? { edge: bestEdge, speed: bestSpeed } : null;
    }

    function stepGlow() {
      // Tight lerp for rendered duck cursor so clicking feels exact
      dx += (tx - dx) * DUCK_LERP;
      dy += (ty - dy) * DUCK_LERP;
      if (Math.abs(tx - dx) < 0.15) dx = tx;
      if (Math.abs(ty - dy) < 0.15) dy = ty;
      duck.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;

      // Softer lerp for halo & comet trail
      gx += (tx - gx) * 0.24;
      gy += (ty - gy) * 0.24;
      glow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
      let moving = dx !== tx || dy !== ty || Math.abs(tx - gx) > 0.3 || Math.abs(ty - gy) > 0.3;

      for (let i = 0; i < trailDots.length; i++) {
        const d = trailDots[i];
        const prevX = i === 0 ? gx : trailDots[i - 1].x;
        const prevY = i === 0 ? gy : trailDots[i - 1].y;
        d.x += (prevX - d.x) * d.ease;
        d.y += (prevY - d.y) * d.ease;
        d.el.style.transform = `translate3d(${d.x.toFixed(1)}px, ${d.y.toFixed(1)}px, 0) scale(${d.scale})`;
        if (Math.abs(prevX - d.x) > 0.35 || Math.abs(prevY - d.y) > 0.35) moving = true;
      }

      if (moving) {
        glowRaf = window.requestAnimationFrame(stepGlow);
      } else {
        glowRaf = 0;
      }
    }

    function processPoint(x, y, t, isExit) {
      recordSample(x, y, t);
      const vel = getVelocity();
      const hit = detectEdgeHit(x, y, vel, isExit);
      if (hit) triggerWallBounce(hit.edge, x, y, hit.speed);
    }

    function handleMove(e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      if (!bounceEnabled) return;
      pointerInside = true;
      const now = performance.now();
      const coalesced = typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : null;
      if (coalesced && coalesced.length > 0) {
        for (let i = 0; i < coalesced.length; i++) {
          const ce = coalesced[i];
          const ct = (typeof ce.timeStamp === "number" && ce.timeStamp > 0) ? ce.timeStamp : now;
          processPoint(ce.clientX, ce.clientY, ct, false);
        }
      } else {
        const et = (typeof e.timeStamp === "number" && e.timeStamp > 0) ? e.timeStamp : now;
        processPoint(e.clientX, e.clientY, et, false);
      }

      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = 0;
      }
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        dx = tx;
        dy = ty;
        gx = tx;
        gy = ty;
        duck.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        for (let i = 0; i < trailDots.length; i++) {
          trailDots[i].x = tx;
          trailDots[i].y = ty;
        }
        visible = true;
        setOpacityAll("1");
      }
      if (!glowRaf) glowRaf = window.requestAnimationFrame(stepGlow);
    }

    function handleExit(e) {
      if (e.pointerType && e.pointerType !== "mouse") return;
      if (!bounceEnabled) return;
      pointerInside = false;
      const last = samples.length > 0 ? samples[samples.length - 1] : { x: e.clientX, y: e.clientY };
      const now = performance.now();
      const ex = (typeof e.clientX === "number" && (e.clientX <= 0 || e.clientX >= vw)) ? e.clientX : last.x;
      const ey = (typeof e.clientY === "number" && (e.clientY <= 0 || e.clientY >= vh)) ? e.clientY : last.y;
      const et = (typeof e.timeStamp === "number" && e.timeStamp > 0) ? e.timeStamp : now;
      tx = clamp(ex, 0, vw);
      ty = clamp(ey, 0, vh);
      dx = tx;
      dy = ty;
      duck.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      processPoint(ex, ey, et, true);

      const isBouncingNow = glow.classList.contains("is-bouncing") || restartRaf !== 0;
      if (!isBouncingNow) {
        visible = false;
        setOpacityAll("0");
        samples = [];
      } else {
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = window.setTimeout(() => {
          samples = [];
          hideTimer = 0;
        }, BOUNCE_MS);
      }
    }

    document.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerleave", handleExit, { passive: true });
    document.addEventListener("mouseout", (e) => {
      if (!e.relatedTarget && !e.toElement) handleExit(e);
    }, { passive: true });
  }

  applyLang();
})();
