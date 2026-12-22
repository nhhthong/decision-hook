// Cursor overlay for screen recording: a visible cursor, smooth Material-style movement, an ink ripple on click and a gentle zoom-in.
// Paste the file into the DevTools console of the page being recorded (or inject it with `page.addInitScript` / `evaluate`).
// It draws only. A recorder that drives the page (Playwright, Chrome automation) still sends the real mouse events.
//
//   __demo.moveTo(x, y)            glide the cursor to a viewport point
//   __demo.moveToEl(selectorOrEl)  glide to the centre of an element (scrolls it into view first)
//   __demo.click()                 ripple + zoom at the cursor; pass { real: true } to also click what is under the cursor
//   __demo.zoomOut()               go back to 100 %
//   __demo.off()                   remove everything
//
// Look: light theme, Material 3 blue (#0B57D0), standard easing cubic-bezier(0.4, 0, 0.2, 1).
(() => {
  if (window.__demo) window.__demo.off();
  const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';
  const MOVE_MS = 750; // one glide
  const ZOOM = 1.12; // gentle: 12 %
  const ZOOM_IN_MS = 320;
  const ZOOM_HOLD_MS = 700;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const style = document.createElement('style');
  style.textContent = `
    #__cursor{position:fixed;left:0;top:0;width:28px;height:28px;z-index:2147483647;pointer-events:none;
      filter:drop-shadow(0 1px 2px rgba(0,0,0,.35));will-change:transform}
    .__ripple{position:fixed;z-index:2147483646;pointer-events:none;border-radius:50%;
      background:rgba(11,87,208,.28);border:2px solid rgba(11,87,208,.55);
      width:12px;height:12px;margin:-6px 0 0 -6px;animation:__ripple 520ms ${EASE} forwards}
    @keyframes __ripple{to{transform:scale(6);opacity:0}}
    html.__zoom{transition:transform ${ZOOM_IN_MS}ms ${EASE}}`;
  document.head.appendChild(style);

  const cursor = document.createElement('div');
  cursor.id = '__cursor';
  cursor.innerHTML =
    '<svg viewBox="0 0 24 24" width="28" height="28"><path d="M5 3l14 8-6.2 1.6L16 19l-2.6 1.2-3.1-6.4L5 18z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  document.body.appendChild(cursor);

  let x = innerWidth * 0.5;
  let y = innerHeight * 0.5;
  const place = (px, py) => (cursor.style.transform = `translate(${px - 5}px, ${py - 3}px)`);
  place(x, y);

  const api = {
    async moveTo(px, py, ms = MOVE_MS) {
      cursor.style.transition = `transform ${ms}ms ${EASE}`;
      place(px, py);
      x = px;
      y = py;
      await sleep(ms);
    },
    async moveToEl(target, ms = MOVE_MS) {
      const el = typeof target === 'string' ? document.querySelector(target) : target;
      if (!el) throw new Error(`overlay: nothing matches ${target}`);
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      await sleep(400);
      const r = el.getBoundingClientRect();
      await api.moveTo(r.left + r.width / 2, r.top + r.height / 2, ms);
    },
    async click({ real = false, zoom = true } = {}) {
      const dot = document.createElement('div');
      dot.className = '__ripple';
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 600);
      if (zoom) {
        const root = document.documentElement;
        root.classList.add('__zoom');
        root.style.transformOrigin = `${x + scrollX}px ${y + scrollY}px`;
        root.style.transform = `scale(${ZOOM})`;
        await sleep(ZOOM_IN_MS);
      }
      if (real) {
        cursor.style.visibility = 'hidden';
        document.elementFromPoint(x, y)?.click();
        cursor.style.visibility = 'visible';
      }
      if (zoom) {
        await sleep(ZOOM_HOLD_MS);
        await api.zoomOut();
      }
    },
    async zoomOut() {
      document.documentElement.style.transform = '';
      await sleep(ZOOM_IN_MS);
    },
    off() {
      cursor.remove();
      style.remove();
      document.documentElement.classList.remove('__zoom');
      document.documentElement.style.transform = '';
      delete window.__demo;
    },
  };
  window.__demo = api;
})();
