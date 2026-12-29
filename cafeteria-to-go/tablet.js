// Encaixa o vídeo na tela do tablet: calcula a perspectiva que leva os quatro cantos do vídeo aos quatro cantos da tela na foto.
(() => {
  'use strict';
  const t = document.querySelector('.tablet'),
    foto = t.querySelector('.tablet-foto'),
    v = t.querySelector('video');
  const cel = matchMedia('(max-width: 767px)'),
    W = v.width,
    H = v.height;
  function encaixa() {
    const c = (cel.matches ? t.dataset.frente : t.dataset.lado).split(' ').map(Number),
      w = foto.clientWidth / 100,
      h = foto.clientHeight / 100;
    const [x0, y0, x1, y1, x2, y2, x3, y3] = c.map((n, i) => n * (i % 2 ? h : w));
    const dx1 = x1 - x2,
      dx2 = x3 - x2,
      dy1 = y1 - y2,
      dy2 = y3 - y2,
      sx = x0 - x1 + x2 - x3,
      sy = y0 - y1 + y2 - y3,
      d = dx1 * dy2 - dx2 * dy1;
    const g = (sx * dy2 - dx2 * sy) / d,
      q = (dx1 * sy - sx * dy1) / d;
    const a = x1 - x0 + g * x1,
      b = x3 - x0 + q * x3,
      e = y1 - y0 + g * y1,
      f = y3 - y0 + q * y3;
    v.style.transform = `matrix3d(${[a / W, e / W, 0, g / W, b / H, f / H, 0, q / H, 0, 0, 1, 0, x0, y0, 0, 1]})`;
  }
  new ResizeObserver(encaixa).observe(foto);
  // Até o vídeo ter imagem, fica a foto, que já traz o primeiro quadro.
  const pronto = () => t.classList.add('pronto');
  if (v.readyState >= 2) pronto();
  else v.addEventListener('loadeddata', pronto, { once: true });
})();
