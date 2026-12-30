// O WAP Deck modelado a partir dos renders do projeto: corpo com tecido, anel de luz, botão giratório e base de carregamento.
// Medidas em largura da base (1 = largura da base). y para cima, z para a frente.
import * as T from '../skambo/lib/three.module.min.js';

const TAU = Math.PI * 2,
  lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  entre = (a, b, k) => a + (b - a) * k;
// contorno de quadrado arredondado: n maior, mais quadrado
const curva =
  (n, m = n) =>
  (a) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      r = (Math.abs(c) ** n + Math.abs(s) ** m) ** (-1 / ((n + m) / 2));
    return [c * r, s * r];
  };

/* ---------- peças em revolução: cada anel é um contorno numa altura ---------- */
function malha(aneis, N, { u = 1, v = null, fechaTopo, fechaBase } = {}) {
  const pos = [],
    uv = [],
    idx = [],
    M = N + 1;
  aneis.forEach((f, i) => {
    for (let k = 0; k <= N; k++) {
      const p = f((k / N) * TAU, k / N);
      pos.push(p[0], p[1], p[2]);
      uv.push((k / N) * u, v ? v[i] : i / (aneis.length - 1));
    }
  });
  for (let i = 0; i < aneis.length - 1; i++)
    for (let k = 0; k < N; k++) {
      const a = i * M + k,
        b = a + 1,
        c = a + M,
        d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const tampa = (i, cima) => {
    const y0 = pos[i * M * 3 + 1],
      c = pos.length / 3;
    pos.push(0, y0, 0);
    uv.push(0.5, 0.5);
    for (let k = 0; k < N; k++) cima ? idx.push(i * M + k, c, i * M + k + 1) : idx.push(i * M + k + 1, c, i * M + k);
  };
  if (fechaTopo) tampa(aneis.length - 1, true);
  if (fechaBase) tampa(0, false);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // a emenda: as normais da primeira e da última coluna são a mesma
  const n = g.attributes.normal;
  for (let i = 0; i < aneis.length; i++) {
    const a = i * M,
      b = a + N,
      x = n.getX(a) + n.getX(b),
      y = n.getY(a) + n.getY(b),
      z = n.getZ(a) + n.getZ(b),
      l = Math.hypot(x, y, z) || 1;
    for (const j of [a, b]) n.setXYZ(j, x / l, y / l, z / l);
  }
  return g;
}

/* ---------- texturas ---------- */
const tela = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  return c;
};
// a trama do tecido: gomos deitados, em fileiras desencontradas, como mapa de normais
function trama() {
  const W = 128,
    H = 128,
    alt = new Float32Array(W * H);
  const gomo = (cx, cy) => {
    for (let y = -40; y <= 40; y++)
      for (let x = -62; x <= 62; x++) {
        const dx = x / 60,
          dy = y / 31,
          d = dx * dx + Math.abs(dy) ** 1.7;
        if (d < 1) {
          const X = (cx + x + W * 4) % W,
            Y = (cy + y + H * 4) % H,
            h = Math.sqrt(1 - d) * (1 - 0.35 * dy);
          alt[Y * W + X] = Math.max(alt[Y * W + X], h);
        }
      }
  };
  gomo(64, 32);
  gomo(0, 96);
  const c = tela(W, H, (g) => {
    const im = g.createImageData(W, H),
      a = (x, y) => alt[((y + H) % H) * W + ((x + W) % W)];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const dx = (a(x - 1, y) - a(x + 1, y)) * 5,
          dy = (a(x, y + 1) - a(x, y - 1)) * 5,
          l = Math.hypot(dx, dy, 1),
          i = (y * W + x) * 4;
        im.data.set([((dx / l) * 0.5 + 0.5) * 255, ((dy / l) * 0.5 + 0.5) * 255, ((1 / l) * 0.5 + 0.5) * 255, 255], i);
      }
    g.putImageData(im, 0, 0);
  });
  const cor = tela(W, H, (g) => {
    const im = g.createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      const v = 128 + 127 * alt[i] ** 0.8;
      im.data.set([v, v, v, 255], i * 4);
    }
    g.putImageData(im, 0, 0);
  });
  return [c, cor];
}
const macio = (raio, forte) =>
  tela(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, raio, 128, 128, 128);
    r.addColorStop(0, `rgba(255,255,255,${forte})`);
    r.addColorStop(0.45, `rgba(255,255,255,${forte * 0.38})`);
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
  });

/* ---------- a marca em relevo ---------- */
function letreiro(d, larg, fundo) {
  const n = d.match(/[MLCZ]|-?[\d.]+/g),
    caminhos = [];
  let i = 0,
    c = null,
    op = '';
  const L = () => +n[i++];
  while (i < n.length) {
    if (/[MLCZ]/.test(n[i])) op = n[i++];
    if (op === 'M') {
      c = new T.Path();
      caminhos.push(c);
      c.moveTo(L(), -L());
    } else if (op === 'L') c.lineTo(L(), -L());
    else if (op === 'C') c.bezierCurveTo(L(), -L(), L(), -L(), L(), -L());
  }
  const pts = caminhos.map((p) => p.getPoints(5)),
    dentro = (p, q) => {
      let o = false;
      for (let a = 0, b = q.length - 1; a < q.length; b = a++)
        if (q[a].y > p.y !== q[b].y > p.y && p.x < ((q[b].x - q[a].x) * (p.y - q[a].y)) / (q[b].y - q[a].y) + q[a].x) o = !o;
      return o;
    };
  const formas = [],
    furos = [];
  pts.forEach((p, k) => {
    (pts.filter((q, j) => j !== k && dentro(p[0], q)).length % 2 ? furos : formas).push(p);
  });
  const S = formas.map((p) => {
    const s = new T.Shape(p);
    furos.filter((f) => dentro(f[0], p)).forEach((f) => s.holes.push(new T.Path(f)));
    return s;
  });
  const X = caminhos.flatMap((_, k) => pts[k].map((p) => p.x)),
    k = (Math.max(...X) - Math.min(...X)) / 200;
  const g = new T.ExtrudeGeometry(S, {
    depth: 3.4 * k,
    bevelEnabled: true,
    bevelThickness: k,
    bevelSize: 0.9 * k,
    bevelSegments: 2,
    curveSegments: 4,
  });
  g.computeBoundingBox();
  const b = g.boundingBox,
    e = larg / (b.max.x - b.min.x);
  g.translate(-(b.max.x + b.min.x) / 2, -(b.max.y + b.min.y) / 2, 0);
  g.scale(e, e, e * fundo);
  return g;
}

/* ---------- o objeto ---------- */
export function cria(marca) {
  const N = 144,
    grupo = new T.Group(),
    corpo = new T.Group(),
    base = new T.Group(),
    botao = new T.Group();
  grupo.add(base, corpo);
  corpo.add(botao);

  // materiais
  const [normal, cor] = trama(),
    repete = (c, x, y, srgb) => {
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(x, y);
      t.anisotropy = 8;
      if (srgb) t.colorSpace = T.SRGBColorSpace;
      return t;
    };
  const mTecido = new T.MeshStandardMaterial({
    color: 0x4a4648,
    roughness: 0.74,
    metalness: 0.08,
    normalMap: repete(normal, 1, 1),
    map: repete(cor, 1, 1, true),
    normalScale: new T.Vector2(1, 1),
  });
  const mFosco = new T.MeshStandardMaterial({ color: 0x232224, roughness: 0.5, metalness: 0.12 });
  const mBase = new T.MeshStandardMaterial({ color: 0xc9c7cd, roughness: 0.36, metalness: 0.3 });
  const mMarca = new T.MeshStandardMaterial({ color: 0xdcd8da, roughness: 0.42, metalness: 0.3 });
  const mMarcaC = new T.MeshStandardMaterial({
    color: 0xcfcbd0,
    roughness: 0.5,
    metalness: 0.1,
    emissive: 0xffffff,
    emissiveIntensity: 0.16,
  });

  // corpo: meia largura em cada altura
  const Q = curva(3.1),
    anel = (h, r) => (a) => {
      const p = Q(a);
      return [p[0] * r, h, p[1] * r];
    };
  const perfil = (ps, n) => {
    const c = new T.CatmullRomCurve3(
      ps.map(([r, y]) => new T.Vector3(r, y, 0)),
      false,
      'centripetal',
    );
    return c.getPoints(n).map((p) => anel(p.y, p.x));
  };
  const LUZ = 0.815,
    rLuz = 0.309,
    rBaixo = 0.384,
    raio = (y) => entre(rBaixo, rLuz, (y - 0.1) / (LUZ - 0.1));
  const faixa = malha(
    perfil(
      [
        [0.28, 0],
        [0.33, 0.008],
        [0.366, 0.035],
        [0.382, 0.075],
        [raio(0.12), 0.12],
        [raio(0.19), 0.19],
      ],
      18,
    ),
    N,
    { fechaBase: true },
  );
  corpo.add(new T.Mesh(faixa, mFosco));
  const alt = Array.from({ length: 13 }, (_, i) => entre(0.19, LUZ - 0.008, i / 12)),
    nU = 60,
    nV = 23;
  corpo.add(
    new T.Mesh(
      malha(
        alt.map((y) => anel(y, raio(y) + 0.0015)),
        N,
        { u: nU, v: alt.map((y) => ((y - 0.19) / (LUZ - 0.198)) * nV) },
      ),
      mTecido,
    ),
  );
  const topo = 1.075;
  corpo.add(
    new T.Mesh(
      malha(
        [
          ...perfil(
            [
              [rLuz - 0.003, LUZ + 0.008],
              [0.3, 0.87],
              [0.2925, 0.935],
              [0.285, 0.975],
              [0.268, 1.015],
              [0.238, 1.047],
              [0.2, 1.066],
              [0.17, topo - 0.002],
              [0.15, topo],
            ],
            40,
          ),
          anel(topo + 0.0005, 0.1),
        ],
        N,
        { fechaTopo: true },
      ),
      mFosco,
    ),
  );

  // anel de luz: a cor de cada ponto muda com o tempo
  const nL = N,
    luzes = malha(
      [anel(LUZ - 0.009, rLuz + 0.002), anel(LUZ - 0.005, rLuz + 0.0058), anel(LUZ + 0.005, rLuz + 0.0052), anel(LUZ + 0.009, rLuz)],
      nL,
    );
  const cores = new T.Float32BufferAttribute(new Float32Array(luzes.attributes.position.count * 3), 3);
  luzes.setAttribute('color', cores);
  const mLuz = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  corpo.add(new T.Mesh(luzes, mLuz));
  // halo: uma cinta de luz que cai sobre o tecido e a tampa
  const nH = 10,
    meia = 0.17,
    aneisH = Array.from({ length: nH + 1 }, (_, i) => {
      const y = LUZ + ((i / nH) * 2 - 1) * meia;
      return y;
    });
  const raioC = (y) => (y <= LUZ ? raio(y) : entre(rLuz, 0.286, lim((y - LUZ) / 0.16)));
  const halo = malha(
      aneisH.map((y) => anel(y, raioC(y) + 0.006)),
      nL,
    ),
    corH = new T.Float32BufferAttribute(new Float32Array(halo.attributes.position.count * 3), 3);
  halo.setAttribute('color', corH);
  const soma = {
    transparent: true,
    blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor,
    blendDst: T.OneFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.OneFactor,
    depthWrite: false,
    toneMapped: false,
  };
  const mHalo = new T.MeshBasicMaterial({ vertexColors: true, ...soma });
  corpo.add(new T.Mesh(halo, mHalo));

  // o botão são duas peças: o anel serrilhado, que gira (volume), e a tecla no meio, que afunda (liga e desliga)
  const NB = 352,
    dente = (h, r, e) => (a) => {
      const f = r + e * (Math.cos(a * 44) > -0.1 ? 1 : 0);
      return [Math.cos(a) * f, h, Math.sin(a) * f];
    },
    roda = (h, r) => (a) => [Math.cos(a) * r, h, Math.sin(a) * r];
  const mAnel = new T.MeshStandardMaterial({ color: 0x3d3b41, roughness: 0.46, metalness: 0.12 }),
    mTecla = new T.MeshStandardMaterial({ color: 0x55525a, roughness: 0.5, metalness: 0.08 });
  const aro = new T.Group(),
    tecla = new T.Group();
  botao.add(aro, tecla);
  aro.add(
    new T.Mesh(
      malha(
        [
          roda(0.006, 0.05),
          roda(0.002, 0.054),
          roda(0, 0.064),
          dente(0.004, 0.0655, 0.003),
          dente(0.034, 0.0655, 0.003),
          dente(0.0385, 0.0638, 0.0012),
          roda(0.041, 0.061),
          roda(0.0418, 0.058),
          roda(0.0418, 0.0525),
          roda(0.041, 0.0505),
          roda(0.038, 0.0494),
          roda(0.006, 0.05),
        ],
        NB,
      ),
      mAnel,
    ),
  );
  const risco = new T.Mesh(new T.BoxGeometry(0.0026, 0.0012, 0.0072), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  risco.position.set(0, 0.0421, -0.0562);
  aro.add(risco);
  tecla.add(
    new T.Mesh(
      malha(
        [
          roda(0, 0.0458),
          roda(0.0352, 0.0458),
          roda(0.0382, 0.0444),
          roda(0.0392, 0.042),
          roda(0.0386, 0.036),
          roda(0.0376, 0.022),
          roda(0.0373, 0.001),
        ],
        96,
        { fechaTopo: true },
      ),
      mTecla,
    ),
  );
  // o símbolo e o "5s" são os da vista do projeto
  const simbolo = tela(256, 256, (g) => {
    g.strokeStyle = g.fillStyle = '#fff';
    g.lineWidth = 19;
    g.lineCap = 'butt';
    g.beginPath();
    g.arc(128, 116, 50, -Math.PI * 0.3, Math.PI * 1.3);
    g.moveTo(128, 46);
    g.lineTo(128, 116);
    g.stroke();
    g.font = '700 38px "Sofia Sans Semi Condensed",sans-serif';
    g.textAlign = 'center';
    g.fillText('5s', 130, 226);
  });
  const liga = new T.Mesh(
    new T.PlaneGeometry(0.062, 0.062),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(simbolo),
      transparent: true,
      toneMapped: false,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    }),
  );
  liga.material.map.anisotropy = 8;
  liga.rotation.x = -Math.PI / 2;
  liga.position.y = 0.0393;
  tecla.add(liga);
  botao.position.y = topo + 0.004;
  // a meia-lua do volume engrossa conforme aumenta
  const arco = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, toneMapped: false }));
  arco.position.y = topo + 0.0025;
  corpo.add(arco);
  const trilho = new T.Mesh(
    new T.RingGeometry(0.0812, 0.0822, 90, 1, Math.PI * 0.5 - TAU * 0.8, TAU * 0.8),
    new T.MeshBasicMaterial({ color: 0x8b8590, side: T.DoubleSide, transparent: true, opacity: 0.5 }),
  );
  trilho.rotation.x = -Math.PI / 2;
  trilho.position.y = topo + 0.0022;
  corpo.add(trilho);
  const eixo = new T.Mesh(new T.CircleGeometry(0.05, 40), new T.MeshBasicMaterial({ color: 0x050506 }));
  eixo.rotation.x = -Math.PI / 2;
  eixo.position.y = topo + 0.0018;
  corpo.add(eixo);

  // interruptor do microfone, atrás
  const rebaixo = new T.Mesh(new T.BoxGeometry(0.066, 0.024, 0.012), new T.MeshStandardMaterial({ color: 0x050505, roughness: 0.9 })),
    pino = new T.Mesh(new T.BoxGeometry(0.036, 0.021, 0.012), new T.MeshStandardMaterial({ color: 0xa9a7a8, roughness: 0.5 }));
  const yI = 0.735,
    zI = -(raio(yI) + 0.0005);
  rebaixo.position.set(0, yI, zI);
  pino.position.set(-0.014, yI, zI - 0.006);
  rebaixo.rotation.x = pino.rotation.x = -0.105;
  corpo.add(rebaixo, pino);

  // base: frente baixa, laterais que sobem em curva e encosto alto atrás
  const P = curva(3.4, 2.9),
    LX = 0.5,
    LZ = 0.49,
    frente = 0.3,
    atras = 0.585;
  const quina = 0.375; // onde a frente reta encontra a lateral, que sobe
  const alturaEm = (z) =>
    z > quina
      ? frente + (z - quina) * 0.34
      : entre(frente, atras, lim((quina - z) / (quina + 0.455)) ** 1.6) - Math.max(0, -0.455 - z) * 0.3;
  const anelB =
    (f, r, dy = 0) =>
    (a) => {
      const p = P(a),
        x = p[0] * LX * r,
        z = p[1] * LZ * r;
      return [x, f === 'h' ? alturaEm(p[1] * LZ * r) + dy : f, z];
    };
  const Qb = curva(3.1),
    vao = (h, r) => (a) => {
      const p = Qb(a);
      return [p[0] * r, h === 'h' ? frente - 0.012 + Math.max(0, alturaEm(p[1] * r) - frente) * 0.42 : h, p[1] * r];
    },
    rV = 0.392;
  const lado = [
    anelB(0, 0.955),
    anelB(0.004, 0.975),
    anelB(0.014, 0.992),
    anelB(0.03, 1),
    ...[0.2, 0.4, 0.6, 0.8].map((k) => (a) => {
      const p = anelB('h', 1, -0.014)(a);
      return [p[0], entre(0.03, p[1], k), p[2]];
    }),
    anelB('h', 1, -0.014),
    anelB('h', 0.998, -0.006),
    anelB('h', 0.992, -0.001),
    anelB('h', 0.984, 0),
    anelB('h', 0.968, -0.001),
  ];
  // a aba desce, em concha, da borda até o corpo
  const aba = [
    anelB('h', 0.968, -0.001),
    anelB('h', 0.964, -0.0045),
    ...[0.12, 0.3, 0.5, 0.7, 0.86, 0.95].map((k) => (a) => {
      const p = anelB('h', 0.964, -0.0045)(a),
        q = vao('h', rV)(a);
      return [entre(p[0], q[0], k), entre(p[1], q[1], 1 - (1 - k) ** 1.35), entre(p[2], q[2], k)];
    }),
    vao('h', rV),
    (a) => {
      const p = vao('h', rV - 0.004)(a);
      return [p[0], p[1] - 0.006, p[2]];
    },
  ];
  const poco = [
    (a) => {
      const p = vao('h', rV - 0.004)(a);
      return [p[0], p[1] - 0.006, p[2]];
    },
    vao(0.17, rV - 0.008),
    vao(0.135, rV - 0.02),
    vao(0.12, rV - 0.06),
  ];
  base.add(
    new T.Mesh(malha(lado, N, { fechaBase: true }), mBase),
    new T.Mesh(malha(aba, N), mBase),
    new T.Mesh(malha(poco, N, { fechaTopo: true }), mBase),
  );
  // contatos (pogo pins) no fundo do vão
  const mPino = new T.MeshStandardMaterial({ color: 0xf0d896, metalness: 0.75, roughness: 0.28, emissive: 0xff4fdc, emissiveIntensity: 0 }),
    mIma = new T.MeshStandardMaterial({ color: 0x8d8a94, metalness: 0.85, roughness: 0.3, emissive: 0x7b3cff, emissiveIntensity: 0 }),
    cil = (g, r, h, m, x, y) => {
      const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 28), m);
      c.position.set(x, y, 0.02);
      g.add(c);
    };
  for (let k = -2; k <= 2; k++) {
    cil(base, 0.0105, 0.034, mPino, k * 0.046, 0.137);
    cil(base, 0.0155, 0.012, mPino, k * 0.046, 0.126);
    cil(corpo, 0.0155, 0.008, mPino, k * 0.046, 0.026);
  } // embaixo, os pinos; no speaker, os contatos
  for (const x of [-0.21, 0.21]) {
    cil(base, 0.052, 0.018, mIma, x, 0.128);
    cil(corpo, 0.052, 0.008, mIma, x, -0.002);
  } // os ímãs dos dois lados
  // entrada de energia com a tampa aberta
  const plug = new T.Group(),
    disco = (r, h, m, y, z) => {
      const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 36), m);
      c.rotation.x = Math.PI / 2;
      c.position.set(0, y, z);
      plug.add(c);
      return c;
    };
  disco(0.034, 0.012, mBase, 0.105, -0.004);
  disco(0.023, 0.014, new T.MeshStandardMaterial({ color: 0x060606, roughness: 0.6 }), 0.105, -0.005);
  disco(0.005, 0.018, mMarca, 0.105, -0.006);
  const mTampa = new T.MeshStandardMaterial({ color: 0x9d9ba1, roughness: 0.5, metalness: 0.2 }),
    aberta = new T.Mesh(new T.BoxGeometry(0.082, 0.1, 0.014), mTampa);
  aberta.position.set(0, 0.235, -0.008);
  plug.add(aberta);
  disco(0.027, 0.012, mBase, 0.235, -0.018);
  for (const x of [-0.012, 0.012]) {
    const t = new T.Mesh(new T.BoxGeometry(0.008, 0.04, 0.006), mTampa);
    t.position.set(x, 0.165, -0.004);
    plug.add(t);
  }
  plug.position.z = -LZ - 0.009;
  base.add(plug);

  // a marca, na base e na faixa do corpo
  const veste = (g, y0, f) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i) + y0;
      p.setXYZ(i, x, y, f(x, y) + p.getZ(i) - 0.002);
    }
    g.computeVertexNormals();
    return g;
  };
  if (marca) {
    base.add(
      new T.Mesh(
        veste(letreiro(marca, 0.2, 0.5), 0.15, (x) => LZ * (1 - (Math.abs(x) / LX) ** 3.4) ** (1 / 3.15)),
        mMarca,
      ),
    );
    corpo.add(
      new T.Mesh(
        veste(letreiro(marca, 0.165, 0.35), 0.112, (x, y) => raio(y) * (1 - (Math.abs(x) / raio(y)) ** 3.1) ** (1 / 3.1) + 0.005),
        mMarcaC,
      ),
    );
  }

  // sombra e poça de luz no chão
  const chao = (w, h, tx, c, o, y) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(tx),
        color: c,
        transparent: true,
        opacity: o,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    m.renderOrder = -1;
    grupo.add(m);
    return m;
  };
  const poca = chao(4.6, 4, macio(0, 1), 0xffffff, 0.2, -0.004),
    sombraL = chao(1.9, 1.75, macio(38, 1), 0x000000, 0.55, -0.003),
    sombra = chao(1.28, 1.24, macio(86, 1), 0x000000, 0.85, -0.002);
  const pocas = [-1, 1].map((s) => {
    const p = chao(2.6, 2.6, macio(0, 1), 0xffffff, 0, -0.0025);
    p.position.x = s * 0.95;
    Object.assign(p.material, soma);
    return p;
  });

  /* a cor da luz: f(ângulo) devolve [r,g,b] de 0 a 1 e "forca" o tamanho do halo */
  const C = new T.Color();
  function acende(f, forca = 0.09) {
    const M = nL + 1;
    for (let k = 0; k <= nL; k++) {
      const [r, g, b, w = 0] = f((k / nL) * TAU);
      C.setRGB(r, g, b, T.SRGBColorSpace);
      for (let i = 0; i < 4; i++) cores.setXYZ(i * M + k, entre(C.r, 1, w), entre(C.g, 1, w), entre(C.b, 1, w));
      for (let i = 0; i <= nH; i++) {
        const d = (i / nH) * 2 - 1,
          q = Math.exp(-d * d * 7) * (1 - Math.abs(d)) * forca;
        corH.setXYZ(i * M + k, C.r * q, C.g * q, C.b * q);
      }
    }
    cores.needsUpdate = corH.needsUpdate = true;
  }
  let ultimo = -1;
  function volume(k) {
    aro.rotation.y = -k * TAU * 0.8;
    if (Math.abs(k - ultimo) < 0.0015) return;
    ultimo = k;
    const n = 48,
      pos = [],
      idx = [];
    for (let i = 0; i <= n; i++) {
      const f = (i / n) * Math.max(k, 0.002),
        a = -Math.PI / 2 + f * TAU * 0.8,
        e = 0.0022 + 0.0075 * f;
      for (const r of [0.0778, 0.0778 + e]) pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    arco.geometry.dispose();
    arco.geometry = new T.BufferGeometry();
    arco.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    arco.geometry.setIndex(idx);
  }
  volume(0.25);
  acende(() => [1, 0.05, 0.62]);
  return {
    grupo,
    corpo,
    base,
    botao,
    aro,
    tecla,
    simbolo: liga.material,
    arco,
    trilho,
    risco,
    mPino,
    mIma,
    pino,
    plug,
    poca,
    pocas,
    sombra,
    sombraL,
    acende,
    volume,
    LUZ,
    topo,
    raio,
    materiais: { mBase, mTecido, mFosco },
  };
}

/* ---------- o estúdio: caixas de luz refletidas no plástico ---------- */
export function estudio(render) {
  const s = new T.Scene(),
    pm = new T.PMREMGenerator(render);
  s.background = new T.Color(0x141414);
  const placa = (w, h, c, f, p) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(f), side: T.DoubleSide }),
    );
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  placa(6, 4, 0xffffff, 9, [4.5, 6, -3.5]);
  placa(2.4, 7, 0xfff0e6, 4.5, [-7, 2.5, 1]);
  placa(2, 6, 0xe6e6ff, 3, [7, 2, 2.5]);
  placa(9, 1.4, 0xffffff, 1.5, [0, 6, 6]);
  placa(5, 3, 0xffffff, 0.8, [0, 1.5, 9]);
  placa(24, 24, 0x505050, 0.7, [0, -4, 0]);
  const e = pm.fromScene(s, 0.03).texture;
  pm.dispose();
  return e;
}
export { T, lim, entre, TAU };
