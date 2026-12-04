(() => {
  document.getElementById('footer-year').textContent = new Date().getFullYear();

  const figure = document.querySelector('.matrix');
  const canvas = figure.querySelector('canvas');
  const context = canvas.getContext('2d');
  const mask = document.createElement('canvas');
  const maskContext = mask.getContext('2d', { willReadFrequently: true });
  if (!context || !maskContext) return;

  const toggle = figure.querySelector('.matrix-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const glyphs = '01/{}:;+-=<>$ABCDEF';
  const words = ['COFFEE', 'JAVA', 'PYTHON', 'AI', 'MARKET', 'REY', 'CODE'];
  const columnCount = 55;
  let width, height, step, rows, cells, streams;
  let tick = 0;
  let timer = null;
  let paused = reducedMotion.matches;
  let inView = true;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;

    const pixelRatio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    step = width / columnCount;
    rows = Math.floor(height / step);
    context.font = `600 ${step * .82}px Consolas, monospace`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    mask.width = columnCount;
    mask.height = rows;
    maskContext.fillStyle = '#fff';
    maskContext.font = `900 ${Math.floor(rows * .67)}px Arial, sans-serif`;
    maskContext.textAlign = 'center';
    maskContext.textBaseline = 'alphabetic';
    const { actualBoundingBoxAscent, actualBoundingBoxDescent } = maskContext.measureText('REY');
    const baseline = (rows + actualBoundingBoxAscent - actualBoundingBoxDescent) / 2;
    maskContext.fillText('REY', columnCount / 2, baseline, columnCount * .79);

    const pixels = maskContext.getImageData(0, 0, columnCount, rows).data;
    cells = Array.from({ length: rows * columnCount }, (_, index) => ({
      letter: pixels[index * 4 + 3] > 95,
      seed: Math.floor(Math.random() * 500),
    }));
    if (!streams) {
      streams = Array.from({ length: columnCount }, (_, index) => ({
        phase: Math.random(),
        speed: .23 + Math.random() * .65,
        length: 7 + Math.floor(Math.random() * 9),
        word: words[index % words.length],
      }));
    }
    draw();
    figure.classList.add('matrix-ready');
  }

  function draw() {
    if (!cells) return;
    context.clearRect(0, 0, width, height);

    const scan = (tick * .29) % (rows + 18) - 9;
    streams.forEach((stream, column) => {
      const cycle = rows + stream.length + 5;
      const head = Math.floor((stream.phase * cycle + tick * stream.speed) % cycle);
      for (let row = 0; row < rows; row += 1) {
        const { letter, seed } = cells[row * columnCount + column];
        const distance = head - row;
        const raining = distance >= 0 && distance < stream.length;
        if (!letter && !raining && seed % 4 === 0) continue;

        let glyph = glyphs[(seed + Math.floor(tick / (5 + seed % 7))) % glyphs.length];
        if (raining && distance < stream.word.length && column % 3 === 0) {
          glyph = stream.word[stream.word.length - 1 - distance];
        }

        if (letter) {
          const highlight = Math.max(0, 1 - Math.abs(row - scan) / 4);
          context.fillStyle = seed % 17 === 0 ? '#d2a17d' : '#bdf9a4';
          context.globalAlpha = Math.min(1, .66 + (seed % 12) / 50 + highlight * .28);
        } else {
          context.fillStyle = raining && distance === 0 ? '#bdf9a4' : '#65bd7c';
          context.globalAlpha = raining ? .14 + .46 * (1 - distance / stream.length) : .11;
        }
        context.fillText(glyph, (column + .5) * step, (row + .5) * step);
      }
    });
    context.globalAlpha = 1;
  }

  function syncPlayback() {
    toggle.textContent = paused ? 'Putar' : 'Jeda';
    toggle.setAttribute('aria-label', paused ? 'Putar animasi Matrix' : 'Jeda animasi Matrix');
    const playing = !paused && inView && !document.hidden;
    if (playing && timer === null) {
      timer = setInterval(() => {
        tick += 1;
        draw();
      }, 83);
    } else if (!playing && timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    syncPlayback();
  });
  reducedMotion.addEventListener('change', (event) => {
    paused = event.matches;
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);

  if ('IntersectionObserver' in window) {
    inView = false;
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(canvas);
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }

  resize();
  toggle.hidden = false;
  syncPlayback();
})();
