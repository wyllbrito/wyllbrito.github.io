/* A abertura de cada projeto: a mesa com todas as telas, a janela com os botões de verdade e a conversa com a casa (idioma, voltar, ir para outro projeto). */
(() => {
  const raiz = document.documentElement,
    B = window.ABERTURA,
    ab = document.getElementById('ab'),
    [quadro, cv] = ab.querySelectorAll('canvas'),
    bt = ab.querySelector('.bt'),
    sec = document.getElementById('abertura'),
    { janela } = Pincel;
  const CALMO = matchMedia('(prefers-reduced-motion:reduce)').matches,
    lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    mix = (a, b, k) => a + (b - a) * k,
    io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2),
    en = () => raiz.lang.startsWith('en');
  const casa = parent != window ? parent : null,
    diz = (m) => casa?.postMessage({ casa: m.casa || m, id: m.id }, '*');

  /* ---------- a mesa: todas as telas do projeto, inteiras, como num arquivo aberto ---------- */
  const x = cv.getContext('2d'),
    { q: Q, v: VIS } = MESA[B.id],
    VAO = 12,
    FUNDO = { 1: '#d9dadd', 2: '#dbe5f0', 3: '#eff0f3', 4: '#1b2550' }[B.e];
  const AT = new Image(); // todas em miniatura
  AT.src = '../i/m-' + B.id + '.webp';
  const cheias = new Map(); // as que já foram vistas de perto, em tamanho real
  const cheia = (i) => {
    let c = cheias.get(i);
    if (!c) {
      c = { k: 0, im: new Image() };
      c.im.onload = () => {
        const p = () => ((c.ok = 1), acorda());
        c.im.decode ? c.im.decode().then(p, p) : p();
      };
      c.im.src = '../' + Q[i][5];
      cheias.set(i, c);
      // guarda só as últimas
      if (cheias.size > 9) for (const k of cheias.keys()) if (k && k != i && k != foco) return cheias.delete(k), c;
    }
    return c;
  };
  let vid = null;
  if (B.vd) {
    vid = document.createElement('video');
    vid.crossOrigin = 'anonymous';
    vid.muted = vid.loop = vid.playsInline = true;
    vid.setAttribute('muted', '');
    vid.preload = 'auto';
    vid.src = `../capas/${B.id}.mp4`;
  }
  let v = null, // a janela
    W = 1,
    H = 1,
    F = [], // onde cada tela fica na mesa
    MW = 1000,
    MH = 1000,
    cam = null,
    de = null,
    para = null,
    kc = 1,
    tc = 1,
    foco = 0, // tela em que a câmera está; -1 é a mesa toda
    sobre = -1,
    manda = 0, // quem está no comando: 0 a visita guiada, senão a pessoa até este instante
    passoV = 0,
    espera = 0,
    t = 0,
    ult = 0,
    raf = 0,
    visto = true,
    comecou = false,
    max = false;
  const wy = { x: 0, y: 0, vx: 0, vy: 0, al: 0, tx: 0, ty: 0, cl: 0 };

  // fileiras justificadas: a mesa inteira fica com a forma da janela
  function arruma() {
    const a = W / H;
    const tenta = (h) => {
      const fs = [];
      let f = [],
        l = 0;
      Q.forEach((q, i) => {
        const w = q[4] * h;
        if (f.length && l + w + VAO * f.length > MW * 1.04) {
          fs.push([f, l]);
          f = [];
          l = 0;
        }
        f.push(i);
        l += w;
      });
      fs.push([f, l]);
      let y = 0;
      const r = [];
      fs.forEach(([f, l], n) => {
        const u = n == fs.length - 1 && l + VAO * f.length < MW * 0.8,
          e = u ? 1 : (MW - VAO * (f.length - 1)) / l,
          hh = h * e;
        let xx = u ? (MW - l - VAO * (f.length - 1)) / 2 : 0;
        for (const i of f) {
          const w = Q[i][4] * hh;
          r[i] = [xx, y, w, hh];
          xx += w + VAO;
        }
        y += hh + VAO;
      });
      return [r, y - VAO];
    };
    let m = null;
    for (let h = 34; h < 420; h += 2) {
      const [r, y] = tenta(h),
        d = Math.abs(Math.log(MW / y / a));
      if (!m || d < m[2]) m = [r, y, d];
    }
    [F, MH] = m;
  }
  const veTudo = () => {
    const m = Math.min(W, H) * 0.045,
      s = Math.min((W - 2 * m) / MW, (H - 2 * m) / MH);
    return [MW / 2, MH / 2, s];
  };
  const veTela = (i, enche) => {
    const [a, b, w, h] = F[i],
      m = Math.min(W, H) * (max ? 0.035 : 0.05);
    return [a + w / 2, b + h / 2, enche ? Math.max(W / w, H / h) : Math.min((W - 2 * m) / w, (H - 2 * m) / h)];
  };
  // a câmera se aproxima em linha reta, com a escala crescendo por igual
  function vaiPara(i, dur) {
    foco = i;
    de = cam;
    para = i < 0 ? veTudo() : veTela(i);
    kc = 0;
    tc = CALMO ? 0.001 : dur;
    if (i >= 0) cheia(i);
    acorda();
  }
  function camera(dt) {
    if (kc >= 1) return;
    kc = Math.min(1, kc + dt / tc);
    const e = io(kc),
      [x0, y0, s0] = de,
      [x1, y1, s1] = para,
      longe = Math.hypot(x1 - x0, y1 - y0) * Math.min(s0, s1) > W * 0.6 && Math.abs(Math.log(s1 / s0)) < 0.5,
      s = Math.exp(mix(Math.log(s0), Math.log(s1), e)) * (longe ? 1 - 0.42 * Math.sin(Math.PI * e) : 1),
      r = 1 / s0 - 1 / s1,
      u = longe || Math.abs(r) < 1e-4 ? e : (1 / s0 - 1 / s) / r;
    cam = [mix(x0, x1, u), mix(y0, y1, u), s];
    if (kc == 1) cam = para;
  }
  const tela = (px, py) => [(px - cam[0]) * cam[2] + W / 2, (py - cam[1]) * cam[2] + H / 2];
  const embaixo = (px, py) => {
    const a = (px - W / 2) / cam[2] + cam[0],
      b = (py - H / 2) / cam[2] + cam[1];
    return F.findIndex(([x, y, w, h]) => a >= x && a <= x + w && b >= y && b <= y + h);
  };
  const VERDE = '#2f7d35',
    LARANJA = '#d9480f',
    SETA = new Path2D('M4.2 4.2 12.1 27.2q.9 2.3 1.9 0l3.7-8.3q.4-.9 1.3-1.3l8.3-3.7q2.3-1 0-1.9z');
  function contorno(i, c, g) {
    const [a, b, w, h] = F[i],
      [px, py] = tela(a, b);
    x.strokeStyle = c;
    x.lineWidth = g;
    x.strokeRect(px - g / 2, py - g / 2, w * cam[2] + g, h * cam[2] + g);
  }
  function pinta(dt) {
    if (!v || !cam) return;
    t += dt;
    camera(dt);
    const d = cv.width / W;
    x.setTransform(d, 0, 0, d, 0, 0);
    x.imageSmoothingQuality = 'high';
    x.fillStyle = FUNDO;
    x.fillRect(0, 0, W, H);
    let mexe = kc < 1;
    F.forEach(([a, b, w, h], i) => {
      const [px, py] = tela(a, b),
        pw = w * cam[2],
        ph = h * cam[2];
      if (px > W || py > H || px + pw < 0 || py + ph < 0) return;
      const q = Q[i],
        c = cheias.get(i),
        perto = pw * d > q[2] * 1.15;
      if (perto && (i == foco || i == sobre || i == 0 || kc >= 1)) cheia(i);
      if (!(c?.ok && c.k >= 1)) {
        if (AT.complete && AT.width) x.drawImage(AT, q[0], q[1], q[2], q[3], px, py, pw, ph);
        else {
          x.fillStyle = '#fff';
          x.fillRect(px, py, pw, ph);
        }
      }
      if (c?.ok && perto) {
        c.k = Math.min(1, c.k + dt / 0.22);
        if (c.k < 1) mexe = true;
        x.globalAlpha = c.k;
        x.drawImage(c.im, px, py, pw, ph);
        x.globalAlpha = 1;
      } else if (c?.ok) {
        c.k = 1;
        x.drawImage(c.im, px, py, pw, ph);
      }
      if (i == 0 && vid && vid.readyState >= 2 && comecou) x.drawImage(vid, px, py, pw, ph);
    });
    if (sobre >= 0 && sobre != foco) contorno(sobre, LARANJA, 2.5);
    // o cursor de quem fez, que mostra as telas
    const alvoA = guia() ? 1 : 0;
    wy.al += (alvoA - wy.al) * (1 - Math.exp(-9 * dt));
    if (wy.al > 0.02) {
      const f = 5.2;
      for (let i = 0; i < 3; i++) {
        const h = dt / 3;
        wy.vx += ((wy.tx - wy.x) * f * f - 2 * f * wy.vx) * h;
        wy.vy += ((wy.ty - wy.y) * f * f - 2 * f * wy.vy) * h;
        wy.x += wy.vx * h;
        wy.y += wy.vy * h;
      }
      wy.cl = Math.max(0, wy.cl - dt * 4);
      if (wy.sel != null && wy.sel >= 0 && (kc < 1 || foco < 0)) contorno(wy.sel, VERDE, 2.5);
      const [px, py] = [wy.x + Math.sin(t * 1.3) * 4, wy.y + Math.sin(t * 1.7) * 3],
        e = 1 - Math.sin(wy.cl * Math.PI) * 0.16;
      x.save();
      x.globalAlpha = wy.al;
      x.translate(px, py);
      x.scale(e, e);
      x.translate(-4.7, -4.7);
      x.scale(1.08, 1.08);
      x.shadowColor = '#0006';
      x.shadowBlur = 5 * d;
      x.shadowOffsetY = 2 * d;
      x.lineJoin = 'round';
      x.lineWidth = 2.6;
      x.strokeStyle = '#fff';
      x.stroke(SETA);
      x.shadowColor = 'transparent';
      x.fillStyle = VERDE;
      x.fill(SETA);
      const fz = '520 15.5px G,system-ui,sans-serif',
        dito = wy.diz ? wy.diz.slice(0, Math.max(0, Math.floor((t - wy.td) / 0.028))) : '';
      x.font = fz;
      const l = dito ? x.measureText(dito).width + 28 : ((x.font = '600 14px G,system-ui,sans-serif'), x.measureText('wyll').width + 18),
        lx = Math.min(21, (W - 12 - px) / e / 1.08 + 4.7 - l);
      x.beginPath();
      x.roundRect(lx, 25, l, dito ? 48 : 25, dito ? [4, 17, 17, 17] : [4, 11, 11, 11]);
      x.fill();
      x.fillStyle = dito ? '#ffffffd9' : '#fff';
      x.font = dito ? '600 12.5px G,system-ui,sans-serif' : '600 14px G,system-ui,sans-serif';
      x.fillText('wyll', lx + (dito ? 14 : 9), dito ? 42.5 : 42.4);
      if (dito) {
        x.fillStyle = '#fff';
        x.font = fz;
        x.fillText(dito, lx + 14, 62);
      }
      x.restore();
    }
    return mexe;
  }
  let volta = 0;
  const fala = (s) => ((wy.diz = s), (wy.td = t + 0.35));
  const guia = () => comecou && !manda && !CALMO && !max;
  /* a visita: abre na capa, mostra a mesa toda e passa pelas telas, uma por vez */
  function visita(dt) {
    if (manda && performance.now() > manda && !max && sobre < 0) {
      manda = 0;
      espera = 0.4;
      passoV = 0;
      wy.sel = null;
    }
    if (!guia() || kc < 1 || (espera -= dt) > 0) return;
    if (passoV == 0) {
      vaiPara(-1, 1.5);
      wy.tx = W * 0.62;
      wy.ty = H * 0.6;
      wy.sel = null;
      espera = volta ? 1.7 : 3.4;
      passoV = 1;
      fala(volta++ ? '' : en() ? `the whole project, ${B.img} screens` : `o projeto inteiro, ${B.img} telas`);
      return;
    }
    // de dois em dois tempos: aponta, clica
    const n = passoV - 1,
      i = VIS[n >> 1];
    if (n >= VIS.length * 2) {
      passoV = 0;
      espera = 0;
      return;
    }
    const alvo = foco < 0 ? tela(F[i][0] + F[i][2] * 0.55, F[i][1] + F[i][3] * 0.6) : [W * 0.66, H * 0.68];
    if (n % 2 == 0) {
      wy.tx = lim(alvo[0], 20, W - 70);
      wy.ty = lim(alvo[1], 20, H - 60);
      wy.sel = i;
      espera = foco < 0 ? 0.75 : 0.1;
      cheia(i);
      if (volta == 1 && !n) fala(en() ? 'each one opens up close' : 'cada uma abre de perto'), (espera = 1.7);
      if (n == 4) fala('');
    } else {
      wy.cl = 1;
      vaiPara(i, foco < 0 ? 1.25 : 1.35);
      wy.tx = W * (0.6 + 0.2 * Math.sin(i * 2.3));
      wy.ty = H * (0.62 + 0.14 * Math.cos(i * 1.7));
      espera = 2.6;
    }
    passoV++;
  }
  function anda(n) {
    raf = visto && !document.hidden ? requestAnimationFrame(anda) : 0;
    if (n - ult < 22) return;
    const dt = Math.min(0.05, (n - ult) / 1000);
    ult = n;
    visita(dt);
    pinta(dt);
    const toca = comecou && visto && !CALMO && F[0] && F[0][2] * cam[2] > 40;
    if (vid) toca ? vid.paused && vid.play().catch(() => (vid = null)) : vid.paused || vid.pause();
  }
  const acorda = () => {
    if (!raf && v) {
      ult = performance.now();
      raf = requestAnimationFrame(anda);
    }
  };
  function mede() {
    const w = ab.clientWidth,
      h = ab.clientHeight,
      dp = Math.min(devicePixelRatio || 1, 2.5),
      m = 40;
    quadro.width = (w + 2 * m) * dp;
    quadro.height = (h + 2 * m) * dp;
    quadro.style.cssText = `left:${-m}px;top:${-m}px;width:${w + 2 * m}px;height:${h + 2 * m}px`;
    const y = quadro.getContext('2d');
    y.scale(dp, dp);
    y.lineJoin = 'round';
    const pe = [...sec.querySelectorAll('.tags span')].map((e) => e.textContent.trim()),
      dedo = innerWidth < 900;
    v = janela(y, m, m, w, h, B.e, { titulo: B.f, pe: [(dedo ? pe.slice(0, 1) : pe).join(', '), B.ano, `${B.img} ${en() ? 'images' : 'imagens'}`, `${B.min} min${dedo ? '' : en() ? ' read' : ' de leitura'}`], dedo });
    W = v.w;
    H = v.h;
    const q = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * q);
    cv.height = Math.round(H * q);
    cv.style.cssText = `left:${v.x - m}px;top:${v.y - m}px;width:${W}px;height:${H}px;border-radius:${v.r || 0}px`;
    // os três botões da janela, sobre os desenhados
    ['a', 'b', 'c'].forEach((k, i) => {
      const [a, b, l, r] = v.bt[k],
        g = dedo ? [2, 10] : [1, 5];
      bt.children[i].style.cssText = `left:${a - m - g[0]}px;top:${b - m - g[1]}px;width:${l + g[0] * 2}px;height:${r + g[1] * 2}px;border-radius:${B.e == 2 ? 99 : 4}px`;
    });
    const T = en() ? ['Minimize', max ? 'Restore' : 'Maximize', 'Close'] : ['Minimizar', max ? 'Restaurar' : 'Maximizar', 'Fechar'];
    T.forEach((s, i) => ((bt.children[i].title = s), bt.children[i].setAttribute('aria-label', s)));
    arruma();
    para = foco < 0 ? veTudo() : veTela(foco, !comecou);
    cam = para;
    kc = 1;
    wy.x = lim(wy.x || W * 0.7, 0, W - 60);
    wy.y = lim(wy.y || H * 0.7, 0, H - 40);
    pinta(0);
  }
  new IntersectionObserver(([e]) => {
    visto = e.isIntersecting;
    visto ? acorda() : vid?.pause();
  }).observe(ab);
  document.addEventListener('visibilitychange', () => document.hidden || acorda());

  /* a pessoa: passar o mouse destaca, clicar aproxima, clicar de novo volta */
  const local = (e) => {
    const b = cv.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H];
  };
  const minha = (s) => ((wy.diz = ''), (manda = performance.now() + s * 1000));
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerType != 'mouse' || !comecou) return;
    sobre = embaixo(...local(e));
    cv.style.cursor = foco >= 0 && sobre == foco ? 'zoom-out' : sobre >= 0 ? 'zoom-in' : 'default';
    if (foco < 0 || manda) minha(3.5);
    acorda();
  });
  cv.addEventListener('pointerleave', () => (sobre = -1));
  cv.addEventListener('click', (e) => {
    if (!comecou) return;
    const i = embaixo(...local(e));
    if (i < 0 || i == foco) vaiPara(-1, 0.55);
    else vaiPara(i, 0.6);
    if (e.pointerType != 'mouse') sobre = -1;
    minha(i < 0 || i == foco ? 6 : 12);
  });
  const vizinha = (d) => {
    vaiPara(foco < 0 ? (d > 0 ? 0 : Q.length - 1) : (foco + d + Q.length) % Q.length, 0.5);
    minha(12);
  };

  /* ---------- botões da janela ---------- */
  function maxima() {
    const a = ab.getBoundingClientRect();
    max = !max;
    raiz.classList.toggle('ab-max', max);
    if (max && foco < 0) foco = 0;
    if (!max) minha(2);
    sobre = -1;
    mede();
    const b = ab.getBoundingClientRect();
    ab.style.transformOrigin = '0 0';
    if (!CALMO) ab.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.9,.2,1)' });
    acorda();
  }
  const guarda = () => {
    if (max) maxima();
    casa ? diz('guarda') : (location.href = '../index.html');
  };
  bt.children[0].onclick = bt.children[2].onclick = guarda;
  bt.children[1].onclick = maxima;
  let wa = 0,
    wt = 0;
  addEventListener(
    'wheel',
    (e) => {
      if (!max || e.ctrlKey) return;
      e.preventDefault();
      const n = e.timeStamp;
      if (n - wt < 420) return;
      wa = n - wt > 700 ? e.deltaY : wa + e.deltaY;
      if (Math.abs(wa) < 18) return;
      wt = n;
      vizinha(Math.sign(wa));
      wa = 0;
    },
    { passive: false },
  );
  let dy = null;
  cv.addEventListener('touchstart', (e) => (dy = max ? [e.touches[0].clientX, e.touches[0].clientY] : null), { passive: true });
  cv.addEventListener('touchend', (e) => {
    if (!dy) return;
    const a = e.changedTouches[0].clientX - dy[0],
      b = e.changedTouches[0].clientY - dy[1],
      d = Math.abs(a) > Math.abs(b) ? a : b;
    if (Math.abs(d) > 36) {
      e.preventDefault();
      vizinha(-Math.sign(d));
    }
    dy = null;
  });
  addEventListener('keydown', (e) => {
    if (!max) return;
    const d = { ArrowRight: 1, ArrowDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (e.key == 'Escape') maxima();
    else if (d) vizinha(d);
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);

  let rz = 0,
    lw = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth == lw && innerWidth < 900 && !max) return;
    lw = innerWidth;
    clearTimeout(rz);
    rz = setTimeout(mede, 90);
  });
  new MutationObserver(() => setTimeout(mede, 30)).observe(raiz, { attributes: true, attributeFilter: ['lang'] });

  /* ---------- chegada e saída ----------
     A janela desliza de onde estava no monitor até aqui, e volta para lá. Só a posição e o tamanho mudam, nunca o desenho. */
  // onde a janela precisa estar para a imagem dela cobrir o retângulo r
  function sobreRet(r) {
    const b = cv.getBoundingClientRect(),
      a = ab.getBoundingClientRect(),
      s = r[2] / b.width;
    ab.style.transformOrigin = `${b.left - a.left}px ${b.top - a.top}px`;
    const dy = innerWidth < 900 ? 0 : (r[3] - b.height * s) / 2;
    return `translate(${r[0] - b.left}px,${r[1] + dy - b.top}px) scale(${s})`;
  }
  let foi = false;
  function entra(de) {
    if (foi) return;
    foi = true;
    const fim = () => raiz.classList.remove('ab-cheio', 'ab-vai');
    comecou = true;
    espera = casa && !CALMO ? 2.3 : 1.2;
    if (CALMO) vaiPara(-1, 0.001);
    acorda();
    if (CALMO || !raiz.classList.contains('ab-cheio') || !v) return fim();
    if (de) ab.animate([{ transform: sobreRet(de) }, { transform: 'none' }], { duration: 640, delay: 60, fill: 'backwards', easing: 'cubic-bezier(.4,.04,.1,1)' });
    // dois quadros parada no ponto de partida, até a casa mostrar a página
    setTimeout(() => {
      raiz.classList.add('ab-vai');
      raiz.classList.remove('ab-cheio');
    }, 60);
    setTimeout(fim, 1300);
  }
  function sai(para) {
    vid?.pause();
    if (CALMO || !v) return;
    raiz.classList.add('ab-sai');
    // rolada para baixo, a janela já não está à vista: a página só se apaga
    if (scrollY < ab.offsetHeight * 0.6 && !max) ab.animate([{ transform: 'none' }, { transform: sobreRet(para) }], { duration: 400, fill: 'forwards', easing: 'cubic-bezier(.4,.04,.1,1)' });
  }
  addEventListener('message', (e) => {
    if (!casa || e.source != casa) return;
    if (e.data?.casa == 'sai') return sai(e.data.para);
    if (e.data?.casa != 'entra') return;
    if (vid && e.data.vt) vid.currentTime = e.data.vt; // a capa continua do ponto em que estava
    entra(e.data.de);
  });

  (async () => {
    const carregou = (i) => new Promise((r) => (i.complete ? r() : ((i.onload = r), (i.onerror = r))));
    const c = cheia(0);
    await Promise.race([Promise.all([document.fonts.load('600 15px G').catch(() => 0), carregou(AT), c.im.decode ? c.im.decode().catch(() => 0) : 0]), new Promise((r) => setTimeout(r, 3500))]);
    if (c.im.width) c.ok = c.k = 1;
    mede();
    acorda();
    diz({ casa: 'pronto', id: B.id });
    if (!casa) entra();
    else setTimeout(entra, 3000);
  })();
  window.Mesa = { get foco() { return foco; }, get F() { return F; }, get cam() { return cam; }, get max() { return max; }, tela, Q, get passo() { return passoV; } };

  /* ---------- na prévia o protótipo abre numa janela por cima, porque ali não existe outra aba ---------- */
  function totem(de) {
    const d = document.createElement('div');
    d.id = 'totem';
    d.innerHTML = `<div class="tt"><span>totem.exe</span><button type="button" aria-label="${en() ? 'Close the prototype' : 'Fechar o protótipo'}"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5l7 7m0-7l-7 7"/></svg></button></div><iframe title="${en() ? 'Prototype' : 'Protótipo'}" src="prototipo/index.html"></iframe>`;
    const fecha = () => {
      removeEventListener('keydown', tecla, true);
      d.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.97)' }], { duration: CALMO ? 1 : 180, fill: 'forwards' }).onfinish = () => {
        d.remove();
        de.focus({ preventScroll: true });
      };
    };
    const tecla = (e) => {
      if (e.key != 'Escape') return;
      e.stopImmediatePropagation();
      fecha();
    };
    addEventListener('keydown', tecla, true);
    d.querySelector('button').onclick = fecha;
    document.body.append(d);
    d.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: CALMO ? 1 : 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    d.querySelector('button').focus({ preventScroll: true });
  }

  /* ---------- links que saem da página ---------- */
  const base = new URL('..', location.href);
  addEventListener(
    'click',
    (e) => {
      const a = e.target.closest?.('a[href]');
      if (!a || e.defaultPrevented || !casa || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      if (B.mold && a.matches('.teste')) {
        e.preventDefault();
        return totem(a);
      }
      const u = new URL(a.href, location.href);
      if (u.origin != base.origin || !u.pathname.startsWith(base.pathname)) return;
      const c = u.pathname.slice(base.pathname.length),
        p = c.match(/^([\w-]+)\/(index\.html)?$/)?.[1];
      let m = null;
      if (c == '' || c == 'index.html') m = a.dataset.volta == 'inicio' ? 'inicio' : { '#about': 'sobre', '#contact': 'contato' }[u.hash] || 'volta';
      else if (p && p != B.id && p != 'sala') m = { casa: 'ir', id: p };
      if (!m) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      diz(m);
    },
    true,
  );
})();
