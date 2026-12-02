// Ink shapes share a ground-level origin. The caller handles the cat's
// position and facing direction; the drawing stays in its own coordinate space.
window.drawCat = (() => {
  const ink = '#191919';
  const fur = '#303030';
  const paper = '#fafafa';
  const shapes = Object.fromEntries(Object.entries({
    seated: 'M 8,-55 C 1,-54 -6,-48 -10,-38 C -15,-29 -27,-25 -28,-13 C -30,-3 -20,0 -11,-1 L 15,-1 Q 23,-1 20,-5 Q 18,-8 14,-7 C 14,-20 23,-37 19,-50 Z',
    seatedLeg: 'M 3,-38 C 6,-29 5,-17 6,-8 Q 3,-3 6,-1 Q 9,1 17,-1 L 17,-2',
    haunch: 'M -22,-15 C -20,-22 -10,-23 -7,-17 C -4,-11 -8,-7 -14,-5',
    back: 'M -32,-26 C -34,-38 -24,-46 -9,-45 C 4,-44 8,-47 17,-50 L 30,-42 Q 26,-22 16,-19 Q 5,-18 -8,-22 C -17,-24 -26,-15 -32,-26 Z',
    foot: 'M -3,-2 Q -5,5 -4,13 L -6,22 Q -7,25 -4,25 L 2,25 Q 5,25 4,23 L 0,21 L 4,10 L 5,0 Z',
    head: 'M -17,-7 Q -19,-16 -17,-30 Q -16,-33 -14,-30 L -4,-20 Q 4,-22 11,-20 L 19,-31 Q 21,-33 21,-28 L 21,-12 C 23,-8 24,-4 22,1 L 25,1 L 21,5 L 23,6 Q 16,16 5,17 Q -7,17 -15,9 L -19,7 L -16,5 L -21,3 Q -19,-1 -17,-7 Z',
    nearEar: 'M -15,-25 L -8,-18 L -15,-15 Z',
    farEar: 'M 18,-24 L 18,-16 L 14,-18 Z',
    nearEye: 'M -9,-5 C -6,-10 0,-11 3,-5 Q 0,2 -6,-1 Q -8,-2 -9,-5 Z',
    farEye: 'M 9,-6 Q 14,-12 18,-8 Q 18,-2 13,-2 Q 10,-2 9,-6 Z',
    nose: 'M 4,1 Q 7,0 10,0 Q 10,2 7,4 Z',
    grin: 'M -9,-3 Q -4,-10 2,-5 M 10,-5 Q 14,-11 18,-7',
    whiskers: 'M -10,4 Q -18,0 -26,1 M -10,7 Q -21,6 -27,10 M 17,2 Q 23,-3 30,-3 M 17,5 Q 24,3 30,4',
    bib: 'M 2,-41 Q 6,-37 12,-37 L 9,-34 L 11,-34 L 6,-29 L 6,-33 L 3,-32 Z'
  }).map(([key, path]) => [key, new Path2D(path)]));

  return function drawCat(ctx, { walking, stride, happy, blink, look }) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    function fill(shape, color = ink) {
      ctx.fillStyle = color;
      ctx.fill(shapes[shape]);
    }
    function stroke(shape, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke(shapes[shape]);
    }

    // The curled tail tapers into one brush-like tip.
    const flick = Math.sin(stride) * (walking ? 2.5 : 1.2) + happy * 3;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (walking) {
      ctx.moveTo(-28, -29);
      ctx.bezierCurveTo(-48, -37, -38, -63, -50, -60 + flick);
      ctx.quadraticCurveTo(-56, -58 + flick, -53, -54 + flick);
    } else {
      ctx.moveTo(-21, -8);
      ctx.bezierCurveTo(-37, -3, -47, -10, -43, -23);
      ctx.bezierCurveTo(-39, -34, -48 + flick, -35, -49 + flick, -28);
    }
    ctx.stroke();

    function leg(x, phase, color) {
      const sway = Math.sin(phase);
      ctx.save();
      ctx.translate(x, -24 - Math.max(0, -Math.cos(phase)) * 2);
      ctx.rotate(sway * 0.39);
      fill('foot', color);
      ctx.restore();
    }

    if (walking) {
      leg(-19, stride + Math.PI, fur);
      leg(17, stride, fur);
      fill('back');
      leg(-24, stride, ink);
      leg(12, stride + Math.PI, ink);
    } else {
      fill('seated');
      fill('bib', '#c6c6c6');
      stroke('seatedLeg', '#545454', 0.95);
      stroke('haunch', '#484848', 1.05);
    }

    ctx.translate(walking ? 22 : 7, walking ? -48 + Math.cos(2 * stride) : -58);
    ctx.rotate(happy * -0.16 + (walking ? 0.025 * Math.sin(stride) : 0));
    fill('head');
    fill('nearEar', '#636363');
    fill('farEar', '#606060');
    if (happy > 0.18 || blink) {
      stroke('grin', paper, 1.65);
    } else {
      fill('nearEye', paper);
      fill('farEye', paper);
      ctx.fillStyle = ink;
      for (const [x, y] of [[-2.1, -5.1], [14.6, -6.1]]) {
        ctx.beginPath();
        ctx.ellipse(x + look * 1.1, y, 1.5, 3.4, 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    fill('nose', '#a6a6a6');
    stroke('whiskers', '#676767', 0.85);
    ctx.restore();
  };
})();
