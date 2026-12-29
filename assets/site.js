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

  // Soft mouse cursor glow + beak-open active state (desktop fine pointer only)
  const finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    // Preload open-beak cursor variants so the first click swaps with zero flicker
    [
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
    document.body.appendChild(glow);
    let gx = -200, gy = -200, tx = -200, ty = -200, glowRaf = 0, visible = false;
    function stepGlow() {
      gx += (tx - gx) * 0.24;
      gy += (ty - gy) * 0.24;
      glow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
      if (Math.abs(tx - gx) > 0.3 || Math.abs(ty - gy) > 0.3) {
        glowRaf = window.requestAnimationFrame(stepGlow);
      } else {
        glowRaf = 0;
      }
    }
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        gx = tx;
        gy = ty;
        visible = true;
        glow.style.opacity = "1";
      }
      if (!glowRaf) glowRaf = window.requestAnimationFrame(stepGlow);
    }, { passive: true });
    document.addEventListener("pointerleave", () => {
      visible = false;
      glow.style.opacity = "0";
    });
  }

  applyLang();
})();
