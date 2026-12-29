/* BONUS AVANTURA: ROĐENDANSKA TORTA
   Potpuno odvojen dodatak. Glavni program (script.js) ne zna za njega:
   ovaj fajl samo ČITA napredak igre, a svoje izbore čuva pod drugim imenom.
   1. Čuvanje  2. Zvuk  3. Crtanje torte  4. Koraci  5. Mešanje  6. Želja i kraj  7. Otvaranje */
(() => {
  "use strict";
  const C = window.TORTA_CONFIG, IK = window.TORTA_IKONE, view = document.querySelector("#prikaz");
  if (!C || !IK || !view) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- 1. ČUVANJE ---------- */
  const IGRA = "nestali-poklon-0201", KLJUC = IGRA + "-torta";
  const SVI = C.kategorije.flatMap((k) => k.stavke), IME = Object.fromEntries(SVI.map((s) => [s[0], s[1]])), PORUKA = Object.fromEntries(SVI.map((s) => [s[0], s[2]]));
  const KORACI = ["uvod", "sastojci", "mesanje", "torta", "oblik", "dekor", "natpis", "svecice", "zelja", "kraj"];
  const prazno = () => ({ korak: "uvod", sastojci: [], umeseno: "", oblik: "krug", obloga: null, dekor: [], preliv: 0, natpis: C.natpis, font: "rukopis", svecice: "", boja: 0, broj: C.broj, zavrseno: false });
  let bezSkladista = false, vidjenKraj = false;
  function citaj(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { bezSkladista = true; return null; } }
  function ucitaj() {
    const r = citaj(KLJUC), s = { ...prazno(), ...(r && typeof r === "object" ? r : {}) }, ok = (L, v) => L.some((x) => x[0] === v);
    s.sastojci = Array.isArray(s.sastojci) ? [...new Set(s.sastojci)].filter((x) => IME[x]) : [];
    s.dekor = Array.isArray(s.dekor) ? s.dekor.filter((x) => ok(C.dekoracije, x)) : [];
    if (!KORACI.includes(s.korak) || (!s.sastojci.length && s.korak !== "uvod")) s.korak = s.sastojci.length ? "sastojci" : "uvod";
    if (s.korak === "mesanje") s.korak = "sastojci";
    if (!ok(C.oblici, s.oblik)) s.oblik = "krug";
    if (!ok(C.fontovi, s.font)) s.font = "rukopis";
    if (!ok(C.svecice, s.svecice)) s.svecice = "";
    if (s.obloga && !(C[s.obloga.vrsta === "slag" ? "slag" : "fondan"][s.obloga.boja])) s.obloga = null;
    if (!C.prelivi[s.preliv]) s.preliv = 0;
    if (!C.bojeSvecica[s.boja]) s.boja = 0;
    s.natpis = String(s.natpis ?? "").slice(0, C.natpisDuzina);
    s.broj = String(s.broj ?? "").replace(/\D/g, "").slice(0, 3);
    return s;
  }
  let T = ucitaj();
  function pamti() { try { localStorage.setItem(KLJUC, JSON.stringify(T)); } catch (_) { /* privatni režim: radi, ali se ne pamti */ } }
  /* Torta postoji tek kada je glavna igra završena do kraja */
  function otkljucano() {
    const s = citaj(IGRA);
    if (s) return !!(s.sefOtvoren && s.destinacijaOtkrivena && s.ogrebano);
    return bezSkladista && vidjenKraj;
  }

  /* ---------- 2. ZVUK (poštuje dugme Zvuk iz igre) ---------- */
  let ac = null, mikser = null;
  const zvukDa = () => $("#zvuk").getAttribute("aria-pressed") !== "false";
  function ton(f, at, len, g = .1, tip = "sine", to) {
    if (!zvukDa()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state !== "running") ac.resume();
      const t = ac.currentTime + .01 + at, o = ac.createOscillator(), a = ac.createGain();
      o.type = tip; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .015); a.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(a).connect(ac.destination); o.start(t); o.stop(t + len + .03);
    } catch (_) { /* bez zvuka */ }
  }
  const pop = () => ton(520, 0, .09, .07, "triangle", 760);
  const fanfara = () => [523, 659, 784, 1047].forEach((f, i) => ton(f, i * .15, .35, .1, "triangle"));
  const zvonce = () => { [0, 1.5, 3].forEach((t) => { ton(1047, t, 2.2, .16); ton(2094, t, 1.4, .05); ton(1568, t + .12, 1.8, .07); }); try { if (navigator.vibrate) navigator.vibrate([180, 120, 180]); } catch (_) { /* ništa */ } };
  function mikserDa() {
    if (!zvukDa() || !ac || mikser) return;
    try {
      const o = ac.createOscillator(), f = ac.createBiquadFilter(), a = ac.createGain();
      o.type = "sawtooth"; o.frequency.value = 74; f.type = "lowpass"; f.frequency.value = 340; a.gain.value = .035;
      o.connect(f).connect(a).connect(ac.destination); o.start(); mikser = { o, a };
    } catch (_) { mikser = null; }
  }
  function mikserNe() { if (mikser) { try { mikser.o.stop(); } catch (_) { /* već stao */ } mikser = null; } }
  function duvanje() {
    if (!zvukDa() || !ac) return;
    try {
      const n = ac.sampleRate * 1.1, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain();
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
      s.buffer = b; f.type = "bandpass"; f.frequency.value = 900; a.gain.value = .22; s.connect(f).connect(a).connect(ac.destination); s.start();
    } catch (_) { /* bez zvuka */ }
  }

  /* ---------- 3. CRTANJE TORTE ---------- */
  const N = 180, CX = 200, CY = 190, R = 152, F = .62, H = 76, TAU = Math.PI * 2;
  const sr = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // stalan "slučajan" broj
  const superR = (a, b, n) => (t) => 1 / Math.pow(Math.abs(Math.cos(t) / a) ** n + Math.abs(Math.sin(t) / b) ** n, 1 / n);
  const srceP = Array.from({ length: 240 }, (_, i) => { const t = i / 240 * TAU; return [16 * Math.sin(t) ** 3 / 15.4, (-(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - 1) / 14.6]; });
  function zrak(P, t) {
    const dx = Math.cos(t), dy = Math.sin(t); let m = 0;
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], D = dx * ey - dy * ex; if (Math.abs(D) < 1e-9) return; const u = (p[0] * ey - p[1] * ex) / D, v = (p[0] * dy - p[1] * dx) / D; if (u > m && v >= -1e-6 && v <= 1 + 1e-6) m = u; });
    return m;
  }
  function zvezdaR(t) { const A = Math.PI / 5, Ro = 1.16, Ri = .7; let f = ((t + Math.PI / 2) % (2 * A) + 2 * A) % (2 * A); if (f > A) f = 2 * A - f; const x = Ri * Math.cos(A), y = Ri * Math.sin(A); return Ro * y / (Math.sin(f) * (Ro - x) + Math.cos(f) * y); }
  const uzmi = (fn) => Array.from({ length: N }, (_, i) => fn(i / N * TAU));
  const OBLIK = { krug: uzmi(() => 1), srce: uzmi((t) => zrak(srceP, t)), kvadrat: uzmi(superR(.9, .95, 9)), pravougaonik: uzmi(superR(1.13, .74, 10)), zvezda: uzmi(zvezdaR) };
  /* gde stoje svećice i natpis (pomeraj od sredine) */
  const RASPORED = { krug: [-42, 22], srce: [-22, 20], kvadrat: [-42, 22], pravougaonik: [-32, 18], zvezda: [-24, 20] };

  /* svi sastojci zajedno, izmešani; redosled je uvek isti da se ne bi premeštali kada se vrati */
  const IZMESANI = SVI.map((x, i) => [sr(i * 7 + 5), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const tacke = (r, t) => r.map((x, i) => { const a = i / N * TAU; return [CX + R * x * t * Math.cos(a), CY + R * F * x * t * Math.sin(a)]; });
  const put = (P) => "M" + P.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
  function poLuku(P, n, pomak = 0) {                           // n tačaka na jednakom razmaku
    const L = [0]; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; L.push(L[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
    const U = L[P.length]; let k = 0;
    return Array.from({ length: n }, (_, i) => ((i + pomak) % n) / n * U).sort((a, b) => a - b).map((d) => { while (L[k + 1] < d) k++; const p = P[k], q = P[(k + 1) % P.length], u = (d - L[k]) / (L[k + 1] - L[k] || 1); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; });
  }
  /* n mesta po obodu, preskače delove gde bi se nešto sakrilo */
  function slobodna(P, n, sme, pomak = .5) {
    const L = poLuku(P, 360).filter((p) => sme(p[0], p[1])), ima = L.length >= n * 4;
    const M = ima ? L : poLuku(P, 360);
    return { M: Array.from({ length: n }, (_, i) => M[Math.floor((i + pomak) / n * M.length) % M.length]), duz: ima ? obim(P) * L.length / 360 : 1 };
  }
  const obim = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
  function preseci(P, osa, v) {                                // gde kontura seče pravu x=v ili y=v
    const o = 1 - osa, out = [];
    P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if ((p[osa] - v) * (q[osa] - v) <= 0 && p[osa] !== q[osa]) out.push(p[o] + (q[o] - p[o]) * (v - p[osa]) / (q[osa] - p[osa])); });
    return out;
  }
  const napred = (P, x) => Math.max(...preseci(P, 0, x), -1e9);
  function sirina(P, y) { const X = preseci(P, 1, y), l = X.filter((x) => x < CX), d = X.filter((x) => x >= CX); return l.length && d.length ? 2 * Math.min(CX - Math.max(...l), Math.min(...d) - CX) : 0; }
  const svetlina = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255; };
  const mix = (h, g, u) => "#" + [16, 8, 0].map((s) => Math.round((parseInt(h.slice(1), 16) >> s & 255) * (1 - u) + (parseInt(g.slice(1), 16) >> s & 255) * u).toString(16).padStart(2, "0")).join("");
  const ikona = (id, x, y, v, rot = 0) => `<g data-ik="${id}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)}) scale(${(v / 32).toFixed(3)}) translate(-16 -16)">${IK[id]}</g>`;

  /* natpis: jedan, dva ili tri reda, veličina se računa prema širini oblika */
  const PISMO = { rukopis: ["Caveat", 700, "normal"], skakutavi: ["Caveat", 700, "normal"], svecani: ["Old Standard TT", 400, "italic"], detektivski: ["Courier Prime", 700, "normal"], jednostavni: ["Alegreya Sans", 700, "normal"] };
  const olovka = document.createElement("canvas").getContext("2d");
  const meri = (t, p) => { olovka.font = `${p[2]} ${p[1]} 100px "${p[0]}"`; return olovka.measureText(t).width / 100 || .1; };
  function natpis(st, P, y0, podloga, ima, vrhY) {
    const t = st.natpis.trim();
    if (!t) return { crtez: "", okvir: null };
    const p = PISMO[st.font], Q = P.map(([x, y]) => [CX + (x - CX) * ima, CY + (y - CY) * ima]), reci = t.split(/\s+/);
    const kandidati = [[t]];
    for (let i = 1; i < reci.length; i++) kandidati.push([reci.slice(0, i).join(" "), reci.slice(i).join(" ")]);
    for (let i = 1; i < reci.length - 1; i++) for (let j = i + 1; j < reci.length; j++) kandidati.push([reci.slice(0, i).join(" "), reci.slice(i, j).join(" "), reci.slice(j).join(" ")]);
    let best = null;
    kandidati.forEach((L) => {
      let v = 46;
      for (let k = 0; k < 40; k++, v *= .95) if (y0 - ((L.length - 1) / 2 * .95 + .42) * v > vrhY && L.every((x, i) => { const y = y0 + (i - (L.length - 1) / 2) * v * .95; return meri(x, p) * v <= Math.min(sirina(Q, y - v * .4), sirina(Q, y + v * .4)) * .97; })) break;
      if (!best || v > best.v * 1.04) best = { v, L };
    });
    const { v, L } = best, tamno = svetlina(podloga) > .52, boja = tamno ? "#5B2413" : "#FFF9EC";
    const sir = Math.max(...L.map((x) => meri(x, p))) * v / 2 + 21, vis = L.length * v * .48 + 15;
    const crtez = L.map((x, i) => {
      const y = y0 + (i - (L.length - 1) / 2) * v * .95 + v * .3, n = [...x];
      const skok = st.font === "skakutavi" ? ` dy="${n.map((_, k) => (k ? (k % 2 ? -1 : 1) * v * .14 : v * .07).toFixed(1)).join(" ")}" rotate="${n.map((_, k) => (k % 2 ? 7 : -7)).join(" ")}"` : "";
      return `<text class="t-natpis" x="${CX}" y="${y.toFixed(1)}" text-anchor="middle" font-family="${p[0]}" font-weight="${p[1]}" font-style="${p[2]}" font-size="${v.toFixed(1)}" fill="${boja}" stroke="${podloga}" stroke-width="${(v * .16).toFixed(1)}" stroke-linejoin="round" paint-order="stroke"${skok}>${esc(x)}</text>`;
    }).join("");
    return { crtez, okvir: [CX - sir, y0 - vis, CX + sir, y0 + vis] };
  }

  const plamen = (x, y, i, v = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${v})"><g class="t-dim" style="--i:${i}"><path d="M0 0q-7-10 0-20t0-22t-2-20"/><path d="M1-4q8-12 1-22t3-20"/></g><g class="t-vatra" style="--i:${i}"><circle r="15" cy="-9" fill="#FFD66B" opacity=".28"/><g class="t-plamen"><path d="M0 1C-7-3-5-10 0-20C5-10 7-3 0 1Z" fill="#F59A2F"/><path d="M0 0C-3.500-2-3-6 0-12C3-6 3.500-2 0 0Z" fill="#FFF0AE"/></g></g></g>`;
  function svecice(st, P, y) {
    if (!st.svecice) return "";
    const b = C.bojeSvecica[st.boja][1], tam = mix(b, "#282C2A", .45), w = Math.max(60, sirina(P, y) * .74), O = `stroke="#282C2A" stroke-width="1.2" stroke-linejoin="round"`;
    const fitilj = (x, v) => `<path d="M${x} ${v}v-5" stroke="#282C2A" stroke-width="1.6"/>`;
    if (st.svecice === "brojevi") {
      const n = [...(st.broj || C.broj)], raz = 36, x0 = CX - (n.length - 1) * raz / 2;
      return n.map((d, i) => { const x = x0 + i * raz; return `<path d="M${x} ${y + 4}v-12" stroke="#FBF7EF" stroke-width="3"/><text x="${x}" y="${y - 5}" text-anchor="middle" font-family="Alegreya Sans" font-weight="700" font-size="62" fill="${b}" stroke="#282C2A" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${d}</text><path d="M${x - 7} ${y - 11}h.1M${x + 6} ${y - 20}h.1M${x} ${y - 32}h.1" stroke="${mix(b, "#ffffff", .75)}" stroke-width="3.500" stroke-linecap="round"/>${fitilj(x, y - 44)}${plamen(x, y - 49, i)}`; }).join("");
    }
    const n = 5, raz = Math.min(28, w / n), duga = ["#D8424F", "#EE8A48", "#EDBB3F", "#6E9B4E", "#4F8FC4", "#8A68AD"];
    return Array.from({ length: n }, (_, i) => {
      const x = +(CX + (i - 2) * raz).toFixed(1), yy = y + (i % 2 ? 5 : 0), v = 44;
      if (st.svecice === "zvezdice") return `<path d="M${x} ${yy}v-34" stroke="#282C2A" stroke-width="4.600"/><path d="M${x} ${yy}v-34" stroke="#FBF7EF" stroke-width="2.400"/><g transform="translate(${x} ${yy - 36}) scale(.8)"><path d="M0-13L3.800-4.500L13-3.500L6 2.500L8 11.500L0 7L-8 11.500L-6 2.500L-13-3.500L-3.800-4.500Z" fill="${b}" ${O}/></g>${fitilj(x, yy - 46)}${plamen(x, yy - 50, i, .85)}`;
      const telo = st.svecice === "dugine" ? duga.map((c, k) => `<rect x="${x - 4}" y="${yy - v + k * v / 6}" width="8" height="${v / 6 + .3}" fill="${c}"/>`).join("") : `<rect x="${x - 4}" y="${yy - v}" width="8" height="${v}" fill="${b}"/>` + [6, 18, 30].map((k) => `<path d="M${x - 4} ${yy - v + k + 5}l8-5v4l-8 5Z" fill="${mix(b, "#ffffff", .72)}"/>`).join("");
      return `${telo}<rect x="${x - 4}" y="${yy - v}" width="8" height="${v}" rx="1" fill="none" ${O}/>${fitilj(x, yy - v)}${plamen(x, yy - v - 5, i, .9)}`;
    }).join("");
  }

  function torta(st, o = {}) {
    const r = o.r || OBLIK[st.oblik], V = tacke(r, 1), X = V.map((p) => p[0]), minX = Math.min(...X), maxX = Math.max(...X), pol = (maxX - minX) / 2;
    const ob = st.obloga, slag = ob && ob.vrsta === "slag", bojaO = ob ? C[slag ? "slag" : "fondan"][ob.boja][1] : "", pr = C.prelivi[st.preliv][1];
    const biskvit = st.sastojci.includes("kakao") ? "#7A4A2E" : "#E2B46F", fil = "#FBF0D8", vrh = pr || bojaO || "#F1D8A4";
    const [ys, yt] = o.raspored || RASPORED[st.oblik], d1 = put(V);
    const grad = (id, h) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${minX}" x2="${maxX}" y1="0" y2="0"><stop offset="0" stop-color="${mix(h, "#282C2A", .16)}"/><stop offset=".3" stop-color="${mix(h, "#ffffff", .1)}"/><stop offset="1" stop-color="${mix(h, "#282C2A", .27)}"/></linearGradient>`;
    const S = o.id || "t";
    let s = `<defs>${grad(S + "a", bojaO || biskvit)}${grad(S + "b", bojaO || fil)}<path id="${S}p" d="${d1}"/></defs>`;
    /* tanjir */
    const pl = put(tacke(r, 1.13));
    s += `<path d="${pl}" transform="translate(0 ${H + 14})" fill="#28241c" opacity=".2"/><path d="${pl}" transform="translate(0 ${H + 8})" fill="#C9AC7C"/><path d="${pl}" transform="translate(0 ${H + 3})" fill="#FBF7EF" stroke="#D9BE93" stroke-width="2"/>`;
    /* strane, sloj po sloj */
    for (let k = H; k >= 0; k -= 2) { const f = (k > 24 && k < 33) || (k > 52 && k < 60); s += `<use href="#${S}p" y="${k}" fill="url(#${S}${f ? "b" : "a"})" stroke="url(#${S}${f ? "b" : "a"})" stroke-width="1.5"/>`; }
    /* donja ivica */
    const has = (d) => st.dekor.includes(d), dno = [];
    for (let x = minX + 5; x <= maxX - 4; x += slag ? 17 : 10) dno.push([x, napred(V, x) + H]);
    if (slag) s += dno.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${(y - 3).toFixed(1)}" r="10" fill="${bojaO}" stroke="${mix(bojaO, "#282C2A", .2)}" stroke-width="1"/>`).join("");
    else if (ob || has("perlice")) s += dno.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${(y - 1).toFixed(1)}" r="5" fill="${has("perlice") ? "#FFFDF8" : mix(bojaO, "#ffffff", .2)}" stroke="${has("perlice") ? "#C9BBA6" : mix(bojaO, "#282C2A", .25)}" stroke-width="1"/>`).join("");
    /* gornja površina */
    s += `<path d="${d1}" fill="${bojaO || "#F1D8A4"}" stroke="${mix(bojaO || "#E2B46F", "#282C2A", .18)}" stroke-width="1.2"/>`;
    if (pr) {
      let i = 0;
      for (let x = minX + 8; x <= maxX - 7; x += 15.5, i++) { const y = napred(V, x) - 4, du = 13 + sr(i + 4) * 30; s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}v${du.toFixed(1)}" stroke="${pr}" stroke-width="13" stroke-linecap="round"/><path d="M${(x - 3).toFixed(1)} ${(y + 7).toFixed(1)}v${(du - 9).toFixed(1)}" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".4"/>`; }
      s += `<path d="${put(tacke(r, 1.005))}" fill="${pr}"/><path d="${put(tacke(r, .95))}" fill="none" stroke="${mix(pr, "#ffffff", .35)}" stroke-width="1.5" opacity=".6"/>`;
    }
    if (slag) { const G = tacke(r, .955), n = Math.round(obim(G) / 19); s += poLuku(G, n).sort((a, b) => a[1] - b[1]).map(([x, y]) => { const t = mix(bojaO, "#282C2A", .2); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="11" fill="${bojaO}" stroke="${t}" stroke-width="1"/><path d="M-6 1Q0 7 6 0Q4-6-1-5Q-4-2 0 0" fill="none" stroke="${t}" stroke-width="1.3" stroke-linecap="round"/></g>`; }).join(""); }
    /* sitno posuto */
    const posuto = (n, sem, fn) => Array.from({ length: n }, (_, i) => { const k = Math.floor(sr(i * 3 + sem) * N), u = .16 + .72 * Math.sqrt(sr(i * 3 + sem + 1)), a = k / N * TAU; return fn(CX + R * r[k] * u * Math.cos(a), CY + R * F * r[k] * u * Math.sin(a), i); }).join("");
    const mrv = (boje) => (x, y, i) => `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(i * 2.4) * 6).toFixed(1)} ${(Math.sin(i * 2.4) * 4).toFixed(1)}" stroke="${boje[i % boje.length]}" stroke-width="3" stroke-linecap="round"/>`;
    if (has("cokmrvice")) s += `<g data-dekor="cokmrvice">${posuto(70, 11, mrv(["#4A2A18", "#6B3E26"]))}</g>`;
    if (has("sarenemrvice")) s += `<g data-dekor="sarenemrvice">${posuto(80, 400, mrv(["#E77A38", "#1F6B6D", "#E58199", "#EDBB3F", "#8A68AD"]))}</g>`;
    if (has("perlice")) s += `<g data-dekor="perlice">${posuto(34, 800, (x, y, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${3 + i % 2}" fill="${i % 3 ? "#FFFDF8" : "#F4DDE2"}" stroke="#C9BBA6" stroke-width=".9"/>`)}</g>`;
    if (has("kecap")) { const P = poLuku(tacke(r, .66), 60); s += `<path data-dekor="kecap" d="${put(P.map(([x, y], i) => { const u = i % 2 ? .87 : 1.1; return [CX + (x - CX) * u, CY + (y - CY) * u]; }))}" fill="none" stroke="#CF3B2E" stroke-width="5" stroke-linejoin="round"/>`; }

    /* gde su svećice i natpis, da ništa izabrano ne ostane iza njih */
    const krupne = st.dekor.filter((d) => !["perlice", "cokmrvice", "sarenemrvice", "kecap"].includes(d)), sas = st.sastojci, m = sas.length;
    const polS = !st.svecice ? 0 : st.svecice === "brojevi" ? (st.broj || C.broj).length * 18 + 13 : 78;
    const nap = natpis(st, V, CY + yt + (st.svecice ? 7 : -8), vrh, m || krupne.length ? (st.oblik === "zvezda" || st.oblik === "srce" ? .82 : .72) : .9, polS ? CY + ys + 5 : -1e9), ok = nap.okvir;
    const vidiSe = (x, y) => !(polS && y < CY + ys + 14 && Math.abs(x - CX) < polS) && !(ok && x > ok[0] && x < ok[2] && y > ok[1] && y < ok[3]);
    /* sastojci: prvo gornji obod, višak ide na prednju stranu. Kada ih je malo, ponavljaju se da torta bude puna. */
    const G = tacke(r, slag ? .8 : .86), mestaGore = Math.floor(slobodna(G, 1, vidiSe).duz / 25), gore = Math.max(Math.min(m, m <= 14 ? 14 : Math.min(24, Math.ceil(m * .56)), mestaGore), m - 22), red = sas.slice(0, gore), puta = m ? Math.max(1, Math.floor(Math.min(13, mestaGore * .74) / m)) : 0, stvari = [];
    const ob1 = Array.from({ length: puta }, () => red).flat(), S1 = ob1.length ? slobodna(G, ob1.length, vidiSe) : { M: [], duz: 0 }, v = clamp(S1.duz / Math.max(ob1.length, 1) * (st.oblik === "zvezda" ? .84 : 1.02), 22, 38);
    S1.M.forEach(([x, y], i) => stvari.push([y, ikona(ob1[i], x, y - 5, v, (sr(i + 60) - .5) * 26)]));
    const strana = sas.slice(gore), sv = clamp(pol * 1.8 / Math.max(strana.length, 1) * 1.6, 26, 34);
    s += strana.map((id, i) => { const x = CX + ((i + .5) / strana.length - .5) * pol * 1.84; return ikona(id, x, napred(V, clamp(x, minX + 2, maxX - 2)) + H * (i % 2 ? .72 : .36), sv, (sr(i + 90) - .5) * 20); }).join("");
    /* krupne dekoracije: unutrašnji krug oko natpisa */
    if (krupne.length) {
      const K = tacke(r, m ? (slag ? .57 : .62) : .8), kn = krupne.length, dalje = (d) => (x, y) => vidiSe(x, y) && S1.M.every((q) => Math.hypot(q[0] - x, (q[1] - y) * 1.1) > d),
        sme = [v * .5 + 12, v * .5 + 8, v * .5 + 4].map(dalje).find((f) => slobodna(K, 1, f).duz > kn * 15) || vidiSe, duz = slobodna(K, 1, sme).duz, uk = Math.max(1, Math.floor(Math.min(12, duz / 25) / kn)) * kn, kv = clamp(duz / uk * (st.oblik === "zvezda" ? .82 : .98), 17, 25);
      slobodna(K, uk, sme, .5).M.forEach(([x, y], i) => stvari.push([y, `<g data-dekor="${krupne[i % krupne.length]}">${ikona(krupne[i % krupne.length], x, y - 3, kv, (sr(i + 30) - .5) * 30)}</g>`]));
    }
    stvari.sort((a, b) => a[0] - b[0]);
    /* ono što je iza svećica crta se pre njih */
    s += stvari.filter((x) => x[0] < CY + ys).map((x) => x[1]).join("") + svecice(st, V, CY + ys) + stvari.filter((x) => x[0] >= CY + ys).map((x) => x[1]).join("") + nap.crtez;
    return s;
  }
  const opis = () => `Torta: ${C.oblici.find((x) => x[0] === T.oblik)[1]}. Sastojci: ${T.sastojci.map((x) => IME[x]).join(", ")}.`;
  const platno = (cls = "") => `<svg class="t-torta ${cls}" id="t-torta" viewBox="6 46 388 338" role="img" aria-label="${esc(opis())}"></svg>`;

  /* bez sastojaka i natpisa: umanjeni prikaz oblika */
  const mali = (oblik) => `<svg viewBox="6 70 388 312" aria-hidden="true">${torta({ ...prazno(), oblik, natpis: "", obloga: T.obloga, preliv: T.preliv }, { id: "m" + oblik })}</svg>`;
  function crtaj(dok) { const s = $("#t-torta"); if (s) { s.innerHTML = torta(dok ? { ...T, ...dok } : T, dok || {}); s.setAttribute("aria-label", opis()); } }
  let morf = 0;
  function pretvori(iz, u) {
    cancelAnimationFrame(morf);
    if (calm || iz === u) return crtaj();
    const A = OBLIK[iz], B = OBLIK[u], t0 = performance.now(), a = RASPORED[iz], b = RASPORED[u];
    const korak = (t) => {
      const p = clamp((t - t0) / 650, 0, 1), q = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      if (!$("#t-torta")) return;
      if (p >= 1) return crtaj();
      crtaj({ r: A.map((x, i) => x + (B[i] - x) * q), raspored: a.map((x, i) => x + (b[i] - x) * q) });
      morf = requestAnimationFrame(korak);
    };
    morf = requestAnimationFrame(korak);
  }

  /* ---------- 4. KORACI ---------- */
  const kutija = document.createElement("section");
  kutija.id = "torta-igra"; kutija.hidden = true; kutija.tabIndex = -1;
  view.after(kutija);
  let otvoreno = false, cisti = null;
  function idi(korak) {
    if (cisti) { cisti(); cisti = null; }
    cancelAnimationFrame(morf);
    T.korak = korak; pamti();
    kutija.className = "korak-" + korak;
    document.body.classList.toggle("t-svecano", korak === "zelja" || korak === "kraj");
    EKRAN[korak]();
    scrollTo(0, 0);
    kutija.focus({ preventScroll: true });
  }
  const PRE = { sastojci: "uvod", mesanje: "sastojci", torta: "sastojci", oblik: "torta", dekor: "oblik", natpis: "dekor", svecice: "natpis", zelja: "svecice" };
  const nazad = () => { if (PRE[T.korak]) idi(PRE[T.korak]); else zatvori(); };
  const traka = (dalje, id = "t-dalje") => `<div class="t-traka"><div class="t-red"><button type="button" class="dugme svetlo" id="t-nazad">Nazad</button><button type="button" class="dugme" id="${id}">${dalje}</button></div></div>`;
  function radionica(naslov, tekst, izbori, dalje, sledeci) {
    kutija.innerHTML = `<div class="t-glava"><h1>${naslov}</h1><p>${tekst}</p></div><div class="t-izlog">${platno()}</div><div class="t-izbori">${izbori}</div>${traka(dalje)}`;
    $("#t-nazad").onclick = nazad;
    $("#t-dalje").onclick = () => idi(sledeci);
    crtaj();
  }
  const grupa = (naslov, sadrzaj, cls = "") => `<fieldset class="t-grupa ${cls}"><legend>${naslov}</legend><div>${sadrzaj}</div></fieldset>`;
  const boje = (L, ime, sel) => L.map(([n, h], i) => `<button type="button" class="t-boja" data-${ime}="${i}" aria-pressed="${sel === i}"><i style="background:${h || "transparent"}" class="${h ? "" : "nema"}"></i>${n}</button>`).join("");
  const oznaci = (sel, uslov) => $$(sel, kutija).forEach((b) => b.setAttribute("aria-pressed", !!uslov(b)));
  const sl = (id) => `<svg viewBox="0 0 32 32" aria-hidden="true">${IK[id]}</svg>`;

  const EKRAN = {
    uvod() {
      const U = C.uvod, ima = T.zavrseno;
      kutija.innerHTML = `<article class="list pismo t-pismo"><span class="traka-lepljiva" aria-hidden="true"></span><h1>${esc(U.naslov)}</h1>${U.tekst.map((x) => `<p>${esc(x)}</p>`).join("")}<div class="t-uvodna">${znakTorte()}</div>
        <button type="button" class="dugme narandzasto" id="t-kreni">${esc(U.dugme)}</button>${ima ? `<button type="button" class="link" id="t-moja">Vrati me mojoj torti</button>` : ""}</article>`;
      $("#t-kreni").onclick = () => idi("sastojci");
      if (ima) $("#t-moja").onclick = () => idi("torta");
    },

    sastojci() {
      kutija.innerHTML = `<div class="t-glava"><h1>${esc(C.sastojciNaslov)}</h1><p>${esc(C.sastojciTekst)}</p></div>
        <div class="t-police t-sve">${IZMESANI.map(([id, ime]) => `<button type="button" class="t-sas" data-id="${id}" aria-pressed="${T.sastojci.includes(id)}">${sl(id)}<span>${esc(ime)}</span></button>`).join("")}</div>
        <div class="t-traka"><div class="t-poruka" id="t-poruka" role="status"></div><p class="t-broj" id="t-broj"></p><div class="t-red jedan"><button type="button" class="dugme narandzasto" id="t-dalje">${esc(C.sastojciDugme)}</button></div><button type="button" class="link" id="t-nazad">Nazad</button></div>`;
      const por = $("#t-poruka"); let tajmer = 0;
      const broj = () => { $("#t-broj").textContent = T.sastojci.length ? `Izabrano: ${T.sastojci.length}` : "Još ništa nije u činiji"; };
      const reci = (id, tekst) => { clearTimeout(tajmer); por.innerHTML = (id ? sl(id) : "") + `<p>${esc(tekst)}</p>`; por.classList.remove("vidi-se"); void por.offsetWidth; por.classList.add("vidi-se"); tajmer = setTimeout(() => por.classList.remove("vidi-se"), 5200); };
      broj();
      $$(".t-sas", kutija).forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.id, ima = T.sastojci.includes(id);
          T.sastojci = ima ? T.sastojci.filter((x) => x !== id) : [...T.sastojci, id];
          b.setAttribute("aria-pressed", !ima);
          pamti(); broj();
          if (ima) { por.classList.remove("vidi-se"); return; }
          pop();
          if (PORUKA[id]) reci(id, PORUKA[id]); else por.classList.remove("vidi-se");
        };
      });
      $("#t-nazad").onclick = nazad;
      $("#t-dalje").onclick = () => {
        if (!T.sastojci.length) return reci("", C.bezSastojaka);
        /* ista smesa je već umešena: ne mora ponovo da čeka */
        idi(T.umeseno === [...T.sastojci].sort().join() ? "torta" : "mesanje");
      };
      cisti = () => clearTimeout(tajmer);
    },

    mesanje: () => mesaj(),

    torta() {
      radionica("Evo je, Saro!", "Sve što si izabrala je na torti. Baš sve.", `<ul class="t-spisak" aria-label="Izabrani sastojci">${T.sastojci.map((x) => `<li>${sl(x)}${esc(IME[x])}</li>`).join("")}</ul>`, "Izaberi oblik", "oblik");
      crtaj({ natpis: "" });
      $("#t-torta").classList.add("t-stize");
    },

    oblik() {
      radionica("Kakvog je oblika?", "Dodirni oblik i gledaj šta se dešava.", `<div class="t-oblici">${C.oblici.map(([id, ime]) => `<button type="button" class="t-oblik" data-oblik="${id}" aria-pressed="${T.oblik === id}">${mali(id)}<span>${ime}</span></button>`).join("")}</div>`, "Dekoriši", "dekor");
      $$(".t-oblik", kutija).forEach((b) => { b.onclick = () => { const pre = T.oblik; T.oblik = b.dataset.oblik; pamti(); pop(); oznaci(".t-oblik", (x) => x === b); pretvori(pre, T.oblik); }; });
    },

    dekor() {
      const vr = T.obloga && T.obloga.vrsta;
      radionica("Vreme je za ukrase", "Kombinuj šta god želiš, Saro. Ima mesta za sve.",
        grupa("Fondan", boje(C.fondan, "fondan", vr === "fondan" ? T.obloga.boja : -1)) + grupa("Šlag", boje(C.slag, "slag", vr === "slag" ? T.obloga.boja : -1)) + grupa("Preliv", boje(C.prelivi, "preliv", T.preliv))
        + grupa("Dekoracije", C.dekoracije.map(([id, ime]) => `<button type="button" class="t-sas" data-dek="${id}" aria-pressed="${T.dekor.includes(id)}">${sl(id)}<span>${esc(ime)}</span></button>`).join(""), "t-police-g"), "Napiši poruku", "natpis");
      const posle = () => { pamti(); pop(); crtaj(); };
      ["fondan", "slag"].forEach((v) => $$(`[data-${v}]`, kutija).forEach((b) => { b.onclick = () => {
        const i = +b.dataset[v], isto = T.obloga && T.obloga.vrsta === v && T.obloga.boja === i;
        T.obloga = isto ? null : { vrsta: v, boja: i };
        ["fondan", "slag"].forEach((w) => oznaci(`[data-${w}]`, (x) => T.obloga && T.obloga.vrsta === w && +x.dataset[w] === T.obloga.boja)); posle(); }; }));
      $$("[data-preliv]", kutija).forEach((b) => { b.onclick = () => { T.preliv = +b.dataset.preliv; oznaci("[data-preliv]", (x) => x === b); posle(); }; });
      $$("[data-dek]", kutija).forEach((b) => { b.onclick = () => { const d = b.dataset.dek; T.dekor = T.dekor.includes(d) ? T.dekor.filter((x) => x !== d) : [...T.dekor, d]; oznaci("[data-dek]", (x) => T.dekor.includes(x.dataset.dek)); posle(); }; });
    },

    natpis() {
      radionica("Šta piše na torti?", "Ostavi ovo ili napiši nešto svoje.", `<label class="t-polje"><span>Natpis</span><input id="t-tekst" type="text" maxlength="${C.natpisDuzina}" value="${esc(T.natpis)}" autocomplete="off" enterkeyhint="done"></label>`
        + grupa("Slova", C.fontovi.map(([id, ime]) => `<button type="button" class="t-font f-${id}" data-font="${id}" aria-pressed="${T.font === id}">${ime}</button>`).join("")), "Stavi svećice", "svecice");
      const u = $("#t-tekst");
      u.oninput = () => { T.natpis = u.value; pamti(); crtaj(); };
      u.onkeydown = (e) => { if (e.key === "Enter") u.blur(); };
      $$("[data-font]", kutija).forEach((b) => { b.onclick = () => { T.font = b.dataset.font; pamti(); pop(); oznaci("[data-font]", (x) => x === b); crtaj(); }; });
    },

    svecice() {
      if (!T.svecice) { T.svecice = C.svecice[0][0]; pamti(); }
      const vrsta = (id) => `<svg viewBox="120 0 160 130" aria-hidden="true">${svecice({ svecice: id, boja: T.boja, broj: T.broj }, tacke(OBLIK.krug, 1), 118)}</svg>`;
      radionica("Koje svećice?", "Upaljene su. Još ne duvaj, Saro!", `<div class="t-oblici cetiri" id="t-vrste"></div><div id="t-boje">${grupa("Boja", boje(C.bojeSvecica, "boja", T.boja))}</div><p class="t-duga" id="t-duga">Dugine već imaju sve boje.</p>
        <label class="t-polje kratko" id="t-brojp"><span>Broj na svećicama</span><input id="t-brojs" type="text" inputmode="numeric" maxlength="3" value="${esc(T.broj)}" autocomplete="off"></label>`, "Torta je gotova", "zelja");
      const osvezi = () => {
        $("#t-vrste").innerHTML = C.svecice.map(([id, ime]) => `<button type="button" class="t-oblik" data-sv="${id}" aria-pressed="${T.svecice === id}">${vrsta(id)}<span>${ime}</span></button>`).join("");
        $$("[data-sv]", kutija).forEach((b) => { b.onclick = () => { T.svecice = b.dataset.sv; pop(); osvezi(); $(`[data-sv="${T.svecice}"]`).focus({ preventScroll: true }); }; });
        $("#t-boje").hidden = T.svecice === "dugine"; $("#t-duga").hidden = T.svecice !== "dugine"; $("#t-brojp").hidden = T.svecice !== "brojevi";
        oznaci("[data-boja]", (x) => +x.dataset.boja === T.boja);
        pamti(); crtaj();
      };
      $$("[data-boja]", kutija).forEach((b) => { b.onclick = () => { T.boja = +b.dataset.boja; pop(); osvezi(); }; });
      const n = $("#t-brojs");
      n.oninput = () => { n.value = n.value.replace(/\D/g, ""); T.broj = n.value; osvezi(); };
      osvezi();
    },

    zelja: () => zelja(),
    kraj: () => kraj(false)
  };

  /* ---------- 5. MEŠANJE: scena od tačno 30 sekundi ---------- */
  function mesaj() {
    const MS = C.mesanjeSekundi * 1000, sas = T.sastojci, n = sas.length, tamno = sas.includes("kakao") || sas.includes("nutela") || sas.includes("kola") || sas.includes("espresso"), cilj = tamno ? "#8A5A3A" : sas.includes("kecap") || sas.includes("jagode") ? "#E5A07E" : "#EFD08E";
    kutija.innerHTML = `<div class="t-scena"><svg viewBox="0 0 400 360" id="t-scena" role="img" aria-label="Mikser meša sve izabrane sastojke u činiji">
      <defs><clipPath id="t-testo"><path d="M0-200H400V262Q200 330 0 262Z"/></clipPath><linearGradient id="t-cin" x1="0" x2="1"><stop offset="0" stop-color="#0E3638"/><stop offset=".35" stop-color="#2C7A7C"/><stop offset="1" stop-color="#0E3638"/></linearGradient></defs>
      <rect x="-20" y="306" width="440" height="60" fill="#D9BE93"/><path d="M-20 306H420" stroke="#A9813F" stroke-width="3"/><path d="M20 324H150M210 336H390M60 346H120" stroke="#C3A26C" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="200" cy="322" rx="112" ry="11" fill="#28241c" opacity=".22"/>
      <g id="t-cinija"><ellipse cx="200" cy="222" rx="124" ry="31" fill="#0E3638"/><g id="t-smesa"><ellipse id="t-povrs" cx="200" cy="246" rx="106" ry="22"/><g id="t-vrtlog" fill="none" stroke-linecap="round" stroke-width="4"><ellipse cx="200" cy="246" rx="82" ry="15" stroke-dasharray="120 60"/><ellipse cx="200" cy="246" rx="54" ry="9.500" stroke-dasharray="70 45"/><ellipse cx="200" cy="246" rx="26" ry="4.500" stroke-dasharray="34 22"/></g></g><g id="t-plivaju"></g><g id="t-padaju"></g>
      <g id="t-mikser"><g id="t-zice"><g fill="none" stroke="#AEB8B5" stroke-width="3"><path d="M176 118V190"/><path class="z" d="M176 180C158 196 158 224 176 236C194 224 194 196 176 180ZM176 180V236"/><path d="M224 118V190"/><path class="z" d="M224 180C206 196 206 224 224 236C242 224 242 196 224 180ZM224 180V236"/></g></g>
        <path d="M150 62Q150 44 168 44H262Q300 44 300 78Q300 118 262 118H166Q132 118 132 90Q132 66 150 62Z" fill="#E77A38" stroke="#282C2A" stroke-width="3"/><path d="M168 44Q172 14 206 14H262Q284 14 284 32V48" fill="none" stroke="#282C2A" stroke-width="17" stroke-linecap="round"/><path d="M168 44Q172 14 206 14H262Q284 14 284 32V48" fill="none" stroke="#E77A38" stroke-width="11" stroke-linecap="round"/><circle cx="256" cy="82" r="13" fill="#FBF7EF" stroke="#282C2A" stroke-width="3"/><path id="t-kazaljka" d="M256 82V73" stroke="#282C2A" stroke-width="3" stroke-linecap="round"/><path d="M152 84H214M152 95H200" stroke="#A9460F" stroke-width="4" stroke-linecap="round"/></g>
      <path d="M76 222Q82 306 146 314H254Q318 306 324 222Q200 284 76 222Z" fill="url(#t-cin)"/><path d="M76 222Q200 284 324 222" fill="none" stroke="#7DBDBB" stroke-width="5" stroke-linecap="round"/><path d="M130 276Q200 296 270 276" fill="none" stroke="#E77A38" stroke-width="5" stroke-dasharray="12 9" stroke-linecap="round"/></g>
      <g id="t-kapi"></g></svg></div>
      <div class="t-tok" aria-hidden="true"><i id="t-tok"></i></div><p class="t-mesaporuka" id="t-mp" role="status"></p><div id="t-gotovo"></div>`;
    const t0 = performance.now(), padaju = $("#t-padaju"), plivaju = $("#t-plivaju"), mp = $("#t-mp"), raspon = Math.min(12500, 1200 * n), ulaz = sas.map((_, i) => 700 + (n > 1 ? i * raspon / (n - 1) : 0));
    padaju.innerHTML = sas.map((id) => `<g opacity="0"><g transform="scale(1.5) translate(-16 -16)">${IK[id]}</g></g>`).join("");
    const kruze = sas.slice(-7);
    plivaju.innerHTML = kruze.map((id) => `<g opacity="0"><g transform="scale(1.050) translate(-16 -16)">${IK[id]}</g></g>`).join("");
    const kapi = $("#t-kapi"); kapi.innerHTML = Array.from({ length: 9 }, () => `<circle r="4" opacity="0"/>`).join("");
    let raf = 0, faza = -1, kraj = false, ugao = 0, pre = 0, cuo = -1;
    const zavrsi = () => {
      if (kraj) return;
      kraj = true; clearTimeout(sat); cancelAnimationFrame(raf); mikserNe();
      T.umeseno = [...sas].sort().join(); pamti();
      $("#t-tok").style.transform = "scaleX(1)";
      $("#t-scena").classList.add("gotovo");
      [...plivaju.children, ...kapi.children].forEach((x) => x.setAttribute("opacity", 0));
      $("#t-mikser").setAttribute("transform", "translate(0 -34)");
      mp.textContent = C.gotovo; mp.classList.add("veliko"); fanfara();
      $("#t-gotovo").innerHTML = `<button type="button" class="dugme narandzasto" id="t-vidi">Pokaži mi tortu</button>`;
      $("#t-vidi").onclick = () => idi("torta");
    };
    const sat = setTimeout(zavrsi, MS);                        // tačan kraj, i kada je ekran u pozadini
    const okvir = (now) => {
      const t = now - t0;
      if (kraj) return;
      if (t >= MS) return zavrsi();
      const dt = Math.min(50, now - (pre || now)); pre = now;
      const f = Math.min(C.mesanje.length - 1, Math.floor(t / (MS / C.mesanje.length)));
      if (f !== faza) { faza = f; mp.textContent = C.mesanje[f]; mp.style.animation = "none"; void mp.offsetWidth; mp.style.animation = ""; }
      $("#t-tok").style.transform = `scaleX(${t / MS})`;
      /* mikser silazi, ubrzava, na kraju se smiri */
      const dole = clamp((t - 2600) / 1200, 0, 1), brz = dole * (t < 9000 ? .45 : t < 26000 ? 1 : 1 - (t - 26000) / 4600), tres = calm ? 0 : brz * (t > 15000 && t < 25000 ? 3 : 1.5);
      if (dole === 1 && !mikser && t < 28500) mikserDa();
      if (mikser && !zvukDa()) mikserNe();
      if (mikser) mikser.o.frequency.value = 60 + brz * 60;
      ugao += dt * brz;
      $("#t-mikser").setAttribute("transform", `translate(${(Math.sin(t / 700) * 22 * dole + Math.sin(t / 21) * tres).toFixed(1)} ${(-78 + dole * 86 + Math.cos(t / 17) * tres * .6).toFixed(1)})`);
      $$(".z", $("#t-zice")).forEach((z, i) => { const x = i ? 224 : 176; z.setAttribute("transform", calm ? "" : `translate(${x} 0) scale(${(.35 + .65 * Math.abs(Math.cos(ugao / 38 + i))).toFixed(2)} 1) translate(${-x} 0)`); });
      $("#t-kazaljka").setAttribute("transform", `rotate(${(-60 + brz * 150).toFixed(0)} 256 82)`);
      $("#t-cinija").setAttribute("transform", `translate(${(Math.sin(t / 31) * tres * .7).toFixed(1)} 0) rotate(${(Math.sin(t / 47) * tres * .25).toFixed(2)} 200 310)`);
      /* smesa raste i menja boju */
      const u = clamp(t / 26000, 0, 1), boja = mix("#F7EFE0", cilj, clamp((t - 3000) / 20000, 0, 1)), dig = -10 - u * 8;
      $("#t-povrs").setAttribute("fill", boja); $("#t-vrtlog").setAttribute("stroke", mix(boja, "#5B3220", .22));
      $("#t-smesa").setAttribute("transform", `translate(0 ${dig.toFixed(1)}) translate(200 246) scale(${(.72 + .28 * u).toFixed(2)}) translate(-200 -246)`);
      [...$("#t-vrtlog").children].forEach((x, i) => x.setAttribute("stroke-dashoffset", (-(ugao / (5 - i))).toFixed(0)));
      /* svaki izabrani sastojak pada u činiju */
      [...padaju.children].forEach((g, i) => {
        const p = (t - ulaz[i]) / 1050;
        if (p < 0 || p > 1) { g.setAttribute("opacity", 0); return; }
        const x0 = i % 2 ? 372 : 28, x1 = 200 + (i % 2 ? 1 : -1) * (34 + sr(i) * 40), x = x0 + (x1 - x0) * p, y = 150 - Math.sin(Math.PI * Math.min(1, p * 1.05)) * 95 + p * p * 92;
        g.setAttribute("opacity", p > .93 ? (1 - p) / .07 : 1);
        g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((i % 2 ? -1 : 1) * p * 300).toFixed(0)}) scale(${(1.05 - p * .25).toFixed(2)})`);
        if (p > .85 && cuo < i) { cuo = i; ton(300 + sr(i) * 160, 0, .1, .06, "sine", 160); }
      });
      /* poslednjih nekoliko vire iz smese dok ih mikser ne savlada */
      [...plivaju.children].forEach((g, i) => {
        const od = ulaz[n - kruze.length + i] + 900, vid = clamp((t - od) / 500, 0, 1) * clamp((23500 + i * 500 - t) / 1500, 0, 1), a = ugao / 420 + i / kruze.length * TAU + t / 2600;
        g.setAttribute("opacity", vid.toFixed(2));
        g.setAttribute("transform", `translate(${(200 + Math.cos(a) * 78).toFixed(1)} ${(228 + Math.sin(a) * 12 + Math.sin(t / 180 + i) * 2).toFixed(1)}) rotate(${(Math.sin(t / 300 + i * 2) * 25).toFixed(0)})`);
      });
      /* prskanje */
      [...kapi.children].forEach((k, i) => {
        const cik = 1500 + i * 130, p = (t + i * 460) % cik / cik;
        if (calm || t < 9000 || t > 27500) return k.setAttribute("opacity", 0);
        const sm = i % 2 ? 1 : -1; k.setAttribute("fill", boja); k.setAttribute("opacity", p < .75 ? 1 : 0);
        k.setAttribute("cx", (200 + sm * (50 + p * (70 + i * 14))).toFixed(1)); k.setAttribute("cy", (222 - Math.sin(p * Math.PI * .95) * (50 + i * 10) + p * p * 80).toFixed(1));
      });
      raf = requestAnimationFrame(okvir);
    };
    raf = requestAnimationFrame(okvir);
    cisti = () => { kraj = true; clearTimeout(sat); cancelAnimationFrame(raf); mikserNe(); };
  }

  /* ---------- 6. ŽELJA I KRAJ ---------- */
  let budan = null;
  async function neGasiEkran() { try { if (!budan && navigator.wakeLock) { budan = await navigator.wakeLock.request("screen"); budan.addEventListener("release", () => { budan = null; }); } } catch (_) { budan = null; } }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && otvoreno && ["zelja", "kraj"].includes(T.korak)) neGasiEkran(); });

  function zelja() {
    const Z = C.zelja; T.zavrseno = true; pamti(); neGasiEkran();
    kutija.innerHTML = `<div class="t-zelja"><div class="t-ztekst" id="t-ztekst">${Z.tekst.map((x) => `<p>${esc(x)}</p>`).join("")}</div>${platno("t-sija")}<div class="t-zdugme" id="t-zdugme"><button type="button" class="dugme narandzasto" id="t-oci">${esc(Z.zatvaram)}</button><button type="button" class="link" id="t-nazad">Još malo da doteram tortu</button></div></div>`;
    crtaj();
    let tajmeri = [], duva = false;
    const posle = (ms, f) => tajmeri.push(setTimeout(f, ms));
    cisti = () => { tajmeri.forEach(clearTimeout); $("#t-mrak")?.remove(); document.body.classList.remove("t-oci"); };
    $("#t-nazad").onclick = nazad;
    /* zatvorene oči: mrak, samo plamen i poruka; zvonce javlja kada je vreme da ih otvori */
    $("#t-oci").onclick = () => {
      if (zvukDa()) ton(330, 0, 1.2, .04);                     // dodir "budi" zvuk na telefonu
      document.body.classList.add("t-oci");
      const slika = $("#t-torta"), vatre = [...slika.children].filter((g) => $(".t-vatra", g));
      slika.insertAdjacentHTML("beforeend", `<rect class="t-senka" x="-60" y="-20" width="520" height="460"/>`);
      vatre.forEach((g) => slika.append(g));
      $("#t-ztekst").innerHTML = `<p class="t-zatvori">${esc(Z.zatvori)}</p><p class="t-zamisli">${esc(Z.zamisli)}</p><p>${esc(zvukDa() ? Z.zvonce : Z.bezZvuka)}</p>`;
      $("#t-zdugme").innerHTML = "";
      scrollTo(0, 0);
      posle(Z.sekundi * 1000, () => {
        zvonce();
        document.body.classList.remove("t-oci");
        $(".t-senka")?.classList.add("nestaje");
        $("#t-ztekst").innerHTML = `<p class="t-udah">${esc(Z.otvori)}</p>`;
        $("#t-zdugme").innerHTML = `<button type="button" class="dugme narandzasto t-stize" id="t-zam">${esc(Z.dugme)}</button>`;
        $("#t-zam").onclick = udahni;
      });
    };
    const udahni = () => {
      $("#t-ztekst").innerHTML = `<p class="t-udah">${esc(Z.udah)}</p>`;
      $("#t-zdugme").innerHTML = "";
      /* dugme stigne posle nekoliko mirnih sekundi i onda čeka koliko god treba */
      posle(5000, () => {
        $("#t-zdugme").innerHTML = `<button type="button" class="dugme narandzasto t-stize" id="t-duvni">${esc(Z.duvni)}</button>`;
        $("#t-duvni").onclick = (e) => {
          if (duva) return;
          duva = true; e.currentTarget.disabled = true;
          duvanje();
          $("#t-torta").classList.add("t-ugaseno");
          $("#t-zdugme").classList.add("nestaje"); $("#t-ztekst").classList.add("nestaje");
          const m = document.createElement("div"); m.id = "t-mrak"; document.body.append(m);
          posle(1500, () => m.classList.add("pola"));
          posle(5200, () => m.classList.add("pun"));
          posle(7000, () => idi2kraj());
        };
      });
    };
  }
  function idi2kraj() { if (cisti) { cisti(); cisti = null; } T.korak = "kraj"; pamti(); kutija.className = "korak-kraj"; kraj(true); }

  function kraj(prviPut) {
    const K = C.kraj; neGasiEkran(); document.body.classList.add("t-svecano");
    const zavrsna = (nova) => {
      kutija.innerHTML = `<div class="t-final ${nova ? "nova" : ""}" id="t-final"><h1>${esc(K.iznenadjenje)}</h1><p class="t-prava">${esc(K.prava)}</p><p class="t-pogledaj">${esc(K.pogledaj)}</p><p class="t-srecan">${esc(K.srecan)}</p><button type="button" class="link" id="t-izlaz">Nazad na mapu</button></div>`;
      $("#t-izlaz").onclick = zatvori;
      if (nova) fanfara();
      scrollTo(0, 0);
    };
    if (!prviPut) return zavrsna(false);
    kutija.innerHTML = `<div class="t-final"><p class="t-wait" id="t-wait">${esc(K.prvo)}</p></div>`;
    scrollTo(0, 0);
    ton(110, 0, 1.2, .12, "triangle", 70);
    const t1 = setTimeout(() => { $("#t-wait").insertAdjacentHTML("afterend", `<p class="t-really">${esc(K.drugo)}</p>`); }, 2600), t2 = setTimeout(() => { cisti = null; zavrsna(true); }, 8200);
    cisti = () => { clearTimeout(t1); clearTimeout(t2); };
    /* posle ovoga nema više tajmera: završna poruka ostaje na ekranu */
  }

  /* ---------- 7. OTVARANJE, ZATVARANJE I DUGME NA MAPI ---------- */
  function znakTorte() {
    return `<svg viewBox="0 0 200 170" aria-hidden="true"><ellipse cx="100" cy="150" rx="88" ry="13" fill="#D9BE93"/><ellipse cx="100" cy="146" rx="88" ry="13" fill="#FBF7EF" stroke="#D9BE93" stroke-width="2"/>
      <path d="M34 92V138Q100 160 166 138V92Z" fill="#E77A38" stroke="#282C2A" stroke-width="3" stroke-linejoin="round"/><path d="M34 118Q100 140 166 118" fill="none" stroke="#FBF7EF" stroke-width="7"/><ellipse cx="100" cy="92" rx="66" ry="17" fill="#FBF7EF" stroke="#282C2A" stroke-width="3"/>
      <path d="M34 92Q34 112 44 112T54 104T66 116T80 108T94 120T110 108T124 118T138 106T150 114T166 92Q150 109 100 109T34 92Z" fill="#FBF7EF" stroke="#282C2A" stroke-width="3" stroke-linejoin="round"/>
      ${[70, 100, 130].map((x, i) => `<rect x="${x - 5}" y="${i === 1 ? 52 : 50}" width="10" height="40" fill="${["#1F6B6D", "#D9BE93", "#1F6B6D"][i]}" stroke="#282C2A" stroke-width="2.500"/><path d="M${x} ${i === 1 ? 52 : 50}v-6" stroke="#282C2A" stroke-width="2.500"/>${plamen(x, i === 1 ? 46 : 44, i, 1.250)}`).join("")}</svg>`;
  }
  function otvori() {
    if (otvoreno || !otkljucano()) return;
    otvoreno = true; T = ucitaj();
    if (T.korak === "kraj") T.korak = "uvod";                  // novi ulazak kreće od priče, izbori su sačuvani
    prikazi();
  }
  function prikazi() {
    try { sessionStorage.setItem(KLJUC, "1"); history.pushState({ torta: 1 }, ""); } catch (_) { /* radi i bez toga */ }
    view.hidden = true; kutija.hidden = false; $("#na-mapu").hidden = false;
    document.body.classList.add("t-otvoreno");
    idi(T.korak);
  }
  function zatvori() {
    if (!otvoreno) return;
    if (cisti) { cisti(); cisti = null; }
    cancelAnimationFrame(morf);
    otvoreno = false;
    try { sessionStorage.removeItem(KLJUC); } catch (_) { /* ništa */ }
    try { if (budan) budan.release(); } catch (_) { /* ništa */ }
    kutija.hidden = true; kutija.innerHTML = ""; view.hidden = false;
    document.body.classList.remove("t-otvoreno", "t-svecano");
    $("#na-mapu").hidden = document.body.dataset.strana === "mapa" || document.body.dataset.strana === "uvod";
    scrollTo(0, 0);
  }
  /* dugme "Mapa" i promena strane u igri zatvaraju tortu; dugme Nazad na telefonu vraća korak */
  $("#na-mapu").addEventListener("click", zatvori);
  addEventListener("hashchange", zatvori);
  addEventListener("popstate", () => {
    if (!otvoreno) return;
    if (T.korak === "kraj" || !PRE[T.korak]) return zatvori();
    try { history.pushState({ torta: 1 }, ""); } catch (_) { /* ništa */ }
    nazad();
  });

  function dugme() {
    const mapa = $(".mapa", view);
    if ($("#diploma", view)) vidjenKraj = true;
    const da = otkljucano();
    if (!da && !bezSkladista) { try { localStorage.removeItem(KLJUC); } catch (_) { /* ništa */ } }   // posle "Resetuj igru" i torta kreće iz početka
    if (!mapa || !da || $("#torta-dugme", view)) return;
    const D = C.dugmeNaMapi;
    $(".mapa-glava", mapa).insertAdjacentHTML("afterend", `<button type="button" class="torta-dugme" id="torta-dugme"><span class="td-slika">${znakTorte()}</span><small>${esc(D.malo)}</small><strong>${esc(D.veliko)}</strong><em>${esc(D.poziv)}</em></button>`);
    $("#torta-dugme").onclick = otvori;
  }
  new MutationObserver(dugme).observe(view, { childList: true });
  dugme();
  /* ako se stranica osveži usred torte (ili na završnoj poruci), ostaje gde je bila */
  let bila = false;
  try { bila = sessionStorage.getItem(KLJUC) === "1"; } catch (_) { /* ništa */ }
  if (bila && otkljucano() && document.body.dataset.strana === "mapa") { otvoreno = true; prikazi(); }
  /* natpis se meri prema pravom slovu, zato se torta docrta kada font stigne */
  if (document.fonts && document.fonts.load) Object.values(PISMO).forEach((p) => document.fonts.load(`${p[2]} ${p[1]} 20px "${p[0]}"`, "Srećan rođendan").then(() => { if (otvoreno) crtaj(T.korak === "torta" ? { natpis: "" } : null); }).catch(() => {}));
})();
