// O móvel em 3D, montado com as medidas do croqui (em centímetros) e as texturas das fotos.
// Cada gesto leva a uma das sete etapas de uso, e a ação acontece inteira, no seu próprio tempo: ele dobra, abre, recebe a pessoa e
// regula o encosto. Sem isto, a página mostra a lista.
(() => {
  'use strict';
  const uso = document.querySelector('#uso'),
    palco = uso.querySelector('.palco'),
    cena = uso.querySelector('.cena');
  const passos = [...uso.querySelectorAll('.passos>li')],
    pilulas = [...uso.querySelectorAll('[data-passo]')],
    angulos = [...uso.querySelectorAll('[data-ang]')];
  if (!CSS.supports('transform-style', 'preserve-3d')) return;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (pai, c) => {
    const e = document.createElement('div');
    e.className = c || '';
    pai.append(e);
    return e;
  };
  const u = (n) => `calc(var(--u)*${+n.toFixed(2)})`,
    rad = Math.PI / 180;

  /* ---------- as peças ---------- */
  // uma caixa com seis faces; x para a direita, y para baixo, z para perto. "pano" troca a face de cima pelo tecido; com null, ela não existe (outro tecido passa por cima).
  function caixa(pai, x, y, z, c, a, l, pano) {
    const face = (w, h, t, k) => {
      const f = el(pai, 'f ' + k);
      f.style.cssText = `width:${u(w)};height:${u(h)};transform:${t}`;
      return f;
    };
    const p = (X, Y, Z) => `translate3d(${u(X)},${u(Y)},${u(Z)})`;
    face(c, a, p(x, y, z + l), 'md frente');
    face(c, a, p(x + c, y, z) + ' rotateY(180deg)', 'md lado');
    if (pano !== null) face(c, l, p(x, y, z) + ' rotateX(90deg)', pano ? 'pt topo' : 'md topo');
    face(c, l, p(x, y + a, z + l) + ' rotateX(-90deg)', 'md fundo');
    face(l, a, p(x + c, y, z + l) + ' rotateY(90deg)', 'md lado');
    face(l, a, p(x, y, z) + ' rotateY(-90deg)', 'md lado');
  }
  // O chão é uma camada própria, atrás: no mesmo 3D, a sombra cortava o móvel no meio do movimento.
  const chao = el(cena, 'mundo'),
    mundo = el(cena, 'mundo');
  const gramado = el(chao, 'gramado');
  gramado.style.cssText = `width:${u(270)};height:${u(210)};transform:translate3d(${u(-157)},0,${u(-105)}) rotateX(90deg);transform-origin:0 0`;
  const sombras = [0, 1].map(() => el(chao, 'sombra'));
  const movel = el(mundo);
  const base = el(movel),
    encosto = el(movel),
    apoio = el(encosto),
    meio = el(movel, 'oco'),
    pes = el(meio, 'tampa');
  // O encosto gira em EIXO; o apoio nasce em ALTO, na parte de baixo dele, e tem PERNA de comprimento até o centro do pé.
  const EIXO = 4,
    ALTO = 36,
    PERNA = 35,
    DENTE = -2.2,
    TRILHO = -4.1; // DENTE e TRILHO: altura do pé dentro e em cima do trilho
  const pino = (t) => [EIXO + ALTO * Math.cos(t * rad) + Math.sin(t * rad), -3 - ALTO * Math.sin(t * rad) + Math.cos(t * rad)];
  const queda = (t, y) => Math.asin(Math.min(1, (y - pino(t)[1]) / PERNA)) / rad; // inclinação do apoio com o pé na altura y
  const dentes = [70, 65, 60].map((t) => pino(t)[0] + PERNA * Math.cos(queda(t, DENTE) * rad));
  // base: moldura aberta, com os trilhos dentados que seguram o pé do apoio em três posições
  caixa(base, 0, -3, -27.5, EIXO, 3, 55);
  for (const z of [23.5, -27.5]) {
    caixa(base, EIXO, -3, z > 0 ? 25.5 : z, 3, 3, 2);
    caixa(base, 7, -1.4, z, 38, 1.4, 4);
    [7, ...dentes.map((x) => x + 1.4)].forEach((x, k) => caixa(base, x, -3, z, (dentes[k] ? dentes[k] - 1.4 : 45) - x, 1.6, 4));
  }
  // encosto: tecido e, na ponta, a barra de madeira que é a alça do móvel
  caixa(encosto, 0, -3, -23.5, 38, 3, 47, true);
  caixa(encosto, 38, -3, 19.5, 5, 3, 4);
  caixa(encosto, 38, -3, -23.5, 5, 3, 4);
  caixa(encosto, 42, -3.2, -23.5, 3.6, 3.4, 47);
  // apoio: a moldura que abre atrás, com o pé mais largo do que ela
  caixa(apoio, 0, -1, 15.5, 34, 2, 3);
  caixa(apoio, 0, -1, -18.5, 34, 2, 3);
  caixa(apoio, 0, -1, -15.5, 2.5, 2, 31);
  caixa(apoio, PERNA - 1.1, -1.1, -25.4, 2.2, 2.2, 50.8);
  // assento: moldura oca por baixo, onde os objetos ficam guardados quando ele fecha; pés com a tampa que protege o conjunto
  caixa(meio, -45, -3, -27.5, 4, 3, 55);
  caixa(meio, -4, -3, -27.5, 4, 3, 55);
  caixa(meio, -41, -2.3, 23.5, 37, 2.3, 4, null);
  caixa(meio, -41, -2.3, -27.5, 37, 2.3, 4, null);
  caixa(meio, -41, -3, -27.5, 37, 0.7, 55, true);
  caixa(pes, -45, 0, -27.5, 45, 3, 55, true);
  // (camada à frente do móvel: um desenho plano dentro do 3D some em alguns navegadores)
  const frente = el(cena, 'mundo frente');
  const svg = (cl, dentro) => {
    frente.insertAdjacentHTML(
      'beforeend',
      `<svg class="plano ${cl}" viewBox="-95 -76 190 80" style="width:${u(190)};height:${u(80)};left:${u(-95)};top:${u(-76)}">${dentro}</svg>`,
    );
    return frente.lastElementChild;
  };
  // O referencial humano do memorial, redesenhado em partes que se movem: ele senta, com os joelhos dobrados, e depois se deita no encosto.
  // As partes são desenhadas duas vezes, contorno e miolo, para as emendas sumirem.
  const pessoa = svg(
    'corpo-de-prova',
    `<defs><g id="so-corpo"><path class="coxa" d="M2.200 -12C1.200 -6.500 -3 -3.500 -9 -3.500L-27 -3.600C-34 -3.700 -38 -6 -45.500 -6.300A4.200 4.200 0 0 1 -45.300 -14.600L-20 -14.200L-13 -14.600C-6 -15 .5 -14.500 2.200 -12Z"/><path class="canela" d="M-45.300 -14.600C-53 -13.700 -61 -10.300 -72.500 -8.400C-76 -9 -78.500 -11.500 -80.800 -13.100C-81.500 -13.500 -82.200 -13.700 -82.400 -13.200C-82.800 -11.500 -80.500 -7.700 -77.300 -3.200L-72.800 -3.200C-70.300 -4.200 -68.500 -4.300 -64 -4.500C-55 -4.700 -50 -6.400 -45.500 -6.300A4.200 4.200 0 0 0 -45.300 -14.600Z"/><path class="tronco" d="M-20 -14.200C-16.500 -18 -13.800 -23.500 -10.800 -26.800C-7.500 -30.500 -4 -32.700 2.300 -35.200C3.400 -35.700 3.700 -36.700 2.900 -37.300C1.600 -38.100 .3 -38.300 .4 -39.800C.6 -41.800 1.400 -42.600 1.300 -43.600C1.200 -44.300 -.2 -44 0 -44.900C.3 -45.900 2.300 -46.400 3.200 -48.600C4 -50.700 5 -51.700 8 -51.600C13.500 -51.500 17.400 -48 17.500 -43.300C17.500 -39.300 14.800 -36.800 11.500 -37.100C10.400 -37.200 9.600 -38 9 -36.600C7.500 -33 11 -31.500 10.300 -28.300C9.300 -24 4.500 -17.500 1 -12.700C-.8 -10.200 -2.500 -8.200 -4 -7.400C-9 -6.200 -14 -9 -20 -14.200Z"/></g></defs><g class="corpo"><use href="#so-corpo" class="borda"/><use href="#so-corpo"/><path class="braco" d="M2 -28C-1 -23.500 -3.300 -18 -6 -14.400C-11 -12.700 -18 -11.600 -25.500 -10.800C-30 -10.200 -32.300 -7.500 -33.700 -4.400C-31.500 -4.800 -30.500 -5.900 -28.800 -7C-29.500 -5.600 -30.800 -4.900 -31.500 -4.200C-28 -4 -26.500 -5.500 -22 -6.100L-5 -7.600"/></g>`,
  );
  const linhas = svg(
    'angulo',
    [110, 115, 120]
      .map((a) => {
        const c = Math.cos((180 - a) * rad),
          s = Math.sin((180 - a) * rad),
          k = 60 + (a - 110) * 0.35;
        return `<path data-l="${a}" d="M${(4 + 48 * c).toFixed(1)} ${(-3 - 48 * s).toFixed(1)}L${(4 + k * c).toFixed(1)} ${(-3 - k * s).toFixed(1)}"/>`;
      })
      .join('') + '<path d="M22.8 -54.700A55 55 0 0 1 59 -3" stroke-dasharray="1.6 1.4"/>',
  );
  const [corpo, coxa, canela, tronco, braco] = ['.corpo', '.coxa', '.canela', '.tronco', '.braco'].map((c) => pessoa.querySelector(c)),
    traco = [...linhas.querySelectorAll('[data-l]')];

  /* ---------- as etapas ---------- */
  // o: aberto (0 a 1), g: girado para carregar, s: suspenso do chão, x/y: centro da câmera, k: zoom, v/i: giro e inclinação da câmera
  const PC = [
    { o: 0, g: 1, s: 6, x: -22, k: 0.92, v: 38, i: -10 },
    { o: 0, g: 0, s: 0, x: -14, k: 1.1, v: 34, i: -20 },
    { o: 1, g: 0, s: 0, x: -21, k: 0.93, v: 24, i: -15, y: 9 },
    { o: 1, g: 0, s: 0, x: -31, k: 0.97, v: 16, i: -8, y: 1 },
    { o: 1, g: 0, s: 0, x: -32, k: 0.97, v: 0, i: -2 },
    { o: 0, g: 0, s: 0, x: -14, k: 1.04, v: -28, i: -20, y: 15 },
    { o: 0, g: 1, s: 6, x: -22, k: 0.92, v: -34, i: -10 },
  ];
  PC.forEach((p) => {
    p.y = p.y || 0;
  });
  const CEL = PC.map((p, n) => ({
    ...p,
    x: [22, 22, -22, -22, 5, 22, 22][n],
    y: [0, 0, 9, 5, 0, 0, 0][n],
    k: [1.4, 1.6, 0.93, 0.95, 1.28, 1.6, 1.4][n],
  }));
  const f01 = (v) => Math.max(0, Math.min(1, v)),
    suave = (v) => {
      v = f01(v);
      return v * v * (3 - 2 * v);
    },
    entre = (a, b, t) => a + (b - a) * t;
  let etapa = -1,
    alvo = {},
    atual = null,
    de = null,
    veloz = {},
    inicio = 0,
    dura = 1,
    ajuste = 0,
    segue = 0,
    regula = [],
    quadro = 0,
    antes = 0,
    q = 0,
    visivel = false,
    largo = true;
  const N = PC.length - 1,
    lim = (v, a, b) => Math.min(b, Math.max(a, v));

  function mede() {
    const w = cena.clientWidth,
      h = cena.clientHeight;
    largo = w >= 900;
    const un = largo ? Math.min(w / 182, h / 112) : Math.min(w / 146, h / 150);
    cena.style.setProperty('--u', un.toFixed(3) + 'px');
    cena.style.setProperty('--chao', (largo ? h * 0.25 : h * 0.24) + 'px');
  }
  /* ---------- da rolagem para a etapa ---------- */
  const rola = () => -uso.getBoundingClientRect().top,
    fimY = () => uso.offsetHeight - innerHeight,
    pouso = (n) => (fimY() * n) / N,
    topo = () => scrollY + uso.getBoundingClientRect().top;
  // Basta começar o movimento para a etapa seguinte valer; voltar um pouco já leva de volta à anterior.
  let yMira = scrollY,
    desce = true,
    chega = null; // chega: 0 ou N quando o dedo entrou na cena vindo de fora
  function mira() {
    const s = lim(rola() / fimY(), 0, 1) * N,
      d = scrollY - yMira,
      F = 0.12;
    if (Math.abs(d) > 1) {
      desce = d > 0;
      yMira = scrollY;
    }
    let n = etapa;
    if (n < 0) n = Math.round(s);
    else if (desce && s > n + F) n = Math.ceil(s - F);
    else if (!desce && s < n - F) n = Math.floor(s + F);
    if (chega !== null && s > 0 && s < N) n = chega;
    segue = chega === null ? lim(s - n, -1, 1) : 0; // o respeito ao progresso é só este: a câmera acompanha o dedo por alguns graus
    if (n !== etapa) entra(n);
    pede();
  }
  function entra(n) {
    const primeira = etapa < 0;
    etapa = n;
    regula.forEach(clearTimeout);
    regula = [];
    passos.forEach((p, k) => p.classList.toggle('on', k === n));
    pilulas.forEach((p, k) => (k === n ? p.setAttribute('aria-current', 'step') : p.removeAttribute('aria-current')));
    palco.classList.toggle('quente', n === 3 || n === 4);
    // Regular o encosto também é uma ação inteira: 110, 115 e 120 graus, um depois do outro
    encaixa(calmo.matches && n === 4 ? 120 : 110);
    if (n === 4 && !calmo.matches)
      regula = [115, 120].map((a, k) =>
        setTimeout(
          () => {
            encaixa(a);
            pede();
          },
          1300 + k * 1000,
        ),
      );
    parte((largo ? PC : CEL)[n], primeira);
  }
  function encaixa(a) {
    ajuste = a;
    angulos.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.ang === a));
  }
  // Ao abrir, a câmera chega antes, para a cena inteira caber; ao fechar, espera o encosto baixar, para o móvel não passar por cima do texto.
  const fecha = (c) => c !== 'o' && c !== 'g' && de.fim.o < de.o - 0.5,
    prazo = (c) => (fecha(c) ? dura * 0.55 : c === 'o' || c === 'g' ? dura : Math.min(dura, 1300));
  const tempo = (c, agora) => f01((agora - inicio - (fecha(c) ? dura * 0.3 : 0)) / prazo(c));
  function ritmo(agora) {
    // derivada da curva em curso, por milissegundo
    const v = {};
    for (const c of CAMPOS) {
      const D = prazo(c),
        t = tempo(c, agora);
      v[c] = ((6 * t * t - 6 * t) * (de[c] - de.fim[c])) / D + (3 * t * t - 4 * t + 1) * (veloz[c] || 0);
    }
    return v;
  }
  const comGente = () => etapa === 3 || etapa === 4; // quem está deitado levanta antes de o móvel fechar
  // A ação parte de onde a peça está, com a velocidade que ela tem: mudar de ideia no meio não trava nem dá tranco.
  function parte(P, ja) {
    alvo = P;
    if (ja || !atual || calmo.matches) {
      atual = { ...P, a: ajuste, r: 0 };
      de = null;
      return;
    }
    veloz = de ? ritmo(performance.now()) : {};
    de = { ...atual, fim: P };
    inicio = performance.now() + (q > 0 && !comGente() ? 420 : 0);
    dura = Math.max(900, 2700 * Math.abs(P.o - atual.o), 1250 * Math.abs(P.g - atual.g));
  }
  function pinta(p) {
    const o = p.o,
      fb = 1 - suave(o / 0.5),
      w = f01((o - 0.47) / 0.53),
      fim = 180 - p.a;
    // Abre em sanfona: os pés ficam no chão, o assento gira por cima deles e a base pousa do outro lado, sempre na horizontal.
    const sobe = Math.sin(Math.PI * fb) * 45 + fb * 6;
    // O encosto sobe até quase a vertical com o apoio junto, reclina com o pé correndo pelo trilho e o pé cai no dente.
    const t = w < 0.5 ? 88 * suave(w / 0.46) : entre(88, fim, suave((w - 0.5) / 0.42)),
      perto = Math.min(...[70, 65, 60].map((d) => Math.abs(d - t)));
    const a = entre(t, 180 - queda(t, entre(DENTE, TRILHO, suave(perto / 1.3))), suave((w - 0.36) / 0.2));
    const giro = -90 * p.g;
    chao.style.transform =
      frente.style.transform =
      mundo.style.transform =
        `scale(${p.k}) rotateX(${p.i}deg) rotateY(${p.v + p.r * 7}deg) translate(${u(-p.x)},${u(-p.y)})`;
    movel.style.transform = `translate3d(${u(p.g * 22)},${u(-sobe - p.s - p.g * 8)},0) rotateZ(${giro}deg)`;
    encosto.style.transform = `translate3d(${u(EIXO)},${u(-3)},0) rotateZ(${-t}deg)`;
    apoio.style.transform = `translate3d(${u(ALTO)},${u(1)},0) rotateZ(${t - 180 - a}deg)`;
    meio.style.transform = `rotateZ(${-180 * fb}deg)`;
    pes.style.transform = `translate3d(${u(-45)},${u(-3)},0) rotateZ(${180 * fb}deg)`;
    const alto = p.s / 45,
      esq = -45 - 45 * Math.cos(Math.PI * fb),
      dir = entre(46, 34, p.g);
    sombras[0].style.cssText = `width:${u((dir - esq) * 1.16 + 8)};height:${u(72)};opacity:${1 - alto * 0.75};transform:translate3d(${u(esq - (dir - esq) * 0.08)},0,${u(-36)}) rotateX(90deg)`;
    sombras[1].style.cssText = `width:${u(44)};height:${u(56)};opacity:${w * 0.5};transform:translate3d(${u(2)},0,${u(-28)}) rotateX(90deg)`;
    gramado.style.opacity = 1 - p.g * 0.85;
    // q: 0 de pé ao lado, 1 deitado. Primeiro senta com os joelhos dobrados, depois estica as pernas e encosta.
    const senta = suave(q / 0.34),
      deita = suave((q - 0.26) / 0.74),
      curva = 24 * (1 - deita),
      joelho = 31 * (1 - deita);
    pessoa.style.opacity = f01(q / 0.2);
    corpo.setAttribute('transform', `translate(${(1 - senta) * -3} ${(1 - senta) * -9})`);
    const tr = `rotate(${70 - t} 4 -3) rotate(${-curva} -6 -9)`,
      c = Math.cos(joelho * rad),
      z = Math.sin(joelho * rad);
    const kx = -6 - 39.4 * c + 1.65 * z,
      ky = -8.8 - 39.4 * z - 1.65 * c,
      cai = entre(-6, ky + 4.45, deita) - ky; // o pé corre pelo assento
    const vira = (Math.atan2(cai, -Math.sqrt(Math.max(0, 837.8 - cai * cai))) - Math.atan2(4.45, -28.6)) / rad;
    tronco.setAttribute('transform', tr);
    braco.setAttribute('transform', `${tr} rotate(${curva} 4 -30)`);
    coxa.setAttribute('transform', `rotate(${joelho} -6 -8.8)`);
    canela.setAttribute('transform', `translate(${kx + 45.4} ${ky + 10.45}) rotate(${vira} -45.4 -10.45)`);
    linhas.style.opacity = etapa === 4 ? 1 : 0;
    traco.forEach((l) => l.classList.toggle('agora', +l.dataset.l === ajuste));
  }
  const pede = () => {
    if (!quadro && visivel) {
      antes = performance.now();
      quadro = requestAnimationFrame(anda);
    }
  };
  const CAMPOS = ['o', 'g', 's', 'x', 'y', 'k', 'v', 'i'];
  function anda(agora) {
    const dt = Math.max(8, Math.min(120, agora - antes)),
      perto = 1 - Math.exp(-dt / 150);
    antes = agora;
    quadro = 0;
    let mexe = false;
    if (de) {
      for (const c of CAMPOS) {
        const D = prazo(c),
          t = tempo(c, agora),
          t2 = t * t,
          t3 = t2 * t,
          v = (veloz[c] || 0) * D; // curva de Hermite: sai com a velocidade que tinha e chega parada
        let p = (2 * t3 - 3 * t2 + 1) * de[c] + (t3 - 2 * t2 + t) * v + (3 * t2 - 2 * t3) * alvo[c];
        if (c === 'o' || c === 'g') p = f01(p);
        atual[c] = p;
      }
      if (agora - inicio < dura) mexe = true;
      else {
        de = null;
        veloz = {};
      }
    }
    for (const [c, m] of [
      ['a', ajuste],
      ['r', calmo.matches ? 0 : segue],
    ]) {
      const f = m - atual[c];
      if (Math.abs(f) > 0.004) {
        atual[c] += calmo.matches ? f : f * perto;
        mexe = true;
      } else atual[c] = m;
    }
    const Q = comGente() && atual.o > 0.985 ? 1 : 0;
    if (q !== Q) {
      q = calmo.matches ? Q : Q ? Math.min(1, q + dt / 1350) : Math.max(0, q - dt / 520);
      mexe = true;
    }
    pinta(atual);
    if (mexe) quadro = requestAnimationFrame(anda);
  }
  uso.classList.add('vivo');
  mede();
  mira();
  new IntersectionObserver(
    ([e]) => {
      visivel = e.isIntersecting;
      if (visivel) {
        mira();
        pede();
      }
    },
    { rootMargin: '30% 0px' },
  ).observe(uso);
  addEventListener('scroll', () => visivel && mira(), { passive: true });
  addEventListener('resize', () => {
    const era = largo;
    mede();
    if (era !== largo && etapa >= 0) parte((largo ? PC : CEL)[etapa], true);
    mira();
  });
  const vaiPara = (n) => scrollTo({ top: topo() + pouso(n), behavior: 'instant' });
  pilulas.forEach((b, n) => {
    b.onclick = () => {
      fixo = null;
      tRoda = -1e4;
      vaiPara(n);
      mira();
    };
  });
  angulos.forEach((b) => {
    b.onclick = () => {
      regula.forEach(clearTimeout);
      encaixa(+b.dataset.ang);
      pede();
    };
  });

  /* ---------- um gesto, uma etapa ---------- */
  // No toque, o dedo só diz o sentido: basta um movimento curto e, ao soltar, a cena já está na etapa vizinha.
  // Antes da primeira e depois da última, a rolagem é a normal do navegador; quem chega de fora para nessas duas (.parada).
  const raiz = document.documentElement,
    paradas = [0, 1].map((n) => {
      const p = el(uso, 'parada');
      p.style.top = n ? 'calc(100% - 100svh)' : 0;
      return p;
    });
  const ima = (n) => {
    raiz.style.scrollSnapType = n < 0 ? 'none' : 'y proximity';
    paradas.forEach((p, k) => {
      p.style.scrollSnapAlign = k === n ? 'start' : 'none';
    });
  };
  let mao = null,
    yDedo = 0,
    tocando = false,
    assenta = 0;
  if (!calmo.matches && matchMedia('(pointer: coarse)').matches) {
    ima(-1);
    addEventListener(
      'touchstart',
      (e) => {
        const y = rola(),
          d = e.touches[0];
        yDedo = d.clientY;
        mao = null;
        tocando = true;
        if (y < -2) chega = 0;
        else if (y > fimY() + 2) chega = N;
        else chega = null;
        if (e.touches.length > 1 || (window.visualViewport?.scale || 1) > 1.02 || y < -2 || y > fimY() + 2 || !uso.contains(e.target))
          return;
        ima(-1);
        mao = { x: d.clientX, y: d.clientY, n: Math.round((y / fimY()) * N), dy: 0, dono: null };
      },
      { passive: true },
    );
    addEventListener(
      'touchmove',
      (e) => {
        const d = e.touches[0];
        if (!mao) {
          // de fora para dentro, a cena segura a chegada; de dentro para fora, solta
          const y = rola(),
            s = yDedo - d.clientY;
          yDedo = d.clientY;
          if (Math.abs(s) > 1 && (y < -2 || y > fimY() + 2)) ima(y < 0 && s > 0 ? 0 : y > 0 && s < 0 ? 1 : -1);
          return;
        }
        if (e.touches.length > 1) {
          mao = null;
          return;
        }
        const dy = mao.y - d.clientY;
        if (mao.dono === null) {
          if (Math.hypot(dy, mao.x - d.clientX) < 3) return;
          mao.dono = Math.abs(dy) >= Math.abs(mao.x - d.clientX) && !(mao.n === 0 && dy < 0) && !(mao.n === N && dy > 0);
        }
        if (!mao.dono || !e.cancelable) {
          mao = null;
          yDedo = d.clientY;
          return;
        }
        e.preventDefault();
        mao.dy = dy;
        scrollTo({
          top: topo() + lim(pouso(mao.n) + dy, pouso(Math.max(0, mao.n - 1)), pouso(Math.min(N, mao.n + 1))),
          behavior: 'instant',
        });
      },
      { passive: false },
    );
    // Ninguém fica parado entre duas etapas
    const espreita = () => {
      clearTimeout(assenta);
      assenta = setTimeout(() => {
        const y = rola();
        if (!tocando && y > 2 && y < fimY() - 2 && Math.abs(y - pouso(etapa)) > 2) vaiPara(etapa);
      }, 160);
    };
    addEventListener('scroll', espreita, { passive: true });
    const larga = () => {
      tocando = false;
      espreita();
      if (!mao?.dono) {
        mao = null;
        return;
      }
      const { n, dy } = mao;
      mao = null;
      vaiPara(lim(etapa !== n ? etapa : n + (Math.abs(dy) > 24 ? Math.sign(dy) : 0), 0, N));
      mira();
    };
    addEventListener('touchend', larga);
    addEventListener('touchcancel', larga);
  }
  // Na roda do mouse e no trackpad, a primeira volta anda uma etapa e o resto do mesmo gesto (a inércia) é absorvido, como na árvore da Elaine.
  // Quem chega para na primeira etapa; na última, o gesto seguinte sai da cena.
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
    yRoda = rola();
  const segura = () => {
    if (Math.abs(rola() - fixo) > 1) scrollTo({ top: topo() + fixo, behavior: 'instant' });
  };
  const prende = (y, t) => {
      fixo = y;
      fora = false;
      andou = true;
      tPasso = t;
      folego = 700;
      segura();
    },
    livre = (y, s) => (s < 0 ? y <= 1 : y >= fimY() - 1);
  addEventListener(
    'wheel',
    (e) => {
      if (calmo.matches || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.target.closest?.('dialog')) return;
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
      const y = fixo ?? rola(),
        fim = fimY();
      if (y < -2 || y > fim + 20) {
        fora = true;
        return;
      }
      if (fora) {
        if (e.cancelable) e.preventDefault();
        prende(s > 0 ? 0 : fim, t);
        return;
      }
      if (!andou && livre(y, s)) {
        fixo = null;
        return;
      }
      if (e.cancelable) e.preventDefault();
      const n = Math.round((y / fim) * N);
      fixo ??= pouso(n);
      if (!andou && Math.abs((soma += d)) >= 30) {
        andou = true;
        tPasso = t;
        folego = 520;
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
        t = performance.now(),
        fim = fimY();
      yRoda = y;
      if (calmo.matches || t - tRoda > 300) return;
      if (fixo !== null) segura();
      else if (rumo > 0 && a < -2 && y > 0) prende(0, t);
      else if (rumo < 0 && a > fim + 2 && y < fim) prende(fim, t);
    },
    { passive: true },
  );
  addEventListener('keydown', (e) => {
    const s = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key],
      y = rola(),
      t = e.timeStamp;
    if (
      !s ||
      calmo.matches ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      y < -2 ||
      y > fimY() + 2 ||
      e.target.closest?.('dialog,input,select,textarea' + (e.key === ' ' ? ',button,a' : ''))
    )
      return;
    if (livre(y, s)) return;
    e.preventDefault();
    if (t - tPasso < (e.repeat ? 520 : 120)) return;
    tPasso = t;
    fixo = null;
    vaiPara(lim(Math.round((y / fimY()) * N) + s, 0, N));
  });
})();
