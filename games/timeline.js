/* SLUČAJ 01: ređanje 12 fotografija hronološkim redom */
Games.timeline = {
  check() {
    const c = window.TIMELINE_CONFIG, err = [];
    if (!c || !Array.isArray(c.fotografije) || !Array.isArray(c.tacanRedosled)) return ["Fajl data/timeline-config.js nije ispravan."];
    const ids = c.fotografije.map((f) => f.id);
    if (ids.length !== 12) err.push(`Potrebno je 12 fotografija, a upisano je ${ids.length}.`);
    if (new Set(ids).size !== ids.length) err.push("Dve fotografije imaju isti id.");
    if (c.tacanRedosled.length !== ids.length || ids.some((i) => !c.tacanRedosled.includes(i)))
      err.push("Spisak tacanRedosled mora da sadrži svaku fotografiju tačno jednom.");
    return err;
  },

  mount(root, api) {
    const cfg = TIMELINE_CONFIG, right = cfg.tacanRedosled, n = right.length;
    const ids = cfg.fotografije.map((f) => f.id);
    let st = api.saved;
    const all = st && st.traka && [...st.traka, ...st.mesta.filter(Boolean)];
    if (!all || st.mesta.length !== n || all.length !== n || ids.some((i) => !all.includes(i))) {
      let mix;
      do mix = api.shuffle(ids); while (mix.every((x, i) => x === right[i]));
      st = { traka: mix, mesta: Array(n).fill(null) };
      api.save(st);
    }

    root.innerHTML = `
      <ol class="vreme" aria-label="Vremenska linija">
        ${st.mesta.map((_, i) => `<li class="mesto" data-drop data-i="${i}" role="button" tabindex="0" aria-label="Mesto ${i + 1}"><span class="mesto-broj">${i + 1}</span></li>`).join("")}
      </ol>
      <div class="polica" data-drop data-polica>
        <p class="polica-naslov"><span id="tl-stanje"></span></p>
        <div class="polica-traka" id="tl-traka"></div>
        <button class="dugme" type="button" id="tl-proveri">Proveri redosled</button>
      </div>`;
    const strip = root.querySelector("#tl-traka"), slots = [...root.querySelectorAll(".mesto")];
    const shelf = root.querySelector(".polica"), info = root.querySelector("#tl-stanje");
    let picked = null, done = false;

    /* Svaka fotografija je jedan element koji se samo premešta, pa slike ne trepere */
    const cards = {};
    cfg.fotografije.forEach((f) => {
      const d = document.createElement("div");
      d.className = "foto";
      d.dataset.id = f.id;
      d.tabIndex = 0;
      d.setAttribute("role", "button");
      d.setAttribute("aria-label", "Fotografija");
      d.innerHTML = `<img src="${api.esc(cfg.folder + f.fajl)}" alt="" style="object-position:${api.esc(f.polozaj || "50% 50%")}" width="200" height="200" draggable="false" decoding="async">
        <button class="lupa" type="button" data-nodrag aria-label="Uvećaj fotografiju">${api.pixel("lupa")}</button>`;
      const img = d.querySelector("img");
      img.onerror = () => { img.remove(); d.classList.add("nema"); d.insertAdjacentHTML("afterbegin", `<span>Nedostaje ${api.esc(f.fajl)}</span>`); };
      d.querySelector(".lupa").onclick = (e) => { e.stopPropagation(); zoom(f.id); };
      cards[f.id] = d;
    });

    function zoom(id) {
      const f = cfg.fotografije.find((x) => x.id === id);
      api.modal({ cls: "uvecano", html: `<img src="${api.esc(cfg.folder + f.fajl)}" alt="Uvećana fotografija">`, actions: [{ label: "Zatvori" }] });
    }

    function draw() {
      st.traka.forEach((id) => strip.append(cards[id]));
      slots.forEach((s, i) => {
        const id = st.mesta[i], had = s.querySelector(".foto");
        if (had && had.dataset.id !== id && had.parentNode === s) had.remove();
        if (id && cards[id].parentNode !== s) s.append(cards[id]);
        s.classList.toggle("puno", !!id);
        s.tabIndex = id ? -1 : 0;
      });
      Object.entries(cards).forEach(([id, c]) => c.classList.toggle("izabrana", id === picked));
      const left = st.traka.length;
      info.textContent = picked ? "Sada dodirni mesto na koje ide" : left ? `Preostalo fotografija: ${left}` : "Sve je na svom mestu? Proveri!";
      shelf.classList.toggle("prazna", !left);
    }

    /* Premesti fotografiju na mesto i; i = null vraća je na policu */
    function place(id, i) {
      const from = st.mesta.indexOf(id);
      if (i === from) return;
      if (from >= 0) st.mesta[from] = null; else if (i === null) return;
      else st.traka = st.traka.filter((x) => x !== id);
      if (i === null) st.traka.push(id);
      else {
        const old = st.mesta[i];
        st.mesta[i] = id;
        if (old) { if (from >= 0) st.mesta[from] = old; else st.traka.unshift(old); }
      }
      slots.forEach((s) => s.classList.remove("greska"));
      api.save(st);
      api.sound("klik");
    }

    function tap(el) {
      if (done) return;
      if (el.classList.contains("foto")) {
        const id = el.dataset.id, at = st.mesta.indexOf(id);
        if (!picked) picked = id;
        else if (picked === id) { picked = null; draw(); return zoom(id); }
        else if (at >= 0) { place(picked, at); picked = null; }
        else picked = id;
      } else if (picked) { place(picked, +el.dataset.i); picked = null; }
      else api.toast("Prvo izaberi fotografiju iz trake na dnu.");
      draw();
    }

    function drop(el, target) {
      picked = null;
      if (!done && target && el.classList.contains("foto")) {
        if (target.dataset.i) place(el.dataset.id, +target.dataset.i);
        else place(el.dataset.id, null);
      }
      draw();
    }

    const kill = [
      makeDrag(root.querySelector(".vreme"), { selector: ".foto, .mesto:not(.puno)", hold: true, scroll: true, bottom: () => shelf.offsetHeight, onTap: tap, onDrop: drop }),
      makeDrag(strip, { selector: ".foto", hold: true, pullY: true, scroll: true, bottom: () => shelf.offsetHeight, onTap: tap, onDrop: drop })
    ];

    root.querySelector("#tl-proveri").onclick = () => {
      if (done) return;
      if (st.traka.length) return api.toast(`Još ${st.traka.length} ${api.plural(st.traka.length, "fotografija čeka", "fotografije čekaju", "fotografija čeka")} svoje mesto.`);
      const ok = st.mesta.filter((id, i) => id === right[i]).length;
      if (ok === n) {
        done = true;
        root.querySelector(".vreme").classList.add("reseno");
        return api.complete(1700);
      }
      api.sound("greska");
      root.querySelector(".vreme").animate([{ transform: "translateX(-7px)" }, { transform: "translateX(6px)" }, { transform: "translateX(-3px)" }, { transform: "none" }], 320);
      api.modal({
        title: "Redosled još nije tačan",
        html: `<p>Na pravom mestu: <strong>${ok} od ${n}</strong>. Pogledaj sitnice na slikama i pokušaj ponovo. Sve ostaje tamo gde si stavila.</p>`,
        actions: [{ label: "Pokušaj ponovo" }]
      });
    };

    draw();
    return () => kill.forEach((k) => k());
  },

  solved(api) {
    const c = TIMELINE_CONFIG;
    return `<div class="niz">${c.tacanRedosled.map((id) => {
      const f = c.fotografije.find((x) => x.id === id);
      return `<figure><img src="${api.esc(c.folder + f.fajl)}" alt="" style="object-position:${api.esc(f.polozaj || "50% 50%")}" width="200" height="200">${f.opis ? `<figcaption>${api.esc(f.opis)}</figcaption>` : ""}</figure>`;
    }).join("")}</div>`;
  }
};
