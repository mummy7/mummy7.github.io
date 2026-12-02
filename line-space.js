// Measure once per layout change. Click destinations and routes reuse these snapshots.
window.measureCatLines = function measureCatLines() {
  const excluded = '.cat-corner, .cat-sprite, .visually-hidden, [hidden], [aria-hidden="true"], script, style';
  const lines = [];
  const obstacles = [];
  const viewport = document.documentElement;
  const width = viewport.clientWidth;
  const height = viewport.clientHeight;
  const halfWidth = 34;
  const catHeight = 45;

  function visible(element) {
    if (element.closest(excluded)) return false;
    const closed = element.closest('details:not([open])');
    return !closed || element.closest('summary')?.parentElement === closed;
  }

  function record(rect, isText) {
    if (!rect.width || !rect.height || rect.bottom < -catHeight || rect.top > height + catHeight) return;
    obstacles.push(rect);
    if (isText) lines.push(rect);
  }

  const range = document.createRange();
  for (const root of document.querySelectorAll('.masthead, main, footer')) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const text = node.textContent;
      const start = text.search(/\S/);
      if (start < 0 || !visible(node.parentElement)) continue;
      range.setStart(node, start);
      range.setEnd(node, text.trimEnd().length);
      for (const rect of range.getClientRects()) record(rect, true);
    }

    for (const control of root.querySelectorAll('a, button, input, select, textarea, summary')) {
      if (!visible(control)) continue;
      if (control.tagName !== 'SUMMARY') {
        for (const rect of control.getClientRects()) record(rect, false);
        continue;
      }
      // The summary itself spans the row. Reserve its label above and its +/- glyph here.
      const box = control.getBoundingClientRect();
      const style = getComputedStyle(control);
      const icon = getComputedStyle(control, '::after');
      const right = box.right - parseFloat(style.paddingRight);
      const center = (box.top + box.bottom) / 2;
      const size = Math.max(16, parseFloat(icon.width) || 0);
      record(new DOMRect(right - size - 4, center - size / 2 - 4, size + 8, size + 8), false);
    }
  }
  obstacles.sort((a, b) => a.left - b.left);

  function destination(clientX, clientY) {
    if (width < halfWidth * 2 || height < catHeight || clientX < 0 || clientX > width || clientY < 0 || clientY > height) return null;
    if (obstacles.some(rect => clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom)) return null;

    let row = null;
    let bestDistance = Infinity;
    for (const rect of lines) {
      const distance = Math.abs(clientY - (rect.top + rect.bottom) / 2);
      if (distance <= Math.max(24, rect.height / 2) && distance < bestDistance) {
        row = rect;
        bestDistance = distance;
      }
    }
    const ground = row ? row.bottom - row.height * 0.12 : clientY;
    const y = Math.max(catHeight + 1, Math.min(height - 2, ground));
    let start = halfWidth;
    let nearest = null;
    function consider(end) {
      if (end < start) return;
      const candidate = Math.min(end, Math.max(start, clientX));
      if (nearest === null || Math.abs(candidate - clientX) < Math.abs(nearest - clientX)) nearest = candidate;
    }
    // Subtract blocked intervals from the available horizontal span. Include rows
    // above the paws so that the ears also fit into the chosen patch of whitespace.
    for (const rect of obstacles) {
      if (rect.bottom < y - catHeight || rect.top > y + 2) continue;
      consider(Math.min(width - halfWidth, rect.left - halfWidth));
      start = Math.max(start, rect.right + halfWidth);
    }
    consider(width - halfWidth);
    if (nearest === null || Math.abs(nearest - clientX) > halfWidth * 2) return null;
    return { x: nearest + window.scrollX, y: y + window.scrollY };
  }

  function clearAt(pageX, pageY) {
    const x = pageX - window.scrollX;
    const y = pageY - window.scrollY;
    if (x < halfWidth || x > width - halfWidth || y < catHeight || y > height) return false;
    return !obstacles.some(rect => rect.left < x + halfWidth && rect.right > x - halfWidth &&
      rect.top <= y + 2 && rect.bottom >= y - catHeight);
  }

  return { destination, clearAt };
};
