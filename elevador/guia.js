/* O cursor do Wyll dentro dos projetos: se a pessoa fica parada numa parte que responde ao mouse, ele mostra como funciona.
   Regras para não atrapalhar: poucas vezes por página, uma vez por visita, só com tudo parado, some ao primeiro movimento,
   nunca tapa texto nem botão e devolve cada coisa como estava. */
(() => {
  const B = window.ABERTURA;
  if (!B || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const raiz = document.documentElement,
    $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)],
    lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    en = () => raiz.lang.startsWith('en'),
    DEDO = matchMedia('(pointer:coarse)').matches;

  const c = document.createElement('div');
  c.id = 'wyllc';
  c.setAttribute('aria-hidden', 'true');
  c.innerHTML = '<svg viewBox="0 0 32 32"><path d="M4.2 4.2 12.1 27.2q.9 2.3 1.9 0l3.7-8.3q.4-.9 1.3-1.3l8.3-3.7q2.3-1 0-1.9z"/></svg><div><b>wyll</b><span></span></div>';
  document.body.append(c);
  const eti = c.children[1],
    fala = eti.children[1];

  /* ---------- o cursor ---------- */
  const w = { x: 0, y: 0, vx: 0, vy: 0, al: 0, alvo: null, quer: '', n: 0, tn: 0, p: 0, em: 0, ob: [], ot: 0, lg: 0, pressa: 0 };
  let raf = 0,
    ult = 0,
    aula = null, // a que está acontecendo
    passo = 0; // muda quando a aula é interrompida
  const pos = (a) => {
    if (typeof a == 'function') return a();
    const [e, fx, fy] = a,
      b = e.getBoundingClientRect();
    return [b.left + b.width * fx, b.top + b.height * fy];
  };
  // tudo que se lê ou se clica na tela agora
  const obstaculos = () =>
    $$('h1,h2,h3,h4,p,li,dt,dd,button,a,input,label,figcaption,small,#cartao.aberto,[data-tapa]')
      .filter((e) => e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false && !c.contains(e) && !e.querySelector('img,canvas,video'))
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && r.width * r.height < innerWidth * innerHeight * 0.22);
  function anda(t) {
    const dt = Math.min(0.05, (t - ult) / 1000 || 0.016);
    ult = t;
    raf = aula || w.al > 0.01 ? requestAnimationFrame(anda) : 0;
    if (w.alvo) {
      const [tx, ty] = pos(w.alvo),
        f = aula ? 8.4 : 5;
      if (w.preso) {
        // arrastando, a ponta não desgruda do que segura
        w.x += (tx - w.x) * (1 - Math.exp(-40 * dt));
        w.y += (ty - w.y) * (1 - Math.exp(-40 * dt));
        w.vx = w.vy = 0;
      } else for (let i = 0; i < 3; i++) {
        w.vx += ((tx - w.x) * f * f - 2 * f * 0.86 * w.vx) * (dt / 3);
        w.vy += ((ty - w.y) * f * f - 2 * f * 0.86 * w.vy) * (dt / 3);
        w.x += w.vx * (dt / 3);
        w.y += w.vy * (dt / 3);
      }
      w.em = Math.hypot(tx - w.x, ty - w.y) < 5 && Math.hypot(w.vx, w.vy) < 60 ? w.em + dt : 0;
    }
    w.al = lim(w.al + (aula ? dt / 0.25 : -dt / (w.pressa ? 0.1 : 0.3)));
    w.p = Math.max(0, w.p - dt / 0.2);
    // a fala sai letra por letra
    if (w.quer && w.n < w.quer.length) {
      w.n = Math.min(w.quer.length, Math.ceil((t - w.tn) / 26));
      fala.textContent = w.quer.slice(0, Math.max(0, w.n));
    }
    const L = eti.offsetWidth,
      A = eti.offsetHeight,
      W = raiz.clientWidth;
    // a etiqueta fica onde tapa menos texto e menos botão; só troca de lugar se compensar
    if (aula && t - w.ot > 350) {
      w.ot = t;
      w.ob = obstaculos();
    }
    const baixo = innerHeight - (DEDO ? 70 : 8),
      tapa = ([ex, ey], i) => {
        const a = w.x + ex,
          b = w.y + ey;
        let s = (a < 8 || a + L > W - 8 || b < 60 || b + A > baixo ? 4e4 : 0) + i * 40 - (i == w.lg ? 500 : 0);
        for (const r of w.ob) s += Math.max(0, Math.min(a + L + 6, r.right) - Math.max(a - 6, r.left)) * Math.max(0, Math.min(b + A + 4, r.bottom) - Math.max(b - 4, r.top));
        return s;
      },
      dir = lim(17, 8 - w.x, W - 8 - w.x - L),
      esq = lim(-L + 6, 8 - w.x, W - 8 - w.x - L),
      lugares = [[dir, 25], [esq, 30], [dir, -A - 10], [esq, -A - 10], [dir, 62], [esq, 62], [dir, -A - 48], [esq, -A - 48], [30, -A / 2 + 8], [-L - 14, -A / 2 + 8]],
      nota = lugares.map(tapa);
    w.lg = nota.indexOf(Math.min(...nota));
    const [ex, ey] = lugares[w.lg];
    c.style.opacity = w.al.toFixed(2);
    c.style.transform = `translate(${w.x.toFixed(1)}px,${w.y.toFixed(1)}px)`;
    c.children[0].style.scale = (1 - Math.sin(w.p * Math.PI) * 0.2).toFixed(3);
    eti.style.transform = `translate(${ex.toFixed(1)}px,${ey.toFixed(1)}px)`;
  }
  /* ---------- o que ele sabe fazer ---------- */
  const espera = (s, eu = passo) =>
    new Promise((r, x) => {
      const t0 = performance.now(),
        f = () => (eu != passo ? x(0) : performance.now() - t0 > s * 1000 ? r() : setTimeout(f, 40));
      f();
    });
  const vai = (e, fx = 0.5, fy = 0.5, eu = passo) => {
    w.alvo = typeof e == 'function' ? e : [e, fx, fy];
    w.em = 0;
    return new Promise((r, x) => {
      const t0 = performance.now(),
        f = () => (eu != passo ? x(0) : w.em > 0.05 || performance.now() - t0 > 2200 ? r() : setTimeout(f, 30));
      f();
    });
  };
  const diz = (pt, i) => {
    w.quer = en() ? i : pt;
    w.n = 0;
    w.tn = performance.now();
    fala.textContent = '';
    eti.classList.add('fala');
  };
  const le = () => espera(1.1 + (w.quer.length - w.n) * 0.03 + w.quer.length * 0.03); // tempo de escrever e de ler
  const aperta = () => (w.p = 1);
  const ev = (e, tipo, p) => {
    const [x, y] = p || pos([e, 0.5, 0.5]);
    e.dispatchEvent(new PointerEvent(tipo, { bubbles: !/enter|leave/.test(tipo), cancelable: true, pointerType: 'mouse', pointerId: 77, isPrimary: true, clientX: x, clientY: y, button: 0, buttons: 1 }));
  };
  // arrastar de verdade: o elemento recebe os mesmos eventos de um mouse
  const agarra = (e) => ((w.preso = 1), (e.setPointerCapture = () => {}));
  const solta = (e, p) => {
    w.preso = 0;
    ev(e, 'pointerup', p);
    delete e.setPointerCapture;
  };

  const visivel = (e, fx = 0.5, fy = 0.5, so) => {
    if (!e || e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false) return false;
    const [x, y] = pos([e, fx, fy]);
    if (x < 6 || x > raiz.clientWidth - 6 || y < innerHeight * 0.13 || y > innerHeight - (DEDO ? 60 : 46)) return false;
    if (so) return e.isConnected;
    const q = document.elementFromPoint(x, y);
    return !!q && (e == q || e.contains(q) || q.contains(e));
  };
  const um = (s) => $$(s).find((e) => visivel(e));

  // para em cima de um número: o cartão dele abre de verdade
  const numeros = (sel, pt, i) => ({
    el: () => um(sel),
    zona: '.telas .pino',
    async faz(e) {
      await vai(e, 0.62, 0.62);
      ev(e, 'pointerenter');
      this.sai = () => ev(e, 'pointerleave');
      diz(pt, i);
      await le();
    },
  });
  const aponta = (s, pt, i, fx = 0.72, fy = 0.62, apos) => ({
    el: () => um(s),
    zona: s,
    apos,
    async faz(e) {
      await vai(e, fx, fy);
      diz(pt, i);
      await le();
    },
  });

  const AULAS = {
    'cafeteria-to-go': [numeros('.telas.doze .pino', 'cada número explica um problema', 'each number explains a problem')],
    'wap-deck': [
      {
        el: () => $('.tem3d') && um('.cena.on .mexe-botao'),
        zona: '.mexe-botao',
        apos: 1.4,
        async faz(e) {
          let a = -0.5;
          const p = () => {
            const b = e.getBoundingClientRect();
            return [b.left + b.width / 2 + Math.cos(a) * b.width * 0.4, b.top + b.height / 2 + Math.sin(a) * b.height * 0.4];
          };
          await vai(p);
          diz('dá pra girar de verdade', 'you can really turn it');
          agarra(e);
          ev(e, 'pointerdown', p());
          // solta no mesmo ponto em que pegou
          this.sai = () => ((a = -0.5), ev(e, 'pointermove', p()), solta(e, p()), (this.sai = null));
          for (const [ate, seg] of [[1.5, 1.2], [-0.5, 1.2]]) {
            const de = a,
              t0 = performance.now();
            for (let k = 0; k < 1; ) {
              await espera(0.016);
              k = Math.min(1, (performance.now() - t0) / seg / 1000);
              a = de + (ate - de) * (k * k * (3 - 2 * k));
              ev(e, 'pointermove', p());
            }
          }
          this.sai();
          await espera(0.4);
        },
      },
      {
        el: () => $('.tem3d') && um('.cena.on [data-mudo]'),
        zona: '[data-mudo]',
        apos: 1.4,
        async faz(e) {
          await vai(e, 0.64, 0.4);
          aperta();
          e.click();
          this.sai = () => ((this.sai = null), e.click());
          diz('essa chave funciona', 'this switch works');
          await le();
          aperta();
          this.sai();
          await espera(0.4);
        },
      },
      !DEDO && {
        el: () => $('.tem3d') && um('.cena.on .mexe-caixa'),
        zona: '.mexe-caixa',
        apos: 1.8,
        async faz(e) {
          let d = 0;
          const p = () => {
            const b = e.getBoundingClientRect();
            return [b.left + b.width * 0.5 + d, b.top + b.height * 0.93];
          };
          await vai(p);
          diz('a caixa gira', 'the box spins');
          agarra(e);
          ev(e, 'pointerdown', p());
          this.sai = () => ((d = 0), ev(e, 'pointermove', p()), solta(e, p()), (this.sai = null));
          for (const [ate, seg] of [[-130, 1.2], [0, 1.2]]) {
            const de = d,
              t0 = performance.now();
            for (let k = 0; k < 1; ) {
              await espera(0.016);
              k = Math.min(1, (performance.now() - t0) / seg / 1000);
              d = de + (ate - de) * (k * k * (3 - 2 * k));
              ev(e, 'pointermove', p());
            }
          }
          this.sai();
          await espera(0.4);
        },
      },
    ].filter(Boolean),
    skambo: [
      {
        el: () => um('.folha.on [data-s]'),
        zona: '[data-s]',
        apos: 1,
        async faz(e) {
          await vai(e, 0.7, 0.7);
          ev(e, 'pointerover');
          this.sai = () => ev(e, 'pointerout');
          diz('cada shape tem um desenho', 'each deck has its own art');
          await le();
        },
      },
    ],
    elainemarcante: [
      {
        el: () => um('#subir') && $('#tela'),
        zona: '#tela',
        apos: 0.8,
        async faz(e) {
          // procura um enfeite na árvore, como um mouse passando
          const b = e.getBoundingClientRect(),
            d = $('#dica'),
            acesos = [];
          for (let j = 0.3; j < 0.74; j += 0.035)
            for (let i = 0.2; i < 0.82; i += 0.03) {
              const p = [b.left + b.width * i, b.top + b.height * j];
              if (document.elementFromPoint(...p) != e) continue;
              ev(e, 'pointermove', p);
              if (d.classList.contains('on')) acesos.push(p);
            }
          ev(e, 'pointerleave');
          if (!acesos.length) return;
          const meio = [innerWidth * 0.5, innerHeight * 0.55];
          acesos.sort((a, q) => Math.hypot(a[0] - meio[0], a[1] - meio[1]) - Math.hypot(q[0] - meio[0], q[1] - meio[1]));
          const p = acesos[Math.min(2, acesos.length - 1)];
          await vai(() => p);
          ev(e, 'pointermove', p);
          this.sai = () => ev(e, 'pointerleave');
          diz('dá pra clicar nos enfeites', 'the ornaments are clickable');
          await le();
        },
      },
    ],
    tudogostoso: [
      {
        el: () => um('#demo section.on [data-segue]'),
        zona: '#demo',
        apos: 0.5,
        async faz(e) {
          await vai(e, 0.9, 0.8);
          diz('esse app dá pra usar', 'this app is usable');
          await le();
        },
      },
    ],
    solace: [
      {
        el: () => um('[data-ang]'),
        zona: '[data-ang]',
        apos: 0.9,
        async faz() {
          const b = $$('[data-ang]'),
            era = b.find((e) => e.matches('.on,[aria-pressed="true"],[aria-checked="true"],[aria-current="true"]')) || b[0],
            outro = b.filter((e) => e != era).pop();
          await vai(outro, 0.66, 0.66);
          aperta();
          outro.click();
          this.sai = () => ((this.sai = null), era.click());
          diz('o encosto muda de ângulo', 'the backrest changes angle');
          await le();
          await vai(era, 0.66, 0.66);
          aperta();
          this.sai();
          await espera(0.5);
        },
      },
    ],
  }[B.id];
  if (!AULAS) return;

  /* ---------- quando ele entra e quando sai ---------- */
  const CHAVE = 'wyll-guia-' + B.id;
  // já viu nesta visita, não repete
  const ja = (() => {
    try {
      return (sessionStorage.getItem(CHAVE) || '').split(',').filter(Boolean).map(Number);
    } catch {
      return [];
    }
  })();
  const feitas = new Set(ja.map((i) => AULAS[i]).filter(Boolean)),
    vista = new Map();
  let parado = performance.now(),
    folga = 0,
    sumiu = 0;
  const feita = (a) => {
    feitas.add(a);
    try {
      sessionStorage.setItem(CHAVE, [...feitas].map((a) => AULAS.indexOf(a)).join());
    } catch {}
  };
  function some(limpa) {
    if (!aula) return;
    if (limpa !== false) aula.sai?.();
    aula.sai = null;
    aula = null;
    w.preso = 0;
    passo++;
    folga = performance.now() + 6000; // nunca uma dica em seguida da outra
    w.pressa = limpa === 'ja';
    // apaga no lugar, sem atravessar a tela
    const [x, y] = [w.x, w.y];
    w.alvo = () => [x, y];
    w.quer = '';
  }
  async function comeca(a, e) {
    const [x, y] = pos([e, 0.5, 0.5]);
    aula = a;
    a.e = e;
    sumiu = performance.now();
    passo++;
    a.vezes = (a.vezes || 0) + 1;
    // surge perto do que vai mostrar
    w.x = lim(x + (x > raiz.clientWidth * 0.6 ? -90 : 90), 20, raiz.clientWidth - 40);
    w.y = lim(y + 90, 80, innerHeight - 80);
    w.ot = 0;
    w.lg = 0;
    w.pressa = 0;
    w.vx = w.vy = 0;
    w.quer = fala.textContent = '';
    w.n = 0;
    eti.classList.remove('fala');
    if (!raf) {
      ult = performance.now();
      raf = requestAnimationFrame(anda);
    }
    const t0 = performance.now();
    try {
      await a.faz(e);
      feita(a);
      if (aula == a) some();
    } catch (q) {
      // interrompido: se já tinha dado para entender, conta como feito
      if (q !== 0) console.warn(q);
      if (performance.now() - t0 > 1500 || a.vezes > 1 || q !== 0) feita(a);
      if (aula == a) some();
    }
  }
  const ocupado = () => document.hidden || $('dialog[open]') || $('#totem') || raiz.matches('.ab-max,.ab-cheio,.ab-vai') || $('[aria-expanded="true"]');
  const olha = setInterval(() => {
    if (feitas.size >= AULAS.length && !aula) return clearInterval(olha);
    const t = performance.now();
    if (aula) {
      // o que ele mostrava saiu da tela
      if (visivel(aula.e, 0.5, 0.5, 1)) sumiu = t;
      return void ((ocupado() || t - sumiu > 700) && some());
    }
    const ab = $('#ab').getBoundingClientRect();
    if (t - parado < 1500 || t < folga || ocupado() || ab.bottom > innerHeight * 0.3) return;
    for (const a of AULAS) {
      if (feitas.has(a)) continue;
      const e = a.el();
      if (!e) {
        vista.delete(a);
        continue;
      }
      if (!vista.has(a)) vista.set(a, t);
      if (t - vista.get(a) >= (a.apos || 0) * 1000) return void comeca(a, e);
    }
  }, 200);
  addEventListener('scroll', () => (parado = performance.now()), { passive: true });
  const gesto = (e) => {
    if (!e.isTrusted || e.ctrlKey) return;
    parado = performance.now();
    some('ja');
  };
  addEventListener('wheel', gesto, { passive: true });
  addEventListener('touchmove', gesto, { passive: true });
  addEventListener('keydown', gesto);
  // mexeu o mouse de verdade ou tocou em qualquer lugar, a tela é da pessoa
  let mx = 0,
    my = 0,
    mexeu = -1e3;
  addEventListener(
    'pointermove',
    (e) => {
      if (!e.isTrusted || Math.hypot(e.clientX - mx, e.clientY - my) < 14) return;
      mx = e.clientX;
      my = e.clientY;
      mexeu = performance.now();
      gesto(e);
    },
    { passive: true, capture: true },
  );
  addEventListener('pointerdown', gesto, { passive: true, capture: true });
  // quem já está usando não precisa de demonstração
  const usou = (e) => {
    // o mouse parado, com a página passando por baixo, não conta
    if (!e.isTrusted || (e.type == 'pointerover' && performance.now() - mexeu > 250)) return;
    for (const a of AULAS)
      if (!feitas.has(a) && e.target.closest?.(a.zona)) {
        if (e.type == 'pointerover' && (a.zona == '#tela' || a.zona == '#demo' || aula == a)) continue;
        feita(a);
        if (aula == a) some('ja');
      }
  };
  addEventListener('pointerdown', usou, true);
  addEventListener('pointerover', usou, true);
  window.Guia = { feitas, get aula() { return aula && AULAS.indexOf(aula); }, w, AULAS };
})();
