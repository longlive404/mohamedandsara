(() => {
  "use strict";
  const root = document.documentElement;
  const cfg = window.INVITATION;
  const lang = root.lang === "ar" ? "ar" : "en";
  const ar = lang === "ar";
  const t = cfg[lang];
  const start = new Date(cfg.start);
  const end = new Date(cfg.end);
  const $ = (s) => document.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Facts from config.js ---------- */
  const locale = ar ? "ar-EG-u-nu-arab" : "en-GB";
  const fmt = (date, opts) =>
    new Intl.DateTimeFormat(locale, { timeZone: cfg.timeZone, ...opts }).format(date);
  const number = new Intl.NumberFormat(locale, { useGrouping: false });
  const two = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });

  function clock(date) {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
      timeZone: cfg.timeZone, hour: "numeric", minute: "2-digit", hour12: true
    }).formatToParts(date).map((x) => [x.type, x.value]));
    const minutes = p.minute === "00" ? "" : ":" + two.format(+p.minute);
    const half = ar ? (p.dayPeriod === "PM" ? "مساءً" : "صباحًا") : p.dayPeriod.toLowerCase();
    return { time: number.format(+p.hour) + minutes, half };
  }
  const from = clock(start), to = clock(end);

  const facts = {
    first: t.names[0],
    second: t.names[1],
    names: ar ? `${t.names[0]} و${t.names[1]}` : `${t.names[0]} & ${t.names[1]}`,
    initialA: t.initials[0],
    initialB: t.initials[1],
    weekday: fmt(start, { weekday: "long" }),
    day: fmt(start, { day: "numeric" }),
    month: fmt(start, { month: "long" }),
    year: fmt(start, { year: "numeric" }),
    time: ar
      ? `من ${from.time}${from.half === to.half ? "" : " " + from.half} إلى ${to.time} ${to.half}`
      : `${from.time} ${from.half} to ${to.time} ${to.half}`,
    venue: t.venue,
    address: t.address
  };
  document.querySelectorAll("[data-fact]").forEach((el) => {
    const value = facts[el.dataset.fact];
    if (value && el.textContent !== value) el.textContent = value;
  });
  document.querySelectorAll("[data-directions]").forEach((a) => { a.href = cfg.mapsUrl; });

  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  $("[data-calendar]").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE",
    text: t.calendarTitle,
    dates: `${stamp(start)}/${stamp(end)}`,
    location: `${t.venue}, ${t.address}`,
    details: cfg.mapsUrl
  });

  /* ---------- Countdown: before, during, after ---------- */
  const section = $("#countdown");
  const cells = ["days", "hours", "minutes", "seconds"].map((k) => $(`[data-count="${k}"]`));
  const units = ar && [                              // one, 3 to 10, 11 to 99
    ["يوم", "أيام", "يومًا"], ["ساعة", "ساعات", "ساعة"],
    ["دقيقة", "دقائق", "دقيقة"], ["ثانية", "ثوانٍ", "ثانية"]
  ];
  const plural = new Intl.PluralRules(lang);
  const unitEls = cells.map((c) => c.nextElementSibling);
  const enUnits = ["day", "hour", "minute", "second"];
  const label = (n, i) => {
    const rule = plural.select(n);
    if (!ar) return enUnits[i] + (rule === "one" ? "" : "s");
    return units[i][{ few: 1, many: 2 }[rule] ?? 0];
  };
  let timer;
  function tick() {
    const now = Date.now();
    const phase = now < start ? "before" : now < end ? "during" : "after";
    if (section.dataset.phase !== phase) section.dataset.phase = phase;
    if (phase === "after") return;
    if (phase === "before") {
      const s = Math.ceil((start - now) / 1000);
      [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((n, i) => {
        const text = i ? two.format(n) : number.format(n);
        if (cells[i].textContent !== text) {
          cells[i].textContent = text;
          unitEls[i].textContent = label(n, i);
        }
      });
    }
    timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  }
  tick();
  document.addEventListener("visibilitychange", () => {
    clearTimeout(timer);
    if (!document.hidden) tick();
  });

  /* ---------- Drawings that play once when reached ---------- */
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-seen");
      seen.unobserve(e.target);
    });
  }, { threshold: 0.25 });
  const watch = () => document.querySelectorAll("[data-reveal]").forEach((el) => seen.observe(el));

  /* ---------- Map loads only when asked for ---------- */
  $("[data-map]").addEventListener("click", (e) => {
    const frame = document.createElement("iframe");
    frame.src = `https://maps.google.com/maps?q=${encodeURIComponent(cfg.mapQuery)}&z=16&hl=${lang}&output=embed`;
    frame.title = t.venue;
    frame.referrerPolicy = "no-referrer-when-downgrade";
    frame.allowFullscreen = true;
    e.currentTarget.replaceWith(frame);
    frame.focus();
  });

  /* ---------- Guestbook: sends without leaving the page ---------- */
  const wishes = $("[data-wishes]");
  wishes.addEventListener("submit", async (e) => {
    e.preventDefault();
    const button = wishes.querySelector("button");
    if (button.disabled) return;
    [wishes.elements.name, wishes.elements.message].forEach((f) => { f.value = f.value.trim(); });
    if (!wishes.reportValidity()) return;            // only spaces were typed
    const error = $("[data-wishes-error]");
    const idle = button.textContent;
    error.hidden = true;
    button.disabled = true;
    button.textContent = button.dataset.busy;
    try {
      const reply = await fetch(wishes.action, {
        method: "POST", body: new FormData(wishes), headers: { Accept: "application/json" }
      });
      if (!reply.ok) throw new Error(`Formspree replied ${reply.status}`);
      const thanks = $("[data-wishes-thanks]");
      wishes.hidden = true;
      thanks.hidden = false;
      thanks.focus();
    } catch {
      error.hidden = false;
      button.disabled = false;
      button.textContent = idle;
      button.focus();
    }
  });

  /* ---------- Language switch keeps the guest's place ---------- */
  $("[data-switch]").addEventListener("click", () => {
    if (!root.classList.contains("is-open")) return;
    const here = [...document.querySelectorAll("main > section")]
      .filter((s) => s.getBoundingClientRect().top < innerHeight / 2).pop();
    try {
      sessionStorage.setItem("continue", here ? here.id : "top");
      if (song && wanted) sessionStorage.setItem("music", song.currentTime);
    } catch {}
  });

  /* ---------- Music: starts on the tap that opens the invitation ---------- */
  const track = cfg.music;
  const musicButton = $("#music");
  let song, wanted = false;
  if (track && track.file) {
    song = new Audio();
    song.preload = "metadata";
    let from = track.startAt || 0;
    try { from = Number(sessionStorage.getItem("music")) || from; } catch {}
    song.src = `${track.file}#t=${from}`;
    song.addEventListener("loadedmetadata", () => {
      if (from < song.duration && song.currentTime < from) song.currentTime = from;
    }, { once: true });
    song.addEventListener("ended", () => {             // replay from the same second, not from 0
      song.currentTime = track.startAt || 0;
      if (wanted) song.play().catch(() => {});
    });
    song.addEventListener("error", () => { song = null; musicButton.hidden = true; });
    const show = () => musicButton.setAttribute("aria-pressed", String(!song.paused));
    song.addEventListener("play", show);
    song.addEventListener("pause", show);
    musicButton.addEventListener("click", () => {
      wanted = song.paused;
      wanted ? song.play().catch(() => {}) : song.pause();
    });
    document.addEventListener("visibilitychange", () => {  // quiet when the guest leaves the page
      if (!song) return;
      if (document.hidden) song.pause();
      else if (wanted) song.play().catch(() => {});
    });
  }
  function startMusic() {
    if (!song) return;
    wanted = true;
    musicButton.hidden = false;
    song.play().catch(() => { wanted = false; });          // browser refused: the button still works
  }

  /* ---------- The envelope ---------- */
  const envelope = $("#envelope");
  const inside = document.querySelectorAll("[data-inside]");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function finish() {
    root.classList.remove("is-sealed", "is-opening");
    root.classList.add("is-open");
    envelope.remove();
    $("#envelope-back").remove();
    $("#envelope-flap").remove();
    inside.forEach((el) => { el.inert = false; });
    watch();
  }

  if (root.classList.contains("is-open")) {          // arrived from the other language
    finish();
    if (song) {
      let playing;
      try { playing = sessionStorage.getItem("music"); sessionStorage.removeItem("music"); } catch {}
      musicButton.hidden = false;
      if (playing) startMusic();
    }
    const id = window.__continue;
    if (id && id !== "top") document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
    return;
  }

  inside.forEach((el) => { el.inert = true; });
  scrollTo(0, 0);
  $("#open").addEventListener("click", async () => {
    if (root.classList.contains("is-opening")) return;
    root.classList.add("is-opening");
    startMusic();
    if (!calm) {
      await wait(560);                               // flap is edge-on: pass it behind the heart
      root.classList.add("is-unfolded");
      await wait(1640);
    } else {
      await wait(250);
    }
    finish();
    $("h1").focus({ preventScroll: true });
  }, { passive: true });
})();
