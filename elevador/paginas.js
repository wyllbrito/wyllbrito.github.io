// O que as páginas da cafeteria, do TudoGostoso, do Solace e do Avança têm em comum: idioma, tema, volta ao portfólio,
// menu das partes e vídeos. As imagens em tela cheia estão em amplia.js. O texto de cada projeto está no index.html da pasta dele.
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)];
  const raiz = document.documentElement,
    corpo = document.body;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const desliza = () => (calmo.matches ? 'instant' : 'smooth');
  const guardar = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  };
  const ler = (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  const en = () => raiz.lang === 'en';

  /* ---------- idioma e tema ---------- */
  const textos = $$('[data-en]').map((e) => [e, e.innerHTML]);
  const rotulos = $$('[data-en-label]').map((e) => [e, e.getAttribute('aria-label')]);
  const descricoes = $$('img[data-en-alt]').map((e) => [e, e.alt]);
  function idioma(l) {
    raiz.lang = l === 'en' ? 'en' : 'pt-BR';
    $('#idioma').value = l;
    for (const [e, t] of textos) e.innerHTML = en() ? e.dataset.en : t;
    for (const [e, t] of rotulos) e.setAttribute('aria-label', en() ? e.dataset.enLabel : t);
    for (const [e, t] of descricoes) e.alt = en() ? e.dataset.enAlt : t;
    document.dispatchEvent(new CustomEvent('idioma', { detail: l }));
  }
  $('#idioma').onchange = (e) => {
    // O texto muda de tamanho com o idioma: o trecho que estava na tela continua nela.
    const marco = $$('main section, main li, main figure').findLast((x) => x.getBoundingClientRect().top <= innerHeight * 0.3);
    const antes = marco?.getBoundingClientRect().top;
    idioma(e.target.value);
    guardar('wyll-lang', e.target.value);
    if (marco && scrollY > 0) scrollBy({ top: marco.getBoundingClientRect().top - antes, behavior: 'instant' });
  };
  $('#tema').onclick = () => {
    const d = !raiz.classList.contains('dark');
    raiz.classList.toggle('dark', d);
    guardar('wyll-theme', d ? 'dark' : 'light');
  };

  /* ---------- a seta volta para onde a pessoa estava; o WB, para o início ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-volta]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    try {
      sessionStorage.setItem('wyll-chegada', a.dataset.volta);
    } catch {}
    a.classList.toggle('gira', a.dataset.volta === 'inicio');
  });

  /* ---------- menu das partes ---------- */
  // Entra no lugar do cabeçalho quando a leitura começa. Rolar para cima com vontade traz o cabeçalho de volta.
  const elos = $$('#partes a:not(.sai)'),
    partes = elos.map((a) => $(a.hash));
  // As pontas do menu só esfumam quando há mais partes daquele lado
  const nav = $('#partes');
  function pontas() {
    if (!nav) return;
    const x = nav.scrollLeft,
      resto = nav.scrollWidth - nav.clientWidth - x;
    nav.classList.toggle('antes', x > 3);
    nav.classList.toggle('depois', resto > 12);
  }
  if (nav) {
    nav.addEventListener('scroll', pontas, { passive: true });
    new ResizeObserver(pontas).observe(nav);
  }
  // Numa cena presa à tela, subir é só voltar um passo: o cabeçalho não cobre a cena.
  const presos = $$('[data-preso]'),
    preso = () =>
      presos.some((e) => {
        const r = e.getBoundingClientRect();
        return r.top <= 2 && r.bottom >= innerHeight - 2;
      });
  let antesY = 0,
    soma = 0,
    sobe = false,
    quieto = 0,
    pediu = 0,
    atual = -1;
  function vai(y) {
    quieto = performance.now() + (calmo.matches ? 150 : 3000);
    scrollTo({ top: Math.max(0, y), behavior: desliza() });
  }
  // Uma parte da página pode pedir para se enquadrar sem que isso conte como rolagem da pessoa.
  addEventListener('ajeita', (e) => vai(e.detail));
  addEventListener('scrollend', () => {
    quieto = Math.min(quieto, performance.now() + 60);
  });
  function onde() {
    pediu = 0;
    if (!elos.length) return;
    const k = partes.filter((p) => p.getBoundingClientRect().top < innerHeight * 0.4).length - 1;
    const dentro = k >= 0 && $('#rodape').getBoundingClientRect().top > innerHeight * 0.72;
    const y = scrollY,
      d = y - antesY;
    antesY = y;
    if (!dentro || preso()) {
      soma = 0;
      sobe = false;
    } else if (performance.now() < quieto) soma = 0;
    else if (d) {
      soma = Math.sign(d) === Math.sign(soma) ? soma + d : d;
      if (soma < -80) sobe = true;
      else if (soma > 8) sobe = false;
    }
    corpo.classList.toggle('dentro', dentro);
    corpo.classList.toggle('mostra-topo', sobe);
    if (k === atual) return;
    atual = k;
    elos.forEach((a, i) => {
      a.classList.toggle('aqui', i === k);
      if (i === k) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    // No celular o menu é mais largo que a tela: a parte atual vem para o meio.
    const fita = elos[0].parentNode,
      a = elos[Math.max(0, k)];
    fita.scrollTo({ left: a.offsetLeft - (fita.clientWidth - a.offsetWidth) / 2, behavior: desliza() });
  }
  const pede = () => {
    pediu ||= requestAnimationFrame(onde);
  };
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', pede, { passive: true });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const alvo = a.hash.length > 1 && $(a.hash);
    if (!alvo) return;
    e.preventDefault();
    vai(scrollY + alvo.getBoundingClientRect().top - parseFloat(getComputedStyle(alvo).scrollMarginTop || 0));
    alvo.tabIndex = -1;
    alvo.focus({ preventScroll: true });
    history.replaceState(null, '', a.hash);
  });
  $('#volta').onclick = () => {
    vai(0);
    $('.wb').focus({ preventScroll: true });
  };

  /* ---------- vídeos: só tocam perto da tela ---------- */
  const cinema = new IntersectionObserver(
    (es) =>
      es.forEach(({ target: v, isIntersecting: perto }) => {
        if (perto && !calmo.matches) v.play().catch(() => {});
        else v.pause();
      }),
    { rootMargin: '120px' },
  );
  $$('video[data-toca]').forEach((v) => {
    if (calmo.matches) v.controls = true;
    else cinema.observe(v);
  });

  idioma(ler('wyll-lang') === 'en' ? 'en' : 'pt');
  onde();
})();
