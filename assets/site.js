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

  // Subtle minimal starfield (18–24 faint stars, respects prefers-reduced-motion)
  const canvas = document.getElementById("stars");
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let stars = [];
    let mx = 0;
    let my = 0;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(24, Math.max(18, Math.floor((canvas.width * canvas.height) / 56000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        s: Math.random() > 0.78 ? 2 : 1.5,
        p: Math.random() * Math.PI * 2,
        v: Math.random() * 0.018 + 0.008,
        base: Math.random() * 0.14 + 0.12,
        mars: Math.random() > 0.65
      }));
      if (reduced) draw(0);
    }

    function draw(t) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const o of stars) {
        if (!reduced) {
          o.y += o.v;
          if (o.y > canvas.height + 4) o.y = -4;
        }
        const alpha = reduced ? o.base + 0.08 : o.base + 0.18 * Math.abs(Math.sin(t / 2400 + o.p));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = o.mars ? "#ffb25e" : "#dce6ff";
        const px = Math.round(o.x + mx * (o.s * 0.45));
        const py = Math.round(o.y + my * (o.s * 0.45));
        ctx.fillRect(px, py, o.s, o.s);
      }
      if (!reduced) requestAnimationFrame(draw);
    }

    window.addEventListener("pointermove", (e) => {
      if (reduced) return;
      mx = (e.clientX / window.innerWidth - 0.5) * 6;
      my = (e.clientY / window.innerHeight - 0.5) * 5;
    }, { passive: true });
    window.addEventListener("resize", resize);
    resize();
    if (!reduced) requestAnimationFrame(draw);
  }

  // Draggable floating Mars/duck toys + combo discovery + subtle Web Audio quack
  const toyLayer = document.getElementById("toyLayer");
  const toyDock = document.getElementById("toyDock");
  const resetToysBtn = document.getElementById("resetToysBtn");
  const comboBadge = document.getElementById("comboBadge");
  const muteToysBtn = document.getElementById("muteToysBtn");
  const telemetryBar = document.querySelector(".telemetry, .toy-strip");
  const wrapEl = document.querySelector(".wrap");

  if (toyLayer && toyLayer.children.length === 0) {
    toyLayer.innerHTML = [
      `<button class="toy" type="button" data-toy="duck" aria-label="Astronaut duck" data-tip-en="quack · 14m delay" data-tip-fa="کواک · ۱۴ دقیقه تأخیر مریخ"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="24" y1="6" x2="24" y2="11" stroke="#ff8b3d"/><circle cx="24" cy="5" r="2" fill="#ff8b3d" stroke="none"/><circle cx="24" cy="24" r="13" fill="#0d1320" stroke="#ffb66b"/><path d="M16 25c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="#dce4f5"/><circle cx="21" cy="23" r="1.3" fill="#f1f4fa" stroke="none"/><path d="M26 22.8l2.2.8" stroke="#f1f4fa"/><path d="M22.5 26.8c2-.9 4.5-.9 6.2.4-1.5 1.7-4.5 1.8-6.2-.4z" fill="#ff8b3d" stroke="#ff8b3d" stroke-width="1"/><path d="M16 37c2.4-2.1 5.1-3 8-3s5.6.9 8 3" stroke="#dce4f5"/><line x1="15" y1="35.5" x2="33" y2="35.5" stroke="#ff8b3d" stroke-width="1.5"/></svg></button>`,
      `<button class="toy" type="button" data-toy="rocket" aria-label="Mars rocket" data-tip-en="orbit steady · no telemetry" data-tip-fa="مدار ثابت · بدون تله‌متری"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 8c5.5 5 8 11.5 8 18.5v4.5H16v-4.5C16 19.5 18.5 13 24 8z" fill="#0d1320" stroke="#dce4f5"/><circle cx="24" cy="21" r="3.6" stroke="#ffb66b"/><path d="M16 25l-5.5 5.5V35l5.5-2.5" stroke="#ff8b3d"/><path d="M32 25l5.5 5.5V35L32 32.5" stroke="#ff8b3d"/><line x1="20" y1="31" x2="28" y2="31" stroke="#dce4f5"/><path d="M21 35l3 5 3-5" stroke="#ff8b3d"/><circle cx="24" cy="34.5" r="1.3" fill="#ffb66b" stroke="none"/></svg></button>`,
      `<button class="toy" type="button" data-toy="coffee" aria-label="Space coffee mug" data-tip-en="coffee > latency" data-tip-fa="مشکل اصلی قهوه‌ست"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="steam" d="M18 15c0-2.2 2-2.8 2-5" stroke="#ffb66b"/><path class="steam steam-2" d="M25 14.5c0-2.2 2-2.8 2-5" stroke="#ff8b3d"/><path d="M12 19h20v13a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6V19z" fill="#0d1320" stroke="#dce4f5"/><path d="M32 22h3a4 4 0 0 1 0 8h-3" stroke="#dce4f5"/><line x1="12.5" y1="27" x2="31.5" y2="27" stroke="#ff8b3d" stroke-width="2"/><line x1="11" y1="19" x2="33" y2="19" stroke="#ffb66b"/></svg></button>`,
      `<button class="toy" type="button" data-toy="mars" aria-label="Mini Mars planet" data-tip-en="mars · awaiting quack" data-tip-fa="مریخ · منتظر کواک"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="mars-flag"><line x1="24" y1="14" x2="24" y2="4" stroke="#dce4f5" stroke-width="1.6"/><path d="M24 4.5l9 2.8-9 2.8z" fill="#ff8b3d" stroke="#ffb66b" stroke-width="1"/></g><ellipse cx="24" cy="27" rx="18" ry="5.5" transform="rotate(-14 24 27)" stroke="#ffb66b" stroke-opacity="0.65" stroke-width="1.4"/><circle cx="24" cy="26" r="11.5" fill="#1b1212" stroke="#ff8b3d" stroke-width="1.8"/><circle cx="19.5" cy="22.5" r="2.1" stroke="#ffb66b" stroke-width="1.2"/><circle cx="28" cy="29.5" r="1.5" stroke="#ff8b3d" stroke-width="1.2"/><circle cx="26.5" cy="21" r="1" fill="#ffb66b" stroke="none"/></svg></button>`
    ].join("");
  }

  const toyEls = Array.from(document.querySelectorAll(".toy[data-toy]"));

  if (toyLayer && toyEls.length > 0) {
    const COMBO_KEYS = ["duck+coffee", "duck+rocket", "duck+mars", "coffee+rocket"];
    const STORE_COMBOS = "mars_duck_combos";
    const STORE_MUTED = "mars_toys_muted";
    const TOY_SIZE = 54;
    const COMBO_DIST = 64;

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
          // Soft subtle synthetic duck quack (~145ms, very low volume)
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
      if (ty < 10) ty = y + 66;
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

    function spawnSparks(cx, cy, count) {
      if (reduced) return;
      const colors = ["#ff8b3d", "#ffb66b", "#ffe3bf", "#3bd18f"];
      for (let i = 0; i < count; i++) {
        const sp = document.createElement("span");
        sp.className = "toy-spark";
        sp.style.left = Math.round(cx) + "px";
        sp.style.top = Math.round(cy) + "px";
        sp.style.background = colors[i % colors.length];
        document.body.appendChild(sp);
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const dist = 28 + Math.random() * 44;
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
      comboBadge.textContent = `🦆 ${discovered.size}/4`;
      comboBadge.classList.toggle("complete", discovered.size === 4);
      comboBadge.title = lang === "fa"
        ? "آبجکت‌ها را روی هم بکش و ترکیب کن!"
        : "Drag toys onto each other to combine";
    }

    function canFloatInMargins() {
      const vw = window.innerWidth;
      if (!wrapEl || vw < 1180) return false;
      const wr = wrapEl.getBoundingClientRect();
      const leftSpace = wr.left;
      const rightSpace = vw - wr.right;
      return leftSpace >= 96 && rightSpace >= 96;
    }

    function homePos(id) {
      const vw = window.innerWidth;
      const wr = wrapEl ? wrapEl.getBoundingClientRect() : { left: 160, right: vw - 160 };
      const leftX = Math.max(14, Math.round((wr.left - TOY_SIZE) / 2));
      const rightX = Math.min(vw - TOY_SIZE - 14, Math.round(wr.right + ((vw - wr.right) - TOY_SIZE) / 2));
      if (id === "duck") return { x: rightX, y: 108 };
      if (id === "coffee") return { x: rightX, y: 242 };
      if (id === "rocket") return { x: leftX, y: 108 };
      return { x: leftX, y: 242 }; // mars
    }

    const toys = toyEls.map((el, i) => ({
      el,
      id: el.dataset.toy,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      phase: i * 1.6,
      moved: false,
      docked: false,
      dragging: false,
      resetting: false,
      flying: false,
      tx: 0,
      ty: 0
    }));

    const byId = (id) => toys.find((t) => t.id === id);

    // Restore Mars flag visual if combo was already discovered
    const marsToy = byId("mars");
    if (marsToy && discovered.has("duck+mars")) {
      marsToy.el.classList.add("mars-claimed");
    }

    function applyTransform(item, t) {
      if (item.docked) {
        item.el.style.transform = "";
        return;
      }
      const bob = (!reduced && !item.dragging && !item.resetting && !item.flying)
        ? Math.sin(t / 1700 + item.phase) * (item.id === "rocket" ? 3.5 : 2.2)
        : 0;
      const idleRot = (!reduced && !item.dragging && !item.resetting && !item.flying && item.id === "rocket")
        ? Math.sin(t / 2600 + item.phase) * 3
        : 0;
      item.el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${(item.y + bob).toFixed(1)}px, 0) rotate(${(item.rot + idleRot).toFixed(1)}deg)`;
    }

    function dockItem(item) {
      item.docked = true;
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
          item.resetting = false;
          item.flying = false;
          floatItemAt(item, hp.x, hp.y);
        } else if (!item.docked) {
          item.x = Math.max(8, Math.min(vw - TOY_SIZE - 8, item.x));
          item.y = Math.max(8, Math.min(vh - TOY_SIZE - 8, item.y));
          applyTransform(item, performance.now());
        }
      }
    }

    function getCenter(item) {
      if (item.docked) {
        const r = item.el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
      return { x: item.x + TOY_SIZE / 2, y: item.y + TOY_SIZE / 2 };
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

    function runLaunchArc(duck, rocket) {
      if (reduced) return;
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
      const startDx = duck.x;
      const startDy = duck.y;
      const vw = window.innerWidth;
      const peakY = Math.max(24, Math.min(startRy, startDy) - 135);
      const midX = Math.max(80, Math.min(vw - 140, vw * 0.52));
      const t0 = performance.now();
      const dur = 1250;
      rocket.flying = true;
      duck.flying = true;
      let lastTrail = 0;

      function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const inv = 1 - ease;
        // Quadratic Bezier arc returning gently back
        const rx = inv * inv * startRx + 2 * inv * ease * midX + ease * ease * startRx;
        const ry = inv * inv * startRy + 2 * inv * ease * peakY + ease * ease * startRy;
        const dx = inv * inv * startDx + 2 * inv * ease * (midX - 38) + ease * ease * startDx;
        const dy = inv * inv * startDy + 2 * inv * ease * (peakY + 12) + ease * ease * startDy;
        rocket.x = Math.max(8, Math.min(vw - 62, rx));
        rocket.y = Math.max(8, ry);
        rocket.rot = Math.sin(p * Math.PI * 2) * 28;
        duck.x = Math.max(8, Math.min(vw - 62, dx));
        duck.y = Math.max(8, dy);
        duck.rot = Math.sin(p * Math.PI * 2) * -16;
        applyTransform(rocket, now);
        applyTransform(duck, now);
        if (now - lastTrail > 65 && p < 0.92) {
          lastTrail = now;
          const dot = document.createElement("span");
          dot.className = "toy-trail";
          dot.style.left = Math.round(rocket.x + 25) + "px";
          dot.style.top = Math.round(rocket.y + 38) + "px";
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
          if (!canFloatInMargins()) {
            dockItem(rocket);
            dockItem(duck);
          }
        }
      }
      requestAnimationFrame(tick);
    }

    function triggerCombo(key, a, b) {
      const ca = getCenter(a);
      const cb = getCenter(b);
      const mx = (ca.x + cb.x) / 2;
      const my = (ca.y + cb.y) / 2;

      spawnSparks(mx, my, 12);
      playTone("combo");

      const wasNew = !discovered.has(key);
      if (wasNew) {
        discovered.add(key);
        try { localStorage.setItem(STORE_COMBOS, JSON.stringify(Array.from(discovered))); } catch {}
        syncBadge();
      }

      let msg = "";
      if (key === "duck+coffee") {
        msg = lang === "fa"
          ? "کواکِ سرعت نور! مشکل قهوه حل شد ⚡☕"
          : "QUACK OVERDRIVE! Coffee problem solved.";
        const duck = byId("duck");
        if (duck) {
          duck.el.classList.remove("buzzing");
          void duck.el.offsetWidth;
          duck.el.classList.add("buzzing");
          setTimeout(() => duck.el.classList.remove("buzzing"), 3000);
        }
      } else if (key === "duck+rocket") {
        msg = lang === "fa"
          ? "کواک! خروج از مدار زمین 🦆🚀"
          : "Quack! Leaving Earth orbit.";
        const duck = byId("duck");
        const rocket = byId("rocket");
        if (duck && rocket) runLaunchArc(duck, rocket);
      } else if (key === "duck+mars") {
        msg = lang === "fa"
          ? "مریخ رسماً کواک شد 🪐🚩"
          : "Planet officially quacked.";
        const mars = byId("mars");
        if (mars) mars.el.classList.add("mars-claimed");
      } else if (key === "coffee+rocket") {
        msg = lang === "fa"
          ? "رله شارژ شد! تأخیر همچنان ۱۴ دقیقه 📡"
          : "Relay boosted! Latency still 14m.";
        if (telemetryBar) {
          telemetryBar.classList.remove("relay-boost");
          void telemetryBar.offsetWidth;
          telemetryBar.classList.add("relay-boost");
        }
      }

      showTipAt(mx, my - 10, msg, true, 3200);

      if (wasNew && discovered.size === 4) {
        setTimeout(() => {
          spawnSparks(window.innerWidth / 2, Math.min(260, window.innerHeight * 0.3), 15);
          showTipAt(
            window.innerWidth / 2,
            Math.min(180, window.innerHeight * 0.22),
            lang === "fa" ? "🏆 مهندس رسمی اردک مریخی" : "🏆 Certified Mars Duck",
            true,
            3800
          );
        }, 1400);
      }
    }

    function shortClick(item) {
      if (item.id === "duck") {
        playTone("quack");
        const lines = lang === "fa"
          ? ["کواک · ۱۴ دقیقه تأخیر مریخ", "کواک · تأیید شد", "بررسی و تأیید توسط اردک"]
          : ["quack · 14m delay", "reviewed & quack-approved", "quack · confirmed"];
        showTip(item, lines[Math.floor(Math.random() * lines.length)], false, 2200);
        return;
      }
      if (item.id === "mars") {
        const claimed = discovered.has("duck+mars");
        const txt = claimed
          ? (lang === "fa" ? "مریخ رسماً کواک شد 🪐🚩" : "Planet officially quacked.")
          : (lang === "fa" ? "مریخ · منتظر کواک" : "mars · awaiting quack");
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
          floatItemAt(item, rect.left - 6, rect.top - 6);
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
        item.x = Math.max(8, Math.min(vw - TOY_SIZE - 8, e.clientX - offX));
        item.y = Math.max(8, Math.min(vh - TOY_SIZE - 8, e.clientY - offY));
        item.vx = (dx / dt) * 16;
        item.vy = (dy / dt) * 16;
        item.rot = Math.max(-18, Math.min(18, item.vx * 1.4));
        item.moved = true;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = now;
        applyTransform(item, now);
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
          ? "آبجکت‌ها را روی هم بکش و ترکیب کن!"
          : "Drag toys onto each other to combine";
        showTipAt(r.left + r.width / 2, r.top, hint, false, 2600);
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
        if (item.docked || item.flying) continue;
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
            if (item.x > vw - TOY_SIZE - 8) { item.x = vw - TOY_SIZE - 8; item.vx = -item.vx * 0.55; }
            if (item.y < 8) { item.y = 8; item.vy = -item.vy * 0.55; }
            if (item.y > vh - TOY_SIZE - 8) { item.y = vh - TOY_SIZE - 8; item.vy = -item.vy * 0.55; }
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
      if (!reduced) requestAnimationFrame(stepToys);
    }

    // Keep badge & mute tooltip in sync when language switches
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
      '<div class="lightbox-stage"><img alt=""></div>',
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
          const compact = el.dataset.ghCompact === "1";
          const items = [
            { text: `★ ${numFmt.format(stats.stars)}`, title: "GitHub Stars" },
            { text: `↓ ${numFmt.format(stats.downloads)}`, title: "Total Release Downloads" }
          ];
          if (!compact && stats.tag) {
            items.push({ text: stats.tag, title: "Latest Release" });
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
