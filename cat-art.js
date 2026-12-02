// Coordinates are relative to the ground between the paws, facing right.
window.drawCat = (() => {
  const seated = new Path2D(`
    M 3 -58
    C 3 -48 -3 -44 -10 -37
    C -19 -29 -28 -21 -27 -12
    C -27 -4 -21 0 -14 0
    L 0 0 Q 5 0 3 -3 Q 2 -5 -2 -5
    C 4 -10 5 -17 6 -24
    C 8 -16 9 -9 9 -4 Q 8 0 13 0
    L 23 0 Q 26 -1 24 -3 Q 22 -6 18 -6
    C 16 -16 15 -24 17 -31
    C 19 -40 22 -47 19 -55
    L 16 -61 Z`);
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
    M -11 4
    C -16 0 -15 -7 -13 -12
    Q -13 -18 -15 -26 Q -15 -28 -13 -27
    L -3 -18 Q 1 -20 5 -19
    L 12 -26 Q 14 -27 13 -24 L 12 -15
    Q 17 -12 17 -8 Q 18 -5 23 -3
    Q 24 -2 21 0 Q 21 3 17 4
    Q 15 8 9 8 C 5 8 5 14 3 15
    L -9 12 Z`);
  const restingTail = new Path2D(`
    M -17 -16 C -25 -8 -33 -4 -43 -6
    C -50 -7 -52 -11 -51 -15
    Q -50 -19 -52 -19
    C -57 -19 -58 -10 -53 -5
    C -47 2 -32 2 -21 -1 Q -14 -4 -11 -10 Z`);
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
      ctx.translate(12, -58);
    }
    ctx.rotate(-0.12 - happy * 0.22 - look * 0.06);
    ctx.fill(head);
    ctx.restore();
  };
})();
