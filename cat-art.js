// Original animation studies the profile of Karen Arnold's "Cat Walking Black
// Silhouette": https://www.publicdomainpictures.net/en/view-image.php?image=191485
// Coordinates below face left. The page renderer expects a right-facing pose.
window.drawCat = (() => {
  const mix = (a, b, t) => a + (b - a) * t;

  // Each row is a cubic segment. Corresponding points describe the same
  // joint or contour in every pose, including the pads at the end of a paw.
  const foreReach = [
    [158, 187], [165, 185, 191, 190, 207, 214],
    [204, 228, 189, 235, 176, 237], [161, 243, 149, 258, 135, 264],
    [121, 273, 113, 286, 102, 289], [95, 291, 87, 285, 91, 279],
    [93, 275, 99, 276, 104, 272], [119, 258, 139, 240, 144, 229],
    [148, 217, 144, 205, 150, 195]
  ];
  const foreTrail = [
    [183, 186], [203, 183, 229, 190, 243, 210],
    [241, 225, 241, 236, 245, 248], [249, 261, 253, 277, 247, 284],
    [245, 288, 239, 289, 232, 289], [225, 290, 223, 285, 227, 281],
    [229, 278, 232, 278, 234, 276], [232, 265, 227, 249, 223, 242],
    [214, 234, 200, 230, 187, 226]
  ];
  const foreSit = [
    [198, 155], [211, 151, 226, 160, 225, 178],
    [217, 194, 208, 208, 206, 226], [204, 244, 200, 262, 198, 275],
    [197, 283, 193, 289, 185, 289], [178, 290, 171, 287, 173, 282],
    [175, 277, 182, 277, 185, 273], [187, 255, 189, 241, 189, 223],
    [187, 202, 190, 178, 192, 166]
  ];
  const hindReach = [
    [285, 185], [304, 174, 344, 177, 357, 194],
    [365, 216, 350, 232, 357, 246], [363, 253, 362, 258, 357, 264],
    [346, 277, 337, 287, 322, 289], [313, 291, 303, 289, 306, 282],
    [307, 277, 313, 275, 319, 276], [325, 271, 334, 265, 335, 260],
    [332, 252, 321, 242, 309, 234]
  ];
  const hindTrail = [
    [325, 172], [352, 160, 374, 160, 381, 179],
    [386, 201, 393, 206, 405, 212], [416, 215, 418, 231, 422, 242],
    [429, 255, 437, 267, 433, 277], [432, 283, 423, 282, 420, 276],
    [417, 269, 416, 260, 411, 254], [406, 244, 400, 240, 390, 238],
    [374, 234, 359, 234, 347, 220]
  ];
  const hindSit = [
    [251, 207], [281, 180, 312, 204, 315, 231],
    [318, 250, 310, 264, 301, 272], [291, 281, 277, 285, 262, 287],
    [249, 289, 240, 289, 233, 289], [225, 289, 221, 286, 224, 281],
    [227, 276, 234, 276, 240, 274], [247, 270, 253, 261, 253, 253],
    [252, 241, 246, 232, 240, 228]
  ];

  const longBack = [
    [166, 153], [182, 156, 185, 148, 198, 147],
    [211, 144, 219, 151, 231, 147], [268, 135, 290, 139, 319, 141],
    [342, 143, 350, 126, 362, 137], [373, 144, 363, 151, 371, 162],
    [395, 186, 379, 221, 356, 229], [332, 240, 312, 235, 294, 231],
    [271, 226, 254, 228, 237, 224], [219, 224, 202, 231, 185, 232],
    [158, 237, 146, 219, 146, 200], [146, 188, 154, 166, 166, 153]
  ];
  const tuckedBack = [
    [195, 104], [205, 106, 212, 111, 221, 117],
    [228, 122, 235, 132, 243, 140], [256, 154, 275, 164, 289, 178],
    [301, 189, 308, 204, 312, 217], [317, 228, 317, 242, 314, 251],
    [311, 261, 302, 271, 291, 278], [275, 286, 248, 288, 235, 282],
    [222, 277, 225, 263, 226, 252], [227, 236, 218, 218, 205, 203],
    [191, 186, 181, 167, 180, 151], [178, 135, 185, 116, 195, 104]
  ];
  const face = new Path2D(`
    M 188 153 C 175 155 167 151 151 151
    Q 135 152 126 142 Q 120 135 123 146
    L 124 149 Q 111 139 118 151 Q 122 155 116 160
    C 109 165 107 169 107 177 Q 106 183 104 187
    Q 103 192 110 195 Q 116 199 136 196
    C 141 194 146 198 152 202 L 173 213 L 199 186 Z`);
  const tail = new Path2D(`
    M 313 147 C 340 146 344 129 367 119
    C 390 109 399 103 392 75 C 387 58 388 48 398 37
    C 406 29 420 27 422 32 C 423 38 415 46 411 52
    C 405 64 416 76 412 96 C 410 112 402 120 391 129
    C 376 142 369 150 364 168 C 351 183 326 181 313 147 Z`);

  function fillContour(ctx, from, to, amount, seated, sit, transformPoint) {
    ctx.beginPath();
    for (let i = 0; i < from.length; i++) {
      const row = [];
      for (let j = 0; j < from[i].length; j += 2) {
        let x = mix(from[i][j], to[i][j], amount);
        let y = mix(from[i][j + 1], to[i][j + 1], amount);
        if (seated) {
          x = mix(x, seated[i][j], sit);
          y = mix(y, seated[i][j + 1], sit);
        }
        row.push(...(transformPoint ? transformPoint(x, y) : [x, y]));
      }
      if (i === 0) ctx.moveTo(...row);
      else ctx.bezierCurveTo(...row);
    }
    ctx.closePath();
    ctx.fill();
  }

  return function drawCat(ctx, { walking = false, stride = 0, happy = 0,
    jump = 0, rest = walking || jump ? 0 : 1 } = {}) {
    const sit = rest * (1 - jump);
    ctx.save();
    ctx.scale(-0.30, 0.30);
    ctx.translate(-260, -290);
    ctx.fillStyle = '#000';

    ctx.save();
    // The tail moves with the pelvis, pivoting at the same root in both poses.
    ctx.translate(340 - 53 * sit, 154 + 99 * sit);
    ctx.rotate(0.04 * Math.sin(stride) * (1 - sit) - 0.11 * sit + 0.045 * happy);
    ctx.translate(-340, -154);
    ctx.fill(tail);
    ctx.restore();

    function leg(front, phase, far) {
      const t = (1 - Math.cos(phase)) / 2;
      const lifted = Math.max(0, -Math.sin(phase)) * (1 - sit);
      fillContour(ctx, front ? foreReach : hindReach, front ? foreTrail : hindTrail,
        t, front ? foreSit : hindSit, sit, (x, y) => {
          const foot = Math.max(0, Math.min(1, (y - 210) / 75));
          return [x + foot * ((far ? 11 * sit : 0) + (front ? 14 : -16) * jump),
                  y - foot * (15 * lifted + 36 * jump)];
        });
    }
    leg(true, stride + Math.PI, true);
    leg(false, stride + Math.PI - 0.16, true);
    fillContour(ctx, longBack, tuckedBack, sit);
    leg(true, stride, false);
    leg(false, stride - 0.16, false);

    ctx.save();
    ctx.translate(166 + 31 * sit, 175 - 48 * sit);
    ctx.rotate(0.055 * sit + happy * 0.19 + 0.018 * Math.sin(stride * 2) * (1 - sit));
    ctx.translate(-166, -175);
    ctx.fill(face);
    ctx.restore();
    ctx.restore();
  };
})();
