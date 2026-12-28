(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== Deretan karya melengkung ===== */
  const rail = document.getElementById('rail');
  const caption = document.getElementById('caption');
  const capText = document.getElementById('capText');
  const pause = document.getElementById('pause');

  if (rail && caption) {
    // Satu salinan tambahan supaya deretannya tidak pernah putus.
    [...rail.children].forEach(li => {
      const copy = li.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelector('a').tabIndex = -1;
      rail.appendChild(copy);
    });
    rail.classList.add('is-live');
    caption.hidden = false;

    const GAP = 22, SPEED = 38;
    const cards = [...rail.children].map(el => ({ el, a: el.querySelector('a'), w: 0, at: 0 }));
    cards.forEach(c => { c.a.draggable = false; });

    let total = 1, half = 1, offset = 0, velocity = 0, target = null;
    let dragging = false, moved = 0, lastX = 0, lastT = 0, hover = false, focused = false;
    let stopped = calm, seen = true, now = null, prev = 0;

    const measure = () => {
      const old = total;
      half = rail.clientWidth / 2;
      let x = 0;
      cards.forEach(c => { c.w = c.el.offsetWidth; c.at = x + c.w / 2; x += c.w + GAP; });
      total = x;
      offset = old > 1 ? offset * total / old : -cards[0].at;
      draw();
    };

    const wrap = v => ((v + total / 2) % total + total) % total - total / 2;

    const setCaption = c => {
      if (c.a.dataset.name === now) return;
      now = c.a.dataset.name;
      const name = document.createElement('b');
      name.textContent = now;
      capText.replaceChildren(name, ' ' + c.a.dataset.kind);
      capText.classList.remove('swap');
      void capText.offsetWidth;
      capText.classList.add('swap');
    };

    const draw = () => {
      let near = null, best = Infinity;
      cards.forEach(c => {
        const x = wrap(c.at + offset);
        const visible = Math.abs(x) < half + c.w;
        c.el.style.visibility = visible ? 'visible' : 'hidden';
        if (!visible) return;
        const q = Math.max(-1.5, Math.min(1.5, x / Math.max(half, 420)));
        c.el.style.transform =
          `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, 0, ${(q * q * 210).toFixed(2)}px) rotateY(${(-q * 36).toFixed(3)}deg)`;
        if (Math.abs(x) < best) { best = Math.abs(x); near = c; }
      });
      if (near) setCaption(near);
    };

    const tick = t => {
      const dt = Math.min(.05, (t - prev) / 1000 || 0);
      prev = t;
      if (seen && !dragging) {
        if (target !== null) {
          const gap = target - offset;
          offset += gap * (calm ? 1 : 1 - Math.pow(.0008, dt));
          if (Math.abs(gap) < .4) target = null;
        } else {
          offset += velocity * dt;
          velocity *= Math.pow(.06, dt);
          if (Math.abs(velocity) < 4) velocity = 0;
          if (!stopped && !hover && !focused && !velocity) offset -= SPEED * dt;
        }
        draw();
      }
      requestAnimationFrame(tick);
    };

    rail.addEventListener('pointerdown', e => {
      if (e.button) return;
      dragging = true; moved = 0; velocity = 0; target = null;
      lastX = e.clientX; lastT = e.timeStamp;
    });
    addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dt = Math.max(1, e.timeStamp - lastT);
      moved += Math.abs(dx);
      if (moved > 6) rail.classList.add('is-drag');
      offset += dx;
      velocity = velocity * .6 + (dx / dt * 1000) * .4;
      lastX = e.clientX; lastT = e.timeStamp;
      draw();
    });
    const drop = e => {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove('is-drag');
      if (calm || e.timeStamp - lastT > 90) velocity = 0;
      velocity = Math.max(-2400, Math.min(2400, velocity));
    };
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
    rail.addEventListener('click', e => { if (moved > 6) e.preventDefault(); }, true);

    if (matchMedia('(hover: hover)').matches) {
      rail.addEventListener('pointerenter', () => { hover = true; });
      rail.addEventListener('pointerleave', () => { hover = false; });
    }
    rail.addEventListener('focusin', e => {
      const c = cards.find(c => c.a === e.target);
      if (!c || !c.a.matches(':focus-visible')) return;
      focused = true; velocity = 0;
      target = offset - wrap(c.at + offset);
    });
    rail.addEventListener('focusout', () => { focused = false; });

    const setStopped = v => {
      stopped = v;
      pause.setAttribute('aria-pressed', String(v));
      pause.querySelector('span').textContent = v ? 'Jalankan' : 'Jeda';
    };
    pause.addEventListener('click', () => setStopped(!stopped));
    setStopped(stopped);

    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(rail);
    new ResizeObserver(measure).observe(rail);
    measure();
    requestAnimationFrame(tick);
  }

  /* ===== Teks "Tentang" yang menyala saat digulir ===== */
  const fill = document.getElementById('fill');
  if (fill && !calm) {
    const words = fill.textContent.trim().split(/\s+/).map(w => {
      const i = document.createElement('i');
      i.textContent = w;
      return i;
    });
    fill.replaceChildren(...words.flatMap((w, n) => n ? [' ', w] : [w]));
    let queued = false;
    const light = () => {
      queued = false;
      const r = fill.getBoundingClientRect(), vh = innerHeight;
      const p = (vh * .88 - r.top) / (r.height + vh * .3);
      words.forEach((w, n) => w.classList.toggle('dim', n / words.length > p));
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(light); } }, { passive: true });
    addEventListener('resize', light);
    light();
  }

  /* ===== Salin email ===== */
  const copy = document.getElementById('copy');
  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('firdaus080620@gmail.com');
      copy.textContent = 'Email tersalin';
    } catch {
      copy.textContent = 'Tekan lama emailnya';
    }
    setTimeout(() => { copy.textContent = 'Salin email'; }, 2200);
  });
})();
