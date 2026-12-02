const canvas = document.querySelector('.surface');
const context = canvas.getContext('2d');
const progressBar = document.querySelector('.progress');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let frame = 0;
let previousDrawing = '';

// Parallel cross-sections of a curved surface. Paint from back to front so
// each nearer section can hide the lines behind its crest.
function drawSurface(tilt) {
  if (!context) return;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const density = Math.min(window.devicePixelRatio || 1, 3);
  const drawing = [width, height, density, tilt].join(',');
  if (drawing === previousDrawing || !width || !height) return;
  previousDrawing = drawing;

  const pixelWidth = Math.round(width * density);
  const pixelHeight = Math.round(height * density);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  context.setTransform(pixelWidth / 480, 0, 0, pixelHeight / 320, 0, 0);
  context.clearRect(0, 0, 480, 320);
  context.fillStyle = '#fff';
  context.strokeStyle = '#383838';
  context.lineWidth = 1.05;

  const shear = 64 + tilt * 12;
  for (let row = 0; row <= 48; row++) {
    const y = row / 24 - 1;
    context.beginPath();
    for (let column = 0; column <= 90; column++) {
      const x = column / 45 - 1;
      const ridge = Math.exp(-4.8 * (x + 0.18 * y) ** 2 - 3.3 * (y + 0.1) ** 2);
      const shoulder = Math.exp(-10 * (x - 0.54) ** 2 - 7 * (y - 0.33) ** 2);
      const px = 240 + 149 * x - shear * y;
      const py = 203 + 35 * x + 52 * y - 150 * ridge - 43 * shoulder;
      if (column === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.stroke();
    context.lineTo(389 - shear * y, 320);
    context.lineTo(91 - shear * y, 320);
    context.closePath();
    context.fill();
  }
}

function render() {
  frame = 0;
  const range = document.documentElement.scrollHeight - window.innerHeight;
  const progress = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
  progressBar.style.transform = 'scaleX(' + progress + ')';
  drawSurface(reducedMotion.matches ? 0 : Math.round(progress * 120) / 120);
}

function scheduleRender() {
  if (!frame) frame = requestAnimationFrame(render);
}

window.addEventListener('scroll', scheduleRender, { passive: true });
window.addEventListener('resize', scheduleRender);
reducedMotion.addEventListener('change', scheduleRender);
new ResizeObserver(scheduleRender).observe(document.body);
render();
