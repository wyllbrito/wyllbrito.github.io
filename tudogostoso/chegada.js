// As frases dos feedbacks e os requisitos descem um por vez, de cima para baixo, no ritmo de quem rola a página: cada um tem um trecho
// da rolagem só seu, e a posição da página diz onde ele está. Rolando devagar, depressa ou de volta, nada fica para trás nem se adianta.
// O leve desce planando; o pesado despenca e sacode quem já estava lá. Sem isto, ou com menos movimento, tudo já está no lugar.
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return;
  const entre = (a, b, k) => a + (b - a) * k, limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // cada item: o elemento, o peso (de 0 a 1) e o rótulo que aparece junto dele
  const frases = [...document.querySelectorAll('.vozes blockquote p')].map((e, i, l) => ({ e, peso: i / (l.length - 1) }));
  const requisitos = [...document.querySelectorAll('.funil dl>div')].flatMap((g, i, l) => [...g.querySelectorAll('dd')].map((e, n) =>
    ({ e, peso: 1 - i / (l.length - 1), junto: n ? null : g.querySelector('dt') })));
  const listas = [frases, requisitos].filter(l => l.length > 1);
  const topo = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };

  // o trecho de rolagem de cada item: o primeiro começa ao entrar na tela, o último termina com a lista à vista
  function mede() {
    const alto = document.documentElement.clientHeight;
    for (const l of listas) {
      l.forEach(i => { i.y = topo(i.e); i.h = i.e.offsetHeight; });
      const primeiro = l[0].y, ultimo = l.at(-1), fim = ultimo.y + ultimo.h, comeca = primeiro - alto * .92;
      const acaba = Math.max(comeca + alto * .45, fim - primeiro < alto * .75 ? Math.min(fim - alto * .72, primeiro - 120) : fim - alto * .72);
      l.forEach((i, n) => { i.de = Math.max(i.y - alto * .97, entre(comeca, acaba, ((i.y - primeiro) / (fim - primeiro) + n / l.length) / 2)); });
      l.forEach((i, n) => { i.ate = n < l.length - 1 ? entre(i.de, l[n + 1].de, 1.15) : Math.max(acaba, i.de + 60); });
    }
  }

  function desenha(i, k) {
    if (i.k === k) return;
    i.k = k;
    const { e, peso, junto } = i, s = e.style;
    if (junto) junto.style.opacity = k < 1 ? limita(k * 3) : '';
    if (k >= 1) { s.opacity = s.transform = s.clipPath = ''; return; }
    // sai de baixo da frase de cima, sem passar por cima dela: o recorte fica parado enquanto o texto desce
    const queda = entre(1 - (1 - k) ** 2, k ** 2.2, peso), falta = (i.h * entre(.8, 1.12, peso) + 14) * (1 - queda);
    s.opacity = limita(k / entre(.7, .3, peso));
    s.transform = `translateY(${-falta}px)`;
    s.clipPath = `inset(${falta - 8}px -20% -30%)`;
  }

  // a batida de quem é pesado, na hora em que ele chega
  function bate({ e, peso }, assentados) {
    const golpe = (peso - .15) / .85;
    if (golpe <= 0) return;
    e.animate([{ scale: '1 1', translate: '0 0' }, { scale: `${1 + .022 * golpe} ${1 - .13 * golpe}`, translate: `0 ${6 * golpe}%`, offset: .2 }, { scale: `1 ${1 + .03 * golpe}`, translate: `0 ${-3.5 * golpe}%`, offset: .55 }, { scale: '1 1', translate: '0 0' }], { duration: 420, easing: 'ease-out' });
    assentados.forEach((v, i) => { const f = golpe * 9 / (assentados.length - i); if (f > .8) v.animate([{ translate: '0 0' }, { translate: `0 ${-f}px`, offset: .35 }, { translate: `0 ${f * .25}px`, offset: .7 }, { translate: '0 0' }], { duration: 400, delay: 30, easing: 'ease-out' }); });
  }

  function poe(y, comBatida) {
    for (const l of listas) {
      let chegou = -1;
      l.forEach((i, n) => {
        const k = limita((y - i.de) / (i.ate - i.de));
        if (k < .6) i.armado = true;
        else if (k === 1 && i.armado) { i.armado = false; chegou = n; }
        desenha(i, k);
      });
      if (comBatida && chegou >= 0) bate(l[chegou], l.slice(0, chegou).map(i => i.e));
    }
  }

  // um amortecimento curto, de no máximo 40 px, tira o tranco da roda do mouse; num salto (menu, tecla End), vai direto
  let y = scrollY, antes = 0, quadro = 0;
  function anda(agora) {
    const alvo = scrollY, falta = alvo - y, salto = Math.abs(falta) > document.documentElement.clientHeight;
    y = salto || Math.abs(falta) < .5 ? alvo : y + falta * (1 - Math.exp(-Math.min(50, agora - antes) / 70));
    y = limita(y, alvo - 40, alvo + 40);
    antes = agora;
    poe(y, !salto && falta > 0);
    quadro = y === alvo ? 0 : requestAnimationFrame(anda);
  }
  const chama = () => { if (!quadro) { antes = performance.now() - 16; quadro = requestAnimationFrame(anda); } };
  const refaz = () => { mede(); listas.flat().forEach(i => { i.k = null; }); poe(y, false); };
  refaz();
  addEventListener('scroll', chama, { passive: true });
  addEventListener('resize', refaz);
  // idioma, fontes e imagens mudam as alturas
  if (window.ResizeObserver) new ResizeObserver(refaz).observe(document.body);
})();
