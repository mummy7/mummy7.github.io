// The origin is between the paws at ground level; poses face right.
window.drawCat = (() => {
  const turn = Math.PI * 2;
  const mix = (a, b, t) => a + (b - a) * t;
  const head = new Path2D(`
    M -8 9
    C -15 6 -18 -1 -16 -9
    Q -17 -16 -16 -22 Q -16 -24 -14 -23
    L -6 -17 Q -1 -19 4 -18
    Q 9 -22 13 -25 Q 15 -26 15 -23
    L 14 -14 Q 19 -10 19 -6
    Q 20 -3 24 -2 Q 26 -1 23 1
    Q 23 3 20 4 Q 19 7 13 8
    Q 8 9 8 14 L -6 15 Z`);

  function paw(ctx, hipX, hipY, phase, hind, rest, jump, far) {
    // The planted paw travels backward at constant speed relative to the body.
    // During swing it returns heel-first, then lowers the toes for contact.
    const cycle = ((phase / turn) % 1 + 1) % 1;
    const planted = cycle < 0.6;
    const swing = (cycle - 0.6) / 0.4;
    const travel = planted ? 13 - 26 * cycle / 0.6 : -13 * Math.cos(Math.PI * swing);
    const lift = planted ? 0 : 7 * Math.sin(Math.PI * swing) ** 1.3;
    const seatedX = hind ? -9 : 12;
    const tipX = mix(mix(hipX + travel, seatedX + (far ? 3 : 0), rest),
                     hipX + (hind ? 10 : 8), jump);
    const tipY = mix(-lift * (1 - rest), -12, jump);
    const bend = hind ? -5 : -2;
    const hockX = mix(hipX, tipX, 0.7) + bend;
    const hockY = mix(hipY, tipY, 0.66);
    const kneeX = hind ? hipX + 9 : hipX - 2;
    const kneeY = mix(hipY, hockY, 0.6);
    const thigh = hind ? 8 : 5;

    ctx.beginPath();
    ctx.moveTo(hipX - thigh, hipY - 2);
    ctx.quadraticCurveTo(hipX - thigh, kneeY, hockX - 3, hockY);
    ctx.quadraticCurveTo(hockX - 2, hockY + 5, tipX - 3, tipY - 3);
    ctx.quadraticCurveTo(tipX - 4, tipY, tipX, tipY);
    ctx.lineTo(tipX + 4, tipY);
    ctx.quadraticCurveTo(tipX + 7, tipY, tipX + 5, tipY - 2.5);
    ctx.quadraticCurveTo(tipX + 4, tipY - 4, tipX + 1, tipY - 4);
    ctx.lineTo(hockX + 2, hockY);
    ctx.quadraticCurveTo(kneeX + 5, kneeY, hipX + thigh, hipY);
    ctx.closePath();
    ctx.fill();
  }

  return function drawCat(ctx, {
    walking = false, stride = 0, happy = 0, look = 0, jump = 0,
    rest = walking || jump ? 0 : 1
  } = {}) {
    const sit = rest * (1 - jump);
    const pose = (walk, seated) => mix(walk, seated, sit);
    const ripple = (1 - sit) * Math.sin(stride);
    const bob = (1 - sit) * Math.cos(2 * stride) * 0.85;
    const hipX = pose(-20, -15);
    const hipY = pose(-28, -17) + bob;
    const shoulderX = pose(15, 11);
    const shoulderY = pose(-30, -32) - bob;
    ctx.save();
    ctx.fillStyle = '#000';

    // Taper the sweep into a small hooked tip, visible even at thumbnail size.
    const tipY = pose(-58, -21) + ripple * 3 - happy * 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(hipX - 4, hipY + 8);
    ctx.bezierCurveTo(pose(-44, -39), pose(-26, 4),
                      pose(-42, -54), pose(-42, -4), pose(-47, -51), tipY + 7);
    ctx.bezierCurveTo(pose(-49, -50), tipY - 3,
                      pose(-54, -44), tipY - 6, pose(-56, -43), tipY - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hipX - 4, hipY + 5);
    ctx.bezierCurveTo(pose(-39, -29), pose(-31, -2),
                      pose(-42, -49), pose(-36, -2), pose(-47, -51), tipY + 7);
    ctx.bezierCurveTo(pose(-41, -51), pose(-30, -1),
                      pose(-40, -30), pose(-26, 5), hipX, hipY + 14);
    ctx.fill();

    paw(ctx, hipX + 2, hipY, stride + Math.PI, true, sit, jump, true);
    paw(ctx, shoulderX + 2, shoulderY, stride + Math.PI * 0.48, false, sit, jump, true);
    paw(ctx, hipX - 2, hipY, stride, true, sit, jump, false);
    paw(ctx, shoulderX - 1, shoulderY, stride + Math.PI * 1.48, false, sit, jump, false);

    const neckX = pose(23, 11);
    const neckY = pose(-39, -40) - bob;
    ctx.beginPath();
    ctx.moveTo(neckX + 7, neckY + 1);
    ctx.bezierCurveTo(shoulderX + 13, shoulderY + 1, shoulderX + 7,
                      pose(-20, -15), shoulderX + 1, pose(-20, -13));
    ctx.bezierCurveTo(pose(3, 5), pose(-16, -6), pose(-4, 1),
                      pose(-24, -1), pose(-13, -9), pose(-23, -1));
    ctx.bezierCurveTo(pose(-22, -31), pose(-20, 1), pose(-35, -35),
                      hipY + 9, hipX - 10, hipY - 2);
    ctx.bezierCurveTo(hipX - 7, pose(-47, -35) + bob,
                      pose(-14, -13), pose(-45, -36) + bob, pose(-3, -5), pose(-43, -39));
    ctx.bezierCurveTo(pose(6, 0), pose(-42, -42), neckX - 9,
                      neckY - 7, neckX, neckY - 8);
    ctx.closePath();
    ctx.fill();

    ctx.translate(neckX, neckY);
    ctx.rotate(pose(0.075, -0.09) - happy * 0.23 - look * 0.045 - jump * 0.08);
    ctx.fill(head);
    ctx.restore();
  };
})();
