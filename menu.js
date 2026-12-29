// Menus do cabeçalho, na página inicial e nas páginas dos projetos: o dos projetos (computador) e o do idioma.
// O link "Projetos" continua levando à lista; passar o mouse (ou apertar a setinha) abre os atalhos.
(() => {
  'use strict';
  const RAIZ = new URL('.', document.currentScript.src).href;
  const en = () => document.documentElement.lang.startsWith('en');
  const t = (v) => (v && typeof v === 'object' ? (en() ? v.en || v.pt : v.pt || v.en) : v) || '';
  let projetos = null,
    pedido = null;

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
.mp-lista{margin:0;padding:8px;list-style:none;border:1px solid var(--mp-fio);border-radius:18px;background:var(--mp-papel);box-shadow:4px 4px 0 var(--mp-sombra);max-height:calc(100dvh - 120px);overflow-y:auto}
#site .mp-lista a,.mp-lista a{display:grid;grid-template-columns:72px minmax(0,1fr);gap:0 14px;place-items:center start;min-height:66px;padding:7px 10px 7px 8px;border-radius:12px;color:var(--mp-tinta);text-decoration:none;text-align:left;letter-spacing:0;transition:background .15s}
.mp-lista a:hover,.mp-lista a:focus-visible{background:var(--mp-toque);text-decoration:none}
.mp-lista img{width:72px;height:52px;border-radius:8px;object-fit:cover;background:var(--mp-toque)}
.mp-lista b{display:block;font:600 17px/1.2 Petrona,Georgia,serif;letter-spacing:-.01em;text-wrap:balance}
.mp-lista small{display:block;margin-top:3px;font:500 12px/1.3 Satoshi,system-ui,sans-serif;letter-spacing:0;color:var(--mp-apoio)}
:not(.mp-menor)+.mp-menor{margin-top:8px;padding-top:8px;border-top:1px solid var(--mp-fio)}
.mp-lista a:hover b,.mp-lista [aria-current] b{color:var(--mp-verde)}
.mp-lista [aria-current]{background:var(--mp-toque)}
.mp .mp-lingua,#site .mp-lingua{display:inline-flex;align-items:center;justify-content:center;gap:9px;width:auto;min-height:44px;padding:0 12px 0 14px;border:0;border-radius:12px;background:none;cursor:pointer}
.mp-lingua svg{width:12px;height:12px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:rotate .2s}.mp-lingua[aria-expanded=true] svg{rotate:180deg}
.mp .mp-lingua:is(:hover,[aria-expanded=true]){color:var(--mp-verde)}
.mp-linguas{left:auto;right:0;width:max-content;padding-top:8px;translate:0}.mp-linguas .mp-lista{padding:6px;border-radius:16px;box-shadow:3px 3px 0 var(--mp-sombra)}
.mp-linguas li{display:flex;align-items:center;min-width:148px;min-height:44px;padding:0 16px;border-radius:11px;color:var(--mp-tinta);font:500 15px/1 Satoshi,system-ui,sans-serif;letter-spacing:0;text-align:left;cursor:pointer;transition:background .15s}
.mp-linguas li+li{margin-top:2px}.mp-linguas li:is(:hover,:focus-visible,[aria-selected=true]){background:var(--mp-toque)}.mp-linguas li[aria-selected=true]{color:var(--mp-verde);font-weight:700}.mp-linguas li:focus{outline:0}.mp-linguas li:focus-visible{outline:2px solid var(--mp-verde);outline-offset:-2px}
.mp-casa{-webkit-tap-highlight-color:transparent}.mp-casa [data-clicado]:focus-visible{outline:0!important;box-shadow:none!important}
@media(prefers-reduced-motion:reduce){.mp-caixa,:is(.mp-abre,.mp-lingua) svg{transition:none}}`;
  document.head.append(estilo);

  // Mesmo endereço que os cards da página inicial usam: uma pasta do site ou um link externo.
  const pasta = (p) => /^[\w-]+\/$/.test(p.endereco || '');
  const endereco = (p) => (pasta(p) ? RAIZ + p.endereco : p.link);
  // As capas de capas/ têm miniatura própria.
  const capa = (u) => new URL(String(u || '').replace(/^(capas\/[\w-]+)\.\w+$/, '$1-mini.webp'), RAIZ).href;
  const buscar = () =>
    (pedido ||= fetch(RAIZ + 'projetos.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => {
        projetos = (Array.isArray(j) ? j : j.projetos).filter((p) => p && t(p.titulo));
      })
      .catch(() => {
        pedido = null;
      }));
  const aqui = (p) => new URL(endereco(p), RAIZ).pathname === location.pathname;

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
    const desenhar = () =>
      lista.replaceChildren(
        ...projetos.map((p) => {
          const li = document.createElement('li'),
            a = document.createElement('a'),
            img = document.createElement('img'),
            txt = document.createElement('span');
          const nome = document.createElement('b'),
            tipo = document.createElement('small');
          a.href = endereco(p);
          if (!pasta(p)) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          }
          if (aqui(p)) a.setAttribute('aria-current', 'page');
          li.className = p.secao === 'exploracoes' ? 'mp-menor' : '';
          img.alt = '';
          img.onerror = () => {
            img.onerror = null;
            img.src = new URL(p.capa, RAIZ).href;
          };
          img.src = capa(p.capa);
          nome.textContent = t(p.titulo);
          tipo.textContent = t([].concat(p.tag || [])[0]);
          txt.append(nome, tipo);
          a.append(img, txt);
          li.append(a);
          return li;
        }),
      );
    const abrir = async () => {
      clearTimeout(espera);
      if (aberta()) return;
      const vez = (espera = setTimeout(() => {}, 0));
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
    const mouse = (e) => e.pointerType === 'mouse';
    grupo.addEventListener('pointerenter', (e) => {
      if (mouse(e)) {
        clearTimeout(espera);
        buscar();
        espera = setTimeout(abrir, 90);
      }
    });
    grupo.addEventListener('pointerleave', (e) => {
      if (mouse(e)) {
        clearTimeout(espera);
        espera = setTimeout(fechar, 240);
      }
    });
    // Quem já abriu com o mouse e aperta a setinha não quer que o menu suma embaixo do ponteiro.
    botao.addEventListener('click', (e) => (aberta() && !(e.detail && matchMedia('(hover:hover)').matches) ? fechar() : abrir()));
    grupo.addEventListener('focusout', (e) => {
      if (!grupo.contains(e.relatedTarget) && !grupo.matches(':hover')) fechar();
    });
    grupo.addEventListener('keydown', async (e) => {
      if (e.key === 'Escape' && aberta()) {
        if (caixa.contains(document.activeElement)) botao.focus();
        fechar();
        return;
      }
      const s = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!s) return;
      e.preventDefault();
      e.stopPropagation();
      await abrir();
      const itens = [...lista.querySelectorAll('a')],
        n = itens.indexOf(document.activeElement);
      itens[n < 0 ? 0 : (n + s + itens.length) % itens.length]?.focus();
    });
    grupo.addEventListener('click', (e) => {
      if (e.target.closest('a')) fechar();
    });
    document.addEventListener('pointerdown', (e) => {
      if (aberta() && !grupo.contains(e.target)) fechar();
    });
  }

  document.querySelectorAll('[data-menu-projetos]').forEach(montar);

  // O contorno de foco é para quem navega pelo teclado. Sem isto, bastava clicar num botão do cabeçalho e apertar
  // qualquer tecla (Esc, um atalho de print) para ele acender e continuar aceso nos cliques seguintes.
  function semContornoAoClicar(casa) {
    if (!casa || casa.classList.contains('mp-casa')) return;
    casa.classList.add('mp-casa');
    casa.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('button, a');
      if (b) b.dataset.clicado = '';
    });
    casa.addEventListener('focusout', (e) => {
      // Trocar de janela também dispara o evento, mas o foco continua no mesmo botão.
      if (document.activeElement !== e.target) delete e.target.dataset.clicado;
    });
  }

  // Idioma: o <select> da página continua mandando (e serve sem JavaScript); aqui ele ganha a cara do site.
  function montarIdioma(sel) {
    const NOMES = { pt: 'Português', en: 'English' };
    const grupo = document.createElement('span'),
      botao = document.createElement('button'),
      caixa = document.createElement('div'),
      lista = document.createElement('ul');
    grupo.className = 'mp';
    botao.type = 'button';
    botao.className = sel.className.replace('custom-dropdown', '') + ' mp-lingua';
    botao.setAttribute('aria-haspopup', 'listbox');
    botao.setAttribute('aria-expanded', 'false');
    botao.innerHTML = '<span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 9l-7 7-7-7"/></svg>';
    caixa.className = 'mp-caixa mp-linguas';
    lista.className = 'mp-lista';
    lista.setAttribute('role', 'listbox');
    const itens = [...sel.options].map((o) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.tabIndex = -1;
      li.lang = o.value === 'en' ? 'en' : 'pt-BR';
      li.dataset.valor = o.value;
      li.textContent = NOMES[o.value] || o.text;
      return li;
    });
    lista.append(...itens);
    caixa.append(lista);
    grupo.append(botao, caixa);
    sel.after(grupo);
    semContornoAoClicar(grupo.closest('#site, header, nav'));
    sel.hidden = true;
    sel.style.display = 'none';
    grupo.nextElementSibling?.matches('[aria-hidden]') && grupo.nextElementSibling.remove(); // a setinha que era do <select>
    const rotular = () => {
      const v = en() ? 'en' : 'pt',
        nome = en() ? 'Select language' : 'Selecionar idioma';
      botao.firstChild.textContent = v.toUpperCase();
      botao.setAttribute('aria-label', nome + ': ' + NOMES[v]);
      lista.setAttribute('aria-label', nome);
      itens.forEach((li) => li.setAttribute('aria-selected', li.dataset.valor === v));
    };
    rotular();
    new MutationObserver(rotular).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    const aberta = () => caixa.classList.contains('aberta');
    const mostrar = (sim) => {
      caixa.classList.toggle('aberta', sim);
      botao.setAttribute('aria-expanded', sim);
    };
    const focar = (k) => itens[(k + itens.length) % itens.length].focus({ preventScroll: true });
    const escolher = (li, clique) => {
      mostrar(false);
      if (clique) botao.dataset.clicado = '';
      botao.focus({ preventScroll: true });
      if (li.getAttribute('aria-selected') === 'true') return;
      sel.value = li.dataset.valor;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    };
    botao.addEventListener('click', (e) => {
      mostrar(!aberta());
      if (aberta() && !e.detail) focar(itens.findIndex((li) => li.getAttribute('aria-selected') === 'true'));
    });
    lista.addEventListener('click', (e) => {
      const li = e.target.closest('li');
      if (li) escolher(li, true);
    });
    grupo.addEventListener('keydown', (e) => {
      const k = itens.indexOf(document.activeElement);
      if (e.key === 'Escape' && aberta()) {
        mostrar(false);
        botao.focus({ preventScroll: true });
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        mostrar(true);
        focar(k < 0 ? 0 : k + (e.key === 'ArrowDown' ? 1 : -1));
      } else if (k >= 0 && (e.key === 'Enter' || e.key === ' ')) escolher(itens[k]);
      else return;
      e.preventDefault();
      e.stopPropagation();
    });
    grupo.addEventListener('focusout', (e) => {
      if (aberta() && e.relatedTarget && !grupo.contains(e.relatedTarget)) mostrar(false);
    });
    document.addEventListener('pointerdown', (e) => {
      if (aberta() && !grupo.contains(e.target)) mostrar(false);
    });
  }
  document.querySelectorAll('select.custom-dropdown, select#idioma').forEach(montarIdioma);
})();
