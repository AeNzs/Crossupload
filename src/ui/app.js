(function () {
  const PLATFORMS = ["youtube", "tiktok", "instagram", "facebook"];
  const SPECS = {
    youtube: { label: "YouTube Shorts", short: "YouTube", provider: "youtube", maxDur: 180, titleMax: 100, capMax: 4900 },
    tiktok: { label: "TikTok", short: "TikTok", provider: "tiktok", maxDur: 600, titleMax: 150, capMax: 2200 },
    instagram: { label: "Instagram Reels", short: "Instagram", provider: "meta", maxDur: 90, titleMax: 0, capMax: 2200 },
    facebook: { label: "Facebook Reels", short: "Facebook", provider: "meta", maxDur: 90, titleMax: 255, capMax: 2000 },
  };
  const PROVIDERS = [
    {
      id: "youtube",
      title: "YouTube",
      short: "YouTube",
      sub: "Google Cloud Console · YouTube Data API v3",
      idLabel: "Google Client ID",
      idPh: "nomor-aplikasi.apps.googleusercontent.com",
      secLabel: "Google Client Secret",
      hint: "Buat OAuth 2.0 Client tipe Web Application dan aktifkan YouTube Data API v3.",
      platforms: ["youtube"],
    },
    {
      id: "tiktok",
      title: "TikTok",
      short: "TikTok",
      sub: "TikTok for Developers · Login Kit dan Content Posting API",
      idLabel: "TikTok Client Key",
      idPh: "Masukkan Client Key dari TikTok",
      secLabel: "TikTok Client Secret",
      hint: "Aktifkan scope user.info.basic, video.upload, video.publish. Redirect URI umumnya wajib HTTPS.",
      platforms: ["tiktok"],
    },
    {
      id: "meta",
      title: "Meta (Facebook dan Instagram)",
      short: "Meta (FB/IG)",
      sub: "Meta for Developers · Facebook Login dan Instagram Graph API",
      idLabel: "Meta App ID",
      idPh: "Masukkan App ID dari Meta",
      secLabel: "Meta App Secret",
      hint: "Satu koneksi OAuth menautkan Facebook Page beserta akun Instagram Business/Creator yang terhubung.",
      platforms: ["facebook", "instagram"],
    },
  ];

  const GLOBAL_VIS_OPTIONS = [
    { value: "public", label: "Publik" },
    { value: "unlisted", label: "Tidak publik / Teman" },
    { value: "private", label: "Privat" },
    { value: "draft", label: "Draft / Inbox" },
  ];
  const PLATFORM_VIS_OPTIONS = {
    youtube: [
      { value: "public", label: "Publik (semua orang)" },
      { value: "unlisted", label: "Tidak publik (hanya yang punya link)" },
      { value: "private", label: "Privat (hanya Anda)" },
    ],
    tiktok: [
      { value: "PUBLIC_TO_EVERYONE", label: "Publik (semua orang)" },
      { value: "MUTUAL_FOLLOW_FRIENDS", label: "Teman (saling mengikuti)" },
      { value: "FOLLOWER_OF_CREATOR", label: "Pengikut" },
      { value: "SELF_ONLY", label: "Privat (hanya saya)" },
      { value: "DRAFT", label: "Draft (kirim ke Inbox TikTok)" },
    ],
    facebook: [
      { value: "PUBLISHED", label: "Publik (langsung terbit)" },
      { value: "DRAFT", label: "Draft (tersimpan di Meta)" },
    ],
    instagram: [
      { value: "public", label: "Publik (Feed dan Tab Reels)" },
      { value: "reels_only", label: "Hanya Tab Reels (tanpa Grid Profil)" },
    ],
  };

  const DAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  const DAY_SHORT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
  const MONTH_NAMES = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  const SPACING_PRESETS = [
    { hours: 3, label: "Setiap 3 jam" },
    { hours: 6, label: "Setiap 6 jam" },
    { hours: 12, label: "Setiap 12 jam" },
    { hours: 24, label: "Setiap 1 hari (24 jam)" },
    { hours: 48, label: "Setiap 2 hari (48 jam)" },
    { hours: 72, label: "Setiap 3 hari (72 jam)" },
    { hours: 168, label: "Setiap 1 minggu" },
  ];

  function toLocalDateKey(d) {
    const pad = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function defaultSpacingStart() {
    const d = new Date();
    d.setMinutes(0, 0, 0);
    d.setHours(d.getHours() + 1);
    return toLocalDt(d);
  }

  const nowInit = new Date();
  const ui = {
    route: resolveRoute(location.pathname),
    state: null,
    loadError: null,
    selectedVideoId: "",
    batchVideoIds: [],
    batchTitles: {},
    pickedAccounts: new Set(),
    contentTab: "default",
    title: "",
    caption: "",
    visibility: "",
    overrides: {},
    hashtagInput: "",
    showPresetForm: false,
    presetName: "",
    scheduleMode: "now",
    scheduleAt: "",
    spacingStart: "",
    spacingHours: 24,
    uploadProgress: null,
    uploadBatchInfo: null,
    thumbUploading: false,
    hidePrivacyBanner: false,
    queueFilter: "all",
    calYear: nowInit.getFullYear(),
    calMonth: nowInit.getMonth(),
    calSelectedDate: toLocalDateKey(nowInit),
    slotDay: -1,
    slotTime: "19:00",
    slotLabel: "",
    analyticsPlatform: "all",
    analyticsSort: "recent",
    analyticsBusy: false,
    analyticsBusyJob: "",
    expandedErrors: new Set(),
    drawerOpen: false,
    credProvider: "youtube",
    credTestResult: null,
    credDrafts: {},
    showSecret: false,
  };

  let lastRenderedRoute = null;
  let lastStateSig = "";
  let routeAnimTimer = null;
  let drawerHideTimer = null;
  let releaseDrawerFocus = null;
  let rowObserver = null;
  let playheadTicking = false;

  const SUN_SVG =
    '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>';
  const MOON_SVG = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"></path>';

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function syncScrollPlayhead() {
    playheadTicking = false;
    const bar = document.getElementById("scroll-playhead");
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${progress})`;
  }

  function trapFocus(modal, onClose) {
    function getFocusable() {
      return [...modal.querySelectorAll(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
      )].filter((el) => el.offsetParent !== null);
    }

    function onKeydown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      const items = getFocusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    modal.addEventListener("keydown", onKeydown);
    return () => modal.removeEventListener("keydown", onKeydown);
  }

  function bindTablistKeys(scopeEl) {
    scopeEl.querySelectorAll('[role="tablist"]').forEach((tablist) => {
      tablist.onkeydown = (e) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
        const tabs = [...tablist.querySelectorAll('[role="tab"]:not(:disabled)')];
        if (tabs.length < 2) return;
        const idx = tabs.indexOf(document.activeElement);
        if (idx === -1) return;
        e.preventDefault();
        let next = idx;
        if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        tabs[next].focus();
        tabs[next].click();
      };
    });
  }

  function observeMotionElements(root) {
    if (rowObserver) {
      rowObserver.disconnect();
      rowObserver = null;
    }

    const rows = [...root.querySelectorAll(".reveal-row")];
    if (rows.length > 0) {
      if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
        rows.forEach((r) => r.classList.add("is-visible"));
      } else {
        rowObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((en) => {
              if (en.isIntersecting) {
                en.target.classList.add("is-visible");
                rowObserver?.unobserve(en.target);
              }
            });
          },
          { rootMargin: "0px 0px -24px 0px", threshold: 0.05 }
        );
        rows.forEach((row, i) => {
          row.style.transitionDelay = `${Math.min(i, 6) * 40}ms`;
          rowObserver.observe(row);
        });
      }
    }
  }

  function thumbUrl(videoId, thumbKey) {
    const ver = encodeURIComponent(thumbKey || videoId || "0");
    return `/api/videos/${encodeURIComponent(videoId)}/thumb?v=${ver}`;
  }

  function resolvePlatformVisCode(platform, globalVis, overrideVis) {
    const raw = (overrideVis || "").trim() || (globalVis || "").trim();
    if (!raw) {
      if (platform === "youtube") return ui.state?.privacy?.youtube || "private";
      if (platform === "tiktok") return ui.state?.privacy?.tiktok || "SELF_ONLY";
      if (platform === "facebook") return "PUBLISHED";
      return "public";
    }
    const low = raw.toLowerCase();
    const up = raw.toUpperCase();
    if (platform === "youtube") {
      if (low === "public" || low === "unlisted" || low === "private") return low;
      return "private";
    }
    if (platform === "tiktok") {
      if (["PUBLIC_TO_EVERYONE", "MUTUAL_FOLLOW_FRIENDS", "FOLLOWER_OF_CREATOR", "SELF_ONLY", "DRAFT"].includes(up)) return up;
      if (low === "public") return "PUBLIC_TO_EVERYONE";
      if (low === "unlisted") return "MUTUAL_FOLLOW_FRIENDS";
      if (low === "draft") return "DRAFT";
      return "SELF_ONLY";
    }
    if (platform === "facebook") {
      if (up === "PUBLISHED" || up === "DRAFT") return up;
      if (low === "public" || low === "unlisted") return "PUBLISHED";
      return "DRAFT";
    }
    if (platform === "instagram") {
      if (low === "public" || low === "reels_only") return low;
      return "reels_only";
    }
    return raw;
  }

  function shortVisLabel(platform, code) {
    if (!code) return "";
    const low = String(code).toLowerCase();
    const up = String(code).toUpperCase();
    if (platform === "youtube") {
      if (low === "public") return "Publik";
      if (low === "unlisted") return "Tidak publik";
      if (low === "private") return "Privat";
    }
    if (platform === "tiktok") {
      if (up === "PUBLIC_TO_EVERYONE") return "Publik";
      if (up === "MUTUAL_FOLLOW_FRIENDS") return "Teman";
      if (up === "FOLLOWER_OF_CREATOR") return "Pengikut";
      if (up === "SELF_ONLY") return "Privat";
      if (up === "DRAFT") return "Draft Inbox";
    }
    if (platform === "facebook") {
      if (up === "PUBLISHED") return "Publik";
      if (up === "DRAFT") return "Draft Meta";
    }
    if (platform === "instagram") {
      if (low === "public") return "Feed & Reels";
      if (low === "reels_only") return "Hanya Reels";
    }
    return code;
  }

  function resolveRoute(p) {
    if (p.startsWith("/queue")) return "queue";
    if (p.startsWith("/calendar")) return "calendar";
    if (p.startsWith("/analytics")) return "analytics";
    if (p.startsWith("/credentials")) return "credentials";
    return "upload";
  }

  function cleanTitleFromFilename(name) {
    return String(name || "")
      .replace(/\.[^/.]+$/, "")
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 100);
  }

  function fmtShortDateTime(d) {
    if (!d || Number.isNaN(d.getTime())) return "-";
    const pad = (x) => String(x).padStart(2, "0");
    const dow = DAY_SHORT[(d.getDay() + 6) % 7];
    const mon = MONTH_NAMES[d.getMonth()].slice(0, 3);
    return `${dow}, ${d.getDate()} ${mon} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function computeNextFreeSlots(count, jobs, slots) {
    if (!slots || slots.length === 0 || count <= 0) return [];
    const occupiedMs = (jobs || [])
      .filter((j) => (j.status === "queued" || j.status === "processing") && j.scheduleAt)
      .map((j) => new Date(j.scheduleAt).getTime())
      .filter((ms) => !Number.isNaN(ms));

    const minMs = Date.now() + 2 * 60 * 1000;
    const picked = [];
    const base = new Date();
    base.setHours(0, 0, 0, 0);

    for (let dayOffset = 0; dayOffset < 180 && picked.length < count; dayOffset++) {
      const day = new Date(base.getTime());
      day.setDate(base.getDate() + dayOffset);
      const dow = (day.getDay() + 6) % 7;

      const dayTimes = [];
      const seenHm = new Set();
      for (const s of slots) {
        if (s.dayOfWeek === -1 || s.dayOfWeek === dow) {
          if (!seenHm.has(s.timeHhmm)) {
            seenHm.add(s.timeHhmm);
            dayTimes.push(s.timeHhmm);
          }
        }
      }
      dayTimes.sort();

      for (const hhmm of dayTimes) {
        if (picked.length >= count) break;
        const [hh, mm] = hhmm.split(":").map(Number);
        const cand = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hh || 0, mm || 0, 0, 0);
        const ms = cand.getTime();
        if (ms < minMs) continue;
        const clash = occupiedMs.some((o) => Math.abs(o - ms) < 15 * 60 * 1000);
        if (!clash) {
          picked.push(cand);
          occupiedMs.push(ms);
        }
      }
    }
    return picked;
  }

  function computeAutoSpacingDates(count, startLocalStr, hoursStep) {
    if (count <= 0) return [];
    const stepH = Math.max(1, Number(hoursStep) || 24);
    const start = startLocalStr ? new Date(startLocalStr) : new Date(Date.now() + 3600 * 1000);
    if (Number.isNaN(start.getTime())) return [];
    const out = [];
    for (let i = 0; i < count; i++) {
      out.push(new Date(start.getTime() + i * stepH * 3600 * 1000));
    }
    return out;
  }

  function getActiveVideos() {
    if (!ui.state) return [];
    if (ui.batchVideoIds.length > 0) {
      return ui.batchVideoIds
        .map((id) => ui.state.videos.find((v) => v.id === id))
        .filter((v) => v && !isLandscapeVideo(v));
    }
    const sel = ui.state.videos.find((v) => v.id === ui.selectedVideoId);
    return sel ? [sel] : [];
  }

  function isLandscapeVideo(v) {
    if (!v) return false;
    if (typeof v.isLandscape === "boolean") return v.isLandscape;
    return Number(v.width) > 0 && Number(v.height) > 0 && Number(v.width) > Number(v.height);
  }

  function applyLandscapeConstraints(vid) {
    if (!isLandscapeVideo(vid) || !ui.state) return;
    ui.batchVideoIds = [];
    if (ui.scheduleMode === "spacing") ui.scheduleMode = "now";
    const ytIds = new Set(ui.state.accounts.filter((a) => a.platform === "youtube").map((a) => a.id));
    for (const id of [...ui.pickedAccounts]) {
      if (!ytIds.has(id)) ui.pickedAccounts.delete(id);
    }
    if (ui.pickedAccounts.size === 0 && ytIds.size > 0) {
      ui.pickedAccounts.add([...ytIds][0]);
    }
    if (ui.contentTab !== "default" && ui.contentTab !== "youtube") {
      ui.contentTab = "default";
    }
  }

  function computePlannedSchedules(activeVideos) {
    const n = activeVideos.length;
    if (n === 0) return [];
    if (ui.scheduleMode === "now") return Array(n).fill(null);
    if (ui.scheduleMode === "later") {
      if (!ui.scheduleAt) return Array(n).fill(null);
      const d = new Date(ui.scheduleAt);
      return Array(n).fill(Number.isNaN(d.getTime()) ? null : d);
    }
    if (ui.scheduleMode === "slot") {
      return computeNextFreeSlots(n, ui.state?.jobs || [], ui.state?.slots || []);
    }
    if (ui.scheduleMode === "spacing") {
      return computeAutoSpacingDates(n, ui.spacingStart || defaultSpacingStart(), ui.spacingHours);
    }
    return Array(n).fill(null);
  }

  function fmtNum(n) {
    if (n === null || n === undefined) return "-";
    return Number(n).toLocaleString("id-ID");
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtBytes(n) {
    if (!n || n <= 0) return "-";
    if (n < 1048576) return Math.round(n / 1024) + " KB";
    return (n / 1048576).toFixed(1) + " MB";
  }

  function fmtDur(s) {
    if (s === null || s === undefined) return "-";
    const sec = Math.max(0, Math.round(s));
    const m = Math.floor(sec / 60);
    const r = sec % 60;
    return m > 0 ? m + ":" + String(r).padStart(2, "0") : r + " dtk";
  }

  function toLocalDt(d) {
    const pad = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function platformSvg(p) {
    if (p === "youtube") {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>`;
    }
    if (p === "tiktok") {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.6 6.7a4.8 4.8 0 0 1-3-4.2V2h-3.4v13.7a2.9 2.9 0 1 1-2-2.8V9.4a6.3 6.3 0 1 0 5.4 6.2V9a8.1 8.1 0 0 0 4.7 1.5V7.1c-.6 0-1.2-.2-1.7-.4Z"/></svg>`;
    }
    if (p === "instagram") {
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`;
    }
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12Z"/></svg>`;
  }

  function describeError(raw) {
    if (!raw) return null;
    const low = raw.toLowerCase();
    if (low.includes("invalid_grant") || low.includes("refresh token") || low.includes("token expired") || low.includes("-> 401:") || low.includes("access_token")) {
      return { summary: "Token akses kedaluwarsa atau dicabut oleh platform.", hint: "Buka panel Kredensial (ikon kunci) lalu hubungkan ulang akun ini.", reconnect: true };
    }
    if (low.includes("kredensial") || low.includes("client_id") || low.includes("client_secret")) {
      return { summary: "Kredensial API belum lengkap atau berubah.", hint: "Periksa Client ID dan Secret di panel Kredensial.", reconnect: true };
    }
    if (low.includes("melebihi batas") || low.includes("durasi")) {
      return { summary: raw, hint: "Gunakan video dengan durasi lebih pendek sesuai batas platform." };
    }
    if (low.includes("quota") || low.includes("rate_limit") || low.includes("-> 429:")) {
      return { summary: "Kuota harian API platform tercapai.", hint: "Tunggu reset kuota harian lalu klik Ulangi." };
    }
    if (low.includes("gagal menghubungi") || low.includes("timed out") || low.includes("connection")) {
      return { summary: "Gagal menghubungi server platform karena masalah jaringan.", hint: "Worker mencoba ulang otomatis dengan jeda bertahap." };
    }
    return { summary: raw.length > 160 ? raw.slice(0, 160) + "..." : raw };
  }

  let toastTimer = null;
  function notify(kind, text) {
    const box = document.getElementById("toast-box");
    box.className = `alert toast-floating ${kind === "ok" ? "alert-ok" : "alert-bad"}`;
    box.innerHTML = `
      <span>${esc(text)}</span>
      <button type="button" class="btn btn-ghost btn-sm" id="toast-close" aria-label="Tutup pemberitahuan">Tutup</button>
    `;
    document.getElementById("toast-close").onclick = () => box.classList.add("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.add("hidden"), 6000);
  }

  function navigate(path) {
    history.pushState(null, "", path);
    ui.route = resolveRoute(path);
    render();
  }

  let lastTriggerEl = null;
  function openCredentials(provider, triggerEl) {
    lastTriggerEl = triggerEl || document.activeElement;
    if (provider) {
      ui.credProvider = provider;
      ui.credTestResult = null;
    }
    ui.drawerOpen = true;
    renderDrawer();
    document.getElementById("btn-close-creds")?.focus();
  }

  function closeCredentials() {
    ui.drawerOpen = false;
    renderDrawer();
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    } else {
      document.getElementById("btn-open-creds")?.focus();
    }
  }

  async function refreshState(forceRender) {
    try {
      const r = await fetch("/api/state", { cache: "no-store" });
      if (r.status === 401) {
        location.href = "/login";
        return;
      }
      if (!r.ok) {
        ui.loadError = "Gagal memuat data studio dari server lokal.";
        render();
        return;
      }
      ui.loadError = null;
      const prevVideoId = ui.selectedVideoId;
      const rawText = await r.text();
      const changed = rawText !== lastStateSig;
      lastStateSig = rawText;
      ui.state = JSON.parse(rawText);
      if (!ui.visibility) {
        const defaultPriv =
          ui.state.privacy?.youtube?.toLowerCase() === "private" ||
          ui.state.privacy?.tiktok?.toUpperCase() === "SELF_ONLY";
        ui.visibility = defaultPriv ? "private" : "public";
      }
      if (!prevVideoId && ui.state.videos.length > 0) {
        ui.selectedVideoId = ui.state.videos[0].id;
      } else if (prevVideoId && !ui.state.videos.some((v) => v.id === prevVideoId)) {
        ui.selectedVideoId = ui.state.videos[0]?.id || "";
      }
      ui.batchVideoIds = ui.batchVideoIds.filter((id) => ui.state.videos.some((v) => v.id === id));
      updateTopbar();
      if (!changed && !forceRender && lastRenderedRoute !== null) return;
      // Pertahankan fokus bila pengguna sedang mengetik atau memilih di kontrol form.
      const activeTag = document.activeElement?.tagName;
      if (activeTag !== "INPUT" && activeTag !== "TEXTAREA" && activeTag !== "SELECT") {
        render();
      }
      if (ui.drawerOpen && activeTag !== "INPUT" && activeTag !== "SELECT") {
        renderDrawer();
      }
    } catch {
      ui.loadError = "Koneksi ke server lokal terputus. Pastikan crossupload sedang berjalan.";
      render();
    }
  }

  function setCurrentNav(el, isCurrent) {
    if (!el) return;
    if (isCurrent) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  }

  function updateTopbar() {
    const isUp = ui.route === "upload";
    const isQu = ui.route === "queue";
    const isCa = ui.route === "calendar";
    const isAn = ui.route === "analytics";
    setCurrentNav(document.getElementById("nav-upload"), isUp);
    setCurrentNav(document.getElementById("mnav-upload"), isUp);
    setCurrentNav(document.getElementById("nav-queue"), isQu);
    setCurrentNav(document.getElementById("mnav-queue"), isQu);
    setCurrentNav(document.getElementById("nav-calendar"), isCa);
    setCurrentNav(document.getElementById("mnav-calendar"), isCa);
    setCurrentNav(document.getElementById("nav-analytics"), isAn);
    setCurrentNav(document.getElementById("mnav-analytics"), isAn);

    if (!ui.state) return;
    const active = ui.state.jobs.filter((j) => j.status === "queued" || j.status === "processing").length;
    const failed = ui.state.jobs.filter((j) => j.status === "failed").length;

    for (const id of ["nav-queue-badge", "mnav-queue-badge"]) {
      const badge = document.getElementById(id);
      if (!badge) continue;
      if (failed > 0) {
        badge.textContent = `${failed} gagal`;
        badge.className = "nav-count alert";
      } else if (active > 0) {
        badge.textContent = String(active);
        badge.className = "nav-count";
      } else {
        badge.className = "nav-count hidden";
      }
    }

    const dot = document.getElementById("cred-status-dot");
    const anyConn = ui.state.accounts.length > 0;
    const anyCfg = Object.values(ui.state.credentials).some((c) => c.configured);
    dot.className = "dot " + (anyConn ? "dot-ok" : anyCfg ? "dot-warn" : "dot-mut");
  }

  function parsedHashtags() {
    const seen = new Set();
    const out = [];
    for (const raw of ui.hashtagInput.split(/[\s,]+/)) {
      const clean = raw.replace(/^#/, "").trim();
      if (clean && !seen.has(clean.toLowerCase())) {
        seen.add(clean.toLowerCase());
        out.push(clean);
      }
    }
    return out;
  }

  function render() {
    updateTopbar();
    const root = document.getElementById("app-root");
    const routeChanged = lastRenderedRoute !== ui.route;
    if (ui.loadError && !ui.state) {
      root.innerHTML = `
        <div style="padding:48px 0;">
          <div class="alert alert-bad" role="alert">
            <div>
              <strong>Tidak dapat memuat studio</strong>
              <div style="margin-top:4px;">${esc(ui.loadError)}</div>
            </div>
            <button type="button" id="btn-retry-load" class="btn btn-outline btn-sm">Coba lagi</button>
          </div>
        </div>`;
      document.getElementById("btn-retry-load").onclick = () => refreshState(true);
      return;
    }
    if (!ui.state) {
      root.innerHTML = `<div style="padding:64px 0; text-align:center;" class="mut" role="status">Memuat data studio dan daftar video...</div>`;
      return;
    }

    if (routeChanged) {
      lastRenderedRoute = ui.route;
      root.classList.remove("route-enter");
      void root.offsetWidth;
      root.classList.add("route-enter");
      clearTimeout(routeAnimTimer);
      routeAnimTimer = setTimeout(() => root.classList.remove("route-enter"), 700);
    } else {
      clearTimeout(routeAnimTimer);
      root.classList.remove("route-enter");
    }

    if (ui.route === "queue") {
      renderQueue(root);
    } else if (ui.route === "calendar") {
      renderCalendar(root);
    } else if (ui.route === "analytics") {
      renderAnalytics(root);
    } else if (ui.route === "credentials") {
      root.innerHTML = `
        <div class="page-head" data-motion-stage style="--stage-order:0;">
          <div>
            <h1 class="page-title">Kredensial dan Koneksi Akun</h1>
            <p class="page-sub">Kelola Client ID, Secret, dan akun OAuth yang terhubung ke studio.</p>
          </div>
        </div>
        <div style="max-width:640px; padding:24px 0 48px; --stage-order:1;" id="creds-page-slot" data-motion-stage></div>`;
      renderCredentialsInto(document.getElementById("creds-page-slot"));
    } else {
      renderUpload(root);
    }

    bindTablistKeys(root);
    observeMotionElements(root);
    requestAnimationFrame(syncScrollPlayhead);
  }

  function renderUpload(root) {
    const st = ui.state;
    const selVid = st.videos.find((v) => v.id === ui.selectedVideoId) || null;
    ui.batchVideoIds = ui.batchVideoIds.filter((id) => {
      const v = st.videos.find((x) => x.id === id);
      return v && !isLandscapeVideo(v);
    });
    const isBatch = ui.batchVideoIds.length > 0;
    const landscapeMode = !isBatch && isLandscapeVideo(selVid);
    if (landscapeMode) {
      const ytIds = new Set(st.accounts.filter((a) => a.platform === "youtube").map((a) => a.id));
      for (const id of [...ui.pickedAccounts]) {
        if (!ytIds.has(id)) ui.pickedAccounts.delete(id);
      }
      if (ui.scheduleMode === "spacing") ui.scheduleMode = "now";
    }
    const activeVideos = getActiveVideos();
    const verticalVideos = st.videos.filter((v) => !isLandscapeVideo(v));
    const selPlats = PLATFORMS.filter((p) =>
      st.accounts.some((a) => a.platform === p && ui.pickedAccounts.has(a.id))
    );
    if (ui.contentTab !== "default" && !selPlats.includes(ui.contentTab)) {
      ui.contentTab = "default";
    }

    const durWarnings = [];
    for (const vid of activeVideos) {
      if (vid && vid.durationSec != null) {
        const isLand = isLandscapeVideo(vid);
        for (const p of selPlats) {
          const maxDur = p === "youtube" && isLand ? 43200 : SPECS[p].maxDur;
          if (vid.durationSec > maxDur) {
            durWarnings.push(`${vid.name} -> ${SPECS[p].label}: durasi (${fmtDur(vid.durationSec)}) melebihi batas ${maxDur} dtk.`);
          }
        }
      }
    }

    if (ui.scheduleMode === "spacing" && !ui.spacingStart) {
      ui.spacingStart = defaultSpacingStart();
    }
    const planned = computePlannedSchedules(activeVideos);
    const slotMissing = ui.scheduleMode === "slot" && (st.slots.length === 0 || planned.length < activeVideos.length);
    const totalJobsToCreate = activeVideos.length * ui.pickedAccounts.size;

    const isPrivate =
      st.privacy.youtube.toLowerCase() === "private" || st.privacy.tiktok.toUpperCase() === "SELF_ONLY";
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Lokal";
    const tags = parsedHashtags();

    root.innerHTML = `
      <div class="page-head" data-motion-stage style="--stage-order:0;">
        <div>
          <h1 class="page-title">Studio Publikasi Video</h1>
          <p class="page-sub">Unggah video di kiri, atur konten dan visibilitas di tengah, lalu pilih akun dan jadwalkan publikasi di kanan.</p>
        </div>
        ${st.accounts.length > 0
          ? `<div><span class="badge badge-ok">${st.accounts.length} akun terhubung</span></div>`
          : ""}
      </div>

      ${isPrivate && !ui.hidePrivacyBanner ? `
        <div class="alert alert-warn" style="margin-top:16px; --stage-order:1;" data-motion-stage>
          <div>
            <strong>Catatan privasi sandbox:</strong>
            <span> Bawaan <code>.env</code> saat ini YouTube <code>${esc(st.privacy.youtube)}</code> dan TikTok <code>${esc(st.privacy.tiktok)}</code>. Anda dapat mengganti visibilitas per postingan di bawah, namun aplikasi yang belum lolos App Review tetap dapat dibatasi privat oleh platform.</span>
          </div>
          <button type="button" id="btn-hide-priv" class="btn btn-ghost btn-sm" aria-label="Sembunyikan info mode sandbox">Tutup</button>
        </div>
      ` : ""}

      <form id="post-form" class="studio-layout">
        <section id="stage-01" class="studio-col-left" aria-labelledby="stage-video-title" data-motion-stage style="--stage-order:1;">
          <div class="monitor-panel">
            <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px; margin-bottom:12px;">
              <h2 id="stage-video-title" class="stage-heading"><span class="stage-idx" aria-hidden="true">01</span> Sumber video</h2>
              <span class="mut mono" style="font-size:0.72rem;">MP4 · MOV · WEBM · MKV</span>
            </div>

            <input id="file-input" type="file" accept="video/*" multiple class="sr-only" />
            <button type="button" id="dropzone" class="dropzone" ${ui.uploadProgress !== null ? "disabled" : ""}>
              <span style="display:block; font-weight:700;">Tarik dan lepas satu atau banyak file video ke sini, atau klik untuk memilih</span>
              <span class="mut" style="display:block; font-size:0.8rem; margin-top:4px;">Smart transcode: 9:16 multi-platform atau 16:9 khusus 1 konten YouTube, otomatis di-cache</span>

              ${ui.uploadProgress !== null ? `
                <div style="margin-top:14px; text-align:left;">
                  <div style="display:flex; justify-content:space-between; font-size:0.8rem; gap:8px;">
                    <span class="truncate">${ui.uploadBatchInfo
                      ? `Mengunggah ${ui.uploadBatchInfo.idx}/${ui.uploadBatchInfo.total}: ${esc(ui.uploadBatchInfo.name)}`
                      : "Mengunggah dan mengekstrak thumbnail..."}</span>
                    <strong class="mono">${ui.uploadProgress}%</strong>
                  </div>
                  <div class="progress-track"><div class="progress-fill" style="width:${ui.uploadProgress}%"></div></div>
                </div>
              ` : ""}
            </button>

            ${selVid ? `
              <div class="video-preview ${landscapeMode ? "landscape" : ""}">
                <video controls preload="metadata" width="${landscapeMode ? "960" : "540"}" height="${landscapeMode ? "540" : "960"}" poster="${esc(thumbUrl(selVid.id, selVid.thumbKey))}" src="/api/videos/${esc(selVid.id)}/stream"></video>
                <div class="video-meta-bar">
                  <div style="min-width:0;">
                    <div class="truncate" style="font-weight:600;">${esc(selVid.name)}</div>
                    <div class="mut mono" style="font-size:0.74rem;">
                      ${fmtDur(selVid.durationSec)} · ${selVid.width && selVid.height ? `${selVid.width}x${selVid.height} · ` : ""}${fmtBytes(selVid.sizeBytes)}
                    </div>
                  </div>
                  <div style="display:flex; align-items:center; gap:6px; flex-shrink:0; flex-wrap:wrap; justify-content:flex-end;">
                    <span class="badge ${landscapeMode ? "badge-warn" : ""}">${landscapeMode ? "16:9 · YouTube" : "9:16"}</span>
                    ${selVid.cachedReady ? `<span class="badge badge-ok">Cache siap</span>` : ""}
                  </div>
                </div>
              </div>

              <div class="thumb-editor">
                <input id="thumb-file-input" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" />
                <div class="thumb-editor-row">
                  <img class="thumb-preview-img ${landscapeMode ? "landscape" : ""}" width="${landscapeMode ? "96" : "54"}" height="${landscapeMode ? "54" : "72"}" src="${esc(thumbUrl(selVid.id, selVid.thumbKey))}" alt="Pratinjau thumbnail video" onerror="this.style.visibility='hidden'" />
                  <div style="min-width:0; flex:1;">
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                      <strong style="font-size:0.85rem;">Thumbnail kustom</strong>
                      <span class="badge ${selVid.thumbCustom ? "badge-ok" : ""}">${selVid.thumbCustom ? "Kustom" : "Otomatis"}</span>
                    </div>
                    <div class="mut" style="font-size:0.75rem; margin-top:4px;">
                      ${landscapeMode
                        ? "Rasio 16:9 disarankan 1280x720 (JPG, PNG, atau WEBP, maks 2 MB) untuk YouTube."
                        : "JPG, PNG, atau WEBP (maks 2 MB setelah kompresi). Diterapkan ke YouTube, Facebook, dan Instagram HTTPS."}
                    </div>
                  </div>
                </div>
                <div class="thumb-actions">
                  <button type="button" id="btn-upload-thumb" class="btn btn-outline btn-sm" ${ui.thumbUploading ? "disabled" : ""}>
                    ${ui.thumbUploading ? "Memproses gambar..." : selVid.thumbCustom ? "Ganti thumbnail" : "Unggah thumbnail"}
                  </button>
                  ${selVid.thumbCustom ? `
                    <button type="button" id="btn-reset-thumb" class="btn btn-ghost btn-sm" ${ui.thumbUploading ? "disabled" : ""}>Reset otomatis</button>
                  ` : ""}
                </div>
              </div>
            ` : ""}

            <div class="lib-section">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
                <h3 class="lib-heading" style="margin:0;">Pustaka video (<span class="mono">${st.videos.length}</span>)</h3>
                ${verticalVideos.length > 1 ? `
                  <button type="button" id="btn-batch-all" class="btn btn-ghost btn-sm">
                    ${isBatch && ui.batchVideoIds.length === verticalVideos.length ? "Kosongkan batch" : isBatch ? `Batch (${ui.batchVideoIds.length})` : "Pilih semua batch"}
                  </button>
                ` : ""}
              </div>
              ${st.videos.length === 0 ? `
                <p class="mut" style="margin:8px 0 0; font-size:0.8125rem;">Belum ada video tersimpan. Unggah satu atau beberapa file video di atas untuk memulai.</p>
              ` : `
                <ul class="lib-list">
                  ${st.videos.map((v) => {
                    const active = v.id === ui.selectedVideoId;
                    const vLand = isLandscapeVideo(v);
                    const inBatch = !vLand && ui.batchVideoIds.includes(v.id);
                    return `
                      <li class="lib-row">
                        <button type="button" class="lib-check" data-toggle-batch="${esc(v.id)}" ${vLand ? "disabled" : ""} aria-pressed="${inBatch}" title="${vLand ? "Video 16:9 hanya 1 konten khusus YouTube" : "Tambahkan ke antrean batch"}" aria-label="${vLand ? "Video 16:9 tidak dapat digabung ke batch" : (inBatch ? "Keluarkan dari batch" : "Tambahkan ke batch") + ": " + esc(v.name)}">
                          <span class="check-box" style="${inBatch ? "background:var(--primary);border-color:var(--primary);color:var(--primary-fg);" : vLand ? "opacity:0.35;" : ""}" aria-hidden="true">${inBatch ? "✓" : vLand ? "-" : ""}</span>
                        </button>
                        <button type="button" class="lib-select-btn" data-select-video="${esc(v.id)}" aria-pressed="${active}">
                          <img class="thumb-sm" width="40" height="54" src="${esc(thumbUrl(v.id, v.thumbKey))}" alt="" onerror="this.style.visibility='hidden'" />
                          <span style="min-width:0; display:block;">
                            <span class="truncate" style="display:block; font-size:0.85rem; font-weight:600;">${esc(v.name)}</span>
                            <span class="mut mono" style="display:block; font-size:0.73rem;">${vLand ? "16:9 · " : ""}${fmtDur(v.durationSec)} · ${fmtBytes(v.sizeBytes)}${v.thumbCustom ? " · Thumb" : ""}</span>
                          </span>
                        </button>
                        <button type="button" class="btn btn-ghost btn-sm" data-del-video="${esc(v.id)}" data-del-name="${esc(v.name)}" aria-label="Hapus video ${esc(v.name)}">Hapus</button>
                      </li>`;
                  }).join("")}
                </ul>
              `}
            </div>
          </div>
        </section>

        <section id="stage-02" class="studio-col-mid editor-surface stack" aria-labelledby="stage-content-title" style="gap:16px; --stage-order:2;" data-motion-stage>
          <div>
            <h2 id="stage-content-title" class="stage-heading"><span class="stage-idx" aria-hidden="true">02</span> Konten, visibilitas, dan override</h2>
            <p class="stage-sub">
              ${isBatch
                ? `Mode Batch aktif (${activeVideos.length} video): atur judul tiap video di daftar batch, lalu caption, visibilitas, dan hashtag berlaku untuk seluruh batch.`
                : landscapeMode
                  ? "Video 16:9 terdeteksi: mode 1 konten khusus YouTube standar (tanpa tag #Shorts otomatis, batas durasi hingga 12 jam)."
                  : "Atur judul, caption, dan visibilitas umum, atau sesuaikan khusus per platform."}
            </p>
          </div>

          ${isBatch ? `
            <div class="batch-box">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <strong style="font-size:0.85rem;">Antrean Batch (<span class="mono">${activeVideos.length}</span> video)</strong>
                <button type="button" id="btn-clear-batch" class="btn btn-ghost btn-sm">Kembali ke mode tunggal</button>
              </div>
              <div class="batch-list">
                ${activeVideos.map((v, idx) => {
                  const val = ui.batchTitles[v.id] ?? cleanTitleFromFilename(v.name);
                  const schedDate = planned[idx];
                  return `
                    <div class="batch-row ${v.id === ui.selectedVideoId ? "active" : ""}">
                      <button type="button" style="border:0; background:transparent; padding:0; flex-shrink:0;" data-select-video="${esc(v.id)}" aria-label="Pratinjau ${esc(v.name)}">
                        <img class="thumb-sm" width="40" height="54" src="${esc(thumbUrl(v.id, v.thumbKey))}" alt="" onerror="this.style.visibility='hidden'" />
                      </button>
                      <div style="flex:1; min-width:0; display:flex; flex-direction:column; gap:4px;">
                        <label class="sr-only" for="batch-title-${esc(v.id)}">Judul video ${idx + 1}</label>
                        <input id="batch-title-${esc(v.id)}" class="input" style="min-height:44px; font-size:0.85rem;" maxlength="150" placeholder="Judul video ${idx + 1}" value="${esc(val)}" data-batch-title="${esc(v.id)}" />
                        <div class="mut mono" style="font-size:0.72rem; display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
                          <span class="truncate">${esc(v.name)}</span>
                          <span>${schedDate ? fmtShortDateTime(schedDate) : ui.scheduleMode === "now" ? "Kirim sekarang" : "Jadwal belum disetel"}</span>
                        </div>
                      </div>
                      <button type="button" class="btn btn-ghost btn-sm" data-toggle-batch="${esc(v.id)}" aria-label="Keluarkan ${esc(v.name)} dari batch">Hapus</button>
                    </div>`;
                }).join("")}
              </div>
            </div>
          ` : ""}

          ${selPlats.length > 0 ? `
            <div class="tab-row" role="tablist" aria-label="Pilihan teks dan visibilitas per platform">
              <button type="button" role="tab" aria-selected="${ui.contentTab === "default"}" class="tab-chip ${ui.contentTab === "default" ? "active" : ""}" data-ctab="default">
                Semua platform (Default)
              </button>
              ${selPlats.map((pl) => {
                const hasOv = !!(
                  (ui.overrides[pl]?.title || "").trim() ||
                  (ui.overrides[pl]?.caption || "").trim() ||
                  (ui.overrides[pl]?.visibility || "").trim()
                );
                return `
                  <button type="button" role="tab" aria-selected="${ui.contentTab === pl}" class="tab-chip ${ui.contentTab === pl ? "active" : ""}" data-ctab="${pl}">
                    ${platformSvg(pl)}
                    <span>${SPECS[pl].short}${hasOv ? " (khusus)" : ""}</span>
                  </button>`;
              }).join("")}
            </div>
          ` : ""}

          ${ui.contentTab === "default" ? `
            ${!isBatch ? `
              <div>
                <label class="field-label" for="inp-title">
                  <span>Judul video</span>
                  <span class="field-counter" id="title-counter">${ui.title.length}/100 (batas YouTube)</span>
                </label>
                <input id="inp-title" class="input" maxlength="150" placeholder="Contoh: Tutorial singkat setup server Rust" value="${esc(ui.title)}" />
              </div>
            ` : ""}
            <div>
              <label class="field-label" for="inp-caption">
                <span>${isBatch ? "Caption bersama untuk semua video batch" : "Caption atau deskripsi"}</span>
                <span class="field-counter" id="cap-counter">${ui.caption.length}/2000 karakter</span>
              </label>
              <textarea id="inp-caption" class="textarea" placeholder="Tulis deskripsi utama untuk seluruh platform tujuan...">${esc(ui.caption)}</textarea>
            </div>
            <div>
              <span class="field-label">
                <span>Visibilitas publikasi</span>
                <span class="mut">Dapat ditimpa di tab platform</span>
              </span>
              <div class="seg-group" role="group" aria-label="Visibilitas default postingan">
                ${GLOBAL_VIS_OPTIONS.map((opt) => `
                  <button type="button" class="tab-chip ${ui.visibility === opt.value ? "active" : ""}" aria-pressed="${ui.visibility === opt.value}" data-global-vis="${opt.value}">
                    ${opt.label}
                  </button>
                `).join("")}
              </div>
              <div class="vis-summary">
                ${selPlats.length > 0
                  ? `Hasil per platform: ${selPlats.map((pl) => {
                      const code = resolvePlatformVisCode(pl, ui.visibility, ui.overrides[pl]?.visibility);
                      return `${SPECS[pl].short}: ${shortVisLabel(pl, code)}`;
                    }).join(" · ")}`
                  : "Pilih akun tujuan di kolom kanan untuk melihat pemetaan visibilitas tiap platform."}
              </div>
            </div>
          ` : `
            <div class="uri-box stack panel-unfold" style="gap:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <strong style="font-size:0.85rem;">Pengaturan khusus ${SPECS[ui.contentTab].label}</strong>
                <button type="button" id="btn-reset-ov" class="btn btn-ghost btn-sm">Kembali ke default</button>
              </div>
              ${SPECS[ui.contentTab].titleMax > 0 ? `
                <div>
                  <label class="field-label" for="inp-ov-title">
                    <span>Judul khusus ${SPECS[ui.contentTab].short}</span>
                    <span class="field-counter" id="ov-title-counter">${(ui.overrides[ui.contentTab]?.title || "").length}/${SPECS[ui.contentTab].titleMax}</span>
                  </label>
                  <input id="inp-ov-title" class="input" maxlength="${SPECS[ui.contentTab].titleMax}" placeholder="${esc(ui.title || "Kosongkan untuk memakai judul default")}" value="${esc(ui.overrides[ui.contentTab]?.title || "")}" />
                </div>
              ` : ""}
              <div>
                <label class="field-label" for="inp-ov-caption">
                  <span>Caption khusus ${SPECS[ui.contentTab].short}</span>
                  <span class="field-counter" id="ov-cap-counter">${(ui.overrides[ui.contentTab]?.caption || "").length}/${SPECS[ui.contentTab].capMax}</span>
                </label>
                <textarea id="inp-ov-caption" class="textarea" maxlength="${SPECS[ui.contentTab].capMax}" placeholder="${esc(ui.caption || "Kosongkan untuk memakai caption default")}">${esc(ui.overrides[ui.contentTab]?.caption || "")}</textarea>
              </div>
              <div>
                <label class="field-label" for="inp-ov-vis">
                  <span>Visibilitas khusus ${SPECS[ui.contentTab].short}</span>
                  <span class="mut">Opsional</span>
                </label>
                <select id="inp-ov-vis" class="select">
                  <option value="">Ikuti default (${esc(shortVisLabel(ui.contentTab, resolvePlatformVisCode(ui.contentTab, ui.visibility, "")))})</option>
                  ${(PLATFORM_VIS_OPTIONS[ui.contentTab] || []).map((opt) => `
                    <option value="${opt.value}" ${(ui.overrides[ui.contentTab]?.visibility || "") === opt.value ? "selected" : ""}>${esc(opt.label)}</option>
                  `).join("")}
                </select>
              </div>
            </div>
          `}

          <div style="border-top:1px solid var(--line); padding-top:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
              <label class="field-label" for="inp-hashtags" style="margin-bottom:0;">
                Hashtag (<span id="tag-count" class="mono">${tags.length}</span>)
              </label>
              <button type="button" id="btn-toggle-preset" class="btn btn-ghost btn-sm" aria-expanded="${ui.showPresetForm}">Simpan sebagai preset</button>
            </div>
            <input id="inp-hashtags" class="input" placeholder="Contoh: #tutorial #coding #shorts" value="${esc(ui.hashtagInput)}" />

            ${ui.showPresetForm ? `
              <div class="panel-unfold" style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">
                <label class="sr-only" for="inp-preset-name">Nama preset hashtag</label>
                <input id="inp-preset-name" class="input" style="flex:1; min-width:180px;" placeholder="Nama preset (contoh: Konten Edukasi)" value="${esc(ui.presetName)}" />
                <button type="button" id="btn-save-preset" class="btn btn-sec">Simpan preset</button>
              </div>
            ` : ""}

            ${st.presets.length > 0 ? `
              <div class="preset-list" aria-label="Daftar preset hashtag">
                <span class="mut" style="font-size:0.75rem;">Preset tersimpan:</span>
                ${st.presets.map((pr) => `
                  <span class="preset-item">
                    <button type="button" class="preset-apply" data-apply-preset="${esc(pr.id)}" title="${esc(pr.hashtags.map((t) => "#" + t).join(" "))}">+ ${esc(pr.name)}</button>
                    <button type="button" class="preset-del" data-del-preset="${esc(pr.id)}" aria-label="Hapus preset ${esc(pr.name)}">×</button>
                  </span>
                `).join("")}
              </div>
            ` : ""}
          </div>
        </section>

        <div class="studio-col-right dispatch-panel">
          <section id="stage-03" class="open-band" aria-labelledby="stage-dest-title" data-motion-stage style="--stage-order:3;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
              <div>
                <h2 id="stage-dest-title" class="stage-heading"><span class="stage-idx" aria-hidden="true">03</span> Akun tujuan</h2>
                <p class="stage-sub">
                  ${st.accounts.length === 0
                    ? "Belum ada akun terhubung. Tambahkan lewat tombol Kredensial di pojok kanan atas."
                    : landscapeMode
                      ? "Video 16:9 hanya dapat dikirim ke 1 platform (YouTube)."
                      : "Pilih akun platform untuk pengiriman serentak."}
                </p>
              </div>
              ${st.accounts.length > 0 && !landscapeMode ? `
                <button type="button" id="btn-toggle-all" class="btn btn-ghost btn-sm">
                  ${ui.pickedAccounts.size === st.accounts.length ? "Batalkan" : "Pilih semua"}
                </button>
              ` : ""}
            </div>

            <div class="plat-grid">
              ${PLATFORMS.map((pl) => {
                const sp = SPECS[pl];
                const accs = st.accounts.filter((a) => a.platform === pl);
                const blockedBy16x9 = landscapeMode && pl !== "youtube";
                if (accs.length === 0) {
                  return `
                    <div class="plat-card ${blockedBy16x9 ? "disabled-plat" : "empty"}">
                      <div style="display:flex; align-items:center; gap:10px;">
                        <span class="plat-badge">${platformSvg(pl)}</span>
                        <div>
                          <div style="font-size:0.85rem; font-weight:600;">${sp.label}</div>
                          <div class="mut" style="font-size:0.75rem;">${blockedBy16x9 ? "Khusus video 9:16" : "Belum terhubung"}</div>
                        </div>
                      </div>
                    </div>`;
                }
                return accs.map((a) => {
                  const sel = !blockedBy16x9 && ui.pickedAccounts.has(a.id);
                  const platSub = blockedBy16x9
                    ? "Khusus video 9:16"
                    : pl === "youtube" && landscapeMode
                      ? "YouTube 16:9 · maks 12 jam"
                      : `${sp.label} · maks ${sp.maxDur} dtk`;
                  return `
                    <button type="button" class="plat-card ${blockedBy16x9 ? "disabled-plat" : sel ? "selected" : ""}" data-toggle-acc="${esc(a.id)}" ${blockedBy16x9 ? "disabled" : ""} aria-pressed="${sel}">
                      <span style="display:flex; align-items:center; gap:10px; min-width:0;">
                        <span class="plat-badge">${platformSvg(pl)}</span>
                        <span style="min-width:0; display:block;">
                          <span class="truncate" style="display:block; font-size:0.85rem; font-weight:600;">${esc(a.displayName || a.externalId)}</span>
                          <span class="mut mono" style="display:block; font-size:0.73rem;">${platSub}</span>
                        </span>
                      </span>
                      <span class="check-box" aria-hidden="true">${sel ? "✓" : ""}</span>
                    </button>`;
                }).join("");
              }).join("")}
            </div>

            ${durWarnings.length > 0 ? `
              <div class="alert alert-warn panel-unfold" role="alert" style="margin-top:14px; flex-direction:column; gap:4px;">
                <strong>Durasi video melebihi batas platform terpilih:</strong>
                ${durWarnings.map((w) => `<div>${esc(w)}</div>`).join("")}
              </div>
            ` : ""}
          </section>

          <section id="stage-04" class="publish-bar stack" aria-labelledby="stage-sched-title" style="gap:14px; --stage-order:4;" data-motion-stage>
            <div>
              <h2 id="stage-sched-title" class="stage-heading"><span class="stage-idx" aria-hidden="true">04</span> Waktu publikasi</h2>
              <p class="stage-sub">Zona waktu perangkat: <span class="mono">${esc(tz)}</span></p>
            </div>

            <div class="seg-group" role="group" aria-label="Mode waktu pengiriman">
              <button type="button" class="tab-chip ${ui.scheduleMode === "now" ? "active" : ""}" aria-pressed="${ui.scheduleMode === "now"}" data-sched-mode="now">Sekarang</button>
              <button type="button" class="tab-chip ${ui.scheduleMode === "later" ? "active" : ""}" aria-pressed="${ui.scheduleMode === "later"}" data-sched-mode="later">Jadwal</button>
              <button type="button" class="tab-chip ${ui.scheduleMode === "slot" ? "active" : ""}" aria-pressed="${ui.scheduleMode === "slot"}" data-sched-mode="slot">Slot otomatis</button>
              ${!landscapeMode ? `<button type="button" class="tab-chip ${ui.scheduleMode === "spacing" ? "active" : ""}" aria-pressed="${ui.scheduleMode === "spacing"}" data-sched-mode="spacing">Auto-Spacing</button>` : ""}
            </div>

            ${ui.scheduleMode === "later" ? `
              <div class="uri-box stack panel-unfold" style="gap:10px;">
                <div style="display:flex; flex-wrap:wrap; gap:8px;">
                  <button type="button" class="btn btn-sec btn-sm" data-quick-sched="plus1h">+1 jam</button>
                  <button type="button" class="btn btn-sec btn-sm" data-quick-sched="tonight">Malam 19:00</button>
                  <button type="button" class="btn btn-sec btn-sm" data-quick-sched="tmrMorning">Besok 08:00</button>
                  <button type="button" class="btn btn-sec btn-sm" data-quick-sched="tmrNight">Besok 19:00</button>
                  ${st.slots.length > 0 ? `<button type="button" class="btn btn-outline btn-sm" data-quick-sched="nextSlot">Slot kosong berikutnya</button>` : ""}
                </div>
                <div>
                  <label class="field-label" for="inp-sched-at">Tanggal dan jam terbit</label>
                  <input id="inp-sched-at" type="datetime-local" class="input" value="${esc(ui.scheduleAt)}" required />
                </div>
              </div>
            ` : ""}

            ${ui.scheduleMode === "slot" ? `
              <div class="uri-box stack panel-unfold" style="gap:10px;">
                ${st.slots.length === 0 ? `
                  <div class="mut" style="font-size:0.8rem;">Belum ada slot jadwal tersimpan. Buat slot rutin agar video otomatis masuk ke jam kosong berikutnya.</div>
                  <div style="display:flex; flex-wrap:wrap; gap:8px;">
                    <button type="button" id="btn-seed-slots-studio" class="btn btn-sec btn-sm">Buat slot 12:00 & 19:00</button>
                    <a href="/calendar" id="link-to-calendar-slots" class="btn btn-ghost btn-sm">Atur di Kalender</a>
                  </div>
                ` : `
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <strong style="font-size:0.8rem;">Slot otomatis (${st.slots.length} slot aktif)</strong>
                    <a href="/calendar" id="link-to-calendar-slots" class="btn btn-ghost btn-sm">Kelola</a>
                  </div>
                  ${activeVideos.length > 0 ? `
                    <ul class="batch-preview-list">
                      ${activeVideos.map((v, i) => `
                        <li class="batch-preview-item">
                          <span class="truncate">${esc(isBatch ? (ui.batchTitles[v.id] || v.name) : v.name)}</span>
                          <span class="mono" style="flex-shrink:0;">${planned[i] ? fmtShortDateTime(planned[i]) : "Penuh"}</span>
                        </li>
                      `).join("")}
                    </ul>
                  ` : `<div class="mut" style="font-size:0.78rem;">Pilih minimal 1 video untuk melihat slot otomatis.</div>`}
                `}
              </div>
            ` : ""}

            ${ui.scheduleMode === "spacing" ? `
              <div class="uri-box stack panel-unfold" style="gap:10px;">
                <div>
                  <label class="field-label" for="inp-space-start">Mulai dari</label>
                  <input id="inp-space-start" type="datetime-local" class="input" value="${esc(ui.spacingStart)}" required />
                </div>
                <div>
                  <label class="field-label" for="sel-space-hours">Jarak antar video</label>
                  <select id="sel-space-hours" class="select">
                    ${SPACING_PRESETS.map((sp) => `
                      <option value="${sp.hours}" ${Number(ui.spacingHours) === sp.hours ? "selected" : ""}>${sp.label}</option>
                    `).join("")}
                  </select>
                </div>
                ${activeVideos.length > 0 ? `
                  <ul class="batch-preview-list">
                    ${activeVideos.map((v, i) => `
                      <li class="batch-preview-item">
                        <span class="truncate">${esc(isBatch ? (ui.batchTitles[v.id] || v.name) : v.name)}</span>
                        <span class="mono" style="flex-shrink:0;">${planned[i] ? fmtShortDateTime(planned[i]) : "-"}</span>
                      </li>
                    `).join("")}
                  </ul>
                ` : ""}
              </div>
            ` : ""}

            <div class="stack" style="gap:8px; padding-top:4px;">
              <button type="submit" id="btn-submit-post" class="btn btn-lg" style="width:100%;"
                ${activeVideos.length === 0 || ui.pickedAccounts.size === 0 || durWarnings.length > 0 || slotMissing ? "disabled" : ""}>
                ${isBatch
                  ? ui.scheduleMode === "now"
                    ? `Publikasikan ${activeVideos.length} video (${totalJobsToCreate} job)`
                    : `Jadwalkan ${activeVideos.length} video (${totalJobsToCreate} job)`
                  : ui.scheduleMode === "now"
                    ? `Publikasikan ke ${ui.pickedAccounts.size} akun`
                    : `Jadwalkan ke ${ui.pickedAccounts.size} akun`}
              </button>
              <a href="/queue" id="link-to-queue" class="btn btn-ghost btn-sm" style="width:100%;">Buka halaman Antrean</a>
            </div>
          </section>
        </div>
      </form>
    `;

    bindUploadEvents();
  }

  function bindUploadEvents() {
    const privBtn = document.getElementById("btn-hide-priv");
    if (privBtn) privBtn.onclick = () => { ui.hidePrivacyBanner = true; render(); };

    const dz = document.getElementById("dropzone");
    const fi = document.getElementById("file-input");
    dz.onclick = () => { if (ui.uploadProgress === null) fi.click(); };
    dz.ondragover = (e) => { e.preventDefault(); dz.classList.add("drag"); };
    dz.ondragleave = () => dz.classList.remove("drag");
    dz.ondrop = (e) => {
      e.preventDefault();
      dz.classList.remove("drag");
      const files = [...(e.dataTransfer.files || [])];
      if (files.length > 0) uploadVideoFiles(files);
    };
    fi.onchange = () => {
      const files = [...(fi.files || [])];
      fi.value = "";
      if (files.length > 0) uploadVideoFiles(files);
    };

    const batchAllBtn = document.getElementById("btn-batch-all");
    if (batchAllBtn) {
      batchAllBtn.onclick = () => {
        const verts = ui.state.videos.filter((v) => !isLandscapeVideo(v));
        if (ui.batchVideoIds.length === verts.length) {
          ui.batchVideoIds = [];
        } else {
          ui.batchVideoIds = verts.map((v) => v.id);
          verts.forEach((v) => {
            if (!ui.batchTitles[v.id]) ui.batchTitles[v.id] = cleanTitleFromFilename(v.name);
          });
        }
        render();
      };
    }

    const clearBatchBtn = document.getElementById("btn-clear-batch");
    if (clearBatchBtn) {
      clearBatchBtn.onclick = () => {
        ui.batchVideoIds = [];
        render();
      };
    }

    document.querySelectorAll("[data-toggle-batch]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-toggle-batch");
        const v = ui.state.videos.find((x) => x.id === id);
        if (v && isLandscapeVideo(v)) {
          notify("bad", "Video 16:9 hanya dapat dikirim 1 konten khusus YouTube (tidak masuk batch)");
          return;
        }
        const idx = ui.batchVideoIds.indexOf(id);
        if (idx >= 0) {
          ui.batchVideoIds.splice(idx, 1);
        } else {
          ui.batchVideoIds.push(id);
          if (v && !ui.batchTitles[id]) ui.batchTitles[id] = cleanTitleFromFilename(v.name);
        }
        render();
      };
    });

    document.querySelectorAll("[data-batch-title]").forEach((inp) => {
      inp.oninput = () => {
        ui.batchTitles[inp.getAttribute("data-batch-title")] = inp.value;
      };
    });

    const thumbBtn = document.getElementById("btn-upload-thumb");
    const thumbInp = document.getElementById("thumb-file-input");
    if (thumbBtn && thumbInp) {
      thumbBtn.onclick = () => { if (!ui.thumbUploading) thumbInp.click(); };
      thumbInp.onchange = () => {
        const f = thumbInp.files?.[0];
        if (f && ui.selectedVideoId) uploadThumbFile(ui.selectedVideoId, f);
      };
    }

    const resetThumbBtn = document.getElementById("btn-reset-thumb");
    if (resetThumbBtn) {
      resetThumbBtn.onclick = () => {
        if (ui.selectedVideoId && !ui.thumbUploading) resetThumb(ui.selectedVideoId);
      };
    }

    document.querySelectorAll("[data-select-video]").forEach((el) => {
      el.onclick = () => {
        ui.selectedVideoId = el.getAttribute("data-select-video");
        const v = ui.state.videos.find((x) => x.id === ui.selectedVideoId);
        if (v && isLandscapeVideo(v)) {
          applyLandscapeConstraints(v);
        }
        render();
      };
    });

    document.querySelectorAll("[data-del-video]").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute("data-del-video");
        const name = btn.getAttribute("data-del-name");
        if (!confirm(`Hapus video "${name}" dari pustaka?`)) return;
        const r = await fetch(`/api/videos/${id}`, { method: "DELETE" });
        if (r.ok) {
          notify("ok", "Video dihapus dari pustaka");
          await refreshState();
          render();
        } else {
          const j = await r.json().catch(() => ({}));
          notify("bad", j.error || "Gagal menghapus video");
        }
      };
    });

    const toggleAll = document.getElementById("btn-toggle-all");
    if (toggleAll) {
      toggleAll.onclick = () => {
        if (ui.pickedAccounts.size === ui.state.accounts.length) {
          ui.pickedAccounts.clear();
        } else {
          ui.state.accounts.forEach((a) => ui.pickedAccounts.add(a.id));
        }
        render();
      };
    }

    document.querySelectorAll("[data-toggle-acc]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-toggle-acc");
        if (ui.pickedAccounts.has(id)) ui.pickedAccounts.delete(id);
        else ui.pickedAccounts.add(id);
        render();
      };
    });

    document.querySelectorAll("[data-ctab]").forEach((btn) => {
      btn.onclick = () => {
        ui.contentTab = btn.getAttribute("data-ctab");
        render();
      };
    });

    const inpTitle = document.getElementById("inp-title");
    if (inpTitle) {
      inpTitle.oninput = () => {
        ui.title = inpTitle.value;
        document.getElementById("title-counter").textContent = `${ui.title.length}/100 (batas YouTube)`;
      };
    }

    const inpCap = document.getElementById("inp-caption");
    if (inpCap) {
      inpCap.oninput = () => {
        ui.caption = inpCap.value;
        document.getElementById("cap-counter").textContent = `${ui.caption.length}/2000 karakter`;
      };
    }

    const resetOv = document.getElementById("btn-reset-ov");
    if (resetOv) {
      resetOv.onclick = () => {
        delete ui.overrides[ui.contentTab];
        render();
      };
    }

    document.querySelectorAll("[data-global-vis]").forEach((btn) => {
      btn.onclick = () => {
        ui.visibility = btn.getAttribute("data-global-vis");
        render();
      };
    });

    const inpOvTitle = document.getElementById("inp-ov-title");
    if (inpOvTitle) {
      inpOvTitle.oninput = () => {
        const cur = ui.overrides[ui.contentTab] || { title: "", caption: "", visibility: "" };
        cur.title = inpOvTitle.value;
        ui.overrides[ui.contentTab] = cur;
        document.getElementById("ov-title-counter").textContent = `${cur.title.length}/${SPECS[ui.contentTab].titleMax}`;
      };
    }

    const inpOvCap = document.getElementById("inp-ov-caption");
    if (inpOvCap) {
      inpOvCap.oninput = () => {
        const cur = ui.overrides[ui.contentTab] || { title: "", caption: "", visibility: "" };
        cur.caption = inpOvCap.value;
        ui.overrides[ui.contentTab] = cur;
        document.getElementById("ov-cap-counter").textContent = `${cur.caption.length}/${SPECS[ui.contentTab].capMax}`;
      };
    }

    const inpOvVis = document.getElementById("inp-ov-vis");
    if (inpOvVis) {
      inpOvVis.onchange = () => {
        const cur = ui.overrides[ui.contentTab] || { title: "", caption: "", visibility: "" };
        cur.visibility = inpOvVis.value;
        ui.overrides[ui.contentTab] = cur;
        render();
      };
    }

    const inpTags = document.getElementById("inp-hashtags");
    if (inpTags) {
      inpTags.oninput = () => {
        ui.hashtagInput = inpTags.value;
        document.getElementById("tag-count").textContent = String(parsedHashtags().length);
      };
    }

    document.getElementById("btn-toggle-preset").onclick = () => {
      ui.showPresetForm = !ui.showPresetForm;
      render();
    };

    const inpPreset = document.getElementById("inp-preset-name");
    if (inpPreset) inpPreset.oninput = () => { ui.presetName = inpPreset.value; };

    const btnSavePreset = document.getElementById("btn-save-preset");
    if (btnSavePreset) {
      btnSavePreset.onclick = async () => {
        const tags = parsedHashtags();
        if (!ui.presetName.trim() || tags.length === 0) {
          notify("bad", "Isi hashtag terlebih dahulu lalu beri nama preset");
          return;
        }
        const r = await fetch("/api/presets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: ui.presetName.trim(), hashtags: tags }),
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok) {
          ui.presetName = "";
          ui.showPresetForm = false;
          notify("ok", "Preset hashtag disimpan");
          await refreshState();
          render();
        } else {
          notify("bad", j.error || "Gagal menyimpan preset");
        }
      };
    }

    document.querySelectorAll("[data-apply-preset]").forEach((btn) => {
      btn.onclick = () => {
        const pr = ui.state.presets.find((p) => p.id === btn.getAttribute("data-apply-preset"));
        if (!pr) return;
        const merged = [...new Set([...parsedHashtags(), ...pr.hashtags])];
        ui.hashtagInput = merged.map((t) => "#" + t).join(" ");
        render();
      };
    });

    document.querySelectorAll("[data-del-preset]").forEach((btn) => {
      btn.onclick = async () => {
        await fetch(`/api/presets/${btn.getAttribute("data-del-preset")}`, { method: "DELETE" });
        await refreshState();
        render();
      };
    });

    document.querySelectorAll("[data-sched-mode]").forEach((btn) => {
      btn.onclick = () => {
        ui.scheduleMode = btn.getAttribute("data-sched-mode");
        render();
      };
    });

    document.querySelectorAll("[data-quick-sched]").forEach((btn) => {
      btn.onclick = () => {
        const kind = btn.getAttribute("data-quick-sched");
        if (kind === "nextSlot") {
          const next = computeNextFreeSlots(1, ui.state.jobs, ui.state.slots);
          if (next.length > 0) {
            ui.scheduleAt = toLocalDt(next[0]);
            render();
          } else {
            notify("bad", "Belum ada slot kosong yang tersedia");
          }
          return;
        }
        const d = new Date();
        if (kind === "plus1h") d.setHours(d.getHours() + 1);
        else if (kind === "tonight") {
          d.setHours(19, 0, 0, 0);
          if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
        } else if (kind === "tmrMorning") {
          d.setDate(d.getDate() + 1);
          d.setHours(8, 0, 0, 0);
        } else {
          d.setDate(d.getDate() + 1);
          d.setHours(19, 0, 0, 0);
        }
        ui.scheduleAt = toLocalDt(d);
        render();
      };
    });

    const inpSched = document.getElementById("inp-sched-at");
    if (inpSched) inpSched.onchange = () => { ui.scheduleAt = inpSched.value; render(); };

    const inpSpaceStart = document.getElementById("inp-space-start");
    if (inpSpaceStart) inpSpaceStart.onchange = () => { ui.spacingStart = inpSpaceStart.value; render(); };

    const selSpaceHours = document.getElementById("sel-space-hours");
    if (selSpaceHours) {
      selSpaceHours.onchange = () => {
        ui.spacingHours = Number(selSpaceHours.value) || 24;
        render();
      };
    }

    const seedStudioBtn = document.getElementById("btn-seed-slots-studio");
    if (seedStudioBtn) seedStudioBtn.onclick = () => seedDefaultSlots();

    const calSlotsLink = document.getElementById("link-to-calendar-slots");
    if (calSlotsLink) {
      calSlotsLink.onclick = (e) => {
        e.preventDefault();
        navigate("/calendar");
      };
    }

    const queueLink = document.getElementById("link-to-queue");
    if (queueLink) {
      queueLink.onclick = (e) => {
        e.preventDefault();
        navigate("/queue");
      };
    }

    document.getElementById("post-form").onsubmit = async (e) => {
      e.preventDefault();
      const activeVideos = getActiveVideos();
      if (activeVideos.length === 0) {
        notify("bad", "Pilih minimal satu video terlebih dahulu");
        return;
      }
      if (ui.scheduleMode === "later" && !ui.scheduleAt) {
        notify("bad", "Pilih tanggal dan waktu jadwal terlebih dahulu");
        return;
      }
      if (ui.scheduleMode === "spacing" && !ui.spacingStart) {
        ui.spacingStart = defaultSpacingStart();
      }
      const planned = computePlannedSchedules(activeVideos);
      if (ui.scheduleMode === "slot" && planned.length < activeVideos.length) {
        notify("bad", "Slot jadwal otomatis belum mencukupi. Tambahkan slot di halaman Kalender.");
        return;
      }

      const btn = document.getElementById("btn-submit-post");
      btn.disabled = true;
      try {
        const cleanOverrides = {};
        for (const [k, v] of Object.entries(ui.overrides)) {
          if ((v.title && v.title.trim()) || (v.caption && v.caption.trim()) || (v.visibility && v.visibility.trim())) {
            cleanOverrides[k] = {
              title: v.title?.trim() || undefined,
              caption: v.caption?.trim() || undefined,
              visibility: v.visibility?.trim() || undefined,
            };
          }
        }

        const isBatch = ui.batchVideoIds.length > 0;
        let r;
        if (isBatch) {
          const items = activeVideos.map((v, i) => ({
            videoId: v.id,
            title: (ui.batchTitles[v.id] ?? cleanTitleFromFilename(v.name)).trim() || undefined,
            scheduleAt: planned[i] ? planned[i].toISOString() : null,
          }));
          r = await fetch("/api/posts/batch", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items,
              accountIds: [...ui.pickedAccounts],
              caption: ui.caption.trim() || undefined,
              visibility: ui.visibility || undefined,
              hashtags: parsedHashtags(),
              overrides: cleanOverrides,
            }),
          });
        } else {
          r = await fetch("/api/posts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              videoId: activeVideos[0].id,
              accountIds: [...ui.pickedAccounts],
              title: ui.title.trim() || undefined,
              caption: ui.caption.trim() || undefined,
              visibility: ui.visibility || undefined,
              hashtags: parsedHashtags(),
              scheduleAt: planned[0] ? planned[0].toISOString() : null,
              overrides: cleanOverrides,
            }),
          });
        }

        const j = await r.json().catch(() => ({}));
        if (r.ok) {
          notify("ok", `${j.jobIds.length} antrean berhasil dibuat`);
          ui.pickedAccounts.clear();
          ui.batchVideoIds = [];
          ui.title = "";
          ui.caption = "";
          ui.overrides = {};
          ui.scheduleMode = "now";
          ui.scheduleAt = "";
          await refreshState(true);
          navigate("/queue");
        } else {
          notify("bad", j.error || "Gagal membuat antrean");
          btn.disabled = false;
        }
      } catch {
        notify("bad", "Gagal menghubungi server lokal");
        btn.disabled = false;
      }
    };
  }

  function uploadSingleVideo(file, onProgress) {
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/api/videos");
      xhr.setRequestHeader("x-filename", encodeURIComponent(file.name));
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };
      xhr.onload = () => {
        const j = JSON.parse(xhr.responseText || "{}");
        if (xhr.status === 200) resolve({ ok: true, video: j });
        else resolve({ ok: false, error: j.error || "Upload video gagal" });
      };
      xhr.onerror = () => resolve({ ok: false, error: "Gagal mengunggah video" });
      xhr.send(file);
    });
  }

  async function uploadVideoFiles(files) {
    if (!files || files.length === 0) return;
    const total = files.length;
    const uploaded = [];
    const failures = [];

    for (let i = 0; i < total; i++) {
      const f = files[i];
      ui.uploadBatchInfo = total > 1 ? { idx: i + 1, total, name: f.name } : null;
      ui.uploadProgress = 0;
      render();
      const res = await uploadSingleVideo(f, (pct) => {
        ui.uploadProgress = pct;
        render();
      });
      if (res.ok && res.video?.id) {
        uploaded.push(res.video);
      } else {
        failures.push(`${f.name}: ${res.error}`);
      }
    }

    ui.uploadProgress = null;
    ui.uploadBatchInfo = null;

    if (uploaded.length > 0) {
      ui.selectedVideoId = uploaded[0].id;
      const landUploaded = uploaded.filter((v) => isLandscapeVideo(v));
      const vertUploaded = uploaded.filter((v) => !isLandscapeVideo(v));

      if (total === 1 && landUploaded.length === 1) {
        applyLandscapeConstraints(landUploaded[0]);
      } else if (total > 1) {
        for (const v of vertUploaded) {
          if (!ui.batchVideoIds.includes(v.id)) ui.batchVideoIds.push(v.id);
          if (!ui.batchTitles[v.id]) ui.batchTitles[v.id] = cleanTitleFromFilename(v.name);
        }
        if (vertUploaded.length > 0 && ui.scheduleMode === "now") {
          ui.scheduleMode = (ui.state?.slots?.length || 0) > 0 ? "slot" : "spacing";
          if (!ui.spacingStart) ui.spacingStart = defaultSpacingStart();
        }
        if (vertUploaded.length === 0 && landUploaded.length > 0) {
          applyLandscapeConstraints(landUploaded[0]);
        }
      }

      if (failures.length === 0) {
        if (uploaded.length === 1 && landUploaded.length === 1) {
          notify("ok", `Video 16:9 "${uploaded[0].name}" diunggah (mode 1 konten khusus YouTube)`);
        } else if (uploaded.length === 1) {
          notify("ok", `Video "${uploaded[0].name}" berhasil diunggah`);
        } else if (landUploaded.length > 0 && vertUploaded.length > 0) {
          notify("ok", `${vertUploaded.length} video 9:16 masuk Batch. ${landUploaded.length} video 16:9 disimpan di Pustaka (khusus 1 konten YouTube).`);
        } else if (landUploaded.length > 0) {
          notify("ok", `${landUploaded.length} video 16:9 disimpan di Pustaka. Pilih 1 video per publikasi khusus YouTube.`);
        } else {
          notify("ok", `${uploaded.length} video berhasil diunggah dan masuk ke antrean Batch`);
        }
      } else {
        notify("bad", `${uploaded.length} berhasil, ${failures.length} gagal (${failures[0]})`);
      }
      await refreshState(true);
      render();
    } else if (failures.length > 0) {
      notify("bad", failures[0]);
      render();
    }
  }

  async function seedDefaultSlots() {
    for (const [hhmm, label] of [["12:00", "Siang"], ["19:00", "Malam"]]) {
      await fetch("/api/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dayOfWeek: -1, timeHhmm: hhmm, label }),
      });
    }
    notify("ok", "Slot harian 12:00 dan 19:00 berhasil ditambahkan");
    await refreshState(true);
    render();
  }

  async function uploadThumbFile(videoId, file) {
    ui.thumbUploading = true;
    render();
    try {
      const r = await fetch(`/api/videos/${encodeURIComponent(videoId)}/thumb`, {
        method: "POST",
        headers: { "x-filename": encodeURIComponent(file.name) },
        body: file,
      });
      const j = await r.json().catch(() => ({}));
      ui.thumbUploading = false;
      if (r.ok) {
        notify("ok", "Thumbnail kustom berhasil disimpan");
        await refreshState();
        render();
      } else {
        notify("bad", j.error || "Gagal mengunggah thumbnail");
        render();
      }
    } catch {
      ui.thumbUploading = false;
      notify("bad", "Gagal mengunggah thumbnail");
      render();
    }
  }

  async function resetThumb(videoId) {
    ui.thumbUploading = true;
    render();
    try {
      const r = await fetch(`/api/videos/${encodeURIComponent(videoId)}/thumb`, { method: "DELETE" });
      const j = await r.json().catch(() => ({}));
      ui.thumbUploading = false;
      if (r.ok) {
        notify("ok", "Thumbnail dikembalikan ke frame otomatis");
        await refreshState();
        render();
      } else {
        notify("bad", j.error || "Gagal mereset thumbnail");
        render();
      }
    } catch {
      ui.thumbUploading = false;
      notify("bad", "Gagal mereset thumbnail");
      render();
    }
  }

  function renderQueue(root) {
    const jobs = ui.state.jobs;
    const counts = {
      all: jobs.length,
      scheduled: jobs.filter((j) => j.status === "queued").length,
      processing: jobs.filter((j) => j.status === "processing").length,
      published: jobs.filter((j) => j.status === "published").length,
      failed: jobs.filter((j) => j.status === "failed").length,
    };

    const list = jobs.filter((j) => {
      if (ui.queueFilter === "scheduled") return j.status === "queued";
      if (ui.queueFilter === "processing") return j.status === "processing";
      if (ui.queueFilter === "published") return j.status === "published";
      if (ui.queueFilter === "failed") return j.status === "failed";
      return true;
    });

    const statusBadge = (j) => {
      const future = j.status === "queued" && j.scheduleAt && new Date(j.scheduleAt).getTime() > Date.now();
      if (j.status === "published") return `<span class="badge badge-ok">Terbit</span>`;
      if (j.status === "processing") return `<span class="badge">Diproses</span>`;
      if (j.status === "failed") return `<span class="badge badge-bad">Gagal</span>`;
      if (j.status === "cancelled") return `<span class="badge">Dibatalkan</span>`;
      return `<span class="badge badge-warn">${future ? "Terjadwal" : "Menunggu"}</span>`;
    };

    const filters = [
      ["all", "Semua", counts.all],
      ["scheduled", "Terjadwal / Antre", counts.scheduled],
      ["processing", "Diproses", counts.processing],
      ["published", "Selesai", counts.published],
      ["failed", "Gagal", counts.failed],
    ];

    root.innerHTML = `
      <div class="page-head" data-motion-stage style="--stage-order:0;">
        <div>
          <h1 class="page-title">Antrean dan Riwayat Publikasi</h1>
          <p class="page-sub">Diperbarui otomatis setiap 5 detik saat worker memproses pengiriman di latar belakang.</p>
        </div>
        <a href="/" id="btn-go-upload" class="btn">Buat upload baru</a>
      </div>

      <div class="stack" style="padding:24px 0 56px; gap:20px;">
        <div class="seg-group" role="tablist" aria-label="Filter status antrean" data-motion-stage style="--stage-order:1;">
          ${filters.map(([id, label, cnt]) => `
            <button type="button" role="tab" aria-selected="${ui.queueFilter === id}" class="tab-chip ${ui.queueFilter === id ? "active" : ""}" data-qfilter="${id}">
              <span>${label}</span>
              <span class="mono">(${cnt})</span>
            </button>
          `).join("")}
        </div>

        ${list.length === 0 ? `
          <div class="queue-empty" data-motion-stage style="--stage-order:2;">
            <div style="font-weight:700;">Belum ada pengiriman pada filter ini</div>
            <p class="mut" style="font-size:0.85rem; margin:6px 0 16px;">
              ${jobs.length === 0
                ? "Unggah video di Studio Publikasi lalu pilih akun tujuan untuk membuat antrean pertama."
                : "Tidak ada item yang cocok dengan filter status yang dipilih."}
            </p>
            ${jobs.length === 0 ? `<a href="/" id="btn-empty-upload" class="btn btn-outline">Buka Studio Upload</a>` : ""}
          </div>
        ` : `
          <div class="queue-ledger" data-motion-stage style="--stage-order:2;">
            ${list.map((j) => {
              const sp = SPECS[j.platform] || SPECS.youtube;
              const fr = describeError(j.error);
              const showRaw = ui.expandedErrors.has(j.id);
              return `
                <article class="queue-row reveal-row">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:14px;">
                    <div style="display:flex; align-items:flex-start; gap:12px; min-width:0;">
                      <img class="thumb-sm" width="40" height="54" src="${esc(thumbUrl(j.videoId, j.thumbKey))}" alt="" onerror="this.style.visibility='hidden'" />
                      <div style="min-width:0;">
                        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
                          <span class="badge">${platformSvg(j.platform)} ${sp.short}</span>
                          <span class="mut" style="font-size:0.8125rem;">${esc(j.account || "-")}</span>
                          ${statusBadge(j)}
                          ${j.visibility ? `<span class="badge">${esc(shortVisLabel(j.platform, j.visibility))}</span>` : ""}
                          ${j.attempts > 0 && j.status !== "published" ? `<span class="mut mono" style="font-size:0.74rem;">Percobaan ${j.attempts}/3</span>` : ""}
                        </div>
                        <h2 class="truncate" style="margin:6px 0 2px; font-size:0.95rem; font-weight:700;">${esc(j.title || j.video)}</h2>
                        <div class="mut mono" style="font-size:0.75rem;">
                          File: ${esc(j.video)}
                          ${j.scheduleAt ? ` · Jadwal: ${esc(new Date(j.scheduleAt).toLocaleString())}` : ""}
                          ${j.publishedAt ? ` · Terbit: ${esc(new Date(j.publishedAt).toLocaleString())}` : ""}
                        </div>
                      </div>
                    </div>

                    <div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px;">
                      ${j.publishedUrl ? `<a class="btn btn-ok btn-sm" href="${esc(j.publishedUrl)}" target="_blank" rel="noopener noreferrer">Buka postingan</a>` : ""}
                      ${j.status === "failed" || j.status === "cancelled" ? `<button type="button" class="btn btn-sm" data-job-act="retry" data-job-id="${esc(j.id)}">Ulangi</button>` : ""}
                      ${j.status === "queued" ? `<button type="button" class="btn btn-outline btn-sm" data-job-act="cancel" data-job-id="${esc(j.id)}">Batalkan</button>` : ""}
                    </div>
                  </div>

                  ${fr ? `
                    <div class="alert alert-bad" role="alert" style="margin-top:12px; flex-direction:column; align-items:stretch;">
                      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                        <div>
                          <div style="font-weight:700;">${esc(fr.summary)}</div>
                          ${fr.hint ? `<div style="font-size:0.8rem; margin-top:2px;">${esc(fr.hint)}</div>` : ""}
                        </div>
                        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px;">
                          ${fr.reconnect ? `<button type="button" class="btn btn-outline btn-sm" data-open-cred="${sp.provider}">Buka kredensial</button>` : ""}
                          ${j.error ? `<button type="button" class="btn btn-ghost btn-sm" data-toggle-raw="${esc(j.id)}" aria-expanded="${showRaw}">${showRaw ? "Tutup detail" : "Detail teknis"}</button>` : ""}
                        </div>
                      </div>
                      ${showRaw && j.error ? `<pre class="panel-unfold" style="margin:8px 0 0; padding:10px; background:var(--bg); color:var(--fg); border:1px solid var(--border); border-radius:2px; overflow-x:auto; font-size:0.75rem;">${esc(j.error)}</pre>` : ""}
                    </div>
                  ` : ""}
                </article>`;
            }).join("")}
          </div>
        `}
      </div>
    `;

    document.getElementById("btn-go-upload").onclick = (e) => { e.preventDefault(); navigate("/"); };
    const emptyUp = document.getElementById("btn-empty-upload");
    if (emptyUp) emptyUp.onclick = (e) => { e.preventDefault(); navigate("/"); };

    document.querySelectorAll("[data-qfilter]").forEach((btn) => {
      btn.onclick = () => {
        ui.queueFilter = btn.getAttribute("data-qfilter");
        render();
      };
    });
    document.querySelectorAll("[data-open-cred]").forEach((btn) => {
      btn.onclick = () => openCredentials(btn.getAttribute("data-open-cred"), btn);
    });
    document.querySelectorAll("[data-toggle-raw]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-toggle-raw");
        if (ui.expandedErrors.has(id)) ui.expandedErrors.delete(id);
        else ui.expandedErrors.add(id);
        render();
      };
    });
    document.querySelectorAll("[data-job-act]").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute("data-job-id");
        const action = btn.getAttribute("data-job-act");
        const r = await fetch(`/api/jobs/${id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        if (r.ok) {
          notify("ok", action === "retry" ? "Job dimasukkan ulang ke antrean" : "Job dibatalkan");
          await refreshState();
          render();
        } else {
          const j = await r.json().catch(() => ({}));
          notify("bad", j.error || "Gagal memperbarui status job");
        }
      };
    });
  }

  function renderCalendar(root) {
    const st = ui.state;
    const year = ui.calYear;
    const month = ui.calMonth;
    const todayKey = toLocalDateKey(new Date());
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);

    const jobsByDay = new Map();
    for (const j of st.jobs) {
      const refIso = j.scheduleAt || j.publishedAt || j.createdAt;
      if (!refIso) continue;
      const d = new Date(refIso);
      if (Number.isNaN(d.getTime())) continue;
      const key = toLocalDateKey(d);
      if (!jobsByDay.has(key)) jobsByDay.set(key, []);
      jobsByDay.get(key).push({ job: j, date: d });
    }

    const firstOfMonth = new Date(year, month, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const gridStart = new Date(year, month, 1 - startOffset);
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const key = toLocalDateKey(d);
      const dayItems = jobsByDay.get(key) || [];
      const dow = (d.getDay() + 6) % 7;
      const isFutureOrToday = d.getTime() >= todayMidnight.getTime();
      const slotTimes = isFutureOrToday
        ? [...new Set((st.slots || []).filter((s) => s.dayOfWeek === -1 || s.dayOfWeek === dow).map((s) => s.timeHhmm))]
        : [];
      const queuedCount = dayItems.filter((x) => x.job.status === "queued" || x.job.status === "processing").length;
      const pubCount = dayItems.filter((x) => x.job.status === "published").length;
      const failCount = dayItems.filter((x) => x.job.status === "failed").length;
      const freeSlotCount = Math.max(0, slotTimes.length - queuedCount);

      cells.push({
        date: d,
        key,
        inMonth: d.getMonth() === month,
        isToday: key === todayKey,
        isSelected: key === ui.calSelectedDate,
        queuedCount,
        pubCount,
        failCount,
        freeSlotCount,
      });
    }

    const selectedItems = (jobsByDay.get(ui.calSelectedDate) || []).sort((a, b) => a.date.getTime() - b.date.getTime());
    const [sy, sm, sd] = ui.calSelectedDate.split("-").map(Number);
    const selectedDateObj = new Date(sy || year, (sm || 1) - 1, sd || 1);
    const selDow = DAY_NAMES[(selectedDateObj.getDay() + 6) % 7];
    const selectedLabel = `${selDow}, ${selectedDateObj.getDate()} ${MONTH_NAMES[selectedDateObj.getMonth()]} ${selectedDateObj.getFullYear()}`;
    const nextFiveSlots = computeNextFreeSlots(5, st.jobs, st.slots);

    const dayLabel = (dow) => (dow === -1 ? "Setiap hari" : DAY_NAMES[dow] || "-");

    root.innerHTML = `
      <div class="page-head" data-motion-stage style="--stage-order:0;">
        <div>
          <h1 class="page-title">Kalender dan Slot Jadwal</h1>
          <p class="page-sub">Pantau distribusi publikasi bulanan dan atur jam slot otomatis untuk pengiriman tunggal maupun batch.</p>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button type="button" id="btn-cal-prev" class="btn btn-outline btn-sm" aria-label="Bulan sebelumnya">Sebelumnya</button>
          <button type="button" id="btn-cal-today" class="btn btn-sec btn-sm">Hari ini</button>
          <button type="button" id="btn-cal-next" class="btn btn-outline btn-sm" aria-label="Bulan berikutnya">Berikutnya</button>
          <a href="/" id="btn-cal-upload" class="btn btn-sm">Buat upload</a>
        </div>
      </div>

      <div class="cal-layout">
        <div class="stack" style="gap:20px; min-width:0;">
          <section class="editor-surface" aria-labelledby="cal-month-heading" data-motion-stage style="--stage-order:1;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
              <h2 id="cal-month-heading" class="stage-heading">${MONTH_NAMES[month]} <span class="mono">${year}</span></h2>
              <div style="display:flex; flex-wrap:wrap; gap:6px; font-size:0.72rem;">
                <span class="cal-pill queued">Terjadwal</span>
                <span class="cal-pill published">Terbit</span>
                <span class="cal-pill failed">Gagal</span>
                <span class="cal-pill slot">Slot kosong</span>
              </div>
            </div>

            <div class="cal-weekdays" aria-hidden="true">
              ${DAY_SHORT.map((d) => `<div class="cal-weekday">${d}</div>`).join("")}
            </div>
            <div class="cal-grid" role="grid" aria-label="Kalender publikasi ${MONTH_NAMES[month]} ${year}">
              ${cells.map((c) => `
                <button type="button" class="cal-cell ${c.inMonth ? "" : "other-month"} ${c.isToday ? "today" : ""} ${c.isSelected ? "selected" : ""}"
                  data-cal-day="${c.key}" aria-pressed="${c.isSelected}" aria-label="${c.date.getDate()} ${MONTH_NAMES[c.date.getMonth()]} ${c.date.getFullYear()}">
                  <span class="cal-day-num">${c.date.getDate()}</span>
                  <span class="cal-pills">
                    ${c.queuedCount > 0 ? `<span class="cal-pill queued">${c.queuedCount} antre</span>` : ""}
                    ${c.pubCount > 0 ? `<span class="cal-pill published">${c.pubCount} terbit</span>` : ""}
                    ${c.failCount > 0 ? `<span class="cal-pill failed">${c.failCount} gagal</span>` : ""}
                    ${c.freeSlotCount > 0 ? `<span class="cal-pill slot">+${c.freeSlotCount} slot</span>` : ""}
                  </span>
                </button>
              `).join("")}
            </div>
          </section>

          <section class="editor-surface stack" aria-labelledby="cal-detail-heading" style="gap:14px; --stage-order:2;" data-motion-stage>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
              <div>
                <h2 id="cal-detail-heading" class="stage-heading">${esc(selectedLabel)}</h2>
                <p class="stage-sub">${selectedItems.length} publikasi pada tanggal ini.</p>
              </div>
              <button type="button" id="btn-sched-on-day" class="btn btn-outline btn-sm">Jadwalkan video di tanggal ini</button>
            </div>

            ${selectedItems.length === 0 ? `
              <div class="queue-empty" style="padding:28px 16px;">
                <div style="font-weight:700;">Belum ada publikasi pada tanggal ini</div>
                <p class="mut" style="font-size:0.82rem; margin:6px 0 0;">Klik tombol di atas untuk membuka Studio dengan tanggal ini sudah terisi.</p>
              </div>
            ` : `
              <div class="queue-ledger">
                ${selectedItems.map(({ job: j, date }) => {
                  const sp = SPECS[j.platform] || SPECS.youtube;
                  const canResched = j.status === "queued" || j.status === "failed" || j.status === "cancelled";
                  return `
                    <article class="queue-row">
                      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px;">
                        <div style="display:flex; align-items:flex-start; gap:12px; min-width:0; flex:1;">
                          <img class="thumb-sm" width="40" height="54" src="${esc(thumbUrl(j.videoId, j.thumbKey))}" alt="" onerror="this.style.visibility='hidden'" />
                          <div style="min-width:0;">
                            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px;">
                              <span class="badge">${platformSvg(j.platform)} ${sp.short}</span>
                              <span class="badge ${j.status === "published" ? "badge-ok" : j.status === "failed" ? "badge-bad" : j.status === "queued" ? "badge-warn" : ""}">${esc(j.status)}</span>
                              <span class="mut mono" style="font-size:0.78rem;">${esc(date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</span>
                            </div>
                            <h3 class="truncate" style="margin:6px 0 2px; font-size:0.92rem; font-weight:700;">${esc(j.title || j.video)}</h3>
                            <div class="mut" style="font-size:0.78rem;">Akun: ${esc(j.account || "-")}</div>
                          </div>
                        </div>

                        ${canResched ? `
                          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
                            <label class="sr-only" for="resched-${esc(j.id)}">Ubah jadwal ${esc(j.title || j.video)}</label>
                            <input id="resched-${esc(j.id)}" type="datetime-local" class="input" style="width:auto; min-width:190px;" value="${esc(toLocalDt(date))}" />
                            <button type="button" class="btn btn-sec btn-sm" data-resched-job="${esc(j.id)}">Ubah jadwal</button>
                          </div>
                        ` : j.publishedUrl ? `
                          <a class="btn btn-ok btn-sm" href="${esc(j.publishedUrl)}" target="_blank" rel="noreferrer">Buka postingan</a>
                        ` : ""}
                      </div>
                    </article>`;
                }).join("")}
              </div>
            `}
          </section>
        </div>

        <aside class="dispatch-panel" aria-labelledby="slot-panel-heading" data-motion-stage style="--stage-order:2;">
          <div>
            <h2 id="slot-panel-heading" class="stage-heading"><span class="stage-idx" aria-hidden="true">SLOT</span> Slot Jadwal Otomatis</h2>
            <p class="stage-sub">Tentukan jam tayang rutin. Mode <strong>Slot otomatis</strong> di Studio akan mengisi jam kosong secara berurutan tanpa bentrok.</p>
          </div>

          <form id="slot-form" class="stack" style="gap:12px;">
            <div>
              <label class="field-label" for="sel-slot-day">Hari</label>
              <select id="sel-slot-day" class="select">
                <option value="-1" ${Number(ui.slotDay) === -1 ? "selected" : ""}>Setiap hari</option>
                ${DAY_NAMES.map((nm, idx) => `<option value="${idx}" ${Number(ui.slotDay) === idx ? "selected" : ""}>${nm}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="field-label" for="inp-slot-time">Jam lokal</label>
              <input id="inp-slot-time" type="time" class="input" value="${esc(ui.slotTime)}" required />
            </div>
            <div>
              <label class="field-label" for="inp-slot-label">Label (opsional)</label>
              <input id="inp-slot-label" class="input" maxlength="40" placeholder="Contoh: Prime time malam" value="${esc(ui.slotLabel)}" />
            </div>
            <button type="submit" class="btn" style="width:100%;">Tambah slot jadwal</button>
          </form>

          ${st.slots.length === 0 ? `
            <div class="uri-box stack" style="gap:10px;">
              <div class="mut" style="font-size:0.8rem;">Belum ada slot jadwal rutin.</div>
              <button type="button" id="btn-seed-slots-cal" class="btn btn-sec btn-sm" style="width:100%;">Isi slot populer (12:00 & 19:00 setiap hari)</button>
            </div>
          ` : `
            <div class="stack" style="gap:8px; border-top:1px solid var(--line); padding-top:14px;">
              <div style="font-size:0.82rem; font-weight:700;">Slot aktif (<span class="mono">${st.slots.length}</span>)</div>
              ${st.slots.map((s) => `
                <div class="slot-row">
                  <div style="min-width:0;">
                    <div class="mono" style="font-weight:700; font-size:0.88rem;">${esc(s.timeHhmm)} · ${esc(dayLabel(s.dayOfWeek))}</div>
                    ${s.label ? `<div class="mut truncate" style="font-size:0.75rem;">${esc(s.label)}</div>` : ""}
                  </div>
                  <button type="button" class="btn btn-ghost btn-sm" data-del-slot="${esc(s.id)}" aria-label="Hapus slot ${esc(s.timeHhmm)}">Hapus</button>
                </div>
              `).join("")}
            </div>

            <div class="stack" style="gap:6px; border-top:1px solid var(--line); padding-top:14px;">
              <div style="font-size:0.82rem; font-weight:700;">5 slot kosong berikutnya</div>
              <ul class="batch-preview-list">
                ${nextFiveSlots.map((d, idx) => `
                  <li class="batch-preview-item">
                    <span class="mut">Slot #${idx + 1}</span>
                    <span class="mono">${fmtShortDateTime(d)}</span>
                  </li>
                `).join("")}
              </ul>
            </div>
          `}
        </aside>
      </div>
    `;

    document.getElementById("btn-cal-prev").onclick = () => {
      const d = new Date(ui.calYear, ui.calMonth - 1, 1);
      ui.calYear = d.getFullYear();
      ui.calMonth = d.getMonth();
      render();
    };
    document.getElementById("btn-cal-next").onclick = () => {
      const d = new Date(ui.calYear, ui.calMonth + 1, 1);
      ui.calYear = d.getFullYear();
      ui.calMonth = d.getMonth();
      render();
    };
    document.getElementById("btn-cal-today").onclick = () => {
      const now = new Date();
      ui.calYear = now.getFullYear();
      ui.calMonth = now.getMonth();
      ui.calSelectedDate = toLocalDateKey(now);
      render();
    };
    document.getElementById("btn-cal-upload").onclick = (e) => {
      e.preventDefault();
      navigate("/");
    };

    document.querySelectorAll("[data-cal-day]").forEach((btn) => {
      btn.onclick = () => {
        ui.calSelectedDate = btn.getAttribute("data-cal-day");
        render();
      };
    });

    document.getElementById("btn-sched-on-day").onclick = () => {
      const [y, m, d] = ui.calSelectedDate.split("-").map(Number);
      const target = new Date(y, m - 1, d, 19, 0, 0, 0);
      ui.scheduleMode = "later";
      ui.scheduleAt = toLocalDt(target);
      navigate("/");
    };

    document.querySelectorAll("[data-resched-job]").forEach((btn) => {
      btn.onclick = async () => {
        const jid = btn.getAttribute("data-resched-job");
        const inp = document.getElementById(`resched-${jid}`);
        if (!inp || !inp.value) {
          notify("bad", "Pilih tanggal dan jam baru terlebih dahulu");
          return;
        }
        const r = await fetch(`/api/jobs/${encodeURIComponent(jid)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "reschedule", scheduleAt: new Date(inp.value).toISOString() }),
        });
        if (r.ok) {
          notify("ok", "Jadwal publikasi diperbarui");
          await refreshState(true);
          render();
        } else {
          const j = await r.json().catch(() => ({}));
          notify("bad", j.error || "Gagal mengubah jadwal");
        }
      };
    });

    const selDay = document.getElementById("sel-slot-day");
    const inpTime = document.getElementById("inp-slot-time");
    const inpLbl = document.getElementById("inp-slot-label");
    if (selDay) selDay.onchange = () => { ui.slotDay = Number(selDay.value); };
    if (inpTime) inpTime.onchange = () => { ui.slotTime = inpTime.value; };
    if (inpLbl) inpLbl.oninput = () => { ui.slotLabel = inpLbl.value; };

    document.getElementById("slot-form").onsubmit = async (e) => {
      e.preventDefault();
      const r = await fetch("/api/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dayOfWeek: Number(ui.slotDay),
          timeHhmm: ui.slotTime,
          label: ui.slotLabel.trim() || undefined,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        ui.slotLabel = "";
        notify("ok", "Slot jadwal berhasil disimpan");
        await refreshState(true);
        render();
      } else {
        notify("bad", j.error || "Gagal menyimpan slot");
      }
    };

    const seedCalBtn = document.getElementById("btn-seed-slots-cal");
    if (seedCalBtn) seedCalBtn.onclick = () => seedDefaultSlots();

    document.querySelectorAll("[data-del-slot]").forEach((btn) => {
      btn.onclick = async () => {
        const sid = btn.getAttribute("data-del-slot");
        const r = await fetch(`/api/slots/${encodeURIComponent(sid)}`, { method: "DELETE" });
        if (r.ok) {
          notify("ok", "Slot jadwal dihapus");
          await refreshState(true);
          render();
        }
      };
    });
  }

  async function refreshMetrics(opts) {
    const singleJobId = opts?.jobId || "";
    if (singleJobId) ui.analyticsBusyJob = singleJobId;
    else ui.analyticsBusy = true;
    render();
    try {
      const r = await fetch("/api/analytics/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: singleJobId || undefined,
          platform: singleJobId ? undefined : ui.analyticsPlatform,
        }),
      });
      const j = await r.json().catch(() => ({ ok: false, message: "Gagal membaca respons server" }));
      ui.analyticsBusy = false;
      ui.analyticsBusyJob = "";
      if (r.ok) {
        notify(j.ok ? "ok" : "bad", j.message || "Performa diperbarui");
        await refreshState();
        render();
      } else {
        notify("bad", j.error || j.message || "Gagal memperbarui performa");
        render();
      }
    } catch {
      ui.analyticsBusy = false;
      ui.analyticsBusyJob = "";
      notify("bad", "Gagal menghubungi server lokal");
      render();
    }
  }

  function renderAnalytics(root) {
    const published = ui.state.jobs.filter((j) => j.status === "published");
    const counts = {
      all: published.length,
      youtube: published.filter((j) => j.platform === "youtube").length,
      tiktok: published.filter((j) => j.platform === "tiktok").length,
      instagram: published.filter((j) => j.platform === "instagram").length,
      facebook: published.filter((j) => j.platform === "facebook").length,
    };

    const filtered = published.filter((j) =>
      ui.analyticsPlatform === "all" ? true : j.platform === ui.analyticsPlatform
    );

    const sorted = [...filtered].sort((a, b) => {
      if (ui.analyticsSort === "views") return (b.views ?? -1) - (a.views ?? -1);
      if (ui.analyticsSort === "likes") return (b.likes ?? -1) - (a.likes ?? -1);
      if (ui.analyticsSort === "comments") return (b.comments ?? -1) - (a.comments ?? -1);
      const ta = new Date(a.publishedAt || a.createdAt).getTime();
      const tb = new Date(b.publishedAt || b.createdAt).getTime();
      return tb - ta;
    });

    const totalViews = filtered.reduce((acc, j) => acc + (j.views || 0), 0);
    const totalLikes = filtered.reduce((acc, j) => acc + (j.likes || 0), 0);
    const totalComments = filtered.reduce((acc, j) => acc + (j.comments || 0), 0);
    const hasAnyViews = filtered.some((j) => j.views !== null && j.views !== undefined);
    const hasAnyLikes = filtered.some((j) => j.likes !== null && j.likes !== undefined);
    const hasAnyComments = filtered.some((j) => j.comments !== null && j.comments !== undefined);

    const platFilters = [
      ["all", "Semua platform", counts.all],
      ["youtube", "YouTube", counts.youtube],
      ["tiktok", "TikTok", counts.tiktok],
      ["instagram", "Instagram", counts.instagram],
      ["facebook", "Facebook", counts.facebook],
    ];

    root.innerHTML = `
      <div class="page-head" data-motion-stage style="--stage-order:0;">
        <div>
          <h1 class="page-title">Performa Video</h1>
          <p class="page-sub">Cek jumlah tayangan, suka, dan komentar video yang sudah terbit di setiap platform.</p>
        </div>
        <button type="button" id="btn-refresh-perf" class="btn" ${ui.analyticsBusy || published.length === 0 ? "disabled" : ""}>
          ${ui.analyticsBusy ? "Memperbarui metrik..." : "Perbarui semua metrik"}
        </button>
      </div>

      <div class="stack" style="padding:20px 0 56px; gap:20px;">
        <section class="perf-summary" aria-label="Ringkasan performa video terbit" data-motion-stage style="--stage-order:1;">
          <div class="perf-sum-cell lead">
            <div class="perf-sum-lbl">Video terbit</div>
            <div class="perf-sum-val">${fmtNum(filtered.length)}</div>
          </div>
          <div class="perf-sum-cell">
            <div class="perf-sum-lbl">Total tayangan</div>
            <div class="perf-sum-val">${hasAnyViews ? fmtNum(totalViews) : "-"}</div>
          </div>
          <div class="perf-sum-cell">
            <div class="perf-sum-lbl">Total suka</div>
            <div class="perf-sum-val">${hasAnyLikes ? fmtNum(totalLikes) : "-"}</div>
          </div>
          <div class="perf-sum-cell">
            <div class="perf-sum-lbl">Total komentar</div>
            <div class="perf-sum-val">${hasAnyComments ? fmtNum(totalComments) : "-"}</div>
          </div>
        </section>

        <div class="perf-toolbar" data-motion-stage style="--stage-order:2;">
          <div class="seg-group" role="tablist" aria-label="Filter platform performa">
            ${platFilters.map(([id, label, cnt]) => `
              <button type="button" role="tab" aria-selected="${ui.analyticsPlatform === id}" class="tab-chip ${ui.analyticsPlatform === id ? "active" : ""}" data-pfilter="${id}">
                <span>${label}</span>
                <span class="mono">(${cnt})</span>
              </button>
            `).join("")}
          </div>

          <div style="display:flex; align-items:center; gap:8px;">
            <label class="mut" for="sel-perf-sort" style="font-size:0.8rem;">Urutkan:</label>
            <select id="sel-perf-sort" class="select" style="width:auto; min-width:170px;">
              <option value="recent" ${ui.analyticsSort === "recent" ? "selected" : ""}>Terbaru terbit</option>
              <option value="views" ${ui.analyticsSort === "views" ? "selected" : ""}>Tayangan terbanyak</option>
              <option value="likes" ${ui.analyticsSort === "likes" ? "selected" : ""}>Suka terbanyak</option>
              <option value="comments" ${ui.analyticsSort === "comments" ? "selected" : ""}>Komentar terbanyak</option>
            </select>
          </div>
        </div>

        ${sorted.length === 0 ? `
          <div class="queue-empty" data-motion-stage style="--stage-order:3;">
            <div style="font-weight:700;">Belum ada video terbit pada filter ini</div>
            <p class="mut" style="font-size:0.85rem; margin:6px 0 16px;">
              ${published.length === 0
                ? "Publikasikan video pertama Anda di Studio Upload, lalu klik Perbarui semua metrik untuk memantau tayangan, suka, dan komentarnya."
                : "Belum ada video terbit untuk platform yang dipilih."}
            </p>
            ${published.length === 0 ? `<a href="/" id="btn-perf-upload" class="btn btn-outline">Buka Studio Upload</a>` : ""}
          </div>
        ` : `
          <div class="queue-ledger" data-motion-stage style="--stage-order:3;">
            ${sorted.map((j) => {
              const sp = SPECS[j.platform] || SPECS.youtube;
              const isRowBusy = ui.analyticsBusy || ui.analyticsBusyJob === j.id;
              const hasShares = j.shares !== null && j.shares !== undefined;
              return `
                <article class="queue-row reveal-row">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:14px;">
                    <div style="display:flex; align-items:flex-start; gap:12px; min-width:0; flex:1;">
                      <img class="thumb-sm" width="40" height="54" src="${esc(thumbUrl(j.videoId, j.thumbKey))}" alt="" onerror="this.style.visibility='hidden'" />
                      <div style="min-width:0; flex:1;">
                        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
                          <span class="badge">${platformSvg(j.platform)} ${sp.short}</span>
                          <span class="mut" style="font-size:0.8125rem;">${esc(j.account || "-")}</span>
                          ${j.visibility ? `<span class="badge">${esc(shortVisLabel(j.platform, j.visibility))}</span>` : ""}
                        </div>
                        <h2 class="truncate" style="margin:6px 0 2px; font-size:0.95rem; font-weight:700;">${esc(j.title || j.video)}</h2>
                        <div class="mut mono" style="font-size:0.75rem;">
                          Terbit: ${esc(new Date(j.publishedAt || j.createdAt).toLocaleString())}
                          ${j.metricsUpdatedAt ? ` · Cek terakhir: ${esc(new Date(j.metricsUpdatedAt).toLocaleString())}` : " · Belum pernah dicek"}
                        </div>
                      </div>
                    </div>

                    <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
                      <div class="perf-metrics ${hasShares ? "has-shares" : ""}" aria-label="Statistik performa video">
                        <div>
                          <div class="perf-metric-lbl">Tayangan</div>
                          <div class="perf-metric-val">${fmtNum(j.views)}</div>
                        </div>
                        <div>
                          <div class="perf-metric-lbl">Suka</div>
                          <div class="perf-metric-val">${fmtNum(j.likes)}</div>
                        </div>
                        <div>
                          <div class="perf-metric-lbl">Komentar</div>
                          <div class="perf-metric-val">${fmtNum(j.comments)}</div>
                        </div>
                        ${hasShares ? `
                          <div>
                            <div class="perf-metric-lbl">Bagikan</div>
                            <div class="perf-metric-val">${fmtNum(j.shares)}</div>
                          </div>
                        ` : ""}
                      </div>

                      <div style="display:flex; align-items:center; gap:8px;">
                        <button type="button" class="btn btn-outline btn-sm" data-refresh-job="${esc(j.id)}" ${isRowBusy ? "disabled" : ""}>
                          ${ui.analyticsBusyJob === j.id ? "Cek..." : "Cek"}
                        </button>
                        ${j.publishedUrl ? `<a class="btn btn-ghost btn-sm" href="${esc(j.publishedUrl)}" target="_blank" rel="noopener noreferrer">Buka</a>` : ""}
                      </div>
                    </div>
                  </div>
                  ${j.metricsError ? `<div class="perf-note">${esc(j.metricsError)}</div>` : ""}
                </article>`;
            }).join("")}
          </div>
        `}
      </div>
    `;

    const refAll = document.getElementById("btn-refresh-perf");
    if (refAll) refAll.onclick = () => refreshMetrics();

    const emptyBtn = document.getElementById("btn-perf-upload");
    if (emptyBtn) emptyBtn.onclick = (e) => { e.preventDefault(); navigate("/"); };

    document.querySelectorAll("[data-pfilter]").forEach((btn) => {
      btn.onclick = () => {
        ui.analyticsPlatform = btn.getAttribute("data-pfilter");
        render();
      };
    });

    const sortSel = document.getElementById("sel-perf-sort");
    if (sortSel) {
      sortSel.onchange = () => {
        ui.analyticsSort = sortSel.value;
        render();
      };
    }

    document.querySelectorAll("[data-refresh-job]").forEach((btn) => {
      btn.onclick = () => refreshMetrics({ jobId: btn.getAttribute("data-refresh-job") });
    });
  }

  function renderDrawer() {
    const dr = document.getElementById("cred-drawer");
    const panel = dr.querySelector(".drawer-panel");
    clearTimeout(drawerHideTimer);
    if (ui.drawerOpen) {
      dr.classList.remove("hidden");
      dr.setAttribute("aria-hidden", "false");
      if (ui.state) renderCredentialsInto(document.getElementById("cred-drawer-body"));
      requestAnimationFrame(() => dr.classList.add("is-open"));
      if (!releaseDrawerFocus && panel) {
        releaseDrawerFocus = trapFocus(panel, closeCredentials);
      }
      return;
    }

    dr.classList.remove("is-open");
    dr.setAttribute("aria-hidden", "true");
    if (releaseDrawerFocus) {
      releaseDrawerFocus();
      releaseDrawerFocus = null;
    }
    const delay = prefersReducedMotion() ? 0 : 260;
    drawerHideTimer = setTimeout(() => {
      if (!ui.drawerOpen) dr.classList.add("hidden");
    }, delay);
  }

  function renderCredentialsInto(container) {
    if (!container || !ui.state) return;
    const st = ui.state;
    const meta = PROVIDERS.find((p) => p.id === ui.credProvider) || PROVIDERS[0];
    const cred = st.credentials[meta.id] || { configured: false, clientId: "", secretHint: null, source: null };
    const linked = st.accounts.filter((a) => meta.platforms.includes(a.platform));
    const redirectUri = `${st.appUrl}/api/oauth/${meta.id}/callback`;
    const draft = ui.credDrafts[meta.id] || { clientId: cred.clientId || "", clientSecret: "" };

    container.innerHTML = `
      <div class="stack" style="gap:16px;">
        <div class="alert alert-ok">
          <div>
            <strong>Tersimpan terenkripsi di SQLite (AES-256-GCM)</strong>
            <div style="font-size:0.8rem; margin-top:2px;">
              Client ID, Secret, dan token OAuth dikelola langsung dari panel ini tanpa perlu mengubah file <code>.env</code>.
            </div>
          </div>
        </div>

        <div class="prov-tabs" role="tablist" aria-label="Pilih provider platform">
          ${PROVIDERS.map((p) => {
            const c = st.credentials[p.id];
            const cnt = st.accounts.filter((a) => p.platforms.includes(a.platform)).length;
            const dotCls = cnt > 0 ? "dot-ok" : c?.configured ? "dot-warn" : "dot-mut";
            return `
              <button type="button" role="tab" aria-selected="${p.id === meta.id}" class="prov-tab ${p.id === meta.id ? "active" : ""}" data-prov-tab="${p.id}">
                <span style="display:flex; width:100%; justify-content:space-between; align-items:center;">
                  <span style="display:inline-flex; gap:6px;">
                    ${p.platforms.map((pl) => `<span class="plat-badge" style="width:28px; height:28px;">${platformSvg(pl)}</span>`).join("")}
                  </span>
                  <span class="dot ${dotCls}" aria-hidden="true"></span>
                </span>
                <span style="font-size:0.85rem; font-weight:700;">${p.short}</span>
                <span class="mut" style="font-size:0.75rem;">${cnt > 0 ? `${cnt} akun aktif` : c?.configured ? "Siap OAuth" : "Belum diisi"}</span>
              </button>`;
          }).join("")}
        </div>

        <div class="editor-surface stack" style="gap:16px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
            <div>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <h3 style="margin:0; font-size:1rem; font-weight:700;">${meta.title}</h3>
                ${linked.length > 0
                  ? `<span class="badge badge-ok">Terhubung (${linked.length})</span>`
                  : cred.configured
                    ? `<span class="badge">Siap dihubungkan</span>`
                    : `<span class="badge">Belum diisi</span>`}
                ${cred.source === "env" ? `<span class="badge badge-warn">Dari .env</span>` : ""}
              </div>
              <p class="stage-sub">${meta.sub}</p>
            </div>
            ${cred.source === "db" ? `<button type="button" id="btn-reset-cred" class="btn btn-ghost btn-sm">Reset</button>` : ""}
          </div>

          <div class="uri-box">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span style="font-size:0.8rem; font-weight:600;">Redirect URI (salin ke portal developer)</span>
              <button type="button" id="btn-copy-uri" class="btn btn-sec btn-sm">Salin</button>
            </div>
            <code style="display:block; margin-top:6px; word-break:break-all; font-size:0.8rem;">${esc(redirectUri)}</code>
            <div class="mut" style="font-size:0.75rem; margin-top:6px;">${esc(meta.hint)}</div>
            <div style="margin-top:10px; padding-top:10px; border-top:1px solid var(--line); display:flex; flex-direction:column; gap:6px; font-size:0.75rem;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="mut">Terms of Service: <code style="color:var(--fg);">${esc(st.appUrl)}/terms</code></span>
                <button type="button" class="btn btn-ghost btn-sm" data-copy-text="${esc(st.appUrl)}/terms">Salin TOS</button>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="mut">Privacy Policy: <code style="color:var(--fg);">${esc(st.appUrl)}/privacy</code></span>
                <button type="button" class="btn btn-ghost btn-sm" data-copy-text="${esc(st.appUrl)}/privacy">Salin Privacy</button>
              </div>
              ${meta.id === "meta" ? `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                  <span class="mut">Data Deletion: <code style="color:var(--fg);">${esc(st.appUrl)}/data-deletion</code></span>
                  <button type="button" class="btn btn-ghost btn-sm" data-copy-text="${esc(st.appUrl)}/data-deletion">Salin Deletion</button>
                </div>
              ` : ""}
              ${meta.id === "tiktok" ? `
                <div class="mut">Verifikasi domain TikTok: letakkan file <code>tiktok*.txt</code> di <code>data/public/</code> atau isi <code>TIKTOK_SITE_VERIFICATION</code> di <code>.env</code>.</div>
              ` : ""}
            </div>
          </div>

          <form id="cred-form" class="stack" style="gap:14px;">
            <div>
              <label class="field-label" for="inp-cid">${meta.idLabel}</label>
              <input id="inp-cid" class="input" placeholder="${esc(meta.idPh)}" value="${esc(draft.clientId)}" autocomplete="off" required />
            </div>
            <div>
              <label class="field-label" for="inp-csec">
                <span>${meta.secLabel}</span>
                ${cred.secretHint ? `<span class="mut" style="font-weight:400; font-size:0.75rem;">Tersimpan: ${esc(cred.secretHint)}</span>` : ""}
              </label>
              <div class="secret-wrap">
                <input id="inp-csec" class="input" type="${ui.showSecret ? "text" : "password"}"
                  placeholder="${cred.configured ? "Kosongkan jika tidak ingin mengganti secret" : "Tempel Client Secret di sini"}"
                  value="${esc(draft.clientSecret)}" autocomplete="new-password" ${cred.configured ? "" : "required"} />
                <button type="button" id="btn-eye" class="secret-toggle" aria-pressed="${ui.showSecret}">${ui.showSecret ? "Sembunyi" : "Tampil"}</button>
              </div>
            </div>

            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding-top:2px;">
              <button type="submit" id="btn-save-cred" class="btn">Simpan kredensial</button>
              <button type="button" id="btn-test-cred" class="btn btn-outline" ${cred.configured ? "" : "disabled"}>Tes koneksi</button>
              ${cred.configured
                ? `<a href="/api/connect/${meta.id}" class="btn btn-ok">${linked.length > 0 ? "Hubungkan akun lain" : "Hubungkan via OAuth"}</a>`
                : `<span class="mut" style="font-size:0.8rem;">Simpan kredensial terlebih dahulu untuk mengaktifkan OAuth.</span>`}
            </div>
          </form>

          ${ui.credTestResult ? `
            <div role="status" class="alert ${ui.credTestResult.ok ? "alert-ok" : "alert-bad"}">
              <span>${esc(ui.credTestResult.message)}</span>
            </div>
          ` : ""}

          <div style="border-top:1px solid var(--line); padding-top:14px;">
            <div style="font-size:0.8125rem; font-weight:700; margin-bottom:8px;">Akun ${meta.short} yang terhubung (${linked.length})</div>
            ${linked.length === 0
              ? `<div class="mut" style="font-size:0.8125rem;">Belum ada akun terhubung pada provider ini.</div>`
              : `<ul class="lib-list">
                  ${linked.map((a) => `
                    <li class="lib-row" style="justify-content:space-between;">
                      <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                        <span class="plat-badge">${platformSvg(a.platform)}</span>
                        <div style="min-width:0;">
                          <div class="truncate" style="font-weight:600; font-size:0.85rem;">${esc(a.displayName || a.externalId)}</div>
                          <div class="mut" style="font-size:0.75rem;">${SPECS[a.platform].label}</div>
                        </div>
                      </div>
                      <button type="button" class="btn btn-bad btn-sm" data-disc-acc="${esc(a.id)}" data-disc-name="${esc(a.displayName || a.platform)}">Putuskan</button>
                    </li>
                  `).join("")}
                </ul>`}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-prov-tab]").forEach((btn) => {
      btn.onclick = () => {
        ui.credProvider = btn.getAttribute("data-prov-tab");
        ui.credTestResult = null;
        renderCredentialsInto(container);
      };
    });
    bindTablistKeys(container);

    const copyBtn = container.querySelector("#btn-copy-uri");
    copyBtn.onclick = async () => {
      await navigator.clipboard.writeText(redirectUri);
      copyBtn.textContent = "Tersalin";
      setTimeout(() => { copyBtn.textContent = "Salin"; }, 1600);
    };

    container.querySelectorAll("[data-copy-text]").forEach((btn) => {
      btn.onclick = async () => {
        const val = btn.getAttribute("data-copy-text");
        const orig = btn.textContent;
        await navigator.clipboard.writeText(val);
        btn.textContent = "Tersalin";
        setTimeout(() => { btn.textContent = orig; }, 1600);
      };
    });

    const inpCid = container.querySelector("#inp-cid");
    const inpCsec = container.querySelector("#inp-csec");
    const syncDraft = () => {
      ui.credDrafts[meta.id] = { clientId: inpCid.value, clientSecret: inpCsec.value };
    };
    inpCid.oninput = syncDraft;
    inpCsec.oninput = syncDraft;

    container.querySelector("#btn-eye").onclick = () => {
      syncDraft();
      ui.showSecret = !ui.showSecret;
      renderCredentialsInto(container);
    };

    const resetBtn = container.querySelector("#btn-reset-cred");
    if (resetBtn) {
      resetBtn.onclick = async () => {
        if (!confirm(`Hapus Client ID dan Secret ${meta.title} dari database?`)) return;
        await fetch(`/api/credentials/${meta.id}`, { method: "DELETE" });
        delete ui.credDrafts[meta.id];
        ui.credTestResult = null;
        notify("ok", `Kredensial ${meta.title} dihapus`);
        await refreshState();
        renderCredentialsInto(container);
      };
    }

    container.querySelector("#cred-form").onsubmit = async (e) => {
      e.preventDefault();
      const saveBtn = container.querySelector("#btn-save-cred");
      saveBtn.disabled = true;
      ui.credTestResult = null;
      const r = await fetch("/api/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: meta.id,
          clientId: inpCid.value,
          clientSecret: inpCsec.value || undefined,
        }),
      });
      const j = await r.json().catch(() => ({}));
      saveBtn.disabled = false;
      if (r.ok) {
        delete ui.credDrafts[meta.id];
        notify("ok", `Kredensial ${meta.title} berhasil disimpan`);
        await refreshState();
        renderCredentialsInto(container);
      } else {
        notify("bad", j.error || "Gagal menyimpan kredensial");
      }
    };

    container.querySelector("#btn-test-cred").onclick = async () => {
      const tbtn = container.querySelector("#btn-test-cred");
      tbtn.disabled = true;
      tbtn.textContent = "Menguji...";
      const r = await fetch(`/api/credentials/${meta.id}/test`, { method: "POST" });
      const j = await r.json().catch(() => ({ ok: false, message: "Gagal menghubungi server lokal" }));
      ui.credTestResult = { ok: !!j.ok, message: j.message || "Selesai" };
      renderCredentialsInto(container);
    };

    container.querySelectorAll("[data-disc-acc]").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute("data-disc-acc");
        const nm = btn.getAttribute("data-disc-name");
        if (!confirm(`Putuskan akun "${nm}"? Riwayat pengiriman pada akun ini juga akan dibersihkan.`)) return;
        const r = await fetch(`/api/accounts/${id}`, { method: "DELETE" });
        if (r.ok) {
          notify("ok", `Akun ${nm} diputuskan`);
          await refreshState();
          renderCredentialsInto(container);
          render();
        }
      };
    });
  }

  const themeBtn = document.getElementById("btn-theme");
  const themeIcon = document.getElementById("theme-icon");
  function applyTheme(isDark) {
    document.documentElement.classList.toggle("dark", isDark);
    if (themeIcon) themeIcon.innerHTML = isDark ? SUN_SVG : MOON_SVG;
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(isDark));
      themeBtn.setAttribute("aria-label", isDark ? "Ganti ke tema terang Washi" : "Ganti ke tema gelap Sumi");
    }
  }

  const savedTheme = localStorage.getItem("cp_theme");
  applyTheme(savedTheme ? savedTheme === "dark" : true);

  themeBtn.onclick = () => {
    const nextDark = !document.documentElement.classList.contains("dark");
    applyTheme(nextDark);
    localStorage.setItem("cp_theme", nextDark ? "dark" : "light");
  };

  window.addEventListener("scroll", () => {
    if (!playheadTicking) {
      playheadTicking = true;
      requestAnimationFrame(syncScrollPlayhead);
    }
  }, { passive: true });
  window.addEventListener("resize", () => requestAnimationFrame(syncScrollPlayhead), { passive: true });

  document.getElementById("btn-logout").onclick = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    location.href = "/login";
  };

  const bindNavLink = (id, path) => {
    const el = document.getElementById(id);
    if (el) {
      el.onclick = (e) => {
        e.preventDefault();
        navigate(path);
      };
    }
  };
  bindNavLink("brand-link", "/");
  bindNavLink("nav-upload", "/");
  bindNavLink("nav-queue", "/queue");
  bindNavLink("nav-calendar", "/calendar");
  bindNavLink("nav-analytics", "/analytics");
  bindNavLink("mnav-upload", "/");
  bindNavLink("mnav-queue", "/queue");
  bindNavLink("mnav-calendar", "/calendar");
  bindNavLink("mnav-analytics", "/analytics");

  const openCredBtn = document.getElementById("btn-open-creds");
  openCredBtn.onclick = () => openCredentials(null, openCredBtn);
  document.getElementById("btn-close-creds").onclick = closeCredentials;
  document.getElementById("cred-drawer").onclick = (e) => {
    if (e.target.id === "cred-drawer") closeCredentials();
  };
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ui.drawerOpen) closeCredentials();
  });
  window.addEventListener("popstate", () => {
    ui.route = resolveRoute(location.pathname);
    render();
  });

  // Buka drawer otomatis bila kembali dari redirect callback OAuth (?creds=...).
  const q = new URLSearchParams(location.search);
  const credsParam = q.get("creds");
  if (credsParam) {
    if (["youtube", "tiktok", "meta"].includes(credsParam)) ui.credProvider = credsParam;
    ui.drawerOpen = true;
  }
  if (q.get("error")) notify("bad", q.get("error"));
  else if (q.get("connected")) notify("ok", `${q.get("connected")} akun berhasil dihubungkan`);
  if (q.toString()) history.replaceState(null, "", location.pathname);

  refreshState(true).then(() => {
    render();
    if (ui.drawerOpen) renderDrawer();
  });
  setInterval(() => refreshState(false), 5000);
})();
