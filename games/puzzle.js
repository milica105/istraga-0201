/* SLUČAJ 03: slagalica od 36 delova, zamenom mesta */
Games.puzzle = {
  check() {
    const p = GAME_CONFIG.puzzle, err = [];
    if (!p || !p.slika) err.push("U data/game-config.js nedostaje putanja do slike za slagalicu.");
    else if (!(p.redova > 1 && p.kolona > 1 && p.sekundi > 0)) err.push("Broj redova, kolona i sekundi mora biti veći od nule.");
    return err;
  },

  mount(root, api) {
    const cfg = GAME_CONFIG.puzzle, R = cfg.redova, C = cfg.kolona, n = R * C;
    const fresh = () => ({ red: derange(), preostalo: cfg.sekundi, krenulo: false, isteklo: false });
    /* Ciklično mešanje: na početku nijedan deo nije na svom mestu */
    function derange() {
      const a = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * i); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    }
    let st = api.saved;                       // red[mesto] = broj dela
    if (!st || !Array.isArray(st.red) || st.red.length !== n || new Set(st.red).size !== n) st = fresh();

    root.innerHTML = `
      <div class="pz-vrh"><span class="pz-sat" id="pz-sat" role="timer"></span><span class="pz-broj" id="pz-broj"></span></div>
      <div class="pz-okvir"><div class="pz-tabla" id="pz-tabla"></div>
        <div class="pz-pocetak" id="pz-pocetak"><button class="dugme narandzasto" type="button" id="pz-kreni"></button></div></div>
      <div class="red-dugmadi">
        <button class="dugme svetlo" type="button" id="pz-original">Pokaži original</button>
        <button class="dugme svetlo" type="button" id="pz-ponovo">Ponovi igru</button>
      </div>`;
    const board = root.querySelector("#pz-tabla"), frame = root.querySelector(".pz-okvir"), clock = root.querySelector("#pz-sat");
    const cover = root.querySelector("#pz-pocetak"), go = root.querySelector("#pz-kreni"), count = root.querySelector("#pz-broj");
    let picked = null, running = false, done = false, dead = false, last = 0, tick = 0, kill = () => {};
    const pieces = [];

    const right = (pos) => st.red[pos] === pos;
    const total = () => st.red.filter((x, i) => x === i).length;

    function time() {
      const s = Math.max(0, Math.ceil(st.preostalo));
      clock.textContent = st.isteklo ? "Bez sata" : `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
      clock.classList.toggle("malo", !st.isteklo && s <= 30);
      count.textContent = `Zalepljeno ${total()} / ${n}`;
      if (!cfg.zakljucajTacne) count.textContent = "";
    }

    function draw() {
      st.red.forEach((piece, pos) => {
        const el = pieces[piece];
        el.style.left = (pos % C) / C * 100 + "%";
        el.style.top = Math.floor(pos / C) / R * 100 + "%";
        el.dataset.pos = pos;
        el.classList.toggle("tacan", !!cfg.zakljucajTacne && right(pos));
        el.classList.toggle("izabran", picked === piece);
        el.tabIndex = cfg.zakljucajTacne && right(pos) ? -1 : 0;
        el.setAttribute("aria-label", `Deo na mestu: red ${Math.floor(pos / C) + 1}, kolona ${pos % C + 1}`);
      });
      time();
    }

    function swap(a, b) {
      if (a === b || done) return;
      const before = total();
      [st.red[a], st.red[b]] = [st.red[b], st.red[a]];
      picked = null;
      api.save(st);
      draw();
      if (total() === n) return finish();
      api.sound(total() > before ? "rec" : "klik", .6);
    }

    function tap(el) {
      if (!running || done) return;
      const id = +el.dataset.deo;
      if (picked === null) picked = id;
      else if (picked === id) picked = null;
      else return swap(st.red.indexOf(picked), +el.dataset.pos);
      draw();
    }

    function finish() {
      done = true;
      running = false;
      clearInterval(tick);
      frame.classList.add("slozeno");
      api.complete(2300);
    }

    function step() {
      const now = performance.now(), dt = (now - last) / 1000;
      last = now;
      if (!running || st.isteklo || document.hidden) return;
      st.preostalo -= Math.min(dt, 2);        // dok je telefon zaključan, sat stoji
      if (st.preostalo <= 0) {
        st.preostalo = 0;
        st.isteklo = true;
        api.sound("greska");
        api.modal({ title: "Vreme je isteklo!", html: "<p>Ali istraga se nastavlja. Svi delovi su ostali tamo gde si ih stavila, a od sada slažeš bez sata.</p>", actions: [{ label: "Nastavi slaganje" }] });
      }
      api.save(st);
      time();
    }

    function begin() {
      running = true;
      st.krenulo = true;
      last = performance.now();
      cover.hidden = true;
      frame.classList.add("ide");
      root.scrollIntoView({ block: "start", behavior: "smooth" });   // cela tabla i sat na ekranu
      api.save(st);
    }

    function pause() {
      running = false;
      cover.hidden = false;
      frame.classList.remove("ide");
      go.textContent = st.krenulo ? "Nastavi slaganje" : "Počni slaganje";
    }

    go.onclick = begin;
    root.querySelector("#pz-original").onclick = () =>
      api.modal({ cls: "uvecano", html: `<img src="${api.esc(cfg.slika)}" alt="Originalna fotografija">`, actions: [{ label: "Zatvori" }] });
    root.querySelector("#pz-ponovo").onclick = async () => {
      if (done) return;
      const yes = await api.modal({
        title: "Počinješ iz početka?", html: "<p>Delovi će se ponovo izmešati, a sat kreće od 05:00.</p>".replace("05:00", `${String(Math.floor(cfg.sekundi / 60)).padStart(2, "0")}:${String(cfg.sekundi % 60).padStart(2, "0")}`),
        actions: [{ label: "Izmešaj ponovo", value: true }, { label: "Odustani", cls: "svetlo" }]
      });
      if (!yes || dead || done) return;
      st = fresh();
      picked = null;
      api.save(st);
      draw();
      pause();
    };

    const img = new Image();
    img.onload = () => {
      if (dead) return;
      /* Vrlo izdužene slike se opsecaju po sredini, da delovi ostanu dovoljno veliki */
      const own = img.naturalWidth / img.naturalHeight, ratio = Math.max(.72, Math.min(1.34, own));
      const W = own > ratio ? own / ratio : 1, H = own > ratio ? 1 : ratio / own;   // slika u odnosu na tablu
      frame.style.setProperty("--odnos", ratio);
      for (let i = 0; i < n; i++) {
        const el = document.createElement("div"), x = ((W - 1) / 2 + (i % C) / C) / (W - 1 / C), y = ((H - 1) / 2 + Math.floor(i / C) / R) / (H - 1 / R);
        el.className = "deo";
        el.dataset.deo = i;
        el.dataset.drop = "";
        el.setAttribute("role", "button");
        el.style.width = 100 / C + "%";
        el.style.height = 100 / R + "%";
        el.innerHTML = "<i></i>";
        el.firstChild.style.cssText = `background-image:url("${cfg.slika}");background-size:${W * C * 100}% ${H * R * 100}%;background-position:${x * 100}% ${y * 100}%`;
        pieces.push(el);
        board.append(el);
      }
      draw();
      pause();
      kill = makeDrag(board, {
        selector: cfg.zakljucajTacne ? ".deo:not(.tacan)" : ".deo",
        onStart: () => { picked = null; draw(); },
        onTap: tap,
        onDrop: (el, t) => { if (t && t.dataset.pos && !t.classList.contains("tacan")) swap(+el.dataset.pos, +t.dataset.pos); }
      });
      tick = setInterval(step, 500);
      if (total() === n) { cover.hidden = true; finish(); }
    };
    img.onerror = () => { if (!dead) api.fail(root, [`Nedostaje slika ${cfg.slika}. Dodaj je i osveži stranicu.`]); };
    img.src = cfg.slika;

    return () => { dead = true; clearInterval(tick); kill(); };
  },

  solved(api) {
    return `<figure class="polaroid veliki"><img src="${api.esc(GAME_CONFIG.puzzle.slika)}" alt="Naša složena fotografija"></figure>`;
  }
};
