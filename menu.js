// Menu suspenso dos projetos, no cabeçalho do computador. Usado pelo portfólio, pela página da Elaine e pela da SKAMBO.
// O link "Projetos" continua levando à lista; passar o mouse (ou apertar a setinha) abre os atalhos.
(() => {
  'use strict';
  const RAIZ = new URL('.', document.currentScript.src).href;
  const en = () => document.documentElement.lang.startsWith('en');
  const t = v => (v && typeof v === 'object' ? (en() ? v.en || v.pt : v.pt || v.en) : v) || '';
  let projetos = null, pedido = null;

  const estilo = document.createElement('style');
  estilo.textContent = `
.mp{position:relative;display:inline-flex;align-items:center}
.mp-abre{display:grid;place-items:center;width:28px;height:44px;margin:0 -14px 0 -6px;padding:0;border:0;border-radius:10px;background:none;color:inherit;cursor:pointer}
.mp-abre svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:rotate .2s}
.mp-abre[aria-expanded=true] svg{rotate:180deg}
.mp-abre:hover,.mp-abre[aria-expanded=true]{color:var(--mp-verde)}
.mp{--mp-papel:#fbf7ef;--mp-tinta:#242622;--mp-apoio:#666960;--mp-verde:#306e2d;--mp-sombra:#242622;--mp-fio:#24262226;--mp-toque:#306e2d14}
.dark .mp{--mp-papel:#181611;--mp-tinta:#f0ede5;--mp-apoio:#b1b4ab;--mp-verde:#85bf7c;--mp-sombra:#2f6b2a;--mp-fio:#f0ede526;--mp-toque:#85bf7c1f}
.mp-caixa{position:absolute;z-index:60;top:100%;left:50%;width:372px;padding-top:14px;translate:-50% 0;visibility:hidden;opacity:0;transform:translateY(-6px);transition:opacity .16s,transform .2s,visibility .16s}
.mp-caixa.aberta{visibility:visible;opacity:1;transform:none}
.mp-lista{margin:0;padding:8px;list-style:none;border:1px solid var(--mp-fio);border-radius:18px;background:var(--mp-papel);box-shadow:4px 4px 0 var(--mp-sombra),0 18px 36px -14px #0006;max-height:calc(100dvh - 120px);overflow-y:auto}
#site .mp-lista a,.mp-lista a{display:grid;grid-template-columns:72px minmax(0,1fr);gap:0 14px;place-items:center start;min-height:66px;padding:7px 10px 7px 8px;border-radius:12px;color:var(--mp-tinta);text-decoration:none;text-align:left;letter-spacing:0;transition:background .15s}
.mp-lista a:hover,.mp-lista a:focus-visible{background:var(--mp-toque);text-decoration:none}
.mp-lista img{width:72px;height:52px;border-radius:8px;object-fit:cover;background:var(--mp-toque)}
.mp-lista b{display:block;font:600 17px/1.2 Petrona,Georgia,serif;letter-spacing:-.01em;text-wrap:balance}
.mp-lista small{display:block;margin-top:3px;font:500 12px/1.3 Satoshi,system-ui,sans-serif;letter-spacing:0;color:var(--mp-apoio)}
.mp-lista a:hover b,.mp-lista [aria-current] b{color:var(--mp-verde)}
.mp-lista [aria-current]{background:var(--mp-toque)}
@media(prefers-reduced-motion:reduce){.mp-caixa,.mp-abre svg{transition:none}}`;
  document.head.append(estilo);

  // Mesmo endereço que os cards da página inicial usam.
  const endereco = p => /^(pagina|interno)$/.test(p.tipo)
    ? RAIZ + (/^[\w-]+\/$/.test(p.endereco || '') ? p.endereco : '#/' + encodeURIComponent(p.slug || p.pagina))
    : p.link;
  // Miniatura: o Imgur entrega uma versão de 320 px com a letra "m" no fim do código.
  const capa = u => new URL(String(u || '').replace(/^(https:\/\/i\.imgur\.com\/[A-Za-z0-9]{7})(\.\w+)$/, '$1m$2'), RAIZ).href;
  const buscar = () => pedido ||= fetch(RAIZ + 'projetos.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(j => { projetos = (Array.isArray(j) ? j : j.projetos).filter(p => p && t(p.titulo)); })
    .catch(() => { pedido = null; });
  const aqui = p => {
    if (p.experiencia && p.experiencia.endereco && location.href.startsWith(RAIZ + p.experiencia.endereco)) return true;
    const a = new URL(endereco(p), RAIZ);
    return a.hash ? a.pathname === location.pathname && a.hash === location.hash : a.pathname === location.pathname;
  };

  function montar(link) {
    const grupo = document.createElement('span');
    grupo.className = 'mp';
    link.replaceWith(grupo);
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'mp-abre';
    botao.setAttribute('aria-expanded', 'false');
    botao.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 9l-7 7-7-7"/></svg>';
    const caixa = document.createElement('div');
    caixa.className = 'mp-caixa';
    const lista = document.createElement('ul');
    lista.className = 'mp-lista';
    caixa.append(lista);
    grupo.append(link, botao, caixa);
    const rotular = () => botao.setAttribute('aria-label', en() ? 'Show all projects' : 'Mostrar todos os projetos');
    rotular();
    new MutationObserver(rotular).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    let espera = 0;
    const aberta = () => caixa.classList.contains('aberta');
    const desenhar = () => lista.replaceChildren(...projetos.map(p => {
      const li = document.createElement('li'), a = document.createElement('a'), img = document.createElement('img'), txt = document.createElement('span');
      const nome = document.createElement('b'), tipo = document.createElement('small');
      a.href = endereco(p);
      if (!/^(pagina|interno)$/.test(p.tipo)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      if (aqui(p)) a.setAttribute('aria-current', 'page');
      img.alt = '';
      img.src = capa(p.capa);
      nome.textContent = t(p.titulo);
      tipo.textContent = t([].concat(p.tag || [])[0]);
      txt.append(nome, tipo);
      a.append(img, txt);
      li.append(a);
      return li;
    }));
    const abrir = async () => {
      clearTimeout(espera);
      if (aberta()) return;
      const vez = espera = setTimeout(() => {}, 0);
      await buscar();
      if (!projetos || vez !== espera) return;
      desenhar();
      caixa.classList.add('aberta');
      botao.setAttribute('aria-expanded', 'true');
    };
    const fechar = () => {
      clearTimeout(espera);
      espera = 0;
      caixa.classList.remove('aberta');
      botao.setAttribute('aria-expanded', 'false');
    };
    const mouse = e => e.pointerType === 'mouse';
    grupo.addEventListener('pointerenter', e => { if (mouse(e)) { clearTimeout(espera); buscar(); espera = setTimeout(abrir, 90); } });
    grupo.addEventListener('pointerleave', e => { if (mouse(e)) { clearTimeout(espera); espera = setTimeout(fechar, 240); } });
    // Quem já abriu com o mouse e aperta a setinha não quer que o menu suma embaixo do ponteiro.
    botao.addEventListener('click', e => aberta() && !(e.detail && matchMedia('(hover:hover)').matches) ? fechar() : abrir());
    grupo.addEventListener('focusout', e => { if (!grupo.contains(e.relatedTarget) && !grupo.matches(':hover')) fechar(); });
    grupo.addEventListener('keydown', async e => {
      if (e.key === 'Escape' && aberta()) { if (caixa.contains(document.activeElement)) botao.focus(); fechar(); return; }
      const s = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!s) return;
      e.preventDefault();
      e.stopPropagation();
      await abrir();
      const itens = [...lista.querySelectorAll('a')], n = itens.indexOf(document.activeElement);
      itens[n < 0 ? 0 : (n + s + itens.length) % itens.length]?.focus();
    });
    grupo.addEventListener('click', e => { if (e.target.closest('a')) fechar(); });
    document.addEventListener('pointerdown', e => { if (aberta() && !grupo.contains(e.target)) fechar(); });
  }

  document.querySelectorAll('[data-menu-projetos]').forEach(montar);
})();
