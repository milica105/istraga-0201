/* BONUS IGRA: LUCKY SIX
   Odvojen dodatak: samo ČITA napredak glavne igre, a svoje stanje čuva pod drugim imenom.
   1. Stanje  2. Zvuk  3. Izvlačenje brojeva  4. Ekrani  5. Jackpot i poklon  6. Mapa */
(() => {
  "use strict";
  const C = window.LUCKY_CONFIG, B = window.LUCKY_BUBANJ, view = document.querySelector("#prikaz");
  if (!C || !B || !view) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- 1. STANJE ---------- */
  const IGRA = "nestali-poklon-0201", KLJUC = IGRA + "-lucky";
  /* uvod: viđen uvodni ekran; prva: rođendanska partija odigrana; poklon: "" | "ceka" | "otvoren" */
  const prazno = () => ({ vidjeno: false, uvod: false, prva: false, jackpot: false, poklon: "" });
  const citaj = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
  let L = { ...prazno(), ...(citaj(KLJUC) || {}) };
  const pamti = () => { try { localStorage.setItem(KLJUC, JSON.stringify(L)); } catch (_) { /* privatni režim: važi do zatvaranja */ } };
  const sesija = (v) => { try { v ? sessionStorage.setItem(KLJUC, v) : sessionStorage.removeItem(KLJUC); } catch (_) { /* ništa */ } };
  /* bez skladišta (privatni režim) napredak se čita sa mape */
  const otkljucano = () => { const s = citaj(IGRA); return s ? Array.isArray(s.reseni) && s.reseni.includes(C.posleSlucaja) : !!$(`.mapa li.zavrsen [data-id="slucaj-${C.posleSlucaja}"]`, view); };

  /* ---------- 2. ZVUK ---------- */
  let ac = null, glavni = null, sum = null, huk = null, zadnjiSudar = 0;
  const zvukDa = () => $("#zvuk").getAttribute("aria-pressed") !== "false";
  function audio() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); glavni = ac.createGain(); glavni.connect(ac.destination);
        sum = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = sum.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      glavni.gain.value = zvukDa() ? 1 : 0;
      if (ac.state !== "running") { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
      return true;
    } catch (_) { return false; }                               // pregledač bez zvuka: igra radi dalje
  }
  function ton(f, at, len, g = .1, tip = "sine", to) {
    if (!ac || !zvukDa()) return;
    try { const t = ac.currentTime + .01 + at, o = ac.createOscillator(), a = ac.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a).connect(glavni); o.start(t); o.stop(t + len + .03); } catch (_) { /* bez zvuka */ }
  }
  function sustanje(at, len, g, od, doo, q = 1) {
    if (!ac || !zvukDa()) return;
    try { const t = ac.currentTime + .01 + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = sum; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(od, t); f.frequency.exponentialRampToValueAtTime(doo, t + len); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + len * .3); a.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(a).connect(glavni); s.start(t, Math.random()); s.stop(t + len + .03); } catch (_) { /* bez zvuka */ }
  }
  function hukDa() {
    if (!ac || huk) return;
    try { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(), o = ac.createOscillator(), og = ac.createGain(); s.buffer = sum; s.loop = true; f.type = "lowpass"; f.frequency.value = 300; a.gain.value = 0; a.gain.linearRampToValueAtTime(.16, ac.currentTime + 1.2); o.frequency.value = 3.2; og.gain.value = .045; o.connect(og).connect(a.gain); s.connect(f).connect(a).connect(glavni); s.start(); o.start(); huk = { s, o, a }; } catch (_) { huk = null; }
  }
  function hukNe() { if (!huk) return; const h = huk; huk = null; try { const t = ac.currentTime; h.a.gain.cancelScheduledValues(t); h.a.gain.setValueAtTime(.12, t); h.a.gain.linearRampToValueAtTime(0, t + 1.3); h.s.stop(t + 1.4); h.o.stop(t + .1); } catch (_) { /* ništa */ } }
  const Z = {
    klik: () => ton(620, 0, .06, .05, "triangle"),
    sudar: (j) => { const t = performance.now(); if (t - zadnjiSudar < 55) return; zadnjiSudar = t; ton(1500 + Math.random() * 1500, 0, .035, Math.min(.035, j * .012), "triangle"); },
    izlazi: () => sustanje(0, .4, .16, 380, 1900, 1.4),
    sletela: () => { ton(190, 0, .16, .22, "sine", 80); ton(900, 0, .05, .05, "triangle"); },
    pogodak: (n) => [0, 4, 7, 12].forEach((s, i) => { const f = 523 * 2 ** ((s + n) / 12); ton(f, .06 + i * .075, .42, .12, "triangle"); ton(f * 2, .06 + i * .075, .3, .04); }),
    kraj: () => [392, 523, 659].forEach((f, i) => ton(f, i * .13, .4, .1, "triangle")),
    jackpot: () => { [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => { const t = [0, .13, .26, .39, .62, .85, 1.0, 1.2][i], d = i === 7 ? 1.4 : .26; ton(f, t, d, .13, "sawtooth"); ton(f / 2, t, d, .12, "triangle"); ton(f * 1.5, t, d, .05, "triangle"); }); for (let i = 0; i < 26; i++) ton(1600 + Math.random() * 1700, 1.2 + i * .07, .16, .035, "triangle"); sustanje(0, .9, .22, 400, 6000, .6); },
    masna: () => sustanje(0, .6, .16, 2600, 900, 2), poklopac: () => { ton(150, 0, .2, .25, "sine", 70); sustanje(.02, .25, .12, 500, 1600, 1); },
    magija: () => { sustanje(0, 1.3, .2, 300, 5200, .9); [1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => ton(f, .35 + i * .11, .9, .06)); }
  };
  new MutationObserver(() => { if (glavni) glavni.gain.value = zvukDa() ? 1 : 0; dugmeZvuk(); }).observe($("#zvuk"), { attributes: true, attributeFilter: ["aria-pressed"] });
  document.addEventListener("visibilitychange", () => { if (!ac) return; try { document.hidden ? ac.suspend() : ac.resume(); } catch (_) { /* ništa */ } if (!document.hidden && otvoreno) neGasi(); });
  let budan = null;
  async function neGasi() { try { if (!budan && navigator.wakeLock) { budan = await navigator.wakeLock.request("screen"); budan.addEventListener("release", () => { budan = null; }); } } catch (_) { budan = null; } }

  /* ---------- 3. BROJEVI ---------- */
  function slucajno(n) {                                         // 0..n-1, bez naginjanja ka malim brojevima
    if (!window.crypto || !crypto.getRandomValues) return Math.floor(Math.random() * n);
    const u = new Uint32Array(1), M = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(u); while (u[0] >= M); return u[0] % n;
  }
  const mesaj = (A) => { A = [...A]; for (let i = A.length - 1; i > 0; i--) { const j = slucajno(i + 1); [A[i], A[j]] = [A[j], A[i]]; } return A; };
  const SVI = Array.from({ length: 48 }, (_, i) => i + 1);
  function redosled(tiket, prva) {
    if (!prva) return mesaj(SVI).slice(0, 35);
    return mesaj([...mesaj(tiket).slice(0, 5), ...mesaj(SVI.filter((n) => !tiket.includes(n))).slice(0, 30)]);
  }
  const zadnje = {};
  const izaberi = (ime, L2) => { const A = L2.length > 1 ? L2.filter((x) => x !== zadnje[ime]) : L2; return (zadnje[ime] = A[slucajno(A.length)]); };

  /* ---------- 4. EKRANI ---------- */
  const kutija = document.createElement("section");
  kutija.id = "lucky-igra"; kutija.hidden = true; kutija.tabIndex = -1; view.after(kutija);
  let otvoreno = false, bubanj = null, tajmeri = [], konfete = null;
  const posle = (ms, f) => tajmeri.push(setTimeout(f, ms));
  function ocisti() { tajmeri.forEach(clearTimeout); tajmeri = []; if (bubanj) { bubanj.unisti(); bubanj = null; } if (konfete) { konfete(); konfete = null; } hukNe(); }
  function ekran(ime, html) { ocisti(); kutija.className = "ls-" + ime; kutija.innerHTML = html; const z = $("#ls-zvuk"); if (z) z.onclick = () => { $("#zvuk").click(); audio(); }; dugmeZvuk(); scrollTo(0, 0); kutija.focus({ preventScroll: true }); }
  function dugmeZvuk() { const b = $("#ls-zvuk"); if (!b) return; b.setAttribute("aria-pressed", zvukDa()); b.setAttribute("aria-label", zvukDa() ? "Isključi zvuk" : "Uključi zvuk"); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3Z" fill="currentColor"/>${zvukDa() ? `<path d="M16 8q3 4 0 8M19 5q5 7 0 14"/>` : `<path d="M16 9l6 6M22 9l-6 6"/>`}</svg>`; }
  const ZVUK = `<button type="button" class="ls-zvuk" id="ls-zvuk"></button>`;
  const kugla = (n, cls = "", tekst = n) => { const [b, t] = B.boja(n); return `<span class="ls-kugla ${cls}" style="--b:${b};--s:${B.mix(b, "#ffffff", .5)};--t:${B.mix(b, "#000000", .5)};--n:${t}"><i>${tekst}</i></span>`; };
  const glava = `<div class="ls-glava">${kugla(7)}<h1>${esc(C.naslov)}</h1>${ZVUK}</div>`;

  function uvod() {
    ekran("uvod", `<div class="ls-uvodna"><div class="ls-trojka" aria-hidden="true">${[1, 7, 6].map((n) => kugla(n)).join("")}</div><small>${esc(C.oznaka)}</small><h1>${esc(C.naslov)}</h1><p class="ls-pod">${esc(C.uvod.podnaslov)}</p><p>${esc(C.uvod.tekst)}</p><button type="button" class="dugme narandzasto" id="ls-pocni">${esc(C.uvod.dugme)}</button></div>`);
    $("#ls-pocni").onclick = () => { audio(); Z.klik(); L.uvod = true; pamti(); izbor(); };
  }

  function izbor() {
    let T = [];
    ekran("izbor", `${glava}<div class="ls-mreza" role="group" aria-label="Brojevi od 1 do 48">${SVI.map((n) => `<button type="button" data-n="${n}" aria-pressed="false" style="--b:${B.boja(n)[0]}">${n}</button>`).join("")}</div>
      <button type="button" class="dugme svetlo ls-iznenadi" id="ls-iznenadi">${esc(C.izbor.nasumicno)}</button>
      <div class="ls-tiket"><p id="ls-broj" role="status"></p><div class="ls-red" id="ls-red"></div></div><p class="ls-napomena" id="ls-napomena" role="status"></p>
      <button type="button" class="dugme narandzasto" id="ls-pusti">${esc(C.izbor.pokreni)}</button>`);
    let krenulo = false;
    const osvezi = () => {
      $$("[data-n]", kutija).forEach((b) => b.setAttribute("aria-pressed", T.includes(+b.dataset.n)));
      $("#ls-broj").textContent = `${C.izbor.izabrani}: ${T.length}/6`;
      const S = [...T].sort((a, b) => a - b); $("#ls-red").innerHTML = Array.from({ length: 6 }, (_, i) => `<span class="ls-mesto ${S[i] ? "ima" : ""}">${S[i] || ""}</span>`).join("");
      $("#ls-pusti").disabled = T.length !== 6;
      if (T.length !== 6) $("#ls-napomena").textContent = "";
    };
    osvezi();
    $$("[data-n]", kutija).forEach((b) => { b.onclick = () => {
      const n = +b.dataset.n; audio();
      if (krenulo) return;
      if (T.includes(n)) T = T.filter((x) => x !== n);
      else if (T.length >= 6) { $("#ls-napomena").textContent = C.izbor.puno; return; }
      else T.push(n);
      $("#ls-napomena").textContent = ""; Z.klik(); osvezi();
    }; });
    $("#ls-iznenadi").onclick = () => { if (krenulo) return; audio(); Z.klik(); const pre = [...T].sort().join(); do T = mesaj(SVI).slice(0, 6); while ([...T].sort().join() === pre); osvezi(); $("#ls-napomena").textContent = ""; };
    $("#ls-pusti").onclick = () => { if (krenulo || T.length !== 6) return; krenulo = true; audio(); izvlacenje([...T].sort((a, b) => a - b)); };
  }

  function izvlacenje(tiket) {
    const prva = !L.prva, X = C.izvlacenje; let pogodaka = 0, poruka = 0;
    ekran("igra", `${glava}<div class="ls-scena"><canvas id="ls-platno" role="img" aria-label="Bubanj sa numerisanim kuglicama"></canvas></div>
      <ol class="ls-skriveno" id="ls-niz" aria-label="Izvučeni brojevi"></ol>
      <div class="ls-dole" id="ls-dole"><p class="ls-poruka" id="ls-poruka" role="status"></p><div class="ls-brojaci" id="ls-brojaci"><span id="ls-pog"></span><span id="ls-izv"></span></div>
      <div class="ls-red" id="ls-red">${tiket.map((n) => `<span class="ls-mesto ima" data-t="${n}" style="--b:${B.boja(n)[0]};--s:${B.mix(B.boja(n)[0], "#ffffff", .5)};--t:${B.mix(B.boja(n)[0], "#000000", .5)};--n:${B.boja(n)[1]}">${n}</span>`).join("")}</div></div>`);
    const reci = (t, jako) => { const p = $("#ls-poruka"); p.textContent = t; p.className = "ls-poruka" + (jako ? " jako" : ""); void p.offsetWidth; p.classList.add("vidi"); poruka = performance.now(); };
    const broji = (i) => { $("#ls-pog").textContent = `${X.pogodaka}: ${pogodaka}/6`; $("#ls-izv").textContent = `${X.izvuceno}: ${i}/35`; };
    broji(0); reci(X.start); hukDa(); neGasi();
    bubanj = new B.Bubanj($("#ls-platno"), {
      sudar: (j) => Z.sudar(j),
      izlazi: () => Z.izlazi(),
      sletela: (n, i) => {
        Z.sletela();
        $("#ls-niz").insertAdjacentHTML("beforeend", `<li>${n}</li>`);
        const m = $(`[data-t="${n}"]`, kutija);
        if (m) { pogodaka++; m.classList.add("pogodjen"); m.setAttribute("aria-label", `${n}, pogođen`); Z.pogodak(pogodaka); reci(X.pogodak[pogodaka - 1], true); }
        else if (i < 35 && pogodaka < 6 && performance.now() - poruka > 3600) reci(izaberi("promasaj", [...X.promasaj, i < 18 ? X.imaVremena : X.ajmoSad]));
        broji(i);
      },
      kraj: () => { hukNe(); prva ? krajPrve() : posle(1100, krajObicne); }
    });
    bubanj.pokreni(redosled(tiket, prva));
  }

  function krajPrve() {
    L.prva = true; L.poklon = "ceka"; pamti();
    $("#ls-brojaci").innerHTML = `<strong>${esc(C.prvaIgra.rezultat)}</strong>`;
    const p = $("#ls-poruka"); p.className = "ls-poruka jako"; p.textContent = C.prvaIgra.poruka; void p.offsetWidth; p.classList.add("vidi");
    posle(C.prvaIgra.pauzaSekundi * 1000, () => jackpot());
  }

  function krajObicne() {
    kutija.className = "ls-igra ls-gotovo"; Z.kraj();
    $("#ls-dole").innerHTML = `<div class="ls-kraj"><h2>${esc(izaberi("naslov", C.krajNaslovi))}</h2><p id="ls-zavrsna" role="status">${esc(izaberi("kraj", C.krajPoruke))}</p><div class="ls-dugmad"><button type="button" class="dugme narandzasto" id="ls-ponovo">${esc(C.ponovo)}</button><button type="button" class="dugme svetlo" id="ls-mapa">${esc(C.naMapu)}</button></div></div>`;
    $("#ls-ponovo").onclick = () => { audio(); Z.klik(); izbor(); };
    $("#ls-mapa").onclick = zatvori;
  }

  /* ---------- 5. JACKPOT I POKLON ---------- */
  function pustiKonfete(platno) {
    const x = platno.getContext("2d"), g = Math.min(2, devicePixelRatio || 1); let P = [], raf = 0, pre = 0;
    const mera = () => { platno.width = innerWidth * g; platno.height = innerHeight * g; }; mera();
    const BO = ["#E77A38", "#F0C96F", "#F4EBDD", "#2C8A8C", "#E02424", "#F2A7B5"];
    const okvir = (t) => {
      const dt = Math.min(.05, (t - (pre || t)) / 1000); pre = t; x.setTransform(g, 0, 0, g, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight);
      P = P.filter((p) => p.y < innerHeight + 30 && (p.z -= dt) > 0);
      P.forEach((p) => { p.vy += 620 * dt; const o = Math.exp(-1.5 * dt); p.vx *= o; p.vy *= Math.exp(-(p.vy > 0 ? 2.4 : 1.1) * dt); p.x += (p.vx + Math.sin(t / 300 + p.a) * 24) * dt; p.y += p.vy * dt; p.a += p.va * dt; x.save(); x.globalAlpha = Math.min(1, p.z); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.b; p.o ? (x.beginPath(), x.arc(0, 0, p.r * .4, 0, 7), x.fill()) : (x.scale(1, Math.cos(p.a * 2.3)), x.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .66)); x.restore(); });
      raf = P.length ? requestAnimationFrame(okvir) : 0; if (!raf) x.clearRect(0, 0, innerWidth, innerHeight);
    };
    addEventListener("resize", mera); konfete = () => { cancelAnimationFrame(raf); removeEventListener("resize", mera); };
    return (px, py, n, jacina, ugao = -Math.PI / 2, sir = 2.4) => { for (let i = 0; i < n; i++) { const a = ugao + (Math.random() - .5) * sir, v = jacina * (.35 + Math.random() * .75); P.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 7, va: (Math.random() - .5) * 11, r: 7 + Math.random() * 8, b: BO[i % BO.length], o: i % 5 === 0, z: 4 + Math.random() * 3 }); } if (!raf) { pre = 0; raf = requestAnimationFrame(okvir); } };
  }
  const POKLON = `<svg viewBox="0 0 240 230" aria-hidden="true"><defs><linearGradient id="lg1" x1="0" x2="1"><stop offset="0" stop-color="#1F6B6D"/><stop offset=".5" stop-color="#2C8A8C"/><stop offset="1" stop-color="#123F41"/></linearGradient><linearGradient id="lg2" x1="0" x2="1"><stop offset="0" stop-color="#C5561C"/><stop offset=".4" stop-color="#F59A5C"/><stop offset="1" stop-color="#B94F18"/></linearGradient><radialGradient id="lg3" cy=".9"><stop offset="0" stop-color="#FFF6CF"/><stop offset=".45" stop-color="#FFD66B" stop-opacity=".75"/><stop offset="1" stop-color="#FFD66B" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="120" cy="216" rx="92" ry="10" fill="#000" opacity=".35"/><path d="M44 106H196V120H44Z" fill="#06181a"/>
    <g class="pk-svetlo"><path d="M52 118L-60-150H300L188 118Z" fill="url(#lg3)"/></g>
    <path d="M40 112H200V206Q200 214 192 214H48Q40 214 40 206Z" fill="url(#lg1)"/><path d="M40 112H200V122H40Z" fill="#000" opacity=".22"/><path d="M62 146l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1ZM176 172l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1ZM66 190l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1ZM178 134l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1Z" fill="#F0C96F"/>
    <g class="pk-traka"><path d="M104 112H136V214H104Z" fill="url(#lg2)"/></g>
    <g class="pk-poklopac"><path d="M34 82Q34 76 40 76H200Q206 76 206 82V114H34Z" fill="url(#lg1)"/><path d="M34 106H206V114H34Z" fill="#000" opacity=".2"/><path class="pk-gornja" d="M104 76H136V114H104Z" fill="url(#lg2)"/></g>
    <g class="pk-masna pk-leva"><path d="M120 74C92 26 50 28 52 52C54 74 96 78 120 74Z" fill="url(#lg2)"/><path d="M116 72C96 46 70 42 70 54C71 66 96 72 116 72Z" fill="#8E3A10" opacity=".55"/><path d="M118 74Q96 88 80 112L96 108L102 120Q108 92 120 78Z" fill="#DD6F2E"/></g>
    <g class="pk-masna pk-desna"><path d="M120 74C148 26 190 28 188 52C186 74 144 78 120 74Z" fill="url(#lg2)"/><path d="M124 72C144 46 170 42 170 54C169 66 144 72 124 72Z" fill="#8E3A10" opacity=".55"/><path d="M122 74Q144 88 160 112L144 108L138 120Q132 92 120 78Z" fill="#DD6F2E"/></g><rect class="pk-cvor" x="107" y="62" width="26" height="24" rx="8" fill="#F59A5C" stroke="#B94F18" stroke-width="2"/></svg>`;

  function jackpot(poceo = false) {
    const J = C.jackpot; L.jackpot = true; pamti(); neGasi();
    ekran("jackpot", `<div class="lj-zraci" aria-hidden="true"></div><canvas class="lj-konfete" id="lj-konfete" aria-hidden="true"></canvas>${ZVUK}
      <div class="lj-okvir"><div class="lj-tekst" id="lj-tekst"><h1 aria-label="${esc(J.naslov)}">${[...J.naslov].map((z, i) => `<span aria-hidden="true" style="--i:${i}">${esc(z)}</span>`).join("")}</h1><p>${esc(J.tekst)}</p></div>
      <div class="lj-poruka" id="lj-poruka" role="status"></div>
      <button type="button" class="lj-poklon" id="lj-poklon" aria-label="Otvori poklon">${POKLON}</button><p class="lj-poziv" id="lj-poziv">${esc(J.poziv)}</p></div>`);
    const buket = pustiKonfete($("#lj-konfete")), poruka = (nova) => { $("#lj-poruka").innerHTML = `<h1>${esc(J.cestitamo)}</h1><p>${esc(J.nagrada)}</p><img class="lj-trag" src="lucky/jordan.svg" alt="Jordan">`; if (nova) $("#lj-poruka").classList.add("izlazi"); };
    const izlaz = () => { if ($("#lj-izlaz")) return; $(".lj-okvir").insertAdjacentHTML("beforeend", `<button type="button" class="link lj-izlaz" id="lj-izlaz">Nazad na mapu</button>`); $("#lj-izlaz").onclick = zatvori; };
    if (poceo) { kutija.classList.add("otvoren", "odmah"); poruka(false); izlaz(); return; }   // osvežena stranica: poruka ostaje
    Z.jackpot();
    const W = innerWidth, H = innerHeight;
    buket(W / 2, H * .45, 130, 1150, -Math.PI / 2, 6.2);
    posle(450, () => { buket(0, H * .75, 60, 1300, -1.05, .9); buket(W, H * .75, 60, 1300, -2.1, .9); }); posle(1500, () => buket(W / 2, H * .2, 80, 700, 0, 6.28));
    let otvara = false;
    $("#lj-poklon").onclick = () => {
      if (otvara) return;
      otvara = true; L.poklon = "otvoren"; pamti(); sesija("kraj"); audio();
      $("#lj-poklon").disabled = true;
      kutija.classList.add("otvara");                            // raste, mašna se razvezuje
      posle(550, Z.masna); posle(1500, () => { kutija.classList.add("podize"); Z.poklopac(); });
      posle(2000, () => { const r = $("#lj-poklon").getBoundingClientRect(); buket(r.left + r.width / 2, r.top + r.height * .45, 110, 1050, -Math.PI / 2, 1.5); Z.magija(); });
      posle(2500, () => { poruka(true); kutija.classList.add("otvoren"); });
      posle(7500, izlaz);
    };
  }

  /* ---------- 6. ULAZ, IZLAZ I KUGLICA NA MAPI ---------- */
  function otvori(nastavi) {
    if (otvoreno || !otkljucano()) return;
    otvoreno = true; view.hidden = true; kutija.hidden = false; $("#na-mapu").hidden = false; document.body.classList.add("ls-otvoreno");
    try { history.pushState({ lucky: 1 }, ""); } catch (_) { /* radi i bez toga */ }
    if (nastavi === "kraj" && L.poklon === "otvoren") return jackpot(true);
    sesija("1");
    if (L.poklon === "ceka") jackpot(); else if (!L.uvod) uvod(); else izbor();
  }
  function zatvori() {
    if (!otvoreno) return;
    ocisti(); otvoreno = false; sesija("");
    try { if (budan) budan.release(); } catch (_) { /* ništa */ }
    kutija.hidden = true; kutija.innerHTML = ""; view.hidden = false; document.body.classList.remove("ls-otvoreno");
    $("#na-mapu").hidden = ["mapa", "uvod"].includes(document.body.dataset.strana);
    const k = $("#lucky-dugme"); if (k) k.scrollIntoView({ block: "center" }); else scrollTo(0, 0);
  }
  $("#na-mapu").addEventListener("click", zatvori);
  addEventListener("hashchange", zatvori);
  addEventListener("popstate", zatvori);

  function naMapi() {
    const da = otkljucano(), s = citaj(IGRA);
    if (!da && s && (L.vidjeno || L.uvod)) { L = prazno(); try { localStorage.removeItem(KLJUC); } catch (_) { /* ništa */ } }   // samo posle "Resetuj igru"
    const karton = $(`.mapa [data-id="slucaj-${C.posleSlucaja}"]`, view);
    if (!da || !karton || $("#lucky-dugme", view)) return;
    karton.insertAdjacentHTML("afterend", `<button type="button" class="lucky-dugme ${L.vidjeno ? "" : "novo"}" id="lucky-dugme" aria-label="${esc(C.oznaka)}: ${esc(C.naslov)}">${kugla(7)}<small>${esc(C.oznaka)}</small></button>`);
    $("#lucky-dugme").onclick = () => otvori();
    if (!L.vidjeno) { L.vidjeno = true; pamti(); }
  }
  new MutationObserver(naMapi).observe(view, { childList: true });
  naMapi();
  let bila = "";
  try { bila = sessionStorage.getItem(KLJUC) || ""; } catch (_) { /* ništa */ }
  if (bila && document.body.dataset.strana === "mapa") otvori(bila);
})();
