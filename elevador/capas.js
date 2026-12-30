/* As capas dos projetos, as mesmas do outro portfólio, tocando dentro das janelas com o tom da época. */
window.Capas = (g, P) => {
  const C = {};
  const FILTRO = { 1: [1, 15], 2: [0.55, 30], 3: [0.25, 0] }; // quanto envelhece, quantos tons
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // imagem parada: a primeira coisa que aparece, e a única em três projetos
  function carrega(p) {
    const c = (C[p.id] ??= { k: 0 });
    return (c.pede ??= new Promise((r) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = async () => {
        try {
          await i.decode();
        } catch {}
        c.a = i.width / i.height;
        c.t = g.tex(i, 1);
        r(c);
      };
      i.onerror = () => r(null);
      i.src = `../capas/${p.id}-${p.vd ? 1024 : 640}.webp`;
    }));
  }
  function video(p) {
    const c = C[p.id];
    if (!p.vd || !c || c.v) return;
    const v = (c.v = document.createElement('video'));
    v.crossOrigin = 'anonymous'; // dentro de uma moldura isolada o quadro só entra na tela assim
    v.muted = v.loop = v.playsInline = true;
    v.setAttribute('muted', '');
    v.preload = 'auto';
    v.src = `../capas/${p.id}.mp4`;
    const novo = () => {
      c.novo = 1;
      v.requestVideoFrameCallback?.(novo);
    };
    v.requestVideoFrameCallback ? v.requestVideoFrameCallback(novo) : v.addEventListener('timeupdate', () => (c.novo = 1));
  }
  // só o andar em que se está toca
  function toca(p, on) {
    const c = C[p.id];
    if (!c || on == !!c.on) return;
    c.on = on;
    if (on) video(p);
    if (!c.v) return;
    if (on) c.v.play().catch(() => (c.on = false));
    else c.v.pause();
  }
  /* a tira do celular: as telas do projeto, inteiras, passando por baixo da capa */
  function tira(p) {
    const c = C[p.id];
    if (!c || c.ti || !MESA[p.id].t) return;
    c.ti = 1;
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => i.decode().catch(() => 0).then(() => (c.tt = g.tex(i, 1)));
    i.src = `i/t-${p.id}.webp`;
  }
  // desenha em r, cobrindo tudo; cy diz que altura da imagem fica no centro
  function desenha(p, r, { al = 1, mu = 1, zoom = 1, dt = 0, cy = 0.5, pt = 2, inteira = 0, quieto = false }) {
    const c = C[p.id];
    if (!c?.t) return g.cor(g.ret(r.x, r.y, r.w, r.h), [0.08, 0.09, 0.12], al);
    const [an, n] = FILTRO[p.e];
    if (inteira) {
      const w = Math.min(r.w, r.h * c.a);
      r = { x: r.x + (r.w - w) / 2, y: r.y + (r.h - w / c.a) / 2, w, h: w / c.a };
    }
    const uv = (a) => {
      const q = r.w / r.h,
        w = Math.min(1, q / a) / zoom,
        h = Math.min(1, a / q) / zoom,
        y = lim(cy, h / 2, 1 - h / 2);
      return [0.5 - w / 2, y - h / 2, 0.5 + w / 2, y + h / 2];
    };
    const q = g.ret(r.x, r.y, r.w, r.h),
      v = c.v;
    if (v && v.readyState >= 2 && c.on && !quieto && (c.novo || !c.tv)) {
      c.novo = 0;
      try {
        c.tv = g.tex(v, 0, c.tv);
        c.av = v.videoWidth / v.videoHeight;
      } catch {
        // sem licença para ler o vídeo, fica a imagem parada
        p.vd = 0;
        v.pause();
        c.tv = c.v = null;
        c.k = 0;
      }
    }
    c.k = lim(c.k + (c.tv ? dt * 2.4 : 0));
    if (c.k < 1) g.capa(c.t, q, uv(c.a), al, mu, an, n, pt);
    if (c.tv) g.capa(c.tv, q, uv(c.av), al * c.k, mu, an, n, pt);
  }
  function passa(p, r, x, al, mu, pt) {
    const c = C[p.id];
    if (!c?.tt) return;
    const [W, m] = MESA[p.id].t,
      [an, n] = FILTRO[p.e],
      s = r.h / 440,
      vao = 6,
      tot = W * s + vao * m.length;
    let q = r.x - (x % tot);
    for (let i = 0; q < r.x + r.w; i++) {
      const [a, w] = m[i % m.length];
      if (q + w * s > r.x) g.capa(c.tt, g.ret(q, r.y, w * s, r.h), [a / W, 0, (a + w) / W, 1], al, mu, an, n, pt);
      q += w * s + vao;
    }
  }
  return { carrega, toca, tira, desenha, passa, tem: (p) => !!C[p.id]?.t, C };
};
