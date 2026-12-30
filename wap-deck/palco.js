// WAP Deck: a apresentação como um jogo. Um gesto passa uma cena; o produto aparece nos vídeos e no 3D,
// e tudo se mexe sozinho. Tocar no produto (anel, tecla, luz, microfone e base) é opcional, e a escolha fica até recarregar.
// Sem script ou com menos movimento, cada cena vira uma seção parada da página, com os renders originais.
(() => {
  'use strict';
  const deck = document.getElementById('deck'),
    $ = (s) => deck.querySelector(s),
    $$ = (s) => [...deck.querySelectorAll(s)];
  const raiz = document.documentElement,
    corpo = document.body,
    palco = $('.palco'),
    cenas = $$('.cena'),
    marcos = $$('.marco'),
    base = document.currentScript.src;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)'),
    deitado = matchMedia('(min-aspect-ratio:1/1)');
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
    agora = () => performance.now();
  deck.classList.add('js');

  /* ---------- números que contam ---------- */
  const escreve = (e, v) => {
    const [, d = ''] = e.dataset.conta.split('.');
    e.textContent =
      v.toLocaleString(raiz.lang === 'en' ? 'en-US' : 'pt-BR', { minimumFractionDigits: d.length, maximumFractionDigits: d.length }) +
      (e.dataset.fim || '');
  };
  const contas = $$('[data-conta]');
  contas.forEach((e) => escreve(e, +e.dataset.conta));
  document.addEventListener('idioma', () => contas.forEach((e) => escreve(e, +e.dataset.conta)));
  let conta = [];
  const contagem = (c) => {
    conta = [...c.querySelectorAll('[data-conta]')].map((e) => {
      escreve(e, 0);
      return { e, i: agora() + 350 + 1000 * (parseFloat(getComputedStyle(e.closest('[data-e]') || e).getPropertyValue('--d')) || 0) };
    });
  };

  /* ---------- os passos ---------- */
  let largo = deitado.matches,
    passos = [],
    etapa = -1,
    W = 1,
    H = 1,
    vivo = false,
    relogio = [],
    naTela = null;
  const daqui = (ms, f) => relogio.push(setTimeout(f, ms));
  // em pé, na tela estreita, uma cena pode se dividir em mais passos (data-passos-pe)
  const monta = () => {
    passos = cenas.flatMap((c, k) =>
      Array.from({ length: +((!largo && c.dataset.passosPe) || c.dataset.passos || 1) }, (_, p) => ({ c, k, p })),
    );
    deck.style.height = `calc(100svh + ${N() * 55}svh)`;
  };
  const N = () => passos.length - 1;
  const rola = () => -deck.getBoundingClientRect().top,
    fimY = () => deck.offsetHeight - palco.offsetHeight,
    pouso = (n) => (fimY() * n) / N(),
    topo = () => scrollY + deck.getBoundingClientRect().top;
  const vaiPara = (n) => {
    fixo = null;
    scrollTo({ top: Math.round(topo() + pouso(n)), behavior: 'instant' });
    mira();
  };

  /* ---------- a moldura e a assinatura ---------- */
  const moldura = $('.moldura'),
    assina = $('.assina'),
    PROP = 440 / 1034,
    fundos = $('.fundos'),
    sala = $('.sala');
  const caixa = (e) => {
    let x = 0,
      y = 0,
      n = e;
    while (n && n !== palco) {
      x += n.offsetLeft;
      y += n.offsetTop;
      n = n.offsetParent;
    }
    return [x, y, e.offsetWidth, e.offsetHeight];
  };
  const quadros = {
    capa: () => (largo ? [W * 0.16, H * 0.15, W * 0.68, H * 0.72] : [W * 0.07, H * 0.15, W * 0.86, H * 0.7]),
    caio: () => caixa($('.ficha')),
    final: () => (largo ? [W * 0.05, H * 0.14, W * 0.9, H * 0.77] : [W * 0.05, H * 0.115, W * 0.9, H * 0.805]),
    fora: () => [-W * 0.12, -H * 0.12, W * 1.24, H * 1.24],
  };
  function emoldura(nome, ja) {
    moldura.classList.toggle('some', !nome || nome === 'fora');
    if (nome) moldura.dataset.m = nome;
    else return;
    const [x, y, w, h] = quadros[nome]();
    moldura.style.transitionDuration = ja ? '0s' : '';
    moldura.style.cssText += `;left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  }
  const U = () => Math.min(W / 160, H / 78);
  const lugares = {
    // centro x, centro y, largura
    capa: () => (largo ? [W * 0.492, H * 0.42, Math.min(W * 0.42, H * 0.84)] : [W * 0.49, H * 0.39, W * 0.7]),
    canto: () => (largo ? [W * 0.925, H * 0.175, H * 0.17] : null),
    final: () => (largo ? [W * 0.305 + 14 * U(), H * 0.285, 28 * U()] : [W * 0.49, H * 0.185, W * 0.5]),
  };
  let largura0 = 1;
  function assinala(nome, ja) {
    const l = nome && lugares[nome]();
    assina.classList.toggle('some', !l);
    assina.dataset.l = nome || '';
    if (!l) return;
    const [x, y, w] = l;
    assina.style.transitionDuration = ja ? '0s' : '';
    assina.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - (w * PROP) / 2).toFixed(1)}px) scale(${(w / largura0).toFixed(4)})`;
  }

  /* ---------- o speaker e a caixa em 3D ---------- */
  const objeto = $('.objeto'),
    mexeBotao = $('.mexe-botao');
  let tres = null,
    pedida = false,
    precisa = null;
  function chama3d() {
    if (pedida) return;
    pedida = true;
    import(new URL('estudio.js?v=9', base))
      .then((m) => m.monta(objeto, document.getElementById('wap-d').getAttribute('d'), avisa))
      .then((a) => {
        tres = a;
        deck.classList.add('tem3d');
        tres.tamanho(W, H, largo);
        if (precisa) tres.vai(precisa, agora(), false);
        pede();
      })
      .catch(() => deck.classList.add('sem3d')); // sem WebGL, ficam os renders do projeto
  }
  // o que a peça faz sozinha aparece também nos controles da página
  const volume = mexeBotao.querySelector('input'),
    liga5 = mexeBotao.querySelector('button'),
    matiz = $('.cor input'),
    mudo = $('[data-mudo]'),
    encaixe = $('[data-encaixe]'),
    itens = $$('.duas li'),
    cinco = $('.cinco');
  let dito = '';
  const marca = (b, v) => {
    const s = String(!!v);
    if (b.getAttribute('aria-pressed') !== s) b.setAttribute('aria-pressed', s);
  };
  function avisa(o) {
    if (o.fase === 'luz') {
      const h = Math.round(o.matiz * 360);
      if (+matiz.value !== h) matiz.value = h;
    } else if (o.fase === 'mic') marca(mudo, o.mudo);
    else if (o.fase === 'base') marca(encaixe, o.encaixe);
    else {
      marca(liga5, o.on);
      cinco.style.setProperty('--q', (Math.floor((o.q || 0) * 5 + 0.02) / 5).toFixed(1));
      if (o.fase !== dito) {
        dito = o.fase;
        itens[0].classList.toggle('vez', dito === 'gira' || dito === 'mao');
        itens[1].classList.toggle('vez', dito === 'aperta' || dito === 'mao');
      }
    }
  }
  const usou = () => {
    usadas.add(precisa);
    const c = palco.querySelector('.cena.on');
    c?.querySelector('.alvo')?.classList.remove('chama');
  };
  volume.addEventListener('input', () => {
    tres?.poe({ vol: volume.value / 100 });
    usou();
  });
  liga5.addEventListener('click', (e) => {
    if (!e.detail) {
      tres?.segura(true);
      usou();
    }
  }); // pelo teclado, a tecla fica presa os 5 segundos
  matiz.addEventListener('input', () => tres?.poe({ matiz: matiz.value / 360 }));
  const alterna = (b, k) =>
    b.addEventListener('click', () => {
      const v = b.getAttribute('aria-pressed') !== 'true';
      marca(b, v);
      tres?.poe({ [k]: +v });
      usou();
    });
  alterna(mudo, 'mudo');
  alterna(encaixe, 'encaixe');
  let roda = null;
  const SEN = Math.sin(0.72); // a câmera olha de cima, então o círculo aparece achatado
  const angulo = (e) => {
    const b = mexeBotao.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = (e.clientY - b.top - b.height / 2) / SEN;
    return [Math.atan2(y, x), Math.hypot(x, y) / (b.width / 2)];
  };
  mexeBotao.addEventListener('pointerdown', (e) => {
    if (!tres || e.button) return;
    const [a, r] = angulo(e);
    roda = { a, r, soma: 0, vol: tres.ctrl.vol, seg: r < 0.42 };
    mexeBotao.setPointerCapture(e.pointerId);
    if (roda.seg) {
      tres.segura();
      usou();
    }
  });
  mexeBotao.addEventListener('pointermove', (e) => {
    if (!roda) return;
    const [a, r] = angulo(e);
    let d = a - roda.a;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    if (r < 0.12) return;
    roda.a = a;
    roda.soma += Math.abs(d);
    if (roda.seg && (r < 0.5 || roda.soma < 0.35)) return;
    if (roda.seg) {
      roda.seg = false;
      tres.solta();
    }
    roda.vol = lim(roda.vol + d / (Math.PI * 1.6));
    tres.poe({ vol: roda.vol });
    volume.value = roda.vol * 100;
    usou();
  });
  for (const n of ['pointerup', 'pointercancel'])
    mexeBotao.addEventListener(n, () => {
      if (roda?.seg) tres.solta();
      roda = null;
    });
  mexeBotao.addEventListener('contextmenu', (e) => e.preventDefault());
  // a caixa gira com o mouse; no toque, o dedo continua passando as cenas
  const caixaMao = $('.mexe-caixa');
  let xCaixa = null;
  const puxaCaixa = (dx, fim) => tres?.gira((dx / Math.min(W, 700)) * 3.6, fim);
  caixaMao.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && !e.button) {
      xCaixa = e.clientX;
      caixaMao.setPointerCapture(e.pointerId);
    }
  });
  caixaMao.addEventListener('pointermove', (e) => {
    if (xCaixa !== null) {
      puxaCaixa(e.clientX - xCaixa);
      xCaixa = e.clientX;
    }
  });
  for (const n of ['pointerup', 'pointercancel'])
    caixaMao.addEventListener(n, () => {
      if (xCaixa !== null) puxaCaixa(0, true);
      xCaixa = null;
    });
  // o QR da caixa é de verdade. Com mouse, o primeiro clique chega perto dele (para ler com o celular) e o segundo abre; no toque, abre direto
  const codigo = $('.codigo'),
    dedoGrosso = matchMedia('(pointer: coarse)').matches;
  let chegou = false;
  const chegaPerto = (v) => {
    if (chegou === v || (v && !tres)) return;
    chegou = v;
    palco.classList.toggle('perto-qr', v);
    tres?.perto(v);
    pede();
  };
  codigo.addEventListener('click', (e) => {
    if (!chegou && !dedoGrosso && e.detail) {
      e.preventDefault();
      chegaPerto(true);
    }
  });
  let puxou = 0;
  caixaMao.addEventListener('pointerdown', (e) => {
    puxou = e.clientX;
  });
  caixaMao.addEventListener('click', (e) => {
    if (Math.abs(e.clientX - puxou) < 6) chegaPerto(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') chegaPerto(false);
  });
  const rotulos = { mic: [null, $('.s-mic .rotulo')], base: [$('.s-base .rotulo')] };
  function encosta() {
    // as áreas de toque e os nomes das lupas acompanham a peça desenhada
    if (precisa === 'botao') {
      const [x, y] = tres.ancora('botao'),
        [x2] = tres.ancora('beira'),
        r = Math.abs(x2 - x) * 1.32;
      mexeBotao.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${(r * 2).toFixed(1)}px;height:${(r * 2 * SEN).toFixed(1)}px`;
      return;
    }
    if (precisa === 'caixa') {
      const q = tres.codigo();
      codigo.classList.toggle('ve', !!q);
      if (q)
        codigo.style.cssText = `left:${q[0].toFixed(1)}px;top:${q[1].toFixed(1)}px;width:${q[2].toFixed(1)}px;height:${q[3].toFixed(1)}px`;
      return;
    }
    const alvo = precisa === 'mic' ? mudo : precisa === 'base' ? encaixe : null;
    if (!alvo) return;
    const [x, y, l, h] = tres.contorno(),
      lentes = tres.lentes(),
      p = precisa === 'mic' ? [lentes[0].x, lentes[0].y] : tres.ancora('meio');
    if (precisa === 'mic') palco.style.setProperty('--lupa', lentes[0].r.toFixed(1) + 'px');
    alvo.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${l.toFixed(1)}px;height:${h.toFixed(1)}px;--tx:${(p[0] - x + l / 2).toFixed(1)}px;--ty:${(p[1] - y + h / 2).toFixed(1)}px`;
    rotulos[precisa]?.forEach((e, k) => {
      if (!e) return;
      const q = lentes[k],
        lado = q.so && W > H;
      e.classList.toggle('ve', q.f > 0.9);
      e.style.transform = lado
        ? `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translateY(-50%)`
        : `translate(${(W > H || q.so ? lim(q.x, e.offsetWidth / 2 + 16, W - e.offsetWidth / 2 - 16) : W - e.offsetWidth / 2 - 16).toFixed(1)}px,${(q.y + (q.so ? 0 : q.r + 10)).toFixed(1)}px) translateX(-50%)`;
    });
  }

  /* ---------- as cartas de requisitos: no celular, uma por vez vem à frente, sozinha ---------- */
  const cartas = $('.cartas'),
    carta = [...cartas.children];
  const naFrente = (k) => {
    carta.forEach((c, j) => {
      c.dataset.lugar = (j - k + 3) % 3;
    });
    daqui(k === 2 ? 5200 : 3400, () => naFrente((k + 1) % 3));
  };

  /* ---------- entrar numa cena ---------- */
  const barra = $('.hud i'),
    filmes = Object.fromEntries($$('.f video').map((v) => [v.closest('.f').className.split('f-')[1], v]));
  const toca = (v, doZero) => {
    if (doZero) v.currentTime = 0;
    v.play().catch(() => {});
  };
  filmes.atributos.defaultPlaybackRate = filmes.atributos.playbackRate = 1.25; // a volta inteira em 12 segundos
  function entra(n) {
    const antes = passos[etapa],
      P = passos[n],
      volta = n < etapa,
      primeira = etapa < 0;
    etapa = n;
    relogio.forEach(clearTimeout);
    relogio = [];
    corpo.classList.toggle('fim', P.c.dataset.parte === 'final');
    barra.style.scale = `${n / N()} 1`;
    if (P.c.dataset.obj || n >= 6) chama3d();
    for (const p of [P, passos[n + 1], passos[n + 2]]) {
      const v = p && filmes[p.c.dataset.f];
      if (v) v.preload = 'auto';
    }
    mostra(P, volta, primeira);
    guia(n);
    // o cabeçalho que voltou por causa do gesto para cima não fica cobrindo a cena
    if (volta)
      daqui(1900, () => {
        if (!document.querySelector('#site:hover,#partes:hover,#site :focus-visible,#partes :focus-visible'))
          corpo.classList.remove('mostra-topo');
      });
    pede();
  }
  function mostra(P, volta, ja) {
    const c = P.c,
      d = c.dataset,
      mesma = naTela === c,
      de = naTela;
    naTela = c;
    palco.classList.toggle('volta', volta && de && de.dataset.f !== 'sala');
    palco.dataset.f = d.f;
    palco.dataset.v = c.classList[1];
    c.dataset.p = P.p;
    if (!mesma) {
      cenas.forEach((x) => {
        x.classList.toggle('on', x === c);
        if (x !== c) x.classList.remove('viva');
      });
      void c.offsetWidth;
      c.classList.add('viva');
      contagem(c);
    }
    emoldura(d.moldura || (de?.dataset.moldura === 'capa' && c.classList.contains('s-sala') ? 'fora' : ''), ja);
    assinala(d.marca, ja);
    for (const [k, v] of Object.entries(filmes))
      if (k === 'sala') {
        v.pause();
        if (d.f === k) {
          if (d.marca === 'capa' || palco.classList.contains('volta')) toca(v);
          else {
            v.currentTime = 0;
            daqui(2400, () => toca(v, true));
          }
        }
      } else if (k === d.f) {
        if (k !== 'final' || !mesma) toca(v, k === 'final');
      } else v.pause();
    feitos[c.classList[1]]?.(c, P.p);
    chegaPerto(false);
    const q = d.obj || null,
      troca = (q === 'caixa') !== (precisa === 'caixa') && q && precisa;
    precisa = q;
    if (tres) {
      if (!q) daqui(360, () => tres.some());
      tres.vai(q, agora(), ja && !!q);
    }
    objeto.classList.toggle('some', !q);
    if (troca) objeto.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' });
    // o ponto que sugere o toque: só no microfone e na base, depois que a cena já se mostrou sozinha, e some no primeiro uso
    const alvo = c.querySelector('.alvo');
    if (alvo) {
      alvo.classList.remove('chama');
      if (!usadas.has(q)) daqui(q === 'mic' ? 4800 : 3400, () => alvo.classList.add('chama'));
    }
    pede();
  }
  // o guia: na capa, diz como passar; nas outras cenas é só a seta, e a frase volta se ninguém passar
  const seta = $('.guia');
  function guia(n) {
    seta.classList.remove('ve', 'diz');
    if (n >= N()) return;
    daqui(n ? 2600 : 1900, () => {
      seta.classList.toggle('diz', !n);
      seta.classList.add('ve');
    });
    if (n) daqui(11000, () => seta.classList.add('diz'));
  }
  seta.addEventListener('click', () => vaiPara(lim(etapa + 1, 0, N())));
  const paginas = $$('.s-hq .pagina'),
    usadas = new Set();
  const feitos = {
    's-hq'(c, p) {
      // a primeira página tem dois tempos: a conversa muda, os quadros ficam
      const n = Math.max(0, p - 1);
      paginas.forEach((x, k) => {
        const era = x.classList.contains('agora');
        x.classList.toggle('foi', k < n);
        if (k !== n) x.classList.remove('agora');
        else if (!era || p > 1) {
          x.classList.remove('agora');
          void x.offsetWidth;
          x.classList.add('agora');
        }
      });
    },
    's-requisitos'() {
      if (largo) carta.forEach((c) => delete c.dataset.lugar);
      else naFrente(0);
    },
  };

  /* ---------- da rolagem para a cena ---------- */
  let yMira = scrollY,
    desce = true,
    chega = null,
    visivel = false,
    quadro = 0;
  function mira() {
    if (!vivo) return;
    const n0 = N(),
      s = lim(rola() / fimY(), 0, 1) * n0,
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
    if (chega !== null && s > 0 && s < n0) n = chega;
    if (n !== etapa) entra(n);
    pede();
  }
  const pede = () => {
    if (!quadro && visivel && vivo) quadro = requestAnimationFrame(anda);
  };
  function anda(t) {
    quadro = 0;
    let mexe = false;
    if (tres?.quadro(t)) {
      mexe = true;
      encosta();
    }
    conta = conta.filter(({ e, i }) => {
      const k = lim((t - i) / 900);
      escreve(e, +e.dataset.conta * (1 - (1 - k) ** 3));
      return k < 1;
    });
    if (mexe || conta.length) pede();
  }
  function mede() {
    W = palco.clientWidth;
    H = palco.offsetHeight;
    const HL = fundos.offsetHeight;
    largura0 = largo ? Math.min(W * 0.42, H * 0.84) : W * 0.7;
    assina.style.width = largura0 + 'px';
    // a sala é maior que a tela: cada formato mostra o seu pedaço, com o produto no lugar
    const s = largo ? (H * 0.83) / 930 : Math.max(HL / 1640, W / 1000),
      x = largo ? Math.min(0, 0.42 * W - 1150 * s) : 0.5 * W - 1150 * s,
      y = largo ? 0.13 * H - 480 * s : lim(0.27 * H - 480 * s, HL - 1640 * s, 0);
    const c = largo ? Math.max(W / 2000, H / 960) : s; // na capa o vulto fica no meio, atrás do nome
    for (const [k, v] of [
      ['--ss', s.toFixed(4)],
      ['--sx', x.toFixed(1) + 'px'],
      ['--sy', y.toFixed(1) + 'px'],
      ['--cs', c.toFixed(4)],
      ['--cx', (0.5 * W - 1150 * c).toFixed(1) + 'px'],
      ['--cy', (largo ? lim(0.1 * H - 480 * c, H - 1640 * c, 0) : y).toFixed(1) + 'px'],
    ])
      sala.style.setProperty(k, v);
    marcos.forEach((m) => {
      const k = passos.findIndex((p) => p.c === m.dono);
      m.style.top = pouso(k) + 'px';
    });
    tres?.tamanho(W, H, largo);
    if (naTela) {
      emoldura(naTela.dataset.moldura, true);
      assinala(naTela.dataset.marca, true);
    }
    pede();
  }

  /* ---------- ligar e desligar ---------- */
  marcos.forEach((m) => {
    m.dono = m.closest('.cena');
    m.casa = m.parentNode;
  });
  function liga() {
    const quer = !calmo.matches && innerHeight >= 460 && innerWidth >= 300,
      era = passos[etapa],
      mudou = largo !== deitado.matches;
    largo = deitado.matches;
    if (!quer) {
      if (!vivo) return;
      vivo = false;
      etapa = -1;
      naTela = null;
      deck.classList.remove('vivo');
      deck.style.height = '';
      marcos.forEach((m) => m.casa.prepend(m));
      contas.forEach((e) => escreve(e, +e.dataset.conta));
      tres?.some();
      Object.values(filmes).forEach((v) => v.pause());
      raiz.style.scrollSnapType = '';
      return;
    }
    if (!vivo) {
      monta();
      deck.classList.add('vivo');
      deck.append(...marcos);
      vivo = true;
    } else if (mudou) monta();
    mede();
    if (era && mudou) vaiPara(passos.findLastIndex((p) => p.c === era.c && p.p <= era.p));
    mira();
  }
  liga();
  new IntersectionObserver(
    ([e]) => {
      visivel = e.isIntersecting;
      deck.classList.toggle('longe', !visivel);
      if (!vivo) return;
      if (visivel) {
        mira();
        pede();
        const v = filmes[palco.dataset.f];
        if (v && !v.ended) toca(v);
      } else Object.values(filmes).forEach((v) => v.pause());
    },
    { rootMargin: '5% 0px' },
  ).observe(deck);
  let rolou = 0;
  addEventListener(
    'scroll',
    () => {
      rolou = agora();
      if (visivel) mira();
    },
    { passive: true },
  );
  let espera = 0;
  const reve = () => {
    clearTimeout(espera);
    espera = setTimeout(liga, 120);
  };
  addEventListener('resize', () => {
    if (vivo && Math.abs(palco.offsetHeight - H) < 1 && palco.clientWidth === W) return;
    reve();
  });
  calmo.addEventListener('change', liga);
  document.fonts?.ready.then(() => vivo && mede());
  document.addEventListener('idioma', () => {
    if (vivo) requestAnimationFrame(mede);
  });
  document.addEventListener('visibilitychange', pede);
  addEventListener('load', () => {
    if (vivo && marcos.some((m) => '#' + m.id === location.hash))
      vaiPara(passos.findIndex((p) => p.c === marcos.find((m) => '#' + m.id === location.hash).dono));
    // a peça em 3D é montada quando a pessoa para um instante, nunca no meio da rolagem
    const quieto = () => {
      if (!vivo || !visivel) return;
      if (agora() - rolou < 350) setTimeout(quieto, 200);
      else chama3d();
    };
    setTimeout(quieto, 1800);
  });
  // o menu das partes leva direto à cena, sem passar por todas as outras
  document.getElementById('partes').addEventListener(
    'click',
    (e) => {
      const a = e.target.closest('a[href^="#"]'),
        m = a && marcos.find((m) => '#' + m.id === a.hash);
      if (!vivo || !m) return;
      e.preventDefault();
      e.stopPropagation();
      vaiPara(passos.findIndex((p) => p.c === m.dono));
      history.replaceState(null, '', a.hash);
    },
    true,
  );
  deck.addEventListener('focusin', (e) => {
    const c = e.target.closest('.cena');
    if (vivo && c && passos[etapa]?.c !== c && e.target.matches(':focus-visible')) vaiPara(passos.findIndex((p) => p.c === c));
  });

  /* ---------- um gesto, uma cena ---------- */
  // No toque, o dedo só diz o sentido: basta um movimento curto. Para o lado também vale, como em qualquer apresentação.
  // Antes do primeiro e depois do último, a rolagem é a normal do navegador; quem chega de fora para nesses dois (.parada).
  const paradas = [0, 1].map((n) => {
    const p = document.createElement('i');
    p.className = 'parada';
    p.style.top = n ? 'calc(100% - 100svh)' : 0;
    deck.append(p);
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
    assenta = 0,
    fixo = null;
  if (matchMedia('(pointer: coarse)').matches) {
    if (vivo) ima(-1);
    addEventListener(
      'touchstart',
      (e) => {
        if (!vivo) return;
        const y = rola(),
          d = e.touches[0];
        yDedo = d.clientY;
        mao = null;
        tocando = true;
        if (y < -2) chega = 0;
        else if (y > fimY() + 2) chega = N();
        else chega = null;
        if (
          e.touches.length > 1 ||
          (window.visualViewport?.scale || 1) > 1.02 ||
          y < -2 ||
          y > fimY() + 2 ||
          !deck.contains(e.target) ||
          e.target.closest('dialog,[data-mexe]:not([data-mexe=x])')
        )
          return;
        ima(-1);
        mao = { x: d.clientX, y: d.clientY, n: Math.round((y / fimY()) * N()), dy: 0, dx: 0, dono: null };
      },
      { passive: true },
    );
    addEventListener(
      'touchmove',
      (e) => {
        if (!vivo) return;
        const d = e.touches[0];
        if (!mao) {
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
        const dy = mao.y - d.clientY,
          dx = mao.x - d.clientX;
        if (mao.dono === null) {
          if (Math.hypot(dy, dx) < 3) return;
          mao.dono = Math.abs(dy) < Math.abs(dx) ? 'lado' : !(mao.n === 0 && dy < 0) && !(mao.n === N() && dy > 0) && 'cima';
        }
        if (!mao.dono || !e.cancelable) {
          mao = null;
          yDedo = d.clientY;
          return;
        }
        e.preventDefault();
        mao.dy = dy;
        mao.dx = dx;
        if (mao.dono === 'cima')
          scrollTo({
            top: topo() + lim(pouso(mao.n) + dy, pouso(Math.max(0, mao.n - 1)), pouso(Math.min(N(), mao.n + 1))),
            behavior: 'instant',
          });
      },
      { passive: false },
    );
    const espreita = () => {
      clearTimeout(assenta);
      assenta = setTimeout(() => {
        const y = rola();
        if (vivo && !tocando && y > 2 && y < fimY() - 2 && Math.abs(y - pouso(etapa)) > 2) vaiPara(etapa);
      }, 160);
    };
    addEventListener('scroll', espreita, { passive: true });
    const larga = () => {
      tocando = false;
      if (!vivo) return;
      espreita();
      if (!mao?.dono) {
        mao = null;
        return;
      }
      const { n, dy, dx, dono } = mao;
      mao = null;
      if (dono === 'lado') {
        if (Math.abs(dx) > 36) vaiPara(lim(n + Math.sign(dx), 0, N()));
        return;
      }
      vaiPara(lim(etapa !== n ? etapa : n + (Math.abs(dy) > 24 ? Math.sign(dy) : 0), 0, N()));
    };
    addEventListener('touchend', larga);
    addEventListener('touchcancel', larga);
    palco.addEventListener('click', (e) => {
      // tocar nas laterais também passa
      if (!vivo || e.target.closest('button,a,dialog,input,[data-mexe],[data-amplia]')) return;
      const s = e.clientX < innerWidth * 0.18 ? -1 : e.clientX > innerWidth * 0.82 ? 1 : 0;
      if (s) vaiPara(lim(etapa + s, 0, N()));
    });
  }
  // Na roda do mouse e no trackpad, a primeira volta passa uma cena e o resto do mesmo gesto (a inércia) é absorvido.
  let tRoda = -1e4,
    tPasso = -1e4,
    rumo = 0,
    forte = 0,
    somaR = 0,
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
      if (!vivo || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.target.closest?.('dialog')) return;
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
        somaR = pico = 0;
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
      const n = Math.round((y / fim) * N());
      fixo ??= pouso(n);
      if (!andou && Math.abs((somaR += d)) >= 30) {
        andou = true;
        tPasso = t;
        folego = 620;
        fixo = pouso(lim(n + s, 0, N()));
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
      if (!vivo || t - tRoda > 300) return;
      if (fixo !== null) segura();
      else if (rumo > 0 && a < -2 && y > 0) prende(0, t);
      else if (rumo < 0 && a > fim + 2 && y < fim) prende(fim, t);
    },
    { passive: true },
  );
  addEventListener('keydown', (e) => {
    if (!vivo) return;
    const y = rola(),
      dentro = y > -2 && y < fimY() + 2,
      s = { ArrowDown: 1, PageDown: 1, ArrowRight: 1, ArrowUp: -1, PageUp: -1, ArrowLeft: -1, ' ': e.shiftKey ? -1 : 1 }[e.key],
      t = e.timeStamp;
    if (
      !s ||
      !dentro ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.target.closest?.('dialog,input,select,textarea' + (e.key === ' ' ? ',button,a,[data-amplia]' : ''))
    )
      return;
    if (livre(y, s)) return;
    e.preventDefault();
    if (t - tPasso < (e.repeat ? 520 : 120)) return;
    tPasso = t;
    vaiPara(lim(Math.round((y / fimY()) * N()) + s, 0, N()));
  });
})();
