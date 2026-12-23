// As frases dos feedbacks e os requisitos chegam de cima, um por vez, cada um no seu tempo: o leve desce planando; o pesado despenca,
// assenta com o próprio peso e sacode quem já estava lá. Sem isto, ou com menos movimento, tudo já está no lugar.
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver || !Element.prototype.animate) return;
  const entre = (a, b, k) => a + (b - a) * k;
  // cada item: o elemento, o peso (de 0 a 1), o que aparece junto dele e quanto do tempo dele o próximo espera
  const frases = [...document.querySelectorAll('.vozes blockquote p')].map((e, i, l) => ({ e, peso: i / (l.length - 1), passo: 1.32 }));
  const requisitos = [...document.querySelectorAll('.funil dl>div')].flatMap((g, i, l) => [...g.querySelectorAll('dd')].map((e, n, d) =>
    ({ e, peso: 1 - i / (l.length - 1), junto: n ? null : g.querySelector('dt'), passo: n < d.length - 1 ? .72 : 1.2 })));

  function cai({ e, peso, junto }, espera, assentados) {
    const queda = entre(880, 480, peso), golpe = Math.max(0, (peso - .15) / .85), bate = espera + queda;
    junto?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: espera, fill: 'backwards' });
    // sai de baixo da frase de cima, sem passar por cima dela: o recorte fica parado enquanto o texto desce
    const alto = e.offsetHeight * entre(.8, 1.12, peso) + 14;
    e.animate([{ opacity: 0 }, { opacity: 1, offset: entre(.7, .2, peso) }, { opacity: 1 }], { duration: queda, delay: espera, fill: 'backwards' });
    e.animate([{ transform: `translateY(${-alto}px)`, clipPath: `inset(${alto - 8}px -20% -30%)` }, { transform: 'none', clipPath: 'inset(-8px -20% -30%)' }], { duration: queda, delay: espera, fill: 'backwards',
      easing: `cubic-bezier(${entre(.2, .62, peso)},${entre(.6, 0, peso)},${entre(.3, .92, peso)},${entre(1, .55, peso)})` });
    if (!golpe) return queda;
    e.animate([{ scale: '1 1', translate: '0 0' }, { scale: `${1 + .022 * golpe} ${1 - .13 * golpe}`, translate: `0 ${6 * golpe}%`, offset: .2 }, { scale: `1 ${1 + .03 * golpe}`, translate: `0 ${-3.5 * golpe}%`, offset: .55 }, { scale: '1 1', translate: '0 0' }],
      { duration: 460, delay: bate, easing: 'ease-out' });
    assentados.forEach((v, i) => { const f = golpe * 9 / (assentados.length - i); if (f > .8) v.animate([{ translate: '0 0' }, { translate: `0 ${-f}px`, offset: .35 }, { translate: `0 ${f * .25}px`, offset: .7 }, { translate: '0 0' }], { duration: 420, delay: bate + 30, easing: 'ease-out' }); });
    return queda;
  }

  for (const lista of [frases, requisitos]) {
    let vez = 0, livre = 0;
    const pronta = new Set(), mostra = i => [i.e, i.junto].forEach(x => x?.classList.remove('vem'));
    lista.forEach(i => [i.e, i.junto].forEach(x => x?.classList.add('vem')));
    const vigia = new IntersectionObserver(es => {
      es.forEach(({ target, isIntersecting }) => isIntersecting && pronta.add(target));
      const agora = performance.now();
      // na ordem, de cima para baixo; quem ficou para trás, acima da tela, só aparece
      for (; vez < lista.length; vez++) {
        const i = lista[vez], passou = i.e.getBoundingClientRect().bottom < 0;
        if (!passou && !pronta.has(i.e)) break;
        vigia.unobserve(i.e); mostra(i);
        if (passou) continue;
        const comeca = Math.max(agora, livre), queda = cai(i, comeca - agora, lista.slice(0, vez).map(x => x.e));
        livre = comeca + queda * i.passo;
      }
    }, { rootMargin: '0px 0px -14% 0px' });
    lista.forEach(i => vigia.observe(i.e));
  }
})();
