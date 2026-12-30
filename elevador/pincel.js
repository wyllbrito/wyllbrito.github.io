/* Desenho das peças de interface: cada janela, botão e placa nasce num canvas e vira textura. */
window.Pincel = (() => {
  const FG = (s, p = 560) => `${p} ${s}px G,system-ui,sans-serif`,
    FN = (s) => `700 ${s}px N,serif`,
    FP = (s, p = 500) => `${p} ${s}px "Pixelify Sans",monospace`;
  const rr = (x, a, b, w, h, r) => {
    x.beginPath();
    x.roundRect(a, b, w, h, r);
  };
  // quebra o texto sem deixar palavra sozinha na última linha
  function linhas(x, s, w) {
    const o = [];
    let l = '';
    for (const p of s.split(' ')) {
      const n = l ? l + ' ' + p : p;
      if (l && x.measureText(n).width > w) {
        o.push(l);
        l = p;
      } else l = n;
    }
    o.push(l);
    if (o.length > 1) {
      const u = o[o.length - 1],
        a = o[o.length - 2].split(' ');
      if (!u.includes(' ') && a.length > 2) {
        o[o.length - 1] = a.pop() + ' ' + u;
        o[o.length - 2] = a.join(' ');
      }
    }
    return o;
  }
  const grad = (x, a, b, c, d, ...s) => {
    const g = x.createLinearGradient(a, b, c, d);
    s.forEach(([p, k]) => g.addColorStop(p, k));
    return g;
  };
  const sombra = (x, c, b, y) => {
    const q = x.getTransform().a;
    x.shadowColor = c;
    x.shadowBlur = b * q;
    x.shadowOffsetY = y * q;
  };
  const semS = (x) => {
    x.shadowColor = 'transparent';
    x.shadowBlur = x.shadowOffsetY = 0;
  };
  const relevo = (x, a, b, w, h, inv, e = 2) => {
    x.fillStyle = inv ? '#6d7078' : '#fbfbfc';
    x.fillRect(a, b, w, e);
    x.fillRect(a, b, e, h);
    x.fillStyle = inv ? '#fbfbfc' : '#6d7078';
    x.fillRect(a, b + h - e, w, e);
    x.fillRect(a + w - e, b, e, h);
  };
  /* janelas das quatro épocas: borda, altura do título, altura da barra de estado e canto da imagem */
  const CR = { 1: { b: 5, t: 29, e: 27, r: 0 }, 2: { b: 5, t: 31, e: 27, r: 0 }, 3: { b: 0, t: 38, e: 36, r: 0 }, 4: { b: 9, t: 38, e: 36, r: 15 } };
  const corta = (x, s, w) => {
    if (x.measureText(s).width <= w) return s;
    const p = s.lastIndexOf('.'),
      fim = p > 0 ? s.slice(p) : '';
    let q = p > 0 ? s.slice(0, p) : s;
    while (q && x.measureText(q + '…' + fim).width > w) q = q.slice(0, -1);
    return q.replace(/[-_ ]$/, '') + '…' + fim;
  };
  // botões de janela; ho acende o de fechar
  function botoes(x, dir, cy, e, dedo, r = {}) {
    let bx = dir;
    for (const k of ['c', 'b', 'a']) {
      const L = 20 + (dedo ? 4 : 0),
        by = cy - L / 2;
      bx -= L;
      r[k] = [bx, by, L, L];
      if (e == 1) {
        x.fillStyle = '#c6c8ce';
        x.fillRect(bx, by + 1, L, L - 2);
        relevo(x, bx, by + 1, L, L - 2, 0, 1.5);
      } else if (e == 2) {
        x.beginPath();
        x.arc(bx + L / 2, cy, L / 2, 0, 7);
        x.fillStyle = grad(x, 0, by, 0, by + L, [0, '#e8f8ff'], [0.45, '#58b0ee'], [0.55, '#2487d8'], [1, '#a6e8ff']);
        x.fill();
        x.strokeStyle = '#28619e';
        x.lineWidth = 1;
        x.stroke();
      }
      {
        x.strokeStyle = e == 1 ? '#111' : e == 2 ? '#0a2f5c' : e == 4 ? '#ffffffd0' : '#5b606b';
        x.lineWidth = e == 1 ? 1.6 : e == 2 ? 1.9 : 1.4;
        const m = bx + L / 2,
          g = e == 1 ? 3.6 : e == 2 ? 3.5 : 4.4;
        x.beginPath();
        if (k == 'c') {
          x.moveTo(m - g, cy - g);
          x.lineTo(m + g, cy + g);
          x.moveTo(m + g, cy - g);
          x.lineTo(m - g, cy + g);
        } else if (k == 'b') x.rect(m - g, cy - g, g * 2, g * 2);
        else {
          x.moveTo(m - g, cy + g - 1);
          x.lineTo(m + g, cy + g - 1);
        }
        x.stroke();
      }
      bx -= (e == 1 ? 2 : e == 2 ? 5 : 8) + (dedo ? 3 : 0);
    }
    return bx;
  }
  /* desenha a janela inteira. o.titulo, o.pe = [textos da barra de estado]. Devolve a área da imagem. */
  function janela(x, a, b, w, h, e, o) {
    const { b: bo, t: tb, e: ph, r } = CR[e],
      temPe = !!o.pe;
    sombra(x, e == 4 ? '#00000050' : '#0a1c4470', e == 1 ? 10 : 24, e == 1 ? 5 : 11);
    const v = { x: a + bo, y: b + (e == 3 ? 0 : bo) + tb, w: w - 2 * bo, r, bt: {} };
    v.h = b + h - v.y - (temPe ? ph : 0) - bo;
    if (e == 1) {
      x.fillStyle = '#c6c8ce';
      x.fillRect(a, b, w, h);
      semS(x);
      relevo(x, a, b, w, h);
      x.fillStyle = grad(x, a, 0, a + w, 0, [0, '#0b3fa8'], [1, '#2b7de0']);
      x.fillRect(a + bo, b + bo, w - 2 * bo, tb - 4);
    }
    if (e == 2) {
      rr(x, a, b, w, h, [11, 11, 5, 5]);
      x.fillStyle = grad(x, 0, b, 0, b + h, [0, '#f8fafc'], [1, '#cdd5e0']);
      x.fill();
      semS(x);
      x.strokeStyle = '#8397b4';
      x.lineWidth = 1;
      x.stroke();
      rr(x, a + 3, b + 3, w - 6, tb, [9, 9, 0, 0]);
      x.fillStyle = grad(x, 0, b + 3, 0, b + 3 + tb, [0, '#fff'], [0.48, '#dfe8f4'], [0.52, '#c3d1e5'], [1, '#e2ebf7']);
      x.fill();
    }
    if (e == 3) {
      rr(x, a, b, w, h, 4);
      x.fillStyle = '#fff';
      x.fill();
      semS(x);
    }
    if (e == 4) {
      // o vidro em si é feito no motor; aqui só a sombra em volta e o brilho
      x.save();
      x.beginPath();
      x.rect(a - 60, b - 60, w + 120, h + 120);
      x.roundRect(a, b, w, h, 24);
      x.clip('evenodd');
      rr(x, a, b, w, h, 24);
      x.fillStyle = '#000';
      x.fill();
      x.restore();
      semS(x);
    }
    const cy = b + (e == 1 ? bo + (tb - 4) / 2 : e == 2 ? 3 + tb / 2 : e == 3 ? tb / 2 : bo + tb / 2 - 2);
    const lado = e == 4 ? 14 : e == 3 ? 16 : 10;
    const fim = botoes(x, a + w - bo - (e == 4 ? 10 : e == 3 ? 12 : 6), cy, e, o.dedo, v.bt);
    x.font = FG(14.5, e == 3 ? 560 : 600);
    x.fillStyle = e == 1 || e == 4 ? '#fff' : e == 2 ? '#1b2b45' : '#3a3f49';
    x.fillText(corta(x, o.titulo, fim - a - bo - lado - 8), a + bo + lado, cy + 5);
    if (temPe) {
      const py = v.y + v.h,
        my = py + (ph + bo * (e == 4 ? 0.7 : e == 3 ? 0 : 0.6)) / 2 + 4.6;
      x.font = FG(13, 540);
      const [um, ...rs] = o.pe,
        ls = rs.map((s) => x.measureText(s).width + 22);
      if (e == 1) {
        const tot = ls.reduce((q, l) => q + l + 3, 0);
        let q = a + w - bo - tot + 3;
        const cx = (c, l) => {
          x.fillStyle = '#c6c8ce';
          relevo(x, c, py + 4, l, ph - 4, 1, 1.4);
        };
        cx(a + bo, w - 2 * bo - tot);
        rs.forEach((s, i) => {
          cx(q, ls[i]);
          x.fillStyle = '#16181d';
          x.fillText(s, q + 11, my + 1);
          q += ls[i] + 3;
        });
        x.fillStyle = '#16181d';
        x.fillText(corta(x, um, w - 2 * bo - tot - 16), a + bo + 10, my + 1);
      } else {
        x.fillStyle = e == 2 ? '#33486a' : e == 3 ? '#4a4f59' : '#eef1ff';
        x.fillText(corta(x, um, w - 2 * (bo + lado) - ls.reduce((q, l) => q + l + 4, 0) - 8), a + bo + lado, my);
        let q = a + w - bo - lado;
        x.textAlign = 'right';
        [...rs].reverse().forEach((s) => {
          x.fillText(s, q, my);
          q -= x.measureText(s).width + 26;
        });
        x.textAlign = 'left';
      }
    }
    return v;
  }
  const PASTA = (x, a, b, w, ab = 0, capa) => {
    // pasta; ab abre a tampa e mostra as folhas
    const k = w / 78;
    x.save();
    x.translate(a, b);
    x.scale(k, k);
    sombra(x, '#0a2b5a55', 5, 2);
    x.fillStyle = '#2f97e6';
    x.beginPath();
    x.moveTo(2, 10);
    x.arcTo(2, 4, 8, 4, 6);
    x.lineTo(27, 4);
    x.lineTo(34, 12);
    x.lineTo(70, 12);
    x.arcTo(76, 12, 76, 18, 6);
    x.lineTo(76, 56);
    x.lineTo(2, 56);
    x.fill();
    semS(x);
    if (ab) {
      x.save();
      x.translate(38, 40);
      x.rotate(-0.08);
      x.fillStyle = '#e8edf4';
      x.fillRect(-26, -36, 46, 40);
      x.rotate(0.15);
      x.fillStyle = '#fff';
      x.fillRect(-20, -37, 46, 40);
      x.fillStyle = '#a9b6c8';
      x.fillRect(-13, -29, 26, 3);
      x.fillRect(-13, -22, 32, 3);
      x.restore();
    }
    x.fillStyle = grad(x, 0, 16, 0, 60, [0, '#8fd2ff'], [1, '#63b8f5']);
    if (ab) {
      x.beginPath();
      x.moveTo(-3, 27);
      x.quadraticCurveTo(-3.5, 24, 0, 24);
      x.lineTo(77, 24);
      x.quadraticCurveTo(82, 24, 81, 28);
      x.lineTo(75.5, 57);
      x.quadraticCurveTo(75, 60, 71, 60);
      x.lineTo(7, 60);
      x.quadraticCurveTo(3, 60, 2.6, 57);
      x.fill();
    } else {
      rr(x, 2, 16, 74, 44, 5);
      x.fill();
    }
    if (capa) {
      // a capa do projeto, como nas pastas de imagens
      const [cx, cy, cw, ch] = ab ? [7, 27, 64, 30] : [8, 21, 62, 34],
        q = Math.max(cw / capa.width, ch / capa.height);
      x.save();
      if (ab) x.transform(1, 0, -0.06, 1, 2.4, 0);
      sombra(x, '#0a2b5a66', 3, 1);
      x.fillStyle = '#fff';
      x.fillRect(cx - 1.4, cy - 1.4, cw + 2.8, ch + 2.8);
      semS(x);
      x.imageSmoothingQuality = 'high';
      x.drawImage(capa, (capa.width - cw / q) / 2, (capa.height - ch / q) / 2, cw / q, ch / q, cx, cy, cw, ch);
      x.restore();
    }
    x.restore();
  };
  const FOLHA = (x, a, b, w, ab = 0) => {
    const k = w / 78;
    x.save();
    x.translate(a, b - ab * 3);
    x.scale(k, k);
    sombra(x, '#0a2b5a55', 5 + ab * 3, 2 + ab * 2);
    x.fillStyle = '#fff';
    x.beginPath();
    x.moveTo(19, 2);
    x.lineTo(47, 2);
    x.lineTo(60, 15);
    x.lineTo(60, 60);
    x.lineTo(19, 60);
    x.fill();
    semS(x);
    x.fillStyle = '#b9c4d4';
    x.beginPath();
    x.moveTo(47, 2);
    x.lineTo(47, 15);
    x.lineTo(60, 15);
    x.fill();
    x.fillStyle = '#8b97a9';
    [25, 33].forEach((y) => x.fillRect(27, y, 25, 3));
    x.fillRect(27, 41, 16, 3);
    x.restore();
  };
  return { FG, FN, FP, rr, linhas, grad, sombra, semS, relevo, CR, corta, botoes, janela, PASTA, FOLHA };
})();
