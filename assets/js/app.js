/* =========================================================
   MUJERES DE PROFESIÓN — núcleo
   Layout (header/footer), animaciones, lightbox, modal,
   álbum (almacenamiento local) y retos coleccionables.
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const ROOT = document.body.dataset.root || "";
  const R = (p = "") => ROOT + p;
  const IMG = (slug, name, small) => R(`assets/img/${slug}/${name}${small ? "-s" : ""}.jpg`);
  const W = (slug) => MDP.women.find((w) => w.slug === slug);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Iconos ---------- */
  const I = {
    arr: '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
    right: '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 9h13M10 4l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
    left: '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M16 9H3M8 4 3 9l5 5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
    close: '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
    lock: '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" fill="none" stroke="currentColor" stroke-width="1"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1"/><path d="M12 14.5v2.5" stroke="currentColor"/></svg>',
    spark: '<svg class="spark" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0c.5 4 3.5 7.5 8 8-4.5.5-7.5 4-8 8-.5-4-3.5-7.5-8-8 4.5-.5 7.5-4 8-8Z" fill="currentColor"/></svg>',
    album: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3.5" width="15" height="13" fill="none" stroke="currentColor"/><path d="M10 3.5v13M5 7h3M5 10h3M12 7h3" stroke="currentColor"/></svg>',
    play: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor"/></svg>',
    stamp: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor"/><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-dasharray="2 2"/><path d="M8.5 12.5l2.2 2.2 4.8-5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'
  };
  const stepline = (cls = "") =>
    `<svg class="stepline ${cls}" viewBox="0 0 1440 64" preserveAspectRatio="none" aria-hidden="true"><path d="M0 56 H760 L812 8 H1080 L1140 62 H1440"/></svg>`;
  const folio = (n) =>
    `<span class="folio"><svg viewBox="0 0 9 34" aria-hidden="true"><path d="M8 0v12c0 3-5 3-5 5s5 2 5 5v12"/></svg>${n}</span>`;

  /* =========================================================
     ÁLBUM — almacenamiento local (solo en este navegador)
     ========================================================= */
  const KEY = "mdp-album-v1";
  const Store = {
    data: { got: {}, stamps: {} },
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) this.data = Object.assign({ got: {}, stamps: {} }, JSON.parse(raw));
      } catch (e) { /* almacenamiento no disponible */ }
      return this;
    },
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {} },
    has(id) { return !!this.data.got[id]; },
    add(id) { if (!this.data.got[id]) { this.data.got[id] = Date.now(); this.save(); } },
    stamp(n) { const k = "qr" + n; const isNew = !this.data.stamps[k]; if (isNew) { this.data.stamps[k] = Date.now(); this.save(); } return isNew; },
    hasStamp(n) { return !!this.data.stamps["qr" + n]; },
    count() { return Object.keys(this.data.got).length; },
    countFor(slug) { return (MDP.stickers[slug] || []).filter((_, i) => this.has(`${slug}-${i + 1}`)).length; },
    total() { return Object.values(MDP.stickers).reduce((a, l) => a + l.length, 0); },
    reset() { this.data = { got: {}, stamps: {} }; this.save(); }
  };
  Store.load();

  const allStickers = () => {
    const out = [];
    MDP.women.forEach((w) => (MDP.stickers[w.slug] || []).forEach((s, i) => out.push(Object.assign({ id: `${w.slug}-${i + 1}`, n: i + 1, w }, s))));
    return out;
  };
  const stickerById = (id) => allStickers().find((s) => s.id === id);

  /* =========================================================
     HEADER / FOOTER
     ========================================================= */
  const NAV = [
    ["investigacion/", "Investigación", "investigacion"],
    ["mujeres/", "Mujeres", "mujeres"],
    ["podcast/", "Podcast", "podcast"],
    ["album/", "Álbum", "album"],
    ["libro/", "Libro", "libro"],
    ["exposicion/", "Exposición", "exposicion"]
  ];

  function renderHeader() {
    const cur = document.body.dataset.nav;
    const links = NAV.map(([h, l, k]) => `<a href="${R(h)}"${cur === k ? ' aria-current="page"' : ""}>${l}</a>`).join("");
    const header = document.createElement("header");
    const hmode = document.body.dataset.header || (document.body.dataset.page === "perfil" ? "solid" : "");
    header.className = "site-header" + (hmode ? " " + hmode : "");
    header.id = "hdr";
    header.innerHTML = `
      <div class="wrap">
        <a class="brand" href="${R("")}" aria-label="Mujeres de Profesión — inicio">
          <img class="d" src="${R("assets/brand/logo-dark.png")}" alt="Mujeres de Profesión" width="1000" height="460">
          <img class="w" src="${R("assets/brand/logo-white.png")}" alt="" width="1000" height="460">
        </a>
        <nav class="nav" aria-label="Principal">${links}</nav>
        <div class="header-tools">
          ${MDP.preventa && MDP.preventa.activa ? `<button class="nav-buy" data-order="cabecera"><span class="l-full">Compra el libro</span><span class="l-short">Comprar</span></button>` : ""}
          <a class="album-pill" href="${R("album/")}" title="Tu álbum de momentos">${I.album}<span class="lbl">Álbum</span><span data-album-count>0/40</span></a>
          <button class="burger" aria-label="Abrir menú" aria-expanded="false"><span></span><span></span><span></span></button>
        </div>
      </div>`;
    document.body.prepend(header);

    const mm = document.createElement("div");
    mm.className = "mobile-menu";
    mm.innerHTML =
      `<a class="mm" href="${R("")}"><small>00</small>Inicio</a>` +
      NAV.map(([h, l], i) => `<a class="mm" href="${R(h)}"><small>0${i + 1}</small>${l}</a>`).join("") +
      `<p class="mm-foot">Ingeniería | Geología · Ocho trayectorias, ocho maneras de abrir camino.</p>`;
    header.after(mm);

    const skip = document.createElement("a");
    skip.className = "skip"; skip.href = "#main"; skip.textContent = "Saltar al contenido";
    document.body.prepend(skip);

    const burger = $(".burger", header);
    burger.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open);
      document.body.style.overflow = open ? "hidden" : "";
    });

    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle("scrolled", y > 30);
      header.classList.toggle("hide", y > 400 && y > last && !document.body.classList.contains("menu-open"));
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    updateCount();
  }

  function updateCount(bump) {
    $$("[data-album-count]").forEach((e) => (e.textContent = `${Store.count()}/${Store.total()}`));
    if (bump) $$(".album-pill").forEach((p) => { p.classList.remove("bump"); void p.offsetWidth; p.classList.add("bump"); });
  }

  function renderFooter() {
    const f = document.createElement("footer");
    f.className = "site-footer";
    const credits = MDP.credits.map((c) => `<div class="credit"><b>${c.rol}</b>${c.nombres.join("<br>")}${c.org ? `<br><span>${c.org}</span>` : ""}</div>`);
    f.innerHTML = `
      <div class="wrap">
        <div class="f-top">
          <div class="f-logo">
            <img src="${R("assets/brand/logo-dark.png")}" alt="Mujeres de Profesión" width="1000" height="460">
            <p>Proyecto transmedia sobre ocho mujeres que trabajan en ingeniería y geociencias en Colombia: fotolibro, investigación de la Universidad Nacional y su grupo de investigación, podcast y exposición fotográfica.</p>
          </div>
          <div>
            <h5>Explora</h5>
            <ul>${NAV.map(([h, l]) => `<li><a href="${R(h)}">${l}</a></li>`).join("")}</ul>
          </div>
          <div><h5>Equipo</h5>${credits.slice(0, 3).join("")}</div>
          <div><h5>&nbsp;</h5>${credits.slice(3).join("")}</div>
        </div>
        ${document.body.dataset.page === "home" ? "" : `<div class="supporters">${apoyosHTML()}</div>`}
        <div class="f-bottom">
          <span>© ${new Date().getFullYear()} Mujeres de Profesión · ISBN ${MDP.site.isbn}</span>
          <span>${MDP.site.domain}</span>
        </div>
        <p class="f-legal">Queda prohibida la reproducción, distribución, transformación o uso total o parcial de esta obra (fotografías, textos y diseño) por cualquier medio, sin la autorización previa y por escrito del titular de los derechos de autor. Tu álbum de momentos se guarda únicamente en este navegador.</p>
      </div>`;
    document.body.append(f);
  }

  /* ---------- Logos de apoyo (pie y franja del inicio) ---------- */
  function apoyosHTML() {
    const A = MDP.apoyos || {};
    return `<span class="eyebrow no-rule">${esc(A.titulo || "Con el apoyo de")}</span>
      <ul class="apoyos-logos">${(A.logos || []).map((l) =>
        `<li><img src="${R(l.img)}" alt="${esc(l.alt || "")}" decoding="async"></li>`).join("")}</ul>`;
  }
  function renderApoyos() {
    $$("[data-apoyos]").forEach((el) => { el.innerHTML = `<div class="wrap rv">${apoyosHTML()}</div>`; });
  }

  /* =========================================================
     ANIMACIONES AL HACER SCROLL
     ========================================================= */
  function initReveal(root = document) {
    $$("[data-stepline]", root).forEach((el) => { if (!el.dataset.done) { el.insertAdjacentHTML("afterbegin", stepline("draw " + (el.dataset.stepline || ""))); el.dataset.done = 1; } });
    const els = $$(".rv, .rv-img, .stepline.draw, .split-line, [data-count-to]", root).filter((e) => !e.classList.contains("in"));
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    // Los elementos con clip-path total no "intersectan": se observa su contenedor.
    const map = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        (map.get(en.target) || []).forEach((t) => {
          t.classList.add("in");
          if (t.dataset.countTo) countUp(t);
        });
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    els.forEach((e) => {
      const watch = e.classList.contains("rv-img") ? e.parentElement : e;
      if (!map.has(watch)) map.set(watch, []);
      map.get(watch).push(e);
      io.observe(watch);
    });
  }
  function countUp(el) {
    const to = parseFloat(el.dataset.countTo), dec = +(el.dataset.dec || 0), dur = 1600, t0 = performance.now();
    const fmt = (v) => v.toFixed(dec).replace(".", ",");
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.firstChild.nodeValue = fmt(to * e);
      if (k < 1) requestAnimationFrame(step);
    };
    if (!el.firstChild || el.firstChild.nodeType !== 3) el.prepend(document.createTextNode(""));
    requestAnimationFrame(step);
  }

  /* =========================================================
     LIGHTBOX
     ========================================================= */
  const LB = {
    el: null, list: [], i: 0,
    build() {
      this.el = document.createElement("div");
      this.el.className = "lightbox";
      this.el.setAttribute("role", "dialog");
      this.el.setAttribute("aria-modal", "true");
      this.el.innerHTML = `
        <div class="lb-top"><span class="lb-count"></span><button class="lb-btn lb-close" aria-label="Cerrar">${I.close}</button></div>
        <div class="lb-stage"><button class="lb-btn lb-prev" aria-label="Anterior">${I.left}</button><img alt=""><button class="lb-btn lb-next" aria-label="Siguiente">${I.right}</button></div>
        <div class="lb-cap"></div>`;
      document.body.append(this.el);
      $(".lb-close", this.el).onclick = () => this.close();
      $(".lb-prev", this.el).onclick = () => this.go(-1);
      $(".lb-next", this.el).onclick = () => this.go(1);
      this.el.addEventListener("click", (e) => { if (e.target === this.el || e.target.classList.contains("lb-stage")) this.close(); });
      document.addEventListener("keydown", (e) => {
        if (!this.el.classList.contains("open")) return;
        if (e.key === "Escape") this.close();
        if (e.key === "ArrowLeft") this.go(-1);
        if (e.key === "ArrowRight") this.go(1);
      });
      let sx = 0;
      this.el.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
      this.el.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) this.go(d < 0 ? 1 : -1); });
    },
    open(list, i = 0) {
      if (!this.el) this.build();
      this.list = list; this.i = i; this.show(true);
      this.el.classList.add("open"); document.body.style.overflow = "hidden";
      $(".lb-close", this.el).focus();
    },
    close() { this.el.classList.remove("open"); document.body.style.overflow = ""; },
    go(d) { this.i = (this.i + d + this.list.length) % this.list.length; this.show(); },
    show(first) {
      const it = this.list[this.i], img = $(".lb-stage img", this.el);
      const set = () => { img.src = it.src; img.alt = it.alt || ""; img.classList.remove("swap"); };
      if (first) set(); else { img.classList.add("swap"); setTimeout(set, 180); }
      $(".lb-count", this.el).textContent = `${String(this.i + 1).padStart(2, "0")} / ${String(this.list.length).padStart(2, "0")}`;
      $(".lb-cap", this.el).innerHTML = (it.cap || "") + (it.note ? `<span class="lb-note">${it.note}</span>` : "");
    }
  };

  /* =========================================================
     MODAL
     ========================================================= */
  const Modal = {
    el: null, onClose: null,
    build() {
      this.el = document.createElement("div");
      this.el.className = "modal";
      this.el.setAttribute("role", "dialog");
      this.el.setAttribute("aria-modal", "true");
      this.el.innerHTML = `<div class="box"><button class="x" aria-label="Cerrar">${I.close}</button><div class="m-body"></div></div>`;
      document.body.append(this.el);
      $(".x", this.el).onclick = () => this.close();
      this.el.addEventListener("click", (e) => { if (e.target === this.el) this.close(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && this.el.classList.contains("open")) this.close(); });
    },
    open(html, color, onClose) {
      if (!this.el) this.build();
      $(".box", this.el).classList.remove("wide");
      $(".box", this.el).style.setProperty("--c", color || "var(--ink)");
      this.el.style.setProperty("--c", color || "var(--ink)");
      $(".m-body", this.el).innerHTML = html;
      this.onClose = onClose || null;
      this.el.classList.add("open");
      document.body.style.overflow = "hidden";
      setTimeout(() => { const f = $(".m-body button, .m-body a", this.el); f && f.focus(); }, 60);
      return $(".m-body", this.el);
    },
    close() {
      if (!this.el) return;
      this.el.classList.remove("open"); document.body.style.overflow = "";
      if (this.onClose) { const f = this.onClose; this.onClose = null; f(); }
    }
  };

  /* ---------- Toast ---------- */
  let toastT;
  function toast(html, color) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
    t.innerHTML = `<span class="sw" style="background:${color || "var(--gold)"}"></span><span>${html}</span>`;
    t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 4200);
  }

  /* ---------- Destello de celebración ---------- */
  function burst(x, y, color) {
    const n = 22;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span");
      p.className = "burst";
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.4, d = 60 + Math.random() * 90;
      p.style.cssText = `left:${x}px;top:${y}px;background:${i % 3 ? color : "var(--gold-2)"};width:${4 + Math.random() * 6}px;height:${4 + Math.random() * 6}px;`;
      document.body.append(p);
      p.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d - 4}px, ${Math.sin(a) * d - 4}px) rotate(${Math.random() * 360}deg) scale(.4)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.1,1)" }).onfinish = () => p.remove();
    }
  }

  /* =========================================================
     COLECCIONABLES
     ========================================================= */
  function stickerCard(s, big) {
    return `<div class="slot-card got" style="--c:${s.w.color};${big ? "width:150px;margin:0 auto;" : ""}">
      <img src="${IMG(s.w.slug, s.img, true)}" alt=""><span class="no">${s.w.no}·${s.n}</span><span class="tt">${esc(s.t)}</span></div>`;
  }

  function collectButton(id) {
    const s = stickerById(id);
    if (!s) return "";
    const got = Store.has(id);
    return `<button class="collect${got ? " got" : ""}" data-sticker="${id}" style="--c:${s.w.color}">${I.spark}<span>${got ? "Coleccionado" : "Momento coleccionable"}</span><span class="st">· ${esc(s.t)}</span></button>`;
  }

  function refreshCollectButtons() {
    $$("[data-sticker]").forEach((b) => {
      const got = Store.has(b.dataset.sticker);
      b.classList.toggle("got", got);
      const l = b.querySelector("span:not(.st)");
      if (l) l.textContent = got ? "Coleccionado" : "Momento coleccionable";
    });
  }

  function openCollect(id) {
    const s = stickerById(id);
    if (!s) return;
    if (Store.has(id)) {
      Modal.open(`<span class="eyebrow">Ya está en tu álbum</span>
        <div class="success">${stickerCard(s, true)}</div>
        <h3 style="text-align:center">${esc(s.t)}</h3>
        <p class="m-sub" style="text-align:center">${s.w.corto} · ${s.w.profesion}</p>
        <div class="actions" style="justify-content:center"><a class="btn sm" href="${R("album/")}">Ver mi álbum ${I.arr}</a></div>`, s.w.color);
      return;
    }
    const kinds = { quiz: "Responde", blank: "Completa la frase", timing: "Pulsa en el momento justo", puzzle: "Arma la imagen" };
    const body = Modal.open(`
      <span class="eyebrow">Momento coleccionable · ${s.w.no}.${s.n}</span>
      <h3>${esc(s.t)}</h3>
      <p class="m-sub">Encontraste un momento de la trayectoria de <strong>${s.w.corto}</strong>. Supera el reto para pegarlo en tu álbum.</p>
      <div class="actions"><button class="btn solid" data-go>${kinds[s.ch.type]} ${I.arr}</button><button class="btn" data-later>Más tarde</button></div>`, s.w.color);
    $("[data-later]", body).onclick = () => Modal.close();
    $("[data-go]", body).onclick = () => runChallenge(s, body);
  }

  function success(s, body) {
    Store.add(s.id);
    updateCount(true);
    refreshCollectButtons();
    document.dispatchEvent(new CustomEvent("mdp:collected", { detail: s }));
    const done = Store.countFor(s.w.slug) === MDP.stickers[s.w.slug].length;
    const all = Store.count() === Store.total();
    body.innerHTML = `
      <div class="success">
        <span class="eyebrow no-rule">¡Momento coleccionado!</span>
        <div style="margin:20px 0">${stickerCard(s, true)}</div>
        <h3>${esc(s.t)}</h3>
        <p class="m-sub">${Store.countFor(s.w.slug)} de ${MDP.stickers[s.w.slug].length} momentos de ${s.w.corto} · ${Store.count()} de ${Store.total()} en total</p>
        ${done ? `<p style="border-top:1px solid var(--line);padding-top:14px"><strong>Completaste a ${s.w.corto}.</strong> Desbloqueaste contenido nuevo en tu álbum.</p>` : ""}
        ${all ? `<p><strong>¡Álbum completo!</strong> Tienes acceso al episodio oculto.</p>` : ""}
        <div class="actions" style="justify-content:center"><button class="btn solid" data-close>Seguir explorando</button><a class="btn" href="${R("album/")}">Ver álbum ${I.arr}</a></div>
      </div>`;
    $("[data-close]", body).onclick = () => Modal.close();
    const r = $(".box", Modal.el).getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + 150, s.w.color);
  }

  function fail(body, s, msg) {
    body.insertAdjacentHTML("beforeend", `<div class="actions"><button class="btn sm" data-retry>Intentar de nuevo</button><button class="btn sm" data-close>Cerrar</button></div>`);
    if (msg) body.insertAdjacentHTML("beforeend", `<p class="m-sub" style="margin-top:14px">${msg}</p>`);
    $("[data-retry]", body).onclick = () => runChallenge(s, body);
    $("[data-close]", body).onclick = () => Modal.close();
  }

  function runChallenge(s, body) {
    const ch = s.ch;
    const head = `<span class="eyebrow">${s.w.corto} · ${esc(s.t)}</span>`;
    if (ch.type === "quiz") {
      const order = ch.o.map((o, i) => i).sort(() => Math.random() - 0.5);
      body.innerHTML = `${head}<h3>${esc(ch.q)}</h3><div class="opts">${order.map((i) => `<button class="opt" data-i="${i}">${esc(ch.o[i])}</button>`).join("")}</div>
        <p class="m-sub small" style="margin-top:14px">Pista: la respuesta está en su historia.</p>`;
      $$(".opt", body).forEach((b) => (b.onclick = () => {
        if (+b.dataset.i === ch.a) { b.classList.add("ok"); setTimeout(() => success(s, body), 550); }
        else { b.classList.add("bad"); b.disabled = true; }
      }));
    }

    if (ch.type === "blank") {
      const parts = ch.s.split("___");
      const opts = ch.o.slice().sort(() => Math.random() - 0.5);
      body.innerHTML = `${head}<h3>Completa la frase</h3>
        <p class="blank-s">${esc(parts[0])}<span class="slot" data-slot>&nbsp;</span>${esc(parts[1] || "")}</p>
        <div class="words">${opts.map((o) => `<span class="word-chip" tabindex="0" role="button" data-w="${esc(o)}">${esc(o)}</span>`).join("")}</div>
        <p class="m-sub small" style="margin-top:14px">Arrastra la palabra al espacio (o tócala).</p>`;
      const slot = $("[data-slot]", body);
      const tryWord = (chip) => {
        if (chip.dataset.w === ch.a) { slot.textContent = ch.a; chip.style.visibility = "hidden"; setTimeout(() => success(s, body), 650); }
        else { chip.classList.remove("bad"); void chip.offsetWidth; chip.classList.add("bad"); }
      };
      $$(".word-chip", body).forEach((chip) => {
        chip.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tryWord(chip); } });
        let ghost = null, moved = false, sx = 0, sy = 0;
        chip.addEventListener("pointerdown", (e) => {
          sx = e.clientX; sy = e.clientY; moved = false; chip.setPointerCapture(e.pointerId);
        });
        chip.addEventListener("pointermove", (e) => {
          if (!chip.hasPointerCapture(e.pointerId)) return;
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (!moved && Math.hypot(dx, dy) < 6) return;
          moved = true; chip.classList.add("dragging");
          chip.style.transform = `translate(${dx}px, ${dy}px)`;
          const r = slot.getBoundingClientRect();
          slot.classList.toggle("over", e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 24 && e.clientY < r.bottom + 24);
        });
        chip.addEventListener("pointerup", (e) => {
          chip.classList.remove("dragging"); chip.style.transform = "";
          const over = slot.classList.contains("over"); slot.classList.remove("over");
          if (!moved || over) tryWord(chip);
          void ghost;
        });
      });
    }

    if (ch.type === "timing") {
      const zw = 16, zl = 18 + Math.random() * 60;
      let tries = 3, pos = 0, dir = 1, raf, running = true, speed = 0.9;
      body.innerHTML = `${head}<h3>${esc(ch.q)}</h3>
        <div class="timing" data-track><span class="zone" style="left:${zl}%;width:${zw}%"></span><span class="needle"></span></div>
        <div class="timing-tries">Intentos <i></i><i></i><i></i></div>
        <div class="actions"><button class="btn solid" data-hit>¡Ahora! ${I.arr}</button></div>
        <p class="m-sub small" style="margin-top:12px">También puedes tocar la barra o usar la barra espaciadora.</p>`;
      const needle = $(".needle", body), track = $("[data-track]", body);
      const loop = () => { if (!running) return; pos += dir * speed; if (pos >= 100 || pos <= 0) { dir *= -1; pos = Math.max(0, Math.min(100, pos)); } needle.style.left = `calc(${pos}% - 1.5px)`; raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      const hit = () => {
        if (!running) return;
        if (pos >= zl - 1 && pos <= zl + zw + 1) { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", key); needle.style.background = s.w.color; setTimeout(() => success(s, body), 450); return; }
        tries--; $$(".timing-tries i", body)[2 - tries].classList.add("used"); speed *= 0.82;
        track.animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], { duration: 300 });
        if (tries <= 0) { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", key); $("[data-hit]", body).remove(); fail(body, s, "Casi. Respira y vuelve a intentarlo."); }
      };
      const key = (e) => { if (e.code === "Space" && Modal.el.classList.contains("open")) { e.preventDefault(); hit(); } };
      document.addEventListener("keydown", key);
      $("[data-hit]", body).onclick = hit; track.onclick = hit;
      const prevClose = Modal.onClose; Modal.onClose = () => { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", key); prevClose && prevClose(); };
    }

    if (ch.type === "puzzle") {
      const src = IMG(s.w.slug, ch.img, true);
      body.innerHTML = `${head}<h3>Arma la imagen</h3><div class="puzzle" data-pz></div>
        <p class="m-sub small">Toca dos piezas para intercambiarlas.</p>`;
      const pz = $("[data-pz]", body);
      const im = new Image();
      im.onload = () => {
        const ar = im.naturalWidth / im.naturalHeight;
        pz.style.aspectRatio = `${im.naturalWidth} / ${im.naturalHeight}`;
        pz.style.width = `min(100%, 380px, ${(46 * ar).toFixed(1)}vh)`;
        let order = [...Array(9).keys()];
        do { order.sort(() => Math.random() - 0.5); } while (order.every((v, i) => v === i) || order.filter((v, i) => v === i).length > 3);
        let sel = null;
        const draw = () => {
          pz.innerHTML = order.map((t, i) => `<button data-i="${i}" aria-label="Pieza ${i + 1}" style="background-image:url('${src}');background-position:${(t % 3) * 50}% ${Math.floor(t / 3) * 50}%"></button>`).join("");
          $$("button", pz).forEach((b) => (b.onclick = () => {
            const i = +b.dataset.i;
            if (sel === null) { sel = i; b.classList.add("sel"); return; }
            if (sel !== i) { [order[sel], order[i]] = [order[i], order[sel]]; }
            sel = null; draw();
            if (order.every((v, k) => v === k)) { pz.classList.add("solved"); $$("button", pz).forEach((x) => (x.disabled = true)); setTimeout(() => success(s, body), 700); }
          }));
        };
        draw();
      };
      im.src = src;
    }
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sticker]");
    if (b) { e.preventDefault(); openCollect(b.dataset.sticker); }
  });

  /* =========================================================
     COMPRA — modal de pedido
     Envía al formulario de Google por POST dentro de un iframe
     oculto (no hace falta servidor). Si falla, ofrece el
     formulario prellenado como respaldo.
     ========================================================= */
  /* ---------- Medición (Google Analytics 4) ---------- */
  function initAnalytics() {
    const A = MDP.analytics || {};
    if (!A.id || !(A.dominios || []).includes(location.hostname)) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", A.id, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(A.id);
    document.head.append(s);
  }
  function medir(evento, datos) {
    if (window.gtag) window.gtag("event", evento, datos || {});
  }

  /* ---------- Cantidades y link de pago ---------- */
  const pesos = (n) => "$ " + Number(n).toLocaleString("es-CO") + "";
  function cantidades() {
    const L = (MDP.pago && MDP.pago.links) || {};
    return Object.keys(L).map(Number).filter((n) => n > 0 && L[n]).sort((a, b) => a - b);
  }
  function linkDe(cant) {
    const L = (MDP.pago && MDP.pago.links) || {};
    return L[cant] || L[1] || "";
  }
  function totalDe(cant) { return pesos((MDP.pago.unitario || 0) * cant); }

  const Preventa = {
    open(origen) {
      const P = MDP.preventa || {};
      if (!P.activa) { toast("Muy pronto habilitaremos los pedidos."); return; }
      medir("abrir_pedido", { origen: origen || "otro" });
      this.origen = origen || "otro";
      const C = P.campos || {}, G = MDP.pago || {};
      const cants = cantidades();
      const conPago = !!(G.activa && cants.length);
      const maxCant = cants.length ? cants[cants.length - 1] : 1;
      const wa = (MDP.site.whatsapp || "").replace(/\D/g, "");
      const notaCant = (P.cantidadNota || "").replace("{max}", maxCant)
        .replace("{whatsapp}", wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : "WhatsApp");
      const body = Modal.open(`
        <span class="eyebrow">Primera edición · ya disponible</span>
        <h3>${esc(P.titulo)}</h3>
        <p class="m-sub">${esc(P.intro)}</p>
        ${(P.precio || P.entrega) ? `<p class="pv-meta">${[P.precio, P.entrega].filter(Boolean).map(esc).join(" · ")}</p>` : ""}
        <ul class="pv-list">${(P.beneficios || []).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        <form class="pv-form" novalidate>
          <label><span>Nombre y apellido</span><input name="nombre" type="text" autocomplete="name" required placeholder="Tu nombre"></label>
          <label><span>Correo electrónico</span><input name="correo" type="email" autocomplete="email" required placeholder="tucorreo@ejemplo.com"></label>
          <label><span>WhatsApp <em>(con código de país)</em></span><input name="whatsapp" type="tel" autocomplete="tel" required placeholder="+57 300 000 0000"></label>
          ${cants.length > 1 ? `<label><span>Cantidad de libros</span><select name="cantidad">${cants.map((n) => `<option value="${n}">${n} ${n === 1 ? "libro" : "libros"}</option>`).join("")}</select></label>
          <p class="pv-total">Total a pagar: <strong data-total>${esc(totalDe(1))}</strong> <span>· envío incluido</span></p>` : ""}
          ${C.ciudad ? `<label><span>Ciudad</span><input name="ciudad" type="text" autocomplete="address-level2" required placeholder="Bogotá"></label>` : ""}
          ${C.direccion ? `<label><span>Dirección de envío</span><input name="direccion" type="text" autocomplete="street-address" required placeholder="Calle 00 # 00 - 00, apto 000"></label>` : ""}
          <p class="pv-error" role="alert" hidden></p>
          <button class="btn solid" type="submit">${conPago ? "Continuar al pago" : "Pedir mi ejemplar"} ${I.arr}</button>
          ${conPago ? `<p class="pv-note">Pagas en ${esc(G.pasarela || "la pasarela")}${G.titular ? `, a nombre de ${esc(G.titular)} —la editorial que publica el fotolibro—` : ""}${(G.metodos || []).length ? `: ${(G.metodos || []).map(esc).join(" · ")}` : ""}.</p>` : ""}
          ${P.cobertura ? `<p class="pv-note">${esc(P.cobertura)}</p>` : ""}
          ${cants.length > 1 ? `<p class="pv-note">${notaCant}</p>` : ""}
          <p class="pv-note">${esc(P.aviso)}</p>
        </form>`, "var(--gold-ink)");

      const form = $("form", body), err = $(".pv-error", body), btn = $("button[type=submit]", form);
      const val = (n) => form.elements[n].value.trim();
      const selCant = form.elements.cantidad;
      if (selCant) selCant.addEventListener("change", () => { $("[data-total]", form).textContent = totalDe(+selCant.value); });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nombre = val("nombre"), correo = val("correo"), whatsapp = val("whatsapp");
        const ciudad = C.ciudad ? val("ciudad") : "", direccion = C.direccion ? val("direccion") : "";
        const fallo = !nombre ? "Escribe tu nombre."
          : !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(correo) ? "Revisa tu correo electrónico."
          : whatsapp.replace(/\D/g, "").length < 7 ? "Escribe tu WhatsApp con el código de país."
          : (C.ciudad && !ciudad) ? "Escribe la ciudad de envío."
          : (C.direccion && direccion.length < 6) ? "Escribe la dirección completa de envío."
          : "";
        if (fallo) { err.textContent = fallo; err.hidden = false; return; }
        err.hidden = true;
        btn.disabled = true; btn.textContent = "Enviando…";
        const cantidad = selCant ? +selCant.value : 1;
        const datos = { nombre, correo, whatsapp, ciudad, direccion, cantidad, origen };
        this.enviar(datos,
          () => { medir("pedido_enviado", { origen: this.origen, cantidad: datos.cantidad }); this.gracias(body, P, datos); },
          () => { medir("pedido_respaldo", { origen: this.origen }); this.respaldo(body, P, datos); });
      });
    },

    /* Envía al formulario de Google. Se usa fetch en modo no-cors:
       la promesa se resuelve cuando la petición llegó, aunque no
       podamos leer la respuesta (Google no permite leerla ni
       mostrarla dentro de un iframe). Si fetch no existe o falla,
       se intenta el envío clásico con un formulario oculto. */
    enviar(datos, ok, fail) {
      const P = MDP.preventa, C = P.campos;
      const cuerpo = new URLSearchParams();
      cuerpo.set(C.nombre, datos.nombre);
      cuerpo.set(C.correo, datos.correo);
      cuerpo.set(C.whatsapp, datos.whatsapp);
      if (C.cantidad) cuerpo.set(C.cantidad, String(datos.cantidad || 1));
      if (C.ciudad && datos.ciudad) cuerpo.set(C.ciudad, datos.ciudad);
      if (C.direccion && datos.direccion) cuerpo.set(C.direccion, datos.direccion);

      if (!window.fetch) return this.enviarIframe(datos, ok, fail);

      let resuelto = false;
      const corte = setTimeout(() => { if (!resuelto) { resuelto = true; fail(); } }, 12000);
      fetch(P.formAction, {
        method: "POST", mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: cuerpo.toString()
      }).then(() => {
        if (resuelto) return;
        resuelto = true; clearTimeout(corte); ok();
      }).catch(() => {
        if (resuelto) return;
        resuelto = true; clearTimeout(corte);
        this.enviarIframe(datos, ok, fail);
      });
    },

    enviarIframe(datos, ok, fail) {
      const P = MDP.preventa, C = P.campos;
      const id = "pv-" + Date.now();
      const iframe = document.createElement("iframe");
      iframe.name = id; iframe.style.display = "none";
      document.body.append(iframe);
      const form = document.createElement("form");
      form.action = P.formAction; form.method = "POST"; form.target = id; form.style.display = "none";
      const add = (k, v) => { const i = document.createElement("input"); i.name = k; i.value = v; form.append(i); };
      add(C.nombre, datos.nombre); add(C.correo, datos.correo); add(C.whatsapp, datos.whatsapp);
      if (C.cantidad) add(C.cantidad, String(datos.cantidad || 1));
      if (C.ciudad && datos.ciudad) add(C.ciudad, datos.ciudad);
      if (C.direccion && datos.direccion) add(C.direccion, datos.direccion);
      document.body.append(form);
      let listo = false;
      const limpiar = () => { setTimeout(() => { form.remove(); iframe.remove(); }, 500); };
      iframe.addEventListener("load", () => { if (listo) return; listo = true; clearTimeout(t); limpiar(); ok(); });
      const t = setTimeout(() => { if (listo) return; listo = true; limpiar(); fail(); }, 8000);
      try { form.submit(); } catch (e) { listo = true; clearTimeout(t); limpiar(); fail(); }
    },

    gracias(body, P, datos) {
      Prefs.write({ reservado: Date.now() });
      const bar = $(".pv-bar"); if (bar) { bar.remove(); document.body.classList.remove("has-bar"); }
      const G = MDP.pago || {};
      const cant = (datos && datos.cantidad) || 1;
      const link = linkDe(cant);
      const pagar = !!(G.activa && link);
      const total = pagar ? totalDe(cant) : "";
      body.innerHTML = `<div class="success">
        <span class="eyebrow no-rule">${pagar ? "Paso 2 de 2" : "Tu pedido"}</span>
        <h3 style="margin-top:14px">${esc(pagar ? (P.tituloPago || "Ahora realiza el pago") : "¡Recibimos tu pedido!")}</h3>
        <p class="m-sub">${esc(pagar ? (P.graciasPago || P.gracias).replace("{total}", total) : (G.pendiente || P.gracias))}</p>
        ${pagar && G.valor ? `<p class="pv-meta" style="text-align:center;margin:18px 0 14px">${esc((G.valor || "").replace("{total}", total))}${cant > 1 ? ` · ${cant} libros` : ""}</p>` : ""}
        ${pagar && G.montoAbierto && G.instruccion ? `<p class="pv-aviso">${esc(G.instruccion)}</p>` : ""}
        <div class="actions" style="justify-content:center">
          ${pagar
            ? `<a class="btn solid" href="${esc(link)}" target="_blank" rel="noopener">${esc(G.boton || "Ir a pagar")} ${I.arr}</a>`
            : `<button class="btn solid" data-close>Seguir explorando</button><a class="btn" href="${R("podcast/")}">Escuchar el podcast ${I.arr}</a>`}
        </div>
        ${pagar && G.nota ? `<p class="pv-note" style="text-align:center">${esc(G.nota)}</p>` : ""}
        </div>`;
      const cerrar = $("[data-close]", body);
      if (cerrar) cerrar.onclick = () => Modal.close();
      const aPagar = pagar && $(".actions a", body);
      if (aPagar) aPagar.addEventListener("click", () => medir("clic_pagar", { origen: this.origen }));
      const r = $(".box", Modal.el).getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + 120, "var(--gold)");
    },

    respaldo(body, P, datos) {
      const u = new URL(P.formUrl.includes("/d/e/") ? P.formAction.replace("formResponse", "viewform") : P.formAction.replace("formResponse", "viewform"));
      u.searchParams.set("usp", "pp_url");
      u.searchParams.set(P.campos.nombre, datos.nombre);
      u.searchParams.set(P.campos.correo, datos.correo);
      u.searchParams.set(P.campos.whatsapp, datos.whatsapp);
      if (P.campos.cantidad) u.searchParams.set(P.campos.cantidad, String(datos.cantidad || 1));
      if (P.campos.ciudad && datos.ciudad) u.searchParams.set(P.campos.ciudad, datos.ciudad);
      if (P.campos.direccion && datos.direccion) u.searchParams.set(P.campos.direccion, datos.direccion);
      body.innerHTML = `<span class="eyebrow">Tu pedido</span>
        <h3>Terminemos por aquí</h3>
        <p class="m-sub">Es posible que ya hayamos recibido tus datos, pero no pudimos confirmarlo desde el sitio. Para asegurarte, abre el formulario —ya va con tus datos escritos— y pulsa <strong>Enviar</strong>. Si llega dos veces, no hay ningún problema.</p>
        <div class="actions"><a class="btn solid" href="${esc(u.toString())}" target="_blank" rel="noopener">Abrir el formulario ${I.arr}</a><button class="btn" data-close>Cerrar</button></div>`;
      $("[data-close]", body).onclick = () => Modal.close();
    }
  };

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-order]");
    if (b) { e.preventDefault(); Preventa.open(b.dataset.order || document.body.dataset.page || ""); }
  });

  /* ---------- Memoria de la preventa (barra y bienvenida) ---------- */
  const PrefsKey = "mdp-preventa-v1";
  const Prefs = {
    read() { try { return JSON.parse(localStorage.getItem(PrefsKey) || "{}"); } catch (e) { return {}; } },
    write(o) { try { localStorage.setItem(PrefsKey, JSON.stringify(Object.assign(this.read(), o))); } catch (e) {} },
    vencido(clave, dias) {
      const t = this.read()[clave];
      if (!t) return true;
      if (!dias) return true;
      return Date.now() - t > dias * 864e5;
    }
  };

  /* ---------- Barra superior ---------- */
  function renderBarra() {
    const P = MDP.preventa || {}, B = P.barra || {};
    if (!P.activa || !B.activa) return;
    if (Prefs.read().reservado) return;
    if (!Prefs.vencido("barraCerrada", B.repetirDias)) return;
    const bar = document.createElement("div");
    bar.className = "pv-bar";
    bar.innerHTML = `
      <button class="pv-bar-main" data-order="barra">
        <i></i><span>${esc(B.texto)}</span> <b>${esc(B.enlace)}</b>${I.arr}
      </button>
      <button class="pv-bar-x" aria-label="Cerrar aviso">${I.close}</button>`;
    document.body.prepend(bar);
    document.body.classList.add("has-bar");
    $(".pv-bar-x", bar).onclick = () => {
      Prefs.write({ barraCerrada: Date.now() });
      bar.style.height = "0"; bar.style.opacity = "0";
      setTimeout(() => { bar.remove(); document.body.classList.remove("has-bar"); }, 400);
    };
  }

  /* ---------- Ventana de bienvenida ---------- */
  function bienvenida() {
    const P = MDP.preventa || {}, B = P.bienvenida || {};
    if (!P.activa || !B.activa) return;
    if (Prefs.read().reservado) return;
    if (!Prefs.vencido("bienvenidaVista", B.repetirDias)) return;
    setTimeout(() => {
      if (Modal.el && Modal.el.classList.contains("open")) return;   // no interrumpe otra cosa
      Prefs.write({ bienvenidaVista: Date.now() });
      const body = Modal.open(`
        <div class="pv-welcome">
          <div class="pv-welcome-img"><img src="${R(B.imagen)}" alt="Portada del fotolibro Mujeres de Profesión"><span class="pv-welcome-tag">25 × 25 cm · 8 historias</span></div>
          <div class="pv-welcome-copy">
            <span class="pv-badge"><i></i>Ya disponible</span>
            <h3>${esc(B.titulo)}</h3>
            <p class="m-sub">${esc(B.texto)}</p>
            <div class="actions">
              <button class="btn solid" data-order="bienvenida">${esc(B.boton)} ${I.arr}</button>
              <button class="btn" data-close>${esc(B.secundario)}</button>
            </div>
          </div>
        </div>`, "var(--gold-ink)");
      $(".box", Modal.el).classList.add("wide");
      $("[data-close]", body).onclick = () => Modal.close();
      const antes = Modal.onClose;
      Modal.onClose = () => { $(".box", Modal.el).classList.remove("wide"); antes && antes(); };
    }, B.esperaMs || 1500);
  }

  /* =========================================================
     Exponer utilidades a pages.js
     ========================================================= */
  window.MDPApp = { $, $$, R, IMG, W, esc, I, stepline, folio, Store, Preventa, allStickers, stickerById, stickerCard, collectButton, openCollect, LB, Modal, toast, burst, initReveal, updateCount, refreshCollectButtons };

  /* =========================================================
     MODO ESPERA — una sola pantalla mientras el libro se imprime
     ========================================================= */
  function renderEspera() {
    const E = MDP.espera;
    const pre = MDP.preventa && MDP.preventa.activa && E.mostrarPreventa;
    document.head.insertAdjacentHTML("beforeend", '<meta name="robots" content="noindex">');
    document.body.className = "espera-body";
    document.body.dataset.nav = "";
    document.body.innerHTML = `
      <main id="main" class="espera">
        <div class="hero-dots" aria-hidden="true"></div>
        ${stepline("light-rule")}
        <div class="wrap espera-in crop"><span class="crop-b"></span>
          <div class="book3d">
            <div class="bk">
              <div class="spine"></div>
              <div class="cover">
                <img src="${R("assets/brand/logo-dark.png")}" alt="Mujeres de Profesión">
                <div class="sub">Ingeniería | Geología<hr><span>ENGINEERING | GEOLOGY</span></div>
              </div>
              <div class="pages"></div>
            </div>
          </div>
          <div class="espera-copy">
            <img class="espera-logo" src="${R("assets/brand/logo-dark.png")}" alt="Mujeres de Profesión">
            <span class="pv-badge"><i></i>${esc(E.etiqueta)}</span>
            <h1>${esc(E.titulo)}</h1>
            <p class="lead">${esc(E.texto)}</p>
            ${E.nota ? `<p class="espera-nota">${esc(E.nota)}</p>` : ""}
            ${pre ? `<div class="espera-cta"><button class="btn solid" data-order="espera">${esc(MDP.preventa.titulo)} ${I.arr}</button></div>
                     <p class="espera-min">Reservar no tiene ningún costo: te escribimos apenas el libro salga de imprenta.</p>` : ""}
          </div>
        </div>
        <footer class="espera-pie">
          <img src="${R("assets/brand/apoyos.png")}" alt="Con el apoyo de ACOFI, Consejo Profesional Nacional de Ingenierías Eléctrica, Mecánica y Profesiones Afines, Consejo Profesional de Geología y Pueblo Villano" loading="lazy">
          <p>${esc(MDP.site.title)} · ${esc(E.firma)} · ISBN ${esc(MDP.site.isbn)}</p>
        </footer>
      </main>`;
    initReveal();
  }

  /* ---------- Arranque ---------- */
  initAnalytics();
  if (MDP.espera && MDP.espera.activa) { renderEspera(); return; }

  const bare = document.body.dataset.bare === "1";
  if (!bare) { renderBarra(); renderHeader(); }
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    if (window.MDPPages && MDPPages[page]) MDPPages[page]();
    renderApoyos();
    if (!bare) { renderFooter(); bienvenida(); }
    initReveal();
  });
})();
