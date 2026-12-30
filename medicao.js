// Análise de visitas (Google Analytics e Microsoft Clarity) e a escolha de quem visita.
// Usado pela página inicial e pela página da Elaine. Quem rejeita não carrega nenhum dos dois.
(() => {
  // Dentro do elevador (portfólio 2) nada é medido.
  if (window.name === 'casa' && parent !== window) {
    window.gtag = () => {};
    return;
  }
  const GA = 'G-CJ2NC0T4LF',
    CLARITY = 'yvkoj5k2bx',
    CHAVE = 'wyll-analytics';
  const guardar = (v) => {
    try {
      localStorage.setItem(CHAVE, v);
    } catch {}
  };
  let recusado = false,
    carregado = false;
  try {
    recusado = localStorage.getItem(CHAVE) === 'nao';
  } catch {}

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    if (!recusado) window.dataLayer.push(arguments);
  };

  function ligar() {
    recusado = false;
    window['ga-disable-' + GA] = false;
    if (carregado) {
      window.clarity?.('start');
      return;
    }
    carregado = true;
    gtag('js', new Date());
    // As visitas são enviadas pela própria navegação do site, projeto por projeto.
    gtag('config', GA, { send_page_view: false });
    window.clarity =
      window.clarity ||
      function () {
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
    for (const src of ['https://www.googletagmanager.com/gtag/js?id=' + GA, 'https://www.clarity.ms/tag/' + CLARITY]) {
      const s = document.createElement('script');
      s.async = true;
      s.src = src;
      document.head.appendChild(s);
    }
  }
  // Para na hora, apaga os cookies que os dois criaram e não carrega mais nas próximas visitas.
  function desligar() {
    recusado = true;
    window['ga-disable-' + GA] = true;
    try {
      window.clarity?.('stop');
    } catch {}
    for (const c of document.cookie.split(';')) {
      const nome = c.split('=')[0].trim();
      if (/^(_ga|_gid|_gat|_clck|_clsk)/.test(nome))
        for (const d of ['', '; domain=' + location.hostname]) document.cookie = nome + '=; max-age=0; path=/' + d;
    }
  }
  if (!recusado) ligar();

  // ---------- Card ----------
  const TEXTO = {
    pt: {
      titulo: 'Dados anônimos de uso',
      texto: [
        'Analytics são ferramentas que mostram como um site é usado: quais páginas são abertas, onde as pessoas clicam e até onde rolam.',
        'Uso o Google Analytics e o Microsoft Clarity só para melhorar a usabilidade do portfólio, sem fins comerciais. Não vejo seu nome, seu e-mail nem quem você é.',
      ],
      ok: 'OK',
      nao: 'Rejeitar',
      foi: 'Analytics desligado',
      foiTexto: ['Nada mais é medido neste navegador, nem nas próximas visitas.'],
      fechar: 'Fechar',
      liga: 'Reativar',
      aviso: {
        aceita: ['Analytics ligado', 'Obrigado por ajudar a melhorar o portfólio.'],
        rejeita: ['Analytics desligado', 'Nada mais é medido neste navegador.'],
        liga: ['Analytics reativado', 'Obrigado por ajudar a melhorar o portfólio.'],
      },
    },
    en: {
      titulo: 'Anonymous usage data',
      texto: [
        'Analytics are tools that show how a website is used: which pages are opened, where people click and how far they scroll.',
        'I use Google Analytics and Microsoft Clarity only to improve the usability of this portfolio, with no commercial purpose. I can’t see your name, your email or who you are.',
      ],
      ok: 'OK',
      nao: 'Reject',
      foi: 'Analytics turned off',
      foiTexto: ['Nothing else is measured in this browser, including on your next visits.'],
      fechar: 'Close',
      liga: 'Reactivate',
      aviso: {
        aceita: ['Analytics on', 'Thanks for helping improve this portfolio.'],
        rejeita: ['Analytics turned off', 'Nothing else is measured in this browser.'],
        liga: ['Analytics back on', 'Thanks for helping improve this portfolio.'],
      },
    },
  };
  const ESTILO = `
    .medicao { position: fixed; z-index: 60; left: 16px; right: 16px; bottom: 24px; max-width: 400px; margin: auto; padding: 18px 20px 20px; border: 1.5px solid #d3cec1; border-radius: 16px; background: #fbf7ee; color: #525252; box-shadow: 4px 4px 0 #2b2b28; font: 13px/1.5 Satoshi, system-ui, sans-serif; text-align: left; }
    .medicao[hidden] { display: none; }
    .medicao h2 { margin: 0 0 6px; font: 700 15px/1.3 Satoshi, system-ui, sans-serif; letter-spacing: 0; color: #171717; }
    .medicao p { margin: 0; text-wrap: pretty; }
    .medicao p + p { margin-top: 8px; }
    .medicao-acoes { display: flex; gap: 12px; margin-top: 16px; }
    /* Os mesmos botões de papel do site: verde para a ação principal, cartolina para a outra. */
    .medicao button { --sombra: #2f6b2a; flex: 1; min-height: 44px; padding: 0 16px; border: 1.5px solid rgb(36 38 34 / .22); border-radius: 12px; background: #fbf7ee; color: #306e2d; font: 700 12px/1 Satoshi, system-ui, sans-serif; letter-spacing: .08em; box-shadow: 3px 3px 0 var(--sombra); cursor: pointer; transition: transform .15s ease, box-shadow .15s ease; }
    .medicao .principal { --sombra: #245420; border-color: #3a8038; background: #3b8638 var(--grain-bg, none) fixed; background-blend-mode: multiply; color: #fff; }
    .medicao button:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0 var(--sombra); }
    .medicao button:active { transform: translate(1.5px, 1.5px); box-shadow: 1.5px 1.5px 0 var(--sombra); }
    .medicao button:focus-visible { outline: 3px solid #49a046; outline-offset: 3px; }
    .dark .medicao { border-color: #41443e; background: #18160f; color: #b9bab3; box-shadow: 4px 4px 0 #2f6b2a; }
    .dark .medicao h2 { color: #f4f1ea; }
    .dark .medicao button { --sombra: #3a7a35; border-color: rgb(240 237 229 / .2); background: #201d16; color: #85bf7c; }
    .dark .medicao .principal { --sombra: #1f4a1c; border-color: #2e6c2c; background: #3b8638 var(--grain-bg, none) fixed; background-blend-mode: multiply; color: #fff; }
    /* Bilhete que confirma a escolha com uma chave: para a direita, verde e com o traço, ligado; para a esquerda, vazia e com o círculo, desligado. */
    .medicao-aviso { --folha: #fbf7ee; --trilho: #d9d3c5; --marca: #5f6259; position: fixed; z-index: 60; left: 16px; right: 16px; bottom: 24px; width: fit-content; max-width: min(400px, calc(100vw - 32px)); box-sizing: border-box; margin: auto; padding: 12px 18px 12px 14px; display: flex; align-items: center; gap: 14px; border: 1.5px solid #d3cec1; border-radius: 14px; background: var(--folha); color: #525252; box-shadow: 4px 4px 0 #2b2b28; font: 13px/1.4 Satoshi, system-ui, sans-serif; text-align: left; opacity: 0; transform: translateY(14px); visibility: hidden; transition: opacity .2s ease, transform .3s cubic-bezier(.2, .8, .3, 1), visibility 0s .3s; }
    .medicao-aviso.visivel { opacity: 1; transform: none; visibility: visible; transition-delay: 0s; }
    .medicao-aviso b { display: block; font-size: 14px; color: #171717; }
    .medicao-chave { position: relative; flex: none; width: 60px; height: 44px; padding: 0; border: 0; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .medicao-chave:focus-visible { outline: 3px solid #49a046; outline-offset: 2px; border-radius: 12px; }
    .medicao-chave::before { content: ''; position: absolute; inset: 6px 1px 6px 1px; box-sizing: border-box; border: 1.5px solid rgb(36 38 34 / .35); border-radius: 16px; background: var(--trilho); transition: background-color .25s ease, border-color .25s ease; }
    .medicao-chave::after { content: ''; position: absolute; top: 10px; left: 5px; width: 24px; height: 24px; border-radius: 12px; background: #fff; box-shadow: 0 1px 1px rgb(0 0 0 / .2), 1px 2px 4px rgb(0 0 0 / .28); transition: transform .28s cubic-bezier(.3, 1.25, .5, 1), width .2s ease; }
    .medicao-chave[aria-checked=true]::before { border-color: #245420; background: #3b8638; }
    .medicao-chave[aria-checked=true]::after { transform: translateX(26px); }
    .medicao-chave i { position: absolute; z-index: 1; top: 50%; box-sizing: border-box; translate: 0 -50%; transition: opacity .2s ease; }
    .medicao-chave i:first-child { left: 15px; width: 2px; height: 11px; border-radius: 1px; background: #fff; opacity: 0; }
    .medicao-chave i:last-child { right: 11px; width: 10px; height: 10px; border: 2px solid var(--marca); border-radius: 50%; }
    .medicao-chave[aria-checked=true] i:first-child { opacity: 1; }
    .medicao-chave[aria-checked=true] i:last-child { opacity: 0; }
    .dark .medicao-aviso { --folha: #18160f; --trilho: #34332c; --marca: #b9bab3; border-color: #41443e; color: #b9bab3; box-shadow: 4px 4px 0 #2f6b2a; }
    .dark .medicao-aviso b { color: #f4f1ea; }
    .dark .medicao-chave::before { border-color: rgb(240 237 229 / .3); }
    .dark .medicao-chave[aria-checked=true]::before { border-color: #85bf7c; }
    @media (max-width: 767px) { .medicao-aviso { bottom: calc(77px + env(safe-area-inset-bottom, 0px)); } }
    @media (prefers-reduced-motion: reduce) { .medicao-aviso, .medicao-aviso *, .medicao-chave::before, .medicao-chave::after { transition: none; } }
    @media (max-width: 767px) { .medicao { bottom: calc(77px + env(safe-area-inset-bottom, 0px)); } }
    @media (prefers-reduced-motion: no-preference) { .medicao { animation: medicao .3s cubic-bezier(.2, .8, .3, 1); } @keyframes medicao { from { opacity: 0; transform: translateY(14px); } } }`;
  let card, origem, aviso, some;

  function pintar() {
    const t = TEXTO[document.documentElement.lang === 'en' ? 'en' : 'pt'];
    card.innerHTML =
      '<h2 id="medicao-titulo"></h2><div class="medicao-texto" role="status"></div><div class="medicao-acoes"><button type="button" data-faz="fecha"></button><button type="button"></button></div>';
    const [fica, muda] = card.querySelectorAll('button');
    card.querySelector('h2').textContent = recusado ? t.foi : t.titulo;
    card
      .querySelector('.medicao-texto')
      .append(...(recusado ? t.foiTexto : t.texto).map((x) => Object.assign(document.createElement('p'), { textContent: x })));
    (recusado ? muda : fica).className = 'principal';
    fica.textContent = recusado ? t.fechar : t.ok;
    muda.textContent = recusado ? t.liga : t.nao;
    muda.dataset.faz = recusado ? 'liga' : 'rejeita';
    fica.focus({ preventScroll: true });
  }
  function fechar() {
    if (!card || card.hidden) return;
    card.hidden = true;
    origem?.focus({ preventScroll: true });
  }
  // O card fecha na hora e este bilhete, no mesmo lugar, mostra a chave indo para a posição escolhida.
  // A chave funciona: dá para mudar de ideia ali mesmo. O tempo só corre sem o mouse ou o foco em cima.
  function conta() {
    clearTimeout(some);
    some = setTimeout(() => aviso.classList.remove('visivel'), 2000);
  }
  function avisar(escolha) {
    const [titulo, texto] = TEXTO[document.documentElement.lang === 'en' ? 'en' : 'pt'].aviso[escolha],
      chave = aviso.firstChild;
    if (!aviso.classList.contains('visivel')) chave.setAttribute('aria-checked', escolha === 'rejeita');
    aviso.querySelector('b').textContent = titulo;
    aviso.querySelector('b + span').textContent = texto;
    aviso.classList.add('visivel');
    void chave.offsetWidth;
    setTimeout(() => chave.setAttribute('aria-checked', !recusado), 160);
    conta();
  }
  function escolher(escolha) {
    guardar(escolha === 'rejeita' ? 'nao' : 'sim');
    if (escolha === 'rejeita') desligar();
    else if (recusado) ligar();
    fechar();
    avisar(escolha);
  }
  function abrir(gatilho) {
    if (!card) {
      const estilo = document.createElement('style');
      estilo.textContent = ESTILO;
      card = document.createElement('section');
      card.className = 'medicao';
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-labelledby', 'medicao-titulo');
      card.addEventListener('click', (e) => {
        const faz = e.target.closest('button')?.dataset.faz;
        if (faz === 'fecha') recusado ? fechar() : escolher('aceita');
        else if (faz) escolher(faz);
      });
      document.head.append(estilo);
      aviso = document.createElement('div');
      aviso.className = 'medicao-aviso';
      aviso.innerHTML =
        '<button type="button" class="medicao-chave" role="switch" aria-label="Analytics" aria-checked="true"><i></i><i></i></button><span role="status"><b></b><span></span></span>';
      aviso.firstChild.addEventListener('click', () => escolher(recusado ? 'liga' : 'rejeita'));
      for (const tipo of ['pointerenter', 'focusin']) aviso.addEventListener(tipo, () => clearTimeout(some));
      for (const tipo of ['pointerleave', 'focusout']) aviso.addEventListener(tipo, conta);
      document.body.append(card, aviso);
    }
    origem = gatilho;
    aviso.classList.remove('visivel');
    card.hidden = false;
    pintar();
  }
  document.addEventListener('click', (e) => {
    const gatilho = e.target.closest?.('[data-medicao]');
    if (gatilho) card && !card.hidden ? fechar() : abrir(gatilho);
    else if (card && !card.hidden && !e.composedPath().includes(card)) fechar();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fechar();
  });
})();
