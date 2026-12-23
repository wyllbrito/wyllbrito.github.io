// O móvel em 3D, montado com as medidas do croqui (em centímetros) e as texturas das fotos.
// A rolagem leva pelas sete etapas de uso: ele dobra, abre, recebe a pessoa e regula o encosto. Sem isto, a página mostra a lista.
(() => {
  'use strict';
  const uso = document.querySelector('#uso'), palco = uso.querySelector('.palco'), cena = uso.querySelector('.cena');
  const passos = [...uso.querySelectorAll('.passos>li')], pilulas = [...uso.querySelectorAll('[data-passo]')], angulos = [...uso.querySelectorAll('[data-ang]')];
  if (!CSS.supports('transform-style', 'preserve-3d')) return;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (pai, c) => { const e = document.createElement('div'); e.className = c || ''; pai.append(e); return e; };
  const u = n => `calc(var(--u)*${+n.toFixed(2)})`, rad = Math.PI / 180;

  /* ---------- as peças ---------- */
  // uma caixa com seis faces; x para a direita, y para baixo, z para perto. "pano" troca a face de cima pelo tecido.
  function caixa(pai, x, y, z, c, a, l, pano) {
    const face = (w, h, t, k) => { const f = el(pai, 'f ' + k); f.style.cssText = `width:${u(w)};height:${u(h)};transform:${t}`; return f; };
    const p = (X, Y, Z) => `translate3d(${u(X)},${u(Y)},${u(Z)})`;
    face(c, a, p(x, y, z + l), 'md frente'); face(c, a, p(x + c, y, z) + ' rotateY(180deg)', 'md lado');
    face(c, l, p(x, y, z) + ' rotateX(90deg)', pano ? 'pt topo' : 'md topo'); face(c, l, p(x, y + a, z + l) + ' rotateX(-90deg)', 'md fundo');
    face(l, a, p(x + c, y, z + l) + ' rotateY(90deg)', 'md lado'); face(l, a, p(x, y, z) + ' rotateY(-90deg)', 'md lado');
  }
  // O chão é uma camada própria, atrás: no mesmo 3D, a sombra cortava o móvel no meio do movimento.
  const chao = el(cena, 'mundo'), mundo = el(cena, 'mundo');
  const gramado = el(chao, 'gramado'); gramado.style.cssText = `width:${u(270)};height:${u(210)};transform:translate3d(${u(-157)},0,${u(-105)}) rotateX(90deg);transform-origin:0 0`;
  const sombras = [0, 1].map(() => el(chao, 'sombra'));
  const movel = el(mundo);
  const base = el(movel), encosto = el(movel), apoio = el(encosto), meio = el(movel), pes = el(meio);
  // base com as três ranhuras que seguram o apoio
  caixa(base, 0, -3, -27.5, 6, 3, 55); caixa(base, 6, -3, 23.5, 39, 3, 4); caixa(base, 6, -3, -27.5, 39, 3, 4);
  [26.5, 33.5, 40.5].forEach(x => { const r = el(base, 'f'); r.style.cssText = `width:${u(2)};height:${u(1.3)};transform:translate3d(${u(x)},${u(-3)},${u(27.6)});background:#4a2a00;border-radius:0 0 9px 9px`; });
  // encosto: tecido e a barra que faz a alça da cabeça
  caixa(encosto, 0, -3, -23.5, 38, 3, 47, true); caixa(encosto, 38, -3, 19.5, 5, 3, 4); caixa(encosto, 38, -3, -23.5, 5, 3, 4); caixa(encosto, 42, -3.2, -21, 3.4, 3.4, 42);
  // apoio: a moldura que abre atrás
  caixa(apoio, 0, -1, 15.5, 40, 2, 3); caixa(apoio, 0, -1, -18.5, 40, 2, 3); caixa(apoio, 37.5, -1, -15.5, 2.5, 2, 31);
  // assento e pés
  caixa(meio, -45, -3, -27.5, 4, 3, 55); caixa(meio, -41, -3, -27.5, 37, 3, 55, true); caixa(meio, -4, -3, -27.5, 4, 3, 55);
  caixa(pes, -45, 0, -27.5, 45, 3, 55, true);
  const alca = el(movel, 'alca'); alca.style.cssText = `width:${u(18)};height:${u(9)};transform:translate3d(${u(54)},${u(-9)},0) rotateZ(90deg);transform-origin:0 0`;
  // (camada à frente do móvel: um desenho plano dentro do 3D some em alguns navegadores)
  const frente = el(cena, 'mundo frente');
  const svg = (cl, dentro) => { frente.insertAdjacentHTML('beforeend', `<svg class="plano ${cl}" viewBox="-95 -76 190 80" style="width:${u(190)};height:${u(80)};left:${u(-95)};top:${u(-76)}">${dentro}</svg>`); return frente.lastElementChild; };
  // o referencial humano do memorial, redesenhado em curvas; o tronco acompanha o encosto
  const pessoa = svg('corpo-de-prova', '<path d="M-13 -14.6L-20 -14.200L-45.3 -14.600C-53 -13.7 -61 -10.3 -72.5 -8.400C-76 -9 -78.5 -11.5 -80.8 -13.100C-81.5 -13.5 -82.2 -13.7 -82.4 -13.200C-82.8 -11.5 -80.5 -7.7 -77.3 -3.200L-72.8 -3.200C-70.3 -4.2 -68.5 -4.3 -64 -4.500C-55 -4.7 -50 -6.4 -45.5 -6.300C-38 -6 -34 -3.7 -27 -3.600L-9 -3.500C-3 -3.5 1.2 -6.5 2.2 -12"/><g class="tronco"><path d="M-20 -14.200C-16.5 -18 -13.8 -23.5 -10.8 -26.800C-7.5 -30.5 -4 -32.7 2.3 -35.200C3.4 -35.7 3.7 -36.7 2.9 -37.300C1.6 -38.1 .3 -38.3 .4 -39.800C.6 -41.8 1.4 -42.6 1.3 -43.600C1.2 -44.3 -.2 -44 0 -44.900C.3 -45.9 2.3 -46.4 3.2 -48.600C4 -50.7 5 -51.7 8 -51.600C13.5 -51.5 17.4 -48 17.5 -43.300C17.5 -39.3 14.8 -36.8 11.5 -37.100C10.4 -37.2 9.6 -38 9 -36.600C7.5 -33 11 -31.5 10.3 -28.300C9.3 -24 4.5 -17.5 1 -12.700C-.8 -10.2 -2.5 -8.2 -4 -7.400C-9 -5.7 -15 -7 -21 -7"/><path d="M2 -28C-1 -23.5 -3.3 -18 -6 -14.400C-11 -12.7 -18 -11.6 -25.5 -10.800C-30 -10.2 -32.3 -7.5 -33.7 -4.400C-31.5 -4.8 -30.5 -5.9 -28.8 -7C-29.5 -5.6 -30.8 -4.9 -31.5 -4.200C-28 -4 -26.5 -5.5 -22 -6.100L-5 -7.6"/></g>');
  const linhas = svg('angulo', [110, 115, 120].map(a => { const c = Math.cos((180 - a) * rad), s = Math.sin((180 - a) * rad), k = 60 + (a - 110) * .35; return `<path data-l="${a}" d="M${(4 + 48 * c).toFixed(1)} ${(-3 - 48 * s).toFixed(1)}L${(4 + k * c).toFixed(1)} ${(-3 - k * s).toFixed(1)}"/>`; }).join('') + '<path d="M22.8 -54.700A55 55 0 0 1 59 -3" stroke-dasharray="1.6 1.4"/>');
  const tronco = pessoa.querySelector('.tronco'), traco = [...linhas.querySelectorAll('[data-l]')];

  /* ---------- as etapas ---------- */
  // o: aberto (0 a 1), g: girado para carregar, s: suspenso do chão, x/y: centro da câmera, k: zoom, v/i: giro e inclinação da câmera
  const PC = [{ o: 0, g: 1, s: 6, x: -22, k: .92, v: 38, i: -10 }, { o: 0, g: 0, s: 0, x: -14, k: 1.1, v: 34, i: -20 }, { o: 1, g: 0, s: 0, x: -21, k: .93, v: 24, i: -15, y: 9 }, { o: 1, g: 0, s: 0, x: -21, k: 1, v: 16, i: -8, y: 5 }, { o: 1, g: 0, s: 0, x: -20, k: 1.06, v: 0, i: -2 }, { o: 0, g: 0, s: 0, x: -14, k: 1.1, v: -28, i: -20 }, { o: 0, g: 1, s: 6, x: -22, k: .92, v: -34, i: -10 }];
  PC.forEach(p => { p.y = p.y || 0; });
  const CEL = PC.map((p, n) => ({ ...p, x: [22, 22, -22, -22, 0, 22, 22][n], k: [1.4, 1.6, .98, 1, 1.3, 1.6, 1.4][n] }));
  const f01 = v => Math.max(0, Math.min(1, v)), suave = v => { v = f01(v); return v * v * (3 - 2 * v); }, entre = (a, b, t) => a + (b - a) * t;
  let etapa = 0, alvo = { ...PC[0], a: 110 }, atual = null, escolhido = 0, quadro = 0, antes = 0, visivel = false, largo = true;

  function mede() {
    const w = cena.clientWidth, h = cena.clientHeight; largo = w >= 900;
    const un = largo ? Math.min(w / 182, h / 112) : Math.min(w / 146, h / 150);
    cena.style.setProperty('--u', un.toFixed(3) + 'px'); cena.style.setProperty('--chao', (largo ? h * .25 : h * .24) + 'px');
  }
  function mira() {
    const r = uso.getBoundingClientRect(), s = f01(-r.top / (r.height - innerHeight)) * 6, i = Math.min(5, Math.floor(s)), P = largo ? PC : CEL;
    const g = calmo.matches ? +(s - i > .5) : f01((s - i - .24) / .52), A = P[i], B = P[i + 1], e = suave(g);
    alvo = { o: entre(A.o, B.o, g), g: entre(A.g, B.g, e), s: entre(A.s, B.s, e), x: entre(A.x, B.x, e), k: entre(A.k, B.k, e), y: entre(A.y, B.y, e), v: entre(A.v, B.v, e), i: entre(A.i, B.i, e) };
    const n = i + (s - i > .24); if (n !== 4) escolhido = 0;
    alvo.a = escolhido || (s < 3.8 ? 110 : s < 4.1 ? 115 : 120);
    if (n !== etapa) {
      etapa = n; passos.forEach((p, k) => p.classList.toggle('on', k === n));
      pilulas.forEach((p, k) => (k === n ? p.setAttribute('aria-current', 'step') : p.removeAttribute('aria-current')));
      palco.classList.toggle('quente', n === 3 || n === 4);
    }
    angulos.forEach(b => b.setAttribute('aria-pressed', +b.dataset.ang === alvo.a));
    pede();
  }
  function pinta(p) {
    const o = p.o, fb = 1 - suave(o / .45), fa = 1 - suave((o - .34) / .34), r = suave((o - .6) / .4), t = (180 - p.a) * r;
    const sobe = Math.sin(Math.PI * (1 - fb)) * 40 + fb * 6;                       // dobrado, os módulos ficam embaixo da base
    const H = 40 * Math.sin(t * rad), fim = 180 - Math.asin(Math.min(1, (H + 1) / 40)) / rad, a = entre(t, fim, suave((r - .5) / .5)); // do dobrado até a ranhura
    const giro = -90 * p.g;
    chao.style.transform = frente.style.transform = mundo.style.transform = `scale(${p.k}) rotateX(${p.i}deg) rotateY(${p.v}deg) translate(${u(-p.x)},${u(-p.y)})`;
    movel.style.transform = `translate3d(${u(p.g * 22)},${u(-sobe - p.s - p.g * 8)},0) rotateZ(${giro}deg)`;
    encosto.style.transform = `translate3d(${u(4 * r)},${u(-3)},0) rotateZ(${-t}deg)`;
    apoio.style.transform = `translate3d(${u(40)},${u(entre(1.6, 0, r))},0) rotateZ(${t - 180 - a}deg)`;
    meio.style.transform = `rotateZ(${-180 * fb}deg)`;
    pes.style.transform = `translate3d(${u(-45)},${u(-3)},0) rotateZ(${180 * fa}deg)`;
    const alto = Math.min(1, (sobe - fb * 6 + p.s) / 45), esq = entre(-90, 0, fa * .5 + fb * .5), dir = entre(46, 34, p.g);
    sombras[0].style.cssText = `width:${u((dir - esq) * 1.16 + 8)};height:${u(72)};opacity:${1 - alto * .75};transform:translate3d(${u(esq - (dir - esq) * .08)},0,${u(-36)}) rotateX(90deg)`;
    sombras[1].style.cssText = `width:${u(44)};height:${u(56)};opacity:${r * .5};transform:translate3d(${u(2)},0,${u(-28)}) rotateX(90deg)`;
    alca.style.opacity = o < .06 ? 1 : 0; gramado.style.opacity = 1 - p.g * .85;
    const gente = f01((o - .985) / .015) * (etapa === 3 || etapa === 4);
    pessoa.style.opacity = gente; tronco.setAttribute('transform', `rotate(${70 - t} 4 -3) `); linhas.style.opacity = etapa === 4 ? 1 : 0;
    traco.forEach(l => l.classList.toggle('agora', +l.dataset.l === alvo.a));
  }
  const pede = () => { if (!quadro && visivel) { antes = performance.now(); quadro = requestAnimationFrame(anda); } };
  function anda(agora) {
    const passo = 1 - Math.exp(-Math.max(8, Math.min(120, agora - antes)) / 95); // pelo tempo, e não por quadro: o ritmo é o mesmo em qualquer aparelho
    antes = agora; quadro = 0;
    if (!atual || calmo.matches) atual = { ...alvo };
    else { let d = 0; for (const c in alvo) { const f = alvo[c] - atual[c]; atual[c] += f * passo; d += Math.abs(f); } if (d > .01) quadro = requestAnimationFrame(anda); else atual = { ...alvo }; }
    pinta(atual);
  }
  uso.classList.add('vivo');
  mede(); mira();
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) { mira(); pede(); } }, { rootMargin: '30% 0px' }).observe(uso);
  addEventListener('scroll', () => visivel && mira(), { passive: true });
  addEventListener('resize', () => { mede(); mira(); });
  pilulas.forEach((b, n) => { b.onclick = () => { const r = uso.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * n / 6, behavior: calmo.matches ? 'auto' : 'smooth' }); }; });
  angulos.forEach(b => { b.onclick = () => { escolhido = +b.dataset.ang; mira(); }; });
})();
