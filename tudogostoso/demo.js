// O onboarding proposto, funcionando: continuar e pular levam de tela em tela; os títulos ao lado são o índice. A cena fica presa à janela
// enquanto isso, e a rolagem também passa as telas: descer avança, subir volta.
(() => {
  'use strict';
  const demo = document.querySelector('#demo'),
    telas = [...demo.querySelectorAll('section')],
    barras = [...demo.querySelectorAll('.barras i')];
  const ditos = [...document.querySelectorAll('.ditos [data-tela]')],
    fim = telas.length - 1;
  let i = 0;
  function vai(n, foco) {
    i = Math.max(0, Math.min(fim, n));
    telas.forEach((t, k) => {
      t.classList.toggle('on', k === i);
      t.classList.toggle('foi', k < i);
      t.inert = k !== i;
    });
    barras.forEach((b, k) => b.classList.toggle('cheia', k <= i));
    demo.classList.toggle('fim', i === fim);
    ditos.forEach((b, k) => (k === Math.min(i, fim - 1) ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    if (i === 0) demo.classList.remove('gostou');
    if (foco) telas[i].querySelector('[data-segue],[data-tela]').focus({ preventScroll: true });
  }
  const trilho = document.querySelector('#proposta'),
    cena = trilho.firstElementChild,
    presa = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trecho = () => (trilho.offsetHeight - cena.offsetHeight) / fim;
  // quem toca em continuar ou num título também anda na rolagem, para as duas coisas nunca discordarem
  function enquadra() {
    const y = scrollY + trilho.getBoundingClientRect().top;
    if (presa) scrollTo({ top: y + i * trecho(), behavior: 'instant' });
    else if (Math.abs(y - scrollY) > 40) dispatchEvent(new CustomEvent('ajeita', { detail: y }));
  }
  if (presa) {
    trilho.classList.add('presa');
    trilho.style.height = `calc(100svh + ${fim * 52}svh)`;
    let pedido = 0;
    const segue = () => {
      pedido = 0;
      const n = Math.max(0, Math.min(fim, Math.round(-trilho.getBoundingClientRect().top / trecho())));
      if (n !== i) vai(n);
    };
    addEventListener(
      'scroll',
      () => {
        pedido ||= requestAnimationFrame(segue);
      },
      { passive: true },
    );
  }
  demo.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if ('gosta' in b.dataset) b.setAttribute('aria-pressed', demo.classList.toggle('gostou'));
    else vai('segue' in b.dataset ? i + 1 : 'pula' in b.dataset ? fim : +b.dataset.tela, true);
    enquadra();
  });
  ditos.forEach((b) => {
    b.onclick = () => {
      vai(+b.dataset.tela);
      enquadra();
    };
  });
  demo.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) {
      e.preventDefault();
      vai(i + d, true);
    }
  });
  // no celular, o dedo também passa as telas
  let x = null,
    y = 0;
  demo.addEventListener(
    'touchstart',
    (e) => {
      x = e.touches.length > 1 ? null : e.touches[0].clientX;
      y = e.touches[0].clientY;
    },
    { passive: true },
  );
  demo.addEventListener(
    'touchend',
    (e) => {
      if (x === null) return;
      const dx = e.changedTouches[0].clientX - x,
        dy = e.changedTouches[0].clientY - y;
      x = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        vai(i + (dx < 0 ? 1 : -1));
        enquadra();
      }
    },
    { passive: true },
  );
  vai(0);
})();
