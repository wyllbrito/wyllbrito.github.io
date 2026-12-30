/* A barra de rolagem do portfólio, na página inicial e nos projetos: um elevador com a setinha dentro. Parada, ela
   encolhe. No fim da página a setinha sai, acena e leva junto quem clicar. */
(() => {
  if (window.Elevador) return; // dentro do elevador (portfólio 2) a barra já é a dele
  const raiz = document.documentElement,
    casa = new URL('elevador/', document.currentScript.src).href,
    calmo = matchMedia('(prefers-reduced-motion: reduce)'),
    en = () => raiz.lang.startsWith('en');
  const b = document.createElement('div');
  b.id = 'barra';
  b.innerHTML = `<div class="b-poco"></div><div class="b-viagem"><div class="b-cabine"><div class="b-fio"></div><div class="b-cheia"><div class="b-caixa"><i></i><i></i></div>
<a class="b-visita" href="${casa}" inert><svg viewBox="-55 -136 110 140" aria-hidden="true"><g class="b-gente"><path class="b-traco b-membro b-perna" d="M-5-24Q-8-12-8-2h-3"/><path class="b-traco b-membro b-perna" d="M5-24Q8-12 8-2h5"/><g transform="rotate(-7 0 -22)"><path class="b-traco b-membro" d="M-10-36Q-20-34-23-22"/><path class="b-traco b-corpo" d="M0-94 33-37 11.500-41 9.500-22h-19L-11.500-41-33-37Z"/><g class="b-rosto"><g class="b-olhos"><ellipse cx="-7.500" cy="-54" rx="3.200" ry="4.400"/><ellipse cx="7.500" cy="-54" rx="3.200" ry="4.400"/></g><path class="b-traco" style="stroke-width:2.6" d="M-3.500-46.500Q0-42.500 3.500-46.500"/></g><path class="b-traco b-membro b-baixo" d="M10-36Q22-34 24-22"/><path class="b-traco b-membro b-oi" d="M10-36Q32-38 34-72"/></g></g></svg></a></div></div></div>`;
  document.body.append(b);
  raiz.classList.add('tem-barra');
  const poco = b.querySelector('.b-poco'),
    viagem = b.querySelector('.b-viagem'),
    cabine = b.querySelector('.b-cabine'),
    caixa = b.querySelector('.b-caixa'),
    visita = b.querySelector('.b-visita');

  const escreve = () =>
    visita.setAttribute('aria-label', en() ? 'This portfolio, in the elevator version' : 'Este portfólio, na versão do elevador');
  escreve();
  new MutationObserver(escreve).observe(raiz, { attributes: true, attributeFilter: ['lang'] });

  /* o poço vai do menu de cima até o chão: a borda da janela ou, no celular, o menu de baixo */
  function mede() {
    let teto = 0,
      chao = 0;
    // o lugar deles, mesmo quando estão recolhidos: nos projetos os menus somem durante a leitura
    for (const e of document.querySelectorAll('#main-header nav, #site, body > nav:not(#partes)')) {
      if (getComputedStyle(e).position != 'fixed' || !e.offsetHeight) continue;
      if (e.offsetTop < innerHeight / 2) teto = Math.max(teto, e.offsetTop + e.offsetHeight);
      else chao = Math.max(chao, innerHeight - e.offsetTop);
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
  b.classList.toggle('b-linha', sozinha);
  function anda() {
    const p = Math.min(1, Math.max(0, scrollY / Math.max(1, resta())));
    poco.style.setProperty('--p', p);
    viagem.style.transform = `translateY(${p * 100}%)`;
    cabine.style.transform = `translateY(${-p * 100}%)`;
  }
  /* e só fica inteira enquanto a página corre */
  let para = 0,
    correndo = false;
  function rola() {
    if (!sozinha) anda();
    if (!correndo) b.classList.add('b-correndo');
    correndo = true;
    clearTimeout(para);
    para = setTimeout(() => {
      correndo = false;
      b.classList.remove('b-correndo');
    }, 800);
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
    if (b.classList.contains('b-indo') || b.classList.contains('b-fora') == v) return;
    clearTimeout(passo);
    b.classList.toggle('b-fora', v);
    visita.inert = !v;
    b.classList.add('b-andando');
    passo = setTimeout(() => b.classList.remove('b-andando'), calmo.matches ? 0 : v ? 800 : 420);
  }
  new IntersectionObserver(([e]) => (e.intersectionRatio > 0.8 ? sai(true) : e.isIntersecting || sai(false)), {
    threshold: [0, 0.85],
  }).observe(fim);

  /* clicar leva os dois para baixo */
  visita.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || calmo.matches) return;
    e.preventDefault();
    clearTimeout(passo);
    b.classList.remove('b-fora');
    b.classList.add('b-indo', 'b-andando');
    setTimeout(() => (location.href = visita.href), 1140);
  });
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    b.classList.remove('b-indo', 'b-andando');
    sai(resta() - scrollY < 30);
  });

  /* com o mouse, a cabine pode ser puxada e o poço aceita o clique */
  let pega = null;
  const leva = (y, jeito) => {
    const r = poco.getBoundingClientRect(),
      h = cabine.offsetHeight;
    scrollTo({ top: ((y - r.top) / (r.height - h)) * resta(), behavior: jeito });
  };
  // quem mira no traço, colado na borda, também pega a cabine
  for (const e of [caixa, poco]) {
    e.addEventListener('pointerdown', (v) => {
      if (v.button) return;
      const r = cabine.getBoundingClientRect();
      if (v.clientY < r.top || v.clientY > r.bottom) return leva(v.clientY - r.height / 2, calmo.matches ? 'instant' : 'smooth');
      v.preventDefault();
      pega = v.clientY - r.top;
      e.setPointerCapture(v.pointerId);
      b.classList.add('b-pega');
    });
    e.addEventListener('pointermove', (v) => pega != null && leva(v.clientY - pega, 'instant'));
    for (const f of ['pointerup', 'pointercancel']) e.addEventListener(f, () => ((pega = null), b.classList.remove('b-pega')));
  }
})();
