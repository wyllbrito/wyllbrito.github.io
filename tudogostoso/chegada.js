// As frases dos feedbacks e os requisitos caem em ordem, quase juntos, assim que a linha deles entra na tela. O leve desce planando; o pesado
// despenca e sacode quem já estava lá. Quem sobe e volta vê a queda de novo. Sem isto, ou com menos movimento, a lista já está no lugar.
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return;
  const entre = (a, b, k) => a + (b - a) * k,
    INTERVALO = 95;

  function monta(caixa, itens) {
    if (!caixa || itens.length < 2) return;
    let postos = 0,
      alvo = 0,
      relogio = 0,
      livre = 0;
    const cada = (i, f) => [i.e, i.junto].forEach((x) => x && f(x));
    const esconde = (i) =>
        cada(i, (x) => {
          x.style.opacity = 0;
        }),
      mostra = (i) =>
        cada(i, (x) => {
          x.style.opacity = '';
        });
    itens.forEach(esconde);

    function cai(k) {
      const { e, peso, junto } = itens[k],
        queda = entre(460, 300, peso),
        golpe = Math.max(0, (peso - 0.15) / 0.85);
      mostra(itens[k]);
      junto?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 });
      // cai dentro da própria linha: o recorte fica no topo dela, então o texto nunca passa por cima do de cima
      const alt = e.offsetHeight * entre(0.7, 1.1, peso);
      e.animate([{ opacity: 0 }, { opacity: 1, offset: entre(0.6, 0.35, peso) }, { opacity: 1 }], { duration: queda });
      e.animate(
        [
          { transform: `translateY(${-alt}px)`, clipPath: `inset(${alt}px -20% -30%)` },
          { transform: 'none', clipPath: 'inset(0 -20% -30%)' },
        ],
        {
          duration: queda,
          easing: `cubic-bezier(${entre(0.2, 0.62, peso)},${entre(0.6, 0, peso)},${entre(0.3, 0.92, peso)},${entre(1, 0.55, peso)})`,
        },
      );
      if (!golpe) return;
      e.animate(
        [
          { scale: '1 1' },
          { scale: `${1 + 0.018 * golpe} ${1 - 0.11 * golpe}`, offset: 0.2 },
          { scale: `1 ${1 + 0.025 * golpe}`, offset: 0.55 },
          { scale: '1 1' },
        ],
        { duration: 340, delay: queda, easing: 'ease-out' },
      );
      itens.slice(0, k).forEach(({ e: v }, i) => {
        const f = (golpe * 6) / (k - i);
        if (f > 0.8)
          v.animate(
            [
              { translate: '0 0' },
              { translate: `0 ${-f}px`, offset: 0.35 },
              { translate: `0 ${f * 0.25}px`, offset: 0.7 },
              { translate: '0 0' },
            ],
            { duration: 320, delay: queda + 20, easing: 'ease-out' },
          );
      });
    }
    function anda() {
      relogio = 0;
      if (postos === alvo) return;
      if (postos < alvo) cai(postos++);
      else esconde(itens[--postos]);
      relogio = setTimeout(anda, postos < alvo ? INTERVALO : 0);
    }
    // cada linha é chamada quando aparece no pé da tela e volta a esperar quando sai por ali
    function conta() {
      livre = 0;
      const topo = caixa.getBoundingClientRect().top,
        H = document.documentElement.clientHeight;
      alvo = itens.filter(({ e }) => {
        const y = topo + e.offsetTop;
        return y + Math.min(e.offsetHeight * 0.55, 60) < H * (itens[postos - 1]?.e.offsetTop >= e.offsetTop ? 1 : 0.94);
      }).length;
      if (!relogio) anda();
    }
    conta();
    addEventListener(
      'scroll',
      () => {
        livre ||= requestAnimationFrame(conta);
      },
      { passive: true },
    );
    addEventListener('resize', conta);
  }

  const frases = [...document.querySelectorAll('.vozes blockquote p')],
    grupos = [...document.querySelectorAll('.funil dl>div')];
  monta(
    document.querySelector('.vozes .queda'),
    frases.map((e, i) => ({ e, peso: i / (frases.length - 1) })),
  );
  monta(
    document.querySelector('.funil .queda'),
    grupos.flatMap((g, i) =>
      [...g.querySelectorAll('dd')].map((e, k) => ({ e, peso: 1 - i / (grupos.length - 1), junto: k ? null : g.querySelector('dt') })),
    ),
  );
})();
