/* SLUČAJ 04: ukrštenica. Sav sadržaj dolazi iz data/crossword-config.js */
Games.crossword = {
  key: (r, c) => r + "," + c,

  /* Cirilica u latinicu, kvačice se pri poređenju zanemaruju */
  latin(s) {
    const m = { А: "A", Б: "B", В: "V", Г: "G", Д: "D", Ђ: "Đ", Е: "E", Ж: "Ž", З: "Z", И: "I", Ј: "J", К: "K", Л: "L", Љ: "LJ", М: "M", Н: "N", Њ: "NJ", О: "O", П: "P", Р: "R", С: "S", Т: "T", Ћ: "Ć", У: "U", Ф: "F", Х: "H", Ц: "C", Ч: "Č", Џ: "DŽ", Ш: "Š" };
    return [...s.normalize("NFC").toUpperCase()].map((x) => m[x] || x).join("").replace(/[^A-ZČĆŽŠĐ]/g, "");
  },
  norm: (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/Đ/g, "D"),

  cells(w) {
    const down = w.smer === "uspravno";
    return [...w.rec.normalize("NFC").toUpperCase()].map((l, i) => ({ r: w.red + (down ? i : 0), c: w.kolona + (down ? 0 : i), l }));
  },

  check() {
    const c = window.CROSSWORD_CONFIG, err = [];
    if (!c || !Array.isArray(c.reci)) return ["Fajl data/crossword-config.js nije ispravan ili ne postoji."];
    const need = c.brojReci || 12;
    if (c.reci.length !== need) err.push(`Potrebno je tačno ${need} reči (brojReci), a upisano je ${c.reci.length}.`);
    const map = new Map(), starts = new Set();
    c.reci.forEach((w, i) => {
      const name = `Reč ${i + 1} (${w.rec || "prazna"})`;
      if (!w.rec || !/^[A-ZČĆŽŠĐ]{2,}$/.test(w.rec.normalize("NFC"))) return err.push(`${name}: piši velikim latiničnim slovima, bez razmaka, bar 2 slova.`);
      if (!w.opis || !w.opis.trim()) err.push(`${name}: nedostaje opis.`);
      if (!["vodoravno", "uspravno"].includes(w.smer)) return err.push(`${name}: smer mora biti "vodoravno" ili "uspravno".`);
      if (!(Number.isInteger(w.red) && Number.isInteger(w.kolona) && w.red > 0 && w.kolona > 0)) return err.push(`${name}: red i kolona moraju biti celi brojevi od 1.`);
      const s = `${w.red},${w.kolona},${w.smer}`;
      if (starts.has(s)) err.push(`${name}: na istom polju i u istom smeru već počinje druga reč.`);
      starts.add(s);
      this.cells(w).forEach((p) => {
        const k = this.key(p.r, p.c), h = map.get(k);
        if (!h) map.set(k, { l: p.l, w: [i], d: [w.smer] });
        else {
          if (h.l !== p.l) err.push(`${name}: u redu ${p.r}, koloni ${p.c} treba da stoji ${p.l}, ali druga reč tu ima ${h.l}.`);
          if (h.d.includes(w.smer)) err.push(`${name}: preklapa se sa drugom rečju u istom smeru (red ${p.r}, kolona ${p.c}).`);
          h.w.push(i);
          h.d.push(w.smer);
        }
      });
    });
    if (err.length) return err;

    /* sve reči moraju biti povezane */
    const seen = new Set([0]), todo = [0];
    while (todo.length) { const i = todo.pop(); map.forEach((h) => { if (h.w.includes(i)) h.w.forEach((j) => { if (!seen.has(j)) { seen.add(j); todo.push(j); } }); }); }
    c.reci.forEach((w, i) => { if (!seen.has(i)) err.push(`Reč ${w.rec} nije povezana sa ostalima.`); });

    /* dva susedna polja moraju pripadati istoj reči, inače nastaje lažna reč */
    map.forEach((h, k) => {
      const [r, q] = k.split(",").map(Number);
      [["vodoravno", r, q + 1], ["uspravno", r + 1, q]].forEach(([d, a, b]) => {
        const o = map.get(this.key(a, b));
        if (o && !h.w.some((i) => o.w.includes(i) && c.reci[i].smer === d)) err.push(`Polja (${r}, ${q}) i (${a}, ${b}) se dodiruju, a ne pripadaju istoj reči. Razmakni reči.`);
      });
    });

    const hid = c.skrivenaPolja || [], goal = c.skrivenaRec || "";
    if (!goal || !hid.length) err.push("Nedostaje skrivena reč ili spisak skrivenih polja.");
    else {
      const got = hid.map((p) => (map.get(this.key(p.red, p.kolona)) || { l: "?" }).l).join("");
      if (got !== goal) err.push(`Skrivena polja daju "${got}", a treba "${goal}". Znak ? znači da je polje prazno.`);
      if (new Set(hid.map((p) => this.key(p.red, p.kolona))).size !== hid.length) err.push("Isto skriveno polje je navedeno dva puta.");
    }
    return err;
  },

  mount(root, api) {
    const cfg = CROSSWORD_CONFIG, K = this.key;
    const words = cfg.reci.map((w) => ({ ...w, p: this.cells(w) }));
    const sol = new Map();
    words.forEach((w, i) => w.p.forEach((p) => { const k = K(p.r, p.c); if (!sol.has(k)) sol.set(k, { ...p, w: [] }); sol.get(k).w.push(i); }));
    const minR = Math.min(...words.map((w) => w.red)), minC = Math.min(...words.map((w) => w.kolona));
    const rows = Math.max(...[...sol.values()].map((p) => p.r)) - minR + 1, cols = Math.max(...[...sol.values()].map((p) => p.c)) - minC + 1;

    /* brojevi idu redom, sleva nadesno i odozgo nadole */
    const num = new Map();
    [...new Set(words.map((w) => K(w.red, w.kolona)))].sort((a, b) => { const [x, y] = a.split(",").map(Number), [u, v] = b.split(",").map(Number); return x - u || y - v; }).forEach((k, i) => num.set(k, i + 1));
    words.forEach((w) => { w.n = num.get(K(w.red, w.kolona)); });
    const order = words.map((_, i) => i).sort((a, b) => (words[a].smer === words[b].smer ? words[a].n - words[b].n : words[a].smer === "vodoravno" ? -1 : 1));

    /* ako je ukrštenica izmenjena, stari unosi više ne važe */
    const print = JSON.stringify(cfg.reci.map((w) => [w.rec, w.red, w.kolona, w.smer]));
    let st = api.saved;
    if (!st || st.otisak !== print || !st.slova) st = { otisak: print, slova: {} };

    const li = (i) => `<li><button type="button" data-w="${i}"><b>${words[i].n}.</b><span>${api.esc(words[i].opis)} <small>(${words[i].p.length})</small></span></button></li>`;
    root.innerHTML = `
      <div class="uk-opis" id="uk-opis">
        <button type="button" id="uk-pre" aria-label="Prethodna reč">&lsaquo;</button>
        <div><small id="uk-smer"></small><p id="uk-tekst"></p></div>
        <button type="button" id="uk-sl" aria-label="Sledeća reč">&rsaquo;</button>
      </div>
      <div class="uk-raspored">
        <div class="uk-levo">
          <div class="uk-mreza" id="uk-mreza" style="--k:${cols};--r:${rows}">
            ${[...sol.values()].map((p) => `<div class="uk-polje" data-k="${K(p.r, p.c)}" style="grid-area:${p.r - minR + 1}/${p.c - minC + 1}">${num.has(K(p.r, p.c)) ? `<small>${num.get(K(p.r, p.c))}</small>` : ""}<span></span></div>`).join("")}
            <input id="uk-unos" type="text" inputmode="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="next" aria-label="Unos slova u ukrštenicu">
          </div>
          <div class="uk-stanje"><span id="uk-broj"></span><button class="dugme svetlo" type="button" id="uk-proveri">Proveri odgovore</button></div>
        </div>
        <div class="uk-pitanja"><h3>Vodoravno</h3><ol>${order.filter((i) => words[i].smer === "vodoravno").map(li).join("")}</ol>
          <h3>Uspravno</h3><ol>${order.filter((i) => words[i].smer === "uspravno").map(li).join("")}</ol></div>
      </div>`;
    const q = (s) => root.querySelector(s), grid = q("#uk-mreza"), input = q("#uk-unos");
    const box = new Map([...root.querySelectorAll(".uk-polje")].map((e) => [e.dataset.k, e]));
    const btn = [...root.querySelectorAll("[data-w]")];
    const solved = new Set(), wrong = new Set();
    let cur = order[0], pos = 0, done = false, comp = "";
    const EMPTY = "\u2007";                    // nevidljiv znak, da bi i brisanje na Androidu bilo primećeno

    const val = (p) => st.slova[K(p.r, p.c)] || "";
    const full = (i) => words[i].p.every(val);
    const good = (i) => words[i].p.every((p) => this.norm(val(p)) === this.norm(p.l));
    const locked = (p) => sol.get(K(p.r, p.c)).w.some((i) => solved.has(i));

    /* vraća true ako je reč upravo rešena */
    function judge(i) {
      if (solved.has(i)) return false;
      wrong.delete(i);
      if (!full(i)) return false;
      if (!good(i)) { wrong.add(i); return false; }
      solved.add(i);
      words[i].p.forEach((p) => { st.slova[K(p.r, p.c)] = p.l; });   // ispiši pravilno, sa kvačicama
      return true;
    }

    function draw() {
      const w = words[cur], act = K(w.p[pos].r, w.p[pos].c), inWord = new Set(w.p.map((p) => K(p.r, p.c)));
      box.forEach((e, k) => {
        const p = sol.get(k);
        e.lastElementChild.textContent = st.slova[k] || "";
        e.classList.toggle("u-reci", inWord.has(k) && !done);
        e.classList.toggle("aktivno", k === act && !done);
        e.classList.toggle("tacno", p.w.some((i) => solved.has(i)));
        e.classList.toggle("netacno", !p.w.some((i) => solved.has(i)) && p.w.some((i) => wrong.has(i)));
      });
      btn.forEach((b) => {
        const i = +b.dataset.w;
        b.classList.toggle("tacno", solved.has(i));
        b.classList.toggle("netacno", wrong.has(i));
        b.setAttribute("aria-current", i === cur && !done ? "true" : "false");
      });
      q("#uk-smer").textContent = `${w.n} ${w.smer}, ${w.p.length} ${api.plural(w.p.length, "slovo", "slova", "slova")}${wrong.has(cur) ? ". Nešto ne štima" : solved.has(cur) ? ". Rešeno" : ""}`;
      q("#uk-tekst").textContent = w.opis;
      q("#uk-broj").textContent = `Rešeno ${solved.size} od ${words.length}`;
      const a = box.get(act);
      input.style.left = a.offsetLeft + "px"; input.style.top = a.offsetTop + "px";
      input.style.width = a.offsetWidth + "px"; input.style.height = a.offsetHeight + "px";
    }

    /* aktivno polje mora da se vidi iznad tastature */
    function reveal() {
      if (document.activeElement !== input) return;
      const p = words[cur].p[pos], b = box.get(K(p.r, p.c)).getBoundingClientRect();
      const vv = window.visualViewport, low = vv ? vv.offsetTop + vv.height : innerHeight;
      const top = q("#uk-opis").getBoundingClientRect().bottom + 8;
      if (b.bottom > low - 12) scrollBy({ top: b.bottom - low + 60, behavior: "smooth" });
      else if (b.top < top) scrollBy({ top: b.top - top - 20, behavior: "smooth" });
    }

    function focus() {
      input.value = EMPTY;
      comp = "";
      input.focus({ preventScroll: true });
      reveal();
    }

    function select(i, at) {
      cur = i;
      const w = words[i];
      pos = at !== undefined ? at : Math.max(0, w.p.findIndex((p) => !val(p)));
      draw();
      focus();
    }

    function step(d) {
      const at = order.indexOf(cur);
      for (let k = 1; k <= order.length; k++) {
        const i = order[(at + d * k + order.length * k) % order.length];
        if (!solved.has(i) || solved.size === words.length) return select(i);
      }
    }

    function type(ch) {
      const w = words[cur], p = w.p[pos], k = K(p.r, p.c);
      if (!locked(p)) {
        st.slova[k] = ch;
        const hit = sol.get(k).w.filter((i) => judge(i)), miss = sol.get(k).w.some((i) => wrong.has(i));
        api.save(st);
        if (solved.size === words.length) return finish();
        if (hit.length) { api.sound("rec"); hit.forEach((i) => words[i].p.forEach((x, n) => box.get(K(x.r, x.c)).animate([{ transform: "none" }, { transform: "scale(1.14)" }, { transform: "none" }], { duration: 260, delay: n * 40 }))); }
        else if (miss) api.sound("greska", .4);
      }
      if (pos < w.p.length - 1) pos++;
      draw();
      reveal();
    }

    function erase() {
      const w = words[cur];
      const wipe = (p) => { if (!locked(p) && val(p)) { delete st.slova[K(p.r, p.c)]; sol.get(K(p.r, p.c)).w.forEach((i) => wrong.delete(i)); return true; } return false; };
      if (!wipe(w.p[pos]) && pos > 0) { pos--; wipe(w.p[pos]); }
      api.save(st);
      draw();
      reveal();
    }

    function finish() {
      done = true;
      input.blur();
      input.disabled = true;
      draw();
      q("#uk-opis").classList.add("gotovo");
      grid.scrollIntoView({ block: "center", behavior: "smooth" });
      cfg.skrivenaPolja.forEach((p, i) => { const e = box.get(K(p.red, p.kolona)); e.style.setProperty("--d", 700 + i * 450 + "ms"); e.classList.add("skriveno"); });
      api.complete(1500 + cfg.skrivenaPolja.length * 450 + 900);
    }

    input.addEventListener("input", (e) => {
      const raw = input.value;
      if (/^delete/.test(e.inputType || "") || raw === "") { input.value = EMPTY; comp = ""; return done || erase(); }
      let text = raw.split(EMPTY).join("");
      /* Android tastature ponekad šalju celu započetu reč, ne samo novo slovo */
      if (e.inputType === "insertCompositionText") {
        const all = e.data || text;
        text = comp && all.length > comp.length && all.startsWith(comp) ? all.slice(comp.length) : all;
        comp = all;
      } else comp = "";
      input.value = EMPTY;
      for (const ch of this.latin(text)) if (!done) type(ch);
    });
    input.addEventListener("keydown", (e) => {
      const w = words[cur], p = w.p[pos], mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (e.key === "Backspace") { e.preventDefault(); erase(); }
      else if (e.key === "Enter") { e.preventDefault(); step(1); }
      else if (mv) {
        e.preventDefault();
        const t = sol.get(K(p.r + mv[0], p.c + mv[1]));
        if (!t) return;
        const dir = mv[0] ? "uspravno" : "vodoravno", i = t.w.find((x) => words[x].smer === dir) ?? t.w[0];
        select(i, words[i].p.findIndex((x) => x.r === t.r && x.c === t.c));
      }
    });

    grid.addEventListener("click", (e) => {
      const b = e.target.closest(".uk-polje");
      if (!b || done) return;
      const p = sol.get(b.dataset.k), here = K(words[cur].p[pos].r, words[cur].p[pos].c) === b.dataset.k;
      let i = p.w.includes(cur) ? cur : p.w[0];
      if (here && p.w.length > 1) i = p.w.find((x) => x !== cur);
      select(i, words[i].p.findIndex((x) => x.r === p.r && x.c === p.c));
    });
    root.querySelector(".uk-pitanja").addEventListener("click", (e) => {
      const b = e.target.closest("[data-w]");
      if (!b || done) return;
      select(+b.dataset.w);
      const top = grid.getBoundingClientRect().top;
      if (top < 0) scrollBy({ top: top - 150, behavior: "smooth" });
    });
    q("#uk-pre").onclick = () => done || step(-1);
    q("#uk-sl").onclick = () => done || step(1);
    q("#uk-proveri").onclick = () => {
      if (done) return;
      const f = words.filter((_, i) => full(i)).length, bad = wrong.size;
      api.sound(bad ? "greska" : "klik");
      api.toast(bad ? `${bad} ${api.plural(bad, "reč nije tačna", "reči nisu tačne", "reči nije tačno")}. Crvenkasto su obojene.` : f < words.length ? `Popunjeno ${f} od ${words.length} reči. Za sada je sve tačno.` : "Sve je tačno!");
    };
    const resize = () => { draw(); reveal(); };
    addEventListener("resize", resize);
    if (window.visualViewport) visualViewport.addEventListener("resize", reveal);

    words.forEach((_, i) => judge(i));
    if (solved.size === words.length) finish();
    else { cur = order.find((i) => !solved.has(i)); pos = Math.max(0, words[cur].p.findIndex((p) => !val(p))); draw(); }
    return () => { removeEventListener("resize", resize); if (window.visualViewport) visualViewport.removeEventListener("resize", reveal); };
  },

  solved() {
    return `<div class="tajna-rec" aria-label="${CROSSWORD_CONFIG.skrivenaRec}">${[...CROSSWORD_CONFIG.skrivenaRec].map((l) => `<span>${l}</span>`).join("")}</div>`;
  }
};
