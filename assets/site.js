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

  // 4 frameless colorful SVG toys + 5 physical interactions (docking on Mars, flight arc, wing flap, turbo flame)
  const toyLayer = document.getElementById("toyLayer");
  const toyDock = document.getElementById("toyDock");
  const resetToysBtn = document.getElementById("resetToysBtn");
  const comboBadge = document.getElementById("comboBadge");
  const muteToysBtn = document.getElementById("muteToysBtn");
  const telemetryBar = document.querySelector(".telemetry, .toy-strip");
  const wrapEl = document.querySelector(".wrap");

  const TOY_MARKUP = [
    `<button class="toy" type="button" data-toy="duck" aria-label="Astronaut duck" data-tip-en="quack · 14m delay" data-tip-fa="کواک · ۱۴ دقیقه تأخیر مریخ">
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="helmetGlow" cx="35%" cy="28%" r="65%">
            <stop offset="0%" stop-color="#d8f3ff" stop-opacity="0.48"/>
            <stop offset="55%" stop-color="#7cd4ff" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#38a6e8" stop-opacity="0.34"/>
          </radialGradient>
        </defs>
        <!-- Antenna -->
        <line x1="32" y1="7" x2="32" y2="12" stroke="#ffb66b" stroke-width="2" stroke-linecap="round"/>
        <circle cx="32" cy="5.5" r="2.6" fill="#ff7b29"/>
        <!-- Orange duck feet -->
        <path d="M23 54c-3.5 0-5.8 1.6-5.2 3.4 0.4 1.2 4 1.4 6.7 0.2L26.5 55z" fill="#ff8b3d" stroke="#d95f18" stroke-width="1"/>
        <path d="M41 54c3.5 0 5.8 1.6 5.2 3.4-0.4 1.2-4 1.4-6.7 0.2L37.5 55z" fill="#ff8b3d" stroke="#d95f18" stroke-width="1"/>
        <!-- Left & right flapping wings -->
        <g class="duck-wing-l">
          <path d="M20 39c-5.5 0.5-9.5 4.2-8.2 8.2 1 3 5.8 3.2 9.4 0.5" fill="#eef3fc" stroke="#b9c7df" stroke-width="1.4" stroke-linejoin="round"/>
        </g>
        <g class="duck-wing-r">
          <path d="M44 39c5.5 0.5 9.5 4.2 8.2 8.2-1 3-5.8 3.2-9.4 0.5" fill="#eef3fc" stroke="#b9c7df" stroke-width="1.4" stroke-linejoin="round"/>
        </g>
        <!-- Spacesuit torso -->
        <ellipse cx="32" cy="44" rx="13.5" ry="11.5" fill="#f7f9ff" stroke="#c3d0e6" stroke-width="1.5"/>
        <rect x="26.5" y="40.5" width="11" height="7" rx="2.5" fill="#182235" stroke="#ff8b3d" stroke-width="1.2"/>
        <circle cx="29.8" cy="44" r="1.3" fill="#3bd18f"/>
        <rect x="32.5" y="42.8" width="3.5" height="2.4" rx="0.8" fill="#ffb66b"/>
        <!-- Head inside helmet -->
        <circle cx="32" cy="25.5" r="10.2" fill="#ffffff" stroke="#d2dceb" stroke-width="1.2"/>
        <circle cx="28" cy="23.5" r="1.9" fill="#141c2d"/>
        <circle cx="28.6" cy="22.8" r="0.7" fill="#ffffff"/>
        <circle cx="36" cy="23.5" r="1.9" fill="#141c2d"/>
        <circle cx="36.6" cy="22.8" r="0.7" fill="#ffffff"/>
        <!-- Cute orange beak -->
        <ellipse cx="32" cy="28.3" rx="4.6" ry="2.6" fill="#ff8b3d" stroke="#d45e16" stroke-width="1"/>
        <path d="M28.3 28.4c2.4 1.1 5 1.1 7.4 0" stroke="#c95210" stroke-width="0.9" stroke-linecap="round"/>
        <!-- Translucent glass bubble helmet -->
        <circle cx="32" cy="25.5" r="15" fill="url(#helmetGlow)" stroke="#9edbff" stroke-width="1.8"/>
        <path d="M21 20.5a11.5 11.5 0 0 1 8.5-7" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.78"/>
        <circle cx="23.5" cy="14.5" r="1.5" fill="#ffffff" opacity="0.85"/>
        <!-- Helmet collar ring -->
        <rect x="20" y="34.5" width="24" height="4.2" rx="2.1" fill="#ff8b3d" stroke="#ffd2a6" stroke-width="1"/>
      </svg>
    </button>`,
    `<button class="toy" type="button" data-toy="rocket" aria-label="Mars rocket" data-tip-en="orbit steady · drag to Mars!" data-tip-fa="مدار ثابت · بکش روی مریخ!">
      <svg viewBox="0 0 60 72" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="rocketHull" x1="18" y1="12" x2="42" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="55%" stop-color="#dce4f2"/>
            <stop offset="100%" stop-color="#9aa8c4"/>
          </linearGradient>
          <radialGradient id="portholeBlue" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#9be7ff"/>
            <stop offset="55%" stop-color="#2ea8f0"/>
            <stop offset="100%" stop-color="#0f4c81"/>
          </radialGradient>
        </defs>
        <!-- Thruster flame (normal + fueled blue-orange turbo) -->
        <g class="rocket-flame">
          <g class="flame-normal">
            <path d="M22.5 51c1.2 9.5 4.8 14.5 7.5 18 2.7-3.5 6.3-8.5 7.5-18z" fill="#ff6b1a"/>
            <path d="M25.5 51c0.8 6 2.8 9.2 4.5 11.8 1.7-2.6 3.7-5.8 4.5-11.8z" fill="#ffd15c"/>
          </g>
          <g class="flame-turbo">
            <path d="M20.5 51c1.5 12.5 6 17.5 9.5 21.5 3.5-4 8-9 9.5-21.5z" fill="#ff7b24"/>
            <path d="M23.5 51c1.1 9.5 4.2 13.5 6.5 16.5 2.3-3 5.4-7 6.5-16.5z" fill="#3cc4ff"/>
            <path d="M26.5 51c0.6 5.5 2 8.2 3.5 10.5 1.5-2.3 2.9-5 3.5-10.5z" fill="#e8fbff"/>
          </g>
        </g>
        <!-- Orange side fins -->
        <path d="M20 35L9 47.5 13 52l9-4.5z" fill="#ff6e2a" stroke="#ffb66b" stroke-width="1" stroke-linejoin="round"/>
        <path d="M40 35l11 12.5L47 52l-9-4.5z" fill="#ff6e2a" stroke="#ffb66b" stroke-width="1" stroke-linejoin="round"/>
        <!-- Center fin -->
        <path d="M28 40h4v12l-2 2-2-2z" fill="#e05618"/>
        <!-- Main rocket hull -->
        <path d="M30 6c9 9.5 12.5 20.5 12.5 33v9.5c0 1.4-1.1 2.5-2.5 2.5H20c-1.4 0-2.5-1.1-2.5-2.5V39C17.5 26.5 21 15.5 30 6z" fill="url(#rocketHull)" stroke="#f0f4ff" stroke-width="1.2"/>
        <!-- Red-orange nose cone -->
        <path d="M30 6c-4.2 4.4-7 9-8.8 14h17.6C37 15 34.2 10.4 30 6z" fill="#ff6a26"/>
        <!-- Hull stripe -->
        <rect x="17.8" y="42.5" width="24.4" height="3.2" fill="#ff8b3d"/>
        <!-- Glowing blue window -->
        <circle cx="30" cy="29.5" r="6.6" fill="#465573" stroke="#cfd8ea" stroke-width="1.4"/>
        <circle cx="30" cy="29.5" r="4.8" fill="url(#portholeBlue)"/>
        <path d="M27.6 27.6a3 3 0 0 1 2.7-1.2" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>
        <!-- Nozzle -->
        <rect x="23" y="48.5" width="14" height="4" rx="1.5" fill="#2d384f" stroke="#7d8ca8" stroke-width="1"/>
      </svg>
    </button>`,
    `<button class="toy" type="button" data-toy="coffee" aria-label="Space coffee mug" data-tip-en="coffee > latency" data-tip-fa="مشکل اصلی قهوه‌ست">
      <svg viewBox="0 0 58 58" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="mugGrad" x1="12" y1="22" x2="42" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#2c374f"/>
            <stop offset="100%" stop-color="#131926"/>
          </linearGradient>
        </defs>
        <!-- 3 animated white steam curls -->
        <path class="steam" d="M20 20c0-3.2 3-4.2 3-7.5 0-2-1.4-2.8-2.2-4" stroke="#f4f8ff" stroke-width="2" stroke-linecap="round"/>
        <path class="steam steam-2" d="M28 19.5c0-3.5 3.2-4.8 3.2-8.2 0-2.2-1.6-3-2.5-4.3" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/>
        <path class="steam steam-3" d="M36 20c0-3 2.8-4 2.8-7.2 0-1.8-1.2-2.6-2-3.8" stroke="#dce7fa" stroke-width="1.9" stroke-linecap="round"/>
        <!-- Mug handle -->
        <path d="M40.5 26.5h4.5a6 6 0 0 1 0 12h-4.5" stroke="#53658a" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M40.5 26.5h4.5a6 6 0 0 1 0 12h-4.5" stroke="#242e45" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Mug body -->
        <path d="M13 23h28v17a9 9 0 0 1-9 9H22a9 9 0 0 1-9-9V23z" fill="url(#mugGrad)" stroke="#5b6d91" stroke-width="1.4"/>
        <!-- Rich coffee rim -->
        <ellipse cx="27" cy="23" rx="14" ry="3.8" fill="#4a2614" stroke="#a6b6d4" stroke-width="1.3"/>
        <ellipse cx="27" cy="23.4" rx="11" ry="2.2" fill="#6b3419"/>
        <!-- Orange accent stripe & emblem -->
        <path d="M13.5 33h27v4.5h-27z" fill="#ff8b3d" opacity="0.92"/>
        <circle cx="27" cy="35.3" r="4.8" fill="#141c2d" stroke="#ffd2a6" stroke-width="1.2"/>
        <circle cx="26.1" cy="34.5" r="1.1" fill="#ffb66b"/>
        <path d="M25.5 36.7c1 .6 2.5.6 3.5 0" stroke="#ff8b3d" stroke-width="1.1" stroke-linecap="round"/>
        <!-- Subtle ceramic gloss -->
        <path d="M16.5 27v11" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.16"/>
      </svg>
    </button>`,
    `<button class="toy" type="button" data-toy="mars" aria-label="Mini Mars planet" data-tip-en="mars · awaiting quack" data-tip-fa="مریخ · منتظر کواک">
      <svg viewBox="0 0 74 74" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="marsSphere" cx="34%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#ffaa66"/>
            <stop offset="42%" stop-color="#e35b2c"/>
            <stop offset="82%" stop-color="#9e2f16"/>
            <stop offset="100%" stop-color="#5c170b"/>
          </radialGradient>
          <radialGradient id="marsHalo" cx="50%" cy="50%" r="50%">
            <stop offset="68%" stop-color="#ff8b3d" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#ff8b3d" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- Soft atmosphere glow -->
        <circle cx="37" cy="40" r="32" fill="url(#marsHalo)"/>
        <!-- Hidden orange flag on Mars north pole -->
        <g class="mars-flag">
          <line x1="37" y1="20" x2="37" y2="6" stroke="#f0f4ff" stroke-width="2" stroke-linecap="round"/>
          <path d="M37 7l12.5 4.2L37 15.2z" fill="#ff8b3d" stroke="#ffd6ab" stroke-width="1" stroke-linejoin="round"/>
          <circle cx="37" cy="5.5" r="1.4" fill="#ffb66b"/>
        </g>
        <!-- Back orbit ring -->
        <path d="M8 44c2-8 16-12 29-12s27 4 29 12" transform="rotate(-14 37 40)" stroke="#ffb66b" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round"/>
        <!-- Main planet sphere -->
        <circle cx="37" cy="40" r="22" fill="url(#marsSphere)" stroke="#ff9f5e" stroke-opacity="0.55" stroke-width="1.2"/>
        <!-- Subtle surface bands & craters -->
        <path d="M18 35c7 3.5 19 4 36-2" stroke="#b53b1b" stroke-width="2.6" opacity="0.45" stroke-linecap="round"/>
        <path d="M22 48c9 3 18 2 28-3" stroke="#7d2310" stroke-width="2.4" opacity="0.42" stroke-linecap="round"/>
        <circle cx="28" cy="34" r="4.1" fill="#c74721" opacity="0.72"/>
        <circle cx="28.7" cy="34.5" r="2.7" fill="#8f2912" opacity="0.55"/>
        <circle cx="45" cy="46" r="3.4" fill="#a83416" opacity="0.65"/>
        <circle cx="40.5" cy="29.5" r="2.1" fill="#ffc285" opacity="0.42"/>
        <circle cx="25" cy="47" r="1.9" fill="#82220e" opacity="0.5"/>
        <!-- Front orbit ring highlight -->
        <path d="M11 40c2 8 15 12 26 12s24-4 26-12" transform="rotate(-14 37 40)" stroke="#ffd2a6" stroke-opacity="0.48" stroke-width="1.6" stroke-linecap="round"/>
      </svg>
    </button>`
  ].join("");

  if (toyLayer) {
    toyLayer.innerHTML = TOY_MARKUP;
  }

  const toyEls = Array.from(document.querySelectorAll(".toy[data-toy]"));

  if (toyLayer && toyEls.length > 0) {
    const COMBO_KEYS = ["rocket+mars", "duck+mars", "duck+rocket", "duck+coffee", "coffee+rocket"];
    const STORE_COMBOS = "mars_duck_combos";
    const STORE_MUTED = "mars_toys_muted";
    const COMBO_DIST = 72;

    const SIZES = {
      duck: { w: 62, h: 62 },
      rocket: { w: 60, h: 70 },
      coffee: { w: 58, h: 58 },
      mars: { w: 74, h: 74 }
    };

    let discovered = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_COMBOS) || "[]");
      if (Array.isArray(saved)) saved.forEach((k) => { if (COMBO_KEYS.includes(k)) discovered.add(k); });
    } catch {}

    let muted = localStorage.getItem(STORE_MUTED) === "1";
    let audioCtx = null;

    function syncMuteBtn() {
      if (!muteToysBtn) return;
      muteToysBtn.textContent = muted ? "🔇" : "🔊";
      muteToysBtn.setAttribute("aria-pressed", muted ? "true" : "false");
      muteToysBtn.title = muted
        ? (lang === "fa" ? "روشن کردن صدای کواک" : "Unmute quack sound")
        : (lang === "fa" ? "بی‌صدا کردن کواک" : "Mute quack sound");
    }

    function playTone(type) {
      if (muted) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === "suspended") audioCtx.resume();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.value = 3.2;

        if (type === "combo") {
          osc.type = "triangle";
          filter.frequency.setValueAtTime(900, now);
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(780, now + 0.09);
          osc.frequency.exponentialRampToValueAtTime(1040, now + 0.18);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.055, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
          osc.start(now); osc.stop(now + 0.25);
        } else {
          osc.type = "sawtooth";
          filter.frequency.setValueAtTime(1100, now);
          filter.frequency.exponentialRampToValueAtTime(520, now + 0.13);
          osc.frequency.setValueAtTime(560, now);
          osc.frequency.exponentialRampToValueAtTime(340, now + 0.07);
          osc.frequency.exponentialRampToValueAtTime(420, now + 0.13);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
          osc.start(now); osc.stop(now + 0.16);
        }
      } catch {}
    }

    const tip = document.createElement("div");
    tip.className = "toy-tip";
    tip.setAttribute("role", "status");
    document.body.appendChild(tip);
    let tipTimer = null;

    function showTipAt(x, y, text, isCombo, duration) {
      if (!text) return;
      tip.textContent = text;
      tip.classList.toggle("combo", Boolean(isCombo));
      tip.classList.add("show");
      const tw = tip.offsetWidth || 160;
      const th = tip.offsetHeight || 30;
      const tx = Math.max(10, Math.min(window.innerWidth - tw - 10, x - tw / 2));
      let ty = y - th - 12;
      if (ty < 10) ty = y + 76;
      ty = Math.max(10, Math.min(window.innerHeight - th - 10, ty));
      tip.style.left = Math.round(tx) + "px";
      tip.style.top = Math.round(ty) + "px";
      if (tipTimer) clearTimeout(tipTimer);
      tipTimer = setTimeout(() => tip.classList.remove("show"), duration || 2200);
    }

    function showTip(item, textOverride, isCombo, duration) {
      const r = item.el.getBoundingClientRect();
      const text = textOverride || (lang === "fa" ? item.el.dataset.tipFa : item.el.dataset.tipEn);
      showTipAt(r.left + r.width / 2, r.top, text, isCombo, duration);
    }

    function spawnSparks(cx, cy, count, palette) {
      if (reduced) return;
      const colors = palette || ["#ff8b3d", "#ffb66b", "#ffe3bf", "#3bd18f"];
      for (let i = 0; i < count; i++) {
        const sp = document.createElement("span");
        sp.className = "toy-spark";
        sp.style.left = Math.round(cx) + "px";
        sp.style.top = Math.round(cy) + "px";
        sp.style.background = colors[i % colors.length];
        document.body.appendChild(sp);
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 24 + Math.random() * 44;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        const dur = 480 + Math.random() * 240;
        if (sp.animate) {
          sp.animate([
            { transform: "translate(0,0) scale(1)", opacity: 1 },
            { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(0.35)`, opacity: 0 }
          ], { duration: dur, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" });
        }
        setTimeout(() => sp.remove(), dur + 60);
      }
    }

    function syncBadge() {
      if (!comboBadge) return;
      comboBadge.textContent = `🦆 ${discovered.size}/5`;
      comboBadge.classList.toggle("complete", discovered.size === 5);
      comboBadge.title = lang === "fa"
        ? "آبجکت‌ها را روی هم بکش و ترکیب کن!"
        : "Drag toys onto each other to combine";
    }

    function canFloatInMargins() {
      const vw = window.innerWidth;
      if (!wrapEl || vw < 1200) return false;
      const wr = wrapEl.getBoundingClientRect();
      return wr.left >= 102 && (vw - wr.right) >= 102;
    }

    function homePos(id) {
      const vw = window.innerWidth;
      const sz = SIZES[id] || { w: 60, h: 60 };
      const wr = wrapEl ? wrapEl.getBoundingClientRect() : { left: 160, right: vw - 160 };
      const leftCenter = wr.left / 2;
      const rightCenter = wr.right + (vw - wr.right) / 2;
      const leftX = Math.max(12, Math.round(leftCenter - sz.w / 2));
      const rightX = Math.min(vw - sz.w - 12, Math.round(rightCenter - sz.w / 2));
      if (id === "duck") return { x: rightX, y: 112 };
      if (id === "coffee") return { x: rightX, y: 248 };
      if (id === "rocket") return { x: leftX, y: 108 };
      return { x: leftX, y: 256 }; // mars
    }

    const toys = toyEls.map((el, i) => ({
      el,
      id: el.dataset.toy,
      w: (SIZES[el.dataset.toy] || { w: 60 }).w,
      h: (SIZES[el.dataset.toy] || { h: 60 }).h,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      phase: i * 1.6,
      moved: false,
      docked: false,
      dockedToMars: false,
      marsOffX: 0,
      marsOffY: 0,
      dragging: false,
      resetting: false,
      flying: false,
      tx: 0,
      ty: 0
    }));

    const byId = (id) => toys.find((t) => t.id === id);

    const marsToy = byId("mars");
    if (marsToy && discovered.has("duck+mars")) {
      marsToy.el.classList.add("mars-claimed");
    }

    function applyTransform(item, t) {
      if (item.docked) {
        item.el.style.transform = "";
        return;
      }
      const bob = (!reduced && !item.dragging && !item.resetting && !item.flying && !item.dockedToMars)
        ? Math.sin(t / 1700 + item.phase) * (item.id === "rocket" ? 3.8 : 2.5)
        : 0;
      const idleRot = (!reduced && !item.dragging && !item.resetting && !item.flying && !item.dockedToMars && item.id === "rocket")
        ? Math.sin(t / 2600 + item.phase) * 3.2
        : 0;
      item.el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${(item.y + bob).toFixed(1)}px, 0) rotate(${(item.rot + idleRot).toFixed(1)}deg)`;
    }

    function syncMarsPassengers(t) {
      if (!marsToy || marsToy.docked) return;
      const marsBob = (!reduced && !marsToy.dragging && !marsToy.resetting && !marsToy.flying)
        ? Math.sin(t / 1700 + marsToy.phase) * 2.5
        : 0;
      for (const p of toys) {
        if (!p.dockedToMars || p.dragging || p.flying) continue;
        p.x = marsToy.x + p.marsOffX;
        p.y = marsToy.y + marsBob + p.marsOffY;
        p.rot = 0;
        p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(0deg)`;
      }
    }

    function dockItem(item) {
      item.docked = true;
      item.dockedToMars = false;
      item.moved = false;
      item.resetting = false;
      item.flying = false;
      item.vx = 0;
      item.vy = 0;
      item.rot = 0;
      item.el.classList.add("docked");
      item.el.style.transform = "";
      if (toyDock) toyDock.appendChild(item.el);
    }

    function floatItemAt(item, x, y) {
      item.docked = false;
      item.el.classList.remove("docked");
      toyLayer.appendChild(item.el);
      item.x = x;
      item.y = y;
      applyTransform(item, performance.now());
    }

    function layoutToys(forceReset) {
      const marginMode = canFloatInMargins();
      if (toyDock) toyDock.classList.toggle("visible", !marginMode);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      for (const item of toys) {
        if (!marginMode && (forceReset || !item.moved)) {
          dockItem(item);
        } else if (marginMode && (forceReset || (!item.moved && item.docked))) {
          const hp = homePos(item.id);
          item.vx = 0;
          item.vy = 0;
          item.rot = 0;
          item.moved = false;
          item.dockedToMars = false;
          item.resetting = false;
          item.flying = false;
          floatItemAt(item, hp.x, hp.y);
        } else if (!item.docked && !item.dockedToMars) {
          item.x = Math.max(8, Math.min(vw - item.w - 8, item.x));
          item.y = Math.max(8, Math.min(vh - item.h - 8, item.y));
          applyTransform(item, performance.now());
        }
      }
      syncMarsPassengers(performance.now());
    }

    function getCenter(item) {
      if (item.docked) {
        const r = item.el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
      return { x: item.x + item.w / 2, y: item.y + item.h / 2 };
    }

    function findComboPair(a, b) {
      const key1 = `${a}+${b}`;
      const key2 = `${b}+${a}`;
      if (COMBO_KEYS.includes(key1)) return key1;
      if (COMBO_KEYS.includes(key2)) return key2;
      return null;
    }

    function findNearestTarget(dragged) {
      const c1 = getCenter(dragged);
      let best = null;
      let bestDist = COMBO_DIST;
      for (const other of toys) {
        if (other === dragged) continue;
        if (!findComboPair(dragged.id, other.id)) continue;
        const c2 = getCenter(other);
        const d = Math.hypot(c1.x - c2.x, c1.y - c2.y);
        if (d < bestDist) {
          bestDist = d;
          best = other;
        }
      }
      return best;
    }

    function dockOnMars(passenger) {
      if (!marsToy) return;
      if (marsToy.docked) {
        const mr = marsToy.el.getBoundingClientRect();
        floatItemAt(marsToy, Math.max(12, Math.min(window.innerWidth - marsToy.w - 12, mr.left)), Math.max(72, mr.top));
      }
      if (passenger.docked) {
        const pr = passenger.el.getBoundingClientRect();
        floatItemAt(passenger, pr.left, pr.top);
      }
      passenger.vx = 0;
      passenger.vy = 0;
      passenger.rot = 0;
      passenger.moved = true;
      passenger.dockedToMars = true;
      if (passenger.id === "rocket") {
        const duckOnMars = byId("duck")?.dockedToMars;
        passenger.marsOffX = duckOnMars ? 18 : 7;
        passenger.marsOffY = -36;
        passenger.el.classList.add("flame-on");
        setTimeout(() => passenger.el.classList.remove("flame-on"), 850);
      } else if (passenger.id === "duck") {
        const rocketOnMars = byId("rocket")?.dockedToMars;
        passenger.marsOffX = rocketOnMars ? -20 : 6;
        passenger.marsOffY = rocketOnMars ? -30 : -34;
        passenger.el.classList.remove("wing-flap");
        void passenger.el.offsetWidth;
        passenger.el.classList.add("wing-flap");
        setTimeout(() => passenger.el.classList.remove("wing-flap"), 750);
      }
      syncMarsPassengers(performance.now());
      spawnSparks(marsToy.x + marsToy.w / 2, marsToy.y + 18, 10, ["#ff8b3d", "#ffb66b", "#d95f18", "#ffe3bf"]);
    }

    function runLaunchArc(duck, rocket) {
      if (reduced) return;
      duck.dockedToMars = false;
      rocket.dockedToMars = false;
      if (duck.docked) {
        const dr = duck.el.getBoundingClientRect();
        floatItemAt(duck, dr.left, dr.top);
      }
      if (rocket.docked) {
        const rr = rocket.el.getBoundingClientRect();
        floatItemAt(rocket, rr.left, rr.top);
      }
      const startRx = rocket.x;
      const startRy = rocket.y;
      const vw = window.innerWidth;
      const marsCenter = marsToy ? getCenter(marsToy) : { x: vw * 0.25, y: 260 };
      const targetX = marsToy && !marsToy.docked ? marsToy.x + 8 : Math.max(80, Math.min(vw - 140, vw * 0.35));
      const targetY = marsToy && !marsToy.docked ? marsToy.y - 36 : Math.max(60, marsCenter.y - 90);
      const peakY = Math.max(20, Math.min(startRy, targetY) - 140);
      const ctrlX = (startRx + targetX) / 2 + 80;
      const t0 = performance.now();
      const dur = 1350;
      rocket.flying = true;
      duck.flying = true;
      rocket.el.classList.add("flame-on");
      duck.el.classList.add("wing-flap");
      let lastTrail = 0;

      function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const inv = 1 - ease;
        const rx = inv * inv * startRx + 2 * inv * ease * ctrlX + ease * ease * targetX;
        const ry = inv * inv * startRy + 2 * inv * ease * peakY + ease * ease * targetY;
        rocket.x = Math.max(8, Math.min(vw - rocket.w - 8, rx));
        rocket.y = Math.max(8, ry);
        rocket.rot = Math.sin(p * Math.PI) * -28;
        duck.x = Math.max(8, Math.min(vw - duck.w - 8, rocket.x - 18));
        duck.y = Math.max(8, rocket.y + 4);
        duck.rot = rocket.rot * 0.5;
        applyTransform(rocket, now);
        applyTransform(duck, now);
        if (now - lastTrail > 55 && p < 0.94) {
          lastTrail = now;
          const dot = document.createElement("span");
          dot.className = "toy-trail";
          dot.style.left = Math.round(rocket.x + rocket.w / 2) + "px";
          dot.style.top = Math.round(rocket.y + rocket.h - 10) + "px";
          dot.style.background = rocket.el.classList.contains("rocket-fueled") ? "#3cc4ff" : "#ff8b3d";
          document.body.appendChild(dot);
          requestAnimationFrame(() => { dot.style.opacity = "0"; });
          setTimeout(() => dot.remove(), 480);
        }
        if (p < 1) {
          requestAnimationFrame(tick);
        } else {
          rocket.rot = 0;
          duck.rot = 0;
          rocket.flying = false;
          duck.flying = false;
          rocket.el.classList.remove("flame-on");
          duck.el.classList.remove("wing-flap");
          if (canFloatInMargins()) {
            rocket.moved = true;
            duck.moved = true;
          } else {
            dockItem(rocket);
            dockItem(duck);
          }
        }
      }
      requestAnimationFrame(tick);
    }

    function runDuckBuzzLoop(duck) {
      duck.dockedToMars = false;
      duck.el.classList.remove("buzzing");
      void duck.el.offsetWidth;
      duck.el.classList.add("buzzing");
      if (reduced || duck.docked) {
        setTimeout(() => duck.el.classList.remove("buzzing"), 2800);
        return;
      }
      const cx = duck.x;
      const cy = duck.y;
      const radiusX = Math.min(82, Math.max(36, window.innerWidth * 0.08));
      const radiusY = 50;
      const t0 = performance.now();
      const dur = 1800;
      duck.flying = true;
      function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        const angle = p * Math.PI * 4;
        duck.x = Math.max(8, Math.min(window.innerWidth - duck.w - 8, cx + Math.sin(angle) * radiusX));
        duck.y = Math.max(8, Math.min(window.innerHeight - duck.h - 8, cy - (1 - Math.cos(angle)) * radiusY * 0.5));
        duck.rot = Math.cos(angle) * 20;
        applyTransform(duck, now);
        if (p < 1) {
          requestAnimationFrame(tick);
        } else {
          duck.x = cx;
          duck.y = cy;
          duck.rot = 0;
          duck.flying = false;
          duck.el.classList.remove("buzzing");
          applyTransform(duck, now);
        }
      }
      requestAnimationFrame(tick);
    }

    function triggerCombo(key, a, b) {
      const ca = getCenter(a);
      const cb = getCenter(b);
      const mx = (ca.x + cb.x) / 2;
      const my = (ca.y + cb.y) / 2;

      playTone("combo");

      const wasNew = !discovered.has(key);
      if (wasNew) {
        discovered.add(key);
        try { localStorage.setItem(STORE_COMBOS, JSON.stringify(Array.from(discovered))); } catch {}
        syncBadge();
      }

      let msg = "";
      if (key === "rocket+mars") {
        msg = lang === "fa"
          ? "فرود موفق روی مریخ! 🪐🚀"
          : "Touchdown on Mars! Docked.";
        const rocket = byId("rocket");
        if (rocket) dockOnMars(rocket);
      } else if (key === "duck+mars") {
        msg = lang === "fa"
          ? "مریخ رسماً کواک شد 🪐🚩"
          : "Planet officially quacked.";
        const duck = byId("duck");
        if (marsToy) marsToy.el.classList.add("mars-claimed");
        if (duck) dockOnMars(duck);
      } else if (key === "duck+rocket") {
        msg = lang === "fa"
          ? "کواک! خروج از مدار زمین 🦆🚀"
          : "Quack! Leaving Earth orbit.";
        spawnSparks(mx, my, 12);
        const duck = byId("duck");
        const rocket = byId("rocket");
        if (duck && rocket) runLaunchArc(duck, rocket);
      } else if (key === "duck+coffee") {
        msg = lang === "fa"
          ? "کواکِ سرعت نور! مشکل قهوه حل شد ⚡☕"
          : "QUACK OVERDRIVE! Coffee problem solved.";
        spawnSparks(mx, my, 12, ["#ffd15c", "#ff8b3d", "#fff6ed"]);
        const duck = byId("duck");
        if (duck) runDuckBuzzLoop(duck);
      } else if (key === "coffee+rocket") {
        msg = lang === "fa"
          ? "رله شارژ شد! تأخیر همچنان ۱۴ دقیقه 📡"
          : "Relay boosted! Latency still 14m.";
        spawnSparks(mx, my, 14, ["#3cc4ff", "#e8fbff", "#ff8b3d", "#3bd18f"]);
        const rocket = byId("rocket");
        if (rocket) {
          rocket.el.classList.add("rocket-fueled");
          setTimeout(() => rocket.el.classList.remove("rocket-fueled"), 5200);
        }
        if (telemetryBar) {
          telemetryBar.classList.remove("relay-boost");
          void telemetryBar.offsetWidth;
          telemetryBar.classList.add("relay-boost");
        }
      }

      showTipAt(mx, my - 16, msg, true, 3200);

      if (wasNew && discovered.size === 5) {
        setTimeout(() => {
          spawnSparks(window.innerWidth / 2, Math.min(260, window.innerHeight * 0.3), 18);
          showTipAt(
            window.innerWidth / 2,
            Math.min(180, window.innerHeight * 0.22),
            lang === "fa" ? "🏆 مهندس رسمی اردک مریخی" : "🏆 Certified Mars Duck",
            true,
            4000
          );
        }, 1450);
      }
    }

    function shortClick(item) {
      if (item.id === "duck") {
        playTone("quack");
        item.el.classList.remove("wing-flap");
        void item.el.offsetWidth;
        item.el.classList.add("wing-flap");
        setTimeout(() => item.el.classList.remove("wing-flap"), 700);
        const lines = lang === "fa"
          ? ["کواک · ۱۴ دقیقه تأخیر مریخ", "کواک · تأیید شد", "بررسی و تأیید توسط اردک"]
          : ["quack · 14m delay", "reviewed & quack-approved", "quack · confirmed"];
        showTip(item, lines[Math.floor(Math.random() * lines.length)], false, 2200);
        return;
      }
      if (item.id === "rocket") {
        item.el.classList.add("flame-on");
        setTimeout(() => item.el.classList.remove("flame-on"), 850);
      }
      if (item.id === "mars") {
        const claimed = discovered.has("duck+mars");
        const txt = claimed
          ? (lang === "fa" ? "مریخ رسماً کواک شد 🪐🚩" : "Planet officially quacked.")
          : (lang === "fa" ? "مریخ · منتظر کواک یا موشک!" : "mars · drop duck or rocket here!");
        showTip(item, txt, false, 2200);
        return;
      }
      showTip(item, null, false, 2200);
    }

    let currentTarget = null;
    function setComboHighlight(target) {
      if (currentTarget === target) return;
      if (currentTarget) currentTarget.el.classList.remove("combo-target");
      currentTarget = target;
      if (currentTarget) currentTarget.el.classList.add("combo-target");
    }

    for (const item of toys) {
      let startX = 0;
      let startY = 0;
      let offX = 0;
      let offY = 0;
      let lastX = 0;
      let lastY = 0;
      let lastT = 0;
      let movedDist = 0;

      item.el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        if (item.flying) return;
        e.preventDefault();
        const rect = item.el.getBoundingClientRect();
        if (item.docked) {
          floatItemAt(item, rect.left, rect.top);
        }
        // Liftoff cleanly if grabbed while docked to Mars!
        if (item.dockedToMars) {
          item.dockedToMars = false;
          if (item.id === "rocket") {
            spawnSparks(item.x + item.w / 2, item.y + item.h - 4, 8, ["#ff8b3d", "#ffd15c"]);
          }
        }
        item.dragging = true;
        item.resetting = false;
        item.vx = 0;
        item.vy = 0;
        item.el.classList.add("dragging");
        item.el.setPointerCapture(e.pointerId);
        startX = e.clientX;
        startY = e.clientY;
        offX = e.clientX - item.x;
        offY = e.clientY - item.y;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = performance.now();
        movedDist = 0;
      });

      item.el.addEventListener("pointermove", (e) => {
        if (!item.dragging) return;
        const now = performance.now();
        const dt = Math.max(8, now - lastT);
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) movedDist++;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        item.x = Math.max(8, Math.min(vw - item.w - 8, e.clientX - offX));
        item.y = Math.max(8, Math.min(vh - item.h - 8, e.clientY - offY));
        item.vx = (dx / dt) * 16;
        item.vy = (dy / dt) * 16;
        item.rot = Math.max(-18, Math.min(18, item.vx * 1.4));
        item.moved = true;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = now;
        applyTransform(item, now);
        if (item.id === "mars") syncMarsPassengers(now);
        setComboHighlight(findNearestTarget(item));
      });

      const release = (e) => {
        if (!item.dragging) return;
        item.dragging = false;
        item.el.classList.remove("dragging");
        try { item.el.releasePointerCapture(e.pointerId); } catch {}
        const target = findNearestTarget(item);
        setComboHighlight(null);

        if (movedDist === 0 || Math.hypot(e.clientX - startX, e.clientY - startY) < 7) {
          item.vx = 0;
          item.vy = 0;
          item.rot = 0;
          shortClick(item);
        } else if (target) {
          item.vx = 0;
          item.vy = 0;
          item.rot = 0;
          const key = findComboPair(item.id, target.id);
          if (key) triggerCombo(key, item, target);
        } else if (reduced) {
          item.vx = 0;
          item.vy = 0;
          item.rot = 0;
        }
        applyTransform(item, performance.now());
      };

      item.el.addEventListener("pointerup", release);
      item.el.addEventListener("pointercancel", release);
      item.el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          shortClick(item);
        }
      });
    }

    if (comboBadge) {
      comboBadge.addEventListener("click", () => {
        const r = comboBadge.getBoundingClientRect();
        const hint = lang === "fa"
          ? "موشک یا اردک را روی مریخ فرود بیار و ترکیب‌ها را کشف کن!"
          : "Land rocket/duck on Mars & combine all 5!";
        showTipAt(r.left + r.width / 2, r.top, hint, false, 2800);
        toys.forEach((t) => {
          t.el.classList.remove("hint-pulse");
          void t.el.offsetWidth;
          t.el.classList.add("hint-pulse");
        });
      });
    }

    if (muteToysBtn) {
      muteToysBtn.addEventListener("click", () => {
        muted = !muted;
        try { localStorage.setItem(STORE_MUTED, muted ? "1" : "0"); } catch {}
        syncMuteBtn();
        if (!muted) playTone("quack");
      });
    }

    if (resetToysBtn) {
      resetToysBtn.addEventListener("click", () => {
        tip.classList.remove("show");
        setComboHighlight(null);
        toys.forEach((item) => {
          item.dockedToMars = false;
          item.el.classList.remove("flame-on", "rocket-fueled", "buzzing", "wing-flap");
        });
        const marginMode = canFloatInMargins();
        if (!marginMode || reduced) {
          layoutToys(true);
          return;
        }
        for (const item of toys) {
          const hp = homePos(item.id);
          if (item.docked) floatItemAt(item, item.el.getBoundingClientRect().left, item.el.getBoundingClientRect().top);
          item.moved = false;
          item.dragging = false;
          item.flying = false;
          item.vx = 0;
          item.vy = 0;
          item.tx = hp.x;
          item.ty = hp.y;
          item.resetting = true;
        }
      });
    }

    function stepToys(t) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      for (const item of toys) {
        if (item.docked || item.flying || item.dockedToMars) continue;
        if (item.resetting) {
          item.x += (item.tx - item.x) * 0.14;
          item.y += (item.ty - item.y) * 0.14;
          item.rot *= 0.85;
          if (Math.hypot(item.tx - item.x, item.ty - item.y) < 0.8) {
            item.x = item.tx;
            item.y = item.ty;
            item.rot = 0;
            item.resetting = false;
          }
          applyTransform(item, t);
          continue;
        }
        if (!item.dragging) {
          if (Math.abs(item.vx) > 0.04 || Math.abs(item.vy) > 0.04) {
            item.x += item.vx;
            item.y += item.vy;
            if (item.x < 8) { item.x = 8; item.vx = -item.vx * 0.55; }
            if (item.x > vw - item.w - 8) { item.x = vw - item.w - 8; item.vx = -item.vx * 0.55; }
            if (item.y < 8) { item.y = 8; item.vy = -item.vy * 0.55; }
            if (item.y > vh - item.h - 8) { item.y = vh - item.h - 8; item.vy = -item.vy * 0.55; }
            item.vx *= 0.94;
            item.vy *= 0.94;
            item.rot *= 0.92;
          } else {
            item.vx = 0;
            item.vy = 0;
            item.rot *= 0.9;
          }
          applyTransform(item, t);
        }
      }
      syncMarsPassengers(t);
      if (!reduced) requestAnimationFrame(stepToys);
    }

    if (langBtn) {
      langBtn.addEventListener("click", () => {
        setTimeout(() => { syncBadge(); syncMuteBtn(); }, 0);
      });
    }

    window.addEventListener("resize", () => layoutToys(false));
    syncBadge();
    syncMuteBtn();
    layoutToys(true);
    if (!reduced) requestAnimationFrame(stepToys);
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
          const items = [
            { text: `★ ${numFmt.format(stats.stars)}`, title: "GitHub Stars" },
            { text: `↓ ${numFmt.format(stats.downloads)}`, title: "Total Release Downloads" }
          ];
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
          el.hidden = false;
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
