// Enfeites da árvore. Uma construção só, tirada do enfeite que já existe na apresentação da marca:
// disco com furo e barbante, filete na cor oposta e o desenho centrado pela própria medida.
// Cores: vinho, verde e bege. Amarelo não entra aqui, porque nesta página amarelo é sempre luz.
// Medidas em unidades: raio do disco = 100, centro em (0,0), nó do barbante em (0,-150).
const ENFEITES = (() => {
  const VINHO = '#5d0108',
    VERDE = '#245513',
    BEGE = '#fff6df',
    P = (d) => new Path2D(d);
  const T = LOGO.traco,
    nome = P(LOGO.nome),
    estrela = P(LOGO.estrela),
    aa = P(LOGO.aa);
  const risco = P('M' + T.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'));
  // Centro e tamanho medidos no próprio desenho
  const SIMB = { x: 1006.4, y: 376.4, h: 633 },
    LOGOM = { x: 665.7, y: 376.4, w: 1174 },
    AA = { x: 683.5, y: -347, w: 1437 };
  function marca(c, m, x, y, e, cor, peso, comNome) {
    c.save();
    c.translate(x, y);
    c.scale(e, e);
    c.translate(-m.x, -m.y);
    c.fillStyle = c.strokeStyle = cor;
    c.lineCap = c.lineJoin = 'round';
    c.lineWidth = peso;
    c.stroke(risco);
    c.fill(estrela);
    if (comNome) c.fill(nome);
    c.restore();
  }
  const simbolo = (c, x, y, alt, cor, peso = 20) => marca(c, SIMB, x, y, alt / SIMB.h, cor, peso);

  function barbante(c, ate) {
    c.strokeStyle = '#d9c39a';
    c.lineWidth = 3.4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -150);
    c.quadraticCurveTo(-9, -118, -3.5, ate);
    c.moveTo(0, -150);
    c.quadraticCurveTo(9, -118, 3.5, ate);
    c.stroke();
  }
  function sombra(c) {
    c.fillStyle = 'rgb(4 20 4/.38)';
    c.beginPath();
    c.arc(5, 8, 100, 0, 7);
    c.fill();
  }
  function disco(base, filete, arte) {
    return (c) => {
      sombra(c);
      c.fillStyle = base === BEGE ? '#cdb78f' : '#2f0004';
      c.beginPath();
      c.arc(1.5, 3.5, 99, 0, 7);
      c.fill();
      c.save();
      c.beginPath();
      c.arc(0, 0, 98, 0, 7);
      c.clip();
      if (typeof base === 'function') base(c);
      else {
        c.fillStyle = base;
        c.fillRect(-100, -100, 200, 200);
      }
      const g = c.createLinearGradient(-70, -80, 60, 90);
      g.addColorStop(0, 'rgb(255 255 255/.16)');
      g.addColorStop(0.45, 'rgb(255 255 255/0)');
      g.addColorStop(1, 'rgb(60 10 0/.16)');
      c.fillStyle = g;
      c.fillRect(-100, -100, 200, 200);
      c.restore();
      c.strokeStyle = filete;
      c.lineWidth = 2.6;
      c.beginPath();
      c.arc(0, 0, 88, 0, 7);
      c.stroke();
      arte(c);
      c.fillStyle = typeof base === 'function' || base !== BEGE ? BEGE : VINHO;
      c.beginPath();
      c.arc(0, -88, 9, 0, 7);
      c.fill();
      c.fillStyle = '#12260c';
      c.beginPath();
      c.arc(0, -88, 5.4, 0, 7);
      c.fill();
      barbante(c, -88);
    };
  }
  // Forma chapada com o lado direito um tom mais escuro: é o mesmo sombreado em todos os desenhos
  function forma(c, d, cor, meio = 0) {
    const p = P(d);
    c.fillStyle = cor;
    c.fill(p);
    c.save();
    c.clip(p);
    c.fillStyle = 'rgb(40 0 0/.14)';
    c.fillRect(meio, -100, 200, 200);
    c.restore();
  }
  const laco = (c, y, cor) => {
    forma(
      c,
      `M0 ${y}C-9 ${y - 20} -37 ${y - 24} -37 ${y - 7}C-37 ${y + 8} -14 ${y + 8} 0 ${y}C14 ${y + 8} 37 ${y + 8} 37 ${y - 7}C37 ${y - 24} 9 ${y - 20} 0 ${y}z`,
      cor,
    );
    c.fillStyle = cor;
    c.beginPath();
    c.roundRect(-7, y - 8, 14, 14, 5);
    c.fill();
  };
  const linha = (c, d, cor, w) => {
    c.strokeStyle = cor;
    c.lineWidth = w;
    c.lineCap = c.lineJoin = 'round';
    c.stroke(P(d));
  };

  const D = {
    presente: disco(BEGE, VINHO, (c) => {
      c.save();
      c.translate(0, 8);
      forma(c, 'M-42 -4H42V44Q42 50 36 50H-36Q-42 50 -42 44z', VINHO);
      forma(c, 'M-50 -24H50Q53 -24 53 -21V-3Q53 0 50 0H-50Q-53 0 -53 -3V-21Q-53 -24 -50 -24z', VINHO);
      c.fillStyle = BEGE;
      c.fillRect(-53, 0, 106, 2.6);
      c.fillRect(-11, -24, 22, 74);
      c.fillStyle = VERDE;
      c.fillRect(-7.5, -24, 15, 74);
      laco(c, -27, VERDE);
      c.restore();
    }),
    sino: disco(BEGE, VINHO, (c) => {
      c.save();
      c.translate(0, 6);
      c.fillStyle = VERDE;
      c.beginPath();
      c.arc(0, 43, 11, 0, 7);
      c.fill();
      forma(
        c,
        'M0 -44C-26 -44 -34 -24 -35 0C-36 20 -42 28 -52 37Q-54 43 -47 43H47Q54 43 52 37C42 28 36 20 35 0C34 -24 26 -44 0 -44z',
        VINHO,
      );
      linha(c, 'M-36.5 13H36.5M-41 23H41', BEGE, 3);
      laco(c, -44, VERDE);
      c.restore();
    }),
    logo: disco(VINHO, BEGE, (c) => marca(c, LOGOM, 0, 3, 150 / LOGOM.w, BEGE, 19, true)),
    simbolo: disco(BEGE, VERDE, (c) => simbolo(c, 0, 5, 122, VERDE, 24)),
    cores: disco(
      (c) => {
        c.fillStyle = VINHO;
        c.fillRect(-100, -100, 100, 200);
        c.fillStyle = VERDE;
        c.fillRect(0, -100, 100, 200);
      },
      BEGE,
      (c) => {
        linha(c, 'M0 -76V-66M0 72V86', BEGE, 2.6);
        simbolo(c, 0, 5, 122, BEGE, 24);
      },
    ),
    letras: disco(BEGE, VINHO, (c) => {
      c.save();
      c.scale(104 / AA.w, 104 / AA.w);
      c.translate(-AA.x, -AA.y);
      c.fillStyle = VINHO;
      c.fill(aa);
      c.restore();
      linha(c, 'M-46 42H46', VERDE, 4);
    }),
    bolaV: bola('#a3121d', '#4d0106'),
    bolaB: bola('#fff6df', '#c9ae83'),
    bolaF: bola('#a3121d', '#4d0106', (c) => {
      c.strokeStyle = BEGE;
      c.lineWidth = 30;
      c.beginPath();
      c.ellipse(0, -16, 130, 34, 0, 0.2, Math.PI - 0.2);
      c.stroke();
      c.strokeStyle = VERDE;
      c.lineWidth = 9;
      c.stroke();
    }),
    floco: (c) => {
      barbante(c, -88);
      c.strokeStyle = BEGE;
      c.lineWidth = 11;
      c.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        c.save();
        c.rotate((i * Math.PI) / 3);
        c.stroke(P('M0 0V-88M0 -56L-20 -74M0 -56L20 -74M0 -28L-15 -42M0 -28L15 -42'));
        c.restore();
      }
    },
  };
  function bola(cor, escura, faixa) {
    return (c) => {
      sombra(c);
      c.save();
      c.beginPath();
      c.arc(0, 0, 98, 0, 7);
      c.clip();
      c.fillStyle = cor;
      c.fillRect(-100, -100, 200, 200);
      faixa && faixa(c);
      const g = c.createRadialGradient(-34, -38, 8, 0, 0, 112);
      g.addColorStop(0, 'rgb(255 255 255/.34)');
      g.addColorStop(0.3, 'rgb(255 255 255/.04)');
      g.addColorStop(0.55, escura + '00');
      g.addColorStop(1, escura);
      c.fillStyle = g;
      c.fillRect(-100, -100, 200, 200);
      c.restore();
      c.strokeStyle = 'rgb(255 255 255/.7)';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.beginPath();
      c.arc(0, 0, 74, 3.5, 4.15);
      c.stroke();
      c.fillStyle = '#d9c39a';
      c.beginPath();
      c.roundRect(-19, -114, 38, 22, 5);
      c.fill();
      c.fillStyle = 'rgb(60 20 0/.25)';
      c.fillRect(2, -114, 17, 22);
      barbante(c, -113);
    };
  }
  // Mockups do projeto, recortados dos slides e pendurados num cabide de madeira
  const FOTO = {};
  const foto = (c, n, x, y, w, h) => {
    c.save();
    c.shadowColor = 'rgb(4 14 4/.55)';
    c.shadowBlur = 9 * c.getTransform().a;
    c.shadowOffsetX = 3 * c.getTransform().a;
    c.shadowOffsetY = 6 * c.getTransform().a;
    c.imageSmoothingQuality = 'high';
    FOTO[n] && c.drawImage(FOTO[n], x - w / 2, y, w, h);
    c.restore();
  };
  const fio2 = (c, x, a, b) => {
    c.strokeStyle = '#d9c39a';
    c.lineWidth = 2.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 2, a);
    c.lineTo(x - 3, b);
    c.moveTo(x + 2, a);
    c.lineTo(x + 3, b);
    c.stroke();
  };
  function cabide(c, m) {
    c.strokeStyle = '#d9c39a';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-m, -112);
    c.lineTo(0, -150);
    c.lineTo(m, -112);
    c.stroke();
    c.fillStyle = '#3a1a0a';
    c.beginPath();
    c.roundRect(-m - 14, -113, 2 * m + 28, 10, 5);
    c.fill();
    c.fillStyle = '#8a5a34';
    c.beginPath();
    c.roundRect(-m - 14, -115, 2 * m + 28, 9, 4.5);
    c.fill();
    c.fillStyle = 'rgb(255 235 200/.3)';
    c.fillRect(-m - 8, -113.5, 2 * m + 16, 2);
  }
  Object.assign(D, {
    camisas: (c) => {
      fio2(c, -82, -108, -86);
      fio2(c, 82, -108, -86);
      foto(c, 'camisa-frente', -82, -90, 158, 193);
      foto(c, 'camisa-costas', 82, -90, 154, 193);
      cabide(c, 82);
    },
    enfeites: (c) => {
      foto(c, 'enfeite-claro', -80, -66, 146, 149);
      foto(c, 'enfeite-vinho', 80, -66, 146, 145);
      fio2(c, -80, -108, -50);
      fio2(c, 80, -108, -50);
      cabide(c, 80);
    },
    papelaria: (c) => {
      fio2(c, -84, -108, -84);
      fio2(c, 84, -108, -84);
      foto(c, 'cartao-frente', -84, -86, 158, 79);
      foto(c, 'cartao-verso', 84, -86, 158, 79);
      fio2(c, -84, -9, 12);
      fio2(c, 84, -9, 12);
      foto(c, 'assinatura', 0, 10, 218, 109);
      cabide(c, 84);
    },
  });
  const pronto = Promise.all(
    ['camisa-frente', 'camisa-costas', 'enfeite-claro', 'enfeite-vinho', 'cartao-frente', 'cartao-verso', 'assinatura'].map((n) => {
      const i = new Image();
      i.src = `m/${n}.webp`;
      return i.decode().then(
        () => (FOTO[n] = i),
        () => {},
      );
    }),
  );
  // Entrega cada enfeite já pintado no tamanho pedido (raio em pixels da tela) e com a sua moldura: largura, altura e centro
  const DISCO = [2.48, 2.72, 1.24, 1.56],
    LARGO = [3.7, 2.9, 1.85, 1.6],
    medida = (n) => (n === 'camisas' || n === 'enfeites' || n === 'papelaria' ? LARGO : DISCO);
  const pinta = (n, r) => {
    const m = medida(n),
      o = document.createElement('canvas');
    o.width = Math.ceil(m[0] * r);
    o.height = Math.ceil(m[1] * r);
    const c = o.getContext('2d');
    c.scale(r / 100, r / 100);
    c.translate(m[2] * 100, m[3] * 100);
    D[n](c);
    o.m = m;
    return o;
  };
  return { pinta, pronto, largo: (n) => medida(n) === LARGO };
})();
