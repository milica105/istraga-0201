/* LUCKY SIX: bubanj. Crta terminal na canvasu i vodi izvlačenje.
   Kuglice u bubnju se zaista sudaraju; izvučena kuglica izlazi kroz otvor. */
(() => {
  "use strict";
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  /* boje se ponavljaju na svakih osam brojeva: [boja, boja broja] */
  const BOJE = [["#E02424", "#fff"], ["#16A62B", "#fff"], ["#0E7BEA", "#fff"], ["#8A22E0", "#fff"], ["#87501C", "#fff"], ["#F0C92A", "#231c05"], ["#E8740F", "#231405"], ["#A3A7A8", "#17191a"]];
  const boja = (n) => BOJE[(n - 1) % 8];
  const mix = (h, g, u) => "#" + [16, 8, 0].map((s) => Math.round((parseInt(h.slice(1), 16) >> s & 255) * (1 - u) + (parseInt(g.slice(1), 16) >> s & 255) * u).toString(16).padStart(2, "0")).join("");

  const sfere = {};
  function sfera(n) {
    const b = boja(n)[0];
    if (sfere[b]) return sfere[b];
    const c = document.createElement("canvas"), S = 384, r = S / 2 - 2, x = c.getContext("2d"); c.width = c.height = S;
    let g = x.createRadialGradient(S * .36, S * .3, S * .02, S * .5, S * .5, r);
    g.addColorStop(0, mix(b, "#ffffff", .5)); g.addColorStop(.32, mix(b, "#ffffff", .08)); g.addColorStop(.7, mix(b, "#000000", .14)); g.addColorStop(1, mix(b, "#000000", .56));
    x.fillStyle = g; x.beginPath(); x.arc(S / 2, S / 2, r, 0, TAU); x.fill();
    /* odsjaj odozdo i svetla mrlja gore */
    g = x.createRadialGradient(S * .62, S * .86, 0, S * .62, S * .86, S * .3); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.globalCompositeOperation = "source-atop"; x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.save(); x.translate(S * .35, S * .2); x.rotate(-.5); g = x.createRadialGradient(0, 0, 0, 0, 0, S * .16); g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.scale(1.25, .62); x.fillStyle = g; x.fillRect(-S, -S, S * 2, S * 2); x.restore();
    return (sfere[b] = c);
  }
  function kugla(x, px, py, r, n, o = {}) {
    x.save(); x.translate(px, py);
    if (o.alpha != null) x.globalAlpha *= o.alpha;
    x.drawImage(sfera(n), -r, -r, r * 2, r * 2);
    const v = o.broj == null ? 1 : o.broj;
    if (v > 0) {
      const t = boja(n)[1];
      x.globalAlpha *= v; x.rotate(o.rot || 0); x.strokeStyle = t; x.lineWidth = Math.max(.8, r * .045); x.beginPath(); x.arc(0, 0, r * .7, 0, TAU); x.globalAlpha *= .75; x.stroke(); x.globalAlpha /= .75;
      x.fillStyle = t; x.font = `700 ${(r * (n > 9 ? .92 : 1.05)).toFixed(1)}px "Alegreya Sans",sans-serif`; x.textAlign = "center"; x.textBaseline = "alphabetic";
      const m = x.measureText("8"); x.fillText(n, 0, (m.actualBoundingBoxAscent || r * .6) / 2);
    }
    x.restore();
  }

  class Bubanj {
    /* dogadjaji: sudar(jačina), izlazi(n), sletela(n, redni), uNiz(n, redni), kraj() */
    constructor(canvas, dogadjaji) {
      this.c = canvas; this.x = canvas.getContext("2d"); this.d = dogadjaji;
      this.kugle = Array.from({ length: 48 }, (_, i) => { const a = Math.random() * TAU, q = Math.sqrt(Math.random()) * .7; return { n: i + 1, sloj: i % 2, x: Math.cos(a) * q, y: Math.sin(a) * q, vx: 0, vy: 0, a: Math.random() * TAU, va: 0 }; });
      this.kugle.sort((a, b) => a.sloj - b.sloj);
      this.niz = []; this.red = null; this.leti = []; this.ugao = 0; this.snaga = 0; this.cilj = 0; this.t = 0; this.sr = null; this.radi = true;
      this.velicina();
      this.ro = window.ResizeObserver ? new ResizeObserver(() => this.velicina()) : null;
      if (this.ro) this.ro.observe(canvas);
      for (let i = 0; i < 160; i++) this.fizika(1 / 60);         // kuglice već leže na dnu
      let pre = 0;
      const okvir = (now) => { if (!this.radi) return; const dt = Math.min(.1, (now - (pre || now)) / 1000); pre = now; this.korak(dt); this.crtaj(); this.raf = requestAnimationFrame(okvir); };
      this.raf = requestAnimationFrame(okvir);
    }
    unisti() { this.radi = false; cancelAnimationFrame(this.raf); if (this.ro) this.ro.disconnect(); }

    velicina() {
      const W = this.c.clientWidth, H = this.c.clientHeight; if (!W || !H) return;
      const g = Math.min(2, window.devicePixelRatio || 1);
      if (this.W === W && this.H === H) return;
      this.W = W; this.H = H; this.c.width = Math.round(W * g); this.c.height = Math.round(H * g); this.g = g;
      const M = this.mesta = [];
      let R, cx, cy;
      if (W >= 620) {                                            // računar: kolone levo i desno od bubnja
        const c = Math.min(H / 5.3, W / 13, 60); R = Math.min(H / 2 - 12, (W - 6 * c - 44) / 2.75); cx = W / 2 + R * .1; cy = H / 2;
        const y0 = H / 2 - 2 * c;
        for (let s = 0; s < 2; s++) for (let i = 0; i < 15; i++) M.push([s ? W - 12 - c * (2.5 - i % 3) : 12 + c * (i % 3 + .5), y0 + Math.floor(i / 3) * c, c * .43]);
      } else {                                                   // telefon: tri reda ispod bubnja
        const c = Math.min((W - 12) / 10, 40), gy = H - c * 3 - 4; R = Math.min(gy / 2 - 7, W / 2.9); cx = W / 2 + R * .1; cy = gy / 2;
        for (let i = 0; i < 30; i++) M.push([W / 2 + (i % 10 - 4.5) * c, gy + (Math.floor(i / 10) + .5) * c, c * .45]);
      }
      const prvih = Array.from({ length: 5 }, (_, i) => { const a = Math.PI * (1.225 - i * .1125); return [cx + Math.cos(a) * R * 1.19, cy + Math.sin(a) * R * 1.19, R * .145]; });
      M.unshift(...prvih);
      this.R = R; this.cx = cx; this.cy = cy; this.podloga();
    }

    /* nepokretni delovi se nacrtaju jednom */
    podloga() {
      const { W, H, R, cx, cy, g } = this, novi = () => { const c = document.createElement("canvas"); c.width = W * g; c.height = H * g; const x = c.getContext("2d"); x.scale(g, g); return [c, x]; };
      let [c, x] = novi(); this.zad = c;
      /* svetlo iza bubnja i sitne rođendanske zvezdice */
      let s = x.createRadialGradient(cx, cy, R * .4, cx, cy, Math.min(R * 2.1, W / 2 - 2)); s.addColorStop(0, "rgba(74,160,158,.55)"); s.addColorStop(1, "rgba(74,160,158,0)"); x.fillStyle = s; x.fillRect(0, 0, W, H);
      const zv = (px, py, r, b) => { x.fillStyle = b; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; x.lineTo(px + Math.cos(a) * q, py + Math.sin(a) * q); } x.fill(); };
      [[-1.42, -.86, 5], [1.3, -.84, 6], [1.5, -.2, 3.5], [-1.6, .5, 3.5], [1.12, -1, 3], [-1.52, -.4, 3], [1.46, .84, 4]].forEach(([a, b, r], i) => zv(cx + a * R, cy + b * R, r, i % 3 ? "rgba(233,196,116,.75)" : "rgba(244,235,221,.6)"));
      /* cev za prvih pet kuglica */
      x.lineCap = "round"; x.beginPath(); x.arc(cx, cy, R * 1.19, Math.PI * .775, Math.PI * 1.225); x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = R * .37; x.stroke();
      s = x.createLinearGradient(cx - R * 1.4, 0, cx - R, 0); s.addColorStop(0, "#fffaf0"); s.addColorStop(1, "#cbbb9d"); x.strokeStyle = s; x.lineWidth = R * .345; x.stroke();
      /* prazna mesta */
      this.mesta.forEach(([a, b, r], i) => { x.beginPath(); x.arc(a, b, r, 0, TAU); s = x.createLinearGradient(0, b - r, 0, b + r); s.addColorStop(0, i < 5 ? "#0b1516" : "rgba(3,22,24,.75)"); s.addColorStop(1, i < 5 ? "#33413f" : "rgba(3,22,24,.35)"); x.fillStyle = s; x.fill(); x.strokeStyle = i < 5 ? "rgba(0,0,0,.4)" : "rgba(217,190,147,.32)"; x.lineWidth = 1; x.stroke(); });
      /* kućište i unutrašnjost */
      x.save(); x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = R * .16; x.shadowOffsetY = R * .07;
      s = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R); s.addColorStop(0, "#5f7472"); s.addColorStop(.3, "#1c2f30"); s.addColorStop(.55, "#8b9d9a"); s.addColorStop(.75, "#223536"); s.addColorStop(1, "#0b1a1b");
      x.fillStyle = s; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill(); x.restore();
      /* izlazni otvor dole desno */
      x.save(); x.translate(cx, cy); x.rotate(Math.PI * .2); s = x.createLinearGradient(0, -R * .17, 0, R * .17); s.addColorStop(0, "#f3dba4"); s.addColorStop(.5, "#b88a3d"); s.addColorStop(1, "#6d4a17"); x.fillStyle = s; x.beginPath(); x.roundRect ? x.roundRect(R * .84, -R * .18, R * .26, R * .36, R * .05) : x.rect(R * .84, -R * .18, R * .26, R * .36); x.fill(); x.fillStyle = "#081112"; x.beginPath(); x.ellipse(R * 1.09, 0, R * .035, R * .13, 0, 0, TAU); x.fill(); x.restore();
      s = x.createRadialGradient(cx - R * .2, cy - R * .3, R * .1, cx, cy, R * .9); s.addColorStop(0, "#1b3b3d"); s.addColorStop(.6, "#0a1c1e"); s.addColorStop(1, "#030a0b"); x.fillStyle = s; x.beginPath(); x.arc(cx, cy, R * .9, 0, TAU); x.fill();
      x.strokeStyle = "#D9B368"; x.lineWidth = Math.max(1.5, R * .018); x.stroke();

      [c, x] = novi(); this.pred = c;
      /* staklo */
      x.save(); x.beginPath(); x.arc(cx, cy, R * .89, 0, TAU); x.clip();
      s = x.createRadialGradient(cx, cy, R * .55, cx, cy, R * .9); s.addColorStop(0, "rgba(160,220,215,0)"); s.addColorStop(.85, "rgba(160,220,215,.13)"); s.addColorStop(1, "rgba(200,240,235,.34)"); x.fillStyle = s; x.fillRect(cx - R, cy - R, R * 2, R * 2);
      x.fillStyle = "rgba(255,255,255,.15)"; x.beginPath(); x.ellipse(cx - R * .1, cy - R * .56, R * .56, R * .23, -.18, 0, TAU); x.fill();
      x.strokeStyle = "rgba(255,255,255,.5)"; x.lineCap = "round"; x.lineWidth = R * .035; x.beginPath(); x.arc(cx, cy, R * .81, Math.PI * 1.1, Math.PI * 1.36); x.stroke(); x.beginPath(); x.arc(cx, cy, R * .81, Math.PI * 1.4, Math.PI * 1.43); x.stroke();
      x.restore();
      /* metalni nosač preko donje ivice */
      s = x.createLinearGradient(cx - R, cy + R * .3, cx + R, cy + R); s.addColorStop(0, "#94a5a2"); s.addColorStop(.28, "#2a3e3f"); s.addColorStop(.55, "#b6c2bf"); s.addColorStop(.8, "#3a4f4f"); s.addColorStop(1, "#142526");
      x.fillStyle = s; x.beginPath(); x.arc(cx, cy, R * 1.005, Math.PI * .06, Math.PI * .97); x.quadraticCurveTo(cx - R * .72, cy + R * .8, cx - R * .02, cy + R * .79); x.quadraticCurveTo(cx + R * .66, cy + R * .76, cx + R * .985, cy + R * .19); x.fill();
      x.strokeStyle = "rgba(217,179,104,.85)"; x.lineWidth = Math.max(1, R * .013); x.beginPath(); x.moveTo(cx - R * .99, cy + R * .1); x.quadraticCurveTo(cx - R * .72, cy + R * .8, cx - R * .02, cy + R * .79); x.quadraticCurveTo(cx + R * .66, cy + R * .76, cx + R * .985, cy + R * .19); x.stroke();
      [[R * .085, "#0d1d1e"], [R * .068, "#D9B368"], [R * .045, "#5d4214"]].forEach(([r, b]) => { x.fillStyle = b; x.beginPath(); x.arc(cx, cy + R * .895, r, 0, TAU); x.fill(); });
    }

    /* ---------- fizika u jedinici R ---------- */
    fizika(dt) {
      const K = this.kugle, m = this.snaga, Z = .87, rr = [.098, .112];
      let udar = 0;
      this.ugao += dt * m * 3.1;
      K.forEach((k) => {
        k.vy += 3.4 * dt;
        if (m > .02) {
          const q = Math.hypot(k.x, k.y) || .01;
          /* lopatice nose kuglice uz zid, vazduh ih izbacuje sa dna */
          const f = m * (1.2 + q * 5.2); k.vx += -k.y / q * f * dt; k.vy += k.x / q * f * dt;
          if (k.y > .42 && Math.random() < m * dt * 5) { k.vy -= 1.6 + Math.random() * 1.7; k.vx += (Math.random() - .5) * 1.8; }
          k.vx += (Math.random() - .5) * 9 * m * dt; k.vy += (Math.random() - .5) * 9 * m * dt;
        }
        const g = Math.exp(-(m > .02 ? .55 : 1.7) * dt); k.vx *= g; k.vy *= g;
        const v = Math.hypot(k.vx, k.vy); if (v > 3) { k.vx *= 3 / v; k.vy *= 3 / v; }
        k.x += k.vx * dt; k.y += k.vy * dt; k.a += k.va * dt; k.va = lerp(k.va, k.vx * 3.2, .06);
      });
      for (let it = 0; it < 3; it++) {
        for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) {
          const a = K[i], b = K[j]; if (a.sloj !== b.sloj) break;
          const dx = b.x - a.x, dy = b.y - a.y, d = rr[a.sloj] * 2, q = dx * dx + dy * dy;
          if (q >= d * d || q < 1e-9) continue;
          const l = Math.sqrt(q), nx = dx / l, ny = dy / l, p = (d - l) / 2; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
          const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (v < 0) { const s = -v * .88; a.vx -= nx * s; a.vy -= ny * s; b.vx += nx * s; b.vy += ny * s; udar = Math.max(udar, -v); }
        }
        K.forEach((k) => { const q = Math.hypot(k.x, k.y), M = Z - rr[k.sloj]; if (q > M) { const nx = k.x / q, ny = k.y / q; k.x = nx * M; k.y = ny * M; const v = k.vx * nx + k.vy * ny; if (v > 0) { k.vx -= nx * v * 1.55; k.vy -= ny * v * 1.55; udar = Math.max(udar, v); } } });
      }
      if (udar > .9 && this.d && this.d.sudar) this.d.sudar(udar);
    }

    /* ---------- tok izvlačenja ---------- */
    pokreni(red) { this.red = red; this.cilj = 1; this.i = -1; this.cekaj = 2.4; }
    trajanje(i) { return i < 10 ? 1.02 : i < 30 ? 1.02 + (i - 10) * .017 : [1.5, 1.6, 1.75, 1.9, 2.15][i - 30]; }
    korak(dt) {
      this.t += dt; this.snaga += (this.cilj - this.snaga) * Math.min(1, dt * (this.cilj ? 2.2 : 1.1));
      if (!this.cilj && this.snaga < .02) this.snaga = 0;
      const n = Math.max(1, Math.ceil(dt / .017)); for (let i = 0; i < Math.min(n, 4); i++) this.fizika(dt / n);
      this.leti = this.leti.filter((l) => { l.t += dt / .34; if (l.t < 1) return true; this.niz.push(l.n); this.d.uNiz && this.d.uNiz(l.n, l.i); if (l.i === 34) this.d.kraj && this.d.kraj(); return false; });
      if (!this.red) return;
      if (this.cekaj > 0) { this.cekaj -= dt; return; }
      if (!this.sr) {
        this.i++;
        if (this.i >= 35) { this.red = null; return; }
        const br = this.red[this.i], k = this.kugle.findIndex((q) => q.n === br), q = this.kugle.splice(k, 1)[0], D = this.trajanje(this.i);
        /* pri kraju bubanj malo duže "razmišlja" pre nego što pusti kuglicu */
        this.sr = { n: br, x: q.x, y: q.y, a: q.a, t: -(this.i >= 30 ? D * .22 : 0), D, sleteo: false, pusten: false };
        this.cilj = .62;
      }
      const s = this.sr; s.t += dt;
      if (s.t >= 0 && !s.pusten) { s.pusten = true; this.d.izlazi && this.d.izlazi(s.n); }
      if (s.t >= s.D * .46 && !s.sleteo) { s.sleteo = true; this.cilj = 1; this.d.sletela && this.d.sletela(s.n, this.i + 1); }
      const kraj = s.D * (this.i >= 30 ? .86 : 1);
      if (s.t >= kraj) { this.leti.push({ n: s.n, i: this.i, t: 0 }); this.sr = null; if (this.i === 34) { this.red = null; this.cilj = 0; } }
    }

    /* gde je izvučena kuglica: do otvora, napolje u luku, pa u sredinu */
    put(s) {
      const { cx, cy, R } = this, u = clamp(s.t / (s.D * .46), 0, 1), a = Math.PI * .2, izX = cx + Math.cos(a) * R * .8, izY = cy + Math.sin(a) * R * .8, B = R * .7, m = R * .112;
      if (s.t < 0) return { x: cx + s.x * R, y: cy + s.y * R, r: m, broj: 1, faza: 0 };
      if (u < .24) { const q = u / .24, e = q * q; return { x: lerp(cx + s.x * R, izX, e), y: lerp(cy + s.y * R, izY, e), r: m, broj: 1, faza: 0 }; }
      const q = (u - .24) / .76, e = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2, w = 1 - e;
      const maxX = this.W - R * .3, p1 = [Math.min(cx + R * 1.75, maxX + R * .25), cy + R * 1.02], p2 = [Math.min(cx + R * 1.1, maxX), cy - R * .1];
      const B3 = (A, b, c, d) => w * w * w * A + 3 * w * w * e * b + 3 * w * e * e * c + e * e * e * d;
      return { x: B3(izX, p1[0], p2[0], cx), y: B3(izY, p1[1], p2[1], cy), r: lerp(m, B, e ** 1.5), broj: clamp((q - .62) / .3, 0, 1), faza: q < 1 ? 1 : 2, rot: (1 - e) * 5 };
    }
    crtaj() {
      const { x, W, H, R, cx, cy, g } = this; if (!W) return;
      x.setTransform(g, 0, 0, g, 0, 0); x.clearRect(0, 0, W, H); x.drawImage(this.zad, 0, 0, W, H);
      x.save(); x.beginPath(); x.arc(cx, cy, R * .89, 0, TAU); x.clip();
      /* lopatice */
      x.save(); x.translate(cx, cy); x.rotate(this.ugao); x.lineCap = "round";
      for (let i = 0; i < 3; i++) { x.rotate(TAU / 3); x.strokeStyle = "rgba(140,190,186,.2)"; x.lineWidth = R * .07; x.beginPath(); x.moveTo(R * .1, 0); x.quadraticCurveTo(R * .5, R * .16, R * .82, 0); x.stroke(); }
      x.restore();
      const s = this.sr, P = s && this.put(s);
      let pred = false;
      this.kugle.forEach((k) => {
        if (k.sloj && !pred) { pred = true; x.fillStyle = "rgba(5,18,20,.4)"; x.fillRect(cx - R, cy - R, R * 2, R * 2); }
        kugla(x, cx + k.x * R, cy + k.y * R, R * (k.sloj ? .112 : .098), k.n, { rot: k.a });
      });
      if (P && !P.faza) kugla(x, P.x, P.y, P.r, s.n, { rot: s.a });
      x.restore(); x.drawImage(this.pred, 0, 0, W, H);
      this.niz.forEach((n, i) => kugla(x, ...this.mesta[i], n));
      /* prsten na mestu koje se sledeće puni */
      const sled = this.niz.length + this.leti.length;
      if ((this.red || this.sr) && sled < 35) { const [a, b, r] = this.mesta[sled]; x.strokeStyle = "#F0C96F"; x.lineWidth = 2; x.beginPath(); x.arc(a, b, r * .86, this.t * 5, this.t * 5 + 4); x.stroke(); }
      if (P && P.faza) {
        if (P.faza === 1) for (let i = 4; i > 0; i--) { const q = this.put({ ...s, t: Math.max(s.D * .46 * .25, s.t - i * .02) }); kugla(x, q.x, q.y, q.r, s.n, { broj: 0, alpha: .13 }); }
        x.save(); x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = P.r * .25; x.shadowOffsetY = P.r * .08; x.fillStyle = "#000"; x.beginPath(); x.arc(P.x, P.y, P.r * .96, 0, TAU); x.fill(); x.restore();
        const od = s.t - s.D * .46, skok = od > 0 && od < .22 ? 1 + Math.sin(od / .22 * Math.PI) * .05 : 1;
        kugla(x, P.x, P.y, P.r * skok, s.n, { broj: P.broj, rot: P.rot });
      }
      this.leti.forEach((l) => { const q = l.t < .5 ? 2 * l.t * l.t : 1 - (2 - 2 * l.t) ** 2 / 2, m = this.mesta[l.i]; kugla(x, lerp(cx, m[0], q), lerp(cy, m[1], q) - Math.sin(q * Math.PI) * R * .12, lerp(R * .7, m[2], q), l.n); });
    }
  }
  window.LUCKY_BUBANJ = { Bubanj, boja, mix };
})();
