// Folded paper on a drafting grid, drawn in a fixed design coordinate system.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
function draw() {
  const {width, height} = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const scale = Math.min(width / 490, height / 335);
  ctx.setTransform(scale * ratio, 0, 0, scale * ratio, width * ratio / 2, height * ratio / 2);
  ctx.strokeStyle = '#99aacf';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(-244, 90);
  ctx.bezierCurveTo(-170, 44, -114, 145, -147, 123);
  ctx.bezierCurveTo(-195, 92, -148, 58, -80, 64);
  ctx.stroke();
  ctx.setLineDash([]);
  function face(points, color) {
    ctx.beginPath();
    points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  const nose = [183,-115];
  face([[-169,6], nose, [-49,48]], '#88a4ff');
  face([[-49,48], nose, [-29,108]], '#2648bd');
  face([[-29,108], nose, [1,62]], '#132f8e');
  face([[-15,47], nose, [95,98]], '#4269ed');
  face([[-15,47], nose, [1,53]], '#6687fb');
}
new ResizeObserver(draw).observe(canvas);
