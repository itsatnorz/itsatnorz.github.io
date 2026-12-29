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

  // Subtle pixel starfield (respects prefers-reduced-motion)
  const canvas = document.getElementById("stars");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stars = [];
    let mx = 0;
    let my = 0;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(120, Math.max(55, Math.floor((canvas.width * canvas.height) / 14000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        s: Math.random() > 0.8 ? 3 : 2,
        p: Math.random() * Math.PI * 2,
        v: Math.random() * 0.08 + 0.02,
        mars: Math.random() > 0.72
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
        const alpha = reduced ? 0.55 : 0.25 + 0.65 * Math.abs(Math.sin(t / 1200 + o.p));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = o.mars ? "#ffb25e" : "#dce6ff";
        const px = Math.round(o.x + mx * (o.s * 0.6));
        const py = Math.round(o.y + my * (o.s * 0.6));
        ctx.fillRect(px, py, o.s, o.s);
      }
      if (!reduced) requestAnimationFrame(draw);
    }

    window.addEventListener("pointermove", (e) => {
      if (reduced) return;
      mx = (e.clientX / window.innerWidth - 0.5) * 10;
      my = (e.clientY / window.innerHeight - 0.5) * 8;
    }, { passive: true });
    window.addEventListener("resize", resize);
    resize();
    if (!reduced) requestAnimationFrame(draw);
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
