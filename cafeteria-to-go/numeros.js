// Números das telas e do guardanapo: o vermelho abre um cartão com o problema, o verde com a melhoria. Mouse em cima, toque ou teclado.
(() => {
  'use strict';
  const caso = document.querySelector('.caso'),
    numeros = [...document.querySelectorAll('.telas .pino, .rabisco .pino')];
  if (!numeros.length) return;
  const cartao = Object.assign(document.createElement('div'), { className: 'cartao', id: 'cartao' });
  cartao.setAttribute('role', 'tooltip');
  caso.append(cartao);
  let dono = null,
    espera = 0;
  // O problema já está escrito na lista da página; a melhoria traz a versão curta no próprio número.
  const texto = (n) =>
    n.dataset.diz
      ? n.dataset[document.documentElement.lang.startsWith('en') ? 'dizEn' : 'diz']
      : document.querySelector(`#problema .lista li:nth-child(${n.textContent}) p`).innerHTML;
  function abre(n) {
    clearTimeout(espera);
    if (dono === n) return;
    fecha();
    dono = n;
    cartao.innerHTML = texto(n);
    cartao.classList.toggle('certo', n.classList.contains('certo'));
    // Fica acima do número, para a tela continuar visível; sem espaço ali, vai para baixo.
    const r = n.getBoundingClientRect(),
      base = cartao.offsetParent.getBoundingClientRect(),
      larg = cartao.offsetWidth,
      alt = cartao.offsetHeight,
      x = r.left + r.width / 2;
    const cima = r.top - alt - 14 > 72,
      baixo = r.bottom + alt + 14 < innerHeight,
      abaixo = 'baixo' in n.dataset ? baixo || !cima : !cima;
    const esq = Math.max(12, Math.min(document.documentElement.clientWidth - larg - 12, x - larg / 2));
    cartao.style.left = `${esq - base.left}px`;
    cartao.style.top = `${(abaixo ? r.bottom + 12 : r.top - alt - 12) - base.top}px`;
    cartao.style.setProperty('--bico', `${x - esq}px`);
    cartao.classList.toggle('abaixo', abaixo);
    cartao.classList.add('aberto');
    n.setAttribute('aria-describedby', 'cartao');
  }
  function fecha() {
    clearTimeout(espera);
    dono?.removeAttribute('aria-describedby');
    dono = null;
    cartao.classList.remove('aberto');
  }
  const jaVai = () => {
    clearTimeout(espera);
    espera = setTimeout(fecha, 140);
  }; // tempo de levar o mouse do número ao cartão
  for (const n of numeros) {
    n.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') abre(n);
    });
    n.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') jaVai();
    });
    n.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') n.aberto = dono === n;
    });
    n.addEventListener('click', () => {
      if (n.aberto) fecha();
      else abre(n);
      n.aberto = false;
    });
    n.addEventListener('focus', () => {
      if (n.matches(':focus-visible')) abre(n);
    });
    n.addEventListener('blur', fecha);
  }
  cartao.addEventListener('pointerenter', () => clearTimeout(espera));
  cartao.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') jaVai();
  });
  document.addEventListener('pointerdown', (e) => {
    if (dono && !e.target.closest('.telas .pino, .rabisco .pino, .cartao')) fecha();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dono) fecha();
  });
  document.querySelectorAll('.telas').forEach((t) =>
    t.addEventListener(
      'scroll',
      () => {
        if (dono && t.contains(dono) && document.activeElement !== dono) fecha();
      },
      { passive: true },
    ),
  );
  window.addEventListener('resize', fecha);

  // Guardanapo: os laços se desenham na chegada; o da decisão que está sendo lida (ou apontada) fica mais forte.
  const rabisco = document.querySelector('.rabisco'),
    lacos = [...rabisco.querySelectorAll('path')],
    pinos = [...rabisco.querySelectorAll('.pino')],
    itens = [...document.querySelectorAll('.rascunho .lista li')];
  const lado = matchMedia('(min-width:768px)');
  let lido = -1,
    apontado = -1,
    pediu = 0;
  const pinta = () => {
    const k = apontado < 0 ? lido : apontado;
    [lacos, pinos].forEach((g) => g.forEach((x, i) => x.classList.toggle('lendo', i === k)));
  };
  const le = () => {
    pediu = 0;
    const r = rabisco.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const k = lado.matches ? itens.findLastIndex((li) => li.getBoundingClientRect().top < innerHeight * 0.52) : -1;
    if (k !== lido) {
      lido = k;
      pinta();
    }
  };
  addEventListener(
    'scroll',
    () => {
      pediu ||= requestAnimationFrame(le);
    },
    { passive: true },
  );
  [itens, pinos].forEach((g) =>
    g.forEach((x, i) => {
      x.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') {
          apontado = i;
          pinta();
        }
      });
      x.addEventListener('pointerleave', () => {
        apontado = -1;
        pinta();
      });
    }),
  );
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    rabisco.classList.add('chega');
    new IntersectionObserver(
      (es, o) => {
        if (es.some((e) => e.isIntersecting)) {
          rabisco.classList.add('viu');
          o.disconnect();
        }
      },
      { threshold: 0.25 },
    ).observe(rabisco);
  }
  le();

  // Tela cheia: a imagem ampliada leva o número no mesmo lugar e o texto logo abaixo.
  const tela = document.querySelector('.lb'),
    palco = tela.querySelector('.lb-stage'),
    img = tela.querySelector('.lb-img');
  const marca = Object.assign(document.createElement('div'), { className: 'lb-marca' }),
    nota = Object.assign(document.createElement('div'), { className: 'lb-nota' });
  marca.setAttribute('aria-hidden', 'true');
  nota.setAttribute('aria-live', 'polite');
  palco.append(marca, nota);
  const encaixa = () => {
    palco.style.setProperty('--nota', `${nota.offsetHeight}px`);
    Object.assign(marca.style, {
      left: `${img.offsetLeft}px`,
      top: `${img.offsetTop}px`,
      width: `${img.offsetWidth}px`,
      height: `${img.offsetHeight}px`,
    });
  };
  tela.addEventListener('imagem', (e) => {
    const n = e.detail.closest('.telas li')?.querySelector('.pino'),
      selo = n && Object.assign(document.createElement('i'), { className: n.className, textContent: n.textContent });
    fecha();
    tela.classList.toggle('com-nota', !!n);
    marca.replaceChildren(
      ...(n
        ? [selo]
        : rabisco.contains(e.detail)
          ? [
              rabisco.querySelector('.lacos').cloneNode(true),
              ...pinos.map((x) => Object.assign(document.createElement('i'), { className: x.className, textContent: x.textContent })),
            ]
          : []),
    );
    nota.classList.toggle('certo', !!n?.classList.contains('certo'));
    nota.innerHTML = n
      ? `<i class="pino${n.classList.contains('certo') ? ' certo' : ''}" aria-hidden="true">${n.textContent}</i><p>${texto(n)}</p>`
      : '';
    encaixa();
  });
  img.addEventListener('load', () => requestAnimationFrame(encaixa));
  const olho = new ResizeObserver(encaixa);
  [img, palco, nota].forEach((x) => olho.observe(x));
})();
