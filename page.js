const progressBar = document.querySelector('.progress');
function updateProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  const progress = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
  progressBar.style.transform = 'scaleX(' + progress + ')';
}
window.addEventListener('scroll', updateProgress, { passive: true });
new ResizeObserver(updateProgress).observe(document.body);
updateProgress();

function initCat() {
  const sprite = document.querySelector('.cat-sprite');
  const canvas = sprite.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof drawCat !== 'function') return;
  const home = document.querySelector('.cat-corner');
  const status = document.querySelector('#cat-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let point = homePoint();
  let goal = point;
  let path = [];
  let leap = null;
  let stride = 0;
  let facing = -1;
  let rest = 1;
  let speed = 0;
  let lastTime = 0;
  let pettedUntil = 0;
  let frame = 0;
  let pointer = null;
  let replanning = false;
  let layout = null;
  let atHome = true;

  function homePoint() {
    const r = home.getBoundingClientRect();
    return { x: r.right + scrollX - 43, y: r.bottom + scrollY - 1 };
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function segmentClear(a, b) {
    const samples = Math.ceil(distance(a, b) / 16);
    for (let i = 1; i <= samples; i++) {
      const t = i / samples;
      if (!layout.clearAt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
    }
    return true;
  }

  // Walk along the current line or the destination line. When both paths are
  // obstructed, try the outside margins before crossing behind the text.
  function planRoute(a, b) {
    const routes = [
      [{ x: b.x, y: a.y }, b],
      [{ x: a.x, y: b.y }, b]
    ];
    if (Math.abs(b.y - a.y) > 4 && Math.abs(b.x - a.x) <= Math.abs(b.y - a.y)) {
      routes.unshift([b]);
    }
    for (const margin of [scrollX + 35, scrollX + document.documentElement.clientWidth - 35]) {
      routes.push([{ x: margin, y: a.y }, { x: margin, y: b.y }, b]);
    }
    routes.sort((r, s) => length(r) - length(s));
    function length(route) {
      return route.reduce((sum, p, i) => sum + distance(i ? route[i - 1] : a, p), 0);
    }
    const safe = routes.find(route => route.every((p, i) => segmentClear(i ? route[i - 1] : a, p)));
    const route = safe || [b];
    return route.filter((p, i) => distance(i ? route[i - 1] : a, p) > 1);
  }

  function moveTo(next) {
    if (!next || distance(next, goal) < 2) return;
    atHome = false;
    goal = next;
    replanning = true;
    pettedUntil = 0;
    schedule();
  }

  function stop() {
    pointer = null;
    goal = leap ? leap.end : point;
    path = [];
    replanning = false;
    speed = 0;
    schedule();
  }

  function nearCat(clientX, clientY) {
    const r = sprite.getBoundingClientRect();
    return sprite.style.visibility !== 'hidden' &&
      clientX >= r.left && clientX <= r.right && clientY >= r.top + 8 && clientY <= r.bottom;
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min((now - lastTime) / 1000, 0.045);
    lastTime = now;
    layout ||= measureCatLines();
    if (pointer) {
      const { x, y } = pointer;
      pointer = null;
      const next = layout.destination(x, y);
      if (next) moveTo(next);
      else if (layout.clearAt(point.x, point.y)) stop();
    }

    if (atHome) goal = point = homePoint();
    if (motion.matches) {
      if (Math.abs(goal.x - point.x) > 2) facing = Math.sign(goal.x - point.x);
      point = goal;
      path = [];
      leap = null;
      replanning = false;
    }
    if (replanning && !leap) {
      path = planRoute(point, goal);
      replanning = false;
    }

    const next = path[0];
    let airborne = 0;
    let lift = 0;
    if (!leap && next && Math.abs(next.y - point.y) > 4) {
      // Break a large change of row into short bounds with a landing between them.
      const fraction = Math.min(1, 115 / distance(point, next));
      const end = { x: point.x + (next.x - point.x) * fraction, y: point.y + (next.y - point.y) * fraction };
      leap = { start: point, end, time: now, duration: 200 + 1.35 * distance(point, end) };
      speed = 0;
      if (Math.abs(end.x - point.x) > 2) facing = Math.sign(end.x - point.x);
      if (fraction === 1) path.shift();
    }
    if (leap) {
      const t = Math.min(1, (now - leap.time) / leap.duration);
      point = { x: leap.start.x + (leap.end.x - leap.start.x) * t, y: leap.start.y + (leap.end.y - leap.start.y) * t };
      airborne = Math.sin(Math.PI * t);
      lift = airborne * 11;
      if (t === 1) leap = null;
    } else if (next) {
      const dx = next.x - point.x;
      const remaining = Math.abs(dx);
      const cruise = Math.min(150, 43 + remaining * 0.8);
      speed = Math.min(cruise, speed + dt * 800);
      const step = Math.min(remaining, dt * speed);
      if (remaining > 0.1) facing = Math.sign(dx);
      point = { x: point.x + facing * step, y: point.y };
      stride += step / (6.8 * 0.56);
      if (step >= remaining) { point = next; path.shift(); }
    } else {
      speed = 0;
    }

    const moving = Boolean(leap || path.length || replanning);
    const targetRest = moving ? 0 : 1;
    rest += Math.sign(targetRest - rest) * Math.min(Math.abs(targetRest - rest), dt * 5);
    const happy = now < pettedUntil ? 1 : 0;
    // Keep a low arc under tightly set lines so the ears clear the text above.
    if (lift && !layout.clearAt(point.x, point.y - lift) && layout.clearAt(point.x, point.y)) lift = 0;
    const y = point.y - lift;
    sprite.style.transform = 'translate(' + (point.x - 34) + 'px,' + (y - 57) + 'px)';
    sprite.style.visibility = atHome || layout.clearAt(point.x, y) ? 'visible' : 'hidden';
    ctx.clearRect(0, 0, 68, 58);
    ctx.save();
    ctx.translate(34, 57);
    ctx.scale(facing * 0.56, 0.56);
    drawCat(ctx, { walking: moving, stride, rest, jump: airborne, happy });
    ctx.restore();
    if (happy) {
      ctx.fillStyle = '#333';
      ctx.font = '11px Georgia, serif';
      ctx.fillText('♥', 30 + facing * 15, 12);
    }
    if (moving || rest !== targetRest || happy) schedule();
  }

  function pet() {
    stop();
    pettedUntil = performance.now() + 950;
    status.textContent = '小黑猫抬头蹭了蹭你的手。';
  }

  document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || event.buttons) return;
    if (nearCat(event.clientX, event.clientY)) return;
    pointer = { x: event.clientX, y: event.clientY };
    schedule();
  }, { passive: true });
  document.addEventListener('pointerdown', stop, { passive: true });
  document.addEventListener('click', event => {
    // Never consume navigation, text selection, or a disclosure-row click.
    if (event.target.closest('a, button, summary, input') || !getSelection().isCollapsed) return;
    if (nearCat(event.clientX, event.clientY)) pet();
    else {
      layout ||= measureCatLines();
      moveTo(layout.destination(event.clientX, event.clientY));
    }
  });

  sprite.addEventListener('click', pet);
  sprite.addEventListener('keydown', event => {
    const offsets = { ArrowLeft: [-75, 0], ArrowRight: [75, 0], ArrowUp: [0, -50], ArrowDown: [0, 50] };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    layout ||= measureCatLines();
    moveTo(layout.destination(goal.x - scrollX + offset[0], goal.y - scrollY + offset[1]));
  });

  function invalidateLayout() {
    layout = null;
    if (!atHome) replanning = true;
    schedule();
  }
  function resize() {
    const density = Math.min(devicePixelRatio || 1, 3);
    canvas.width = Math.round(68 * density);
    canvas.height = Math.round(58 * density);
    ctx.setTransform(canvas.width / 68, 0, 0, canvas.height / 58, 0, 0);
    // A narrower viewport may put an old document coordinate outside the page.
    if (point.x > document.documentElement.clientWidth - 34 || goal.x > document.documentElement.clientWidth - 34) {
      stop();
      leap = null;
      atHome = true;
    }
    invalidateLayout();
  }
  window.addEventListener('resize', resize);
  window.addEventListener('scroll', invalidateLayout, { passive: true });
  document.addEventListener('toggle', invalidateLayout, true);
  document.fonts.ready.then(invalidateLayout);
  new ResizeObserver(invalidateLayout).observe(document.body);
  motion.addEventListener('change', schedule);
  sprite.hidden = false;
  resize();
}
initCat();
