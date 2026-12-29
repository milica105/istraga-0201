/* NESTALI POKLON: glavni program
   1. Pomoćne funkcije   2. Zvuk   3. Čuvanje napretka   4. Prozorčići
   5. Navigacija   6. Uvod   7. Mapa   8. Slučajevi   9. Sef   10. Završnica */
(() => {
  "use strict";

  /* ---------- 1. POMOĆNE FUNKCIJE ---------- */
  const CFG = window.GAME_CONFIG, CASES = CFG.slucajevi, TOTAL = CASES.length;
  const CODE = CASES.map((c) => c.cifra).join("");          // šifra se izvodi iz cifara
  const $ = (s, r = document) => r.querySelector(s);
  const view = $("#prikaz");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? few : many);

  /* Male pixel sličice: t petrol, n narandžasta, d tamna, l svetla, s pesak, . prazno */
  const SPRITES = {
    lupa: ["..tttt....", ".tlllltt..", "tllllllt..", "tllllllt..", "tllllllt..", "tllllllt..", ".tllllt...", "..ttttnn..", "......nnn.", ".......nn."],
    foto: ["...tttt...", "..tttttt..", "dddddddddd", "dnddddddsd", "dddtllttdd", "dddltttldd", "dddltntldd", "dddltttldd", "ddddlldddd", "dddddddddd"],
    slova: ["dddddddddd", "dllldllldd", "dldldlddld", "dllldllldd", "dldldlddld", "dldldllldd", "dddddddddd", "nnnnnnnnnn", "dddddddddd", ".........."],
    delovi: ["...tt.....", "...tt.....", "tttttt.nnn", "tttttt.nnn", "ttttttttnn", "ttttttttnn", "tttttt.nnn", "ss..ss.nnn", "ssssssnnnn", "ssssss.nnn"],
    olovka: ["........nn", ".......nnn", "......ttn.", ".....ttt..", "....ttt...", "...ttt....", "..ttt.....", ".sst......", ".ds.......", "d........."],
    sef: ["dddddddddd", "dttttttttd", "dtllllllnd", "dtltttttnd", "dtltnnttld", "dtltnnttld", "dtlttttttd", "dttttttttd", "dddddddddd", ".dd....dd."],
    katanac: ["...dddd...", "..dd..dd..", "..d....d..", "..d....d..", ".ssssssss.", ".ssssssss.", ".sssddsss.", ".sssddsss.", ".ssssssss.", ".ssssssss."],
    srce: [".nn...nn..", "nlnn.nnnn.", "nnnnnnnnn.", "nnnnnnnnn.", ".nnnnnnn..", "..nnnnn...", "...nnn....", "....n.....", "..........", ".........."],
    avion: ["....l.....", "....ll....", "l...lll...", "ll..llll..", "llllllllll", "ll..llll..", "l...lll...", "....ll....", "....l.....", ".........."],
    zvukDa: ["....t.....", "...tt..n..", "tttttn..n.", "ttttt.n.n.", "ttttt.n.n.", "ttttt.n.n.", "tttttn..n.", "...tt..n..", "....t.....", ".........."],
    zvukNe: ["....t.....", "...tt.....", "ttttt.n.n.", "ttttt.n.n.", "ttttt..n..", "ttttt..n..", "ttttt.n.n.", "...tt.n.n.", "....t.....", ".........."]
  };
  const INK = { t: "#164E50", n: "#E77A38", d: "#282C2A", l: "#FBF7EF", s: "#D9BE93" };
  const pixel = (name) => `<svg class="pix" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">${SPRITES[name].map((row, y) => [...row].map((c, x) => (INK[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${INK[c]}"/>` : "")).join("")).join("")}</svg>`;

  const stamp = (text, cls = "") => `<span class="pecat ${cls}">${text}</span>`;
  /* Vidljiva oznaka da sadržaj još nije zamenjen; nestaje kada je primer: false */
  const sample = (c, file) => (c && c.primer ? `<p class="primer">Primer sadržaja. Zameni ga u fajlu ${file}</p>` : "");

  function confetti(n = 46) {
    if (calm) return;
    const box = document.createElement("div"), col = Object.values(INK);
    box.className = "papirici";
    box.innerHTML = Array.from({ length: n }, () => {
      const r = Math.random;
      return `<i style="left:${r() * 100}%;background:${col[Math.floor(r() * 5)]};width:${6 + r() * 8}px;height:${8 + r() * 12}px;--x:${r() * 120 - 60}px;--o:${r() * 900 - 450}deg;animation-delay:${r() * .9}s;animation-duration:${2.4 + r() * 1.8}s"></i>`;
    }).join("");
    document.body.append(box);
    setTimeout(() => box.remove(), 5400);
  }

  /* ---------- 2. ZVUK (Web Audio, bez muzike) ---------- */
  let ctx = null;
  /* [frekvencija, početak, trajanje, jačina, oblik, završna frekvencija] */
  const TONES = {
    klik: [[620, 0, .045, .1, "triangle", 420]],
    rec: [[659, 0, .12, .14, "triangle"], [988, .09, .2, .13, "triangle"]],
    tacno: [[523, 0, .16, .14, "triangle"], [659, .11, .16, .14, "triangle"], [784, .22, .18, .14, "triangle"], [1047, .33, .42, .13, "triangle"]],
    greska: [[196, 0, .16, .13, "sine", 165], [156, .15, .24, .13, "sine", 131]],
    otkljucavanje: [[880, 0, .05, .08, "square"], [1319, .1, .32, .11, "triangle"]],
    sef: [[92, 0, .1, .3, "sine", 60], [92, .28, .1, .3, "sine", 60], [92, .56, .1, .3, "sine", 60], [58, .95, .7, .34, "sine", 40], [440, 1.2, .5, .06, "triangle", 660]],
    koverta: [[1175, .5, .5, .06, "sine"], [1568, .66, .7, .05, "sine"]],
    greb: [[2600, 0, .05, .012, "sawtooth", 1500], [3300, .03, .05, .01, "sawtooth", 1900]],
    kraj: [[523, 0, .22, .13, "triangle"], [659, .15, .22, .13, "triangle"], [784, .3, .22, .13, "triangle"], [1047, .45, .3, .13, "triangle"], [1319, .65, .3, .11, "triangle"], [1047, .9, 1.1, .1, "sine"], [1568, .9, 1.1, .07, "sine"]]
  };
  function wake() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state !== "running") ctx.resume();
    } catch (_) { ctx = null; }
  }
  function sound(name, vol = 1) {
    if (!S.zvuk) return;
    const file = (CFG.zvuci || {})[name];
    if (file) { const a = new Audio(file); a.volume = Math.min(1, vol); a.play().catch(() => {}); return; }
    if (!ctx) return;
    const t0 = ctx.currentTime + .01;
    (TONES[name] || []).forEach(([f, at, len, g, type, to]) => {
      const o = ctx.createOscillator(), a = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t0 + at);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + at + len);
      a.gain.setValueAtTime(.0001, t0 + at);
      a.gain.exponentialRampToValueAtTime(g * vol, t0 + at + .012);
      a.gain.exponentialRampToValueAtTime(.0001, t0 + at + len);
      o.connect(a).connect(ctx.destination);
      o.start(t0 + at);
      o.stop(t0 + at + len + .02);
    });
    if (name === "koverta" || name === "sef") {                 // šuštanje papira / vrata
      const len = name === "sef" ? .9 : .5, b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length) * (.5 + .5 * Math.random());
      const n = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), a = ctx.createGain();
      n.buffer = b;
      fl.type = "bandpass";
      fl.frequency.value = name === "sef" ? 300 : 3200;
      a.gain.value = .13 * vol;
      n.connect(fl).connect(a).connect(ctx.destination);
      n.start(t0 + (name === "sef" ? .95 : 0));
    }
  }
  /* Zvuk se budi tek na prvi dodir */
  ["pointerdown", "keydown", "touchend"].forEach((e) => addEventListener(e, wake, { capture: true, passive: true }));
  document.addEventListener("click", (e) => { if (e.target.closest("button:not([data-tiho])")) sound("klik"); }, true);

  /* ---------- 3. ČUVANJE NAPRETKA ---------- */
  const STORE = "nestali-poklon-0201";
  const blank = () => ({ dosijeOtvoren: false, istragaPocela: false, reseni: [], otkljucani: [1], cifre: {}, igre: {}, sefOtvoren: false, kovertaOtvorena: false, destinacijaOtkrivena: false, ogrebano: false, lazne: 0, strana: "uvod", zvuk: true });

  function load() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORE)); } catch (_) { /* oštećen zapis: kreće iz početka */ }
    const s = { ...blank(), ...(raw && typeof raw === "object" ? raw : {}) };
    /* rešeni moraju biti redom 1, 2, 3...; ostalo se računa iz toga */
    let k = 0;
    while (Array.isArray(s.reseni) && s.reseni[k] === k + 1 && k < TOTAL) k++;
    s.reseni = CASES.slice(0, k).map((c) => c.broj);
    if (!s.igre || typeof s.igre !== "object") s.igre = {};
    if (k < TOTAL) s.sefOtvoren = false;
    if (!s.sefOtvoren) s.kovertaOtvorena = false;
    if (!s.kovertaOtvorena) s.destinacijaOtkrivena = false;
    if (!s.destinacijaOtkrivena) { s.ogrebano = false; s.lazne = 0; }
    return derive(s);
  }
  function derive(s) {
    const k = s.reseni.length;
    s.otkljucani = CASES.slice(0, k + 1).map((c) => c.broj);
    s.cifre = Object.fromEntries(CASES.slice(0, k).map((c) => [c.broj, c.cifra]));
    return s;
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (_) { /* privatni režim: igra radi, ali se ne pamti */ } }
  let S = load();
  const solvedAll = () => S.reseni.length === TOTAL;

  /* ---------- 4. PROZORČIĆI I OBAVEŠTENJA ---------- */
  const dlg = $("#prozorce");
  let closeDlg = null;
  function modal({ title, html = "", actions = [{ label: "U redu" }], cls = "" }) {
    if (closeDlg) closeDlg();
    return new Promise((done) => {
      dlg.className = cls;
      dlg.innerHTML = `${title ? `<h2>${title}</h2>` : ""}<div class="prozorce-tekst">${html}</div><div class="red-dugmadi">${actions.map((a, i) => `<button type="button" class="dugme ${a.cls || ""}" data-i="${i}">${a.label}</button>`).join("")}</div>`;
      closeDlg = (v) => { closeDlg = null; dlg.onclick = dlg.oncancel = null; if (dlg.open) dlg.close(); done(v); };
      dlg.onclick = (e) => {
        const b = e.target.closest("[data-i]");
        if (b) closeDlg(actions[+b.dataset.i].value);
        else if (e.target === dlg) closeDlg();               // dodir pored prozorčića
      };
      dlg.oncancel = (e) => { e.preventDefault(); closeDlg(); };
      dlg.showModal();
    });
  }
  let toastT = 0;
  function toast(text) {
    const t = $("#obavestenje");
    t.textContent = text;
    t.classList.add("vidi-se");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("vidi-se"), 2800);
  }

  async function reset() {
    const yes = await modal({
      title: "Resetuj igru", html: "<p>Da li si sigurna da želiš da obrišeš sav napredak?</p>",
      actions: [{ label: "Odustani", value: false }, { label: "Obriši sve", cls: "svetlo", value: true }]
    });
    if (!yes) return;
    leave();
    try { localStorage.removeItem(STORE); } catch (_) { /* ništa za brisanje */ }
    S = blank();
    soundBtn();
    go("uvod");
    toast("Dosije je ponovo zapečaćen.");
  }

  /* ---------- 5. NAVIGACIJA ---------- */
  let cleanup = null, current = "";
  function leave() { if (cleanup) { cleanup(); cleanup = null; } current = ""; }

  /* Vraća stranu koju Sara zaista sme da vidi */
  function allowed(name) {
    const m = /^slucaj-(\d)$/.exec(name);
    if (name === "uvod") return name;
    if (!S.istragaPocela) return "uvod";
    if (m) return S.otkljucani.includes(+m[1]) ? name : "mapa";
    if (name === "sef") return S.sefOtvoren ? "kraj" : solvedAll() ? name : "mapa";
    if (name === "kraj") return S.sefOtvoren ? name : solvedAll() ? "sef" : "mapa";
    return "mapa";
  }
  function go(name) {
    if (location.hash.slice(1) === name) render(name);
    else location.hash = name;
  }
  function render(name) {
    const real = allowed(name);
    if (real !== name) history.replaceState(null, "", "#" + real);
    if (closeDlg) closeDlg();
    $("#obavestenje").classList.remove("vidi-se");
    document.querySelectorAll(".papirici").forEach((x) => x.remove());
    leave();
    current = real;
    S.strana = real;
    save();
    document.body.dataset.strana = real.replace(/-\d/, "");
    $("#na-mapu").hidden = real === "uvod" || real === "mapa";
    view.className = "";
    void view.offsetWidth;                                   // ponovo pokreni animaciju ulaska
    view.className = "ulaz";
    ({ uvod: intro, mapa: map, sef: vault, kraj: finale }[real] || (() => chapter(+real.slice(-1))))();
    scrollTo(0, 0);
  }

  function soundBtn() {
    const b = $("#zvuk");
    b.innerHTML = pixel(S.zvuk ? "zvukDa" : "zvukNe") + (S.zvuk ? "Zvuk" : "Tiho");
    b.setAttribute("aria-pressed", S.zvuk);
    b.setAttribute("aria-label", S.zvuk ? "Zvuk je uključen. Isključi" : "Zvuk je isključen. Uključi");
  }
  $("#zvuk").onclick = () => { S.zvuk = !S.zvuk; save(); soundBtn(); sound("klik"); };
  $("#na-mapu").onclick = () => go("mapa");
  $("#traka-broj").textContent = "Dosije " + CFG.brojDosijea;

  /* ---------- 6. UVOD ---------- */
  function intro() {
    const started = S.istragaPocela;
    view.innerHTML = `
      <section class="fascikla ${S.dosijeOtvoren ? "otvorena" : ""}" id="fascikla">
        <article class="list pismo">
          <span class="traka-lepljiva" aria-hidden="true"></span>
          <p class="pismo-pocetak">Draga Saro,</p>
          <p>Jedan veoma važan rođendanski poklon je misteriozno nestao.</p>
          <p>Prema informacijama koje posedujemo, poklon je sakriven na nepoznatoj lokaciji.</p>
          <p>Da bi ga pronašla, moraćeš da rešiš četiri tajna slučaja.</p>
          <p>Svaki slučaj krije jedan broj. Kada prikupiš sva četiri broja, moći ćeš da otključaš poslednji dosije i otkriješ gde se krije tvoje iznenađenje.</p>
          <p>Pažljivo posmatraj, dobro razmisli i ne preskači detalje.</p>
          <p class="misija">Tvoja misija: <strong>PRONAĐI NESTALI POKLON.</strong></p>
          <p class="odeljenje">ODELJENJE ZA ROĐENDANSKE MISTERIJE</p>
          <button class="dugme" type="button" id="zapocni">${started ? "Nastavi istragu" : "Započni istragu"}</button>
        </article>
        <div class="korice" id="korice">
          <span class="jezicak">${esc(CFG.brojDosijea)}</span>
          <span class="spajalica" aria-hidden="true"></span>
          ${stamp("Poverljivo", "poverljivo")}
          <div class="nalepnica">
            <h1>TAJNI DOSIJE</h1>
            <dl><div><dt>SLUČAJ BR.</dt><dd>${esc(CFG.brojDosijea)}</dd></div><div><dt>OSOBA:</dt><dd>${esc(CFG.osoba)}</dd></div><div><dt>STATUS:</dt><dd class="podvuceno">POKLON NESTAO</dd></div></dl>
          </div>
          <p class="beleska">Samo za tvoje oči!<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M8 4C40 6 48 20 40 42M30 33L40 43L49 31"/></svg></p>
          <button class="dugme narandzasto" type="button" id="otvori">Otvori tajni dosije</button>
        </div>
      </section>`;
    const f = $("#fascikla");
    $("#zapocni").tabIndex = S.dosijeOtvoren ? 0 : -1;
    $("#otvori").onclick = async () => {
      if (f.classList.contains("otvara-se")) return;
      sound("koverta");
      f.classList.add("otvara-se");
      S.dosijeOtvoren = true;
      save();
      await wait(calm ? 50 : 1250);
      if (!f.isConnected) return;
      f.classList.add("otvorena");
      f.classList.remove("otvara-se");
      $("#zapocni").tabIndex = 0;
      scrollTo({ top: 0, behavior: "smooth" });
    };
    $("#zapocni").onclick = async () => {
      const first = !S.istragaPocela, U = CFG.uslovi;
      if (first && U && U.stavke.length) {
        const list = `<ol class="uslovi">${U.stavke.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`;
        let v = await modal({ cls: "dogovor", title: esc(U.naslov), html: list, actions: [{ label: esc(U.da), value: 1 }, { label: esc(U.ne), cls: "svetlo", value: 2 }] });
        if (v === 2) {
          sound("greska");
          v = await modal({ cls: "dogovor", title: esc(U.odbijeno), html: list, actions: [{ label: esc(U.da), value: 1 }, { label: esc(U.neDrugiPut), cls: "svetlo", value: 1 }] });
        }
        if (v !== 1 || !f.isConnected) return;
      }
      S.istragaPocela = true;
      save();
      if (first) sound("otkljucavanje");
      go("mapa");
    };
  }

  /* ---------- 7. MAPA ---------- */
  function map() {
    const ICONS = ["foto", "slova", "delovi", "olovka", "sef"];
    const items = [...CASES.map((c) => ({ id: "slucaj-" + c.broj, no: String(c.broj).padStart(2, "0"), title: c.naslov, digit: c.cifra, photo: c.slikaNaMapi, done: S.reseni.includes(c.broj), open: S.otkljucani.includes(c.broj) })),
      { id: S.sefOtvoren ? "kraj" : "sef", no: "FINAL", title: "Poslednji dosije", done: S.sefOtvoren, open: solvedAll() }];
    view.innerHTML = `
      <section class="mapa">
        <div class="mapa-glava"><h1>TOK ISTRAGE</h1><p>${S.sefOtvoren ? "Istraga je završena. Poklon je pronađen." : solvedAll() ? "Sva četiri slučaja su rešena. Ostao je još sef." : S.reseni.length ? `Rešeno slučajeva: ${S.reseni.length} od ${TOTAL}. Sledeći te čeka.` : "Četiri slučaja, četiri broja. Kreni od prvog."}</p></div>
        <ol class="mapa-niz">${items.map((x, i) => {
          const now = x.open && !x.done;
          return `<li class="${x.done ? "zavrsen" : x.open ? "otvoren" : "zakljucan"}">
            ${i ? `<svg class="konac" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="${i % 2 ? "M50 0C50 34 150 20 150 60" : "M150 0C150 34 50 20 50 60"}"/></svg>` : ""}
            <button type="button" class="karton" data-id="${x.id}" ${x.open ? "" : 'aria-disabled="true" data-tiho'}>
              <span class="polaroid"><span class="slika">${x.done && x.photo ? `<img src="${esc(x.photo)}" alt="" width="120" height="120">` : pixel(x.open ? ICONS[i] : "katanac")}</span></span>
              <span class="karton-tekst"><small>${x.no}</small><strong>${esc(x.title)}</strong>
              <em>${x.done ? (x.digit ? `Otkriven broj: <b>${x.digit}</b>` : "Pogledaj ponovo") : now ? "Otvori slučaj" : "Zaključano"}</em></span>
              ${x.done ? stamp("Rešeno", "mali") : ""}
            </button></li>`;
        }).join("")}</ol>
        <p class="podnozje"><button type="button" class="link" id="uvodno">Pročitaj ponovo pismo</button><button type="button" class="link" id="reset">Resetuj igru</button></p>
      </section>`;
    view.querySelectorAll(".karton").forEach((b) => {
      b.onclick = () => {
        if (b.getAttribute("aria-disabled")) {
          toast(b.dataset.id === "sef" ? "Sef se otvara tek kada rešiš sva četiri slučaja." : "Zaključano. Prvo reši prethodni slučaj.");
          b.animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], 240);
        } else go(b.dataset.id);
      };
    });
    $("#uvodno").onclick = () => go("uvod");
    $("#reset").onclick = reset;
  }

  /* ---------- 8. SLUČAJEVI ---------- */
  const SAMPLES = { timeline: ["TIMELINE_CONFIG", "data/timeline-config.js"], crossword: ["CROSSWORD_CONFIG", "data/crossword-config.js"] };

  function api(c) {
    const here = "slucaj-" + c.broj;
    return {
      esc, pixel, plural, shuffle, modal, toast, sound, fail,
      saved: S.igre[c.igra] ? JSON.parse(JSON.stringify(S.igre[c.igra])) : null,
      save(d) { if (current === here && !S.reseni.includes(c.broj)) { S.igre[c.igra] = d; save(); } },
      /* Beleži se odmah, a prikazuje posle animacije u igri */
      async complete(ms) {
        if (S.reseni.includes(c.broj) || S.reseni.length !== c.broj - 1) return;
        S.reseni.push(c.broj);
        derive(S);
        save();
        sound("tacno");
        const mark = view.firstElementChild;
        await wait(calm ? Math.min(ms, 900) : ms);
        if (current === here && mark.isConnected) { leave(); current = here; solved(c, true); }
      }
    };
  }

  function fail(root, errors) {
    root.innerHTML = `<div class="razvojna"><h2>Ova igra još nije podešena</h2><p>Poruka za autorku sajta:</p><ul>${errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul></div>`;
  }

  const windowBox = (c, body) => `<div class="prozor"><div class="prozor-traka"><span>SLUČAJ_0${c.broj}</span><i aria-hidden="true"></i><i aria-hidden="true"></i></div>${body}</div>`;

  function chapter(n) {
    const c = CASES[n - 1], game = Games[c.igra], Q = CFG.odustajanje || {};
    if (S.reseni.includes(n)) return solved(c, false);
    view.innerHTML = `
      <section class="slucaj slucaj-${c.igra}">
        <header class="slucaj-glava"><h1>${esc(c.naslov)}</h1><p>${esc(c.cilj)}</p></header>
        <details class="uputstvo" ${S.igre[c.igra] ? "" : "open"}><summary>Kako se igra</summary><ul>${c.uputstvo.map((u) => `<li>${esc(u)}</li>`).join("")}</ul></details>
        ${SAMPLES[c.igra] ? sample(window[SAMPLES[c.igra][0]], SAMPLES[c.igra][1]) : ""}
        ${windowBox(c, `<div class="igra" id="igra"></div>`)}
        ${Q.dugme ? `<p class="predaja"><button type="button" class="dugme svetlo" id="predaja" aria-live="polite">${esc(Q.dugme)}</button></p>` : ""}
      </section>`;
    if (Q.dugme) {
      const b = $("#predaja");
      let k = 0, t;
      b.onclick = () => {
        b.textContent = Q.poruke[k++ % Q.poruke.length];
        if (!calm) b.animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], 240);
        clearTimeout(t);
        t = setTimeout(() => { b.textContent = Q.dugme; }, 2600);
      };
    }
    const root = $("#igra"), err = game.check();
    if (err.length) return fail(root, err);
    cleanup = game.mount(root, api(c)) || null;
  }

  function solved(c, fresh) {
    const last = c.broj === TOTAL, game = Games[c.igra];
    view.className = "";
    view.innerHTML = `
      <section class="reseno-strana ${fresh ? "sveze" : ""}">
        <h1>${esc(c.naslov)}</h1>
        <div class="korak">${game.check().length ? "" : game.solved({ esc })}</div>
        <p class="poruka korak">${esc(c.poruka)}</p>
        ${c.trag ? `<div class="trag korak"><span class="traka-lepljiva" aria-hidden="true"></span><h2>POVERLJIVI TRAG</h2><p>${esc(c.trag)}</p><small>${esc(c.tragNapomena || "")}</small></div>` : ""}
        <div class="nalaz korak"><p>OTKRIVENI BROJ</p><strong>${c.cifra}</strong>${stamp("Slučaj rešen")}</div>
        <button class="dugme korak" type="button" id="dalje">${last ? (S.sefOtvoren ? "Nazad na mapu" : "Otvori poslednji dosije") : "Otvori sledeći slučaj"}</button>
      </section>`;
    [...view.querySelectorAll(".korak")].forEach((e, i) => { e.style.setProperty("--i", i); if (e.classList.contains("nalaz")) e.style.setProperty("--ip", i); });
    $("#dalje").onclick = () => { if (!last) sound("otkljucavanje"); go(last ? (S.sefOtvoren ? "mapa" : "sef") : "slucaj-" + (c.broj + 1)); };
    if (fresh) { scrollTo(0, 0); confetti(); view.focus({ preventScroll: true }); }
  }

  /* ---------- 9. SEF ---------- */
  function vault() {
    view.innerHTML = `
      <section class="sef-strana" id="sef-strana">
        <h1>POSLEDNJA PROVERA</h1>
        <p>Uspešno si rešila sva četiri slučaja. Prikupila si četiri broja.</p>
        <p>Sada je vreme da otkriješ šta se krije iza poslednjih vrata.</p>
        <div class="sef">
          <div class="sef-unutra" aria-hidden="true"><span class="mala-koverta">${pixel("srce")}</span></div>
          <form class="sef-vrata" id="sef-vrata" novalidate autocomplete="off">
            <i class="sarka" aria-hidden="true"></i><i class="sarka donja" aria-hidden="true"></i>
            <fieldset class="ekran"><legend>UNESI ŠIFRU</legend>
              <div class="cifre">${CASES.map((_, i) => `<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" aria-label="Cifra ${i + 1}">`).join("")}</div>
              <p id="sef-poruka" role="alert"></p>
            </fieldset>
            <div class="sef-dole"><span class="tocak" aria-hidden="true"><i></i></span><button class="dugme narandzasto" type="submit">Otključaj</button></div>
          </form>
        </div>
        <p class="sef-pomoc">Zaboravila si neki broj? Svaki je zapisan na mapi.</p>
      </section>`;
    const form = $("#sef-vrata"), inp = [...form.querySelectorAll("input")], msg = $("#sef-poruka");
    let busy = false;
    const fill = (from, digits) => {
      [...digits].forEach((d, k) => { if (inp[from + k]) inp[from + k].value = d; });
      const nx = inp[Math.min(from + digits.length, inp.length - 1)];
      nx.focus();
      nx.select();
    };
    inp.forEach((el, i) => {
      el.addEventListener("focus", () => el.select());
      el.addEventListener("input", () => {
        const d = el.value.replace(/\D/g, "");
        el.value = "";
        msg.textContent = "";
        form.classList.remove("odbijeno");
        if (d) { sound("klik"); fill(i, d); }
      });
      el.addEventListener("paste", (e) => { e.preventDefault(); const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, inp.length - i); if (d) fill(i, d); });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !el.value && i) { e.preventDefault(); inp[i - 1].value = ""; inp[i - 1].focus(); }
        else if (e.key === "ArrowLeft" && i) { e.preventDefault(); inp[i - 1].focus(); }
        else if (e.key === "ArrowRight" && i < inp.length - 1) { e.preventDefault(); inp[i + 1].focus(); }
      });
    });
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (busy) return;
      const got = inp.map((x) => x.value).join("");
      if (got.length < inp.length) { msg.textContent = "Unesi sva četiri broja."; inp.find((x) => !x.value).focus(); return; }
      if (got !== CODE) {
        sound("greska");
        msg.textContent = "Pristup odbijen. Proveri prikupljene brojeve i pokušaj ponovo.";
        form.classList.remove("odbijeno");
        void form.offsetWidth;
        form.classList.add("odbijeno");
        inp.forEach((x) => { x.value = ""; });
        inp[0].focus();
        return;
      }
      busy = true;
      document.activeElement.blur();
      form.querySelectorAll("input,button").forEach((x) => { x.disabled = true; });
      msg.textContent = "PRISTUP ODOBREN";
      form.classList.add("odobreno");
      S.sefOtvoren = true;
      save();
      sound("sef");
      const page = $("#sef-strana");
      document.body.classList.add("mrak");
      page.querySelector(".sef").scrollIntoView({ block: "center", behavior: "smooth" });
      page.classList.add("otkljucava");
      await wait(calm ? 400 : 1000);
      page.classList.add("otvoren");
      await wait(calm ? 600 : 2100);
      document.body.classList.remove("mrak");
      if (page.isConnected) go("kraj");
    };
  }

  /* ---------- 10. ZAVRŠNICA ---------- */
  function finale() {
    const F = window.FINAL_SURPRISE || { primer: true };
    if (S.kovertaOtvorena) return letter(F, false);
    view.innerHTML = `
      <section class="kraj">
        <button class="koverta" type="button" id="koverta" data-tiho aria-label="Koverta za Saru. Otvoriti tek nakon završene istrage. Dodirni da otvoriš.">
          <span class="k-zadnja"></span><span class="k-list"><i>Draga Saro,</i></span><span class="k-prednja"></span>
          <span class="k-poklopac"></span>
          <span class="k-tekst"><b>ZA SARU</b><small>Otvoriti tek nakon završene istrage.</small></span>
          <span class="k-pecat"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="vosak" d="M50 4C64 1 72 9 82 15S98 34 96 48S97 70 86 82S64 95 50 97S24 95 14 84S2 64 4 50S5 25 18 16S38 7 50 4z"/><path class="srce" d="M50 74L29 52a13 13 0 0 1 21-16a13 13 0 0 1 21 16z"/></svg></span>
        </button>
        <p class="kraj-napomena">Dodirni pečat</p>
      </section>`;
    $("#koverta").onclick = async (e) => {
      const k = e.currentTarget;
      if (k.classList.contains("otvara-se")) return;
      k.classList.add("otvara-se");
      sound("koverta");
      S.kovertaOtvorena = true;
      save();
      await wait(calm ? 300 : 2500);
      if (k.isConnected) letter(F, true);
    };
  }

  function letter(F, fresh) {
    view.innerHTML = `
      <section class="kraj">
        <article class="list pismo ljubavno ${fresh ? "sveze" : ""}">${(F.pismo || []).map((p, i) => `<p class="${i ? "" : "pismo-pocetak"}">${esc(p)}</p>`).join("")}</article>
        <div class="poziv" id="poziv"><h2>SPREMNA ZA NOVU AVANTURU?</h2><button class="dugme narandzasto" type="button" id="otkrij">Otkrij gde idemo</button></div>
        <div id="destinacija"></div>
      </section>`;
    if (fresh) scrollTo(0, 0);
    const show = (now) => {
      $("#poziv").remove();
      $("#destinacija").innerHTML = destination(F, now);
      const m = $("#nazad-mapa");
      m.onclick = () => go("mapa");
      scratch(F);
      view.querySelectorAll(".prava-karta").forEach((b) => {
        b.onclick = () => modal({ cls: "uvecano karta-uvecana", html: `<img src="${esc(b.dataset.slika)}" alt="Uvećana karta za putovanje">`, actions: [{ label: "Zatvori" }] });
      });
    };
    if (S.destinacijaOtkrivena) return show(false);
    $("#otkrij").onclick = async () => {
      const p = $("#poziv");
      if (p.classList.contains("odlazi")) return;
      p.classList.add("odlazi");
      await wait(calm ? 50 : 500);
      if (!p.isConnected) return;
      S.destinacijaOtkrivena = true;
      save();
      show(true);
      sound("kraj");
      confetti(80);
      $("#destinacija").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    };
  }

  function diploma(F) {
    const D = F.diploma;
    if (!D || !D.zvanje) return "";
    return `<section class="diploma" id="diploma"><div>
      <h2>Diploma</h2>
      <p class="d-izdaje">${esc(D.izdaje)} dodeljuje zvanje</p>
      <p class="d-zvanje">${esc(D.zvanje)}</p>
      <p class="d-ime">${esc(D.ime)}</p>
      <p>${esc(D.tekst)}</p>
      <p><b>Nagrada:</b> ${esc(D.nagrada)}</p>
      <p class="d-potpis"><span>${esc(D.potpis)}</span></p>
      <p class="d-sitno">${esc(D.sitno)}</p></div></section>`;
  }

  /* Grebanje: prst briše zlato. Napredak se broji po poljima mreže, jer
     čitanje piksela ne radi kada je igra otvorena direktno sa diska. */
  function scratch(F) {
    const box = $("#greb"), G = F.grebanje;
    if (!box) return;
    const fakes = G.lazne || [], stage = S.ogrebano ? fakes.length : Math.min(S.lazne | 0, fakes.length), fake = fakes[stage];
    const now = fake || G, call = stage ? fakes[stage - 1].poziv : G.poziv;
    box.className = "greb" + (S.ogrebano ? " gotovo" : "");
    box.innerHTML = `
      <p class="greb-poziv" id="greb-poziv">${esc(S.ogrebano ? G.uvod : call)}</p>
      <div class="greb-polje"><strong id="greb-tekst" ${S.ogrebano ? "" : 'aria-hidden="true"'}>${esc(now.otkriva)}</strong>${S.ogrebano ? "" : `<canvas width="964" height="320" aria-hidden="true"></canvas>`}</div>
      <div class="greb-dno"><p class="greb-posle" role="status">${S.ogrebano ? esc(G.posle) : ""}</p>
      ${S.ogrebano ? "" : `<button class="link" type="button" id="greb-odmah">Otkrij bez grebanja</button>`}</div>`;
    const cv = box.querySelector("canvas");
    if (!cv) return;
    const g = cv.getContext("2d"), W = cv.width, H = cv.height, NX = 24, NY = 8, hit = new Set();
    let last = null, ready = false, done = false, tick = 0;
    const start = () => { ready = true; box.classList.add("spremno"); };
    const img = new Image();
    img.onload = () => { g.drawImage(img, 0, 0, W, H); start(); };
    img.onerror = () => { g.fillStyle = "#C68A35"; g.fillRect(20, 20, W - 40, H - 40); start(); };
    img.src = "assets/illustrations/zlato.webp";
    const point = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height, w: Math.min(46, r.height * .38) * W / r.width }; };
    const finish = () => {
      if (done) return;
      done = true;
      if (!fake) {
        S.ogrebano = true;
        save();
        setTimeout(() => {
          if (!box.isConnected) return;
          box.insertAdjacentHTML("afterend", diploma(F));
          const d = $("#diploma");
          if (!d) return;
          d.classList.add("nova");
          sound("kraj");
          confetti(60);
          d.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
        }, 2600);                                             // prvo da pročita foru
      }
      box.classList.add("gotovo");
      $("#greb-tekst").removeAttribute("aria-hidden");
      $("#greb-poziv").textContent = G.uvod;
      const line = box.querySelector(".greb-posle"), b = $("#greb-odmah");
      line.textContent = fake ? fake.podnaslov || "" : G.posle;
      sound("tacno");
      setTimeout(() => cv.remove(), 700);
      if (!fake) return b.remove();
      b.className = "dugme narandzasto";
      b.textContent = fake.dugme;
      b.onclick = () => {
        line.textContent = fake.detalji;
        b.textContent = fake.ponovo;
        b.onclick = () => { S.lazne = stage + 1; save(); scratch(F); };
      };
    };
    const rub = (p) => {
      const a = last || p, R = p.w / 2;
      g.globalCompositeOperation = "destination-out";
      g.lineCap = "round";
      g.lineWidth = p.w;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(p.x + .01, p.y);
      g.stroke();
      const n = Math.ceil(Math.hypot(p.x - a.x, p.y - a.y) / 20) || 1;
      for (let k = 0; k <= n; k++) {
        const x = a.x + (p.x - a.x) * k / n, y = a.y + (p.y - a.y) * k / n;
        for (let i = 0; i < NX * NY; i++) if (Math.hypot((i % NX + .5) * W / NX - x, ((i / NX | 0) + .5) * H / NY - y) < R) hit.add(i);
      }
      last = p;
      if (tick++ % 7 === 0) sound("greb", .8);
      if (hit.size > NX * NY * .55) finish();
    };
    cv.onpointerdown = (e) => {
      if (!ready || done) return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (_) { /* nije obavezno */ }
      last = null;
      rub(point(e));
    };
    cv.onpointermove = (e) => { if (last && !done) (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach((x) => { if (!done) rub(point(x)); }); };
    cv.onpointerup = cv.onpointercancel = () => { last = null; };
    $("#greb-odmah").onclick = finish;
  }

  function destination(F, fresh) {
    const ph = (v, hint) => (v ? esc(v) : F.primer ? `<span class="upisi">${hint}</span>` : "");
    const field = (label, v, hint) => { const x = ph(v, hint); return x ? `<div><dt>${label}</dt><dd>${x}</dd></div>` : ""; };
    const name = ph(F.destinacija, "upiši destinaciju");
    const notes = F.licnePoruke && F.licnePoruke.length ? F.licnePoruke : F.primer ? ["Ovde dolazi tvoja lična poruka."] : [];
    return `<div class="otkrice ${fresh ? "sveze" : ""} ${F.fotografija ? "" : "bez-slike"}">
      ${sample(F, "data/final-surprise.js")}
      ${F.fotografija ? `<figure class="polaroid veliki razvija"><span class="traka-lepljiva" aria-hidden="true"></span><img src="${esc(F.fotografija)}" alt="${esc(F.destinacija || "Fotografija destinacije")}" width="1200" height="900">${F.potpisFotografije ? `<figcaption>${esc(F.potpisFotografije)}</figcaption>` : ""}</figure>` : ""}
      ${name || F.datum ? `<div class="destinacija-ime">${name ? `<p>Naša sledeća stanica</p><h1>${name}</h1>` : ""}${F.drzava ? `<p>${esc(F.drzava)}</p>` : ""}${F.datum || F.primer ? `<p class="kada">${ph(F.datum, "upiši datum putovanja")}</p>` : ""}</div>` : ""}
      ${(F.karte || []).map((k) => k.slika ? `<button class="prava-karta" type="button" data-slika="${esc(k.slika)}" aria-label="Uvećaj kartu za putovanje"><img src="${esc(k.slika)}" alt="Karta za putovanje" width="1672" height="941"></button>` : `
        <div class="karta"><div class="karta-glava">${pixel("avion")}<span>KARTA ZA PUTOVANJE</span></div>
          <div class="karta-telo"><dl class="relacija">${field("Od", k.od, "polazak")}${field("Do", k.do || F.destinacija, "destinacija")}</dl>
          <dl>${field("Putnik", k.putnik, "ime")}${field("Datum", k.datum || F.datum, "datum")}${field("Vreme", k.vreme, "vreme")}${field("Broj", k.let, "broj")}${field("Sedište", k.sediste, "sedište")}</dl></div>
          <div class="karta-kod" aria-hidden="true"></div></div>`).join("")}
      ${F.grebanje && F.grebanje.otkriva ? `<section class="greb" id="greb"></section>` : ""}
      ${S.ogrebano ? diploma(F) : ""}
      ${notes.length || F.potpis ? `<div class="list licno">${notes.map((n) => `<p>${esc(n)}</p>`).join("")}${F.potpis ? `<p class="potpis">${esc(F.potpis)}</p>` : ""}</div>` : ""}
      ${stamp("Poklon pronađen", "kraj-pecat")}
      <button class="dugme svetlo" type="button" id="nazad-mapa">Nazad na mapu</button>
    </div>`;
  }

  /* ---------- POKRETANJE ---------- */
  document.addEventListener("submit", (e) => e.preventDefault());
  document.addEventListener("dragstart", (e) => e.preventDefault());
  addEventListener("hashchange", () => render(location.hash.slice(1) || S.strana));
  soundBtn();
  const begin = location.hash.slice(1) || S.strana;
  history.replaceState(null, "", "#" + allowed(begin));
  render(begin);
})();
