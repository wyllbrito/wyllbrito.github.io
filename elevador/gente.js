/* O térreo como um arquivo aberto por duas pessoas: cada uma é um cursor com nome.
   No computador, "você" é o mouse de verdade; no toque, o cursor vai para onde o dedo encostar. */
const Gente = (() => {
  const COPO = `<svg class="copo" viewBox="0 0 40 74"><g class="vap"><path d="M15 20q-4-5 0-9t0-9"/><path d="M25 20q4-5 0-9t0-9"/></g><path d="M5 30 9 69q.4 4 4.4 4h13.2q4 0 4.4-4L35 30z" fill="#fbf6ea"/><path d="M6.6 41 8.9 60h22.200l2.3-19z" fill="#b9824a"/><path d="M27 41h6.400l-2.3 19h-6z" fill="#0000001c"/><ellipse cx="20" cy="30" rx="15" ry="4.6" fill="#fff"/><ellipse cx="20" cy="30.3" rx="12.6" ry="3.3" fill="#8a5a33"/><ellipse cx="20" cy="30.4" rx="6" ry="1.5" fill="#f6ead6"/></svg>`;
  const SETA = `<svg class="seta" viewBox="0 0 32 32"><path d="M4.2 4.2 12.1 27.200q.9 2.3 1.9 0l3.7-8.300q.4-.9 1.3-1.300l8.3-3.700q2.3-1 0-1.9z"/></svg>`;
  const caixa = document.createElement('div');
  caixa.id = 'gente';
  caixa.setAttribute('aria-hidden', 'true');
  caixa.hidden = true;
  caixa.innerHTML = `<div class="cp">${COPO}</div><div class="cp">${COPO}</div><div class="cs voce">${SETA}<div class="eti"><b></b><span></span></div></div><div class="cs wyll">${SETA}<div class="eti"><b>wyll</b><span></span></div></div><svg id="tim" viewBox="-50 -50 100 100"><path d="M0-22v-17M19-11l15-9M-19-11l-15-9M19 11l13 8M-19 11l-13 8"/></svg>`;
  $('#tela').append(caixa);
  // o café de quem está com o mouse passa por trás do cartão e da carta, visto através do vidro
  const atras = document.createElement('div');
  atras.id = 'atras';
  atras.setAttribute('aria-hidden', 'true');
  $('#contato').before(atras);
  const [c1, c2, eV, eW, tim] = caixa.children;
  const raio = tim.cloneNode(true);
  raio.id = '';
  caixa.append(raio);
  [tim, raio].forEach((q) => q.classList.add('raio'));
  const pessoa = (e) => ({ e, s: e.children[0], et: e.children[1], m: e.children[1].children[1], x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, larg: 60, alt: 26, quer: '', diz: '', n: 0, on: null });
  const w = pessoa(eW),
    v = pessoa(eV);
  // copos: de quem é, onde está
  const cp = [c1, c2].map((e) => ({ e, d: null, x: 0, y: 0, vx: 0, vy: 0, k: 1, vk: 0 }));
  let rato = null, // último lugar do mouse, em px da tela do monitor
    dedo = null,
    sobreUI = false,
    fora = false,
    ar = null, // a área livre, fora do painel
    arT = 0,
    brinda = 9,
    bateu = true,
    vagueia = 0,
    ponto = null,
    rel = 0,
    chao = 0,
    chegou = false;
  // a alegria de quem visita: há quanto tempo começou
  let fe = 9,
    fo = 1, // e o tamanho dela
    humor = -1;
  const alegra = (f = 1) => ((fe = 0), (fo = f));
  const PU = 0.36; // cada pulo
  const pulo = () => (CALMO || fe > PU * (fo > 1 ? 4 : 2) ? 0 : Math.abs(Math.sin((fe / PU) * Math.PI)) * 15 * fo * (1 - fe / (PU * 5.5)) * G);
  // chega como "você", sorri quando o Wyll o encontra e abre o sorriso quando ganha o café
  function nomeia(h) {
    if (h == humor) return;
    const b = v.e.children[1].children[0];
    b.textContent = (L ? 'you' : 'você') + ['', ' :)', ' :D'][h];
    if (h > 0 && humor >= 0 && !CALMO) b.parentNode.animate([{ scale: 1 }, { scale: 1.28, offset: 0.35 }, { scale: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
    humor = h;
    pinta(v);
  }
  let G = 1; // em tela grande, tudo cresce junto
  const R = () => $('#tela').getBoundingClientRect();
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType != 'mouse') return;
      const b = R();
      rato = [e.clientX - b.left, e.clientY - b.top];
      fora = rato[0] < 0 || rato[1] < 0 || rato[0] > b.width || rato[1] > b.height;
      sobreUI = !!e.target.closest?.('#contato,#cartaB');
      if (chegou) poeV();
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => (fora = true));
  addEventListener('pointerdown', (e) => e.pointerType != 'mouse' && (rato = null), { capture: true, passive: true });

  function area() {
    const b = R(),
      p = contato.getBoundingClientRect(),
      z = M.z;
    G = cel ? 1 : Math.max(1, z);
    caixa.style.setProperty('--g', G);
    atras.style.setProperty('--g', G);
    // contato pode estar entrando: usa a posição final dele, que não depende da animação
    ar = cel
      ? { x0: 16, y0: 18, x1: M.Wr - M.EW * z - 14, y1: Math.max(200, Math.min(p.top - b.top, M.Hr * 0.56) - 8) }
      : { x0: M.Wr * 0.5, y0: 34, x1: M.Wr - M.EW * z - 24, y1: M.Hr - M.TB * z - 16 };
  }
  const casaW = () => (cel ? [ar.x0 + (ar.x1 - ar.x0) * 0.34, ar.y0 + (ar.y1 - ar.y0) * 0.26] : [M.Wr * 0.62, M.Hr * 0.36]);
  const casaV = () => (cel ? [ar.x0 + (ar.x1 - ar.x0) * 0.68, ar.y0 + (ar.y1 - ar.y0) * (tg > 6.2 ? 0.22 : 0.5)] : [M.Wr * 0.76, M.Hr * 0.5]);
  const onde = () => (rato && !fora ? rato : dedo || (rato && [lim(rato[0], 8, M.Wr - 30), lim(rato[1], 8, M.Hr - 30)]) || (ar || area(), casaV()));
  const TC2 = [-19, 20]; // o copo fica à esquerda da ponta, como coisa que se arrasta
  const chaoCopo = (i) => {
    const q = cel ? [ar.x0 + (ar.x1 - ar.x0) * (0.5 + i * 0.13), ar.y1 - 34] : [M.gx * M.z + i * 44 * G, M.gy * M.z - 8];
    return [q[0], q[1] + chao];
  };

  function escreve(c, s) {
    if (c.quer === s) return;
    c.quer = s;
    c.n = 0;
    if (!s) c.diz = '';
    if (CALMO) c.diz = s;
    pinta(c);
  }
  function pinta(c) {
    c.m.textContent = c.diz;
    c.e.classList.toggle('fala', !!c.quer);
    c.e.classList.toggle('digita', c.diz.length < c.quer.length);
    c.larg = c.et.offsetWidth;
    c.alt = c.et.offsetHeight;
  }
  function digita(c, dt) {
    if (c.diz.length >= c.quer.length) return;
    c.n += dt * 26;
    const s = c.quer.slice(0, Math.floor(c.n));
    if (s != c.diz) {
      c.diz = s;
      pinta(c);
    }
  }
  const mola = (c, tx, ty, wx, wy, z, dt) => {
    for (let i = 0; i < 3; i++) {
      const d = dt / 3;
      c.vx += ((tx - c.x) * wx * wx - 2 * z * wx * c.vx) * d;
      c.vy += ((ty - c.y) * wy * wy - 2 * z * wy * c.vy) * d;
      c.x += c.vx * d;
      c.y += c.vy * d;
    }
  };
  // a etiqueta fica à direita, embaixo da ponta; se não couber, encosta na borda. gi: a seta vira de ponta para baixo
  function poe(c, x, y, gi = 0) {
    const lx = Math.min(mix(17, 24, gi) * G, (cel ? M.Wr - M.EW * M.z - 9 : M.Wr - 12) - x - c.larg),
      ly = gi ? mix(25 * G, -c.alt * 0.5 - 17 * G, gi) : y + 25 * G + c.alt > M.Hr - 6 ? -c.alt - 8 : 25 * G;
    if (c.gi !== gi) c.s.style.rotate = (c.gi = gi) ? `${(-135 * gi).toFixed(1)}deg` : '';
    c.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    c.et.style.translate = `${lx.toFixed(1)}px ${ly}px`;
  }
  function poeV() {
    const p = onde();
    if (rato) [v.x, v.y] = p;
    v.e.classList.toggle('mouse', !!rato && !fora);
    caixa.classList.toggle('ui', !!rato && sobreUI);
    atras.classList.toggle('sob', sobreUI);
    const p1 = pulo();
    poe(v, v.x, v.y - p1);
    const g1 = p1 && fo > 1 ? Math.sin((fe / PU) * Math.PI) * 9 : 0;
    if (g1 || v.gir) {
      v.gir = g1;
      v.s.style.transform = g1 ? `rotate(${(g1 * 1.5).toFixed(1)}deg)` : '';
      v.et.style.rotate = g1 ? `${g1.toFixed(1)}deg` : '';
    }
  }
  // um ponto livre para o Wyll passear, longe de quem visita
  function passeia() {
    for (let i = 0; i < 12; i++) {
      const p = [mix(ar.x0 + 20, ar.x1 - (cel ? 90 : 170), Math.random()), mix(ar.y0 + 20, ar.y1 - (cel ? 110 : 190), Math.random())];
      if (Math.hypot(p[0] - v.x, p[1] - v.y) > (cel ? 90 : 160 * G)) return p;
    }
    return casaW();
  }

  /* primeira tela: o Wyll avisa que vai buscar um café e desce antes. A conversa continua na bandeja (recado.js).
     Quando a pessoa volta ao início, a setinha sai de lá pulando e avisa de novo. */
  const Me = { on: false, t: 0, foi: false, d: 0, gi: 0, x: 0, y: 0, vez: 0, longe: false, quieto: 0 };
  function some() {
    Me.on = false;
    w.s.style.transform = '';
    w.quer = w.diz = '';
    pinta(w);
    caixa.classList.remove('mesa');
    caixa.style.clipPath = '';
    caixa.hidden = true;
  }
  function mesa(dt) {
    if (S > 0.6) Me.longe = true;
    if (Me.foi) {
      Me.quieto = Me.longe && S < 0.02 && Alvo == 0 && aberto < 0 && !Carta.aberta ? Me.quieto + dt : 0;
      if (Me.quieto < 0.7) return false;
      Me.foi = Me.longe = false;
      Me.quieto = 0;
      Recado.de_novo();
    }
    // quem chega por um endereço direto não passa pela primeira tela
    if (S > 0.8 || (!Me.on && Alvo > 0.5)) {
      Me.foi = true;
      if (Me.on) some();
      return false;
    }
    if (liga <= 1.5 && !CALMO) return false;
    dt = Math.min(dt, 0.05);
    const z = M.z,
      baixa = cel && M.A < 660,
      hx = (cel ? 26 : M.W * 0.6) * z,
      hy = (cel ? M.A - (baixa ? 82 : 112) : M.A * 0.5) * z,
      chao = (M.A + 60) * z,
      volta = Me.vez > 0 && !CALMO,
      TE = volta ? 1.25 : 0.7, // quanto dura a chegada
      deX = cel ? hx + 96 * z : Recado.alvo() * z;
    if (!Me.on) {
      Me.on = true;
      Me.t = Me.gi = Me.d = 0;
      G = cel ? 1 : Math.max(1, z);
      caixa.style.setProperty('--g', G);
      caixa.hidden = false;
      caixa.style.opacity = 1;
      caixa.classList.add('mesa');
      caixa.style.clipPath = `inset(0 0 ${(M.TB * z).toFixed(1)}px 0)`;
      v.e.classList.remove('on');
      w.x = volta ? deX : hx + (cel ? 200 : 260) * z;
      w.y = volta ? chao : -60;
      w.vx = w.vy = 0;
      if (CALMO) [w.x, w.y] = [hx, hy];
      pinta(w);
    }
    rel += dt;
    Me.t += dt;
    const vai = Me.d > 0 || Me.t > TE + 4.2 || Alvo > 0.5 || S > 0.1;
    let gi = 0,
      tomba = 0;
    if (vai && CALMO) {
      Me.foi = true;
      Me.vez++;
      some();
      return false;
    }
    if (vai) {
      // toma impulso e mergulha: no computador, para dentro da bandeja
      if (!Me.d) [Me.x, Me.y] = [w.x, w.y];
      Me.d += dt / (cel ? 0.5 : 0.66);
      const q = lim(Me.d);
      gi = 1;
      w.x = mix(Me.x, cel ? hx : Recado.alvo() * z, io(q));
      w.y = mix(Me.y, chao, q ** 2.6) - Math.sin(lim(q / 0.55) * Math.PI) * 26 * G;
      if (Me.d >= 1) {
        Me.foi = true;
        Me.vez++;
        some();
        gira();
        return false;
      }
    } else if (volta && Me.t < TE) {
      // três pulos, cada um mais baixo, até o lugar de sempre
      const q = Me.t / TE,
        n = Math.min(2, Math.floor(q * 3)),
        u = q * 3 - n,
        no = [0, 0.42, 0.76, 1];
      w.x = mix(deX, hx, mix(no[n], no[n + 1], u));
      w.y = mix((M.A + 26) * z, hy, mix([0, 0.5, 0.85, 1][n], [0, 0.5, 0.85, 1][n + 1], u)) - Math.sin(u * Math.PI) * [64, 46, 26][n] * G;
      tomba = Math.cos(u * Math.PI) * 16;
      w.vx = w.vy = 0;
    } else {
      if (Me.t > TE + 3) gi = 1;
      if (!CALMO) mola(w, hx + Math.sin(rel * 1.1) * 4, hy + Math.sin(rel * 1.6) * 3 + (gi ? (cel ? 26 : 22 * G) : 0), 6, 5, 1, dt);
    }
    Me.gi = CALMO ? 0 : Me.gi + (gi - Me.gi) * (1 - Math.exp(-(vai ? 26 : 9) * dt));
    if (Me.gi < 0.004) Me.gi = 0;
    escreve(w, vai ? w.quer : Me.t < TE + 0.1 && !CALMO ? '' : Me.t < TE + 2.8 ? t(E.m[0]) : '');
    digita(w, dt);
    // fala dando pulinhos
    const fa = !vai && !CALMO && Me.t > TE && Me.t < TE + 1.2 ? Math.abs(Math.sin(((Me.t - TE) / 0.4) * Math.PI)) * -9 * G * (1 - (Me.t - TE) / 1.2) : 0;
    poe(w, w.x, w.y + fa, Me.gi);
    w.s.style.transform = tomba ? `rotate(${tomba.toFixed(1)}deg)` : '';
    return true;
  }

  function anda(dt) {
    if (mesa(dt)) return;
    const al = pa(S, FIM - 0.75, FIM - 0.35);
    if (al <= 0) {
      if (!caixa.hidden) {
        caixa.hidden = true;
        document.body.classList.remove('multi');
        chegou = false;
      }
      return;
    }
    dt = Math.min(dt, 0.05);
    rel += dt;
    const novo = caixa.hidden;
    if (novo) caixa.hidden = false;
    if (novo || !ar || (arT += dt) > 1.2) {
      arT = 0;
      area();
    }
    caixa.style.opacity = al;
    chao = Gente.dy;
    const [hx, hy] = casaW();
    if (novo) {
      caixa.classList.remove('mesa');
      caixa.style.clipPath = '';
      w.x = hx;
      w.y = hy;
      w.vx = w.vy = 0;
      dedo = null;
      brinda = 9;
      bateu = true;
      humor = -1;
      nomeia(0);
      pinta(w);
      cp.forEach((c, i) => {
        c.d = null;
        [c.x, c.y] = chaoCopo(i);
      });
    }
    /* quem visita */
    const on = tg > 0.5 && Alvo == FIM;
    if (on != chegou) {
      chegou = on;
      document.body.classList.toggle('multi', on);
      if (on) {
        [v.x, v.y] = onde();
        v.vx = v.vy = 0;
        alegra();
      }
    }
    v.e.classList.toggle('on', on);
    if (on) {
      if (!rato) mola(v, ...onde(), 11, 9.5, 0.9, dt);
      poeV();
    }
    // "opa, achei você": o sorriso; o café na mão: o sorrisão, com pulos
    const hu = !on || tg < 1.35 ? 0 : tg > TC && tg < TC + 2.6 ? 2 : 1;
    if (on && hu != humor) {
      if (hu == 1 && humor == 0) alegra();
      nomeia(hu);
    }
    /* de quem é cada copo */
    if (tg < 2.4) cp[0].d = cp[1].d = null;
    else if (tg < TC) cp[0].d = w;
    else if (cp[0].d != v) {
      cp[0].d = v;
      cp[0].vk = 7;
      alegra(2.1);
      if (!CALMO) {
        raio.style.transform = `translate(${v.x - 4 * G}px,${v.y - 8 * G}px) scale(${1.05 * G})`;
        raio.classList.remove('on');
        raio.getBoundingClientRect();
        raio.classList.add('on');
      }
    }
    if (tg > 4.5) cp[1].d = w;
    /* o Wyll */
    const perto = (dx, dy) => {
      // do lado de quem visita, sem sair da área livre
      let x = v.x + dx;
      if (x < ar.x0) x = v.x + (cel ? 60 : 130);
      return [lim(x, ar.x0, ar.x1 - 60), lim(v.y + dy, ar.y0, ar.y1 - 60)];
    };
    let q,
      f = cel ? 6.2 : 5.6,
      diz = '';
    if (tg <= 0.5) q = [hx, hy];
    else if (tg < 1.7) q = perto(cel ? -112 : -150 * G, cel ? -104 : -74 * G);
    else if (tg < 2.4) q = [chaoCopo(0)[0] - TC2[0] * G, chaoCopo(0)[1] - (TC2[1] + 20) * G];
    else if (tg < 3.95) q = v.y - 122 * G > ar.y0 ? [Math.min(v.x - 18, ar.x1 + (cel ? 5 : 20) - w.larg - 17 * G), v.y - 122 * G] : perto(-(w.larg + 46 * G), -6); // chega por cima, sem tapar o nome
    else if (tg < 4.5) q = [chaoCopo(1)[0] - TC2[0] * G, chaoCopo(1)[1] - (TC2[1] + 20) * G];
    else if (tg < 6.7) q = perto(cel ? -112 : -128 * G, cel ? -56 : -30 * G);
    else if (tg < 10.6) {
      // mostra a carta na grama
      const e = cartaB.getBoundingClientRect(),
        b = R();
      q = [e.right - b.left + (cel ? 28 : 34 * G), e.top - b.top + (cel ? 6 : 10)];
      f = 4.6;
    } else {
      f = 2.6;
      vagueia -= dt;
      if (vagueia <= 0 || !ponto) {
        vagueia = 3 + Math.random() * 3.5;
        ponto = passeia();
      }
      q = ponto;
    }
    if (toque > 0 && tg > TC + 1) {
      toque -= dt;
      q = [w.x, w.y];
      f = 5;
      if (brinda > 1.3 && toque > 1.7) brinda = 0;
    }
    if (tg > 0.6 && tg < 2.35) diz = t(E.m[5]);
    else if (tg > 2.5 && tg < 3.85) diz = t(E.m[6]);
    else if (tg > 7 && tg < 10.4) diz = t(E.m[7]);
    if (tg > 4.95 && tg < 5.1 && brinda > 1.3) brinda = 0;
    if (CALMO) {
      w.x = hx;
      w.y = hy;
    } else {
      // x e y com pressas diferentes: a mão faz curva, não linha reta
      if (tg >= 2.4 && tg < TC) f = 5 + 9 * pa(tg, 2.4, TC);
      mola(w, q[0] + Math.sin(rel * 1.3) * 5, q[1] + Math.sin(rel * 1.7 + 1) * 4 + (tg < 0.5 ? chao : 0), f, f * 0.82, 1, dt);
    }
    escreve(w, diz);
    digita(w, dt);
    poe(w, w.x, w.y);
    /* os copos: andam com quem segura, balançam, e se encontram no brinde */
    brinda += dt;
    const nb = brinda < 1.05 && !(rato && sobreUI),
      up = nb ? io(pa(brinda, 0, 0.36)) * (1 - io(pa(brinda, 0.72, 1.05))) : 0,
      mx0 = (w.x + v.x) / 2 + (cel ? -8 : -14 * G),
      my0 = Math.max(cel ? 66 : 84 * G, Math.min(w.y, v.y) - (cel ? 22 : 34 * G)),
      jun = nb ? pa(brinda, 0.3, 0.42, (k) => k * k) * (1 - pa(brinda, 0.5, 0.72)) : 0,
      esq = w.x < v.x ? -1 : 1;
    if (nb && !bateu && brinda > 0.42) {
      bateu = true;
      tim.style.transform = `translate(${mx0}px,${my0 - 22 * G}px)`;
      tim.classList.remove('on');
      tim.getBoundingClientRect();
      tim.classList.add('on');
    }
    if (brinda < 0.1) bateu = false;
    if (nb && brinda < 0.06) alegra();
    fe += dt;
    cp.forEach((c, i) => {
      const o = c.d,
        r = o ? [o.x + TC2[0] * G, o.y + (TC2[1] + 22) * G - (o == v && !up ? pulo() : 0)] : chaoCopo(i),
        lado = (i == 1 ? 1 : -1) * esq,
        tx = mix(r[0], mx0 + lado * mix(46, cel ? 17 : 20, jun) * G, up),
        ty = mix(r[1], my0, up);
      if (CALMO || (o == v && rato && !up)) {
        // junto do mouse ele não pode ficar para trás
        const k = CALMO ? 1 : 1 - Math.exp(-34 * dt);
        c.vx = mix(c.vx, (tx - c.x) * 12, 0.5);
        c.x += (tx - c.x) * k;
        c.y += (ty - c.y) * k;
      } else if (!o && !up) {
        c.x = tx;
        c.y = ty;
        c.vx = c.vy = 0;
      } else mola(c, tx, ty, 19, 19, 0.72, dt);
      c.vk += ((1 - c.k) * 420 - c.vk * 17) * dt;
      c.k += c.vk * dt;
      const g = lim(c.vx * 0.028, -24, 24) * (1 - up) - lado * up * (12 + jun * 8);
      c.e.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px) rotate(${g.toFixed(1)}deg) scale(${(c.k * (1 + up * 0.18)).toFixed(3)})`;
      const tras = o == v && !!rato;
      if (tras != !!c.tras) (c.tras = tras) ? atras.append(c.e) : caixa.prepend(c.e);
      c.e.classList.toggle('chao', !o);
    });
  }
  return {
    dy: 0,
    anda,
    // onde a seta de pernas pula ao sair do elevador
    alvo: () => (ar || area(), onde()),
    vai(x, y) {
      const b = R();
      ar || area();
      dedo = [lim(x - b.left, 12, M.Wr - M.EW * M.z - 34), lim(y - b.top, 12, ar.y1 - 24)];
    },
    caixaW: () => [((w.x - 40) / M.Wr) * M.W, ((w.y - 12) / M.Hr) * M.H, 96 / M.z, 84 / M.z],
    idioma() {
      if (!caixa.hidden) {
        const h = Math.max(0, humor);
        humor = -1;
        nomeia(h);
      }
    },
    refaz() {
      ar = null;
      if (Me.on) caixa.style.clipPath = `inset(0 0 ${(M.TB * M.z).toFixed(1)}px 0)`;
    },
    get mesa() {
      return Me;
    },
    w,
    v,
    cp,
  };
})();
