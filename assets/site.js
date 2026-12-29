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

  // Draggable floating Mars/duck toys (Pointer Events + inertia + soft bounds)
  const toyLayer = document.getElementById("toyLayer");
  const toyDock = document.getElementById("toyDock");
  const resetToysBtn = document.getElementById("resetToysBtn");
  const toyEls = Array.from(document.querySelectorAll(".toy[data-toy]"));

  if (toyLayer && toyEls.length > 0) {
    const tip = document.createElement("div");
    tip.className = "toy-tip";
    tip.setAttribute("role", "status");
    document.body.appendChild(tip);
    let tipTimer = null;

    function showTip(item) {
      const text = lang === "fa" ? item.el.dataset.tipFa : item.el.dataset.tipEn;
      if (!text) return;
      tip.textContent = text;
      const r = item.el.getBoundingClientRect();
      tip.classList.add("show");
      const tw = tip.offsetWidth || 120;
      const th = tip.offsetHeight || 28;
      let tx = r.left + r.width / 2 - tw / 2;
      tx = Math.max(10, Math.min(window.innerWidth - tw - 10, tx));
      let ty = r.top - th - 10;
      if (ty < 10) ty = r.bottom + 10;
      tip.style.left = Math.round(tx) + "px";
      tip.style.top = Math.round(ty) + "px";
      if (tipTimer) clearTimeout(tipTimer);
      tipTimer = setTimeout(() => tip.classList.remove("show"), 2100);
    }

    function homePos(id) {
      const vw = window.innerWidth;
      const wrapW = Math.min(960, vw);
      const sideSpace = (vw - wrapW) / 2;
      const size = 54;
      if (id === "duck") {
        return { x: Math.min(vw - size - 14, vw - Math.max(size + 20, sideSpace / 2 + size / 2)), y: 92 };
      }
      if (id === "probe") {
        return { x: Math.max(14, sideSpace / 2 - size / 2), y: 205 };
      }
      return { x: Math.min(vw - size - 14, vw - Math.max(size + 20, sideSpace / 2 + size / 2)), y: 318 };
    }

    const useDock = () => window.innerWidth < 1120;

    const toys = toyEls.map((el, i) => ({
      el,
      id: el.dataset.toy,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      phase: i * 1.9,
      moved: false,
      docked: false,
      dragging: false,
      resetting: false,
      tx: 0,
      ty: 0
    }));

    function applyTransform(item, t) {
      if (item.docked) {
        item.el.style.transform = "";
        return;
      }
      const bob = (!reduced && !item.dragging && !item.resetting)
        ? Math.sin(t / 1600 + item.phase) * (item.id === "probe" ? 4 : 2.5)
        : 0;
      const idleRot = (!reduced && !item.dragging && !item.resetting && item.id === "probe")
        ? Math.sin(t / 2400 + item.phase) * 3.5
        : 0;
      item.el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${(item.y + bob).toFixed(1)}px, 0) rotate(${(item.rot + idleRot).toFixed(1)}deg)`;
    }

    function dockItem(item) {
      item.docked = true;
      item.moved = false;
      item.resetting = false;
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
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      for (const item of toys) {
        if (useDock() && (forceReset || !item.moved)) {
          dockItem(item);
        } else if (forceReset || (!item.moved && item.docked)) {
          const hp = homePos(item.id);
          item.vx = 0;
          item.vy = 0;
          item.rot = 0;
          item.moved = false;
          item.resetting = false;
          floatItemAt(item, hp.x, hp.y);
        } else if (!item.docked) {
          item.x = Math.max(8, Math.min(vw - 62, item.x));
          item.y = Math.max(8, Math.min(vh - 62, item.y));
        }
      }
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
        movedDist += Math.hypot(e.clientX - startX, e.clientY - startY) > 6 ? 1 : 0;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        item.x = Math.max(8, Math.min(vw - 62, e.clientX - offX));
        item.y = Math.max(8, Math.min(vh - 62, e.clientY - offY));
        item.vx = (dx / dt) * 16;
        item.vy = (dy / dt) * 16;
        item.rot = Math.max(-18, Math.min(18, item.vx * 1.4));
        item.moved = true;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = now;
        applyTransform(item, now);
      });

      const release = (e) => {
        if (!item.dragging) return;
        item.dragging = false;
        item.el.classList.remove("dragging");
        try { item.el.releasePointerCapture(e.pointerId); } catch {}
        if (movedDist === 0 || (Math.hypot(e.clientX - startX, e.clientY - startY) < 7)) {
          item.vx = 0;
          item.vy = 0;
          item.rot = 0;
          showTip(item);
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
          showTip(item);
        }
      });
    }

    if (resetToysBtn) {
      resetToysBtn.addEventListener("click", () => {
        tip.classList.remove("show");
        if (useDock() || reduced) {
          layoutToys(true);
          return;
        }
        for (const item of toys) {
          const hp = homePos(item.id);
          item.moved = false;
          item.dragging = false;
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
        if (item.docked) continue;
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
            if (item.x > vw - 62) { item.x = vw - 62; item.vx = -item.vx * 0.55; }
            if (item.y < 8) { item.y = 8; item.vy = -item.vy * 0.55; }
            if (item.y > vh - 62) { item.y = vh - 62; item.vy = -item.vy * 0.55; }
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

    window.addEventListener("resize", () => layoutToys(false));
    layoutToys(true);
    if (!reduced) requestAnimationFrame(stepToys);
  }

  // Accessible screenshot lightbox for project detail pages
  const zoomTriggers = Array.from(document.querySelectorAll("[data-zoom]"));
  if (zoomTriggers.length > 0) {
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close">×</button><img alt="">';
    const lbImg = lb.querySelector("img");
    const lbClose = lb.querySelector("button");
    document.body.appendChild(lb);

    const close = () => lb.classList.remove("open");
    lbClose.addEventListener("click", close);
    lb.addEventListener("click", (e) => {
      if (e.target === lb) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });

    zoomTriggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        lbImg.src = btn.dataset.zoom;
        lbImg.alt = btn.dataset.alt || "";
        lb.classList.add("open");
      });
    });
  }

  applyLang();
})();
