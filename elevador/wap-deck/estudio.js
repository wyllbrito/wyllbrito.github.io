// A cena 3D: o speaker visto de perto, os controles que respondem ao toque e a caixa que nasce da planificação.
import { cria, estudio, T, lim, entre, TAU } from './objeto.js';

const suave = (t) => {
    t = lim(t);
    return t * t * (3 - 2 * t);
  },
  rampa = (t, a, b) => suave((t - a) / (b - a)),
  volta = (t, a, b) => {
    const k = lim((t - a) / (b - a)) - 1;
    return 1 + 2.2 * k ** 3 + 1.2 * k * k;
  };
// x, y: onde o alvo cai na tela; ty: altura do alvo na peça; el: quanto a câmera olha de cima; k: tamanho de uma largura da base (na altura da janela, no computador; na largura, no celular)
// r: giro; s: corpo fora da base; b: botão solto; sep: anel e tecla separados; o: speaker; v: caixa; d: distância da câmera
const Z = { x: 0.5, y: 0.5, ty: 0.6, el: 0.24, k: 0.6, r: 0, s: 0, b: 0, sep: 0, o: 1, v: 0, c: 0, d: 1, px: 0 };
const PC = {
  botao: { x: 0.68, y: 0.53, el: 0.72, k: 2.35, sep: 1 },
  luz: { x: 0.65, y: 0.53, k: 0.6, r: -0.32, el: 0.2 },
  mic: { x: 0.65, y: 0.53, k: 0.6, r: Math.PI + 0.42, el: 0.2 },
  base: { x: 0.65, y: 0.565, ty: 0.72, k: 0.45, r: TAU - 0.26, el: 0.34, s: 0.36 },
  passivas: { x: 0.5, y: 0.535, k: 0.54, r: TAU + 0.5 },
  caixa: { x: 0.56, y: 0.54, ty: 0.66, el: 0.3, k: 0.42, v: 1, c: 1, d: 2.2, folha: { x: 0.5, y: 0.56, el: 0.04, k: 0.235 }, longe: 0.27 },
};
const CEL = {
  botao: { x: 0.5, y: 0.565, el: 0.72, k: 3, sep: 1 },
  luz: { x: 0.44, y: 0.55, k: 0.56, r: -0.32, el: 0.2 },
  mic: { x: 0.42, y: 0.56, k: 0.58, r: Math.PI + 0.42, el: 0.2 },
  base: { x: 0.44, y: 0.55, ty: 0.74, k: 0.46, r: TAU - 0.26, el: 0.34, s: 0.36 },
  passivas: { x: 0.5, y: 0.4, k: 0.35, r: TAU + 0.5 },
  caixa: { x: 0.5, y: 0.53, ty: 0.66, el: 0.3, k: 0.5, v: 1, c: 1, d: 2.2, folha: { x: 0.5, y: 0.53, el: 0.04, k: 0.19 }, longe: 0.37 },
};
// as lupas: ponto na peça, quantas vezes aumentam (no mesmo ângulo da câmera) e o lugar na tela; "corte" mostra os contatos por dentro; "so" é só o nome, ligado por um fio
const LENTES = {
  luz: [{ em: 'corpo', p: [0.2, 0.8, 0.27], z: 2.5, pc: [0.885, 0.38, 0.15], cel: [0.8, 0.385, 0.165] }],
  mic: [
    { em: 'corpo', p: [0, 0.735, -0.36], z: 3.6, pc: [0.885, 0.34, 0.165], cel: [0.79, 0.365, 0.18] },
    { em: 'base', p: [0, 0.105, -0.51], so: 1, pc: [0.83, 0.86], cel: [0.62, 0.8] },
  ],
  base: [{ em: 'base', p: [0, 0.155, 0.02], corte: 1, pc: [0.88, 0.44, 0.2], cel: [0.785, 0.385, 0.185] }],
};
// a caixa, em segundos: a planificação parada, a dobra, o speaker desce na caixa aberta, a tampa fecha e a frente aparece
const TEMPOS = [
    [0, 0],
    [0.9, 0],
    [2.4, 0.43],
    [3.55, 0.61],
    [4.7, 0.93],
    [5.2, 1],
  ],
  hora = (t) => {
    for (let i = 1; i < TEMPOS.length; i++)
      if (t < TEMPOS[i][0]) {
        const [a, x] = TEMPOS[i - 1],
          [b, y] = TEMPOS[i];
        return entre(x, y, lim((t - a) / (b - a)));
      }
    return 1;
  };
const CAMPOS = Object.keys(Z),
  D = 3.4,
  TAN = Math.tan((12 * Math.PI) / 180);

export async function monta(palco, marca, avisa) {
  const render = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  render.toneMapping = T.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.06;
  render.setClearColor(0, 0);
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;
  render.shadowMap.autoUpdate = false;
  palco.append(render.domElement);
  const cena = new T.Scene(),
    cam = new T.PerspectiveCamera(24, 1, 0.1, 60),
    obj = cria(marca);
  cena.environment = estudio(render);
  cena.environmentIntensity = 0.56;
  cena.add(obj.grupo);
  const luz = (c, f, p) => {
    const l = new T.DirectionalLight(c, f);
    l.position.set(...p);
    cena.add(l);
    return l;
  };
  const chave = luz(0xffffff, 2.7, [2.4, 4, -1.6]),
    lado = luz(0xffeee4, 1.05, [-3, 2, 2]),
    frente = luz(0xffffff, 0.5, [0.6, 1.6, 4]);
  const azul = luz(0x3f6bff, 0.9, [-3, 1.1, -1.2]),
    rosa = luz(0xff3ad8, 1.3, [3, 0.7, -0.8]);
  const sol = luz(0xfff4ea, 0, [-1.7, 3.6, 3.1]);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.radius = 6;
  sol.shadow.blurSamples = 16;
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.012;
  Object.assign(sol.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -1.6, near: 0.5, far: 9 });
  sol.target.position.set(0, 0.5, 0);
  cena.add(sol.target);
  const caixa = await pacote(render);
  cena.add(caixa.grupo);
  obj.grupo.traverse((o) => {
    if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true;
  });

  let W = 1,
    H = 1,
    M = 1,
    largo = true,
    nome = null,
    alvo = null,
    atual = null,
    de = null,
    inicio = 0,
    dura = 1,
    desde = 0,
    antes = 0,
    sem = true,
    pertinho = 0,
    querPerto = 0;
  // o que a pessoa controla, com o valor desejado e o valor que a peça já alcançou
  const ctrl = { vol: 0.3, on: 1, matiz: 0.87, mudo: 0, encaixe: 0, giro: 0 },
    vivo = { vol: 0.3, on: 1, matiz: 0.87, mudo: 0, encaixe: 0, giro: 0, tecla: 0 };
  let mexeu = false,
    seg = null,
    impulso = 0,
    fase = '';
  const lembra = {};
  const estado = () => ({ ...Z, ...(largo ? PC : CEL)[nome], ...(nome === 'botao' && { ty: obj.topo + 0.14 }) });
  function tamanho(w, h, l) {
    W = w;
    H = h;
    largo = l;
    M = l ? h : Math.min(w, h * 0.525);
    render.setPixelRatio(Math.min(devicePixelRatio || 1, l ? 2 : 2.4));
    render.setSize(w, h);
    cam.aspect = w / h;
    plano.right = w;
    plano.bottom = h;
    plano.top = 0;
    plano.updateProjectionMatrix();
    {
      const n = Math.round(Math.min(512, (l ? h * 0.3 : w * 0.34) * render.getPixelRatio() * 1.15));
      for (const q of lentes) q.rt.setSize(n, n);
    }
    if (nome) {
      alvo = estado();
      atual = { ...alvo };
      de = null;
    }
  }
  function vai(n, agora, ja) {
    if (n === nome && !ja) return;
    nome = n;
    querPerto = pertinho = 0;
    desde = agora;
    fase = '';
    seg = null;
    mexeu = !!lembra[n];
    if (!n) return;
    alvo = estado();
    ctrl.giro = vivo.giro = impulso = 0;
    if (n === 'base') ctrl.encaixe = vivo.encaixe = 0;
    if (n !== 'mic') ctrl.mudo = 0;
    ctrl.on = 1;
    if (mexeu) Object.assign(ctrl, lembra[n]);
    if (n === 'caixa') {
      if (ja) desde -= 9000;
      atual = { ...alvo };
      de = null;
      sem = false;
      return;
    } // a caixa tem o seu próprio tempo
    if (sem || !atual) atual = ja ? { ...alvo } : { ...alvo, y: alvo.y + 0.14, k: alvo.k * 0.86, r: alvo.r - 1.2, sep: 0, s: 0 };
    else if (atual.v) atual = { ...alvo, k: alvo.k * 0.92, r: alvo.r - 0.5 };
    atual.r = alvo.r + ((((atual.r - alvo.r + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
    sem = false;
    if (ja) {
      atual = { ...alvo };
      de = null;
      return;
    }
    de = { ...atual };
    inicio = agora;
    dura = Math.abs(atual.r - alvo.r) > 2 ? 1700 : 1500;
  }
  const mistura = (a, b, k) => [entre(a[0], b[0], k), entre(a[1], b[1], k), entre(a[2], b[2], k), entre(a[3] || 0, b[3] || 0, k)];
  const QUENTE = [1, 0.06, 0.5],
    ROSA = [1, 0.05, 0.68],
    VERMELHA = [1, 0.03, 0.1];
  const arco = (h) => {
    const f = (n) => {
      const k = (n + h * 12) % 12;
      return 0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    return [f(0), f(8), f(4)];
  };
  const passo = (n, k) => {
    vivo[n] += (ctrl[n] - vivo[n]) * k;
    if (Math.abs(ctrl[n] - vivo[n]) < 0.0008) vivo[n] = ctrl[n];
  };
  let passo5 = '';
  const diz = (f, q = 0) => {
    const k = f + Math.floor(q * 5 + 0.02) + ctrl.on;
    if (k !== passo5 || f !== fase) {
      passo5 = k;
      fase = f;
      avisa?.({ ...ctrl, fase: f, q });
    }
  };
  function quadro(agora, cego) {
    if (!nome) return false;
    const t = (agora - desde) / 1000,
      dt = lim((agora - antes) / 1000, 0, 0.05);
    antes = agora;
    let q = 1;
    if (de) {
      q = lim((agora - inicio) / dura);
      const kk = q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2;
      for (const c of CAMPOS) atual[c] = entre(de[c], alvo[c], kk);
      if (q >= 1) {
        de = null;
        atual = { ...alvo };
      }
    }
    const a = atual;
    let { s, b, sep } = a,
      giro = a.r,
      forca = 0.06,
      cor = (g) => mistura(QUENTE, ROSA, 0.5 + 0.5 * Math.sin(g + t * 1.3)),
      tecla = 0;
    const calma = lim((t - 1.4) / 1.5);
    if (nome === 'botao') {
      // primeiro as duas peças separadas; depois cada uma mostra o que faz, até alguém pegar
      sep = a.sep * (1 - rampa(t, 1.3, 2.2));
      giro += Math.sin(t * 0.4) * 0.05;
      if (!mexeu) {
        // gira o volume; depois a tecla fica presa 5 segundos, e só então tudo se apaga. Mais 5 segundos, e volta
        const c = t < 2.2 ? -1 : (t - 2.2) % 18.6,
          h = c - 4;
        if (c < 0) {
          ctrl.vol = 0.3;
          ctrl.on = 1;
          diz('solto');
        } else if (c < 3.6) {
          ctrl.on = 1;
          diz('gira');
          ctrl.vol = 0.3 + 0.5 * Math.sin(rampa(c, 0.2, 3.3) * Math.PI);
        } else {
          ctrl.vol = 0.3;
          const a5 = h >= 0 && h < 5.2 ? h : h >= 7.6 && h < 12.8 ? h - 7.6 : -1;
          tecla = a5 >= 0 ? 1 : 0;
          ctrl.on = h >= 5 && h < 12.6 ? 0 : 1;
          diz('aperta', a5 >= 0 ? lim(a5 / 5) : 0);
        }
      } else {
        let q5 = 0;
        if (seg) {
          tecla = 1;
          q5 = lim((agora - seg.i) / 5000);
          if (q5 >= 1) {
            ctrl.on = ctrl.on ? 0 : 1;
            lembra.botao = { ...lembra.botao, on: ctrl.on };
            seg = null;
            q5 = 0;
          }
        }
        diz(seg ? 'aperta' : 'mao', q5);
      }
    }
    // o vermelho não existe aqui: as cores vão do laranja ao rosa, sem dar a volta
    if (nome === 'luz') {
      giro += Math.sin(t * 0.5) * 0.16 * calma;
      if (!mexeu) {
        ctrl.matiz = 0.87 - 0.62 * (0.5 - 0.5 * Math.cos(Math.max(0, t - 0.7) * 0.6));
        avisa?.({ fase: 'luz', matiz: ctrl.matiz });
      }
      forca = 0.1;
    }
    if (nome === 'luz' || (lembra.luz && nome !== 'mic')) {
      const h = nome === 'luz' ? vivo.matiz : lembra.luz.matiz;
      cor = (g) => arco(lim(h + 0.05 * Math.sin(g + t * 1.6), 0.0834, 0.9));
    }
    if (nome === 'mic') {
      giro += Math.sin(t * 0.5) * 0.05 * calma;
      if (!mexeu) {
        ctrl.mudo = t > 1.1 && (t - 1.1) % 6 < 3.4 ? 1 : 0;
        avisa?.({ fase: 'mic', ...ctrl });
      }
      const k = vivo.mudo,
        base = cor,
        p = 0.72 + 0.28 * Math.sin(t * 5);
      cor = (g) =>
        mistura(
          base(g),
          VERMELHA.map((v) => v * p),
          k,
        );
    }
    if (nome === 'base') {
      if (!mexeu) {
        ctrl.encaixe = t > 0.9 && (t - 0.9) % 7.4 < 5.2 ? 1 : 0;
        avisa?.({ fase: 'base', ...ctrl });
      }
      const k = vivo.encaixe ** 2.2;
      s = a.s * (1 - k);
      forca = 0.05 + 0.09 * k;
      obj.mIma.emissiveIntensity = 1.6 * Math.sin(lim(k * 1.05) * Math.PI) ** 2;
      obj.mPino.emissiveIntensity = k > 0.97 ? 0.35 + 0.3 * Math.sin(t * 4) : 0;
      const pulso = k > 0.97 ? Math.max(0, Math.sin(t * 2)) * 0.5 : 0;
      const c0 = cor;
      cor = (g) => {
        const c = c0(g);
        c[3] = pulso * Math.max(0, Math.cos(g - t * 2.4)) ** 5;
        return c;
      };
      corte.poe(k, k > 0.97 ? 0.75 + 0.45 * Math.sin(t * 4) : 0);
    }
    if (nome === 'passivas') {
      giro += Math.sin(t * 0.45) * 0.16 * calma;
      const fala = Math.max(0, Math.sin(t * 7)) * 0.5 + 0.5;
      forca = 0.035 + 0.07 * fala;
    }
    passo('vol', mexeu ? 0.5 : 0.2);
    passo('matiz', 0.25);
    passo('mudo', 0.3);
    passo('on', 0.3);
    vivo.tecla += (tecla - vivo.tecla) * 0.45;
    vivo.encaixe += lim(ctrl.encaixe - vivo.encaixe, -1.4 * dt, 1.9 * dt);
    if (nome === 'caixa') {
      if (!puxando) {
        ctrl.giro += impulso;
        impulso *= 0.94;
      }
      passo('giro', 0.35);
    }
    const on = vivo.on,
      c1 = cor;
    if (on < 0.999)
      cor = (g) => {
        const c = c1(g);
        return [c[0] * entre(0.05, 1, on), c[1] * entre(0.05, 1, on), c[2] * entre(0.05, 1, on), (c[3] || 0) * on];
      };
    obj.arco.material.color.setScalar(entre(0.02, 1, on));
    obj.trilho.material.opacity = 0.5 * entre(0.25, 1, on);
    obj.risco.material.color.setScalar(entre(0.25, 1, on));
    obj.simbolo.color.setRGB(entre(0.3, 1, on), entre(0.28, 0.72, on), entre(0.3, 0.96, on));
    obj.corpo.position.y = 0.12 + s;
    obj.botao.position.y = obj.topo + 0.004 + b;
    obj.aro.position.y = sep * 0.034;
    obj.tecla.position.y = sep * 0.105 - vivo.tecla * 0.012;
    obj.grupo.rotation.y = giro;
    obj.pino.position.x = entre(-0.014, 0.014, vivo.mudo);
    obj.volume(vivo.vol);
    obj.acende(cor, forca * entre(0.05, 1, on));
    const cx = a.v > 0.01;
    if (cx) {
      const f = alvo.folha,
        w = rampa((a.c = hora(t)), 0.01, 0.36);
      for (const c in f) a[c] = entre(f[c], alvo[c], w);
    }
    const dentro = cx ? caixa.pinta(a.c, vivo.giro, t) : null;
    if (cx) {
      // o speaker desce reto, já alinhado, e só depois a tampa fecha
      const q = lim((t - 1.95) / 1.7),
        y = entre(3.2, 0.012, suave(q));
      obj.grupo.visible = q > 0 && a.c < 0.92;
      obj.grupo.position.set(0, y, 0);
      obj.grupo.scale.setScalar(0.9);
      obj.grupo.rotation.y = dentro.r;
      for (const p of [obj.sombra, obj.sombraL, obj.poca, ...obj.pocas]) p.visible = false;
      chave.intensity = 0.9;
      lado.intensity = 0.5;
      frente.intensity = 0.4;
      azul.intensity = 0.6;
      rosa.intensity = 0.6;
      sol.intensity = 2.5;
      cena.environmentIntensity = 0.52;
      render.shadowMap.needsUpdate = true;
    } else {
      obj.grupo.visible = true;
      obj.grupo.position.set(0, 0, 0);
      obj.grupo.scale.setScalar(1);
      for (const p of [obj.sombra, obj.sombraL, obj.poca]) p.visible = true;
      chave.intensity = 2.7;
      lado.intensity = 1.05;
      frente.intensity = 0.5;
      azul.intensity = 0.9;
      rosa.intensity = 1.3;
      sol.intensity = 0;
      cena.environmentIntensity = 0.56;
      obj.poca.material.opacity = 0.13;
      obj.sombra.material.opacity = 0.85 * entre(1, 0.6, lim(s * 2));
    }
    caixa.grupo.visible = cx;
    const dist = D * a.d,
      recua = dentro ? dentro.recua : 0,
      ty = a.ty + recua * 0.5,
      el = a.el + recua * 0.16;
    cam.position.set(0, ty + dist * Math.sin(el), dist * Math.cos(el));
    let k = dentro ? entre(a.k, alvo.longe, recua) : a.k,
      ax = a.x,
      ay = a.y;
    V.set(0, ty, 0);
    // de perto e de frente para o QR
    if (dentro) {
      pertinho += (querPerto - pertinho) * Math.min(1, dt * 7);
      if (Math.abs(querPerto - pertinho) < 0.001) pertinho = querPerto;
      if (pertinho) {
        const p = suave(pertinho),
          f = caixa.frente;
        f.updateWorldMatrix(true, false);
        const m = new T.Vector3().addVectors(caixa.QR[0], caixa.QR[2]).multiplyScalar(0.5),
          n = new T.Vector3(m.x, m.y, dist).applyMatrix4(f.matrixWorld);
        f.localToWorld(m);
        V.lerp(m, p);
        cam.position.lerp(n, p);
        k = Math.exp(entre(Math.log(k), Math.log(largo ? 2.7 : 2.4), p));
        ax = entre(ax, 0.5, p);
        ay = entre(ay, 0.52, p);
      }
    }
    cam.lookAt(V);
    cam.zoom = (2 * dist * TAN * k * M) / H;
    cam.setViewOffset(W, H, (0.5 - ax) * W, (0.5 - ay) * H, W, H);
    if (!cego) {
      const l = olha(t);
      render.render(cena, cam);
      if (l) {
        render.autoClear = false;
        render.render(vidro, plano);
        render.autoClear = true;
      }
    }
    return true;
  }
  /* o corte da base: de perfil, os pinos com mola embaixo e os contatos do speaker em cima, que descem até encostar */
  const corte = (() => {
    const c = new T.Scene(),
      sp = new T.Group(),
      pinos = new T.Group(),
      bloco = (y, m, pai, raio) => {
        const f = new T.Shape(),
          h = 0.5,
          r = 0.05,
          t = raio;
        f.moveTo(0, 0);
        if (t > 0) {
          f.moveTo(-r, 0);
          f.lineTo(-0.5, 0);
          f.lineTo(-0.5, h);
          f.lineTo(0, h);
          f.lineTo(0, r);
          f.quadraticCurveTo(0, 0, -r, 0);
        } else {
          f.moveTo(-r, 0);
          f.lineTo(-0.5, 0);
          f.lineTo(-0.5, -h);
          f.lineTo(0, -h);
          f.lineTo(0, -r);
          f.quadraticCurveTo(0, 0, -r, 0);
        }
        const g = new T.ExtrudeGeometry(f, { depth: 1.6, bevelEnabled: false, curveSegments: 10 });
        g.rotateY(-Math.PI / 2);
        g.translate(0.8, 0, 0);
        const o = new T.Mesh(g, m);
        o.position.y = y;
        pai.add(o);
        return o;
      };
    c.environment = cena.environment;
    c.environmentIntensity = 0.7;
    const L = (cor, f, p) => {
      const l = new T.DirectionalLight(cor, f);
      l.position.set(...p);
      c.add(l);
    };
    L(0xffffff, 2.2, [-1.4, 2.2, 3]);
    L(0xff6fe0, 1.1, [2.4, 0.6, 1.4]);
    const preto = new T.MeshStandardMaterial({ color: 0x1b181d, roughness: 0.62 }),
      branco = new T.MeshStandardMaterial({ color: 0xd9d5dc, roughness: 0.55 });
    bloco(0, branco, c, -1);
    bloco(0, preto, sp, 1);
    c.add(sp, pinos);
    const ouro = new T.MeshStandardMaterial({ color: 0xf0c968, metalness: 0.5, roughness: 0.46, emissive: 0xff2fdb, emissiveIntensity: 0 }),
      peca = (g, x, y, z, pai) => {
        const o = new T.Mesh(g, ouro);
        o.position.set(x, y, z);
        pai.add(o);
      };
    const tubo = new T.CylinderGeometry(0.0112, 0.0112, 0.06, 28),
      gola = new T.CylinderGeometry(0.0138, 0.0138, 0.007, 28),
      haste = new T.CapsuleGeometry(0.0076, 0.0424, 6, 20),
      chapa = new T.CylinderGeometry(0.0122, 0.0122, 0.022, 28);
    for (let k = -2; k <= 2; k++) {
      const x = k * 0.043;
      peca(tubo, x, -0.03, 0.008, c);
      peca(gola, x, 0.0025, 0.008, c);
      peca(haste, x, 0.016, 0.008, pinos);
      peca(chapa, x, 0.0105, 0.008, sp);
    }
    const cam = new T.PerspectiveCamera(15, 1, 0.1, 10);
    cam.position.set(0, 0.19, 1.16);
    cam.lookAt(0, 0.046, 0);
    return {
      c,
      cam,
      poe(k, brilho) {
        const y = entre(0.094, 0.03, k);
        sp.position.y = y;
        pinos.position.y = -Math.max(0, 0.0448 - y);
        ouro.emissiveIntensity = brilho;
      },
    };
  })();
  /* as lupas: cada uma aumenta, ao vivo, o ponto que o fio marca */
  const vidro = new T.Scene(),
    plano = new T.OrthographicCamera(0, 1, 0, 1, -2, 2),
    V = new T.Vector3(),
    lentes = [0, 1].map(() => {
      const rt = new T.WebGLRenderTarget(360, 360, { type: T.HalfFloatType, samples: 4 }),
        grupo = new T.Group(),
        fio = new T.Mesh(
          new T.PlaneGeometry(1, 1),
          new T.MeshBasicMaterial({ color: 0xff9bee, toneMapped: false, depthTest: false, transparent: true, side: T.DoubleSide }),
        ),
        ponto = new T.Mesh(
          new T.CircleGeometry(1, 24),
          new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, depthTest: false, side: T.DoubleSide, transparent: true }),
        );
      const disco = new T.Mesh(
        new T.PlaneGeometry(2, 2),
        new T.ShaderMaterial({
          transparent: true,
          depthTest: false,
          side: T.DoubleSide,
          uniforms: { t: { value: rt.texture }, px: { value: 0.02 } },
          vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'uniform sampler2D t;uniform float px;varying vec2 p;void main(){float r=length(p);if(r>1.)discard;vec4 c=texture2D(t,vec2(p.x,-p.y)*.5+.5);vec3 k=c.rgb+vec3(.075,.03,.09)*(1.-c.a);k*=1.-.28*smoothstep(.6,1.,r);gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.185,.86),smoothstep(.95-px,.95,r));gl_FragColor.a=1.-smoothstep(1.-px*2.,1.,r);}',
        }),
      );
      fio.renderOrder = 1;
      ponto.renderOrder = 2;
      disco.renderOrder = 3;
      grupo.add(fio, ponto, disco);
      vidro.add(grupo);
      return { rt, grupo, fio, ponto, disco, cam: new T.PerspectiveCamera(15, 1, 0.1, 20), x: 0, y: 0, r: 0, f: 0 };
    });
  function olha(t) {
    const L = LENTES[nome] || [];
    let algum = false;
    lentes.forEach((l, k) => {
      const c = L[k],
        f = c ? lim((t - 1.2 - k * 0.45) / 0.5) : 0;
      l.f = f;
      l.so = !!c?.so;
      l.grupo.visible = f > 0;
      if (!f) return;
      algum = true;
      const [x, y, r = 0] = largo ? c.pc : c.cel,
        g = obj[c.em],
        final = r * (largo ? H : W),
        R = c.so ? 10 : final * (1 + 2.2 * (f - 1) ** 3 + 1.2 * (f - 1) ** 2);
      l.x = x * W;
      l.y = y * H;
      l.r = R;
      l.disco.visible = !c.so;
      g.updateWorldMatrix(true, false);
      V.set(...c.p);
      if (c.corte) {
        V.y += 0.15 * vivo.encaixe;
        V.z += 0.43 * vivo.encaixe;
      }
      V.applyMatrix4(g.matrixWorld);
      const m = l.cam;
      m.position.copy(cam.position);
      m.up.set(0, 1, 0);
      m.lookAt(V);
      V.project(cam);
      const ax = ((V.x + 1) / 2) * W,
        ay = ((1 - V.y) / 2) * H,
        dx = l.x - ax,
        dy = l.y - ay,
        d = Math.hypot(dx, dy) || 1,
        n = Math.max(0, (d - R) * lim(f * 1.6));
      l.fio.position.set(ax + ((dx / d) * n) / 2, ay + ((dy / d) * n) / 2, 0);
      l.fio.rotation.z = Math.atan2(dy, dx);
      l.fio.scale.set(Math.max(n, 0.001), 2.5, 1);
      l.ponto.position.set(ax, ay, 0);
      l.ponto.scale.setScalar(5 * f);
      l.fio.material.opacity = c.corte ? 1 - 0.35 * vivo.encaixe : 1;
      l.ponto.material.opacity = 1;
      if (c.so) return;
      l.disco.position.set(l.x, l.y, 0);
      l.disco.scale.setScalar(R);
      l.disco.material.uniforms.px.value = 1.5 / Math.max(R, 1);
      if (!c.corte) {
        m.fov = (2 * Math.atan(((final / c.z / (H / 2)) * TAN) / cam.zoom) * 180) / Math.PI;
        m.updateProjectionMatrix();
      }
      render.setRenderTarget(l.rt);
      render.render(c.corte ? corte.c : cena, c.corte ? corte.cam : m);
      render.setRenderTarget(null);
    });
    return algum;
  }
  const P = new T.Vector3(),
    PONTOS = {
      meio: [obj.corpo, 0, 0.5, 0],
      botao: [obj.corpo, 0, obj.topo + 0.04, 0],
      pino: [obj.corpo, 0, 0.735, -0.35],
      anel: [obj.corpo, 0.2, obj.LUZ, 0.28],
      pogo: [obj.base, 0.1, 0.14, 0.04],
      tomada: [obj.base, 0, 0.105, -0.51],
      beira: [obj.corpo, 0.0685, obj.topo + 0.04, 0],
      frente: [obj.corpo, 0, obj.topo + 0.04, 0.0685],
    };
  function ancora(n) {
    const [g, x, y, z] = PONTOS[n];
    g.updateWorldMatrix(true, false);
    P.set(x, y, z).applyMatrix4(g.matrixWorld).project(cam);
    return [((P.x + 1) / 2) * W, ((1 - P.y) / 2) * H];
  }
  let puxando = false;
  // a área do QR na tela, só depois de a caixa pronta e com a frente virada para cá
  function codigo() {
    if (nome !== 'caixa' || atual.c < 1) return null;
    caixa.frente.updateWorldMatrix(true, false);
    const q = caixa.QR.map((v) => {
      P.copy(v);
      caixa.frente.localToWorld(P).project(cam);
      return [((P.x + 1) / 2) * W, ((1 - P.y) / 2) * H];
    });
    if ((q[1][0] - q[0][0]) * (q[2][1] - q[1][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[1][0]) < 60) return null;
    const xs = q.map((p) => p[0]),
      ys = q.map((p) => p[1]),
      f = 6,
      x = Math.min(...xs) - f,
      y = Math.min(...ys) - f;
    return [x, y, Math.max(...xs) + f - x, Math.max(...ys) + f - y];
  }
  return {
    tamanho,
    vai,
    quadro,
    ancora,
    codigo,
    perto(v) {
      querPerto = v ? 1 : 0;
    },
    tela: render.domElement,
    ctrl,
    some() {
      sem = true;
      nome = null;
      render.clear();
    },
    lentes: () => lentes,
    contorno() {
      const [x, y] = ancora('meio'),
        u = atual.k * M;
      return [x, y, u * 1.16, u * 1.5];
    },
    // o que a pessoa escolhe fica guardado até a página recarregar
    poe(o) {
      if (!mexeu) {
        ctrl.on = 1;
        seg = null;
      }
      mexeu = true;
      lembra[nome] = { ...lembra[nome], ...o };
      Object.assign(ctrl, o);
    },
    segura(auto) {
      if (!mexeu) ctrl.on = 1;
      mexeu = true;
      lembra.botao ||= {};
      seg = { i: performance.now(), auto };
    },
    solta() {
      if (seg && !seg.auto) seg = null;
    },
    gira(dx, fim) {
      puxando = !fim;
      mexeu = true;
      if (!fim) {
        ctrl.giro += dx;
        impulso = impulso * 0.5 + dx * 0.5;
      }
    },
  };
}

/* ---------- a caixa: a planificação do projeto, dobrada nos vincos ---------- */
async function pacote(render) {
  const tx = await new T.TextureLoader().loadAsync(new URL('i/planificada.webp?v=5', import.meta.url).href);
  tx.colorSpace = T.SRGBColorSpace;
  tx.anisotropy = Math.min(16, render.capabilities.getMaxAnisotropy());
  const E = 0.00258,
    TW = 1889,
    TH = 944,
    A = 509,
    G = 0.0085,
    grupo = new T.Group(),
    giro = new T.Group(),
    rec = new T.Group();
  grupo.add(giro);
  giro.add(rec);
  // o papel: fibra bem leve no relevo, verniz por fora e cartão cru por dentro
  const fibra = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d'),
      im = g.createImageData(256, 256);
    let s = 7;
    const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 65536; i++) {
      const v = 118 + al() * 20;
      im.data.set([v, v, v, 255], i * 4);
    }
    g.putImageData(im, 0, 0);
    g.globalAlpha = 0.1;
    for (let i = 0; i < 500; i++) {
      g.strokeStyle = al() > 0.5 ? '#fff' : '#000';
      g.beginPath();
      const x = al() * 256,
        y = al() * 256,
        a = al() * 6.28;
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14);
      g.stroke();
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  })();
  const verniz = { roughness: 0.52, metalness: 0, clearcoat: 0.32, clearcoatRoughness: 0.34, bumpMap: fibra, bumpScale: 0.35 };
  const fora = new T.MeshPhysicalMaterial({ map: tx, ...verniz }),
    dentro = new T.MeshStandardMaterial({ color: 0xb9ab99, roughness: 0.96, bumpMap: fibra, bumpScale: 0.9 }),
    corte = new T.MeshStandardMaterial({ color: 0xe0d6c8, roughness: 0.95 });
  // folha com espessura, presa num vinco: (ax, ay) é o lado para onde ela sai; o lado impresso fica em z = 0 e o papel vai para trás
  const folha = (pai, x0, y0, x1, y1, ax, ay, px, py, folga = 0) => {
    const w = (x1 - x0) * E,
      h = (y1 - y0) * E,
      eixo = new T.Group(),
      g = new T.BoxGeometry(w - (ay ? folga * 2 : 0), h - (ax ? folga * 2 : 0), G, 8, 8, 1),
      uv = g.attributes.uv,
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / w + 0.5,
        v = p.getY(i) / h + 0.5;
      if (g.attributes.normal.getZ(i) > 0.5) uv.setXY(i, entre(x0, x1, u) / TW, 1 - entre(y1, y0, v) / TH);
      else uv.setXY(i, p.getX(i) * 2, p.getY(i) * 2);
    }
    g.translate((ax * w) / 2, (ay * h) / 2, -G / 2);
    const m = new T.Mesh(g, [corte, corte, corte, corte, fora, dentro]);
    m.castShadow = m.receiveShadow = true;
    eixo.add(m);
    eixo.position.set(px * E, py * E, 0);
    pai.add(eixo);
    eixo.userData = { g, p0: p.array.slice(), w, h, ax, ay };
    return eixo;
  };
  // papel não dobra como chapa: a aba arqueia enquanto se move
  const arqueia = (e, f) => {
    const { g, p0, w, h, ax, ay } = e.userData,
      p = g.attributes.position;
    if (e.userData.f === f) return;
    e.userData.f = f;
    for (let i = 0; i < p.count; i++) {
      const d = ay ? Math.abs(p0[i * 3 + 1]) / h : Math.abs(p0[i * 3]) / w;
      p.setZ(i, p0[i * 3 + 2] + f * Math.sin(d * Math.PI) * (ay ? h : w) * 0.5);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
  const Y0 = 218,
    Y1 = 727,
    meio = A / 2,
    C = [
      [26, 409],
      [409, 919],
      [919, 1302],
      [1302, 1812],
    ],
    ABA = [
      [90, 854],
      [26, 919],
      [90, 854],
      [26, 919],
    ],
    lados = [],
    abas = [];
  const face = (k, pai, ax, px) => {
    const e = folha(pai, C[k][0], Y0, C[k][1], Y1, ax, 0, px, 0),
      cx = (ax * (C[k][1] - C[k][0])) / 2,
      f = k % 2 ? 0.003 : 0.012;
    abas.push([
      folha(e, C[k][0], ABA[k][0], C[k][1], Y0, 0, 1, cx, meio, f),
      folha(e, C[k][0], Y1, C[k][1], ABA[k][1], 0, -1, cx, -meio, f),
      k % 2,
      k,
    ]);
    return e;
  };
  const l3 = face(2, rec, 0, 0),
    l4 = face(3, l3, 1, 191.5),
    l2 = face(1, l3, -1, -191.5),
    l1 = face(0, l2, -1, -510);
  lados.push([l4, 1, 0.02, 0.15], [l2, -1, 0.06, 0.2], [l1, -1, 0.12, 0.27]);
  const cola = folha(l4, 1812, Y0, 1864, Y1, 1, 0, 510, 0, 0.01);
  // as quinas gastas pela dobra: um fio claro em cada vinco
  const mQuina = new T.MeshStandardMaterial({ color: 0xcfc6ba, roughness: 0.8, transparent: true, opacity: 0 }),
    quinas = new T.Group(),
    LA = 191.5 * E,
    LB = 255 * E,
    HB = meio * E;
  giro.add(quinas);
  const fio = (l, x, y, z, eixo) => {
    const m = new T.Mesh(new T.CylinderGeometry(0.0042, 0.0042, l, 8), mQuina);
    m.position.set(x, y, z);
    if (eixo === 'x') m.rotation.z = Math.PI / 2;
    if (eixo === 'z') m.rotation.x = Math.PI / 2;
    quinas.add(m);
  };
  for (const x of [-1, 1]) for (const z of [-1, 1]) fio(HB * 2, x * (LA - 0.002), HB, z * (LB - 0.002));
  for (const y of [0.002, HB * 2 - 0.002]) {
    for (const z of [-1, 1]) fio(LA * 2, 0, y, z * (LB - 0.002), 'x');
    for (const x of [-1, 1]) fio(LB * 2, x * (LA - 0.002), y, 0, 'z');
  }
  // chão e parede que só recebem sombra
  const chao = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ color: 0x05010a, opacity: 0.62 })),
    parede = new T.Mesh(new T.PlaneGeometry(14, 8), new T.ShadowMaterial({ color: 0x05010a, opacity: 0.5 }));
  chao.rotation.x = -Math.PI / 2;
  chao.receiveShadow = parede.receiveShadow = true;
  parede.position.set(0, 1, -0.42);
  grupo.add(chao, parede);
  const contato = new T.Mesh(
    new T.PlaneGeometry(2.5, 2.5),
    new T.MeshBasicMaterial({
      map: (() => {
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const g = c.getContext('2d');
        g.filter = 'blur(16px)';
        g.fillStyle = '#000';
        g.fillRect(128 - 51, 128 - 67, 102, 134);
        return new T.CanvasTexture(c);
      })(),
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  contato.rotation.x = -Math.PI / 2;
  contato.position.y = 0.001;
  giro.add(contato);
  const Q = Math.PI / 2,
    meioDaFolha = ((919 + 1302) / 2 - (26 + 1864) / 2) * E;
  // q de 0 a 1: paredes, fundo, o speaker entra, tampa, e a caixa vira para a câmera
  function pinta(q, mao, t) {
    for (const [e, s, a, b] of lados) {
      const k = volta(q, a, b + 0.05);
      e.rotation.y = s * Q * lim(k, 0, 1.0);
      arqueia(e, s * 0 + 0.05 * Math.sin(lim((q - a) / (b - a)) * Math.PI));
    }
    cola.rotation.y = Q * rampa(q, 0.1, 0.24);
    cola.position.x = 510 * E - 0.02 * rampa(q, 0.04, 0.16);
    cola.visible = q < 0.9;
    /* a aba de cola fica por dentro da parede */ const w = rampa(q, 0.03, 0.27);
    for (const [c, b, maior, k] of abas) {
      const i = k === 3 || k === 2 ? 0 : 0.025,
        f0 = (maior ? 0.3 : 0.24) + i,
        f = lim((q - f0) / 0.1);
      b.rotation.x = Q * suave(f) * (maior ? 1 : 1.006);
      arqueia(b, -0.06 * Math.sin(f * Math.PI));
      const t0 = (maior ? 0.765 : 0.62) + i,
        t = lim((q - t0) / 0.125);
      c.rotation.x = entre(entre(0, 0.34, rampa(q, 0.3, 0.42)), -Q * (maior ? 1 : 1.006), t ? (maior ? volta(t, 0, 1) : suave(t)) : 0);
      if (c.rotation.x < -Q * 1.006) c.rotation.x = -Q;
      arqueia(c, (maior ? -0.05 : 0.04) * Math.sin(t * Math.PI));
    }
    rec.position.z = LB * w;
    rec.position.x = entre(meioDaFolha, 0, w);
    rec.position.y = meio * E;
    const vira = entre(-0.5 * rampa(q, 0.12, 0.4), -1.06, rampa(q, 0.62, 1)) - 0.05 * Math.sin((t - 5.2) * 0.5) * lim((t - 5.2) / 2);
    giro.rotation.y = vira + mao;
    const alto = 0.52 * rampa(q, 0.03, 0.18) * (1 - rampa(q, 0.3, 0.41));
    grupo.position.y = 0.04 * (1 - w) + alto;
    chao.position.y = -alto;
    parede.material.opacity = 0.5 * (1 - rampa(q, 0, 0.16));
    contato.material.opacity = 0.8 * rampa(q, 0.1, 0.3);
    chao.material.opacity = 0.62 * rampa(q, 0.02, 0.2);
    mQuina.opacity = 0.55 * rampa(q, 0.92, 0.99);
    quinas.visible = q > 0.92;
    contato.material.opacity *= 1 - alto * 1.6;
    contato.position.y = 0.001 - alto;
    return { recua: rampa(q, 0.02, 0.2) * (1 - rampa(q, 0.62, 0.96)), r: vira + mao + Q };
  }
  // o QR impresso na frente: os quatro cantos, no plano da face
  const QR = [
    [1724.5, 253.1],
    [1794.8, 253.1],
    [1794.8, 323.4],
    [1724.5, 323.4],
  ].map(([x, y]) => new T.Vector3((x - 1302) * E, (472.5 - y) * E, 0.001));
  return { grupo, pinta, frente: l4, QR };
}
