const progressBar = document.querySelector('.progress');

function updateProgress() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  const progress = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
  progressBar.style.transform = 'scaleX(' + progress + ')';
}

window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
new ResizeObserver(updateProgress).observe(document.body);
updateProgress();

function initCat() {
  const corner = document.querySelector('.cat-corner');
  const yard = corner.querySelector('.cat-yard');
  const canvas = yard.querySelector('canvas');
  const context = canvas.getContext('2d');
  if (!context || typeof drawCat !== 'function' || typeof drawChibiCat !== 'function') return;
  corner.hidden = false;

  const status = corner.querySelector('[role="status"]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const width = 240;
  const height = 74;
  const floor = 68;
  const catScale = 0.68;
  let x = 176;
  let target = x;
  let facing = -1;
  let stride = 0;
  let pointerX = null;
  let affectionEnds = 0;
  let lastTime = 0;
  let frame = 0;
  let destinationVisible = false;

  const stylePicker = corner.querySelector('.cat-styles');
  const preferenceKey = 'yi-nai.cat-style';
  let catStyle = 'chibi';
  try {
    if (localStorage.getItem(preferenceKey) === 'silhouette') catStyle = 'silhouette';
  } catch { /* Storage is optional for switching styles. */ }
  stylePicker.querySelector('input[value="' + catStyle + '"]').checked = true;
  stylePicker.addEventListener('change', event => {
    catStyle = event.target.value;
    try {
      localStorage.setItem(preferenceKey, catStyle);
    } catch { /* Keep the selection for this visit when storage is unavailable. */ }
    requestDraw();
  });

  function heart(px, py) {
    context.save();
    context.translate(px, py);
    context.scale(0.58, 0.58);
    context.beginPath();
    context.moveTo(0, 3);
    context.bezierCurveTo(-13, -5, -6, -12, 0, -6);
    context.bezierCurveTo(6, -12, 13, -5, 0, 3);
    context.fillStyle = '#444';
    context.fill();
    context.restore();
  }

  function draw(now) {
    frame = 0;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const distance = target - x;
    if (distance) {
      const step = motion.matches ? Math.abs(distance) : Math.min(Math.abs(distance), dt * 65);
      x += Math.sign(distance) * step;
      if (Math.abs(target - x) < 0.1) x = target;
      stride += step / (6.5 * catScale);
    }
    const walking = x !== target;
    const happy = now < affectionEnds;
    context.clearRect(0, 0, width, height);
    context.strokeStyle = '#cecece';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(10, floor + 1);
    context.lineTo(width - 10, floor + 1);
    context.stroke();
    if (walking && destinationVisible) {
      context.beginPath();
      context.ellipse(target, floor, 5, 2, 0, 0, Math.PI * 2);
      context.strokeStyle = '#777';
      context.stroke();
    }
    context.fillStyle = '#eeeeee';
    context.beginPath();
    context.ellipse(x, floor, walking ? 25 : 19, 1.4, 0, 0, Math.PI * 2);
    context.fill();
    context.save();
    context.translate(x, floor);
    context.scale(facing * catScale, catScale);
    const look = pointerX === null ? 0 : Math.max(-1, Math.min(1, (pointerX - x) / 50)) * facing;
    const paintCat = catStyle === 'chibi' ? drawChibiCat : drawCat;
    paintCat(context, { walking, stride, happy: happy ? 1 : 0, look });
    context.restore();
    if (happy) {
      const lift = motion.matches ? 2 : 5 * (1 - (affectionEnds - now) / 1150);
      heart(x + facing * 21, floor - 49 - lift);
    }
    if (walking || happy) requestDraw();
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const scale = canvas.clientWidth / width * Math.min(devicePixelRatio || 1, 3);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    requestDraw();
  }

  function walkTo(position) {
    target = Math.max(43, Math.min(width - 43, position));
    if (target !== x) facing = Math.sign(target - x);
    affectionEnds = 0;
    destinationVisible = true;
    requestDraw();
  }

  function pet() {
    target = x;
    affectionEnds = performance.now() + 1150;
    status.textContent = '小黑猫仰起头，蹭了蹭你的手。';
    requestDraw();
  }

  // One short stroll introduces the interaction, then the cat waits for input.
  const greeting = setTimeout(() => {
    if (!motion.matches && !document.hidden && yard.getBoundingClientRect().bottom > 0) {
      walkTo(x - 39);
      destinationVisible = false;
    }
  }, 2200);

  yard.addEventListener('click', event => {
    clearTimeout(greeting);
    if (event.detail === 0) return pet();
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * width / rect.width;
    const py = (event.clientY - rect.top) * height / rect.height;
    // Allow room around the small silhouette for a fingertip on narrow screens.
    const touchPadding = 9 * width / rect.width;
    const reach = 60 * catScale + touchPadding;
    if (Math.abs(px - x) <= reach && py >= floor - 66 * catScale - touchPadding) return pet();
    status.textContent = '';
    walkTo(px);
  });

  yard.addEventListener('keydown', event => {
    clearTimeout(greeting);
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const right = event.key === 'ArrowRight';
    walkTo(target + (right ? 65 : -65));
    status.textContent = right ? '小黑猫往右走。' : '小黑猫往左走。';
  });

  yard.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) * width / rect.width;
    requestDraw();
  });
  yard.addEventListener('pointerleave', () => {
    pointerX = null;
    requestDraw();
  });
  motion.addEventListener('change', requestDraw);
  new ResizeObserver(resize).observe(yard);
  resize();
}

initCat();
