/* SLUČAJ 02: pronalaženje skrivenih reči u mreži 15 x 15 */
Games.wordsearch = {
  /* Sva mesta na kojima se reč nalazi u mreži */
  find(g, w) {
    const D = [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]], out = [], L = [...w];
    g.forEach((row, r) => row.forEach((_, c) => D.forEach(([a, b]) => {
      if (L.every((x, k) => g[r + a * k] && g[r + a * k][c + b * k] === x)) out.push([r, c, r + a * (L.length - 1), c + b * (L.length - 1)]);
    })));
    return out;
  },

  check() {
    const c = window.WORDSEARCH_CONFIG, err = [];
    if (!c || !Array.isArray(c.mreza) || !Array.isArray(c.reci)) return ["Fajl data/wordsearch-config.js nije ispravan."];
    const g = c.mreza.map((r) => [...r.normalize("NFC")]);
    if (g.length !== 15) err.push(`Mreža mora imati 15 redova, a ima ${g.length}.`);
    g.forEach((r, i) => { if (r.length !== 15) err.push(`Red ${i + 1} mora imati 15 slova, a ima ${r.length}.`); });
    c.reci.forEach((w) => {
      const k = this.find(g, w.normalize("NFC")).length;
      if (k !== 1) err.push(`Reč ${w} se u mreži nalazi ${k} puta, a mora tačno jednom.`);
    });
    return err;
  },

  mount(root, api) {
    const cfg = WORDSEARCH_CONFIG, words = cfg.reci.map((w) => w.normalize("NFC"));
    const g = cfg.mreza.map((r) => [...r.normalize("NFC")]), N = 15;
    const where = Object.fromEntries(words.map((w) => [w, this.find(g, w)[0]]));
    const found = new Set(((api.saved && api.saved.nadjene) || []).filter((w) => words.includes(w)));

    root.innerHTML = `
      <p class="ws-izbor" id="ws-izbor" aria-live="polite"></p>
      <div class="ws-mreza" id="ws-mreza">
        <svg viewBox="0 0 15 15" aria-hidden="true"><g id="ws-nadjene"></g><line id="ws-linija" class="ws-linija" visibility="hidden"/></svg>
        ${g.map((r, y) => r.map((l, x) => `<span data-r="${y}" data-c="${x}">${l}</span>`).join("")).join("")}
      </div>
      <ul class="ws-reci" aria-label="Reči koje tražiš">${words.map((w) => `<li data-rec="${w}">${w}</li>`).join("")}</ul>`;
    const grid = root.querySelector("#ws-mreza"), line = root.querySelector("#ws-linija"), marks = root.querySelector("#ws-nadjene");
    const out = root.querySelector("#ws-izbor"), cells = [...grid.querySelectorAll("span")];
    let start = null, end = null, first = null, pid = null, done = false;

    const seg = (el, [r1, c1, r2, c2]) => {
      el.setAttribute("x1", c1 + .5); el.setAttribute("y1", r1 + .5);
      el.setAttribute("x2", c2 + .5); el.setAttribute("y2", r2 + .5);
    };
    const idle = () => { out.textContent = `Pronađeno: ${found.size} od ${words.length}`; out.classList.remove("aktivno"); };

    function mark(w, fresh) {
      const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
      seg(l, where[w]);
      l.setAttribute("class", "ws-nadjena" + (fresh ? " nova" : ""));
      l.setAttribute("pathLength", "1");
      marks.append(l);
      root.querySelector(`[data-rec="${w}"]`).classList.add("precrtana");
      if (fresh) path(where[w]).forEach(([r, c], i) => cells[r * N + c].animate(
        [{ transform: "none" }, { transform: "translateY(-6px) scale(1.25)" }, { transform: "none" }], { duration: 380, delay: i * 45, easing: "ease-out" }));
    }

    const at = (e) => {
      const b = grid.getBoundingClientRect(), k = (v) => Math.max(0, Math.min(N - 1, Math.floor(v)));
      return [k((e.clientY - b.top) / b.height * N), k((e.clientX - b.left) / b.width * N)];
    };

    /* Prst se retko kreće savršeno pravo: izbor se lepi na najbliži od 8 smerova */
    function snap([r0, c0], [r, c]) {
      const dy = r - r0, dx = c - c0;
      if (!dx && !dy) return [r0, c0];
      const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4;
      const sx = Math.round(Math.cos(a)), sy = Math.round(Math.sin(a));
      let k = Math.max(Math.abs(dx), Math.abs(dy));
      while (k && (r0 + sy * k < 0 || r0 + sy * k >= N || c0 + sx * k < 0 || c0 + sx * k >= N)) k--;
      return [r0 + sy * k, c0 + sx * k];
    }

    function path([r1, c1, r2, c2]) {
      const k = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)), sy = Math.sign(r2 - r1), sx = Math.sign(c2 - c1);
      return Array.from({ length: k + 1 }, (_, i) => [r1 + sy * i, c1 + sx * i]);
    }

    function show() {
      const p = path([...start, ...end]);
      cells.forEach((c) => c.classList.remove("izabrano"));
      p.forEach(([r, c]) => cells[r * N + c].classList.add("izabrano"));
      seg(line, [...start, ...end]);
      line.setAttribute("visibility", "visible");
      out.textContent = p.map(([r, c]) => g[r][c]).join("");
      out.classList.add("aktivno");
    }

    function clear() {
      cells.forEach((c) => c.classList.remove("izabrano"));
      line.setAttribute("visibility", "hidden");
      start = end = null;
      idle();
    }

    function judge() {
      const text = path([...start, ...end]).map(([r, c]) => g[r][c]).join(""), back = [...text].reverse().join("");
      const w = words.find((x) => x === text || x === back);
      const len = text.length;
      clear();
      if (!w) { if (len > 2) api.sound("greska", .5); return; }
      if (found.has(w)) return api.toast(`${w}: ovu reč već imaš.`);
      found.add(w);
      api.save({ nadjene: [...found] });
      mark(w, true);
      idle();
      if (found.size === words.length) { done = true; api.complete(1500); }
      else { api.sound("rec"); api.toast(`${w}! ${words.length - found.size === 1 ? "Još samo jedna." : ""}`); }
    }

    function down(e) {
      if (done || pid !== null || e.button > 0) return;
      e.preventDefault();
      pid = e.pointerId;
      try { grid.setPointerCapture(pid); } catch (_) { /* nije presudno */ }
      start = at(e);
      end = start;
      show();
    }
    function move(e) {
      if (e.pointerId !== pid || !start) return;
      end = snap(start, at(e));
      show();
    }
    function up(e) {
      if (e.pointerId !== pid) return;
      pid = null;
      if (start[0] !== end[0] || start[1] !== end[1]) { first = null; return judge(); }
      /* dodir: prvo slovo, pa poslednje slovo */
      if (!first) { first = start; return; }
      const s = first, t = start;
      first = null;
      const dy = Math.abs(t[0] - s[0]), dx = Math.abs(t[1] - s[1]);
      if ((dy || dx) && (dy === dx || !dy || !dx)) { start = s; end = t; show(); judge(); }
      else if (!dy && !dx) clear();
      else first = t;
    }
    const cancel = (e) => { if (e.pointerId === pid) { pid = null; clear(); } };

    grid.addEventListener("pointerdown", down);
    grid.addEventListener("pointermove", move);
    grid.addEventListener("pointerup", up);
    grid.addEventListener("pointercancel", cancel);
    grid.addEventListener("contextmenu", (e) => e.preventDefault());

    found.forEach((w) => mark(w, false));
    idle();
    if (found.size === words.length) { done = true; api.complete(600); }
  },

  solved() {
    return `<ul class="ws-reci">${WORDSEARCH_CONFIG.reci.map((w) => `<li class="precrtana">${w}</li>`).join("")}</ul>`;
  }
};
