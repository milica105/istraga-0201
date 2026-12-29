/* Prevlačenje prstom i mišem (Pointer Events).
   - običan dodir           -> onTap(element)
   - prevlačenje            -> onDrop(element, meta)   meta = najbliži [data-drop] ili null
   Opcije:
   - hold: true  -> na telefonu se prevlačenje pokreće kratkim zadržavanjem,
                    da bi stranica i dalje mogla normalno da se skroluje
   - pullY: true -> prevlačenje kreće i čim prst krene naviše ili naniže       */
window.Games = window.Games || {};

window.makeDrag = function (root, opt) {
  let s = null;

  const over = (x, y) => {
    const t = document.elementFromPoint(x, y);
    return t ? t.closest("[data-drop]") : null;
  };

  function begin() {
    if (!s || s.on) return;
    s.on = true;
    clearTimeout(s.timer);
    const r = s.el.getBoundingClientRect();
    const g = s.el.cloneNode(true);
    g.removeAttribute("id");
    g.classList.add("duh");
    g.style.cssText += `;width:${r.width}px;height:${r.height}px;left:${r.left}px;top:${r.top}px`;
    document.body.append(g);
    s.ghost = g;
    s.el.classList.add("vuce-se");
    if (navigator.vibrate) navigator.vibrate(8);
    if (opt.onStart) opt.onStart(s.el);
    paint();
    s.raf = requestAnimationFrame(autoscroll);
  }

  function paint() {
    const lift = s.touch ? 18 : 0;
    s.ghost.style.transform = `translate(${s.x - s.x0}px,${s.y - s.y0 - lift}px) scale(1.06) rotate(1.5deg)`;
    const t = over(s.x, s.y);
    if (t !== s.target) {
      if (s.target) s.target.classList.remove("iznad");
      s.target = t;
      if (t && t !== s.el) t.classList.add("iznad");
    }
  }

  function autoscroll() {
    if (!s || !s.on) return;
    if (opt.scroll) {
      /* uz ivicu ekrana stranica klizi, ali samo ako je prst krenuo ka toj ivici */
      const e = 56, h = innerHeight - (opt.bottom ? opt.bottom() : 0), was = scrollY;
      if (s.y < e && s.y < s.y0 - 12) scrollBy(0, -7);
      else if (s.y > h - e && s.y < h && s.y > s.y0 + 12) scrollBy(0, 7);
      if (scrollY !== was) paint();
    }
    s.raf = requestAnimationFrame(autoscroll);
  }

  function clean() {
    if (!s) return;
    clearTimeout(s.timer);
    cancelAnimationFrame(s.raf);
    if (s.ghost) s.ghost.remove();
    if (s.target) s.target.classList.remove("iznad");
    s.el.classList.remove("vuce-se");
    document.removeEventListener("pointermove", move);
    document.removeEventListener("pointerup", up);
    document.removeEventListener("pointercancel", cancel);
    s = null;
  }

  function down(e) {
    if (s || e.button > 0) return;
    const el = e.target.closest(opt.selector);
    if (!el || !root.contains(el)) return;
    const touch = e.pointerType !== "mouse";
    s = { el, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch, hold: touch && opt.hold, own: !!e.target.closest("[data-nodrag]") };
    if (s.hold) s.timer = setTimeout(begin, 190);
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", cancel);
  }

  function move(e) {
    if (!s || e.pointerId !== s.id) return;
    s.x = e.clientX;
    s.y = e.clientY;
    if (s.on) return paint();
    const dx = Math.abs(s.x - s.x0), dy = Math.abs(s.y - s.y0);
    if (Math.hypot(dx, dy) < 8) return;
    if (!s.hold || (opt.pullY && dy > dx)) begin();
    else clean();
  }

  function up(e) {
    if (!s || e.pointerId !== s.id) return;
    const { el, on, own } = s;                 // own: dodirnuto je dugme na slici, ono ima svoj klik
    const target = on ? over(e.clientX, e.clientY) : null;
    clean();
    if (on) opt.onDrop(el, target);
    else if (!own) opt.onTap(el);
  }

  function cancel(e) {
    if (s && e.pointerId === s.id) clean();
  }

  const block = (e) => { if (s && s.on && e.cancelable) e.preventDefault(); };
  const menu = (e) => e.preventDefault();
  const key = (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    if (e.target.matches(opt.selector)) { e.preventDefault(); opt.onTap(e.target); }
  };

  root.addEventListener("pointerdown", down);
  root.addEventListener("touchmove", block, { passive: false });
  root.addEventListener("contextmenu", menu);
  root.addEventListener("keydown", key);

  return function destroy() {
    clean();
    root.removeEventListener("pointerdown", down);
    root.removeEventListener("touchmove", block);
    root.removeEventListener("contextmenu", menu);
    root.removeEventListener("keydown", key);
  };
};
