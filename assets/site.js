(() => {
  const DEFAULT_LANG = "en";
  let lang = localStorage.getItem("lang") === "fa" ? "fa" : DEFAULT_LANG;

  const langBtn = document.getElementById("langBtn");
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
            ? "حروف چسبان، نیم‌فاصله و ترتیب فارسی/انگلیسی مرتب شد (نمایش شبیه‌سازی‌شده از خروجی SubHardener)."
            : "Connected shaping, ZWNJ, and mixed Persian/English order (browser preview of SubHardener's output).")
        : (lang === "fa"
            ? "نمای خراب رایج در پلیرهایی که متن راست‌به‌چپ و حروف فارسی را بد نمایش می‌دهند."
            : "Typical broken preview in players that handle Persian RTL and shaping badly.");
    }
    sampleBtns.forEach((b, i) => b.classList.toggle("active", i === sampleIdx));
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
    }
    localStorage.setItem("lang", lang);
    updateDemoUI();
  }

  if (langBtn) {
    langBtn.addEventListener("click", () => {
      lang = lang === "fa" ? "en" : "fa";
      applyLang();
    });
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

  // Live telemetry clocks
  const londonEl = document.getElementById("londonClock");
  const tehranEl = document.getElementById("tehranClock");
  function updateClocks() {
    if (!londonEl && !tehranEl) return;
    try {
      const fmt = (tz) =>
        new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(new Date());
      if (londonEl) londonEl.textContent = fmt("Europe/London");
      if (tehranEl) tehranEl.textContent = fmt("Asia/Tehran");
    } catch {}
  }
  updateClocks();
  setInterval(updateClocks, 30000);

  // Two-layer parallax starfield (~36–44 refined stars) + subtle shooting star every 8–12s
  const canvas = document.getElementById("stars");
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let stars = [];
    let targetMx = 0;
    let targetMy = 0;
    let mx = 0;
    let my = 0;
    let meteor = null;
    let nextMeteorAt = performance.now() + 4500 + Math.random() * 4500;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(44, Math.max(36, Math.floor((canvas.width * canvas.height) / 28000)));
      stars = Array.from({ length: count }, (_, idx) => {
        const near = idx % 3 === 0;
        return {
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          s: near ? (Math.random() > 0.6 ? 2.2 : 1.7) : (Math.random() > 0.7 ? 1.3 : 1.0),
          depth: near ? 1.0 : 0.38,
          p: Math.random() * Math.PI * 2,
          v: near ? (Math.random() * 0.025 + 0.012) : (Math.random() * 0.01 + 0.004),
          base: near ? (Math.random() * 0.16 + 0.22) : (Math.random() * 0.11 + 0.10),
          mars: Math.random() > 0.66
        };
      });
      if (reduced) draw(0);
    }

    function spawnMeteor(now) {
      const w = canvas.width;
      const h = canvas.height;
      const startX = Math.random() * w * 0.55;
      const startY = Math.random() * h * 0.32;
      const speed = 10 + Math.random() * 4;
      const angle = (18 + Math.random() * 14) * (Math.PI / 180);
      meteor = {
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 75 + Math.random() * 35,
        born: now,
        life: 620
      };
    }

    function draw(t) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!reduced) {
        mx += (targetMx - mx) * 0.06;
        my += (targetMy - my) * 0.06;
      }

      for (const o of stars) {
        if (!reduced) {
          o.y += o.v;
          if (o.y > canvas.height + 6) o.y = -6;
        }
        const alpha = reduced
          ? o.base + 0.06
          : o.base + (o.depth > 0.7 ? 0.22 : 0.12) * Math.abs(Math.sin(t / 2300 + o.p));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = o.mars ? "#ffb25e" : "#dce6ff";
        const px = Math.round(o.x + mx * o.depth * 14);
        const py = Math.round(o.y + my * o.depth * 11);
        ctx.fillRect(px, py, o.s, o.s);
      }

      if (!reduced) {
        if (!meteor && t >= nextMeteorAt) {
          spawnMeteor(t);
          nextMeteorAt = t + 8000 + Math.random() * 4000;
        }
        if (meteor) {
          const age = t - meteor.born;
          if (age >= meteor.life) {
            meteor = null;
          } else {
            const p = age / meteor.life;
            const alpha = Math.sin(p * Math.PI) * 0.78;
            meteor.x += meteor.vx;
            meteor.y += meteor.vy;
            const mag = Math.hypot(meteor.vx, meteor.vy);
            const tx = meteor.x - (meteor.vx / mag) * meteor.len;
            const ty = meteor.y - (meteor.vy / mag) * meteor.len;
            const grad = ctx.createLinearGradient(tx, ty, meteor.x, meteor.y);
            grad.addColorStop(0, "rgba(255, 139, 61, 0)");
            grad.addColorStop(0.7, "rgba(255, 182, 107, 0.7)");
            grad.addColorStop(1, "rgba(255, 248, 238, 1)");
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(meteor.x, meteor.y);
            ctx.stroke();
            ctx.fillStyle = "#fff8ee";
            ctx.beginPath();
            ctx.arc(meteor.x, meteor.y, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
      if (!reduced) requestAnimationFrame(draw);
    }

    window.addEventListener("pointermove", (e) => {
      if (reduced) return;
      targetMx = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMy = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
    window.addEventListener("resize", resize);
    resize();
    if (!reduced) requestAnimationFrame(draw);
  }

  // Cosmic cursor spotlight on cards & micro star sparkles on hovered skill chips
  if (!reduced) {
    const spotlightCards = document.querySelectorAll(".hero, .project-card, .feature-item, .cross-link");
    spotlightCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(1)}px`);
        card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(1)}px`);
      }, { passive: true });
    });

    const sparkleSvg = '<svg viewBox="0 0 12 12" width="100%" height="100%" aria-hidden="true"><path d="M6 0l1.4 4.6L12 6l-4.6 1.4L6 12 4.6 7.4 0 6l4.6-1.4z" fill="currentColor"/></svg>';
    document.querySelectorAll(".chips .chip").forEach((chip) => {
      chip.addEventListener("pointerenter", () => {
        const r = chip.getBoundingClientRect();
        const count = 3 + Math.floor(Math.random() * 3); // 3–5 micro stars
        const colors = ["#fff4dc", "#ffb66b", "#ff8b3d", "#9edbff"];
        for (let i = 0; i < count; i++) {
          const sp = document.createElement("span");
          sp.className = "star-sparkle";
          sp.innerHTML = sparkleSvg;
          sp.style.color = colors[i % colors.length];
          const edgeX = r.left + Math.random() * r.width;
          const edgeY = i % 2 === 0 ? r.top - 4 : r.bottom - 5;
          sp.style.left = Math.round(edgeX) + "px";
          sp.style.top = Math.round(edgeY) + "px";
          document.body.appendChild(sp);
          const dx = (Math.random() - 0.5) * 26;
          const dy = (i % 2 === 0 ? -1 : 1) * (10 + Math.random() * 14);
          const dur = 520 + Math.random() * 240;
          if (sp.animate) {
            sp.animate([
              { transform: "translate(0,0) scale(0.4) rotate(0deg)", opacity: 0 },
              { transform: `translate(${(dx * 0.45).toFixed(1)}px, ${(dy * 0.45).toFixed(1)}px) scale(1.1) rotate(30deg)`, opacity: 1, offset: 0.35 },
              { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(0.2) rotate(75deg)`, opacity: 0 }
            ], { duration: dur, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" });
          }
          setTimeout(() => sp.remove(), dur + 60);
        }
      });
    });
  }

  // Interactive Mars Orbit Stage inside the Hero card (no fixed margin toys)
  const orbitStage = document.getElementById("orbitStage");
  const orbitRocket = document.getElementById("orbitRocket");
  const orbitDuck = document.getElementById("orbitDuck");
  const orbitFlag = document.getElementById("orbitFlag");
  const orbitTip = document.getElementById("orbitTip");
  const orbitPuff = document.getElementById("orbitPuff");

  if (orbitStage && orbitRocket && orbitDuck) {
    let rocketLanded = false;
    let flagRaised = false;
    let tipTimer = null;
    let duckAngle = -0.8;
    let rocketAngle = 2.4;
    let lastT = performance.now();

    // Smooth current positions (center of Mars is 160, 138; r = 46 -> top rim y = 92)
    let rx = 74, ry = 122, rRot = 0;
    let dx = 236, dy = 96;

    function showOrbitTip(msg, ms) {
      if (!orbitTip) return;
      orbitTip.textContent = msg;
      orbitTip.classList.add("show");
      if (tipTimer) clearTimeout(tipTimer);
      tipTimer = setTimeout(() => orbitTip.classList.remove("show"), ms || 2400);
    }

    function spawnOrbitPuff(cx, cy) {
      if (reduced || !orbitPuff) return;
      for (let i = 0; i < 6; i++) {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        const ang = Math.PI + (i / 5) * Math.PI;
        c.setAttribute("cx", cx.toFixed(1));
        c.setAttribute("cy", cy.toFixed(1));
        c.setAttribute("r", (2.2 + (i % 2) * 1.1).toFixed(1));
        c.setAttribute("fill", i % 2 === 0 ? "#ffb66b" : "#ff8b3d");
        orbitPuff.appendChild(c);
        const tx = cx + Math.cos(ang) * (14 + (i % 3) * 5);
        const ty = cy + Math.sin(ang) * 4 - 4;
        if (c.animate) {
          c.animate([
            { opacity: 0.95, transform: "translate(0px, 0px) scale(1)" },
            { opacity: 0, transform: `translate(${(tx - cx).toFixed(1)}px, ${(ty - cy).toFixed(1)}px) scale(0.3)` }
          ], { duration: 480, easing: "ease-out", fill: "forwards" });
        }
        setTimeout(() => c.remove(), 520);
      }
    }

    function orbitCoords(angle, cx, cy, rxR, ryR, tiltDeg) {
      const rad = (tiltDeg * Math.PI) / 180;
      const lx = Math.cos(angle) * rxR;
      const ly = Math.sin(angle) * ryR;
      return {
        x: cx + lx * Math.cos(rad) - ly * Math.sin(rad),
        y: cy + lx * Math.sin(rad) + ly * Math.cos(rad)
      };
    }

    function placeActors(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;

      if (!reduced) {
        duckAngle += dt * 0.42;
        if (!rocketLanded) rocketAngle -= dt * 0.62;
      }

      const dPos = orbitCoords(duckAngle, 160, 136, 126, 44, -10);
      const bob = reduced ? 0 : Math.sin(now / 1100) * 2.5;
      dx = dPos.x;
      dy = dPos.y + bob;
      const dRot = reduced ? -6 : Math.sin(duckAngle) * 10;
      orbitDuck.setAttribute("transform", `translate(${dx.toFixed(1)}, ${dy.toFixed(1)}) rotate(${dRot.toFixed(1)})`);

      if (rocketLanded) {
        const targetX = 186;
        const targetY = 82;
        const prevDist = Math.hypot(targetX - rx, targetY - ry);
        rx += (targetX - rx) * (reduced ? 1 : 0.14);
        ry += (targetY - ry) * (reduced ? 1 : 0.14);
        rRot += (18 - rRot) * (reduced ? 1 : 0.14);
        if (prevDist > 2 && Math.hypot(targetX - rx, targetY - ry) <= 2) {
          orbitRocket.classList.remove("thrusting");
          spawnOrbitPuff(targetX - 3, targetY + 14);
        }
      } else {
        const rPos = orbitCoords(rocketAngle, 160, 136, 94, 30, 8);
        const tangent = Math.atan2(
          Math.cos(rocketAngle) * -30,
          Math.sin(rocketAngle) * 94
        ) * (180 / Math.PI) + 98;
        rx += (rPos.x - rx) * (reduced ? 1 : 0.14);
        ry += (rPos.y - ry) * (reduced ? 1 : 0.14);
        rRot = tangent * 0.18;
      }
      orbitRocket.setAttribute("transform", `translate(${rx.toFixed(1)}, ${ry.toFixed(1)}) rotate(${rRot.toFixed(1)})`);

      if (!reduced) requestAnimationFrame(placeActors);
    }

    function toggleRocket() {
      rocketLanded = !rocketLanded;
      orbitRocket.classList.add("thrusting");
      if (!rocketLanded) {
        spawnOrbitPuff(rx, ry + 14);
        setTimeout(() => { if (!rocketLanded) orbitRocket.classList.remove("thrusting"); }, 700);
        showOrbitTip(lang === "fa" ? "🚀 بازگشت به مدار" : "🚀 Back to orbit", 1900);
      } else {
        if (reduced) {
          orbitRocket.classList.remove("thrusting");
          placeActors(performance.now());
        }
        showOrbitTip(lang === "fa" ? "فرود آرام روی مریخ!" : "Touchdown on Mars!", 2100);
      }
    }

    function pokeDuck() {
      flagRaised = true;
      if (orbitFlag) orbitFlag.classList.add("raised");
      orbitDuck.classList.remove("flapping");
      void orbitDuck.getBoundingClientRect();
      orbitDuck.classList.add("flapping");
      setTimeout(() => orbitDuck.classList.remove("flapping"), 680);
      const lines = lang === "fa"
        ? ["کواک · تأیید شد", "مریخ رسماً کواک شد 🚩", "کواک · ۱۴ دقیقه تأخیر"]
        : ["quack · 14m delay", "planet quacked 🚩", "quack-approved"];
      showOrbitTip(lines[Math.floor(Math.random() * lines.length)], 2400);
    }

    orbitRocket.addEventListener("click", toggleRocket);
    orbitRocket.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleRocket(); }
    });
    orbitDuck.addEventListener("click", pokeDuck);
    orbitDuck.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pokeDuck(); }
    });

    placeActors(performance.now());
  }

  // Accessible screenshot lightbox with Prev/Next navigation & keyboard support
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
    lb.addEventListener("click", (e) => {
      if (e.target === lb) close();
    });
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

  // 1-click Copy command buttons
  const copyButtons = Array.from(document.querySelectorAll("[data-copy-cmd]"));
  function syncCopyLabels() {
    copyButtons.forEach((btn) => {
      if (!btn.classList.contains("copied")) {
        btn.textContent = lang === "fa" ? "کپی" : "Copy";
      }
    });
  }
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

  // Live GitHub Stars, total Release Downloads & Latest Tag (10-min sessionStorage cache, silent fallback)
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

    const payload = {
      ts: Date.now(),
      stars: repoData.stargazers_count,
      downloads,
      tag
    };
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
          if (stats.stars > 0) {
            items.push({ text: `★ ${numFmt.format(stats.stars)}`, title: "GitHub Stars" });
          }
          if (stats.downloads > 0) {
            items.push({ text: `↓ ${numFmt.format(stats.downloads)}`, title: "Total Release Downloads" });
          }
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

  if (langBtn) {
    langBtn.addEventListener("click", () => {
      setTimeout(syncCopyLabels, 0);
    });
  }

  syncCopyLabels();
  applyLang();
})();
