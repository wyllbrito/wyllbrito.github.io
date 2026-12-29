// A fita de projetos que passa sozinha. É a mesma em dois lugares: nas Explorações da página inicial (projetos.js) e em
// "Outros projetos", no fim de cada projeto, que é montada aqui embaixo.
(() => {
    'use strict';
    const calmo = matchMedia('(prefers-reduced-motion: reduce)'), toque = matchMedia('(pointer: coarse)');

    // Anda no próprio ritmo, acelera um pouco com a rolagem da página e freia quando a pessoa aponta, toca ou chega nela
    // pelo teclado. Também dá para puxar com o dedo ou com o mouse. "recuo" diz onde o primeiro card começa.
    window.criarFita = (lista, area, recuo) => {
        let copias = [], volta = 0, x = 0, vel = 0, impulso = 0, alvo = null, dedo = null, solto = 0, naTela = false, quadro = 0, antes = 0, rolagem = scrollY;
        const cardDe = e => [...lista.children].find(c => c.contains(e));
        function desfaz() {
            copias.forEach(c => c.remove());
            copias = [];
            lista.classList.remove('passa');
            lista.style.transform = '';
        }
        function faz() {
            desfaz();
            if (calmo.matches || lista.children.length < 2) return;
            const originais = [...lista.children];
            lista.classList.add('passa');
            // Duas cópias da fileira emendam o fim no começo, mesmo quando uma só não enche a tela. São só imagem: teclado e leitor de tela ficam com a original.
            copias = [...originais, ...originais].map(c => {
                const copia = c.cloneNode(true);
                copia.setAttribute('aria-hidden', 'true');
                delete copia.dataset.projeto;
                copia.querySelectorAll('a').forEach(a => { a.tabIndex = -1; });
                copia.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
                return copia;
            });
            lista.append(...copias);
            volta = copias[0].offsetLeft - originais[0].offsetLeft;
            // Começa alinhada com a margem; o fim da volta anterior aparece antes dela.
            if (!x) x = -recuo();
            if (naTela) anda();
        }
        function passo(agora) {
            quadro = 0;
            if (!naTela || !volta) return;
            const dt = Math.min(50, agora - antes) / 1000;
            antes = agora;
            impulso *= Math.exp(-dt * 3.2);
            if (dedo) vel = 0;
            else if (alvo !== null) {
                // Foco pelo teclado: o card vem para a margem da tela.
                x += (alvo - x) * (1 - Math.exp(-dt * 7));
            } else {
                const parado = agora < solto || lista.matches(':focus-within') || (!toque.matches && lista.querySelector(':scope > :hover'));
                const meta = parado ? 0 : (toque.matches ? 20 : 30) + impulso;
                vel += (meta - vel) * (1 - Math.exp(-dt * (parado ? 5 : meta > vel ? 7 : 2.6)));
                x += vel * dt;
            }
            if (alvo === null) x = ((x % volta) + volta) % volta;
            lista.style.transform = `translate3d(${-x}px,0,0)`;
            quadro = requestAnimationFrame(passo);
        }
        function anda() { if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); } }
        new IntersectionObserver(([e]) => { naTela = e.isIntersecting; if (naTela && copias.length) anda(); }, { rootMargin: '120px 0px' }).observe(area);
        window.addEventListener('scroll', () => {
            impulso = Math.min(240, impulso + Math.abs(scrollY - rolagem) * .45);
            rolagem = scrollY;
        }, { passive: true });
        lista.addEventListener('pointerdown', e => {
            if (e.button || !copias.length) return;
            dedo = { id: e.pointerId, ini: e.clientX, x: e.clientX, t: e.timeStamp, v: 0 };
            alvo = null;
        });
        window.addEventListener('pointermove', e => {
            if (dedo?.id !== e.pointerId) return;
            const d = e.clientX - dedo.x, dt = Math.max(1, e.timeStamp - dedo.t);
            if (!dedo.puxa && Math.abs(e.clientX - dedo.ini) > 6) { dedo.puxa = true; lista.classList.add('pega'); }
            if (!dedo.puxa) return;
            x -= d;
            Object.assign(dedo, { x: e.clientX, t: e.timeStamp, v: dedo.v * .6 - d / dt * 1000 * .4 });
        });
        const larga = e => {
            if (dedo?.id !== e.pointerId) return;
            // Segue o embalo de quem puxou e só depois volta ao próprio ritmo.
            vel = dedo.puxa ? Math.max(-1400, Math.min(1400, dedo.v)) : 0;
            solto = performance.now() + (toque.matches ? 1600 : 0);
            dedo = null;
            setTimeout(() => lista.classList.remove('pega'));
        };
        window.addEventListener('pointerup', larga);
        window.addEventListener('pointercancel', larga);
        lista.addEventListener('dragstart', e => { if (copias.length) e.preventDefault(); });
        lista.addEventListener('wheel', e => {
            if (!copias.length || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
            e.preventDefault();
            x += e.deltaX;
        }, { passive: false });
        lista.addEventListener('focusin', e => {
            const card = cardDe(e.target);
            if (!copias.length || !card || !e.target.matches(':focus-visible')) return;
            lista.parentNode.scrollLeft = 0;
            alvo = card.offsetLeft - lista.children[0].offsetLeft - innerWidth * .06;
            while (x - alvo > volta / 2) x -= volta;
            while (alvo - x > volta / 2) x += volta;
        });
        lista.addEventListener('focusout', () => { alvo = null; });
        let larguraAntes = innerWidth;
        window.addEventListener('resize', () => {
            if (innerWidth === larguraAntes) return;
            larguraAntes = innerWidth;
            if (copias.length) volta = copias[0].offsetLeft - lista.children[0].offsetLeft;
        });
        calmo.addEventListener('change', faz);
        return { faz, desfaz };
    };

    // ---------- Outros projetos, abaixo do "De volta ao topo" ----------
    const botao = document.querySelector('#rodape #volta');
    if (!botao) return;
    const RAIZ = new URL('.', document.currentScript.src).href;
    const en = () => document.documentElement.lang.startsWith('en');
    const t = v => (v && typeof v === 'object' ? (en() ? v.en || v.pt : v.pt || v.en) : v) || '';
    const cria = (nome, dados = {}) => Object.assign(document.createElement(nome), dados);
    const pasta = p => /^[\w-]+\/$/.test(p.endereco || '');
    const aqui = location.pathname.split('/').filter(x => x && x !== 'index.html').pop() + '/';

    // O lugar já nasce com a altura certa: quando os cards chegam, nada se mexe.
    const area = cria('nav', { id: 'outros' }), titulo = cria('h2', { id: 'outros-titulo' }), lista = cria('ul');
    area.setAttribute('aria-labelledby', titulo.id);
    area.append(titulo, lista);
    botao.after(area);
    const fita = window.criarFita(lista, area, () => parseFloat(getComputedStyle(area).getPropertyValue('padding-left')) || 0);

    function card(p) {
        const li = cria('li'), a = cria('a', { href: pasta(p) ? RAIZ + p.endereco : p.link }), img = cria('img', { alt: '', decoding: 'async', loading: 'lazy', width: 640, height: 360 });
        if (!pasta(p)) Object.assign(a, { target: '_blank', rel: 'noopener noreferrer' });
        // As capas de capas/ têm uma versão de 640 px; uma capa nova, sem ela, usa o arquivo original.
        img.onerror = () => { img.onerror = null; img.src = new URL(p.capa, RAIZ).href; };
        img.src = new URL(String(p.capa || '').replace(/^(capas\/[\w-]+)\.\w+$/, '$1-640.webp'), RAIZ).href;
        const tags = cria('span', { className: 'tags' });
        for (const nome of [].concat(p.tag || []).map(t).filter(Boolean)) {
            const tag = cria('span', { textContent: nome });
            tag.classList.toggle('tag-viva', /^Intera(c?)tiv[oe]$/.test(nome));
            tags.append(tag);
        }
        a.append(img, cria('b', { textContent: t(p.titulo) }), tags);
        li.append(a);
        return li;
    }
    let projetos = null;
    function escreve() {
        titulo.textContent = en() ? 'Other projects' : 'Outros projetos';
        if (!projetos) return;
        fita.desfaz();
        lista.replaceChildren(...projetos.map(card));
        fita.faz();
    }
    escreve();
    new MutationObserver(escreve).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    // Só busca a lista quando a pessoa está chegando ao fim da página. O primeiro card é o do projeto seguinte ao que ela leu.
    new IntersectionObserver(([e], olho) => {
        if (!e.isIntersecting) return;
        olho.disconnect();
        fetch(RAIZ + 'projetos.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(j => {
            const todos = (Array.isArray(j) ? j : j.projetos).filter(p => p && t(p.titulo) && (pasta(p) || /^https?:/.test(p.link || '')));
            const n = todos.findIndex(p => p.endereco === aqui);
            projetos = [...todos.slice(n + 1), ...todos.slice(0, Math.max(0, n))];
            escreve();
        }).catch(() => { area.hidden = true; });
    }, { rootMargin: '1400px 0px' }).observe(area);
})();
