/* A casa: um monitor antigo por onde quem visita desce, andar por andar, até o térreo. */
const $ = (q, e = document) => e.querySelector(q),
  $$ = (q, e = document) => [...e.querySelectorAll(q)];
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  mix = (a, b, k) => a + (b - a) * k,
  io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2),
  sa = (k) => 1 - (1 - k) ** 3,
  pula = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2,
  pa = (t, a, b, e = (x) => x) => e(lim((t - a) / (b - a)));
const CALMO = matchMedia('(prefers-reduced-motion:reduce)').matches;
const { FG, FN, rr, linhas, grad, sombra, semS, relevo, CR, janela, PASTA, FOLHA } = Pincel;

/* ---------- textos ---------- */
const guarda = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
  } catch {}
};
// há lugares em que a página roda dentro de outra e o histórico é bloqueado
const passoH = (f, e, u) => {
  try {
    history[f](e, '', u);
  } catch {}
};
let L = guarda('wyll-lang') == 'en' ? 1 : 0;
const t = (p) => (p == null ? '' : typeof p == 'string' ? p : (p[L] ?? p[0]));
const E = {
  proj: ['Projetos', 'Projects'],
  sobre: ['Sobre mim', 'About me'],
  cont: ['Contato', 'Contact'],
  abrir: ['Abrir', 'Open'],
  res: ['Resultado', 'Outcome'],
  papel: ['Meu papel', 'My role'],
  img: ['imagens', 'images'],
  lei: ['min de leitura', 'min read'],
  subir: ['Subir um andar', 'Go up one floor'],
  descer: ['Descer um andar', 'Go down one floor'],
  elev: ['Andar', 'Floor'],
  ler: ['leia-me.txt', 'read-me.txt'],
  cv: ['curriculo.pdf', 'resume.pdf'],
  mesa: ['Início', 'Home'],
  terreo: ['Térreo', 'Ground floor'],
  expl: ['Explorações', 'Explorations'],
  expl2: ['Outros trabalhos, de estudos rápidos ao meu primeiro projeto.', 'Other work, from quick studies to my first project.'],
  cargo: ['UX Designer, iOS Developer', 'UX Designer, iOS Developer'],
  idioma: ['Switch to English', 'Mudar para português'],
  m: [
    ['vou pegar um café lá embaixo', 'grabbing coffee downstairs'],
    ['desce aí', 'come on down'],
    ['a fila tá grande', 'the line is so long'],
    ['peguei dois', 'got two'],
    ['acho que tô te vendo', 'i think i can see you'],
    ['eba! te achei', 'yay! found you'],
    ['esse é seu', 'this one is yours'],
    ['a carta é pra você também :)', 'the letter is for you too :)'],
  ],
  eu: ['Brindar com Wyll', 'Toast with Wyll'],
  min: ['Minimizar', 'Minimize'],
  max: ['Maximizar', 'Maximize'],
  fex: ['Fechar', 'Close'],
  todos: ['Meus projetos', 'My projects'],
  v1: ['Primeira versão do portfólio', 'First version of the portfolio'],
  rec: ['O Wyll está no térreo', 'Wyll is on the ground floor'],
};
// títulos, descrições e tags são os do portfólio 1. n: nome curto, das pastas; r: título; s: descrição, com *destaques*; c: a mesma, curta; a: andar; co: lugar no andar das explorações; vd: a capa tem vídeo
const P = [
  { id: 'cafeteria-to-go', vd: 1, a: 1, e: 1, n: 'Cafeteria', r: ['Otimizando UX em uma cafeteria to-go', 'Optimizing UX in a to-go coffee shop'], s: ['Como utilizei conhecimentos em arquitetura da informação para redesenhar o aplicativo de autoatendimento da cafeteria e *reduzir pela metade um fluxo exaustivo de 12 telas*, sob a perspectiva de quem atua na linha de frente do café.', 'How I applied information architecture to redesign a coffee shop self-service app, *cutting an exhausting 12-screen flow in half*, from the perspective of a front-line barista.'], c: ['Como reduzir pela metade um fluxo exaustivo de 12 telas.', 'Cutting an exhausting 12-screen flow in half.'], f: 'cafeteria_de-12-pra-6-telas.fig', g: [['Estudo de caso em UX', 'UX Case Study']] },
  { id: 'elainemarcante', vd: 1, a: 2, e: 1, n: 'Elaine Marcante', r: ['Elaine Marcante', 'Elaine Marcante'], s: ['*E-book real e identidade visual* com logomarca, aplicações e conceitos para uma empreendedora no segmento de árvores de Natal. Projeto acadêmico pela matéria de “Projeto Empreendedor”, na faculdade de Design.', '*Real e-book and visual identity* including a logo, applications and concepts for an entrepreneur in the Christmas tree business. Academic project for the “Entrepreneurial Project” course in the Design program.'], c: ['E-book real e identidade visual para uma empreendedora no segmento de árvores de Natal.', 'Real e-book and visual identity for an entrepreneur in the Christmas tree business.'], f: 'elaine_final_FINAL_agora-vai.fig', g: [['Identidade Visual', 'Visual Identity'], ['Editorial', 'Editorial'], ['Interativo', 'Interactive']] },
  { id: 'wap-deck', vd: 1, a: 3, e: 2, n: 'WAP Deck', r: ['WAP Deck', 'WAP Deck'], s: ['Smart speaker *com assistente de voz própria, luz personalizável e base de carregamento magnética*, criado em grupo para a WAP. Os requisitos vieram de 16 entrevistas presenciais e 38 respostas online. Projeto acadêmico, apresentado à empresa.', 'Smart speaker *with its own voice assistant, customizable light and a magnetic charging base*, created by a team for WAP. The requirements came from 16 in-person interviews and 38 online responses. Academic project, presented to the company.'], c: ['Smart speaker com assistente de voz própria, luz personalizável e base de carregamento magnética.', 'Smart speaker with its own voice assistant, customizable light and a magnetic charging base.'], f: 'wap-deck_v7_ESSE.fig', g: [['Design de Produto', 'Product Design'], ['Pesquisa', 'Research']] },
  { id: 'skambo', vd: 1, a: 4, e: 2, n: 'SKAMBO', r: ['SKAMBO', 'SKAMBO'], s: ['Marca de skate com arte brasileira que *nasce em Recife e anda em Curitiba*, o mesmo caminho que eu fiz. Projeto acadêmico de Branding.', 'Skateboarding brand built on Brazilian art, *born in Recife and riding in Curitiba*, the same path I took. Academic Branding project.'], c: ['Marca de skate com arte brasileira que nasce em Recife e anda em Curitiba.', 'Skateboarding brand built on Brazilian art, born in Recife and riding in Curitiba.'], f: 'SKAMBO_nao-mexer.fig', g: [['Branding', 'Branding'], ['Interativo', 'Interactive']] },
  { id: 'tudogostoso', a: 5, co: 0, e: 3, n: 'TudoGostoso', r: ['TudoGostoso (Sprint)', 'TudoGostoso (Sprint)'], s: ['Projeto desenvolvido como um exercício proposto durante processo da Apple Developer Academy, *feito em apenas\u00a01\u00a0dia*.', 'Project developed as an exercise during the Apple Developer Academy selection process, *completed in just one\u00a0day*.'], c: ['Exercício do processo da Apple Developer Academy, feito em apenas 1\u00a0dia.', 'Apple Developer Academy exercise, completed in just one\u00a0day.'], f: 'tudogostoso_feito-em-1-dia.fig', g: [['Estudo de caso em UX', 'UX Case Study'], ['Onboarding', 'Onboarding']], ex: 1 },
  { id: 'solace', a: 5, co: 1, e: 3, n: 'Solace', r: ['Solace', 'Solace'], s: ['Projeto universitário de *desenvolvimento de mobiliário* com base em briefing, pesquisa, dados ergonômicos e outras metodologias de design.', 'University *furniture design project* based on a brief, research, ergonomic data and other design methodologies.'], c: ['Projeto universitário de desenvolvimento de mobiliário.', 'University furniture design project.'], f: 'solace_agora-dobra.fig', g: [['Design de Produto', 'Product Design']], ex: 1 },
  { id: 'avanca', a: 5, co: 2, e: 3, n: 'Avança', r: ['Avança', 'Avança'], s: ['Meu *primeiro projeto completo como designer*, de 2022. Uma apresentação em tela contínua, feita no curso de aprendizagem da ESPRO, e o começo da estética que sigo desenvolvendo.', 'My *first complete project as a designer*, from 2022. A presentation on one continuous canvas, made during the ESPRO apprenticeship course, and the start of the aesthetic I keep developing.'], c: ['Meu primeiro projeto completo como designer, de\u00a02022.', 'My first complete project as a designer, from\u00a02022.'], f: 'avanca_o-primeiro.fig', g: [['Processo de Aprendizagem', 'Apprenticeship Process']], ex: 1 },
];
const N = P.length,
  NA = 5, // andares de projeto: quatro inteiros e o das explorações
  FIM = NA + 1; // 0 é a área de trabalho, 1 a 5 os projetos, 6 o térreo
const CAPAS = []; // miniaturas das capas, para as pastas
const D = (i, k) => {
  const v = DADOS[P[i].id][k];
  return v ? t(v) : '';
};
// o logo do monitor, plano, na cor da época
let wbImg = null;
const wbC = document.createElement('canvas');
function wbPlano(x, cx, cy, h, cor) {
  if (!wbImg) return;
  const w = (wbImg.width * h) / wbImg.height,
    q = 4;
  wbC.width = w * q;
  wbC.height = h * q;
  const y = wbC.getContext('2d');
  y.imageSmoothingQuality = 'high';
  y.drawImage(wbImg, 0, 0, w * q, h * q);
  y.globalCompositeOperation = 'source-in';
  y.fillStyle = cor;
  y.fillRect(0, 0, w * q, h * q);
  x.imageSmoothingQuality = 'high';
  x.drawImage(wbC, cx - w / 2, cy - h / 2, w, h);
}
const CV = () => '../' + (L ? 'Wyllams_Brito_Resume_EN.pdf' : 'Wyllams_Brito_Curriculo_ATS.pdf');

/* ---------- palco ---------- */
const vidro = $('#vidro'),
  g = Motor(vidro);
if (!g) {
  // sem placa de vídeo disponível: os mesmos caminhos, em texto
  document.body.innerHTML = `<main id="sem"><h1>Wyll Brito</h1>${P.map((p) => `<p><a href="../${p.id}/">${t(p.n)}</a></p>`).join('')}<p><a href="mailto:wyllbrito@outlook.com">wyllbrito@outlook.com</a></p></main>`;
  throw new Error('WebGL 2 indisponível');
}
const K = Capas(g, P),
  gl = g.gl;
const M = {}; // medidas
let cel = false,
  DQ = 1.5,
  QL = 1;
// guarda a imagem em tamanho de tela e devolve a textura
function folha(w, h, f, o = {}) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * DQ));
  c.height = Math.max(1, Math.ceil(h * DQ));
  const x = c.getContext('2d');
  x.scale(DQ, DQ);
  x.lineJoin = 'round';
  const r = f(x) || {};
  const q = g.tex(c, o.mip, o.t);
  return Object.assign({ t: q, w: c.width / DQ, h: c.height / DQ }, r);
}
const poeT = (T, x, y, al = 1, mu, s = 1, ox = 0, oy = 0) => {
  if (!T || al < 0.004) return;
  const w = T.w * s,
    h = T.h * s;
  g.quad(T.t, g.ret(x + ox * T.w * (1 - s), y + oy * T.h * (1 - s), w, h), undefined, al, mu);
};
const T = {}; // texturas da interface
const branco = folha(4, 4, (x) => {
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 9, 9);
}).t;

/* ---------- papel de parede: uma foto por andar, do dia para a noite ---------- */
// fotos tiradas pelo Wyll. Cada uma tem dois cortes: deitado para o computador e em pé (-c) para o celular.
// Em cada corte, [y, t]: a linha y da foto fica na altura t da tela (as duas de 0 a 1). Nas pontas, y é o chão onde a setinha pisa.
// veu: quanto a foto escurece atrás do texto do projeto; zoom: só no celular, para a rua subir até o cartão de contato
const FOTOS = [
  { n: 'rio', pc: [0.7, 0.9], cel: [0.5, 0.5] },
  { n: 'vale', pc: [0.45, 0.45], cel: [0.5, 0.5], veu: 0.86 },
  { n: 'campo', pc: [0.5, 0.5], cel: [0.5, 0.5], veu: 0.86 },
  { n: 'trilhos', pc: [0.6, 0.55], cel: [0.5, 0.5], veu: 0.74 },
  { n: 'rosa', pc: [0.4, 0.4], cel: [0.5, 0.5], veu: 0.6 },
  { n: 'museu', pc: [0.6, 0.6], cel: [0.5, 0.5], veu: 0.5 },
  // luz: lâmpadas e faróis da rua, que respiram de leve (x, y, raio)
  {
    n: 'rua',
    pc: [0.75, 0.78],
    cel: [0.47, 0.4216], zoom: 1.2,
    luz: {
      pc: [
        [0.4545, 0.305, 0.028],
        [0.584, 0.488, 0.02],
        [0.495, 0.686, 0.018],
        [0.6, 0.679, 0.022],
      ],
      cel: [],
    },
  },
];
const FT = []; // texturas prontas, na ordem dos andares
let fotosN = 0;
async function fotos(ordem) {
  const eu = ++fotosN,
    pe = cel;
  for (const i of ordem) {
    if (FT[i]?.cel === pe) continue;
    const vem = imagem(`i/f-${FOTOS[i].n}${pe ? '-c' : ''}.webp`).then(async (m) => {
      await m?.decode().catch(() => 0);
      if (!m || pe !== cel || FT[i]?.cel === pe) return;
      FT[i] = { t: g.tex(m, !pe, FT[i]?.t), cel: pe };
      if (document.body.classList.contains('pronta')) gira();
    });
    await noPrazo(vem, 5000); // uma foto presa não segura as outras: ela entra quando chegar
    if (eu != fotosN) return; // a tela virou no meio do caminho: outra leva já começou
    if (document.body.classList.contains('pronta')) {
      gira();
      await new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 700 }) : setTimeout(r, 60)));
    }
  }
}
// as fotos que faltam, começando pelas mais próximas do andar atual
const vizinhas = () => FOTOS.map((f, i) => i).sort((a, b) => Math.abs(a - S) - Math.abs(b - S));
// onde cada foto fica na tela, com uma folga para ela acompanhar o elevador e o mouse
const enquadra = (f, W, H, A) => {
  const [w, h] = cel ? [800, 1600] : [1600, 900],
    [fy, ty] = cel ? f.cel : f.pc,
    s = Math.max((W * 1.02) / w, (H + 28) / h) * ((cel && f.zoom) || 1);
  return { w: w * s, h: h * s, x: (W - w * s) / 2, y: lim(A * ty - fy * h * s, H + 14 - h * s, -14), chao: fy * h * s };
};

/* ---------- moldura do monitor ---------- */
// uma imagem só, esticada pelo meio dos lados para os cantos nunca deformarem.
// É desenhada de uma vez, em pixels inteiros: montada em pedaços pelo CSS, sobrava um fio escuro em cada emenda.
const MOL = { im: null, r: null };
async function moldura() {
  MOL.im ??= imagem('i/moldura.webp');
  const im = await MOL.im;
  if (!im || !MOL.r || cel) return;
  const c = $('#mold'),
    d = devicePixelRatio || 1,
    [x, y, w, h, f] = MOL.r,
    n = [x, y, w, h, f, d, innerWidth, innerHeight].join();
  if (MOL.n == n) return;
  MOL.n = n;
  c.width = Math.round(innerWidth * d);
  c.height = Math.round(innerHeight * d);
  const q = c.getContext('2d'),
    corta = (o, t, a, b, total) => [[0, a, total - b, total], [o, o + a * f, o + t - b * f, o + t].map((v) => Math.round(v * d))],
    [sx, dx] = corta(x, w, 520, 520, im.width),
    [sy, dy] = corta(y, h, 240, 308, im.height);
  q.imageSmoothingQuality = 'high';
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      if (i != 1 || j != 1)
        q.drawImage(im, sx[i], sy[j], sx[i + 1] - sx[i], sy[j + 1] - sy[j], dx[i], dy[j], dx[i + 1] - dx[i], dy[j + 1] - dy[j]);
}

/* ---------- medidas ---------- */
function mede() {
  const VW = innerWidth,
    VH = innerHeight;
  cel = VW < 760 || VH > VW;
  document.body.classList.toggle('cel', cel);
  const dp = devicePixelRatio || 1;
  let x = 0,
    y = 0,
    Wr = VW,
    Hr = VH;
  const mo = $('#mold').style,
    wb = $('#wb').style;
  mo.display = wb.display = cel ? 'none' : '';
  let so = 0; // largura de cada caixa de som
  if (!cel) {
    // moldura fina: o monitor aparece, mas quem manda é a tela
    const f = lim(VH / 1776, 0.32, 0.5),
      lado = lim(VW * 0.026, 26, 46),
      topo = lim(VH * 0.032, 16, 30),
      base = lim(VH * 0.066, 38, 62);
    const fx = 350 * f - lado,
      fy = 84 * f - topo,
      fb = 145 * f - base;
    x = Math.round(lado - 2);
    y = Math.round(topo - 3);
    Wr = VW - x * 2 - Math.round(14 * f);
    Hr = VH - y - Math.round(base) + 3;
    // numa janela baixa e larga o monitor não estica: o que sobra dos lados vira caixa de som
    if (Wr / Hr > 2.1) {
      so = Math.round(lim((Wr - Hr * 1.95) / 2, 84, Hr * 0.5));
      x += so;
      Wr -= so * 2;
    }
    MOL.r = [so - fx, -fy, VW - 2 * (so - fx), VH + fy + fb, f];
    moldura();
    const hw = lim(base * 0.66, 26, 42);
    wb.setProperty('--h', hw + 'px');
    wb.left = x + Wr / 2 + 'px';
    wb.top = y + Hr + 4 + 'px';
    wb.height = VH - y - Hr - 4 + 'px';
  }
  const z = cel ? 1 : Math.max(1, Math.min(Hr / 640, Wr / 1300)),
    W = Wr / z,
    H = Hr / z,
    TB = cel ? 48 : 42,
    EW = cel ? 15 : 62, // o que a barra ocupa parada
    EB = cel ? 46 : 62, // e aberta, quando a tela anda ou alguém encosta nela
    A = H - TB;
  Object.assign(M, { VW, VH, x, y, Wr, Hr, z, W, H, TB, EW, EB, A, so });
  caixasDeSom(so);
  $('#tela').style.cssText = `left:${x}px;top:${y}px;width:${Wr}px;height:${Hr}px`;
  $('#tela').style.setProperty('--z', z);
  vidro.width = Math.round(Wr * dp);
  vidro.height = Math.round(Hr * dp);
  DQ = Math.min((dp < 1.2 ? 1.5 : dp * 1.2) * z, 2.4 * z, 2900 / W);
  M.per = Math.max(2, Math.round((cel ? 1.6 : 2) * dp));
  qualidade();
  /* andares */
  if (cel) {
    M.bx = 7;
    M.bw = W - EW - 14;
    M.F = A - 118;
    M.tw = M.bw - 10;
    // a janela fica com tudo o que o texto mais comprido não usa
    const c = (M.ctx ??= document.createElement('canvas').getContext('2d')),
      nl = (s, f, l) => ((c.font = f), (c.letterSpacing = l), linhas(c, s, M.tw).length);
    const CP = (M.CP = W < 375 || A < 640 ? { d: 14.5, l: 19 } : { d: 15.5, l: 21 });
    M.alt = Math.max(...P.filter((p) => !p.ex).map((p) => 27 + nl(t(p.r), FG(25.5, 640), '-0.5px') * 28.5 + nl(t(p.s).replace(/\*/g, ''), FG(CP.d, 530), '0px') * CP.l));
    c.letterSpacing = '0px';
    M.jh = lim(M.F - M.alt - 40, 180, M.bw * 1.45);
    M.vao = 0;
    // no celular a janela fica em cima e o texto embaixo; a próxima aparece no pé da tela
    M.dy = 70 - (A / 2 - M.jh / 2);
  } else {
    // janela à esquerda, do tamanho exato da capa (16 por 9); texto à direita, do lado do elevador
    const ma = lim(W * 0.022, 22, 40),
      gp = lim(W * 0.028, 26, 48);
    M.bx = ma + 4;
    M.vao = 22;
    M.jh = Math.min(((W - EW - M.bx - gp - ma - lim(W * 0.24, 276, 340) - 10) * 9) / 16 + 67, A * 0.78);
    M.bw = Math.round(((M.jh - 67) * 16) / 9 + 10);
    M.tx = M.bx + M.bw + gp;
    M.tw = Math.min(W - EW - M.tx - ma, 390);
    M.F = M.jh + M.vao;
    M.dy = 0;
  }
  // onde cada andar fica no mundo
  const c = (M.pos = [0]);
  c[1] = A / 2 + M.jh / 2 - (cel ? 30 : 34) - M.dy;
  for (let i = 2; i < NA; i++) c[i] = c[i - 1] + M.F;
  // o andar das explorações: três janelas menores, lado a lado; no celular, uma embaixo da outra
  if (cel) {
    const h = Math.min(160, (A - 44 - 24 - 56) / 3);
    M.ex = { x: M.bx, w: M.bw, h, g: 12, t: 44, H: 44 + h * 3 + 24, dy: A >= 660 ? -Math.min(24, (A - 68 - h * 3) / 2 - 8) : 11 };
    c[NA] = c[NA - 1] + A / 2 - 40 + M.ex.H / 2;
  } else {
    // uma embaixo da outra, na largura da janela dos projetos
    const gv = 15,
      h = Math.min((A - 44 - gv * 2) / 3, 196),
      T2 = h * 3 + gv * 2;
    M.ex = { x: M.bx, w: M.bw, h, g: gv, t: 0, H: T2, dy: 0 };
    c[NA] = c[NA - 1] + M.jh / 2 + M.vao + M.ex.H / 2;
  }
  c[FIM] = c[NA] + Math.max(M.F, M.ex.H) / 2 + A / 2 + 60 + (cel ? 180 : 0);
  /* papel de parede */
  M.fo = FOTOS.map((f) => enquadra(f, W, H, A));
  /* área de trabalho */
  const mx = (M.ctx ??= document.createElement('canvas').getContext('2d'));
  mx.font = FN(100);
  const lw = mx.measureText('wyll brito').width / 100;
  M.fn = cel ? (W - EW - 30) / lw : Math.min((W * 0.46) / lw, A * 0.27, 190);
  M.fc = cel ? 21.5 : lim(M.fn * 0.235, 27, 44); // o cargo, logo abaixo do nome
  M.nx = cel ? 14 : lim(W * 0.032, 30, 56);
  M.ny = cel ? 10 : A * 0.05;
  M.cy = M.ny + M.fn * (cel ? 1.2 : 1.16);
  const n0 = M.cy + M.fc * (cel ? 1.45 : 1.55);
  M.icw = lim(W * 0.094, 106, 134);
  M.ich = lim((A - n0 - 48) / 3, 74, 122);
  M.icx = cel ? 6 : M.nx - 12;
  M.icy = n0 + (cel ? 2 : 6);
  // o lugar de cada pasta: x, y, w, h. No celular, quatro projetos grandes e uma fileira pequena
  const todo = lim(A - n0 - 124 - (A < 660 ? 106 : 142), 178, 344),
    hs = lim(todo * 0.26, 58, 84),
    hb = (todo - hs) / 2,
    wt = W - EW - 12;
  M.casas = Array.from({ length: P.length + 2 }, (_, i) => {
    if (!cel) return [M.icx + (i % 3) * M.icw, M.icy + Math.floor(i / 3) * M.ich, M.icw, M.ich];
    if (i < 4) return [M.icx + ((i % 2) * wt) / 2, M.icy + (i >> 1) * hb, wt / 2, hb];
    if (i > 4 && i < P.length) return null; // estão dentro da pasta Explorações
    return [M.icx + ((i == 4 ? 0 : i - P.length + 1) * wt) / 3, M.icy + hb * 2, wt / 3, hs];
  });
  M.icf = M.icy + (cel ? todo : M.ich * 3);
  /* térreo */
  M.eh = cel ? lim(A * 0.26, 128, 205) : lim(A * 0.45, 200, 350);
  M.gx = cel ? W * 0.43 : W * 0.6;
  M.gy = M.fo[FIM].y + M.fo[FIM].chao;
  M.bh = cel ? M.eh * 0.6 : M.eh * 0.58; // altura do visitante no térreo
  M.vx = M.gx + (M.eh / 728) * 292 + M.bh * 0.2; // onde ele para, ao alcance da mão
  M.th = EB * 1.62;
  const cb = $('#cartaB').style;
  cb.left = cel ? '12px' : '';
  cb.top = cel ? M.gy - 60 + 'px' : '';
  if (typeof Gente != 'undefined') Gente.refaz();
}
/* as caixas de som ao lado do monitor: o mesmo plástico, com a emenda e a grade de furinhos */
function caixasDeSom(so) {
  for (const c of $$('.som')) {
    c.hidden = !so;
    if (!so) continue;
    const dp = Math.min(devicePixelRatio || 1, 2),
      w = so,
      h = innerHeight,
      esq = c.classList.contains('e');
    c.width = w * dp;
    c.height = h * dp;
    c.style.width = w + 'px';
    const x = c.getContext('2d');
    x.scale(dp, dp);
    x.fillStyle = grad(x, 0, 0, 0, h, [0, '#dccfac'], [0.04, '#d6c8a2'], [0.9, '#c9ba92'], [1, '#a99a75']);
    x.fillRect(0, 0, w, h);
    x.fillStyle = grad(x, esq ? 0 : w, 0, esq ? w : 0, 0, [0, '#7a6b4a66'], [0.22, '#7a6b4a14'], [0.8, '#fff6dc22'], [1, '#00000000']);
    x.fillRect(0, 0, w, h);
    // grão do plástico
    let s = 11;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < w * h * 0.05; i++) {
      x.fillStyle = r() > 0.5 ? '#fff8e414' : '#5a4a2814';
      x.fillRect(r() * w, r() * h, 1, 1);
    }
    // painel da grade, um degrau para dentro
    const m = lim(w * 0.13, 11, 22),
      gx = m,
      gy = lim(h * 0.05, 26, 44),
      gw = w - m * 2,
      gh = h - gy - lim(h * 0.105, 58, 90),
      R = 9;
    rr(x, gx - 1.5, gy - 1.5, gw + 3, gh + 3, R + 1.5);
    x.fillStyle = grad(x, 0, gy, 0, gy + gh, [0, '#8d7e5b'], [0.5, '#a89973'], [1, '#f1e6c6']);
    x.fill();
    rr(x, gx, gy, gw, gh, R);
    x.fillStyle = grad(x, 0, gy, 0, gy + gh, [0, '#c4b58d'], [1, '#d2c49d']);
    x.fill();
    // os dois alto-falantes aparecem de leve por trás dos furos
    const cx = w / 2,
      r1 = Math.min(gw * 0.42, gh * 0.24),
      r2 = r1 * 0.46,
      y1 = gy + gh - r1 - gh * 0.07,
      y2 = gy + r2 + gh * 0.09,
      pa0 = lim(w / 17, 6.2, 8.4),
      n = Math.floor((gw - 14) / pa0);
    for (let j = 0, y = gy + 9; y < gy + gh - 6; j++, y += pa0 * 0.866)
      for (let i = 0; i <= n - (j % 2); i++) {
        const a = cx + (i - (n - (j % 2)) / 2) * pa0,
          d1 = Math.hypot(a - cx, y - y1) / r1,
          d2 = Math.hypot(a - cx, y - y2) / r2,
          d = Math.min(d1, d2),
          f = d < 1 ? (d > 0.86 ? 0.95 : 0.6 + 0.32 * Math.abs(Math.sin(d * 4.4))) : 0.52;
        x.fillStyle = '#fff4d2a0';
        x.beginPath();
        x.arc(a, y + 0.8, pa0 * 0.27, 0, 7);
        x.fill();
        x.fillStyle = `rgba(44,36,22,${f})`;
        x.beginPath();
        x.arc(a, y, pa0 * 0.27, 0, 7);
        x.fill();
      }
    // emenda com o monitor
    const e = esq ? w - 3 : 0;
    x.fillStyle = grad(x, e, 0, e + 3, 0, [0, '#4d4128'], [0.5, '#2b2314'], [1, '#5a4d31']);
    x.fillRect(e, 0, 3, h);
    x.fillStyle = '#fff6dc70';
    x.fillRect(esq ? w - 4.2 : 3, 0, 1.2, h);
  }
}
/* Com a tela parada, a nitidez é toda; enquanto ela anda, a cena é desenhada com menos pontos e com o tubo simples.
   NV é o nível do movimento, medido no aparelho e lembrado na próxima visita. */
const NIVEL = [1, 0.8, 0.66, 0.54, 0.44];
let NV = null,
  LV = false;
function qualidade() {
  if (NV == null) {
    const n = parseInt(guarda('casa-nv'));
    NV = n >= 0 && n < NIVEL.length ? n : cel ? 2 : 0;
  }
  const q = LV ? Math.min(QL, NIVEL[NV]) : QL;
  M.fw = Math.round((M.W * DQ * q) / 2) * 2;
  M.fh = Math.round((M.H * DQ * q) / 2) * 2;
  if (LV) g.quadros(...['W', 'H'].map((k) => Math.round((M[k] * DQ * QL) / 2) * 2)); // o conjunto grande vem antes: o pequeno se mede por ele
  g.quadros(M.fw, M.fh, +LV);
}
function leve(on) {
  if (on == LV) return;
  LV = on;
  qualidade();
}

/* ---------- desenha todas as peças de interface uma vez ---------- */
const solta = (o) => {
  if (!o) return;
  if (o.t) gl.deleteTexture(o.t);
  else if (typeof o == 'object') for (const k in o) solta(o[k]);
};
function borda() {
  solta(T.x);
  const X = (T.x = {}),
    { W, A, TB, EW, EB, H } = M;
  /* nome */
  X.nome = folha(M.fn * 4.9, M.fn * 1.36, (x) => {
    x.font = FN(M.fn);
    x.letterSpacing = cel ? '0px' : M.fn * 0.012 + 'px';
    sombra(x, '#0a2b5a66', 10, 3);
    x.fillStyle = '#fff';
    x.fillText('wyll brito', 4, M.fn * 0.94);
  });
  X.cargo = folha(M.fc * 15, M.fc * 1.7, (x) => {
    x.font = FG(M.fc, 600);
    x.letterSpacing = -M.fc * 0.012 + 'px';
    sombra(x, '#0a2b5a88', 12, 2);
    x.fillStyle = '#fff';
    x.fillText(t(E.cargo), 6, M.fc * 1.14);
  });
  /* pastas e arquivos; cada pasta mostra a capa do que tem dentro */
  const itens = [...P.map((p) => t(p.n)), t(E.ler), t(E.cv)];
  let capaEx = null;
  if (cel && CAPAS[4]) {
    // a pasta das explorações mostra um pedaço de cada uma
    itens[4] = t(E.expl);
    capaEx = document.createElement('canvas');
    capaEx.width = 372;
    capaEx.height = 204;
    const x = capaEx.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, 372, 204);
    x.imageSmoothingQuality = 'high';
    CAPAS.slice(4, 7).forEach((m, i) => {
      const q = Math.max(120 / m.width, 204 / m.height);
      x.drawImage(m, (m.width - 120 / q) / 2, (m.height - 204 / q) / 2, 120 / q, 204 / q, i * 126, 0, 120, 204);
    });
  }
  const pasta = (n, i, cw, ch, gr, img) =>
    [0, 1].map((ab) =>
      folha(cw, ch, (x) => {
        const pw = Math.min((ch - 30) / 0.795, gr ? 132 : 84, cw * 0.7),
          px = (cw - pw) / 2;
        (i < N ? PASTA : FOLHA)(x, px, ab ? 5 : 4, pw, ab, img);
        x.font = FG(gr ? 14.5 : cel ? 13 : 14, 580);
        const w = x.measureText(n).width,
          ly = 8 + pw * 0.795;
        x.fillStyle = ab ? '#0b3fa8' : '#1c56b4e0';
        x.fillRect((cw - w) / 2 - 7, ly, w + 14, 22);
        x.fillStyle = '#fff';
        x.fillText(n, (cw - w) / 2, ly + (gr ? 16.2 : 15.8));
      }),
    );
  X.it = itens.map((n, i) => M.casas[i] && pasta(n, i, M.casas[i][2], M.casas[i][3], cel && i < 4, cel && i == 4 ? capaEx : CAPAS[i]));
  // a janela fechada vira a mesma pasta, no lugar dela
  X.mi = P.map((p, i) => pasta(t(p.n), i, 128, 104, 0, CAPAS[i]));
  /* leia-me */
  const H2 = [
    ['hero-status-title', ['hero-status-place']],
    ['hero-base-title', ['hero-base-desc']],
    ['hero-avail-title', ['hero-avail-desc']],
  ];
  const nw = cel ? W - EW - 24 : 326,
    nh = cel ? 34 + 76 : 34 + 172;
  // maximizado, no computador ele cresce; no celular, mostra os rótulos também
  const gr = nota.gr ? 1 : 0,
    curto = cel && !gr,
    nk = !cel && gr ? Math.min(1.36, (W * 0.4) / nw) : 1,
    nh2 = cel && gr ? 34 + 172 : nh;
  X.nota = folha((nw + 40) * nk, (nh2 + 40) * nk, (x) => {
    x.scale(nk, nk);
    const v = janela(x, 16, 12, nw, nh2, 1, { titulo: t(E.ler), dedo: cel });
    x.fillStyle = '#fff';
    x.fillRect(v.x, v.y, v.w, v.h);
    relevo(x, v.x, v.y, v.w, v.h, 1, 1.5);
    let y = v.y + (curto ? 7 : 26);
    for (const [a, b] of H2) {
      if (!curto) {
        x.font = FG(13, 460);
        x.fillStyle = '#5a5f69';
        x.fillText(t(HOME[a]), v.x + 16, y);
        y += 19;
      } else y += 14;
      x.font = FG(cel ? 14.5 : 15.5, 600);
      x.fillStyle = '#121419';
      for (const k of b) {
        x.fillText(t(HOME[k]), v.x + (curto ? 12 : 16), y);
        y += cel ? 18 : 20;
      }
      y += curto ? -13 : 13;
    }
    return { k: nk, bt: Object.fromEntries(Object.entries(v.bt).map(([k, r]) => [k, [(r[0] - 16) * nk, (r[1] - 12) * nk, r[2] * nk, r[3] * nk]])) };
  });
  M.nota = { x: cel ? 12 : W - EW - nw * nk - lim(W * 0.045, 30, 70), y: cel ? M.icf + 6 - (nh2 - nh) : A * 0.085, w: nw * nk, h: nh2 * nk };
  /* parágrafo com palavras em destaque, como nas páginas */
  const rico = (x, s, w, fz, pe) => {
    const fo = [FG(fz, pe), FG(fz, 680)],
      pal = [[]];
    s.split('*').forEach((q, b) =>
      q.split(' ').forEach((p, i) => {
        if (i) pal.push([]);
        if (p) pal[pal.length - 1].push([p, b % 2]);
      }),
    );
    x.font = fo[0];
    const es = x.measureText(' ').width,
      med = pal.filter((p) => p.length).map((p) => ({ p, l: p.reduce((a, [q, b]) => ((x.font = fo[b]), a + x.measureText(q).width), 0) })),
      li = [[]];
    let l = 0;
    for (const m of med) {
      if (l && l + es + m.l > w) {
        li.push([]);
        l = 0;
      }
      l += (l ? es : 0) + m.l;
      li[li.length - 1].push(m);
    }
    // a última palavra não fica sozinha
    if (li.length > 1 && li[li.length - 1].length == 1 && li[li.length - 2].length > 2) li[li.length - 1].unshift(li[li.length - 2].pop());
    return { li, es, fo };
  };
  const paragrafo = (x, s, x0, y, w, fz, pe, lh) => {
    const { li, es, fo } = rico(x, s, w, fz, pe);
    for (const l of li) {
      let a = x0;
      y += lh;
      for (const m of l) {
        for (const [q, b] of m.p) {
          x.font = fo[b];
          x.fillText(q, a, y);
          a += x.measureText(q).width;
        }
        a += es;
      }
    }
    return y;
  };
  /* janelas dos projetos */
  X.jan = P.map((p, i) => {
    const w = p.ex ? M.ex.w : M.bw,
      h = p.ex ? M.ex.h : M.jh,
      lado = p.ex; // nas explorações, a imagem à esquerda e o texto à direita, dentro da janela
    return folha(w + 48, h + 48, (x) => {
      const pe = [(cel || p.ex ? p.g.slice(0, 1) : p.g).map(t).join(', '), DADOS[p.id].ano, DADOS[p.id].img + ' ' + t(E.img), DADOS[p.id].min + (cel ? ' min' : ' ' + t(E.lei))];
      const v = janela(x, 24, 18, w, h, p.e, { titulo: p.f, pe: p.ex ? null : pe, dedo: cel });
      if (lado) {
        const l = Math.round(cel ? v.w * 0.46 : (v.h * 16) / 9),
          a = v.x + l + (cel ? 14 : 24),
          lt = v.w - l - (cel ? 24 : 44);
        x.fillStyle = '#fff';
        x.fillRect(v.x, v.y, v.w, v.h);
        x.fillStyle = '#14161c';
        if (cel) {
          let y = v.y + 30;
          x.font = FG(20, 640);
          x.fillText(t(p.n), a, y);
          x.font = FG(14.5, 460);
          x.fillStyle = '#3c414b';
          y += 5;
          for (const q of linhas(x, t(p.c), lt)) x.fillText(q, a, (y += 19));
        } else {
          // título e descrição no meio da altura. As três usam o mesmo tamanho de letra; em janela muito baixa, a descrição curta
          const ex = P.filter((q) => q.ex),
            nl = (q, k) => rico(x, t(q[k]), lt, fz, 440).li.length,
            cabe = (k) => ex.every((q) => 44 + nl(q, k) * lh <= v.h);
          let fz = 15.5,
            lh = 21;
          if (!cabe('s')) ((fz = 14.5), (lh = 19));
          const k = cabe('s') ? 's' : 'c',
            y = v.y + (v.h - 30 - nl(p, k) * lh) / 2 + 19;
          x.font = FG(22, 640);
          x.fillText(t(p.r), a, y);
          x.fillStyle = '#3c414b';
          paragrafo(x, t(p[k]), a, y + 8, lt, fz, 440, lh);
        }
        v.w = l;
      }
      v.x -= 24;
      v.y -= 18;
      for (const k in v.bt) v.bt[k] = [v.bt[k][0] - 24, v.bt[k][1] - 18, v.bt[k][2], v.bt[k][3]];
      return { v };
    });
  });
  /* textos dos andares: branco que brilha no fósforo. O resultado é o título; o nome do projeto vem antes, menor */
  const letreiro = (w, partes) => {
    const q = [];
    return folha(w + 16, 600, (x) => {
      let y = 0;
      for (const [s, fz, pe, lh, dep, esp = 0, c = '#fff', junto] of partes) {
        if (!s) continue;
        x.font = FG(fz, pe);
        x.letterSpacing = esp + 'px';
        x.fillStyle = c;
        sombra(x, '#07183aaa', 9, 1);
        if (s.includes('*')) y = paragrafo(x, s, 6, y, w, fz, pe, lh);
        else for (const l of linhas(x, s, w)) x.fillText(l, 6, (y += lh));
        if (!junto) q.push(y + dep * 0.55);
        y += dep;
      }
      x.letterSpacing = '0px';
      q[q.length - 1] = y + 12; // a última parte leva as pernas das letras
      return { alt: y + 4, q };
    });
  };
  // o corpo do título cede um pouco quando uma linha do meio ou do fim ficaria quase vazia
  const corpoDe = (s, fz, w, l) => {
    const x = M.ctx;
    x.letterSpacing = l + 'px';
    let r = fz;
    for (let f = fz; f > fz - 6; f -= 0.5) {
      x.font = FG(f, 645);
      const q = linhas(x, s, w);
      if (q.length < 2 || Math.min(...q.map((k) => x.measureText(k).width)) > w * 0.42) {
        r = f;
        break;
      }
    }
    x.letterSpacing = '0px';
    return r;
  };
  X.txt = P.map((p, i) =>
    p.ex
      ? null
      : letreiro(M.tw, cel
        ? [[p.g.map(t).join(', '), 14.5, 560, 15, 3, 0, '#dfe8ffe6'], ((f) => [t(p.r), f, 640, f * 1.118, 5, -0.5])(corpoDe(t(p.r), 25.5, M.tw, -0.5)), [t(p.s), M.CP.d, 480, M.CP.l, 0]]
        : [[p.g.map(t).join(', '), 16.5, 560, 18, 8, 0, '#dfe8ffe6'], ((f) => [t(p.r), f, 650, f * 1.095, 12, -0.9])(corpoDe(t(p.r), 37, M.tw, -0.9)), [t(p.s), 17.5, 480, 25, 24], [t(E.papel), 13.5, 480, 14, 5, 0, '#dfe8ffd8', 1], [D(i, 'papel'), 16, 580, 22, 0]]),
  );
  if (!cel) X.txe = letreiro(M.tw, [[t(E.expl), 37, 650, 40.5, 10, -0.9], [t(E.expl2), 17.5, 480, 25, 0]]);
  /* faixa das explorações */
  X.expl = folha(320, 52, (x) => {
    PASTA(x, 4, 8, 40);
    x.font = FG(21, 620);
    sombra(x, '#07183aaa', 9, 1);
    x.fillStyle = '#fff';
    x.fillText(t(E.expl), 58, 32);
  });
  /* escurecido atrás da coluna de texto */
  X.veu = folha(64, 4, (x) => {
    x.fillStyle = grad(x, 0, 0, 64, 0, [0, '#070d14d0'], [0.45, '#0a121ba8'], [0.8, '#0a121b48'], [1, '#0a121b00']);
    x.fillRect(0, 0, 64, 9);
  });
  /* o nome de quem visita, uma etiqueta por época; a última é a do cursor do térreo */
  X.voce = [1, 2, 3, 4].map((e) =>
    folha(86, 34, (x) => {
      const s = L ? 'you' : 'você';
      x.font = FG(cel ? 13 : 14, 600);
      const w = Math.ceil(x.measureText(s).width) + 17,
        c = '#d9480f';
      if (e == 1) {
        x.fillStyle = '#0c0d10';
        x.fillRect(3, 3, w + 4, 27);
        x.fillStyle = c;
        x.fillRect(5, 5, w, 23);
      } else {
        sombra(x, '#0a1c4466', 5, 2);
        const g = x.createLinearGradient(0, 5, 0, 28);
        g.addColorStop(0, e == 2 ? '#f58a4e' : c);
        g.addColorStop(0.5, e == 2 ? '#e2581d' : c);
        g.addColorStop(0.54, e == 2 ? '#cf420c' : c);
        g.addColorStop(1, e == 2 ? '#e2581d' : c);
        x.fillStyle = g;
        rr(x, 5, 5, w, 23, e == 3 ? 4 : 10);
        x.fill();
        semS(x);
      }
      x.fillStyle = '#fff';
      x.fillText(s, 13.5, 21.2);
      return { larg: w };
    }),
  );
  /* barra de tarefas nas quatro épocas; a segunda versão é a do item ligado */
  const it = cel
    ? [['proj', t(E.proj)], ['sobre', t(E.sobre)], ['cont', t(E.cont)]]
    : [['ini', ''], ['mesa', 'wyll brito'], ['proj', t(E.proj)], ['sobre', t(E.sobre)], ['cont', t(E.cont)]];
  M.ctx.font = FG(cel ? 14.5 : 15, 580);
  let bx = cel ? 6 : 12;
  M.it = it.map(([k, s]) => {
    const w = k == 'ini' ? 60 : M.ctx.measureText(s).width + (cel ? 22 : 34),
      r = { k, s, x: bx, w };
    bx += w + (cel ? 4 : 5);
    return r;
  });
  M.lg = { x: cel ? W - 64 : W - EW - 90, w: 62 };
  M.hr = { x: W - EW - 16, w: 62 };
  X.bar = [1, 2, 3, 4].map((e) =>
    [0, 1].map((on) =>
      folha(W, TB, (x) => {
        if (e == 1) {
          x.fillStyle = '#c6c8ce';
          x.fillRect(0, 0, W, TB);
          x.fillStyle = '#fff';
          x.fillRect(0, 1, W, 1.6);
        }
        if (e == 2) {
          x.fillStyle = grad(x, 0, 0, 0, TB, [0, '#6db4f2'], [0.46, '#2f7fd2'], [0.54, '#1f69ba'], [1, '#3b8ddd']);
          x.fillRect(0, 0, W, TB);
          x.fillStyle = '#ffffff80';
          x.fillRect(0, 0, W, 1);
        }
        if (e == 3) {
          x.fillStyle = '#fff';
          x.fillRect(0, 0, W, TB);
        }
        if (e == 4) {
          x.fillStyle = '#ffffff55';
          x.fillRect(0, 0, W, 1);
        }
        const bt = (a, w, s, q = 1) => {
          const y0 = 6,
            h = TB - 11;
          if (e == 1 && q) {
            if (on) {
              x.fillStyle = '#dcdee3';
              x.fillRect(a, y0, w, h);
            }
            relevo(x, a, y0, w, h, on, 1.6);
          }
          if (e == 2 && q) {
            rr(x, a, y0, w, h, 9);
            x.fillStyle = on ? '#0f4c93b0' : '#ffffff24';
            x.fill();
            x.strokeStyle = on ? '#0b3b75' : '#ffffff55';
            x.lineWidth = 1;
            x.stroke();
          }
          if (e == 3 && on && q && s) {
            x.fillStyle = '#1c62f2';
            x.fillRect(a + 12, TB - 5, w - 24, 3);
          }
          if (e == 4 && on && q) {
            rr(x, a, y0 + 1, w, h - 1, 16);
            x.fillStyle = '#ffffff2e';
            x.fill();
          }
          x.fillStyle = e == 1 ? '#121419' : e == 3 ? (on && q ? '#1c62f2' : '#1b1e25') : '#fff';
          x.font = FG(cel ? 14.5 : 15, 580);
          x.textAlign = 'center';
          x.fillText(s, a + w / 2, TB / 2 + 5.6 + (e == 1 && on ? 1 : 0));
          x.textAlign = 'left';
          if (!s) wbPlano(x, a + w / 2, TB / 2 + 0.8 + (e == 1 && on ? 1 : 0), 19, on ? (e == 1 || e == 3 ? '#1d8a3a' : '#a9f7bd') : e == 1 || e == 3 ? '#3b3e46' : '#fff');
        };
        for (const i of M.it) bt(i.x, i.w, i.s);
        // idioma: o atual fica sublinhado
        const c = e == 1 ? '#121419' : e == 3 ? '#1b1e25' : '#fff';
        ['PT', 'EN'].forEach((s, i) => {
          x.font = FG(14, L == i ? 700 : 480);
          x.globalAlpha = L == i || on ? 1 : 0.66;
          x.fillStyle = c;
          x.fillText(s, M.lg.x + 7 + i * 27, TB / 2 + 5);
          if (L == i) x.fillRect(M.lg.x + 7 + i * 27, TB / 2 + 9, x.measureText(s).width, 1.6);
          x.globalAlpha = 1;
        });
      }),
    ),
  );
  X.hora = null;
  relogio();
  /* barra de rolagem */
  const seta = (x, cy, d, c) => {
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(EB / 2, cy - 4.6 * d);
    x.lineTo(EB / 2 + 7, cy + 4.4 * d);
    x.lineTo(EB / 2 - 7, cy + 4.4 * d);
    x.fill();
  };
  const BA = (M.ba = cel ? 44 : 44);
  const TH = M.th;
  X.tri = [1, 2, 3, 4].map((e) =>
    folha(EB, A, (x) => {
      if (e == 1) {
        x.fillStyle = '#d5d7dd';
        x.fillRect(0, 0, EB, A);
        x.fillStyle = '#b4b7bf';
        for (let y = 0; y < A; y += 4) for (let q = (y / 4) % 2 ? 2 : 0; q < EB; q += 4) x.fillRect(q, y, 2, 2);
        for (const y of [0, A - BA]) {
          x.fillStyle = '#c6c8ce';
          x.fillRect(0, y, EB, BA);
          relevo(x, 0, y, EB, BA);
        }
      }
      if (e == 2) {
        rr(x, 3, 3, EB - 6, A - 6, EB / 2);
        x.fillStyle = grad(x, 0, 0, EB, 0, [0, '#9fb0c8'], [0.35, '#eef3f9'], [0.55, '#fff'], [1, '#b7c5d9']);
        x.fill();
        x.strokeStyle = '#8296b3';
        x.lineWidth = 1;
        x.stroke();
      }
      if (e == 3) {
        x.fillStyle = '#fffffff0';
        x.fillRect(0, 0, EB, A);
      }
      if (e == 4) {
        rr(x, 5, 5, EB - 10, A - 10, EB / 2 - 5);
        x.strokeStyle = grad(x, 0, 0, EB, A, [0, '#ffffff80'], [0.5, '#ffffff28'], [1, '#ffffff60']);
        x.lineWidth = 1.4;
        x.stroke();
      }
      const c = e == 4 ? '#fff' : '#17181d';
      seta(x, BA / 2 + (e == 2 || e == 4 ? 4 : 0), 1, c);
      seta(x, A - BA / 2 - (e == 2 || e == 4 ? 4 : 0), -1, c);
    }),
  );
  X.cab = [1, 2, 3, 4].map((e) =>
    folha(EB + 16, TH + 20, (x) => {
      x.translate(8, 6);
      if (e == 1) {
        sombra(x, '#0005', 7, 3);
        x.fillStyle = '#c6c8ce';
        x.fillRect(0, 0, EB, TH);
        semS(x);
        relevo(x, 0, 0, EB, TH);
        x.fillStyle = '#e8eef5';
        x.fillRect(6, 25, EB - 12, TH - 32);
        relevo(x, 6, 25, EB - 12, TH - 32, 1, 1.6);
      }
      if (e == 2) {
        sombra(x, '#0a2b5a77', 10, 4);
        rr(x, 3, 0, EB - 6, TH, EB / 2 - 3);
        x.fillStyle = grad(x, 3, 0, EB - 3, 0, [0, '#1c78d4'], [0.4, '#7cd2ff'], [0.62, '#4fb4f4'], [1, '#1a6cc4']);
        x.fill();
        semS(x);
        x.strokeStyle = '#155698';
        x.lineWidth = 1;
        x.stroke();
        const r = x.createRadialGradient(EB / 2, 12, 0, EB / 2, 12, EB * 0.42);
        r.addColorStop(0, '#fffffff0');
        r.addColorStop(1, '#fff0');
        x.save();
        x.clip();
        x.fillStyle = r;
        x.fillRect(0, 0, EB, 26);
        x.restore();
      }
      if (e == 3) {
        x.fillStyle = '#1c62f2';
        x.fillRect(0, 0, EB, TH);
      }
    }),
  );
  // a barra parada, no celular: só o trilho e a posição
  if (cel) {
    X.tri2 = [1, 2, 3, 4].map((e) =>
      folha(EW, A, (x) => {
        if (e == 1) {
          x.fillStyle = '#d5d7dd';
          x.fillRect(0, 0, EW, A);
          x.fillStyle = '#b4b7bf';
          for (let y = 0; y < A; y += 4) for (let q = (y / 4) % 2 ? 2 : 0; q < EW; q += 4) x.fillRect(q, y, 2, 2);
        }
        if (e == 2) {
          rr(x, 1.5, 5, EW - 4, A - 10, EW / 2);
          x.fillStyle = grad(x, 0, 0, EW, 0, [0, '#9fb0c8'], [0.35, '#eef3f9'], [0.55, '#fff'], [1, '#b7c5d9']);
          x.fill();
        }
        if (e == 3) {
          x.fillStyle = '#ffffffe6';
          x.fillRect(0, 0, EW, A);
        }
        if (e == 4) {
          rr(x, 1.5, 6, EW - 4, A - 12, EW / 2);
          x.fillStyle = '#ffffff1f';
          x.fill();
        }
      }),
    );
    X.cab2 = [1, 2, 3, 4].map((e) =>
      folha(EW + 16, TH + 20, (x) => {
        x.translate(8, 6);
        if (e == 1) {
          x.fillStyle = '#c6c8ce';
          x.fillRect(0, 0, EW, TH);
          relevo(x, 0, 0, EW, TH);
        } else {
          rr(x, e == 3 ? 0 : 1.5, 0, e == 3 ? EW : EW - 4, TH, e == 3 ? 0 : EW / 2);
          x.fillStyle = e == 2 ? grad(x, 0, 0, EW, 0, [0, '#1c78d4'], [0.4, '#7cd2ff'], [0.62, '#4fb4f4'], [1, '#1a6cc4']) : e == 3 ? '#1c62f2' : '#ffffff70';
          x.fill();
        }
      }),
    );
  }
  /* números dos andares, em branco, tingidos na hora */
  const nomes = ['6', '5', '4', '3', '2', '1', L ? 'G' : 'T'];
  X.num = folha(nomes.length * 32, 24, (x) => {
    x.font = FG(15.5, 700);
    x.textAlign = 'center';
    x.fillStyle = '#fff';
    nomes.forEach((s, i) => x.fillText(s, i * 32 + 16, 17));
  });
  /* sombra no chão */
  X.som = folha(128, 32, (x) => {
    x.scale(1, 0.25);
    const r = x.createRadialGradient(64, 64, 0, 64, 64, 62);
    r.addColorStop(0, '#000d');
    r.addColorStop(0.55, '#0007');
    r.addColorStop(1, '#0000');
    x.fillStyle = r;
    x.fillRect(0, 0, 128, 128);
  });
  Recado.mede();
}
function relogio() {
  const X = T.x;
  if (!X || cel) return;
  const h = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (X.hora?.h0 == h) return;
  X.hora = folha(
    64,
    M.TB,
    (x) => {
      x.font = FG(14.5, 580);
      x.fillStyle = '#fff';
      x.fillText(h, 6, M.TB / 2 + 5.4);
      return { h0: h };
    },
    { t: X.hora?.t },
  );
}
setInterval(relogio, 5000);

/* ---------- bonecos ---------- */
const bc = document.createElement('canvas'),
  bx2 = bc.getContext('2d');
let btx = null,
  btp = null;
const V = { x: 0, y: 0, e: 1 };
function visitante(o) {
  if (o.era == 1) {
    Bicho.pixel(bc.px ?? (bc.px = document.createElement('canvas')), o);
    btp = g.tex(bc.px, 0, btp, 1);
    return btp;
  }
  const k = 2.2;
  if (bc.width != Bicho.L * k) {
    bc.width = Bicho.L * k;
    bc.height = Bicho.A * k;
  }
  bx2.setTransform(k, 0, 0, k, 0, 0);
  bx2.clearRect(0, 0, 200, 200);
  Bicho.desenha(bx2, o);
  btx = g.tex(bc, 1, btx);
  return btx;
}

/* ---------- movimento ---------- */
let S = 0,
  Vel = 0,
  Alvo = 0,
  voo = false, // atalho da barra: atravessa os andares de uma vez
  ult = 0,
  tempo = 0,
  liga = 0,
  tg = 0, // relógio do encontro no térreo
  pressa = 1,
  glitch = 0,
  aberto = -1,
  parado = false,
  mx = 0,
  my = 0,
  mxs = 0,
  mys = 0,
  hov = null,
  nota = { x: 0, y: 0, v: 1, al: 1 },
  quando = null;
const hovA = {}; // suaviza cada hover
const cam = (S) => {
  const i = lim(Math.floor(S), 0, FIM - 1);
  return mix(M.pos[i], M.pos[i + 1], S - i);
};
const peso = (S) => [1 - pa(S, 2.3, 2.7), pa(S, 2.3, 2.7) * (1 - pa(S, 4.3, 4.7)), pa(S, 4.3, 4.7) * (1 - pa(S, 5.3, 5.7)), pa(S, 5.3, 5.7)];
const era = (S) => (S < 2.5 ? 1 : S < 4.5 ? 2 : S < 5.5 ? 3 : 4);
const cabY = (S) => mix(M.ba + 2, M.A - M.ba - 2 - M.th, lim(S / FIM));
const suave = (k, alvo, dt, v = 11) => (hovA[k] = (hovA[k] ?? 0) + (alvo - (hovA[k] ?? 0)) * (1 - Math.exp(-v * dt)));
const naTela = (x, y) => {
  const [a, b] = g.descurva((x / M.W) * 2 - 1, (y / M.H) * 2 - 1, KC());
  return [((a + 1) / 2) * M.Wr, ((b + 1) / 2) * M.Hr];
};
const KC = () => (cel ? 0.17 : mix(0.7, 0.5, lim(S / FIM)));
// onde a janela do projeto i está agora, em px da tela do monitor
function lugar(i) {
  const p = P[i],
    c = M.A / 2 + M.pos[p.a] - cam(S);
  if (!p.ex) return [M.bx, c + M.dy - M.jh / 2, M.bw, M.jh];
  const e = M.ex,
    y = c - e.H / 2 + e.t + e.dy;
  return [e.x, y + p.co * (e.h + e.g), e.w, e.h];
}
// a pasta que fica no lugar da janela fechada
const lugarMin = (i) => {
  const [x, y, w, h] = lugar(i);
  return [x + w / 2 - 64, Math.max(y + h / 2 - 52, y + 8), 128, 104];
};

// o texto do andar, à direita: cada parte chega no seu tempo. 
function coluna(Tx, a) {
  const f = 1 - lim((Math.abs(S - a) - 0.1) / 0.42),
    ty = lim(M.A / 2 - Tx.alt / 2, 14, M.A);
  if (f <= 0) return;
  let y0 = 0;
  Tx.q.forEach((y1, j) => {
    const k = lim(f * (1 + (Tx.q.length - 1) * 0.35) - j * 0.35),
      d = (1 - sa(k)) * 34 * Math.sign(a - S || 1);
    g.quad(Tx.t, g.ret(M.tx - 6, ty + y0 + d, Tx.w, y1 - y0), [0, y0 / Tx.h, 1, y1 / Tx.h], k);
    y0 = y1;
  });
}
// o botão de janela sob o mouse
function realce(bt, pre, i, x, y, e, f, dt) {
  for (const k in bt) {
    const id = pre + k + i,
      h = suave(id, hov == id ? 1 : 0, dt, 18) * f,
      [a, b, w, hh] = bt[k];
    if (h > 0.02) g.cor(g.ret(x + a - (e == 3 ? 4 : 0), y + b - (e == 3 ? 4 : 0), w + (e == 3 ? 8 : 0), hh + (e == 3 ? 8 : 0)), e == 3 ? [0.1, 0.13, 0.2] : k == 'c' ? [1, 0.25, 0.15] : [1, 1, 1], (e == 3 ? 0.13 : 0.42) * h, e == 2 ? w / 2 : e == 3 ? 4 : 0, [w + (e == 3 ? 8 : 0), hh + (e == 3 ? 8 : 0)]);
  }
}
function pinta(dt) {
  const X = T.x,
    { W, H, A, EW, TB } = M,
    q = peso(S),
    e = era(S);
  g.comeca(W, H, M.fw / W);
  /* fundo: a foto do andar, que se desmancha na do andar seguinte */
  const fi = Math.min(Math.floor(S), FIM - 1),
    fk = io(pa(S - fi, 0.2, 0.8)),
    foto = (i, al) => {
      const f = M.fo[i],
        bx = f.x + mxs * -3,
        by = f.y + (i - S) * 9 + mys * -2;
      if (FT[i]?.cel === cel) g.quad(FT[i].t, g.ret(bx, by, f.w, f.h), undefined, al);
      else if (al == 1) g.cor(g.ret(0, 0, W, H), [0.07, 0.1, 0.11]);
      const l = FOTOS[i].luz?.[cel ? 'cel' : 'pc'];
      if (l)
        l.forEach(([x, y, r], j) =>
          g.luz(
            bx + x * f.w,
            by + y * f.h,
            r * f.w,
            r * f.w,
            [1, 0.8, 0.5],
            al * (0.16 + 0.07 * Math.sin(tempo * (1.1 + j * 0.37) + j * 2) + 0.04 * Math.sin(tempo * 7.3 + j)),
          ),
        );
      return by;
    };
  if (fk < 1) foto(fi, 1);
  if (fk > 0) foto(fi + 1, fk);
  const veu = mix(FOTOS[fi].veu ?? 0, FOTOS[fi + 1].veu ?? 0, pa(S - fi, 0.25, 0.75));
  if (!cel) g.quad(X.veu.t, g.ret(M.tx - 110, 0, W - M.tx + 110, A), [1, 0, 0, 1], veu);
  else g.cor(g.ret(0, 0, W, A), [0.02, 0.04, 0.06], veu * 0.52);
  /* área de trabalho */
  if (S < 1.05) {
    const dy = -S * A * 1.04,
      li = CALMO ? 9 : liga;
    // nome: as letras sobem uma vez, quando a tela liga
    const kn = pa(li, 0.5, 1.2, sa);
    poeT(X.nome, M.nx - 4, M.ny - M.fn * 0.1 + dy * 1.1 + (1 - kn) * 26, kn);
    const kc = pa(li, 0.72, 1.4, sa);
    poeT(X.cargo, M.nx + (cel ? -3 : 0), M.cy - M.fc * 0.2 + dy * 1.07 + (1 - kc) * 20, kc);
    X.it.forEach((p, i) => {
      if (!p) return;
      const k = pa(li, 0.7 + i * 0.05, 1.05 + i * 0.05, pula),
        h = suave('i' + i, hov == 'i' + i ? 1 : 0, dt, 16);
      if (k <= 0) return;
      const x = M.casas[i][0],
        y = M.casas[i][1] + dy * (1 + (i % 3) * 0.03);
      if (h < 0.99) poeT(p[0], x, y - h * 3, lim(k) * (h > 0.02 ? 1 - h * h : 1), undefined, mix(0.7, 1, k), 0.5, 0.5);
      if (h > 0.02) poeT(p[1], x, y - h * 3, lim(k) * h, undefined, mix(0.7, 1, k) * (1 + 0.04 * h), 0.5, 0.5);
    });
    nota.k = (nota.k ?? 0) + ((nota.fora ? 0 : 1) - (nota.k ?? 0)) * (1 - Math.exp(-12 * dt));
    const kk = pa(li, 1, 1.4, pula) * nota.k;
    if (kk > 0.01) {
      const n = M.nota,
        ci = M.casas[N][0] + M.casas[N][2] / 2,
        cy = M.casas[N][1] + 26;
      // minimiza para dentro do ícone
      const u = 1 - nota.k,
        w = X.nota.w * mix(0.86, 1, lim(kk)) * mix(1, 0.12, u),
        h = X.nota.h * mix(0.86, 1, lim(kk)) * mix(1, 0.12, u),
        cx = mix(n.x + nota.x + n.w / 2, ci, u),
        cyy = mix(n.y + nota.y + n.h / 2, cy, u) + dy * 1.16;
      g.quad(X.nota.t, g.ret(cx - w / 2 + 4 * X.nota.k * (1 - u), cyy - h / 2 + 8 * X.nota.k * (1 - u), w, h), undefined, lim(kk * 1.3));
      if (nota.k > 0.98) realce(X.nota.bt, 'n', '', n.x + nota.x, n.y + nota.y + dy * 1.16, 1, 1, dt);
    }
  }
  /* vidro: guarda o fundo desfocado antes de pôr as janelas */
  const usaV = q[3] > 0.01;
  // andando, o fundo do vidro é refeito um quadro sim, um não
  if (usaV && !(LV && NV && ++vidroN & 1)) g.fundoVidro();
  /* janelas dos projetos */
  const c = cam(S);
  if (S > 0.001 || liga > 0.9)
    P.forEach((p, i) => {
      let [x0, y, w, h0] = lugar(i);
      if (i == 0) y += (1 - pa(CALMO ? 9 : liga, 1.2, 1.7, sa)) * 60;
      const f = 1 - lim(Math.abs(S - p.a) / 0.8);
      p.mk = CALMO ? +!!p.min : lim((p.mk ?? 0) + (p.min ? dt : -dt) / 0.36);
      // o vídeo só começa quando a tela para: abrir um no meio do caminho engasga o celular
      K.toca(p, (LV ? !!K.C[p.id]?.on : true) && f > 0.45 && p.mk < 1 && !CALMO);
      if (y > A || y < -h0 - 30) return;
      const J = X.jan[i],
        v = J.v;
      if (p.mk < 1) {
        const h = suave('j' + i, hov == 'j' + i ? 1 : 0, dt),
          k = io(p.mk),
          e = mix(1, 0.14, k), // fechando, ela dobra para dentro da pasta
          al = 1 - pa(p.mk, 0.72, 1),
          ox = x0 + (w * (1 - e)) / 2,
          oy = y + (h0 * (1 - e)) / 2 - (cel ? 0 : h * f * 3),
          luzJ = mix(0.62, 1, f);
        g.quad(J.t, g.ret(ox - 24 * e, oy - 18 * e, J.w * e, J.h * e), undefined, al, [luzJ, luzJ, luzJ]);
        const r = { x: ox + v.x * e, y: oy + v.y * e, w: v.w * e, h: v.h * e },
          c0 = Math.max(0, r.y),
          c1 = Math.min(A, r.y + r.h);
        if (c1 > c0) {
          g.corte(r.x, c0, r.w, c1 - c0);
          const mu = mix(0.42, 1, f),
            pt = Math.max(1, Math.round(M.fw / W)),
            op = { al, mu, dt, pt, zoom: 1 + 0.03 * h * f, quieto: LV };
          const hc = (r.w * 9) / 16,
            sob = r.h - hc;
          if (cel && !p.ex && sob > 52 * e) {
            // no celular a capa aparece inteira e, embaixo dela, passam as telas do projeto
            K.desenha(p, { x: r.x, y: r.y, w: r.w, h: hc }, op);
            g.cor(g.ret(r.x, r.y + hc, r.w, sob), p.e == 1 ? [0.11, 0.12, 0.15] : [0.06, 0.13, 0.25], al);
            const fs = sob > 215 * e ? 2 : 1,
              ff = (sob - 6 * e * (fs + 1)) / fs;
            for (let q = 0; q < fs; q++) K.passa(p, { x: r.x, y: r.y + hc + 6 * e + q * (ff + 6 * e), w: r.w, h: ff }, (q ? 900 : 0) + (CALMO ? 0 : tempo) * (q ? 11 : 15), al, mu, pt);
          } else K.desenha(p, r, { ...op, inteira: cel && p.ex });
          if (f < 0.98) g.cor(g.ret(r.x, r.y, r.w, r.h), [0.02, 0.03, 0.07], 0.3 * (1 - f) * al);
          // brilho que passa quando o mouse entra
          const br = suave('b' + i, hov == 'j' + i ? 1 : 0, dt, 3.4);
          if (br > 0.01 && br < 0.97) {
            const gx = mix(-0.3, 1.2, br) * r.w + r.x,
              l = r.w * 0.09;
            g.cor([[gx + 60, r.y], [gx + 60 + l, r.y], [gx - 30, r.y + r.h], [gx - 30 + l, r.y + r.h]], [1, 1, 1], 0.13 * Math.sin(br * 3.14));
          }
          g.corte();
        }
        if (!p.min) realce(v.bt, 'w', i, x0, oy, p.e, f, dt);
      }
      if (p.mk > 0.5) {
        const [mx0, my0] = lugarMin(i),
          k = pa(p.mk, 0.6, 1, pula),
          h = suave('m' + i, hov == 'm' + i ? 1 : 0, dt, 16),
          al = lim(pa(p.mk, 0.6, 0.8)) * mix(0.5, 1, f);
        poeT(X.mi[i][0], mx0, my0 - h * 3, al * (1 - h * h), undefined, k, 0.5, 0.5);
        if (h > 0.02) poeT(X.mi[i][1], mx0, my0 - h * 3, al * h, undefined, k * (1 + 0.04 * h), 0.5, 0.5);
      }
      /* texto do andar */
      const Tx = X.txt[i];
      if (!Tx) return;
      if (cel) poeT(Tx, x0, y + M.jh + 12, 1 - lim((Math.abs(S - p.a) - 0.25) / 0.45));
      else coluna(Tx, p.a);
    });
  /* explorações */
  if (cel) {
    const y = A / 2 + M.pos[NA] - c - M.ex.H / 2 - 4 + M.ex.dy;
    if (y > -60 && y < A) poeT(X.expl, M.bx + 2, y, lim((S - 3.2) * 3));
  } else coluna(X.txe, NA);
  Gente.dy = ((FIM - S) * 9 + mys * -2) * M.z;
  /* barra de rolagem, que é o elevador. No celular ela é um trilho fino e abre quando a tela anda */
  tocada = Math.max(0, tocada - dt);
  const dentro = tg < 0.3 && (Vis.m == 'cabine' || Vis.m == 'puxa' || Vis.m == 'olha') && !CALMO,
    abreB = !cel || arr || tocada > 0 || Math.abs(S - Alvo) > 0.02 || dentro;
  Bar += ((abreB ? 1 : 0) - Bar) * (1 - Math.exp(-(abreB ? 17 : 10) * dt));
  if (!cel || Bar > 0.995) Bar = 1;
  else if (Bar < 0.005) Bar = 0;
  const BW = (M.BW = mix(EW, M.EB, Bar)),
    ex = BW / M.EB,
    ef = BW / EW,
    x0 = W - BW,
    xc = x0 + Math.sin(tempo * 74) * 3.4 * Vis.tr, // a cabine sacode quando ele cai dentro
    cy = cabY(S) + Math.sin(tempo * 61) * 1.6 * Vis.tr,
    larga = cel ? lim(Bar * 2.2) : 1;
  if (q[3] * larga > 0.01) g.vidro(x0 + 5 * ex, 5, BW - 10 * ex, A - 10, BW / 2 - 5 * ex, [0.6, 0.7, 1, 0.1], q[3] * larga);
  if (cel && Bar < 1) X.tri2.forEach((p, i) => q[i] > 0 && g.quad(p.t, g.ret(x0, 0, p.w * ef, p.h), undefined, q[i] * (Bar < 0.5 ? 1 : 2 - Bar * 2)));
  if (larga > 0) X.tri.forEach((p, i) => q[i] > 0 && g.quad(p.t, g.ret(x0, 0, p.w * ex, p.h), undefined, q[i] * larga));
  if (Bar == 1)
    for (const [k, y] of [['su', 0], ['de', A - M.ba]]) {
      const h = suave(k, hov == k ? 1 : 0, dt, 16);
      if (h > 0.02) g.cor(g.ret(x0 + 4, y + 3, BW - 8, M.ba - 6), [1, 1, 1], 0.4 * h * (1 - q[2] * 0.4), 10, [BW - 8, M.ba - 6]);
    }
  if (q[3] * larga > 0.01) g.vidro(xc + 7 * ex, cy, BW - 14 * ex, M.th, BW / 2 - 7 * ex, [1, 1, 1, 0.2], q[3] * larga);
  if (cel && Bar < 1) X.cab2.forEach((p, i) => q[i] > 0 && g.quad(p.t, g.ret(xc - 8 * ef, cy - 6, p.w * ef, p.h), undefined, q[i] * (Bar < 0.5 ? 1 : 2 - Bar * 2)));
  if (larga > 0) X.cab.forEach((p, i) => q[i] > 0 && g.quad(p.t, g.ret(xc - 8 * ex, cy - 6, p.w * ex, p.h), undefined, q[i] * larga));
  const hc = suave('cab', hov == 'cab' || arr ? 1 : 0, dt, 14) * larga;
  if (hc > 0.02) g.cor(g.ret(xc + 4, cy + 2, BW - 8, M.th - 4), [1, 1, 1], 0.16 * hc, q[1] + q[3] > 0.5 ? BW / 2 - 6 : 3, [BW - 8, M.th - 4]);
  // número do andar rola como num mostrador
  const n = lim(S, 0, FIM),
    n0 = Math.floor(n),
    fr = io(pa(n - n0, 0.25, 0.75)),
    es = mix(0.76, 1, Bar),
    ny = mix(M.th / 2 - 11, 3, Bar),
    cn = e == 1 ? [0.09, 0.1, 0.13] : e == 2 ? [0.02, 0.16, 0.36] : [1, 1, 1];
  g.corte(x0, cy + ny, BW, 21);
  if (larga > 0) for (const [k, o] of [[n0, 0], [n0 + 1, 1]]) if (k <= FIM) g.quad(X.num.t, g.ret(x0 + BW / 2 - 16 * es - (e == 1 || e == 3 ? 0 : 0.5 * (1 - Bar)), cy + ny + (o - fr) * 21 + (1 - es) * 10, 32 * es, 24 * es), [k / (FIM + 1), 0, (k + 1) / (FIM + 1), 1], larga, cn);
  g.corte();
  quemVisita(dt, e, xc, cy);
  /* barra de tarefas */
  if (q[3] > 0.01) g.vidro(0, A, W, TB, 0.01, [0.75, 0.82, 1, 0.12], q[3]);
  X.bar.forEach((p, i) => poeT(p[0], 0, A, q[i]));
  const at = S < 0.5 ? 'mesa' : S < FIM - 0.5 ? 'proj' : 'cont';
  for (const it of [...M.it, { k: 'lg', x: M.lg.x, w: M.lg.w }]) {
    const l = suave('t' + it.k, it.k == at || hov == 't' + it.k || (it.k == 'ini' && Iniciar.aberto) ? 1 : 0, dt, 16) * (it.k == 'lg' ? 1 : 1);
    if (l > 0.02) X.bar.forEach((p, i) => g.quad(p[1].t, g.ret(it.x - 1, A, it.w + 2, TB), [(it.x - 1) / p[1].w, 0, (it.x + it.w + 1) / p[1].w, TB / p[1].h], l * q[i]));
  }
  if (X.hora) poeT(X.hora, M.hr.x, A, 1, e == 1 ? [0.07, 0.08, 0.1] : e == 3 ? [0.1, 0.12, 0.15] : undefined);
  Recado.anda(dt);
  Recado.pinta(e);
  /* tubo */
  const lz = CALMO ? 1 : liga < 0.1 ? 0 : lim((liga - 0.1) / 0.35) * (0.82 + 0.18 * Math.sin(liga * 60) * (liga < 0.7 ? 1 : 0) + (liga > 0.7 ? 0.18 : 0));
  g.termina({ reflexo: REF, mx: mxs, my: mys, K: KC(), leve: LV && NV > 0, an: mix(1, 0.26, sa(lim(S / FIM))) * (cel ? 0.8 : 1), li: Math.min(1, lz), gl: Math.max(glitch, CALMO ? 0 : (1 - pa(liga, 0.2, 0.9)) * 1.6), t: tempo, per: M.per });
}

/* ---------- o visitante: passeia pelos andares e é puxado de volta para o elevador ---------- */
let arr = null,
  piscaV = 0;
/* fora do elevador ele passeia: no morro, antes de descer, e na borda de cima das janelas.
   Com mouse, vai atrás dele; no toque, anda sozinho. */
let Bar = 0,
  tocada = 0;
const Pas = { a: 0, x: null, vx: 0, p: 0, v: 1, anda: false, alvo: 0, t: 0, sq: 0, lado: 1, uy: null, yo: 0, uS: 0, j: null, ar: 0 };
/* m: fora, puxa (arrastado de volta), cabine, olha (espia antes de sair), sai. tr: quanto a cabine sacode; br: quanto ele está bravo; n: quantas vezes já foi arrastado */
const Vis = { m: 'fora', a: 0, t: 0, x: 0, y: 0, h: 0, espera: 0, tr: 0, br: 0, n: 0 };
const OLHA = [0.42, 0.8, 1.12]; // põe a cabeça para fora, confere, toma impulso
const PUXA = [0.13, 0.52, 0.74, 0.92]; // susto, arrasto, última tentativa, entrada
let ratoT = -99,
  dedoT = -99,
  dedoX = 0;
function chaoDe(a) {
  const { W, EW, A } = M;
  if (!a)
    return [
      cel ? (Gente.mesa.foi ? 34 : W * (A < 660 ? 0.8 : 0.5)) : W * 0.79,
      cel ? W - EW - 32 : W * 0.87,
      (x) => (cel ? A - 37 : M.fo[0].y + M.fo[0].chao) - S * A * 0.35,
    ];
  const js = P.map((p, i) => (p.a == a ? i : -1)).filter((i) => i >= 0 && i <= NA - 1),
    ab = js.filter((i) => !P[i].min);
  if (!ab.length) {
    // tudo fechado: ele sobe na pasta
    const [x, y, w] = lugarMin(js[0]);
    return [x + w * 0.36, x + w * 0.64, () => y + 9];
  }
  const js2 = ab.map(lugar),
    r = js2[0],
    u = js2[js2.length - 1];
  return [cel && a == NA ? r[0] + r[2] * 0.8 : r[0] + 26, u[0] + u[2] - 20, () => r[1] + 1];
}
// um pulo, do lugar em que ele está até xb
function salta(xb, y0) {
  const d = Math.abs(xb - Pas.x);
  Pas.j = { a: Pas.x, b: xb, y: y0, t: 0, d: lim(0.27 + d / 620, 0.32, 0.6), h: lim(12 + d * 0.13, 16, 42), v: Math.sign(xb - Pas.x) || 1 };
  Pas.vx = 0;
}
function passeio(dt, livre) {
  const [a, b, f, vao = []] = chaoDe(Pas.a),
    segue = cel ? tempo - dedoT < 3.5 : tempo - ratoT < 7,
    // no vazio não dá para parar: vale a beirada mais perto de onde ele está
    firme = (x) => {
      const q = vao.find(([c, d]) => x > c && x < d);
      return q ? (Math.abs(Pas.x - q[0]) < Math.abs(Pas.x - q[1]) ? q[0] : q[1]) : x;
    };
  Pas.x ??= Pas.a || liga > 8 ? b - 8 : cel ? b : a;
  if (Pas.j) {
    const j = Pas.j,
      y1 = f(j.b);
    j.t += dt / j.d;
    if (j.t < 1) {
      Pas.x = mix(j.a, j.b, j.t);
      Pas.v = j.v;
      Pas.p += 24 * dt;
      Pas.ar = Math.sin(j.t * Math.PI);
      Pas.uy = null;
      return [Pas.x, mix(j.y ?? y1, y1, j.t * j.t) - Pas.ar * j.h, y1];
    }
    Pas.x = j.b;
    Pas.vx = j.v * 40;
    Pas.sq = 1; // amortece a queda
    Pas.j = null;
  }
  Pas.ar = 0;
  const c = firme(lim(Pas.x, a, b));
  // o chão mudou de lugar (uma janela fechou, um recado chegou): ele pula até o novo
  if (Math.abs(c - Pas.x) > 12 && livre) {
    salta(c, Pas.uy);
    return [Pas.x, Pas.uy ?? f(c), f(c)];
  }
  const longe = Math.abs(c - Pas.x) > 2;
  Pas.x = longe ? mix(Pas.x, c, 1 - Math.exp(-13 * dt)) : c;
  let ve = 0;
  const al0 = cel ? dedoX : ((mxs + 1) / 2) * M.W;
  if (livre) {
    if (!segue && (Pas.t -= dt) < 0) {
      Pas.t = 2.6 + Math.random() * 3.4;
      Pas.alvo = firme(mix(a, b, Math.random()));
    } else if (segue) Pas.alvo = al0;
    const d = firme(lim(Pas.alvo, a, b)) - Pas.x;
    if (Math.abs(d) > 30) Pas.anda = true;
    else if (Math.abs(d) < 5) Pas.anda = false;
    if (Pas.anda) ve = Math.sign(d) * (segue ? lim(Math.abs(d) * 2.6, 60, 430) : Math.min(cel ? 46 : 64, Math.abs(d) * 4 + 12));
    // chegou na beirada e o destino é do outro lado
    for (const [p, q] of vao) {
      const ida = d > 0 && Pas.x <= p + 1 && Pas.x + ve * dt * 2 > p - 3 && Pas.x + d >= q,
        volta = d < 0 && Pas.x >= q - 1 && Pas.x + ve * dt * 2 < q + 3 && Pas.x + d <= p;
      if (ida || volta) {
        salta(ida ? q + 6 : p - 6, null);
        break;
      }
    }
  }
  if (!Pas.j) {
    Pas.vx += (ve - Pas.vx) * (1 - Math.exp(-11 * dt));
    const n = lim(Pas.x + Pas.vx * dt, a, b),
      q = vao.find(([c, d]) => n > c && n < d);
    if (!longe) Pas.x = q ? (Pas.x <= q[0] + 1 ? q[0] : q[1]) : n;
    if (q) Pas.vx = 0;
  }
  Pas.p += Math.min(Math.abs(Pas.vx) * 0.24, 23) * dt;
  if (Math.abs(Pas.vx) > 9) Pas.v = Math.sign(Pas.vx);
  const y = f(Pas.x);
  if (Pas.uy != null && Math.abs(S - Pas.uS) < 0.0005 && Math.abs(y - Pas.uy) > 7) Pas.yo += Pas.uy - y;
  Pas.uy = y;
  Pas.uS = S;
  Pas.yo *= Math.exp(-13 * dt);
  return [Pas.x, y + Pas.yo, y];
}
const passeando = () => Math.abs(Pas.vx) > 3 || !!Pas.j || Vis.m == 'sai' || Vis.m == 'puxa' || Vis.m == 'olha' || Vis.br > 0 || Vis.tr > 0 || Math.abs(Pas.yo) > 0.5 || P.some((p) => p.mk > 0 && p.mk < 1);
function quemVisita(dt, e, xc, cy) {
  const { W, A, EW } = M,
    hT = cel ? 50 : 62; // altura dentro da barra
  const li = CALMO ? 9 : liga;
  const na = [xc + M.BW / 2, cy + M.th - 9];
  const o = { era: e, t: tempo };
  let x,
    y,
    h,
    al = 1,
    nome = 0,
    gi = 0, // giro do corpo, em volta dos pés
    es = 1; // quanto ele estica
  const hD = cel ? 74 : A * 0.17;
  Vis.tr = Math.max(0, Vis.tr - dt * 2.6);
  if (tg <= 0) {
    const an = Math.round(Alvo),
      parou = Math.abs(S - an) < 0.03 && Alvo == an && !arr && an < FIM,
      longe = Alvo != Vis.a || Math.abs(S - Vis.a) > 0.05 || arr;
    if (CALMO) {
      Vis.m = parou ? 'fora' : 'cabine';
      if (parou && Vis.a != an) {
        Vis.a = Pas.a = an;
        Pas.x = Pas.uy = null;
      }
    } else if (!V.h && S > 0.5) Vis.m = 'cabine';
    else if ((Vis.m == 'fora' || Vis.m == 'sai') && longe) Object.assign(Vis, { m: 'puxa', t: 0, x: V.x, y: V.y, h: V.h || hD, espera: 0, n: Vis.n + 1 });
    else if (Vis.m == 'olha' && longe) Object.assign(Vis, { m: 'cabine', t: 0.6, espera: 0 });
    else if (Vis.m == 'olha') {
      Vis.t += dt;
      if (Vis.t > OLHA[2]) {
        Object.assign(Vis, { m: 'sai', t: 0 });
        Object.assign(Pas, { a: Vis.a, x: null, uy: null, yo: 0, vx: 0, t: 0, alvo: 0, j: null, pausa: 0.55 });
      }
    } else if (Vis.m == 'cabine') {
      Vis.espera = parou ? Vis.espera + dt : 0;
      // o elevador para, assenta, e só então ele se mexe
      if (Vis.espera > 0.45) Object.assign(Vis, { m: 'olha', t: 0, a: an, espera: 0 });
    }
    if (Vis.m == 'puxa') {
      Vis.t += dt * (voo ? 2.4 : 1);
      const q = Vis.t,
        [a1, b1, c1, d1] = PUXA;
      o.v = -1; // olha e corre para o lado de onde veio
      if (q < a1 + 0.1) o.su = 1;
      else Vis.br = Math.min(1, Vis.br + dt * 5);
      Pas.p += 38 * dt;
      o.p = Pas.p;
      if (q < a1) {
        // susto
        const k = Math.sin((q / a1) * Math.PI);
        x = Vis.x;
        y = Vis.y - k * h2(Vis.h) * 0.3;
        h = Vis.h;
        o.ar = k;
        o.sq = -k * 0.9;
      } else if (q < b1) {
        // arrastado de costas, correndo para o outro lado; os pés vão na frente
        const k = (q - a1) / (b1 - a1),
          u = lim(io(k) + 0.075 * Math.sin(k * Math.PI * 5) * (1 - k));
        x = mix(Vis.x, na[0], u);
        y = mix(Vis.y, na[1] - hT * 0.34, u) - Math.sin(u * Math.PI) * Math.min(30, A * 0.05);
        h = mix(Vis.h, hT, u);
        gi = -1.5 * io(pa(k, 0.16, 0.8));
        es = 1 + 0.4 * pa(k, 0.3, 1);
        o.an = 1 - pa(k, 0.55, 0.8);
        o.in = -0.3 * (1 - pa(k, 0.2, 0.5));
        o.ar = pa(k, 0.3, 0.7);
      } else if (q < c1) {
        // metade dentro, metade fora: ainda se segura, tremendo
        const k = (q - b1) / (c1 - b1);
        x = na[0] + Math.sin(q * 90) * 1.8;
        y = na[1] - hT * 0.34 + Math.cos(q * 77) * 1.5;
        h = hT;
        gi = -1.5 + Math.sin(q * 60) * 0.03;
        es = 1.4 + 0.42 * Math.sin((k * Math.PI) / 2);
        o.ar = 1;
      } else if (q < d1) {
        const k = (q - c1) / (d1 - c1);
        x = na[0];
        y = mix(na[1] - hT * 0.34, na[1], sa(k));
        h = hT;
        gi = -1.5 * (1 - io(k));
        es = mix(1.82, 0.72, sa(k));
        o.ar = 1 - k;
      } else {
        Object.assign(Vis, { m: 'cabine', t: 0, tr: 1 });
      }
    }
    if (Vis.m == 'cabine') {
      const v = lim(Vel * 0.5, -1, 1);
      Vis.t += dt;
      [x, y] = na;
      h = hT;
      o.sq = v * 0.7 + Math.sin(Vis.t * 21) * Math.exp(-Vis.t * 7) * 1.7;
      o.ar = lim(v * 0.8, 0, 0.8);
      o.in = 0.06 * Math.sin(tempo * 1.6);
      if (Math.abs(Vel) < 0.05 && Vis.t > 0.5) o.sq = Math.sin(tempo * 2.4) * 0.08;
    }
    if (Vis.m == 'cabine') {
      // bate o pé até passar a raiva
      Vis.br = lim(Vis.br - (Alvo == FIM ? dt / 0.4 : Vis.t > 1.1 ? dt / 0.7 : 0));
      if (Alvo == FIM) o.al = 1 - Vis.br;
      if (Vis.br > 0.05) {
        Pas.p += 26 * Vis.br * dt;
        o.p = Pas.p;
        o.an = 0.75 * Vis.br;
        o.v = -1;
        x += Math.sin(tempo * 55) * 1.1 * Vis.br;
      }
    }
    if (Vis.m == 'olha') {
      const q = Vis.t,
        [a1, b1, c1] = OLHA,
        fora = io(pa(q, 0, a1)),
        ag = Math.sin(pa(q, b1, c1) * Math.PI * 0.62);
      Vis.br = lim(Vis.br - dt * 2);
      x = na[0] - fora * M.BW * (cel ? 0.5 : 0.34);
      y = na[1];
      h = hT;
      o.v = q > a1 + 0.02 && q < (a1 + b1) / 2 + 0.06 ? 1 : -1; // confere os dois lados
      o.in = -0.2 * fora * (1 - ag);
      o.sq = ag * 1.5;
      o.an = 0;
    }
    if (Vis.m == 'sai' || Vis.m == 'fora') {
      if (Vis.m == 'sai') {
        Vis.t += dt / (Vis.a ? 0.68 : 0.8);
        Vis.br = 0;
        if (Vis.t >= 1) {
          Vis.m = 'fora';
          Pas.sq = 1;
        }
      }
      Pas.sq = Math.max(0, Pas.sq - dt * 4.5);
      Pas.pausa = Math.max(0, (Pas.pausa || 0) - (Vis.m == 'fora' ? dt : 0));
      const u = Vis.m == 'sai' ? Vis.t : 1,
        c = io(u),
        [qx, qy, qc] = passeio(dt, u == 1 && !CALMO && !Pas.pausa && (Vis.a || (li > 5.2 && hov != 'vis'))),
        hF = Vis.a ? Math.min(hT, Math.max(34, (qc ?? qy) - 6)) : hD;
      x = mix(na[0] - (Vis.m == 'sai' ? M.BW * (cel ? 0.5 : 0.34) : 0), qx, c);
      y = mix(na[1], qy, u * u * 0.6 + c * 0.4) - Math.sin(u * Math.PI) * (Vis.a ? 26 : A * 0.2);
      h = mix(hT, hF, c);
      o.ar = Math.sin(u * Math.PI);
      o.in = -o.ar * 0.3;
      o.an = lim(Math.abs(Pas.vx) / 50) * u;
      o.p = Pas.p;
      o.v = u == 1 ? Pas.v : -1;
      o.sq = Math.sin(Pas.sq * Math.PI) * 0.8 + (o.an < 0.1 ? Math.sin(tempo * 2.4) * 0.09 : 0);
      if (Pas.j && u == 1) {
        // no ar, entre uma janela e outra
        o.ar = Pas.ar;
        o.in = -0.24 * Pas.ar;
        o.an = 0.5;
        o.sq = -0.5 * Pas.ar;
      }
      nome = pa(u, 0.6, 1);
      if (!Vis.a && u == 1) {
        // na primeira tela ele cai no gramado, respira e acena
        const k = pa(li, 1.3, 1.75);
        if (k < 1) {
          y -= (1 - sa(k)) * A * 0.5;
          al = lim(k * 4);
          o.ar = 1 - k;
        }
        if (li > 1.75 && li < 2.1) o.sq += Math.sin(((li - 1.75) / 0.35) * Math.PI) * 0.9;
        o.ac = pa(li, 2.3, 2.6) * (1 - pa(li, 4.4, 4.7)) || suave('oi', hov == 'vis' ? 1 : 0, dt, 12);
        o.al = hov == 'vis' ? 1 : 0;
        nome = pa(li, 1.9, 2.2);
        // no celular não cabem as duas etiquetas: a dele espera o Wyll descer
        if (cel) nome = suave('nv', Gente.mesa.on ? 0 : 1, dt, 9);
      }
    }
  } else {
    // térreo: pula da barra e vira o cursor de quem visita (gente.js)
    // chegou onde queria: a raiva passa e ele desce sorrindo
    Object.assign(Vis, { m: 'cabine', t: 9, espera: 0, br: 0, n: 0 });
    o.al = 1;
    const u = pa(tg, 0, 0.5),
      a = Gente.alvo(),
      hG = cel ? 76 : 92, // no gramado ele fica grande, para o sorriso aparecer
      f = pa(fz, 0, FZ), // três pulos de braços abertos
      vira = pa(tg, 0.5, 0.62), // e encolhe até virar a seta comum
      pl = Math.abs(Math.sin(f * Math.PI * 3)) * (1 - f * 0.3) * (f < 1 ? 1 : 0);
    if (tg > 0.62) return void (V.h = 0.01);
    h = mix(mix(hT, hG, u), 40, vira);
    const px = (a[0] / M.Wr) * W + 12 * (h / 40),
      py = (a[1] / M.Hr) * M.H + 34 * (h / 40);
    x = mix(na[0], px, u);
    y = mix(na[1], py, io(u) * 0.5 + u * 0.5) - Math.sin(u * Math.PI) * A * 0.16 - pl * (cel ? 30 : 38);
    o.ar = Math.max(Math.sin(u * Math.PI), pl);
    o.in = -0.45 * (f > 0 ? vira : u * (1 - u) * 2); // deita para o lado de uma seta comum
    if (f > 0 && f < 1) {
      gi = Math.sin(f * Math.PI * 3) * 0.16;
      o.sq = 0.9 * (1 - pl) - 0.35 * pl;
      o.ac = pa(f, 0.03, 0.14) * (1 - pa(f, 0.9, 1));
    }
    nome = pa(u, 0.6, 1) * (1 - pa(tg, 0.5, 0.56));
    al = 1 - pa(tg, 0.54, 0.62);
  }
  {
    const dx = ((mxs + 1) / 2) * W - x,
      dy = ((mys + 1) / 2) * M.H - (y - h * 0.4);
    o.ox = lim(dx / 260, -1, 1) * (o.v || 1);
    o.oy = lim(dy / 260, -1, 1);
  }
  o.br = Vis.br * Math.min(1, 0.45 + Vis.n * 0.2);
  piscaV = tempo % 3.7;
  o.pi = piscaV < 0.13 ? 1 : 0;
  V.x = x;
  V.y = y;
  V.h = h;
  if (h > hT + 2 && !gi) g.quad(T.x.som.t, g.ret(x - h * 0.36, y - h * 0.07, h * 0.72, h * 0.14), undefined, al * 0.55 * (1 - (o.ar || 0) * 0.8));
  const k = (h * 1.14) / Bicho.A;
  if (gi || es != 1) {
    // girado e esticado em volta dos pés
    const c = Math.cos(gi),
      s = Math.sin(gi),
      f = k / Math.sqrt(es),
      m = (a, b) => [x + a * f * c - b * k * es * s, y + a * f * s + b * k * es * c];
    g.quad(visitante(o), [m(-55, -130), m(55, -130), m(-55, 10), m(55, 10)], undefined, al);
  } else g.quad(visitante(o), g.ret(x - 55 * k, y - 130 * k, Bicho.L * k, Bicho.A * k), undefined, al);
  // a etiqueta troca de lado antes de encostar na barra
  const E1 = T.x.voce[e - 1],
    cabe = x + h * 0.36 + E1.larg + 12 < W - EW;
  Pas.lado = lim(Pas.lado + (cabe ? 1 : -1) * dt * 9, -1, 1);
  const lk = Math.abs(Pas.lado) * nome * al;
  if (lk > 0.02) {
    const nx = Pas.lado > 0 ? x + h * 0.32 : x - h * 0.32 - (E1.larg + 10) * lk;
    g.quad(E1.t, g.ret(nx, y - Math.max(h * 0.5, 36) + (1 - lk) * 14, E1.w * lk, E1.h * lk), undefined, lim(lk * 1.5));
  }
}
const h2 = (h) => Math.min(h, 70);
const TC = 3.35; // instante em que o copo muda de mão
const FZ = 1.3; // quanto dura a festa de quem chega ao térreo
let fz = 0;

/* ---------- térreo ---------- */
let toque = 0;
let REF = null;

/* ---------- relógio geral ---------- */
let quadro = 0,
  vidroN = 0,
  medeLV = false,
  lento = 0,
  medidos = 0,
  soma = 0,
  mexeu = 0,
  foto = null,
  raf = 0;
function anima(n) {
  raf = parado || document.hidden ? 0 : requestAnimationFrame(anima);
  if (!T.x) return;
  if (n - ult < 11 && ult) return; // telas de 120 Hz desenham a 60
  const cru = n - ult || 16,
    dt = Math.min(0.05, cru / 1000);
  // parada, a cena roda em meia velocidade de quadros para poupar a máquina
  const quieto = S == Alvo && !Vel && !arr && liga > 3 && performance.now() - mexeu > 900 && !(tg > 0 && tg < 12) && !passeando() && !Recado.mexendo() && (Bar == 0 || Bar == 1);
  leve(!CALMO && liga > 3 && (Math.abs(S - Alvo) > 0.012 || Math.abs(Vel) > 0.09));
  Gente.anda((n - (Gente.ult || n)) / 1000);
  Gente.ult = n;
  if (quieto && cru < 26) return;
  ult = n;
  passo1(dt);
  pinta(dt);
  poe();
  if (quieto && !(quadro++ % 40)) perto();
  if (foto) {
    const f = foto;
    foto = null;
    f();
  }
  // se a máquina não acompanhar, desenha com menos pontos
  if (LV != medeLV) {
    medeLV = LV;
    soma = 0;
    medidos = -2; // os dois primeiros quadros depois da troca não contam
  } else if (!quieto && liga > 3 && cru < 400) {
    if (++medidos > 0) soma += cru;
    if (medidos == (LV ? 14 : 40)) {
      const m = soma / medidos;
      if (LV && m > 20.5 && NV < NIVEL.length - 1) {
        // quanto mais longe dos 60, maior o passo
        NV = Math.min(NIVEL.length - 1, NV + (m > 34 ? 2 : 1));
        guarda('casa-nv', NV);
        qualidade();
      } else if (!LV && m > 34 && QL > 0.7) {
        // parada, ela quase não perde nitidez: primeiro cai o ritmo
        QL = Math.max(cel ? 0.8 : 0.66, QL - 0.17);
        qualidade();
      }
      soma = medidos = 0;
    }
  }
}
// no celular, a tira de telas chega quando o andar está perto
function perto() {
  const a = Math.round(S);
  if (cel) for (const p of P) if (!p.ex && Math.abs(p.a - a) <= 1) K.tira(p);
}
function passo1(dt) {
  tempo += dt;
  liga += CALMO ? 9 : dt;
  glitch = Math.max(0, glitch - dt * 4);
  mxs += (mx - mxs) * (1 - Math.exp(-9 * dt));
  mys += (my - mys) * (1 - Math.exp(-9 * dt));
  const e0 = era(S);
  if (CALMO) {
    S = Alvo;
    Vel = 0;
  } else {
    const d = Math.abs(Alvo - S),
      w = arr ? 17 : voo ? 11 : lim(6.9 - d * 0.42, 5, 6.9);
    for (let i = 0; i < 3; i++) {
      const h = dt / 3,
        a = w * w * (Alvo - S) - 2 * w * Vel;
      Vel += a * h;
      S += Vel * h;
    }
    if (Math.abs(Alvo - S) < 0.002 && Math.abs(Vel) < 0.02) {
      voo = false;
      S = Alvo;
      Vel = 0;
    }
  }
  if (era(S) != e0) {
    glitch = CALMO ? 0 : voo ? 0.3 : 0.7;
    document.body.dataset.e = era(S);
  }
  // relógio do térreo: anda para a frente lá, volta rápido quando sai
  if (S > FIM - 0.12 && Alvo == FIM && Vis.m != 'puxa') {
    const q = (CALMO ? 99 : dt) * (tg < 5.6 ? pressa : 1);
    // no meio do gramado o relógio espera: ele comemora a chegada antes de virar cursor
    if (!CALMO && tg + q > 0.5 && fz < FZ) {
      tg = 0.5;
      fz += q;
    } else tg += q;
  }
  else if (tg > 0 && (Alvo != FIM || S < FIM - 0.14)) tg = Math.min(tg, 0.62) - dt * 2.4;
  if (tg <= 0) tg = fz = 0;
  // o contato já está lá quando a pessoa chega; a carta cai depois do brinde
  const c = (tg > 0.2 || S > FIM - (voo ? 0.9 : 0.06)) && Alvo == FIM,
    d = tg > 5.4 && Alvo == FIM;
  if (c != contatoA) {
    contatoA = c;
    contato.classList.toggle('on', c);
    contato.inert = !c;
    if (!c) toque = 0;
  }
  if (d != cartaA) {
    cartaA = d;
    cartaB.classList.toggle('on', d);
    cartaB.inert = !d;
  }
  if (quando && Math.abs(S - Alvo) < 0.03) {
    const f = quando;
    quando = null;
    f();
  }
}
let contatoA = false,
  cartaA = false;
const contato = $('#contato'),
  cartaB = $('#cartaB');
function gira() {
  if (!raf && !parado) {
    ult = performance.now();
    raf = requestAnimationFrame(anima);
  }
}
document.addEventListener('visibilitychange', () => document.hidden || gira());
function alvo(v) {
  v = lim(v, 0, FIM);
  if (v != Alvo) mexeu = performance.now();
  if (v != FIM) voo = false;
  Alvo = v;
  if (v < FIM) pressa = 1;
  gira();
  anuncia();
}
const passo = (d) => alvo(Math.round(Alvo) + d);
function vai(n, f, rapido) {
  const ir = () => {
    if (n == FIM) pressa = rapido ? 1.8 : 1;
    voo = !!rapido && !CALMO;
    quando = f || null;
    if (S == n && Alvo == n && f) {
      quando = null;
      f();
    } else alvo(n);
  };
  if (window.Carta?.aberta) Carta.fecha();
  aberto >= 0 ? fecha(ir) : ir();
}
let dito = '';
function anuncia() {
  const n = Math.round(Alvo),
    s = n == 0 ? t(E.mesa) : n == FIM ? t(E.terreo) : n == NA ? t(E.expl) : t(P[n - 1].r);
  if (s != dito) $('#diz').textContent = dito = s;
}
