/* A carta: quem é o Wyll, em forma de ficha de jogo. */
window.Carta = (() => {
  const $ = (q, e = document) => e.querySelector(q),
    $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const el = $('#carta'),
    CALMO = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let L = 0,
    aberta = false,
    rAnt = null,
    volta = null;
  const TX = {
    tt: ['Design centrado em humanidade, clareza e empatia.', 'Design centered on humanity, clarity and empathy.'],
    p: [
      [
        'Fazer design deve ser um *ato de cuidado*. O bom design transcende a estética e se torna ferramenta de clareza, guiada pela empatia.',
        'Designing must be an *act of care*. Good design transcends aesthetics and becomes a tool for clarity, guided by empathy.',
      ],
      [
        'Um design de valor tem tanto a se admirar quanto uma *boa maçaneta*: funciona silenciosamente, sem esforço ou fricção.',
        'Valuable design has as much to admire as a *good doorknob*: it works silently, without effort or friction.',
      ],
      [
        'Anos de *atendimento ao público* treinaram meu olhar para identificar fricções na linha de frente, junto ao usuário real.',
        'Years of *customer service* trained my eye to spot friction on the front line, next to real users.',
      ],
      [
        'Estou sempre com *papel e caneta* ao alcance das mãos, nem que seja um guardanapo, anotando ideias. Hoje também *estudo programação* para cuidar da experiência inteira, da pesquisa à interação.',
        'I always keep *pen and paper* within reach, even if it’s just a napkin, jotting down ideas. These days I’m also *learning to code* to care for the whole experience, from research to interaction.',
      ],
      [
        'Fora do mundo das ideias, *ando de skate*, *faço crochê*, *toco baixo e guitarra* e experimento cafés por aí.\u00a0:)',
        'Outside the world of ideas, I *skateboard*, *crochet*, *play bass and guitar* and try out coffee shops.\u00a0:)',
      ],
    ],
    ps: ['P.S.: o café é por minha conta.', 'P.S.: the coffee is on me.'],
    nivel: ['Nível', 'Level'],
    de: ['Origem', 'From'],
    dev: ['Pernambuco, criado em Curitiba', 'Pernambuco, raised in Curitiba'],
    li: ['Idiomas', 'Languages'],
    liv: ['Português do Brasil / Inglês', 'Brazilian Portuguese / English'],
    fo: ['Formação', 'Education'],
    fov: [
      'Design, Universidade Positivo<br><span class=jt>(cursando, 2025 - 2028)</span><br>Google UX Design Certificate',
      'Design, Universidade Positivo<br><span class=jt>(enrolled, 2025 - 2028)</span><br>Google UX Design Certificate',
    ],
    fecha: ['Fechar a carta', 'Close the letter'],
    foto: ['Retrato do Wyll', 'Portrait of Wyll'],
  };
  const t = (k) => TX[k][L],
    mk = (s) => s.replace(/\*([^*]+)\*/g, '<b>$1</b>');

  /* envelope em pixel, desenhado quadradinho por quadradinho, fechado e aberto */
  const envelope = (c, aberto) => {
    const x = c.getContext('2d');
    c.width = 36;
    c.height = aberto ? 42 : 25;
    const p = (cor, a, b, w, h) => {
      x.fillStyle = cor;
      x.fillRect(a, b, w, h);
    };
    if (!aberto) {
      p('#26211e', 0, 0, 36, 25);
      p('#fbe7cb', 1, 1, 34, 23);
      // dobras de baixo e, por cima, a aba com a sombra dela
      for (let i = 0; i < 12; i++) for (const a of [1 + i, 34 - i]) p('#dcc3a1', a, 23 - Math.round(i * 0.8), 1, 1);
      for (let i = 0; i < 17; i++)
        for (const a of [1 + i, 34 - i]) {
          const b = 1 + Math.round(i * 0.76);
          p('#e6cfb0', a, b + 1, 1, 1);
          p('#a8947a', a, b, 1, 1);
        }
      // lacre
      const L = [3, 4, 5, 5, 5, 5, 5, 4, 3];
      L.forEach((r, i) => p('#5e1822', 18 - r - 1, 9 + i, r * 2 + 2, 1));
      p('#5e1822', 16, 8, 4, 1);
      p('#5e1822', 16, 18, 4, 1);
      L.forEach((r, i) => p('#8e2430', 18 - r, 9 + i, r * 2, 1));
      p('#b4444f', 15, 10, 3, 1);
      p('#b4444f', 14, 11, 1, 2);
      p('#74202b', 16, 12, 4, 3);
      p('#a5333f', 16, 15, 4, 1);
      return;
    }
    const y = 17,
      f = p;
    // aba levantada
    for (let i = 0; i < 16; i++) {
      f('#26211e', i + 1, y - i, 34 - i * 2, 1);
      if (i < 15) f('#e6cfb0', i + 2, y - i, 32 - i * 2, 1);
    }
    f('#26211e', 0, y, 36, 25);
    f('#c7ab8b', 1, y + 1, 34, 23);
    for (let i = 0; i < 17; i++) {
      f('#fbe7cb', 1, y + 2 + i, Math.max(0, i + 1), 1);
      f('#fbe7cb', 35 - i - 1, y + 2 + i, i + 1, 1);
    }
    f('#fbe7cb', 1, y + 17, 34, 7);
    for (let i = 0; i < 17; i++) {
      f('#a8947a', i + 1, y + 2 + Math.floor(i * 0.85), 1, 1);
      f('#a8947a', 34 - i, y + 2 + Math.floor(i * 0.85), 1, 1);
    }
  };
  envelope($('#cartaB canvas'));

  /* retrato: a foto chega em quadradinhos grandes e vai ficando nítida, como as imagens carregavam */
  const FT = new Image();
  FT.crossOrigin = 'anonymous';
  FT.src = 'i/wyll.webp';
  const PASSOS = [7, 10, 14, 20, 28, 40, 0], // quadradinhos na largura; 0 é a foto inteira
    aux = document.createElement('canvas');
  let rt = 0;
  function retrato(n) {
    const c = $('#rt', el);
    if (!c || !FT.width) return;
    const x = c.getContext('2d'),
      W = c.width,
      H = c.height,
      q = Math.max(W / FT.width, H / FT.height),
      sw = W / q,
      sh = H / q,
      sx = (FT.width - sw) / 2,
      sy = (FT.height - sh) / 2;
    x.imageSmoothingQuality = 'high';
    x.imageSmoothingEnabled = true;
    if (!n) return x.drawImage(FT, sx, sy, sw, sh, 0, 0, W, H);
    aux.width = n;
    aux.height = Math.round((n * H) / W);
    const y = aux.getContext('2d');
    y.imageSmoothingQuality = 'high';
    y.drawImage(FT, sx, sy, sw, sh, 0, 0, aux.width, aux.height);
    x.imageSmoothingEnabled = false;
    x.drawImage(aux, 0, 0, W, H);
  }
  function revela(espera = 0) {
    clearTimeout(rt);
    if (CALMO) return retrato(0);
    let i = 0;
    retrato(PASSOS[0]);
    const f = () => {
      retrato(PASSOS[i]);
      if (PASSOS[i++]) rt = setTimeout(f, 130);
    };
    rt = setTimeout(f, espera);
  }

  function escreve(l) {
    L = l;
    if (aberta) return;
    el.innerHTML = `<div class=env aria-hidden=true><canvas width=36 height=25></canvas></div>
<div class=papel role=dialog aria-modal=true aria-label="${L ? 'Letter: about Wyll' : 'Carta: sobre o Wyll'}" tabindex=-1><button class=fx type=button aria-label="${t('fecha')}"><i></i></button>
<div class=dentro><section class=ficha>
<div class=topo><button class=ret type=button aria-label="${t('foto')}"><canvas id=rt width=280 height=328></canvas></button>
<div class=quem><h2>Wyll Brito</h2><p>UX Designer, iOS Developer</p><p>Apple Developer Academy 2027/28</p><div class=nv><b>${t('nivel')} 24</b><i></i></div></div></div>
<dl><dt>${t('de')}</dt><dd>${t('dev')}</dd><dt>${t('li')}</dt><dd>${t('liv')}</dd><dt>${t('fo')}</dt><dd>${t('fov')}</dd></dl>
</section><section class=texto><h3>${t('tt')}</h3>${TX.p.map((p) => `<p>${mk(p[L])}</p>`).join('')}<p class=ps>${t('ps')}</p><p class=ass>Wyll</p></section></div></div>`;
    const r = $('.ret', el);
    r.addEventListener('click', () => revela());
    $('.fx', el).onclick = fecha;
    FT.complete ? retrato(CALMO ? 0 : PASSOS[0]) : (FT.onload = () => retrato(CALMO ? 0 : PASSOS[0]));
  }
  const palco = $('#palco');
  function abre(r, ja) {
    if (aberta) return;
    aberta = true;
    rAnt = r;
    volta = document.activeElement;
    passoH('pushState', { carta: 1 }, '#sobre');
    el.hidden = false;
    palco.inert = true;
    $('#cartaB').style.opacity = 0;
    const en = $('.env', el),
      ca = $('canvas', en),
      pp = $('.papel', el);
    $('.dentro', el).scrollTop = 0;
    pp.scrollTop = 0;
    envelope(ca);
    revela(ja ? 700 : 1300);
    if (CALMO) {
      en.style.display = 'none';
      el.classList.add('on', 'lida');
      return pp.focus();
    }
    const w = Math.min(360, innerWidth * 0.66),
      h = (w * 25) / 36,
      cx = innerWidth / 2 - w / 2,
      cy = innerHeight / 2 - h / 2;
    en.style.cssText = `left:${cx}px;top:${cy}px;width:${w}px;height:${h}px`;
    const k = r.width / w;
    el.classList.add('on');
    en.animate(
      [
        {
          transform: `translate(${r.left - cx - (w - r.width) / 2}px,${r.top - cy - (h - (r.width * 25) / 36) / 2}px) scale(${k})`,
          easing: 'cubic-bezier(.3,0,.1,1)',
        },
        { transform: 'none', offset: 0.6 },
        { transform: 'rotate(-3deg)', offset: 0.68 },
        { transform: 'rotate(3deg)', offset: 0.78 },
        { transform: 'rotate(-2deg)', offset: 0.88 },
        { transform: 'none' },
      ],
      { duration: ja ? 460 : 760 },
    ).onfinish = () => {
      if (!aberta) return;
      envelope(ca, 1);
      en.style.top = cy - (h * 17) / 25 + 'px';
      en.style.height = (h * 42) / 25 + 'px';
      // o papel sai de dentro e desdobra
      const a = pp.getBoundingClientRect();
      const s = (w * 0.86) / a.width;
      el.classList.add('lida');
      pp.animate(
        [
          { transform: `translateY(${cy + h * 0.5 - (a.top + a.height / 2)}px) scale(${s},${s * 0.2})`, clipPath: 'inset(0 0 60% 0)' },
          { transform: `translateY(-8%) scale(${s},${s * 0.42})`, clipPath: 'inset(0)', offset: 0.42, easing: 'cubic-bezier(.3,0,.2,1)' },
          { transform: 'scale(1.015,1.02)', offset: 0.86 },
          { transform: 'none', clipPath: 'inset(0)' },
        ],
        { duration: ja ? 560 : 820, easing: 'cubic-bezier(.4,0,.4,1)' },
      );
      en.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: 'none', opacity: 1, offset: 0.45 },
          { transform: `translateY(${innerHeight * 0.7}px) rotate(9deg)`, opacity: 1 },
        ],
        { duration: ja ? 560 : 800, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' },
      );
      pp.focus({ preventScroll: true });
    };
  }
  function fecha() {
    if (!aberta) return;
    if (history.state?.carta) {
      history.back();
      setTimeout(fechaJa, 500);
    } else fechaJa();
  }
  function fechaJa() {
    if (!aberta) return;
    aberta = false;
    const pp = $('.papel', el);
    const f = () => {
      el.classList.remove('on', 'lida');
      el.hidden = true;
      $$('.env', el).forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
      pp.getAnimations().forEach((a) => a.cancel());
      palco.inert = false;
      $('#cartaB').style.opacity = '';
      volta?.focus?.({ preventScroll: true });
      escreve(L);
    };
    if (CALMO || !rAnt) return f();
    el.classList.remove('on');
    const a = pp.getBoundingClientRect();
    pp.animate(
      [
        { transform: 'none', opacity: 1 },
        {
          transform: `translate(${rAnt.left + rAnt.width / 2 - a.left - a.width / 2}px,${rAnt.top + 30 - a.top - a.height / 2}px) scale(${rAnt.width / a.width})`,
          opacity: 1,
          offset: 0.9,
        },
        {
          transform: `translate(${rAnt.left + rAnt.width / 2 - a.left - a.width / 2}px,${rAnt.top + 30 - a.top - a.height / 2}px) scale(${rAnt.width / a.width})`,
          opacity: 0,
        },
      ],
      { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' },
    ).onfinish = f;
  }
  el.addEventListener('click', (e) => e.target == el && fecha());
  addEventListener('keydown', (e) => {
    if (!aberta) return;
    if (e.key == 'Escape') fecha();
    if (e.key == 'Tab') {
      const f = $$('button', el),
        i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i == f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
  });
  return {
    get aberta() {
      return aberta;
    },
    abre,
    fecha,
    fechaJa,
    escreve,
  };
})();
