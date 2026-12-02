// Coordinates are relative to the ground between the paws, facing right.
window.drawCat = (() => {
  const seated = new Path2D(`
    M -4 -41
    C -12 -42 -20 -38 -26 -31
    C -32 -23 -36 -11 -29 -5
    C -25 -1 -18 0 -9 0
    L 14 0 Q 19 0 19 -3 Q 19 -5 14 -5
    C 17 -8 20 -10 22 -14
    Q 25 -21 22 -28 L 16 -40
    C 10 -40 4 -40 -4 -41 Z`);
  const torso = new Path2D(`
    M -32 -31
    C -30 -45 -19 -48 -5 -46
    C 6 -44 13 -46 22 -52
    L 32 -43
    C 27 -38 27 -30 19 -25
    C 11 -19 -1 -23 -10 -25
    C -18 -26 -23 -18 -29 -20
    Q -35 -23 -32 -31 Z`);
  const head = new Path2D(`
    M -12 5
    Q -17 0 -16 -9
    Q -17 -16 -16 -24 Q -16 -26 -14 -25
    L -5 -17 Q 0 -19 6 -18
    L 14 -24 Q 16 -25 15 -22 L 14 -13
    Q 18 -10 18 -6 Q 19 -3 22 -2
    Q 23 0 20 2 Q 18 7 12 8
    Q 7 9 5 14 L -8 12 Z`);
  const restingTail = new Path2D(`
    M -19 -16 C -32 -5 -41 -5 -48 -10
    C -53 -14 -54 -21 -51 -26
    Q -48 -31 -51 -32
    C -58 -32 -61 -20 -58 -12
    C -54 0 -39 2 -25 -2 Q -16 -4 -12 -9 Z`);
  const foreleg = new Path2D(`
    M -4 -2 Q -2 8 -2 16 L -2 22
    Q -3 25 1 25 L 6 25 Q 8 24 6 22 L 3 20
    L 4 11 Q 4 5 5 -2 Z`);
  const hindleg = new Path2D(`
    M -6 -4 C -6 2 -4 7 -1 10
    L -6 18 L -7 22 Q -8 25 -4 25
    L 1 25 Q 3 24 1 22 L -2 21
    L 5 12 Q 6 9 4 5 L 4 -3 Z`);

  return function drawCat(ctx, { walking, stride, happy, look }) {
    ctx.save();
    ctx.fillStyle = '#000';
    if (walking) {
      const sway = 3 * Math.sin(stride);
      ctx.beginPath();
      ctx.moveTo(-28, -31);
      ctx.bezierCurveTo(-43, -33, -44, -47, -45, -54 + sway);
      ctx.bezierCurveTo(-46, -65 + sway, -52, -68 + sway, -54, -62 + sway);
      ctx.bezierCurveTo(-55, -60 + sway, -58, -61 + sway, -57, -65 + sway);
      ctx.bezierCurveTo(-53, -77 + sway, -42, -70 + sway, -40, -57 + sway);
      ctx.bezierCurveTo(-38, -45, -35, -42, -26, -40);
      ctx.fill();

      function step(shape, hip, phase) {
        ctx.save();
        ctx.translate(hip, -25 - 2 * Math.max(0, Math.cos(phase)));
        ctx.rotate(0.43 * Math.sin(phase));
        ctx.fill(shape);
        ctx.restore();
      }
      step(hindleg, -23, stride);
      step(hindleg, -21, stride + Math.PI);
      step(foreleg, 15, stride + Math.PI);
      step(foreleg, 19, stride);
      ctx.fill(torso);
      ctx.translate(27, -49 + Math.cos(2 * stride));
    } else {
      ctx.fill(restingTail);
      ctx.fill(seated);
      ctx.translate(12, -39);
    }
    ctx.rotate(-0.12 - happy * 0.22 - look * 0.06);
    ctx.fill(head);
    ctx.restore();
  };
})();

// A front-facing kitten. The short body leaves most of the silhouette to the face.
window.drawChibiCat = (() => {
  const face = new Path2D(`
    M -28 -4 C -29 -10 -27 -15 -26 -18
    C -28 -27 -27 -33 -24 -33 Q -20 -34 -12 -25
    Q 0 -29 12 -25 Q 19 -32 23 -32
    C 27 -32 27 -25 26 -17 Q 29 -11 29 -4
    C 32 7 23 15 10 17 Q 0 19 -12 17
    C -23 15 -31 10 -28 -4 Z`);
  const tummy = new Path2D('M -18 -25 Q 0 -32 17 -24 Q 23 -19 23 -10 Q 23 -2 15 -2 L -16 -2 Q -27 -4 -24 -13 Q -23 -20 -18 -25 Z');
  const smile = new Path2D('M -5 5 Q -3 9 0 5 Q 3 9 5 5');
  const pleasedEyes = new Path2D('M -17 -3 Q -13 -10 -8 -4 M 8 -4 Q 13 -10 17 -3');
  const blush = new Path2D('M -22 1 l -1 3 M -18 2 l -1 3 M 19 2 l -1 3 M 23 1 l -1 3');
  const ink = '#151515';

  return function drawChibiCat(ctx, { walking, stride, happy, look }) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const step = walking ? Math.sin(stride) : 0;
    const lift = walking ? Math.abs(step) * 2 : 0;
    function oval(x, y, rx, ry, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
      ctx.fill();
    }

    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-16, -8);
    ctx.bezierCurveTo(-28, -6, -37, -15, -34, -23 + step * 3);
    ctx.quadraticCurveTo(-32, -29 + step * 3, -29, -24 + step * 3);
    ctx.stroke();
    oval(-10 - step * 3, -3 - Math.max(0, step) * 3, 7, 3.5, ink);
    oval(10 + step * 3, -3 + Math.min(0, step) * 3, 7, 3.5, ink);
    ctx.translate(0, -lift);
    ctx.fillStyle = ink;
    ctx.fill(tummy);

    ctx.translate(1 + (walking ? 3 : 0), -31);
    ctx.rotate(happy ? -0.13 : look * 0.045 + step * 0.035);
    ctx.fill(face);
    if (happy) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5;
      ctx.stroke(pleasedEyes);
    } else {
      for (const eye of [-12, 12]) {
        oval(eye, -4, 6.6, 7.6, '#fff');
        const pupil = eye * 0.91 + look * 1.3;
        oval(pupil, -3.8, 4.7, 6.2, ink);
        oval(pupil - 1.5, -6.8, 1.8, 1.8, '#fff');
      }
    }
    oval(0, 1.8, 2, 1.45, '#ddd');
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1.25;
    ctx.stroke(smile);
    ctx.strokeStyle = '#999';
    ctx.lineWidth = 1.5;
    ctx.stroke(blush);
    ctx.restore();
  };
})();
