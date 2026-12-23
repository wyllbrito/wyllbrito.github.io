// As frases dos feedbacks e os requisitos caem um de cada vez. A lista fica presa na tela enquanto eles chegam: a rolagem chama o próximo,
// e o próximo só sai quando o anterior já pousou e teve um instante para ser lido. O leve desce planando; o pesado despenca e sacode quem
// já estava lá. Rolando de volta, eles sobem na ordem inversa. Sem isto, ou com menos movimento, a lista já está pronta no lugar.
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate || !window.ResizeObserver) return;
  const entre = (a, b, k) => a + (b - a) * k, limita = (x, a, b) => Math.min(b, Math.max(a, x));
  const alto = () => document.documentElement.clientHeight;
  const PAUSA = 190;

  function monta(caixa, itens, porItem) {
    if (!caixa || itens.length < 2) return;
    const quadro = caixa.firstElementChild, fita = quadro.firstElementChild, n = itens.length;
    let H = alto(), trecho = 0, pedidos = 0, postos = 0, ocupado = false, livre = 0;
    caixa.classList.add('presa');
    const esconde = ({ e, junto }) => [e, junto].forEach(x => { if (x) x.style.opacity = 0; });
    const mostra = ({ e, junto }) => [e, junto].forEach(x => { if (x) x.style.opacity = ''; });
    itens.forEach(esconde);

    // quando a lista é mais alta que a tela, ela sobe para dar lugar a quem vai cair
    function acomoda() {
      const i = itens[limita(postos, 0, n - 1)].e, base = i.offsetTop + i.offsetHeight, folga = fita.offsetHeight + 40 - quadro.clientHeight;
      fita.style.translate = folga > 0 ? `0 ${-Math.round(limita(base - quadro.clientHeight * .72, 0, folga))}px` : '';
    }

    function cai(k, pressa) {
      const { e, peso, junto } = itens[k], queda = entre(720, 430, peso) / pressa, golpe = Math.max(0, (peso - .15) / .85);
      mostra(itens[k]);
      junto?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
      // cai dentro da própria linha: o recorte fica no topo dela, então o texto nunca passa por cima do de cima
      const alt = e.offsetHeight * entre(.7, 1.1, peso);
      e.animate([{ opacity: 0 }, { opacity: 1, offset: entre(.75, .45, peso) }, { opacity: 1 }], { duration: queda });
      e.animate([{ transform: `translateY(${-alt}px)`, clipPath: `inset(${alt}px -20% -30%)` }, { transform: 'none', clipPath: 'inset(0 -20% -30%)' }], { duration: queda,
        easing: `cubic-bezier(${entre(.2, .62, peso)},${entre(.6, 0, peso)},${entre(.3, .92, peso)},${entre(1, .55, peso)})` });
      if (golpe) {
        e.animate([{ scale: '1 1' }, { scale: `${1 + .018 * golpe} ${1 - .11 * golpe}`, offset: .2 }, { scale: `1 ${1 + .025 * golpe}`, offset: .55 }, { scale: '1 1' }], { duration: 400, delay: queda, easing: 'ease-out' });
        itens.slice(0, k).forEach(({ e: v }, i) => { const f = golpe * 6 / (k - i); if (f > .8) v.animate([{ translate: '0 0' }, { translate: `0 ${-f}px`, offset: .35 }, { translate: `0 ${f * .25}px`, offset: .7 }, { translate: '0 0' }], { duration: 380, delay: queda + 20, easing: 'ease-out' }); });
      }
      return queda + PAUSA / pressa;
    }
    function sobe(k) {
      const { e, junto } = itens[k];
      e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-.3em)' }], { duration: 170, easing: 'ease-in' }).onfinish = () => { if (postos <= k) esconde(itens[k]); };
      junto?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170 });
      return 180;
    }

    function anda() {
      if (ocupado || postos === pedidos) return;
      const r = caixa.getBoundingClientRect();
      // fora da tela não há o que contar: só fica como deve
      if (r.bottom < H * .1 || r.top > H) { postos = pedidos; itens.forEach((i, k) => (k < postos ? mostra : esconde)(i)); acomoda(); return; }
      ocupado = true;
      let espera;
      if (postos < pedidos) { espera = cai(postos, pedidos - postos > 3 ? 1.25 : 1); postos++; }
      else { postos--; espera = sobe(postos); }
      setTimeout(() => { acomoda(); ocupado = false; anda(); }, espera);
    }

    // o primeiro cai quando a lista está chegando; o último, um pouco antes de ela se soltar
    function conta() {
      const y = -caixa.getBoundingClientRect().top, de = -H * .34, ate = trecho - H * .34;
      pedidos = y < de ? 0 : limita(Math.floor((y - de) / (ate - de) * (n - 1) + 1e-6) + 1, 0, n);
      anda();
    }
    function mede() {
      H = alto();
      trecho = Math.round(H * porItem * n);
      caixa.style.height = H + trecho + 'px';
      quadro.style.height = H + 'px';
      acomoda();
      conta();
    }
    mede();
    addEventListener('scroll', () => { livre ||= requestAnimationFrame(() => { livre = 0; conta(); }); }, { passive: true });
    addEventListener('resize', mede);
    new ResizeObserver(mede).observe(fita); // idioma e fontes mudam as alturas
  }

  const frases = [...document.querySelectorAll('.vozes blockquote p')], grupos = [...document.querySelectorAll('.funil dl>div')];
  monta(document.querySelector('.vozes .queda'), frases.map((e, i) => ({ e, peso: i / (frases.length - 1) })), .3);
  monta(document.querySelector('.funil .queda'), grupos.flatMap((g, i) => [...g.querySelectorAll('dd')].map((e, k) =>
    ({ e, peso: 1 - i / (grupos.length - 1), junto: k ? null : g.querySelector('dt') }))), .25);
})();
