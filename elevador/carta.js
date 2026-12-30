/* A carta: quem é o Wyll, em forma de ficha de jogo. */
window.Carta = (() => {
  const $ = (q, e = document) => e.querySelector(q),
    $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const el = $('#carta'),
    CALMO = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let L = 0,
    aberta = false,
    achou = new Set(),
    rAnt = null,
    volta = null;
  // nome do item, nome em inglês
  const I = [
    ['cafe', 'Café', 'Coffee'],
    ['papel', 'Papel e caneta', 'Pen and paper'],
    ['note', 'Notebook', 'Laptop'],
    ['macaneta', 'Maçaneta', 'Doorknob'],
    ['coracao', 'Cuidado', 'Care'],
    ['skate', 'Skate', 'Skateboard'],
    ['la', 'Crochê', 'Crochet'],
    ['baixo', 'Baixo', 'Bass'],
    ['arau', 'Araucária', 'Araucaria'],
    ['diploma', 'Diploma', 'Diploma'],
  ];
  const TX = {
    tt: ['Design centrado em humanidade, clareza e empatia.', 'Design centered on humanity, clarity and empathy.'],
    p: [
      ['Fazer design deve ser, intrinsecamente, um {coracao|ato de cuidado} e de responsabilidade. O bom design é aquele que transcende a estética e se torna ferramenta de clareza guiada pela empatia. Minha filosofia como profissional é usar dessa ferramenta para criar composições claras, funcionais, éticas e, acima de tudo, humanas.', 'Designing must, intrinsically, be an {coracao|act of care} and of responsibility. Good design is the kind that transcends aesthetics and becomes a tool for clarity guided by empathy. My philosophy as a professional is to use that tool to create compositions that are clear, functional, ethical and, above all, human.'],
      ['Acredito que um design de valor tem tanto a se admirar quanto uma {macaneta|boa maçaneta}: funciona silenciosamente, direto ao ponto, sem esforço ou fricção.', 'I believe valuable design has as much to admire as a {macaneta|good doorknob}: it works silently, straight to the point, without effort or friction.'],
      ['Anos trabalhando com {cafe|atendimento ao público} treinaram meu olhar para identificar fricções na linha de frente, observando as dificuldades junto ao usuário real, ideando soluções e fazendo anotações.', 'Years of working in {cafe|customer service} trained my eye to spot friction on the front line, observing real users’ struggles, coming up with solutions and taking notes.'],
      ['Estou sempre com {papel|papel e caneta} ao alcance das mãos, nem que seja um guardanapo, anotando ideias. Hoje também {note|estudo programação} para tirar essas ideias do guardanapo e cuidar da experiência inteira, da pesquisa à interação.', 'I always keep {papel|pen and paper} within reach, even if it’s just a napkin, jotting down ideas. These days I’m also {note|learning to code}, to get those ideas off the napkin and care for the whole experience, from research to interaction.'],
      ['Quando não estou no mundo das ideias, você provavelmente vai me encontrar {skate|andando de skate}, {la|fazendo crochê}, {baixo|tocando baixo ou guitarra} ou experimentando cafés por aí.\u00a0:)', 'When I’m not in the world of ideas, you’ll probably find me {skate|skateboarding}, {la|crocheting}, {baixo|playing bass or guitar} or trying out coffee shops.\u00a0:)'],
    ],
    ps: ['P.S.: o café é por minha conta.', 'P.S.: the coffee is on me.'],
    nivel: ['Nível', 'Level'],
    de: ['Origem', 'From'],
    dev: ['Pernambuco, criado em {arau|Curitiba}', 'Pernambuco, raised in {arau|Curitiba}'],
    li: ['Idiomas', 'Languages'],
    liv: ['Português do Brasil / Inglês', 'Brazilian Portuguese / English'],
    fo: ['Formação', 'Education'],
    fov: ['{diploma|Design}, Universidade Positivo<br><span class=jt>(cursando, 2025 - 2028)</span><br>Google UX Design Certificate', '{diploma|Design}, Universidade Positivo<br><span class=jt>(enrolled, 2025 - 2028)</span><br>Google UX Design Certificate'],
    inv: ['Inventário', 'Inventory'],
    fim: ['Conquista: inventário completo', 'Achievement: full inventory'],
    fecha: ['Fechar a carta', 'Close the letter'],
    foto: ['Retrato do Wyll', 'Portrait of Wyll'],
  };
  const t = (k) => TX[k][L],
    mk = (s) => s.replace(/\{(\w+)\|([^}]+)\}/g, '<mark data-k="$1">$2</mark>');

  /* envelope em pixel, inclusive aberto */
  const ENV = new Image();
  ENV.crossOrigin = 'anonymous';
  ENV.src = 'i/px-carta.png';
  const envelope = (c, aberto) => {
    const x = c.getContext('2d');
    c.width = 36;
    c.height = aberto ? 42 : 25;
    if (!aberto) return x.drawImage(ENV, 0, 0);
    const y = 17,
      f = (cor, a, b, w, h) => {
        x.fillStyle = cor;
        x.fillRect(a, b, w, h);
      };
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
  ENV.onload = () => {
    envelope($('#cartaB canvas'));
  };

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

  /* baixo: uma nota por clique */
  let ac = null,
    nota = 0;
  const RIFF = [41.2, 49, 55, 58.27, 55, 49, 61.74, 55];
  function toca() {
    try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      const f = RIFF[nota++ % RIFF.length] * 2,
        n = ac.currentTime,
        o = ac.createOscillator(),
        o2 = ac.createOscillator(),
        g = ac.createGain(),
        q = ac.createBiquadFilter();
      o.type = 'sawtooth';
      o2.type = 'triangle';
      o.frequency.value = f;
      o2.frequency.value = f / 2;
      q.type = 'lowpass';
      q.frequency.setValueAtTime(1100, n);
      q.frequency.exponentialRampToValueAtTime(170, n + 0.5);
      g.gain.setValueAtTime(0.0001, n);
      g.gain.exponentialRampToValueAtTime(0.28, n + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, n + 1.3);
      o.connect(q);
      o2.connect(q);
      q.connect(g);
      g.connect(ac.destination);
      o.start(n);
      o2.start(n);
      o.stop(n + 1.4);
      o2.stop(n + 1.4);
    } catch {}
  }

  function escreve(l) {
    L = l;
    if (aberta) return;
    el.innerHTML = `<div class=env aria-hidden=true><canvas width=36 height=25></canvas></div>
<div class=papel role=dialog aria-modal=true aria-label="${L ? 'Letter: about Wyll' : 'Carta: sobre o Wyll'}" tabindex=-1><button class=fx type=button aria-label="${t('fecha')}"><i></i></button>
<div class=dentro><section class=ficha>
<div class=topo><button class=ret type=button aria-label="${t('foto')}"><canvas id=rt width=280 height=328></canvas></button>
<div class=quem><h2>Wyll Brito</h2><p>UX Designer, iOS Developer</p><p>Apple Developer Academy 2027/28</p><div class=nv><b>${t('nivel')} 24</b><i></i></div></div></div>
<dl><dt>${t('de')}</dt><dd>${mk(t('dev'))}</dd><dt>${t('li')}</dt><dd>${t('liv')}</dd><dt>${t('fo')}</dt><dd>${mk(t('fov'))}</dd></dl>
<div class=inv><div class=cab2><h3>${t('inv')}</h3><output>0/10</output></div><ul>${I.map((i) => `<li><button type=button data-k=${i[0]} aria-label="${i[1 + L]}"><img src="i/px-${i[0]}.png" alt="" draggable=false></button></li>`).join('')}</ul><p class=nome aria-hidden=true></p></div>
</section><section class=texto><h3>${t('tt')}</h3>${TX.p.map((p) => `<p>${mk(p[L])}</p>`).join('')}<p class=ps>${t('ps')}</p><p class=ass>Wyll</p></section></div>
<div class=conq aria-live=polite></div></div>`;
    const pp = $('.papel', el),
      nm = $('.nome', el);
    const acende = (k, on) => {
      $$('[data-k]', el).forEach((e) => e.classList.toggle('on', on && e.dataset.k == k));
      if (on) nm.textContent = I.find((i) => i[0] == k)[1 + L];
      nm.classList.toggle('on', on);
      if (on) guarda1(k);
    };
    for (const e of $$('[data-k]', el)) {
      const k = e.dataset.k;
      e.addEventListener('pointerenter', (q) => q.pointerType == 'mouse' && acende(k, true));
      e.addEventListener('pointerleave', (q) => q.pointerType == 'mouse' && acende(k, false));
      if (e.tagName == 'BUTTON') {
        e.addEventListener('focus', () => e.matches(':focus-visible') && acende(k, true));
        e.addEventListener('blur', () => acende(k, false));
      }
      e.addEventListener('click', () => {
        acende(k, true);
        const b = $(`button[data-k=${k}]`, el);
        b.classList.remove('faz');
        void b.offsetWidth;
        b.classList.add('faz');
        if (k == 'baixo') toca();
      });
    }
    const r = $('.ret', el);
    r.addEventListener('click', () => revela());
    $('.fx', el).onclick = fecha;
    const cont = () => {
      $('output', el).textContent = achou.size + '/10';
      achou.forEach((k) => $(`button[data-k=${k}]`, el).classList.add('tem'));
    };
    const guarda1 = (k) => {
      if (achou.has(k)) return;
      achou.add(k);
      cont();
      if (achou.size == I.length) {
        const c = $('.conq', el);
        c.textContent = t('fim');
        c.classList.add('on');
        setTimeout(() => c.classList.remove('on'), 4600);
        chuva(pp);
      }
    };
    cont();
    FT.complete ? retrato(CALMO ? 0 : PASSOS[0]) : (FT.onload = () => retrato(CALMO ? 0 : PASSOS[0]));
  }
  // pedacinhos em pixel quando o inventário fica completo
  function chuva(pp) {
    if (CALMO) return;
    const cs = ['#8e2430', '#c98b4a', '#f3d38a', '#3f6f4a', '#2f5fa8'];
    for (let i = 0; i < 46; i++) {
      const e = document.createElement('i');
      e.className = 'pz';
      e.style.cssText = `left:${10 + Math.random() * 80}%;background:${cs[i % 5]}`;
      pp.append(e);
      e.animate([{ transform: 'translateY(-20px)' }, { transform: `translate(${(Math.random() - 0.5) * 120}px,${pp.clientHeight + 40}px)` }], { duration: 1500 + Math.random() * 1500, delay: Math.random() * 500, easing: `steps(${16 + ((Math.random() * 10) | 0)})`, fill: 'backwards' }).onfinish = () => e.remove();
    }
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
        { transform: `translate(${r.left - cx - (w - r.width) / 2}px,${r.top - cy - (h - (r.width * 25) / 36) / 2}px) scale(${k})`, easing: 'cubic-bezier(.3,0,.1,1)' },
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
      en.animate([{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: 0.45 }, { transform: `translateY(${innerHeight * 0.7}px) rotate(9deg)`, opacity: 1 }], { duration: ja ? 560 : 800, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' });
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
    pp.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${rAnt.left + rAnt.width / 2 - a.left - a.width / 2}px,${rAnt.top + 30 - a.top - a.height / 2}px) scale(${rAnt.width / a.width})`, opacity: 1, offset: 0.9 }, { transform: `translate(${rAnt.left + rAnt.width / 2 - a.left - a.width / 2}px,${rAnt.top + 30 - a.top - a.height / 2}px) scale(${rAnt.width / a.width})`, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).onfinish = f;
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
