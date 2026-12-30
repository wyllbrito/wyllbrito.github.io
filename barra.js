/* A barra de rolagem da página inicial: um elevador com a setinha dentro. No fim da página ela sai, acena e leva junto quem clicar. */
(() => {
  const raiz = document.documentElement,
    calmo = matchMedia('(prefers-reduced-motion: reduce)'),
    en = () => raiz.lang.startsWith('en');
  const b = document.createElement('div');
  b.id = 'barra';
  b.innerHTML = `<div class="poco"></div><div class="viagem"><div class="cabine"><div class="caixa"><i></i><i></i></div>
<a class="visita" href="elevador/" inert><svg viewBox="-55 -136 110 140" aria-hidden="true"><g class="gente"><path class="traco membro perna" d="M-5-24Q-8-12-8-2h-3"/><path class="traco membro perna" d="M5-24Q8-12 8-2h5"/><g transform="rotate(-7 0 -22)"><path class="traco membro" d="M-10-36Q-20-34-23-22"/><path class="traco corpo" d="M0-94 33-37 11.500-41 9.500-22h-19L-11.500-41-33-37Z"/><g class="rosto"><g class="olhos"><ellipse cx="-7.500" cy="-54" rx="3.200" ry="4.400"/><ellipse cx="7.500" cy="-54" rx="3.200" ry="4.400"/></g><path class="traco" style="stroke-width:2.6" d="M-3.500-46.500Q0-42.500 3.500-46.500"/></g><path class="traco membro baixo" d="M10-36Q22-34 24-22"/><path class="traco membro oi" d="M10-36Q32-38 34-72"/></g></g></svg></a></div></div>`;
  document.body.append(b);
  raiz.classList.add('tem-barra');
  const poco = b.querySelector('.poco'),
    viagem = b.querySelector('.viagem'),
    cabine = b.querySelector('.cabine'),
    caixa = b.querySelector('.caixa'),
    visita = b.querySelector('.visita');

  const escreve = () =>
    visita.setAttribute('aria-label', en() ? 'This portfolio, in the elevator version' : 'Este portfólio, na versão do elevador');
  escreve();
  new MutationObserver(escreve).observe(raiz, { attributes: true, attributeFilter: ['lang'] });

  /* o poço vai do menu de cima até o chão: a borda da janela ou, no celular, o menu de baixo */
  function mede() {
    let teto = 0,
      chao = 0;
    for (const e of document.querySelectorAll('header, nav')) {
      if (getComputedStyle(e).position != 'fixed' && getComputedStyle(e).position != 'sticky') continue;
      const r = e.getBoundingClientRect();
      if (!r.height || r.height > innerHeight / 3) continue;
      if (r.bottom < innerHeight / 2) teto = Math.max(teto, r.bottom);
      else chao = Math.max(chao, innerHeight - r.top);
    }
    b.style.setProperty('--teto', Math.round(teto + 8) + 'px');
    b.style.setProperty('--chao', Math.round(chao) + 'px');
  }
  mede();
  addEventListener('resize', mede);
  addEventListener('load', mede);

  /* a cabine acompanha a rolagem; onde o navegador sabe fazer isso sozinho, não há script no caminho */
  const resta = () => raiz.scrollHeight - innerHeight;
  const sozinha = CSS.supports('animation-timeline: scroll()') && !calmo.matches;
  b.classList.toggle('linha', sozinha);
  function anda() {
    const p = Math.min(1, Math.max(0, scrollY / Math.max(1, resta())));
    poco.style.setProperty('--p', p);
    viagem.style.transform = `translateY(${p * 100}%)`;
    cabine.style.transform = `translateY(${-p * 100}%)`;
  }
  const toque = matchMedia('(hover: none), (pointer: coarse)');
  let para = 0,
    correndo = false;
  function rola() {
    if (!sozinha) anda();
    if (!toque.matches) return;
    if (!correndo) b.classList.add('correndo');
    correndo = true;
    clearTimeout(para);
    para = setTimeout(() => {
      correndo = false;
      b.classList.remove('correndo');
    }, 700);
  }
  addEventListener('scroll', rola, { passive: true });
  if (!sozinha) {
    anda();
    new ResizeObserver(anda).observe(document.body);
  }

  /* chegou ao fim: ela sai do elevador. Voltou a subir: entra de novo */
  const fim = document.createElement('i');
  fim.style.cssText = 'position:absolute;left:0;bottom:0;width:1px;height:60px;pointer-events:none';
  const pe = document.querySelector('footer');
  pe.style.position = 'relative';
  pe.append(fim);
  let passo = 0;
  function sai(v) {
    if (b.classList.contains('indo') || b.classList.contains('fora') == v) return;
    clearTimeout(passo);
    b.classList.toggle('fora', v);
    visita.inert = !v;
    b.classList.add('andando');
    passo = setTimeout(() => b.classList.remove('andando'), calmo.matches ? 0 : v ? 800 : 420);
  }
  new IntersectionObserver(([e]) => (e.intersectionRatio > 0.8 ? sai(true) : e.isIntersecting || sai(false)), {
    threshold: [0, 0.85],
  }).observe(fim);

  /* clicar leva os dois para baixo */
  visita.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || calmo.matches) return;
    e.preventDefault();
    clearTimeout(passo);
    b.classList.remove('fora');
    b.classList.add('indo', 'andando');
    setTimeout(() => (location.href = visita.href), 1140);
  });
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    b.classList.remove('indo', 'andando');
    sai(resta() - scrollY < 30);
  });

  /* com o mouse, a cabine pode ser puxada e o poço aceita o clique */
  let pega = null;
  const leva = (y, jeito) => {
    const r = poco.getBoundingClientRect(),
      h = cabine.offsetHeight;
    scrollTo({ top: ((y - r.top) / (r.height - h)) * resta(), behavior: jeito });
  };
  caixa.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.preventDefault();
    pega = e.clientY - caixa.getBoundingClientRect().top;
    caixa.setPointerCapture(e.pointerId);
  });
  caixa.addEventListener('pointermove', (e) => pega != null && leva(e.clientY - pega, 'instant'));
  for (const f of ['pointerup', 'pointercancel']) caixa.addEventListener(f, () => (pega = null));
  poco.addEventListener('pointerdown', (e) => e.button || leva(e.clientY - cabine.offsetHeight / 2, calmo.matches ? 'instant' : 'smooth'));
})();
