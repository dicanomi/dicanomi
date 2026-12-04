/* Diagrid · Pricing · Option A (ruler)
   No dependencies. Prices are the live diagrid.io/pricing values (Dec 2026). */
(() => {
  "use strict";

  // ── data ────────────────────────────────────────────────────────────
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fmt = (n) => "$" + n.toLocaleString("en-US");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const desk = matchMedia("(min-width: 1080px)");

  const ICON = {
    check: '<svg class="i-check" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.5l4.5-5"/></svg>',
    arrow: '<svg class="i-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"/></svg>',
    chev: '<svg class="i-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>',
    down: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5"/></svg>',
    plus: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11"/></svg>',
  };

  const DED = { 200: [1199, 1499], 500: [1999, 2499], 1000: [2799, 3499], 2000: [4399, 5499] };
  const BYOC = { 8: [1599, 1999], 16: [2399, null], 24: [3599, null], 40: [5199, null] };
  const BYOC_EQ = { 8: "200", 16: "500", 24: "1,000", 40: "2,000" };

  const PLANS = {
    free: { name: "Cloud Free", sub: "For trying Diagrid and prototypes", cap: "10 workflows at once", cta: "Start free", primary: true,
      features: ["50 workflows total", "100K API requests / month", "Community support"], sticky: "No credit card" },
    plus: { name: "Cloud Plus", badge: "POPULAR", sub: "For production apps and small teams", cap: "100 workflows at once", cta: "Get Cloud Plus", primary: true,
      features: ["1,000 workflows total", "1M API requests / month", "99.9% SLA · email support"] },
    ded: { name: "Cloud Dedicated", sub: "Single-tenant, fully managed", cap: "200 – 2,000 workflows at once", cta: "Start 14-day trial",
      features: ["Single-tenant", "Unlimited workflows", "Standard support · 99.5% SLA"], sticky: "14-day trial" },
    byoc: { name: "BYOC", sub: "Runs in your cloud account", cap: "8 – 40 vCPUs", cta: "Start 14-day trial",
      features: ["Data stays in your network", "Pay your cloud directly", "Select support · 99.9% SLA"], sticky: "14-day trial" },
    ent: { name: "Enterprise Server", sub: "On-prem and air-gapped", cap: "From 16 vCPUs", cta: "Talk to sales",
      features: ["On-prem and air-gapped", "Volume pricing above 32 vCPUs", "Standard to Premium support"], sticky: "Custom contract" },
    custom: { name: "Custom", sub: "More than 2,000 at once", cap: "Sized with an engineer", cta: "Talk to an engineer",
      features: ["An engineer sizes it with you", "Custom contract and SLA", "Premium support available"], sticky: "Custom quote" },
  };

  // Desktop node positions mirror the Figma ruler (percent of each track).
  const TRACKS = {
    cloud: { title: "On Diagrid Cloud", unit: "workflows at once", flex: 762, steps: [
      { plan: "free", label: "10", m: "10", pos: 16 },
      { plan: "plus", label: "100", m: "100", pos: 50 },
      { plan: "ded", size: 200, label: "200", m: "200", pos: 72 },
      { plan: "ded", size: 500, label: "500", m: "500", pos: 80 },
      { plan: "ded", size: 1000, label: "1,000", m: "1K", pos: 88 },
      { plan: "ded", size: 2000, label: "2,000", m: "2K", pos: 96 },
      { plan: "custom", label: "2,000+", m: "2K+", mobileOnly: true },
    ], groups: [["FREE", 0, 0], ["PLUS", 1, 1], ["DEDICATED", 2, 5], ["CUSTOM", 6, 6]] },
    env: { title: "In your environment", unit: "vCPUs", flex: 502, steps: [
      { plan: "byoc", size: 8, label: "8", m: "8", pos: 6 },
      { plan: "byoc", size: 16, label: "16", m: "16", pos: 18 },
      { plan: "byoc", size: 24, label: "24", m: "24", pos: 30 },
      { plan: "byoc", size: 40, label: "40", m: "40", pos: 42 },
      { plan: "ent", label: "40+", m: "40+", pos: 76 },
    ], groups: [["BYOC", 0, 3], ["ENTERPRISE", 4, 4]] },
  };
  const DESK_ORDER = ["free", "plus", "ded", "byoc", "ent"];

  // ── state ───────────────────────────────────────────────────────────
  const state = { billing: "yearly", track: "cloud", idx: 0, last: { cloud: 0, env: 0, ded: 2, byoc: 0 } };
  const step = () => TRACKS[state.track].steps[state.idx];
  const activePlan = () => step().plan;
  const isDesk = () => desk.matches;

  function stepsFor(track) {
    return TRACKS[track].steps.filter((s) => !(s.mobileOnly && isDesk()));
  }

  function setStep(track, idx, opts = {}) {
    const max = stepsFor(track).length - 1;
    idx = Math.max(0, Math.min(max, idx));
    if (track === state.track && idx === state.idx && !opts.force) return;
    state.track = track; state.idx = idx;
    state.last[track] = idx;
    const s = step();
    if (s.plan === "ded") state.last.ded = idx;
    if (s.plan === "byoc") state.last.byoc = idx;
    render(opts);
  }

  function selectPlan(plan) {
    const map = { free: ["cloud", 0], plus: ["cloud", 1], ded: ["cloud", state.last.ded], custom: ["cloud", 6], byoc: ["env", state.last.byoc], ent: ["env", 4] };
    const [t, i] = map[plan];
    setStep(t, i);
  }

  // Price view for any plan, given the current step and billing.
  function view(plan, active) {
    const p = PLANS[plan], y = state.billing === "yearly", s = step();
    const v = { ...p, from: false, price: "", per: "", note: p.sub, cap: p.cap, price2: "" };
    if (plan === "free") { v.price = "$0"; v.note = active ? "Free forever · No credit card" : p.sub; }
    if (plan === "plus") {
      v.price = fmt(y ? 31 : 39); v.per = "/mo";
      if (active) v.note = y ? "Billed yearly · $39 monthly" : "Billed monthly · $31/mo yearly";
    }
    if (plan === "ded") {
      if (active && s.size) {
        const [yy, mm] = DED[s.size];
        v.price = fmt(y ? yy : mm); v.per = "/mo";
        v.note = y ? `Billed yearly · ${fmt(mm)} monthly` : `Billed monthly · ${fmt(yy)}/mo yearly`;
        v.cap = `About ${s.size.toLocaleString("en-US")} workflows at once*`;
      } else { v.from = true; v.price = fmt(y ? 1199 : 1499); v.per = "/mo"; }
    }
    if (plan === "byoc") {
      if (active && s.size) {
        const [yy, mm] = BYOC[s.size];
        if (y || !mm) { v.price = fmt(yy); v.note = y ? (mm ? `Billed yearly · ${fmt(mm)} monthly` : "Billed yearly") : "Yearly billing only at this size"; }
        else { v.price = fmt(mm); v.note = `Billed monthly · ${fmt(yy)}/mo yearly`; }
        v.per = "/mo";
        v.cap = `${s.size} vCPUs · about ${BYOC_EQ[s.size]} at once*`;
      } else { v.from = true; v.price = fmt(y ? 1599 : 1999); v.per = "/mo"; }
    }
    if (plan === "ent" || plan === "custom") { v.price = "Custom"; }
    return v;
  }

  // ── helpers ─────────────────────────────────────────────────────────
  function swapText(el, text, cls = "price-swap") {
    if (!el || el.textContent === text) return;
    el.textContent = text;
    if (reduce.matches) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  }
  function transition(fn) {
    if (document.startViewTransition && !reduce.matches) document.startViewTransition(fn);
    else fn();
  }
  const announce = (() => { let t; return (msg) => { clearTimeout(t); t = setTimeout(() => { $("[data-live-region]").textContent = msg; }, 250); }; })();

  // ── segmented controls ──────────────────────────────────────────────
  function bindSeg(root, attr, onChange) {
    const btns = $$(`[${attr}]`, root);
    const sync = (val) => {
      btns.forEach((b, i) => {
        const on = b.getAttribute(attr) === val;
        b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1;
        if (on) root.style.setProperty("--i", i);
      });
    };
    btns.forEach((b, i) => {
      b.addEventListener("click", () => { onChange(b.getAttribute(attr)); });
      b.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        const n = btns[(i + d + btns.length) % btns.length];
        n.focus(); onChange(n.getAttribute(attr));
      });
    });
    root.style.setProperty("--n", btns.length);
    return sync;
  }

  const syncBilling = bindSeg($("[data-billing-switch]"), "data-billing", (val) => {
    if (state.billing === val) return;
    state.billing = val; render(); renderCompare(); announce(`${val === "yearly" ? "Yearly" : "Monthly"} prices shown`);
  });
  const syncModel = bindSeg($("[data-model-switch]"), "data-model", (val) => {
    if (state.track === val) return;
    transition(() => setStep(val, state.last[val], { rebuild: true }));
  });

  // ── ruler ───────────────────────────────────────────────────────────
  const rulersEl = $("[data-rulers]");
  let handle, nodes = []; // nodes: {track, idx, el, tick}

  function buildRulers() {
    const tracks = isDesk() ? ["cloud", "env"] : [state.track];
    rulersEl.innerHTML = "";
    nodes = [];
    tracks.forEach((t) => {
      const T = TRACKS[t], steps = stepsFor(t);
      const r = document.createElement("div");
      r.className = "ruler"; r.dataset.track = t;
      r.style.flex = isDesk() ? `${T.flex} 1 0` : "1 1 auto";
      const title = isDesk() ? T.title : "Slide to your size";
      r.innerHTML = `<div class="ruler__head"><span class="ruler__title">${title}</span><span class="ruler__unit">${T.unit}</span></div>
        <div class="ruler__area" data-area="${t}"><div class="ruler__track"><div class="ruler__fill"></div></div></div>`;
      const area = $(".ruler__area", r);
      steps.forEach((s, i) => {
        const x = isDesk() ? s.pos : 5 + (i * 90) / (steps.length - 1);
        const n = document.createElement("span"); n.className = "node"; n.style.setProperty("--x", x + "%");
        const k = document.createElement("span"); k.className = "tick num"; k.style.setProperty("--x", x + "%");
        k.textContent = isDesk() ? s.label : s.m;
        area.append(n, k);
        nodes.push({ track: t, idx: i, el: n, tick: k, x });
      });
      if (!isDesk()) {
        const g = document.createElement("div"); g.className = "rgroups";
        T.groups.forEach(([label, a, b]) => {
          const last = steps.length - 1;
          const xa = 5 + (a * 90) / last, xb = 5 + (b * 90) / last;
          const el = document.createElement("span");
          el.className = "rgroup" + (b === last && a !== 0 ? " rgroup--end" : "");
          el.dataset.a = a; el.dataset.b = b;
          const left = a === 0 ? 0 : xa - 4;
          const right = b === last ? 100 : xb + 4;
          el.style.setProperty("--x", left + "%"); el.style.setProperty("--w", (right - left) + "%");
          el.textContent = label; g.append(el);
        });
        r.append(g);
      }
      rulersEl.append(r);
    });
    handle = document.createElement("div");
    handle.className = "handle"; handle.tabIndex = 0;
    handle.setAttribute("role", "slider");
    handle.setAttribute("aria-label", "Plan size");
    handle.innerHTML = '<span class="handle__knob"></span><span class="handle__pill num"></span><span class="handle__line"></span>';
    rulersEl.append(handle);
    handle.addEventListener("keydown", onKey);
  }

  function flat() { // combined order for keyboard: cloud then env (desktop) / current track (mobile)
    return isDesk() ? nodes : nodes.filter((n) => n.track === state.track);
  }

  function placeHandle(px) {
    const cur = nodes.find((n) => n.track === state.track && n.idx === state.idx);
    if (!cur) return;
    const box = rulersEl.getBoundingClientRect();
    const area = cur.el.parentElement.getBoundingClientRect();
    const x = px != null ? px : area.left - box.left + (cur.x / 100) * area.width;
    const y = area.top - box.top + 18;
    handle.style.setProperty("--hx", x + "px");
    handle.style.setProperty("--hy", y + "px");
    // fill + node states
    $$(".ruler", rulersEl).forEach((r) => {
      const on = r.dataset.track === state.track;
      r.classList.toggle("is-off", !on);
      const a = $(".ruler__area", r).getBoundingClientRect();
      $(".ruler__fill", r).style.setProperty("--fill", on ? Math.max(0, x - (a.left - box.left)) + "px" : "0px");
    });
    nodes.forEach((n) => {
      n.el.classList.toggle("is-on", n.track === state.track && n.idx <= state.idx);
      n.tick.classList.toggle("is-hidden", n.track === state.track && n.idx === state.idx);
    });
    $$(".rgroup", rulersEl).forEach((g) => g.classList.toggle("is-on", state.idx >= +g.dataset.a && state.idx <= +g.dataset.b));
  }

  function updateHandleAria() {
    const s = step(), v = view(s.plan, true), f = flat();
    const pos = f.findIndex((n) => n.track === state.track && n.idx === state.idx);
    handle.setAttribute("aria-valuemin", 0);
    handle.setAttribute("aria-valuemax", f.length - 1);
    handle.setAttribute("aria-valuenow", pos);
    const unit = state.track === "cloud" ? (s.plan === "custom" ? "more than 2,000 workflows at once" : `${s.label} workflows at once`) : (s.plan === "ent" ? "more than 40 vCPUs" : `${s.label} vCPUs`);
    handle.setAttribute("aria-valuetext", `${unit}: ${v.name}, ${v.price}${v.per ? " per month" : ""}`);
    $(".handle__pill", handle).textContent = isDesk() ? s.label : s.m;
  }

  function onKey(e) {
    const f = flat();
    let pos = f.findIndex((n) => n.track === state.track && n.idx === state.idx);
    const k = e.key;
    if (["ArrowRight", "ArrowUp"].includes(k)) pos++;
    else if (["ArrowLeft", "ArrowDown"].includes(k)) pos--;
    else if (k === "Home") pos = 0;
    else if (k === "End") pos = f.length - 1;
    else if (k === "PageUp") pos += 3;
    else if (k === "PageDown") pos -= 3;
    else return;
    e.preventDefault();
    pos = Math.max(0, Math.min(f.length - 1, pos));
    const n = f[pos];
    setStep(n.track, n.idx);
    announce(handle.getAttribute("aria-valuetext"));
  }

  // pointer: drag anywhere on the rulers, snap to the nearest node
  let drag = null;
  function nearest(clientX) {
    const box = rulersEl.getBoundingClientRect();
    let best = null, bd = Infinity, bx = 0;
    flat().forEach((n) => {
      const a = n.el.parentElement.getBoundingClientRect();
      const x = a.left + (n.x / 100) * a.width;
      const d = Math.abs(clientX - x);
      if (d < bd) { bd = d; best = n; bx = x - box.left; }
    });
    return { n: best, x: bx };
  }
  rulersEl.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".ruler__area, .handle")) return;
    if (e.button !== 0) return;
    drag = { id: e.pointerId, startX: e.clientX, moved: false };
    rulersEl.setPointerCapture(e.pointerId);
    if (!e.target.closest(".handle")) { const { n } = nearest(e.clientX); setStep(n.track, n.idx); }
    handle.focus({ preventScroll: true });
  });
  rulersEl.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.abs(e.clientX - drag.startX) < 4) return; // drag threshold
    drag.moved = true;
    rulersEl.classList.add("is-dragging");
    const box = rulersEl.getBoundingClientRect();
    const { n } = nearest(e.clientX);
    if (n.track !== state.track || n.idx !== state.idx) setStep(n.track, n.idx, { quiet: true });
    // follow the finger within the current track
    const a = n.el.parentElement.getBoundingClientRect();
    const px = Math.max(a.left, Math.min(a.right, e.clientX)) - box.left;
    placeHandle(px);
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    rulersEl.classList.remove("is-dragging");
    placeHandle();
    announce(handle.getAttribute("aria-valuetext"));
  };
  rulersEl.addEventListener("pointerup", endDrag);
  rulersEl.addEventListener("pointercancel", endDrag);

  // ── desktop cards ───────────────────────────────────────────────────
  const cardsEl = $("[data-cards]");
  function buildCards() {
    cardsEl.innerHTML = DESK_ORDER.map((k) => {
      const p = PLANS[k];
      return `<article class="card" data-plan="${k}">
        <div class="card__head"><h3 class="card__name"><button class="card__select" data-select="${k}" aria-pressed="false">${p.name}</button></h3>${p.badge ? `<span class="badge">${p.badge}</span>` : ""}</div>
        <p class="card__from"></p>
        <p class="card__price num"><span class="card__amt"></span><span class="card__per"></span></p>
        <p class="card__note"></p>
        <p class="card__cap"></p>
        <ul class="card__feat card__more">${p.features.map((f) => `<li>${ICON.check}<span>${f}</span></li>`).join("")}</ul>
        <div class="card__cta">
          <a class="btn btn--primary" href="#">${p.cta}</a>
          <a class="link" href="#">${p.cta}${ICON.arrow}</a>
        </div>
      </article>`;
    }).join("");
    $$("[data-select]", cardsEl).forEach((b) => b.addEventListener("click", () => selectPlan(b.dataset.select)));
  }
  function updateCards() {
    const ap = activePlan();
    $$(".card", cardsEl).forEach((c) => {
      const k = c.dataset.plan, on = k === ap, v = view(k, on);
      c.classList.toggle("is-active", on);
      $(".card__select", c).setAttribute("aria-pressed", on);
      $(".card__from", c).textContent = v.from ? "from" : "";
      swapText($(".card__amt", c), v.price);
      $(".card__per", c).textContent = v.per;
      swapText($(".card__note", c), on ? v.note : PLANS[k].sub, "fade-swap");
      swapText($(".card__cap", c), v.cap, "fade-swap");
      $(".card__more", c).setAttribute("aria-hidden", !on);
    });
  }

  // ── mobile live card ────────────────────────────────────────────────
  const liveEl = $("[data-live]");
  let lastLivePlan = null;
  function updateLive() {
    const ap = activePlan(), v = view(ap, true);
    const tag = ap === "free" ? "START HERE" : ap === "plus" ? "MOST POPULAR" : "";
    const up = ap === "free" ? `<a class="link mcard__up" href="#" data-goto="plus">Need a 99.9% SLA? Cloud Plus is ${state.billing === "yearly" ? "$31" : "$39"}/mo${ICON.arrow}</a>` : "";
    const body = `<div class="mcard__body">
        <div class="mcard__head"><h3 class="mcard__name">${v.name}</h3>${tag ? `<span class="mcard__tag">${tag}</span>` : ""}</div>
        <p class="mcard__price num">${v.price}${v.per ? `<span class="card__per">${v.per}</span>` : ""}</p>
        <p class="mcard__note">${v.note}</p>
        <p class="mcard__cap">${v.cap}</p>
        <ul class="mcard__feat">${v.features.map((f) => `<li>${ICON.check}<span>${f}</span></li>`).join("")}</ul>
      </div>
      <a class="btn ${v.primary || ap !== "ent" ? "btn--primary" : "btn--ghost"}" href="#">${v.cta}</a>${up}`;
    let card = $(".mcard", liveEl);
    if (!card) {
      liveEl.innerHTML = `<div class="mcard" aria-live="off"></div><div class="others"><p class="eyebrow">Other plans</p><div data-others></div></div>`;
      card = $(".mcard", liveEl);
    }
    card.innerHTML = body;
    if (lastLivePlan !== null && !reduce.matches) {
      const b = $(".mcard__body", card); b.classList.add("swap");
    }
    lastLivePlan = ap;
    const goto = $("[data-goto]", card);
    if (goto) goto.addEventListener("click", (e) => { e.preventDefault(); selectPlan("plus"); });

    // other plans for this model
    const pool = state.track === "cloud" ? ["free", "plus", "ded", "custom"] : ["byoc", "ent"];
    const rows = pool.filter((k) => k !== ap).map((k) => {
      const o = view(k, false);
      const right = k === "custom" ? "Talk to an engineer" : `${o.from ? "from " : ""}${o.price}${o.per}`;
      return `<button class="others__row" data-pick="${k}"><span>${o.name}</span><span class="num">${right}${ICON.chev}</span></button>`;
    });
    if (state.track === "env") rows.push(`<button class="others__row" data-model-go="cloud"><span>Prefer fully managed?</span><span>Diagrid Cloud${ICON.chev}</span></button>`);
    else rows.push(`<button class="others__row" data-model-go="env"><span>Run it in your cloud?</span><span>BYOC${ICON.chev}</span></button>`);
    const others = $("[data-others]", liveEl);
    others.innerHTML = rows.join("");
    $$("[data-pick]", others).forEach((b) => b.addEventListener("click", () => {
      selectPlan(b.dataset.pick);
      $(".mcard", liveEl).scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "center" });
    }));
    $$("[data-model-go]", others).forEach((b) => b.addEventListener("click", () => {
      const t = b.dataset.modelGo;
      transition(() => setStep(t, state.last[t], { rebuild: true }));
      $("[data-model-switch]").scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
    }));
  }

  // ── sticky bar (mobile) ─────────────────────────────────────────────
  const sticky = $("[data-sticky]");
  function updateSticky() {
    const ap = activePlan(), v = view(ap, true);
    $("[data-sticky-name]").textContent = `${v.name} · ${v.price}${v.per}`;
    $("[data-sticky-note]").textContent = PLANS[ap].sticky || (state.billing === "yearly" ? "Billed yearly" : "Billed monthly");
    $("[data-sticky-cta]").textContent = v.cta === "Start 14-day trial" ? "Start trial" : v.cta;
  }
  const vis = { plans: true, final: false };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { vis[en.target.dataset.watch] = en.isIntersecting; });
    const show = !vis.plans && !vis.final && !isDesk();
    sticky.classList.toggle("is-shown", show);
    sticky.setAttribute("aria-hidden", !show);
    $("[data-sticky-cta]").tabIndex = show ? 0 : -1;
  }, { rootMargin: "0px 0px -10% 0px" });
  const watchPlans = $("[data-live]"); watchPlans.dataset.watch = "plans"; io.observe(watchPlans);
  const watchFinal = $("[data-final]"); watchFinal.dataset.watch = "final"; io.observe(watchFinal);

  // ── master render ───────────────────────────────────────────────────
  let built = null;
  function render(opts = {}) {
    const mode = isDesk() ? "d" : "m:" + state.track;
    if (built !== mode || opts.rebuild) {
      if (isDesk() && step().mobileOnly) { state.idx = 5; }
      buildRulers(); built = mode;
      handle.style.transition = "none";
      requestAnimationFrame(() => { placeHandle(); requestAnimationFrame(() => (handle.style.transition = "")); });
    } else if (!rulersEl.classList.contains("is-dragging") || !opts.quiet) {
      placeHandle();
    }
    syncModel(state.track);
    syncBilling(state.billing);
    updateHandleAria();
    if (isDesk()) updateCards(); else updateLive();
    updateSticky();
  }

  // ── compare ─────────────────────────────────────────────────────────
  const COLS = [
    { k: "free", g: "cloud" }, { k: "plus", g: "cloud", tint: true }, { k: "ded", g: "cloud" },
    { k: "byoc", g: "env" }, { k: "ent", g: "env" },
  ];
  const ROWS = [
    ["Capacity", "10 at once, per project", "100 at once, per project", "200 – 2,000 at once*", "8 – 40 vCPUs", "From 16 vCPUs"],
    ["Workflows total", "50", "1,000", "Unlimited", "Unlimited", "Per contract"],
    ["API requests / month", "100K", "1M", "No limit", "No limit", "No limit"],
    ["Runs on", "Shared cloud", "Shared cloud", "Your own tenant", "Your cloud account", "Your data center"],
    ["SLA", "Best effort", "99.9%", "99.5 – 99.95%", "99.9 – 99.95%", "Set by you"],
    ["Support", "Community", "Community + email", "Standard to Premium", "Select or Premium", "Standard to Premium"],
  ];
  const EXTRA = [
    ["LIMITS"],
    ["Requests / second per identity", "100", "500", "No plan limit", "No plan limit", "No plan limit"],
    ["WORKSPACE"],
    ["Projects", "3", "5", "50 per region", "50 per region", "Per contract"],
    ["Identities", "10", "30", "100 per region", "100 per region", "Per contract"],
    ["Components", "21", "30", "100 per region", "100 per region", "Per contract"],
    ["Pub/sub subscriptions", "10", "30", "100 per region", "100 per region", "Per contract"],
    ["State storage per project", "64 MB", "512 MB", "By size tier", "By size tier", "Your infrastructure"],
    ["Users", "3", "11", "11", "11", "Per contract"],
    ["API keys", "1", "50", "50", "50", "Per contract"],
    ["OPERATIONS"],
    ["Idle projects", "Deleted after 7 days", "Never deleted", "Never deleted", "Never deleted", "Never deleted"],
    ["Metrics / log retention", "7 / 3 days", "7 / 3 days", "7 / 3 days", "7 / 3 days", "Set by you"],
    ["GROWING"],
    ["Expansion", "Upgrade to Cloud Plus", "Each +$39/mo adds 5 projects, 100 concurrent or 1,000 total workflows", "Move up a size, or a custom quote above 2,000", "Move up a tier, or a custom quote above 40 vCPUs", "Add vCPUs; volume pricing above 32"],
  ];
  const headPrice = (k) => {
    const y = state.billing === "yearly";
    return { free: "$0", plus: y ? "$31/mo" : "$39/mo", ded: y ? "from $1,199/mo" : "from $1,499/mo", byoc: y ? "from $1,599/mo" : "from $1,999/mo", ent: "Custom" }[k];
  };
  const groups = { cloud: true, env: true };
  let cmpOpen = false;

  function cell(tag, c, html, extraCls = "") {
    const cls = [c.tint ? "tint" : "", extraCls].filter(Boolean).join(" ");
    return `<${tag} data-g="${c.g}"${cls ? ` class="${cls}"` : ""}>${html}</${tag}>`;
  }
  function renderCompare() {
    const d = $("[data-cmp-desk]");
    const vis = COLS.filter((c) => groups[c.g]);
    const nCloud = vis.filter((c) => c.g === "cloud").length, nEnv = vis.filter((c) => c.g === "env").length;
    const row = (r, cls = "row") => `<tr class="${cls}"><td>${r[0]}</td>${COLS.map((c, i) => cell("td", c, r[i + 1])).join("")}</tr>`;
    d.innerHTML = `<table class="tbl" aria-label="Compare plans">
      <colgroup><col style="width:21.875%">${COLS.map((c) => `<col data-g="${c.g}">`).join("")}</colgroup>
      <thead>
        <tr class="grp"><td></td>
          ${nCloud ? `<th colspan="${nCloud}" scope="colgroup"><span>ON DIAGRID CLOUD</span></th>` : ""}
          ${nEnv ? `<th colspan="${nEnv}" scope="colgroup"><span>IN YOUR ENVIRONMENT</span></th>` : ""}
        </tr>
        <tr class="head-row"><td></td>${COLS.map((c) => cell("th", c, `<strong>${PLANS[c.k].name}${PLANS[c.k].badge ? ' <span class="badge">POPULAR</span>' : ""}</strong><span class="num">${headPrice(c.k)}</span>`, "col-head")).join("")}</tr>
      </thead>
      <tbody>${ROWS.map((r) => row(r)).join("")}</tbody>
      <tbody class="extra" ${cmpOpen ? "" : "hidden"}>${EXTRA.map((r) => r.length === 1 ? `<tr class="sect"><td>${r[0]}</td>${COLS.map((c) => cell("td", c, "")).join("")}</tr>` : row(r)).join("")}</tbody>
      <tbody><tr class="ctas"><td></td>${COLS.map((c) => cell("td", c, `<a class="btn ${["free", "plus"].includes(c.k) ? "btn--primary" : "btn--ghost"}" href="#">${PLANS[c.k].cta}</a>`)).join("")}</tr></tbody>
    </table>
    <div class="tbl-foot"><button class="more" aria-expanded="${cmpOpen}" data-cmp-more>${cmpOpen ? "Show fewer" : "Show every limit"}${ICON.arrow}</button><span>* Estimates. Workflow length and parallelism change how many fit.</span></div>`;
    $$("[data-g]", d).forEach((el) => el.classList.toggle("is-hidden", !groups[el.dataset.g]));
    $("[data-cmp-more]", d).addEventListener("click", () => toggleExtra("cmp"));
    $("[data-cmp-sub]").textContent = `${state.billing === "yearly" ? "Yearly" : "Monthly"} prices · Monthly / Yearly switch above`;
    renderCompareMobile();
  }
  $$("[data-group-toggle]").forEach((b) => b.addEventListener("click", () => {
    const g = b.dataset.groupToggle, other = g === "cloud" ? "env" : "cloud";
    transition(() => {
      groups[g] = !groups[g];
      if (!groups[g] && !groups[other]) groups[other] = true; // never an empty table
      $$("[data-group-toggle]").forEach((x) => x.setAttribute("aria-checked", groups[x.dataset.groupToggle]));
      renderCompare();
    });
  }));

  // mobile compare
  const pick = { a: "free", b: "plus" };
  let cmpMobOpen = false;
  function renderCompareMobile() {
    const m = $("[data-cmp-mob]");
    const idx = (k) => DESK_ORDER.indexOf(k) + 1;
    const opts = (sel) => DESK_ORDER.map((k) => `<option value="${k}"${k === sel ? " selected" : ""}>${PLANS[k].name}</option>`).join("");
    const mrow = (r) => r.length === 1
      ? `<div class="mrow mrow--sect"><div class="mrow__label">${r[0]}</div></div>`
      : `<div class="mrow"><div class="mrow__label">${r[0]}</div><div class="mrow__vals"><span>${r[idx(pick.a)]}</span><span>${r[idx(pick.b)]}</span></div></div>`;
    const priceRow = ["Price", ...DESK_ORDER.map(headPrice)];
    const btn = (k) => `<a class="btn ${["free", "plus"].includes(k) ? "btn--primary" : "btn--ghost"}" href="#">${PLANS[k].cta}</a>`;
    if (!$(".pickers", m)) {
      m.innerHTML = `<div class="pickers">
        <div class="picker"><label class="eyebrow" for="pk-a">Plan</label><div class="picker__box"><select id="pk-a" data-pk="a">${opts(pick.a)}</select><span class="picker__chev">${ICON.down}</span></div></div>
        <div class="picker"><label class="eyebrow" for="pk-b">Compare with</label><div class="picker__box"><select id="pk-b" data-pk="b">${opts(pick.b)}</select><span class="picker__chev">${ICON.down}</span></div></div>
      </div><div class="mrows" data-mrows></div>`;
      $$("[data-pk]", m).forEach((s) => s.addEventListener("change", () => {
        pick[s.dataset.pk] = s.value; renderCompareMobile();
        const rows = $("[data-mrows]", m); if (!reduce.matches) { rows.classList.remove("fade-swap"); void rows.offsetWidth; rows.classList.add("fade-swap"); }
      }));
    }
    $("[data-mrows]", m).innerHTML = [priceRow, ...ROWS].map(mrow).join("")
      + `<div class="extra" ${cmpMobOpen ? "" : "hidden"}>${EXTRA.map(mrow).join("")}</div>`
      + `<div class="mctas">${btn(pick.a)}${btn(pick.b)}</div>`
      + `<button class="more" aria-expanded="${cmpMobOpen}" data-cmpm-more>${cmpMobOpen ? "Show fewer" : "Show every limit"}${ICON.arrow}</button>`;
    $("[data-cmpm-more]", m).addEventListener("click", () => toggleExtra("cmpm"));
  }

  function toggleExtra(which) {
    if (which === "cmp") { cmpOpen = !cmpOpen; renderCompare(); revealExtra("[data-cmp-desk]", cmpOpen); }
    if (which === "cmpm") { cmpMobOpen = !cmpMobOpen; renderCompareMobile(); revealExtra("[data-cmp-mob]", cmpMobOpen); }
    if (which === "sup") { supOpen = !supOpen; renderSupport(); revealExtra("[data-sup-desk]", supOpen); }
    if (which === "supm") { supMobOpen = !supMobOpen; renderSupportMobile(); revealExtra("[data-sup-mob]", supMobOpen); }
  }
  function revealExtra(sel, open) {
    const root = $(sel), ex = $(".extra", root), btn = $(".more", root);
    if (btn) btn.focus({ preventScroll: true });
    if (open && ex && !reduce.matches) { ex.classList.add("reveal"); }
  }

  // ── support ─────────────────────────────────────────────────────────
  const TIERS = [["Standard", "99.5% SLA"], ["Select", "99.9% SLA"], ["Premium", "99.95% SLA"]];
  const SUP = [
    ["Available on", "Cloud Dedicated · Enterprise Server", "Cloud Dedicated · BYOC · Enterprise Server", "Cloud Dedicated · BYOC · Enterprise Server"],
    ["Sev1 response", "6 hours, business hours", "4 hours, business hours", "1 hour, 24×7"],
    ["Sev2 response", "3 business days", "2 business days", "4 hours, 24×7"],
    ["Dedicated support engineer", "Shared team", "Shared team", "Yes"],
    ["Training", "—", "5 hours / month of reviews and workshops", "Unlimited, tailored to your team"],
    ["Long-term support", "6 months", "12 months", "18 months"],
  ];
  const SUP_EXTRA = [
    ["RESPONSE"],
    ["Sev3 response", "3 business days", "3 business days", "1 business day"],
    ["Sev4 response", "4 business days", "4 business days", "2 business days"],
    ["HELP"],
    ["Support channels", "Portal, email, Slack", "Portal, email, Slack", "Portal, email, Slack"],
    ["Onboarding", "Yes", "Yes", "Yes"],
    ["DAPR OSS"],
    ["Security updates", "Critical (Sev1)", "Critical (Sev1)", "Critical plus non-critical CVEs, tracking and audits"],
    ["OSS version support", "Current + last 2", "Current + last 2", "Current + last 2"],
    ["Feature prioritization", "—", "—", "Prioritized, with agreed timelines"],
    ["Temporary Dapr versions", "—", "—", "Hotfix builds for Sev1 issues"],
  ];
  let supOpen = false, supMobOpen = false, tier = 1;
  function renderSupport() {
    const d = $("[data-sup-desk]");
    const row = (r) => r.length === 1 ? `<tr class="sect"><td colspan="4">${r[0]}</td></tr>` : `<tr class="row"><td>${r[0]}</td>${r.slice(1).map((v) => `<td>${v}</td>`).join("")}</tr>`;
    d.innerHTML = `<table class="tbl" aria-label="Support levels">
      <colgroup><col style="width:23%"><col><col><col></colgroup>
      <thead><tr><td></td>${TIERS.map(([n, s]) => `<th class="col-head" scope="col"><strong>${n}</strong><span class="num">${s}</span></th>`).join("")}</tr></thead>
      <tbody>${SUP.map(row).join("")}</tbody>
      <tbody class="extra" ${supOpen ? "" : "hidden"}>${SUP_EXTRA.map(row).join("")}</tbody>
    </table>
    <div class="tbl-foot" style="border-top:1px solid var(--line)"><button class="more" aria-expanded="${supOpen}" data-sup-more>${supOpen ? "Show fewer" : "See every support detail"}${ICON.arrow}</button><a class="link" href="#">Need something custom? Talk to an engineer${ICON.arrow}</a></div>`;
    $("[data-sup-more]", d).addEventListener("click", () => toggleExtra("sup"));
    renderSupportMobile();
  }
  function renderSupportMobile() {
    const m = $("[data-sup-mob]");
    if (!$(".seg", m)) {
      m.innerHTML = `<div class="seg seg--support" role="radiogroup" aria-label="Support level">
        <span class="seg__thumb" aria-hidden="true"></span>
        ${TIERS.map(([n], i) => `<button class="seg__btn" role="radio" data-tier="${i}" aria-checked="${i === tier}">${n}</button>`).join("")}
      </div><div class="srows" data-srows></div>`;
      const sync = bindSeg($(".seg", m), "data-tier", (v) => { tier = +v; sync(v); paint(true); });
      sync(String(tier));
    }
    paint(false);
    function paint(anim) {
      const rows = $("[data-srows]", m);
      const r = (x) => x.length === 1 ? `<div class="srow srow--sect">${x[0]}</div>` : `<div class="srow"><span>${x[0]}</span><span>${x[tier + 1]}</span></div>`;
      rows.innerHTML = `<div class="srow"><span>SLA</span><span class="num">${TIERS[tier][1].replace(" SLA", "")}</span></div>`
        + SUP.map(r).join("")
        + `<div class="extra" ${supMobOpen ? "" : "hidden"}>${SUP_EXTRA.map(r).join("")}</div>`
        + `<button class="more" aria-expanded="${supMobOpen}" data-supm-more>${supMobOpen ? "Show fewer" : "See every support detail"}${ICON.arrow}</button>`;
      $("[data-supm-more]", rows).addEventListener("click", () => toggleExtra("supm"));
      if (anim && !reduce.matches) { rows.classList.remove("fade-swap"); void rows.offsetWidth; rows.classList.add("fade-swap"); }
    }
  }

  // ── FAQ ─────────────────────────────────────────────────────────────
  // Answers marked pending are still open items with Diagrid.
  const FAQ = [
    ["What is a concurrent workflow?", "A workflow running at the same moment as others. On Cloud Dedicated and BYOC the figures are estimates: workflow length, shape and parallelism change how many fit."],
    ["Why capacity instead of per-step pricing?", "Per-step pricing charges for every retry, timer and step, so a busy week costs more. Diagrid charges for how much can run at once, so your bill stays flat however much your workflows do."],
    ["What happens when I reach a plan’s limits?", null],
    ["Cloud Dedicated or BYOC?", "Cloud Dedicated is a single-tenant Diagrid Cloud that Diagrid runs for you. BYOC runs the Diagrid data plane in your own cloud account, so data stays in your network and you pay your cloud provider directly for compute."],
    ["Can I move between plans?", null],
    ["What’s included in the 14-day trial?", null],
  ];
  function renderFaq() {
    $("[data-faq]").innerHTML = FAQ.map(([q, a], i) => `<div class="qa${i === 0 ? " is-open" : ""}">
      <h3><button class="qa__q" aria-expanded="${i === 0}" aria-controls="qa-${i}" id="qq-${i}">${q}<span class="qa__icon">${ICON.plus}</span></button></h3>
      <div class="qa__a" id="qa-${i}" role="region" aria-labelledby="qq-${i}"><div><p>${a || '<span class="pending">Answer pending from Diagrid.</span>'}</p></div></div>
    </div>`).join("");
    $$(".qa__q").forEach((b) => b.addEventListener("click", () => {
      const qa = b.closest(".qa"), open = !qa.classList.contains("is-open");
      qa.classList.toggle("is-open", open); b.setAttribute("aria-expanded", open);
    }));
  }

  // ── boot ────────────────────────────────────────────────────────────
  buildCards();
  render({ rebuild: true });
  renderCompare();
  renderSupport();
  renderFaq();

  desk.addEventListener("change", () => { render({ rebuild: true }); });
  let rz; addEventListener("resize", () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => placeHandle()); });
  if (document.fonts) document.fonts.ready.then(() => placeHandle());
})();
