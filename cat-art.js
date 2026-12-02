// The origin is between the paws at ground level; poses face right.
window.drawCat = (() => {
  const turn = Math.PI * 2;
  const mix = (a, b, t) => a + (b - a) * t;
  const head = new Path2D(`
    M -7 15
    C -14 13 -20 8 -20 0
    C -21 -5 -20 -10 -17 -14
    C -18 -18 -19 -23 -16 -24
    C -13 -25 -9 -20 -6 -18
    C -3 -19 2 -19 5 -18
    C 8 -20 11 -24 14 -23
    C 17 -22 16 -17 15 -14
    C 19 -11 21 -8 21 -5
    C 21 -2 24 -2 24 1
    C 24 6 19 10 14 11
    C 10 12 9 14 7 16
    C 3 18 -3 18 -7 15 Z`);

  function paw(ctx, hipX, hipY, phase, hind, rest, jump, far) {
    // The planted paw travels backward at constant speed relative to the body.
    // During swing it returns heel-first, then lowers the toes for contact.
    const cycle = ((phase / turn) % 1 + 1) % 1;
    const planted = cycle < 0.6;
    const swing = (cycle - 0.6) / 0.4;
    const travel = planted ? 13 - 26 * cycle / 0.6 : -13 * Math.cos(Math.PI * swing);
    const lift = planted ? 0 : 7 * Math.sin(Math.PI * swing) ** 1.3;
    const seatedX = hind ? -8 : 22;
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
    const shoulderX = pose(15, 16);
    const shoulderY = pose(-30, -36) - bob;
    ctx.save();
    ctx.fillStyle = '#000';

    // In repose the tail rises behind the haunch, with room inside its S curve.
    const tipY = pose(-58, -46) + ripple * 3 - happy * 3;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = pose(5, 6.5);
    ctx.beginPath();
    ctx.moveTo(hipX - 4, hipY + 8);
    ctx.bezierCurveTo(pose(-44, -37), pose(-26, -1),
                      pose(-42, -53), pose(-42, -10), pose(-47, -46), tipY + pose(7, 19));
    ctx.bezierCurveTo(pose(-49, -39), tipY + pose(-3, 6),
                      pose(-54, -53), tipY + pose(-6, 5), pose(-56, -44), tipY - 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hipX - 4, hipY + 5);
    ctx.bezierCurveTo(pose(-39, -32), pose(-31, -4),
                      pose(-42, -49), pose(-36, -10), pose(-47, -46), tipY + pose(7, 19));
    ctx.bezierCurveTo(pose(-41, -55), pose(-30, -9),
                      pose(-40, -34), pose(-26, 3), hipX, hipY + 14);
    ctx.fill();

    paw(ctx, hipX + 2, hipY, stride + Math.PI, true, sit, jump, true);
    paw(ctx, shoulderX + 2, shoulderY, stride + Math.PI * 0.48, false, sit, jump, true);
    paw(ctx, hipX - 2, hipY, stride, true, sit, jump, false);
    paw(ctx, shoulderX - 1, shoulderY, stride + Math.PI * 1.48, false, sit, jump, false);

    const neckX = pose(22, 19);
    const neckY = pose(-39, -47) - bob;
    ctx.beginPath();
    ctx.moveTo(neckX + 7, neckY - 2);
    // Under the chest, the belly and haunch form one soft, unbroken curve.
    ctx.bezierCurveTo(pose(31, 26), pose(-27, -34), pose(24, 21), pose(-18, -22),
                      pose(12, 14), pose(-18, -19));
    ctx.bezierCurveTo(pose(4, 7), pose(-15, -18), pose(-7, 9), pose(-15, 0),
                      pose(-17, -12), pose(-18, -1));
    ctx.bezierCurveTo(pose(-28, -29), pose(-18, 0), pose(-35, -33), pose(-24, -12),
                      pose(-33, -26), pose(-34, -25));
    ctx.bezierCurveTo(pose(-32, -22), pose(-45, -34) + bob,
                      pose(-21, -12), pose(-49, -38) + bob, pose(-12, -2), pose(-49, -42));
    ctx.bezierCurveTo(pose(-1, 5), pose(-50, -45), neckX - 8, neckY - 8,
                      neckX + 2, neckY - 10);
    ctx.closePath();
    ctx.fill();

    ctx.translate(neckX, neckY);
    ctx.scale(pose(1, 0.81), pose(1, 0.74));
    ctx.rotate(pose(0.075, 0.045) - happy * 0.23 - look * 0.045 - jump * 0.08);
    ctx.fill(head);
    ctx.restore();
  };
})();
