{
  const $ = (i) => document.getElementById(i),
    T = LOGO.traco,
    C = LOGO.cantos,
    FIM = T.length - 1,
    corpo = document.body,
    raiz = document.documentElement;
  const CREME = '#fff6df',
    NOME = new Path2D(LOGO.nome),
    ESTRELA = new Path2D(LOGO.estrela);
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    sua = (t) => t * t * t * (t * (t * 6 - 15) + 10),
    mix = (a, b, t) => a + (b - a) * t;
  const cor = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t)))})`;
  const calmo = matchMedia('(prefers-reduced-motion:reduce)'),
    toque = matchMedia('(pointer:coarse)'),
    suave = () => (calmo.matches ? 'auto' : 'smooth');
  let foco = null,
    cena = null;
  let semente = 11;
  const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const quadro = (w, h) => {
    const o = document.createElement('canvas');
    o.width = Math.ceil(w);
    o.height = Math.ceil(h);
    return o;
  };
  let lingua = 'pt';
  const en = () => lingua === 'en',
    nomeDe = (a) => (en() ? a.dataset.nEn : a.dataset.n);

  // ---------- O mundo, nas medidas da própria logo (nada é esticado) ----------
  const CHAO = 738,
    EIXO = 1030;
  const ponto = (s, x) => {
    let j = C[s],
      m = 1e9;
    for (let i = C[s]; i <= C[s + 1]; i++) {
      const d = Math.abs(T[i][0] - x);
      if (d < m) {
        m = d;
        j = i;
      }
    }
    return j;
  };
  const art = [...document.querySelectorAll('article')],
    N = art.length - 1,
    RAIO = 26;
  // Paradas, da base para o topo: volta do traço e x. Os mockups são mais largos: esperam pequenos e crescem na vez deles.
  const LUGAR = [, [1, 1120], [1, 900], [2, 1138], [3, 886], [4, 985], [4, 1146], [5, 1042], [6, 938], [7, 1100]];
  const E = art
    .slice(1, N)
    .map((a, i) => ({ p: i + 1, j: ponto(...LUGAR[i + 1]), n: a.dataset.e, r: RAIO, larga: ENFEITES.largo(a.dataset.e) }));
  for (const e of E) ((e.f = 1), (e.i = e.larga ? 0.62 : 1));
  const M = [
    [0, 1010, 'bolaV'],
    [0, 1190, 'bolaB'],
    [1, 1015, 'bolaF'],
    [1, 836, 'bolaB'],
    [1, 1195, 'bolaV'],
    [2, 965, 'bolaB'],
    [2, 1050, 'bolaV'],
    [3, 1182, 'bolaF'],
    [3, 1060, 'floco'],
    [3, 985, 'bolaV'],
    [4, 935, 'bolaB'],
    [4, 1020, 'bolaF'],
    [4, 1160, 'floco'],
    [5, 1140, 'bolaV'],
    [5, 1050, 'bolaB'],
    [6, 926, 'bolaF'],
    [6, 1026, 'bolaV'],
    [7, 1056, 'bolaB'],
  ]
    .map(([s, x, n]) => ({ j: ponto(s, x), n, r: n === 'floco' ? 12 : 10.5 }))
    .filter((m) =>
      E.every((e) => {
        const r = e.r * e.i;
        return Math.hypot((T[m.j][0] - T[e.j][0]) / (e.larga ? 1.7 : 1), T[m.j][1] + 1.5 * m.r - T[e.j][1] - 1.5 * r) > r + m.r * 0.8;
      }),
    );
  for (const m of M) m.p = E.reduce((a, e) => (Math.abs(e.j - m.j) < Math.abs(a.j - m.j) ? e : a)).p;
  const P = art.map((_, i) => ({ u: !i ? C[1] : i === N ? FIM : E[i - 1].j }));
  const LUZ = Array.from({ length: 46 }, (_, i) => Math.round(8 + ((FIM - 16) * i) / 45));

  // Ramos: três tons pintados uma vez e carimbados
  const TOM = [
    ['#0f2b0d', '#1a4313'],
    ['#17400f', '#2a641d'],
    ['#205217', '#3a7826'],
  ].map(([a, b]) => {
    const o = quadro(200, 170),
      x = o.getContext('2d');
    x.lineCap = 'round';
    for (let c = 0; c < 3; c++)
      for (let i = 0; i < 30; i++) {
        const t = ((i + rnd()) / 30) * 2 - 1,
          g = t * 1.12,
          l = (118 + rnd() * 34) * (1 - 0.22 * t * t) * (1 - c * 0.13);
        x.strokeStyle = c < 2 ? a : b;
        if (c === 1) x.strokeStyle = a;
        x.globalAlpha = c === 2 ? 0.85 : 1;
        x.lineWidth = c === 0 ? 9 : c === 1 ? 6 : 3.4;
        x.beginPath();
        x.moveTo(100 + t * 16, 10 + c * 3);
        x.quadraticCurveTo(100 + Math.sin(g) * l * 0.62, 10 + Math.cos(g) * l * 0.42, 100 + Math.sin(g) * l * 0.86, 10 + Math.cos(g) * l);
        x.stroke();
      }
    return o;
  });
  const SAIA = [
      [118, 272, 150],
      [232, 382, 196],
      [336, 492, 234],
      [438, 668, 262],
    ],
    RAMO = [];
  for (let y = 640; y > 122; y -= 8.6) {
    let larg = 0,
      frac = 0;
    for (const [a, b, w] of SAIA)
      if (y >= a && y <= b) {
        const f = (y - a) / (b - a),
          l = w * (0.12 + 0.88 * Math.pow(f, 0.82));
        if (a === 118 || l > larg || f > 0.12) {
          larg = Math.max(larg, l);
          frac = f;
        }
        break;
      }
    if (!larg)
      for (const [, b, w] of SAIA)
        if (y <= b) {
          larg = w * 0.3;
          break;
        }
    const n = Math.max(1, Math.round((larg * 2) / 30));
    for (let i = 0; i <= n; i++) {
      const x = ((i / n) * 2 - 1) * larg + (rnd() - 0.5) * 10;
      RAMO.push([
        EIXO + x,
        y + (rnd() - 0.5) * 7,
        (x / Math.max(larg, 30)) * 0.62,
        lim(Math.floor(frac * 2.1 + rnd() * 0.9 - (x > 0 ? 0.25 : 0)), 0, 2),
        0.86 + rnd() * 0.3,
      ]);
    }
  }
  const NUVEM = [
    [0.1, 0.2, 1.1],
    [0.84, 0.34, 0.9],
    [0.34, 0.5, 1.2],
    [0.95, 0.66, 1],
    [0.06, 0.82, 1.1],
  ];
  const VILA = Array.from({ length: 13 }, (_, i) => [i / 12 + (rnd() - 0.5) * 0.03, 30 + rnd() * 18, 16 + rnd() * 18, rnd()]);

  // ---------- Medidas e pinturas guardadas ----------
  const IMAS = [0, 1, 2].map(() => {
    const e = document.createElement('i');
    e.className = 'ima';
    e.ariaHidden = 'true';
    $('trilho').append(e);
    return e;
  });
  const tela = $('tela'),
    c = tela.getContext('2d');
  let W,
    H,
    HC,
    D,
    largo,
    trilha,
    INI = [],
    TOTAL = 0,
    FOLGA = 0,
    arvore,
    ceu,
    aceso,
    peca = {};
  // Num celular que não acompanha, a árvore passa a ser desenhada um pouco menos fina, e o aparelho lembra disso
  let nitidez = 2,
    lentas = 0;
  try {
    nitidez = +localStorage.getItem('arvore-nitidez') || 2;
  } catch {}
  function medir() {
    const pw = $('palco').clientWidth,
      ph = $('sonda').offsetHeight;
    if (!pw || !ph) return;
    W = pw;
    H = ph;
    D = Math.min(devicePixelRatio || 1, nitidez);
    HC = $('palco').clientHeight;
    tela.width = W * D;
    tela.height = HC * D;
    largo = W >= 700;
    trilha = W >= 1000 && H >= 500;
    const alto = 68,
      baixo = trilha ? 0 : 66;
    // Percurso: a primeira e a última parada são viagens maiores e ganham mais rolagem
    // Na base há uma folga: a página rola um tanto sem sair do lugar, para dar tempo de ler e escolher. No fim, outra, com a logo já acesa
    // Na base a rolagem é livre e enche o botão; dela em diante cada gesto anda uma parada (ver "Um gesto"). Quem pede menos movimento rola livre em tudo
    const ima = toque.matches || !calmo.matches,
      passo = ima ? lim(H * 0.6, 300, 620) : lim(H * 0.92, 520, 860);
    FOLGA = lim(H * 0.92, 520, 860);
    INI = [0];
    for (let i = 0; i < N; i++) INI.push(INI[i] + passo * (ima ? 1 : i === 0 ? 1.3 : i === N - 1 ? 3.6 : 1) + (i ? 0 : FOLGA));
    TOTAL = INI[N] + (ima ? 24 : passo * 0.6);
    IMAS.forEach((e, i) => (e.style.top = [0, FOLGA, INI[N] + 8][i] + 'px'));
    $('trilho').style.height = TOTAL + HC + 'px';
    art.forEach((a, i) => {
      const p = P[i];
      p.w = !i ? Math.min(W - 32, 820) : largo ? Math.min(400, W * 0.42) : Math.min(W - 24, 430);
      a.style.setProperty('--w', p.w + 'px');
      const h = a.offsetHeight;
      if (!i) {
        const chao = H - h - baixo - (largo ? 46 : 38);
        p.x = 664;
        p.s = Math.min((W * 0.92) / 1210, (chao - alto - 14) / (CHAO - 46));
        p.y = CHAO;
        p.sx = W / 2;
        p.sy = chao;
        p.cx = (W - p.w) / 2;
        p.cy = chao + (largo ? 26 : 22);
      } else if (i === N) {
        const t = trilha ? 180 : 0;
        p.x = 664;
        p.s = Math.min(((W - t) * 0.9) / 1210, (H - (largo ? 150 : 190)) / (CHAO - 46));
        p.sx = W / 2 + t / 2;
        p.y = 392;
        p.sy = H * 0.5 + (largo ? 18 : 0);
      } else {
        const e = E[i - 1],
          x = T[e.j][0];
        if (largo) {
          p.s = lim(Math.min(H / 262, (W * 0.76) / 470), 1.5, 2.4);
          p.f = e.larga ? 1.62 : 1.32;
          p.x = mix(EIXO, x, 0.35);
          p.sx = trilha ? W * 0.425 : W * 0.3;
          p.cx = W - p.w - Math.max(20, W * 0.035);
          p.cy = lim(H * 0.5 - h / 2 + 20, 72, Math.max(72, H - (trilha ? 20 : 84) - h));
          p.sy = H * 0.5 + 10;
        } else {
          p.cx = (W - p.w) / 2;
          p.cy = H - 76 - h;
          const v = p.cy - 68;
          p.s = lim((W * 1.9) / 470, 1.35, 2.2);
          p.f = lim(Math.min(v * 0.31, e.larga ? (W - 26) / 3.6 : W) / (RAIO * p.s), 1, e.larga ? 2.1 : 1.7);
          p.x = mix(EIXO, x, 0.8);
          p.sx = W / 2;
          p.sy = 68 + v * 0.57;
        }
        p.y = T[e.j][1] + 1.5 * e.r * p.f;
      }
    });
    if (prontos || visivel()) pinta();
    else arvore = null;
  }
  // A pintura é a parte pesada: acontece uma vez, quando tudo o que ela usa já chegou, ou na hora em que a árvore se aproxima da tela
  let prontos = false;
  function pinta() {
    // Pinheiro
    const R = Math.min(P[1].s * D, 3.4, Math.sqrt(12e6 / (600 * 680))),
      x0 = EIXO - 300,
      y0 = 88,
      o = quadro(600 * R, (CHAO + 6 - y0) * R),
      g = o.getContext('2d');
    g.scale(R, R);
    g.translate(-x0, -y0);
    g.fillStyle = '#4a2410';
    g.fillRect(EIXO - 17, 600, 34, CHAO - 600);
    g.fillStyle = '#2d1408';
    g.fillRect(EIXO + 3, 600, 14, CHAO - 600);
    for (const [x, y, a, t, e] of RAMO) {
      const w = 52 * e,
        h = w * 0.85;
      g.save();
      g.translate(x, y - h * 0.25);
      g.rotate(-a);
      g.drawImage(TOM[t], -w / 2, 0, w, h);
      g.restore();
    }
    arvore = { o, x0, y0, w: 600, h: CHAO + 6 - y0 };
    // Enfeites no maior tamanho em que aparecem
    const S = P[1].s * D;
    peca = {};
    for (const e of E) peca[e.n] = ENFEITES.pinta(e.n, Math.min(260, e.r * P[e.p].f * S));
    for (const m of M) peca[m.n] ||= ENFEITES.pinta(m.n, m.r * S);
    // Céu estrelado
    ceu = quadro(W, HC * 1.6);
    const s = ceu.getContext('2d');
    s.fillStyle = '#fff3d6';
    for (let i = 0; i < 150; i++) {
      s.globalAlpha = 0.25 + 0.75 * rnd();
      s.beginPath();
      s.arc(rnd() * W, rnd() * HC * 1.6, 0.6 + rnd() * 1.4, 0, 7);
      s.fill();
    }
    // A logo acesa: brilho pintado uma vez
    const q = Math.min(P[N].s * D, 2),
      al = quadro(1320 * q, 800 * q),
      l = al.getContext('2d');
    l.scale(q, q);
    const logo = (k) => {
      l.fillStyle = l.strokeStyle = k;
      tracado(l, 0, FIM);
      l.fill(NOME);
      l.save();
      estrelaEm(l);
      l.fill(ESTRELA);
      l.restore();
    };
    l.shadowColor = 'rgb(255 176 70/.9)';
    l.shadowBlur = 62 * q;
    logo('#ffd98a');
    l.shadowBlur = 22 * q;
    logo('#ffe7b0');
    l.shadowBlur = 0;
    logo('#fffaf0');
    aceso = al;
    desenha();
  }
  const estrelaEm = (g) => {
    g.translate(1032, 118);
    g.scale(1.35, 1.35);
    g.translate(-1032, -116);
  };
  function tracado(g, a, b, dy = 0, extra = 0) {
    g.lineCap = g.lineJoin = 'round';
    let esp = -1;
    for (let i = a; i < b; i++) {
      const p = T[i],
        q = T[i + 1],
        f = Math.min(1, b - i),
        w = Math.round((p[2] + q[2]) * 3) / 3 + extra;
      if (w !== esp) {
        if (esp >= 0) g.stroke();
        esp = g.lineWidth = w;
        g.beginPath();
        g.moveTo(p[0], p[1] + dy);
      }
      g.lineTo(mix(p[0], q[0], f), mix(p[1], q[1], f) + dy);
    }
    if (esp >= 0) g.stroke();
  }
  function fio(a, b, k, dy, extra) {
    c.strokeStyle = k;
    tracado(c, a, b, dy, extra);
  }

  function enfeite(e, t, esc, giro) {
    if (t <= 0 && !e.f) return;
    const p = T[e.j],
      r = e.r * esc * (e === foco ? 1.07 : 1),
      o = peca[e.n],
      m = o.m,
      w = m[0] * r,
      h = m[1] * r,
      x = -m[2] * r,
      y = (1.5 - m[3]) * r;
    c.save();
    c.translate(p[0], p[1] + p[2] * 0.5);
    c.rotate(giro);
    if (!e.f) {
      c.scale(t, t);
      c.drawImage(o, x, y, w, h);
    } else {
      // antes de a fita chegar, o enfeite já está ali, apagado; ao chegar, enche de baixo para cima
      if (t < 1) {
        const g = c.globalAlpha;
        c.globalAlpha = g * (e === foco ? 0.62 : 0.4);
        c.drawImage(o, x, y, w, h);
        c.globalAlpha = g;
      }
      if (t > 0) {
        if (t < 1) {
          c.beginPath();
          c.rect(x, y + h * (1 - t), w, h);
          c.clip();
        }
        c.drawImage(o, x, y, w, h);
      }
    }
    c.restore();
  }

  function casa(x, y, w, h, q, u, n) {
    c.fillStyle = cor(q > 0.5 ? [40, 4, 9] : [34, 3, 8], [27, 2, 7], n);
    c.fillRect(x - w / 2, y - h, w, h + 40);
    c.beginPath();
    c.moveTo(x - w * 0.62, y - h);
    c.lineTo(x, y - h - w * 0.6);
    c.lineTo(x + w * 0.62, y - h);
    c.fill();
    c.strokeStyle = cor([112, 52, 48], [84, 36, 36], n);
    c.lineWidth = 3 * u;
    c.beginPath();
    c.moveTo(x - w * 0.62, y - h);
    c.lineTo(x, y - h - w * 0.6);
    c.lineTo(x + w * 0.62, y - h);
    c.stroke();
    c.fillStyle = '#f2b457';
    const a = w * 0.17;
    c.fillRect(x - w * 0.28, y - h * 0.72, a, a * 1.2);
    if (q > 0.25) c.fillRect(x + w * 0.1, y - h * 0.72, a, a * 1.2);
  }
  function serra(y, alt, k, n, fase) {
    if (y - alt * 1.3 > HC) return;
    c.fillStyle = k;
    c.beginPath();
    c.moveTo(0, HC + 9);
    c.lineTo(0, y);
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * W,
        h = alt * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.1 + fase)));
      c.quadraticCurveTo(x - (W / n) * 0.5, y - h * 1.25, x, y - h * 0.35);
    }
    c.lineTo(W, HC + 9);
    c.fill();
  }
  function onda(y, k, a, b) {
    c.fillStyle = k;
    c.beginPath();
    c.moveTo(0, HC + 9);
    c.lineTo(0, y - a);
    c.quadraticCurveTo(W * 0.35, y - a * 2.4, W * 0.6, y);
    c.quadraticCurveTo(W * 0.85, y + b, W, y - a * 0.7);
    c.lineTo(W, HC + 9);
    c.fill();
  }

  function fundo(p, gy, br) {
    const esc = raiz.classList.contains('dark'),
      a = lim((esc ? 0.45 : 0) + (p / N) * (esc ? 0.55 : 1)),
      n = Math.max(br, esc ? 0.55 : 0),
      u = Math.max(0.7, H / 900),
      b = P[0].sy,
      cam = (f) => b + (gy - b) * f;
    const g = c.createLinearGradient(0, 0, 0, HC);
    g.addColorStop(0, cor([34, 1, 8], [14, 1, 9], a));
    g.addColorStop(0.6, cor([74, 8, 16], [34, 2, 12], a));
    g.addColorStop(1, cor([112, 26, 26], [60, 6, 15], a));
    c.fillStyle = g;
    c.fillRect(0, 0, W, HC);
    c.globalAlpha = lim(0.1 + a);
    c.drawImage(ceu, 0, mix(-HC * 0.6, 0, p / N));
    c.globalAlpha = 1;
    c.fillStyle = '#ffe2cf';
    const alt = P[1].s * 560;
    for (const [x, h, s] of NUVEM) {
      const yy = cam(0.55) - h * alt - H * 0.12,
        w = 190 * u * s;
      if (yy < -90 || yy > HC + 90) continue;
      c.globalAlpha = 0.13 * (1 - br);
      c.beginPath();
      for (const [dx, dy, r] of [
        [-0.5, 0.08, 0.24],
        [-0.2, -0.06, 0.34],
        [0.15, 0, 0.3],
        [0.45, 0.1, 0.2],
      ]) {
        c.moveTo(x * W + dx * w + r * w, yy + dy * w);
        c.ellipse(x * W + dx * w, yy + dy * w, r * w, r * w * 0.52, 0, 0, 7);
      }
      c.fill();
      c.globalAlpha = 1;
    }
    serra(cam(0.22) - 24 * u, 150 * u, cor([66, 9, 17], [40, 4, 12], n), 5, 1.3);
    serra(cam(0.36) - 14 * u, 96 * u, cor([48, 5, 12], [32, 2, 9], n), 8, 0.4);
    const yv = cam(0.56) - 10 * u;
    if (yv < HC + 90 * u) {
      c.lineCap = c.lineJoin = 'round';
      for (const [x, w, h, q] of VILA) casa(x * W, yv, w * u, h * u, q, u, n);
      onda(yv + 4 * u, cor([186, 150, 128], [74, 22, 27], n), 4 * u, 14 * u);
    }
    if (gy < HC + 60) onda(gy, cor([232, 214, 186], esc && !br ? [206, 180, 158] : [46, 4, 11], Math.max(br, esc ? 1 : 0)), 8, 14);
  }

  // ---------- Movimento: a árvore persegue a rolagem e desacelera, em vez de colar nela ----------
  const sai = (i) => (i ? INI[i] : FOLGA),
    alvoP = (y) => {
      if (y >= INI[N]) return N;
      let i = 0;
      while (i < N - 1 && y >= INI[i + 1]) i++;
      return i + lim((y - sai(i)) / (INI[i + 1] - sai(i)));
    };
  let pos = 0,
    vel = 0,
    brilho = 0,
    espera = 0,
    perna = 0,
    impulso = 0,
    rodando = 0,
    antes = 0,
    ultimo = -1;
  const lista = () => corpo.classList.contains('lista'),
    topo = () => $('trilho').offsetTop,
    rola = () => scrollY - topo(),
    visivel = () => {
      const y = rola();
      return y < TOTAL + HC && y > -innerHeight;
    };
  function passoAnim(t) {
    rodando = 0;
    if (lista()) return;
    if (toque.matches && nitidez > 1.5) {
      lentas = Math.max(0, lentas + (t - antes > 25 ? 1 : -0.5));
      if (lentas > 16) {
        nitidez = 1.5;
        try {
          localStorage.setItem('arvore-nitidez', nitidez);
        } catch {}
      }
    }
    const alvo = alvoP(rola()),
      real = lim(t - antes, 8, 400) / 1000,
      dt = lim(t - antes, 8, 50);
    antes = t;
    const s = dt / 1000,
      w = calmo.matches ? 13 : 8.5,
      x = pos - alvo,
      k = (vel + w * x) * s,
      q = Math.exp(-w * s);
    pos = lim(alvo + (x + k) * q, 0, N);
    vel = (vel - w * k) * q;
    if (Math.abs(alvo - pos) < 0.0005 && Math.abs(vel) < 0.01) {
      pos = alvo;
      vel = 0;
    }
    const pa = pernaDe();
    perna = pa + (perna - pa) * Math.exp(-w * s);
    if (Math.abs(pa - perna) < 0.002) perna = pa;
    // A luz segue a rolagem, com um limite de velocidade para ninguém perder o momento. O impulso de quem tem pressa acelera
    impulso = lim(impulso - real * 0.45);
    const luz = luzDe(pos);
    brilho += lim(luz - brilho, -real / 0.6, real / mix(1.9, 0.6, impulso));
    if (visto && brilho < 0.5 && rola() < INI[N]) visto = false;
    // Acesa, a logo ainda fica um instante na tela. O botão conta esse tempo junto: quando ele enche, a página está livre
    if (!visto) espera = brilho === 1 && luz === 1 ? lim(espera + real / mix(0.8, 0.15, impulso)) : 0;
    desenha();
    if (espera === 1 && !visto) libera();
    if ((pos !== alvo || perna !== pa || brilho !== luz || (brilho === 1 && !visto)) && visivel())
      rodando = requestAnimationFrame(passoAnim);
    else if (D > nitidez) {
      // parada, ninguém vê a troca
      medir();
      desenha();
    }
  }
  // Na folga da base a árvore não sai do lugar, mas a primeira volta do traço vai se preenchendo com a rolagem
  const pernaDe = () => lim(rola() / (FOLGA || 1));
  const luzDe = (p) => lim((p - (N - 1) - 0.36) / 0.6);
  function pede() {
    if (!rodando && visivel()) {
      if (!arvore && W && !lista()) pinta();
      antes = performance.now();
      rodando = requestAnimationFrame(passoAnim);
    }
  }

  function desenha() {
    if (!arvore || lista()) return;
    const p = pos,
      i = Math.min(Math.floor(p), N - 1),
      f = p - i,
      ult = i === N - 1,
      e = sua(ult ? lim((f - 0.03) / 0.33) : lim((f - 0.08) / 0.84)),
      a = P[i],
      b = P[i + 1];
    const s = Math.exp(mix(Math.log(a.s), Math.log(b.s), e)),
      u = mix(i ? a.u : a.u * perna, b.u, e);
    const mx = mix(a.x - (a.sx - W / 2) / a.s, b.x - (b.sx - W / 2) / b.s, e),
      my = mix(a.y - (a.sy - H / 2) / a.s, b.y - (b.sy - H / 2) / b.s, e),
      gy = (CHAO - my) * s + H / 2;
    const br = ult ? brilho : 0,
      corre = ((t) => t * t * (3 - 2 * t))(lim((br - 0.22) / 0.78)),
      some = 1 - 0.95 * corre; // br: a luz sai da estrela e percorre a logo
    c.setTransform(D, 0, 0, D, 0, 0);
    fundo(p, gy, Math.max(corre, sua(lim(br * 3.4)))); // o cenário escurece antes, para a luz ser só da logo

    c.save();
    c.translate(W / 2, H / 2);
    c.scale(s, s);
    c.translate(-mx, -my);
    if (gy < HC + 60 && br < 1) {
      c.fillStyle = `rgb(93 1 8/${0.13 * (1 - br)})`;
      c.beginPath();
      c.ellipse(EIXO + 20, CHAO + 4, 250, 13, 0, 0, 7);
      c.fill();
    }
    c.globalAlpha = some;
    c.drawImage(arvore.o, arvore.x0, arvore.y0, arvore.w, arvore.h);
    c.globalAlpha = 1;
    const nome = i === 0 ? 1 - lim((f - 0.1) / 0.3) : ult ? lim((f - 0.15) / 0.18) : 0;
    if (nome > 0) {
      c.globalAlpha = nome * (ult ? 0.5 : 1);
      c.fillStyle = CREME;
      c.fill(NOME);
      c.globalAlpha = 1;
    }
    if (u < FIM) {
      c.strokeStyle = 'rgb(255 246 223/.17)';
      c.lineWidth = 14;
      c.lineCap = c.lineJoin = 'round';
      c.beginPath();
      for (let q = Math.floor(u); q <= FIM; q++) c.lineTo(T[q][0], T[q][1]);
      c.stroke();
    }
    if (corre < 0.5) fio(0, u, `rgb(6 24 6/${0.5 * (1 - corre * 2)})`, 4, 1);
    fio(0, u, CREME, 0, 0);
    c.save();
    estrelaEm(c);
    c.fillStyle = br > 0 ? '#ffe2a0' : '#b9a27c';
    c.fill(ESTRELA);
    c.restore();
    for (const j of LUZ) {
      if (j > u) break;
      const q = T[j],
        y = q[1] + q[2] + 1.5;
      c.globalAlpha = 0.3 * some;
      c.fillStyle = '#ffc65c';
      c.beginPath();
      c.arc(q[0], y, 7, 0, 7);
      c.fill();
      c.globalAlpha = some;
      c.fillStyle = '#ffe3a3';
      c.beginPath();
      c.arc(q[0], y, 2.8, 0, 7);
      c.fill();
    }
    // Os enfeites pequenos recuam quando um mockup cresce na frente deles
    const G = E.find((o) => o.larga && Math.abs(p - o.p) < 0.5),
      gp = G ? sua(1 - lim((Math.abs(p - G.p) - 0.12) / 0.38)) : 0;
    for (const o of M) {
      let t = sua(lim((u - o.j) / 14));
      if (gp) {
        const R = G.r * P[G.p].f,
          x = (T[o.j][0] - T[G.j][0]) / (R * 1.9),
          y = (T[o.j][1] + 14 - T[G.j][1] - 1.5 * R) / (R * 1.35);
        if (x * x + y * y < 1) t *= 1 - gp;
      }
      c.globalAlpha = some;
      enfeite(o, t, 1, 0.05 * Math.sin(o.j + p * 4));
    }
    c.globalAlpha = some;
    let da = null;
    for (const o of E) {
      const d = p - o.p;
      if (Math.abs(d) < 0.5) {
        da = o;
        continue;
      }
      enfeite(o, d > 0 ? 1 : 0, o.i, 0);
    }
    if (da) {
      const d = p - da.p,
        perto = sua(1 - lim((Math.abs(d) - 0.12) / 0.38));
      enfeite(da, sua(lim((d + 0.42) / 0.36)), mix(da.i, P[da.p].f, perto), 0.1 * Math.sin(d * 11) * Math.exp(-Math.abs(d) * 4));
    }
    c.globalAlpha = 1;
    if (br > 0) {
      const estrela = sua(lim(br / 0.22)),
        r = corre * 1410;
      if (r > 0)
        for (const [k, q] of [
          [1, 0.4],
          [0.9, 0.55],
          [0.8, 1],
        ]) {
          c.save();
          c.beginPath();
          c.arc(1032, 92, r * k, 0, 7);
          c.clip();
          c.globalAlpha = q;
          c.drawImage(aceso, 0, 0, 1320, 800);
          c.restore();
        }
      const R = 60 + 190 * estrela + 90 * corre + 70 * Math.sin(Math.PI * lim(br / 0.34)) + (visto ? 0 : 60 * Math.sin(Math.PI * espera)),
        h = c.createRadialGradient(1032, 92, 4, 1032, 92, R);
      h.addColorStop(0, `rgb(255 224 150/${0.85 * estrela})`);
      h.addColorStop(0.25, `rgb(255 180 80/${0.36 * estrela})`);
      h.addColorStop(1, 'rgb(255 170 70/0)');
      c.fillStyle = h;
      c.fillRect(1032 - R, 92 - R, 2 * R, 2 * R);
      c.save();
      estrelaEm(c);
      c.fillStyle = '#fffaf0';
      c.fill(ESTRELA);
      c.restore();
    }
    c.restore();
    cena = { s, mx, my, p };
    guiar();
    art.forEach((el, j) => {
      if (j === N) return;
      const q = P[j],
        d = p - j,
        v = sua(1 - lim((Math.abs(d) - (j ? 0.2 : 0.1)) / 0.27));
      el.style.visibility = v > 0.01 ? 'visible' : 'hidden';
      if (v <= 0.01) return;
      el.style.opacity = v;
      el.style.transform = `translate3d(${q.cx}px,${q.cy + (j ? d * 70 : gy - q.sy)}px,0)`;
    });
    const n = Math.round(p);
    if (n !== ultimo) {
      ultimo = n;
      $('nome').textContent = nomeDe(art[n]);
      $('desce').disabled = !n;
      $('sobe').disabled = n === N;
      [...$('mapa').firstChild.children].forEach((l, j) => {
        const b = l.firstChild;
        b.className = j === n ? 'aqui' : '';
        j === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
      });
      [...$('passos').children].forEach((l, j) => (l.className = j <= n ? 'foi' : ''));
      [...$('trilha').children].forEach((l, j) => {
        const b = l.firstChild;
        b.className = j === n ? 'aqui' : j < n ? 'foi' : '';
        j === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current');
      });
    }
    estado();
  }

  // ---------- Enfeites clicáveis ----------
  const lugar = (e) => {
    const t = T[e.j],
      r = e.r * (e.i || 1),
      v = (x, y) => [(x - cena.mx) * cena.s + W / 2, (y - cena.my) * cena.s + H / 2],
      at = e.f && Math.abs(cena.p - e.p) < 0.3,
      k = at ? e.r * P[e.p].f : r,
      [x, y] = v(t[0], t[1] + t[2] * 0.5 + 1.5 * k);
    return { x, y, r: k * cena.s, rx: k * cena.s * (e.larga ? 1.7 : 1) };
  };
  const aqui = () => Math.round(cena.p);
  // Um anel discreto marca o próximo enfeite, quando ele está à vista
  function guiar() {
    const n = aqui() + 1,
      e = E[n - 1],
      el = $('pista');
    let ok = e && Math.abs(cena.p - aqui()) < 0.04 && cena.p < N - 1;
    if (ok) {
      const q = lugar(e),
        R = Math.max(q.r * 1.15, 15);
      ok = q.x > (trilha ? 190 : 0) + R && q.x < W - R && q.y > 70 + R && q.y < H - R - (trilha ? 0 : 70);
      const a = art[n - 1],
        b = P[n - 1];
      if (ok && n > 1 && q.x + R > b.cx && q.y + R > b.cy && q.y - R < b.cy + a.offsetHeight) ok = false;
      if (ok) {
        el.style.width = el.style.height = 2 * R + 'px';
        el.style.translate = `${q.x - R}px ${q.y - R}px`;
      }
    }
    el.classList.toggle('on', !!ok);
  }
  function acha(x, y, folga) {
    let m = null,
      d = 1;
    const cada = (o, f) => {
      const q = lugar(o),
        a = Math.hypot((x - q.x) / Math.max(q.rx * f, folga), (y - q.y) / Math.max(q.r * f, folga));
      if (a < d) {
        d = a;
        m = o;
      }
    };
    for (const e of E) cada(e, 1.1);
    if (!m) for (const o of M) if (o.p !== aqui()) cada(o, 1.3);
    return m;
  }
  function acende(e) {
    if (e === foco) return;
    foco = e;
    tela.style.cursor = e ? 'pointer' : '';
    const d = $('dica');
    d.classList.toggle('on', !!e);
    if (e) {
      const q = lugar(e),
        ja = e.f && e.p === aqui();
      d.textContent = ja ? (en() ? 'See the slides' : 'Ver na apresentação') : nomeDe(art[e.p]);
      const w = d.offsetWidth;
      d.style.translate = `${lim(q.x - w / 2, 8, W - w - 8)}px ${Math.max(70, q.y - q.r * 1.1 - 42)}px`;
    }
    desenha();
  }
  tela.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && acende(acha(e.offsetX, e.offsetY, 14)));
  tela.addEventListener('pointerleave', () => acende(null));
  tela.addEventListener('click', (e) => {
    const o = acha(e.offsetX, e.offsetY, 24);
    if (!o) return;
    acende(null);
    o.f && o.p === aqui() ? abreSlides(o.p, 0) : vai(o.p);
  });

  // ---------- Navegação ----------
  let dest = null,
    solta = 0;
  const vai = (n) => {
    fixo = null;
    dest = n = lim(n, 0, N);
    clearTimeout(solta);
    solta = setTimeout(() => (dest = null), 900);
    scrollTo({ top: topo() + INI[n] + (n === N ? 8 : 0), behavior: suave() });
  };
  const passa = (d) => vai((dest ?? aqui()) + d);
  $('desce').onclick = () => passa(-1);
  $('sobe').onclick = () => passa(1);
  $('trilha').onclick = (e) => {
    const b = e.target.closest('button');
    b && vai(+b.dataset.i);
  };
  $('subir').onclick = () => vai(1);
  $('passos').innerHTML = '<i></i>'.repeat(N + 1);
  const elos = [...document.querySelectorAll('#partes a:not(.sai)')],
    PARTE = ['trilho', 'ebook', 'avaliacao'];
  elos.forEach(
    (a, i) =>
      (a.onclick = (e) => {
        e.preventDefault();
        if (i) {
          libera();
          $(PARTE[i]).scrollIntoView({ behavior: 'auto' });
        } else scrollTo({ top: topo(), behavior: 'auto' });
      }),
  );
  $('segue').onclick = () => {
    libera();
    $('ebook').scrollIntoView({ behavior: suave() });
  };
  // Quem sobe a árvore só passa dela depois de ver a logo acesa, em toda subida. O menu e a tecla Tab liberam na hora
  let visto = false,
    fase = -1;
  // Uma linha que se enche diz o que está acontecendo, quanto falta e de quem é a vez: 0 da pessoa (rolar), 1 da página (acender), 2 pronto
  const FASE = [
    ['A logo já vai acender', 'The logo is about to light'],
    ['Acendendo a logo', 'Lighting the logo'],
    ['Ver o e-book', 'See the e-book'],
  ];
  function enche() {
    const b = $('segue'),
      n = visto && brilho === 1 ? 2 : luzDe(pos) === 1 ? 1 : 0;
    b.style.setProperty('--p', n === 2 ? 1 : 0.8 * brilho + 0.2 * (visto ? 0 : espera));
    if (n === fase) return;
    fase = n;
    corpo.dataset.luz = n;
    $('acao').textContent = FASE[n][en() ? 1 : 0];
    b.classList.toggle('pronto', n === 2);
    b.disabled = n < 2;
  }
  // Um gesto, uma parada. No toque: a árvore acompanha o dedo e, ao soltar, vai para a decoração vizinha ou volta para a atual.
  // Na base (até o botão encher) e depois da logo acesa a rolagem é a normal do navegador
  const pouso = (n) => (n ? INI[n] + (n === N ? 8 : 0) : FOLGA);
  let mao = null;
  const solto = () => (raiz.style.scrollSnapType = '');
  if (!calmo.matches) {
    const area = $('trilho');
    area.addEventListener(
      'touchstart',
      (e) => {
        const y = rola();
        mao = null;
        if (
          !toque.matches ||
          e.touches.length > 1 ||
          lista() ||
          e.target.closest('#mapa') ||
          (window.visualViewport?.scale || 1) > 1.02 ||
          y < -2 ||
          y > INI[N] + 60
        )
          return;
        IMAS[0].style.scrollSnapAlign = 'none';
        const d = e.touches[0];
        mao = {
          x: d.clientX,
          y: d.clientY,
          t: e.timeStamp,
          n: Math.round(alvoP(y)),
          base: y,
          dono: null,
          v: 0,
          uy: d.clientY,
          ut: e.timeStamp,
        };
      },
      { passive: true },
    );
    area.addEventListener(
      'touchmove',
      (e) => {
        if (!mao) return;
        if (e.touches.length > 1) {
          mao = null;
          solto();
          return;
        }
        const d = e.touches[0],
          dy = mao.y - d.clientY;
        if (mao.dono === null) {
          if (Math.abs(dy) < 2 && Math.abs(mao.x - d.clientX) < 2) return;
          const sobe = dy > 0;
          mao.dono =
            Math.abs(dy) >= Math.abs(mao.x - d.clientX) &&
            !(mao.n === 0 && (!sobe || mao.base < FOLGA - 2)) &&
            !(mao.n === N && sobe && !corpo.classList.contains('preso'));
          if (mao.dono || (!sobe && !mao.n)) raiz.style.scrollSnapType = 'none';
          else solto();
        }
        if (!mao.dono || !e.cancelable) {
          mao = null;
          return;
        }
        e.preventDefault();
        const dt = e.timeStamp - mao.ut;
        if (dt > 0) {
          mao.v = (0.6 * (mao.uy - d.clientY)) / dt + 0.4 * mao.v;
          mao.uy = d.clientY;
          mao.ut = e.timeStamp;
        }
        scrollTo({ top: topo() + lim(mao.base + dy, pouso(Math.max(0, mao.n - 1)), pouso(Math.min(N, mao.n + 1))), behavior: 'instant' });
        mao.dy = dy;
      },
      { passive: false },
    );
    const larga = (e) => {
      if (!mao?.dono) {
        mao = null;
        return;
      }
      const { n, dy = 0, v, ut } = mao,
        parado = e.timeStamp - ut > 120,
        rapido = !parado && Math.abs(v) > 0.15 && Math.abs(dy) > 18 && v * dy > 0;
      mao = null;
      const alvo = lim(n + (rapido || Math.abs(dy) > (INI[2] - INI[1]) * 0.35 ? Math.sign(dy) : 0), 0, N);
      scrollTo({ top: topo() + pouso(alvo), behavior: 'instant' });
      requestAnimationFrame(solto);
    };
    area.addEventListener('touchend', larga);
    area.addEventListener('touchcancel', larga);
    // Quem sai da base para cima sai de vez; descendo de novo, a base volta a segurar. E ninguém fica parado entre duas decorações
    let tocando = false,
      assenta = 0,
      ty = 0;
    const fim = () => {
        tocando = false;
        espreita();
      },
      espreita = () => {
        clearTimeout(assenta);
        assenta = setTimeout(() => {
          const y = rola();
          if (tocando || !toque.matches || lista() || y <= FOLGA + 2 || y >= INI[N] - 2) return;
          const n = Math.round(alvoP(y));
          if (Math.abs(pouso(n) - y) > 2) scrollTo({ top: topo() + pouso(n), behavior: 'instant' });
        }, 180);
      };
    addEventListener(
      'touchstart',
      (e) => {
        tocando = true;
        if (rola() < -2) IMAS[0].style.scrollSnapAlign = '';
        ty = e.touches[0].clientY;
      },
      { passive: true },
    );
    addEventListener(
      'touchmove',
      (e) => {
        if (!mao && rola() < -2 && e.touches[0].clientY < ty) solto();
      },
      { passive: true },
    );
    addEventListener('touchend', fim, { passive: true });
    addEventListener('touchcancel', fim, { passive: true });
    addEventListener('scroll', espreita, { passive: true });
  }
  // Insistir na rolagem com a página presa tem resposta: o botão pulsa e a luz corre mais, até soltar a página
  // Na roda do mouse e no trackpad: a primeira volta anda uma decoração e o resto do mesmo gesto (a inércia) é absorvido.
  // Insistir segue andando, uma por vez. O gesto que chega para na base; o seguinte rola livre e para com o botão cheio; só outro sobe a árvore
  let fixo = null,
    tRoda = -1e4,
    tPasso = -1e4,
    rumo = 0,
    forte = 0,
    soma = 0,
    andou = false,
    fora = false,
    folego = 380,
    pico = 0,
    vale = 0,
    yRoda = 0;
  const segura = () => {
      if (Math.abs(rola() - fixo) > 1) scrollTo({ top: topo() + fixo, behavior: 'instant' });
    },
    guia = () => !lista() && !calmo.matches;
  const prende = (y, t) => {
      fixo = y;
      fora = false;
      andou = true;
      tPasso = t;
      folego = 800;
      segura();
    },
    livre = (y, s) => (s < 0 ? y <= FOLGA + 1 : y < FOLGA - 1 || (y >= INI[N] - 1 && !corpo.classList.contains('preso')));
  addEventListener(
    'wheel',
    (e) => {
      if (!guia() || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.target.closest?.('dialog,#mapa')) return;
      const d = e.deltaY * [1, 40, innerHeight][e.deltaMode],
        a = Math.abs(d),
        s = Math.sign(d),
        t = e.timeStamp,
        desde = t - tPasso;
      if (t - tRoda > 400) {
        fixo = null;
        fora = false;
      }
      if (
        s !== rumo ||
        (t - tRoda > 160 && desde > 250) ||
        (desde > folego && ((vale < pico * 0.6 && a > vale * 1.5 + 6) || (a >= 80 && a === forte)))
      ) {
        andou = false;
        soma = pico = 0;
      }
      if (a >= pico) pico = vale = a;
      else vale = Math.min(vale, a);
      tRoda = t;
      rumo = s;
      forte = a;
      const y = fixo ?? rola();
      if (y < -2 || y > INI[N] + 20) {
        fora = true;
        return;
      }
      if (fora) {
        if (e.cancelable) e.preventDefault();
        return prende(s > 0 ? 0 : pouso(N), t);
      }
      if (!andou && livre(y, s)) {
        fixo = null;
        return;
      }
      if (e.cancelable) e.preventDefault();
      const n = Math.round(alvoP(y));
      fixo ??= y < FOLGA ? y : pouso(n);
      if (!andou && Math.abs((soma += d)) >= 30) {
        andou = true;
        tPasso = t;
        folego = 380;
        fixo = pouso(lim(n + s, 0, N));
      }
      segura();
    },
    { passive: false },
  );
  addEventListener(
    'scroll',
    () => {
      const y = rola(),
        a = yRoda,
        t = performance.now();
      yRoda = y;
      if (!guia() || t - tRoda > 300) return;
      if (fixo !== null) return segura();
      if (rumo > 0 && a < -2 && y > 0) prende(0, t);
      else if (rumo > 0 && a >= 0 && a < FOLGA - 1 && y > FOLGA) prende(FOLGA, t);
      else if (rumo < 0 && a > pouso(N) + 2 && y < pouso(N)) prende(pouso(N), t);
    },
    { passive: true },
  );
  // No teclado, as teclas de rolar também andam uma decoração
  addEventListener('keydown', (e) => {
    const s = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1, ' ': e.shiftKey ? -1 : 1 }[e.key],
      y = rola(),
      t = e.timeStamp;
    if (
      !s ||
      !guia() ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      y > INI[N] + 20 ||
      e.target.closest?.('dialog,#mapa,input,select,textarea' + (e.key === ' ' ? ',button,a' : ''))
    )
      return;
    const lado = e.key.startsWith('ArrowL') || e.key.startsWith('ArrowR');
    if (lado && y < -2) {
      if (s > 0) {
        e.preventDefault();
        tPasso = t;
        prende(0, t);
      }
      return;
    }
    if (!lado && (y < -2 || livre(y, s))) {
      fixo = null;
      tRoda = t;
      rumo = s;
      return;
    }
    const n = Math.round(alvoP(y));
    if (n === N && s > 0) return;
    e.preventDefault();
    if (t - tPasso < (e.repeat ? 380 : 120)) return;
    tPasso = t;
    fixo = pouso(lim(n + s, 0, N));
    segura();
  });
  const forca = (d) => {
    if (d <= 0 || !corpo.classList.contains('preso') || rola() < INI[N] - 2) return;
    impulso = lim(impulso + Math.min(d, 240) / 1000);
    $('segue').classList.add('pulsa');
  };
  let dedo = 0;
  addEventListener('wheel', (e) => forca(e.deltaY * (e.deltaMode ? 30 : 1)), { passive: true });
  addEventListener('touchstart', (e) => (dedo = e.touches[0].clientY), { passive: true });
  addEventListener(
    'touchmove',
    (e) => {
      const y = e.touches[0].clientY;
      forca((dedo - y) * 2.5);
      dedo = y;
    },
    { passive: true },
  );
  addEventListener('keydown', (e) => ['ArrowDown', 'PageDown', 'End', ' '].includes(e.key) && forca(240));
  $('segue').addEventListener('animationend', () => $('segue').classList.remove('pulsa'));
  function libera() {
    visto = true;
    corpo.classList.remove('preso');
    if (cena) estado();
  }
  addEventListener('keydown', (e) => e.key === 'Tab' && libera());
  // O cabeçalho do portfólio aparece no começo e no fim; no meio, só o menu do projeto.
  // Depois da árvore, rolar para cima com vontade também o traz de volta. Na árvore nunca, e os pulos da própria página não contam.
  let ultimoY = scrollY,
    sobra = 0,
    cabeca = false,
    quieto = 0;
  addEventListener('click', () => (quieto = performance.now() + 2500), true);
  addEventListener('scrollend', () => (quieto = Math.min(quieto, performance.now() + 60)));
  for (const t of ['wheel', 'touchmove']) addEventListener(t, () => (quieto = 0), { passive: true });
  function rumoCabeca(pode) {
    const d = scrollY - ultimoY;
    ultimoY = scrollY;
    if (!pode) ((sobra = 0), (cabeca = false));
    else if (performance.now() < quieto) sobra = 0;
    else if (d) {
      sobra = Math.sign(d) === Math.sign(sobra) ? sobra + d : d;
      if (sobra < -80) cabeca = true;
      else if (sobra > 8) cabeca = false;
    }
    corpo.classList.toggle('mostra-topo', cabeca);
  }
  function estado() {
    const y = scrollY,
      t = topo();
    if (!visto && !lista() && TOTAL) {
      if (y > t + TOTAL + innerHeight * 0.3 && !corpo.classList.contains('preso')) visto = true;
      else corpo.classList.toggle('preso', y > t + FOLGA);
    }
    const preso = corpo.classList.contains('preso'),
      meio = y + innerHeight * 0.45,
      n = preso ? 0 : meio > $('avaliacao').offsetTop ? 2 : meio > $('ebook').offsetTop ? 1 : 0;
    const fim = !preso && ($('rodape').getBoundingClientRect().top < innerHeight * 0.72 || y + innerHeight > raiz.scrollHeight - 4),
      dentro = !fim && y > t - innerHeight * 0.3;
    const naArvore = !lista() && y < t + TOTAL + 60 && y > t - 90;
    corpo.classList.toggle('subindo', dentro && naArvore);
    rumoCabeca(dentro && !preso && !naArvore);
    corpo.classList.toggle('final', pos > N - 1 + 0.46 && y < t + TOTAL + 120);
    $('subir').style.setProperty('--p', perna);
    enche();
    if (corpo.classList.contains('dentro') !== dentro) corpo.classList.toggle('dentro', dentro);
    if (!dentro || n) fechaMapa();
    corpo.classList.toggle('parado', !visivel());
    elos.forEach((a, i) => {
      if (a.classList.contains('aqui') === (i === n)) return;
      a.classList.toggle('aqui', i === n);
      i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    });
  }
  $('volta').onclick = () => scrollTo({ top: 0, behavior: 'auto' });
  // O WB gira e leva ao início; as setas devolvem a pessoa ao ponto da página inicial em que ela estava
  document.querySelectorAll('[data-volta]').forEach((a) =>
    a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      try {
        sessionStorage.setItem('wyll-chegada', a.dataset.volta);
      } catch {}
      a.classList.toggle('gira', a.dataset.volta === 'inicio');
    }),
  );
  function modo(l, fica) {
    corpo.classList.toggle('lista', l);
    corpo.classList.remove('preso');
    rotulos();
    if (!l) {
      pos = brilho = perna = 0;
      ultimo = -1;
      medir();
    }
    if (!fica) scrollTo(0, topo());
    estado();
  }
  $('modo').onclick = () => modo(!lista());

  // ---------- E-book e apresentação ----------
  // e/g guarda as páginas em alta, para o caderno e para a tela cheia
  const pag = (n, i, t, arq = `g/${n}.webp`) =>
    `<div><img src="e/${arq}" ${i > 1 ? 'loading="lazy"' : ''} width="1280" height="720" alt="${t}" data-i="${i}"></div>`;
  const de = () => (en() ? 'of' : 'de'),
    altLivro = (i) => `E-book, ${en() ? 'page' : 'página'} ${i + 1}`;
  function fita(el, ant, prox, num, aoMudar) {
    const at = () => Math.round(el.scrollLeft / el.clientWidth) || 0,
      vaiP = (n, b = suave()) => el.scrollTo({ left: n * el.clientWidth, behavior: b });
    let guard = 0;
    const conta = () => {
      if (!el.clientWidth) return;
      const n = el.children.length,
        i = (guard = at());
      num.textContent = `${i + 1} ${de()} ${n}`;
      if (num.id === 'ln') $('ln2').textContent = num.textContent;
      ant.disabled = i < 1;
      prox.disabled = i >= n - 1;
      aoMudar?.(i);
    };
    el.addEventListener('scroll', conta, { passive: true });
    ant.onclick = () => vaiP(at() - 1);
    prox.onclick = () => vaiP(at() + 1);
    el.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) {
        e.preventDefault();
        vaiP(at() + d);
      }
    });
    return {
      conta,
      vai: vaiP,
      at,
      ultima: () => guard,
      refaz: () => {
        const g = guard;
        vaiP(g, 'auto');
        conta();
      },
    };
  }
  const CAP = [
    ['Capa', 'Cover', 0],
    ['Introdução', 'Introduction', 2],
    ['Símbolos', 'Symbols', 3],
    ['Estilos', 'Styles', 8],
    ['Trilha sonora', 'Soundtrack', 14],
    ['Cinema', 'Movies', 16],
    ['Sabores', 'Flavors', 22],
    ['Família', 'Family', 28],
    ['Advento', 'Advent', 31],
    ['Oração', 'Prayer', 34],
    ['Despedida', 'Farewell', 36],
  ];
  const LIVRO = Array.from({ length: 38 }, (_, i) => String(i).padStart(2, '0'));
  let capAtual = -1;
  const capitulo = (i) => {
    const n = CAP.findLastIndex((x) => x[2] <= i);
    if (n === capAtual) return;
    capAtual = n;
    const cs = $('caps');
    [...cs.children].forEach((b, j) => {
      b.classList.toggle('aqui', j === n);
      b.setAttribute('aria-pressed', j === n);
    });
    const b = cs.children[n];
    b && cs.scrollTo({ left: b.offsetLeft - cs.offsetLeft - cs.clientWidth / 2 + b.offsetWidth / 2, behavior: suave() });
  };
  // O caderno em 3D (caderno.js). Sem WebGL 2, o e-book continua como uma fita de imagens
  const deitaFita = () => {
      $('livro').className = 'fita';
      $('livro').removeAttribute('role');
      $('livro').innerHTML = LIVRO.map((n, i) => pag(n, i, altLivro(i), n + '.jpg')).join('');
      return fita($('livro'), $('la'), $('lp'), $('ln'), capitulo);
    },
    caderno = window.CADERNO?.($('livro'), {
      arquivo: (i) => `e/g/${LIVRO[i]}.webp`,
      aoMudar: (i) => {
        $('ln').textContent = $('ln2').textContent = `${i + 1} ${de()} ${LIVRO.length}`;
        $('la').disabled = i < 1;
        $('lp').disabled = i >= LIVRO.length - 1;
        $('livro').setAttribute('aria-label', altLivro(i));
        capitulo(i);
      },
      aoAbrir: () => amplia(),
      calmo,
      escuro: () => raiz.classList.contains('dark'),
    });
  let livro = caderno || deitaFita();
  if (caderno) {
    $('livro').className = 'caderno3d';
    $('livro').setAttribute('role', 'button');
    $('la').onclick = () => livro.vai(livro.at() - 1);
    $('lp').onclick = () => livro.vai(livro.at() + 1);
    $('livro').addEventListener('keydown', (e) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || livro !== caderno) return;
      e.preventDefault();
      amplia();
    });
    // se a placa de vídeo desistir no meio, a fita assume na mesma página
    caderno.perdeu = () => {
      const i = caderno.at();
      caderno.tela.remove();
      livro = deitaFita();
      livro.vai(i, 'auto');
      livro.conta();
    };
  }
  $('caps').onclick = (e) => {
    const b = e.target.closest('button');
    b && livro.vai(+b.dataset.i, caderno ? undefined : 'auto');
  };
  // Com o e-book à vista, as setas laterais viram as páginas mesmo sem clicar nele antes
  addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (
      !d ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      document.querySelector('dialog[open]') ||
      e.target.closest?.('input,select,textarea,#caps')
    )
      return;
    const r = $('livro').getBoundingClientRect(),
      m = innerHeight / 2;
    if (r.top < m && r.bottom > m) {
      e.preventDefault();
      livro.vai(livro.at() + d);
    }
  });
  // Janela com todos os slides à vista embaixo, para ficar claro quantos são
  let nomes = (i) => '',
    saida = null;
  const marcaTira = (i) => {
    $('pt').textContent = nomes(i);
    const t = $('tira');
    [...t.children].forEach((b, j) => {
      b.classList.toggle('aqui', j === i);
      b.setAttribute('aria-pressed', j === i);
    });
    const b = t.children[i];
    b && t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2, behavior: suave() });
  };
  const album = fita($('fita'), $('pa'), $('pp'), $('pn'), marcaTira);
  function abre(g, i, rotulo, fim) {
    nomes = rotulo;
    $('fita').innerHTML = g.map((n, k) => pag(n, Math.abs(k - i) > 1 ? 9 : 0, rotulo(k))).join('');
    $('tira').innerHTML = g
      .map(
        (n, k) =>
          `<button type="button" data-i="${k}" aria-label="${rotulo(k)}"><img src="e/mini/${n}.webp" alt="" loading="lazy" width="1280" height="720"></button>`,
      )
      .join('');
    $('album').classList.toggle('um', g.length < 2);
    saida = fim;
    $('album').showModal();
    raiz.style.overflow = 'hidden';
    album.vai(i, 'auto');
    $('fita').focus();
    album.conta();
  }
  $('tira').onclick = (e) => {
    const b = e.target.closest('button');
    b && album.vai(+b.dataset.i);
  };
  $('fecha').onclick = () => $('album').close();
  $('album').addEventListener('close', () => {
    raiz.style.overflow = '';
    saida?.(album.ultima());
  });
  const amplia = () =>
    abre(
      LIVRO,
      livro.at(),
      (i) => {
        const c = CAP.findLast((x) => x[2] <= i);
        return 'E-book: ' + (en() ? c[1] : c[0]);
      },
      (i) => livro.vai(i, 'auto'),
    );
  $('amplia').onclick = amplia;
  $('livro').onclick = (e) => e.target.tagName === 'IMG' && amplia();
  const SLIDE = {
    'm-canvas': ['Modelo de negócio', 'Business model'],
    'm-conceito': ['Conceito da logomarca', 'Logo concept'],
    'm-logo': ['Logomarca', 'Logo'],
    'm-negativo': ['Logomarca em negativo', 'Logo in negative'],
    'm-simbolo': ['Símbolo da marca', 'Brand symbol'],
    'm-simbolopn': ['Símbolo em positivo e negativo', 'Symbol in positive and negative'],
    'm-cores': ['Cores e variações', 'Colors and variations'],
    'm-fontes': ['Fontes', 'Fonts'],
    'm-camisas': ['Camisas', 'Shirts'],
    'm-enfeites': ['Enfeites para árvore', 'Tree ornaments'],
    'm-cartao': ['Cartão de visita', 'Business card'],
    'm-cartaoconceito': ['Conceito do cartão', 'Card concept'],
    'm-assinatura': ['Assinatura de e-mail', 'Email signature'],
    'm-assinaturaconceito': ['Conceito da assinatura', 'Signature concept'],
  };
  const grupo = (p) => art[p].dataset.g.split(','),
    rotuloDe = (g) => (i) => SLIDE[g[i]][en() ? 1 : 0],
    abreSlides = (p, i) => {
      const g = grupo(p);
      abre(g, i, rotuloDe(g));
    };
  // Cada etiqueta mostra as miniaturas dos seus slides e um botão que diz quantos são
  art.forEach((a, p) => {
    if (!a.dataset.g) return;
    const g = grupo(p),
      d = document.createElement('div'),
      mini = (n, i, c, l) =>
        `<button type="button" class="${c}" data-i="${i}" data-s="${n}"><img src="e/${c === 'mini' ? `mini/${n}.webp` : n + '.jpg'}" alt="" ${l} width="1280" height="720"></button>`;
    d.className = 'previas' + (g.length < 2 ? ' um' : '');
    d.innerHTML =
      '<span>' +
      g.map((n, i) => mini(n, i, 'mini', '')).join('') +
      '</span>' +
      `<button type="button" class="cheio ver" data-i="0" data-n="${g.length}"></button>`;
    a.append(d);
    a.insertAdjacentHTML('beforeend', mini(g[0], 0, 'pagina', 'loading="lazy"'));
    a.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      b && abreSlides(p, +b.dataset.i);
    });
  });

  // ---------- Conversa ----------
  const falas = document.querySelector('blockquote');
  [...falas.querySelectorAll('p')].forEach((p, i) => p.style.setProperty('--i', i));
  if (!calmo.matches && 'IntersectionObserver' in window) {
    falas.classList.add('espera');
    new IntersectionObserver(
      (x, o) => {
        if (x.some((v) => v.isIntersecting)) {
          falas.classList.add('chega');
          o.disconnect();
        }
      },
      { threshold: 0.25 },
    ).observe(falas);
  }

  // ---------- Idioma e tema, como no portfólio ----------
  const guardar = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch {}
    },
    ler = (k) => {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    };
  const TXT = [...document.querySelectorAll('[data-en]')].map((e) => [e, e.innerHTML]),
    ROT = [...document.querySelectorAll('[data-en-label]')].map((e) => [e, e.getAttribute('aria-label')]);
  // Menu das etapas no celular: a árvore de cima a baixo, cada linha com o seu enfeite
  const ICONE = [];
  function icones() {
    art.forEach((a, i) => {
      const n = i === 0 ? 'floco' : a.dataset.e;
      if (i < N) return (ICONE[i] = ENFEITES.pinta(n, ENFEITES.largo(n) ? 26 : 32));
      const o = (ICONE[i] = quadro(88, 88)),
        x = o.getContext('2d');
      x.translate(44, 44);
      x.scale(0.95, 0.95);
      x.translate(-1032, -89);
      x.fillStyle = '#ffcf6b';
      x.fill(ESTRELA);
    });
    monta();
  }
  function monta() {
    const ol = $('mapa').firstChild;
    ol.innerHTML = art.map((a, i) => `<li><button type="button" data-i="${i}">${nomeDe(a)}</button></li>`).join('');
    [...ol.children].forEach((l, i) => ICONE[i] && l.firstChild.prepend(ICONE[i]));
    ultimo = -1;
  }
  const fechaMapa = () => {
    try {
      $('mapa').hidePopover();
    } catch {}
  };
  $('mapa').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) {
      fechaMapa();
      vai(+b.dataset.i);
    }
  };
  $('mapa').addEventListener('toggle', (e) => {
    if (e.newState === 'open')
      ($('mapa').querySelector('.aqui')?.focus({ preventScroll: true }),
        $('mapa').querySelector('.aqui')?.scrollIntoView({ block: 'nearest' }));
  });
  function rotulos() {
    $('modo').textContent = lista() ? (en() ? 'See the tree' : 'Ver a árvore') : en() ? 'View everything' : 'Ver completo';
    document.querySelectorAll('.ver').forEach((b) => {
      const n = +b.dataset.n;
      b.textContent = n < 2 ? (en() ? 'See the slide' : 'Ver o slide') : en() ? `See all ${n} slides` : `Ver os ${n} slides`;
    });
    document
      .querySelectorAll('[data-s]')
      .forEach((b) => b.setAttribute('aria-label', (en() ? 'Enlarge: ' : 'Ampliar: ') + SLIDE[b.dataset.s][en() ? 1 : 0]));
    monta();
    $('trilha').innerHTML = art.map((a, i) => `<li><button type="button" data-i="${i}">${nomeDe(a)}</button></li>`).join('');
    fase = -1;
    $('livro')
      .querySelectorAll('img')
      .forEach((e, i) => (e.alt = altLivro(i)));
    $('caps').innerHTML = CAP.map(([a, b, i]) => `<button type="button" data-i="${i}">${en() ? b : a}</button>`).join('');
    capAtual = -1;
    livro.conta();
    ultimo = -1;
  }
  function idioma(l) {
    lingua = l;
    raiz.lang = en() ? 'en' : 'pt-BR';
    $('idioma').value = l;
    for (const [e, t] of TXT) e.innerHTML = en() ? e.dataset.en : t;
    for (const [e, t] of ROT) e.setAttribute('aria-label', en() ? e.dataset.enLabel : t);
    rotulos();
    lista() || medir();
  }
  $('idioma').onchange = (e) => {
    idioma(e.target.value);
    guardar('wyll-lang', e.target.value);
  };
  function tema(d) {
    raiz.classList.toggle('dark', d);
    desenha();
  }
  $('tema').onclick = () => {
    const d = !raiz.classList.contains('dark');
    tema(d);
    guardar('wyll-theme', d ? 'dark' : 'light');
  };

  // Neve: dois azulejos que o navegador desliza sozinho, sem redesenhar a árvore
  document.querySelectorAll('.neve').forEach((n, k) => {
    const o = quadro(600, 420),
      g = o.getContext('2d');
    g.fillStyle = '#fff';
    for (let i = 0; i < (k ? 13 : 22); i++) {
      g.globalAlpha = 0.5 + rnd() * 0.5;
      g.beginPath();
      g.arc(8 + rnd() * 584, 8 + rnd() * 404, k ? 1.8 + rnd() * 1.6 : 0.8 + rnd(), 0, 7);
      g.fill();
    }
    n.style.backgroundImage = `url(${o.toDataURL()})`;
  });

  let yAntes = 0,
    tAntes = 0;
  addEventListener(
    'scroll',
    (e) => {
      const v = (scrollY - yAntes) / Math.max(8, e.timeStamp - tAntes);
      yAntes = scrollY;
      tAntes = e.timeStamp;
      if (v > 3 && calmo.matches) impulso = Math.max(impulso, lim((v - 3) / 10, 0, 0.6));
      foco && acende(null);
      pede();
      estado();
    },
    { passive: true },
  );
  let lw = innerWidth,
    lh = innerHeight;
  addEventListener('resize', () => {
    livro.refaz();
    if (lista()) return;
    if (innerWidth === lw && innerWidth < 768 && Math.abs(innerHeight - lh) < 130) return;
    const y = rola(),
      p = alvoP(y),
      dentro = y >= 0 && y <= TOTAL;
    lw = innerWidth;
    lh = innerHeight;
    medir();
    if (dentro) {
      const i = Math.min(Math.floor(p), N - 1);
      scrollTo(0, topo() + (p >= N ? Math.max(INI[N] + 8, Math.min(y, TOTAL)) : p ? mix(sai(i), INI[i + 1], p - i) : Math.min(y, FOLGA)));
      pos = p;
      perna = pernaDe();
      brilho = luzDe(p);
      desenha();
    }
  });
  idioma(ler('wyll-lang') === 'en' ? 'en' : 'pt');
  ENFEITES.pronto.then(icones);
  Promise.race([Promise.allSettled([document.fonts?.ready, ENFEITES.pronto]), new Promise((r) => setTimeout(r, 2500))]).then(() => {
    prontos = true;
    lista() || medir();
  });
  if (calmo.matches) modo(true, true);
  // A luz sempre começa apagada, mesmo quando o navegador reabre a página já no fim da árvore
  pos = lista() ? 0 : alvoP(rola());
  perna = pernaDe();
  desenha();
  estado();
  pede();
  // Título, etiquetas, descrição e ficha vêm do Pages CMS, como no card. O que está no HTML fica valendo se a leitura falhar
  fetch('../projetos.json', { cache: 'no-cache' })
    .then((r) => r.json())
    .then((d) => {
      const p = d.projetos.find((x) => x.slug === 'elainemarcante');
      if (!p) return;
      const ab = $('abertura'),
        q = (s) => [...ab.querySelectorAll(s)],
        limpo = (s) =>
          String(s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/e-book/g, 'e&#8209;book'),
        igual = (a, b) => {
          const x = document.createElement('i');
          x.innerHTML = a;
          const m = x.textContent;
          x.innerHTML = b;
          return m.replace(/\u2011/g, '-') === x.textContent.replace(/\u2011/g, '-');
        };
      let mudou = false;
      const poe = (e, c) => {
        if (!e || !c?.pt) return;
        const pt = limpo(c.pt),
          ing = limpo(c.en || c.pt),
          i = TXT.findIndex((x) => x[0] === e);
        if ((i >= 0 && igual(TXT[i][1], pt) && igual(e.dataset.en, ing)) || (i < 0 && pt === ing && igual(e.innerHTML, pt))) return;
        mudou = true;
        e.dataset.en = ing;
        i < 0 ? TXT.push([e, pt]) : (TXT[i][1] = pt);
      };
      const tg = q('.tags')[0];
      if (p.tag?.length && p.tag.length !== tg.children.length) {
        while (tg.children.length > p.tag.length) tg.lastElementChild.remove();
        while (tg.children.length < p.tag.length) tg.append(document.createElement('span'));
      }
      q('.tags span').forEach((e, i) => poe(e, p.tag?.[i]));
      poe(q('h1')[0], p.titulo);
      poe(q('.descricao')[0], p.descricao);
      q('.papel p').forEach((e, i) => poe(e, [p.info?.papel, p.info?.ano, p.info?.escopo][i]));
      if (mudou) idioma(lingua);
    })
    .catch(() => {});
  const alvo = { '#ebook': 'ebook', '#avaliacao': 'avaliacao' }[location.hash];
  if (alvo) {
    libera();
    $(alvo).scrollIntoView();
  }
}
