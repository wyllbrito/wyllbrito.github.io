/* A história corre à parte dos projetos: uma conversa na bandeja, ao lado do relógio, sempre no mesmo lugar.
   O recado chega numa notificação em cima do relógio (iniciar.js), espera uns segundos e se recolhe. Na bandeja ficam a setinha dele e o nome:
   passar o mouse abre a conversa, clicar desce até ele.
   No celular não há bandeja: o recado é uma notificação do próprio aparelho, no alto da tela, por cima de tudo. */
const Recado = (() => {
  const FALA = { 0: 1, 2: 2, 4: 3, [NA]: 4 }; // andar: recado
  const visto = new Set(),
    cv = document.createElement('canvas');
  let m = 0, // o recado da vez
    t0 = 99, // há quanto tempo ele chegou
    k = 0, // quanto a bandeja está aberta
    al = 0,
    tex = null,
    ass = '',
    w0 = 70,
    w1 = 70;
  const F = (b) => FG(14.5, b ? 660 : 500);
  // a seta branca no disco verde: é a mesma que passeia pela tela
  function cara(x, a, b, d, e) {
    x.save();
    if (e == 1) rr(x, a, b, d, d, 0);
    else {
      x.beginPath();
      x.arc(a + d / 2, b + d / 2, d / 2, 0, 7);
    }
    x.fillStyle = '#2f7d36';
    x.fill();
    semS(x);
    x.translate(a + d * 0.27, b + d * 0.27);
    x.scale(d / 27, d / 27);
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(5.2, 14.4);
    x.lineTo(8, 8);
    x.lineTo(14.4, 5.2);
    x.closePath();
    x.lineJoin = 'round';
    x.lineWidth = 1.2;
    x.strokeStyle = x.fillStyle = '#fff';
    x.stroke();
    x.fill();
    x.restore();
  }
  // o que falta para a borda direita da caixa: a bandeja cresce para a esquerda e nada em volta se mexe
  const dir = () => M.lg.x - 8;
  const larg = () => mix(w0, w1, k);
  function mede() {
    const x = M.ctx;
    x.font = F(1);
    const a = x.measureText('wyll').width;
    x.font = F();
    w0 = 41 + a + 12;
    w1 = m ? w0 + x.measureText(t(E.m[m])).width + 11 : w0;
  }
  function anda(dt) {
    const a = Math.round(S),
      parou = Math.abs(S - a) < 0.12 && Math.round(Alvo) == a && !arr,
      dentro = S < FIM - 0.55 && (Gente.mesa.foi || S > 0.5 || Alvo > 0.5);
    al = cel ? 0 : lim(al + (dentro ? dt / 0.22 : -dt / 0.2));
    if (dentro && parou && FALA[a] && !visto.has(a) && aberto < 0) {
      visto.add(a);
      m = FALA[a];
      t0 = 0;
      mede();
      Iniciar.avisa(m);
    }
    if (!dentro || aberto >= 0 || Carta.aberta || Iniciar.aberto) Iniciar.cala();
    t0 += dt;
  }
  const mexendo = () => t0 < 1.6 || (al > 0 && al < 1);
  function pinta(e) {
    if (al <= 0.01) return;
    const L0 = 380,
      H0 = M.TB,
      l = larg(),
      txt = m ? t(E.m[m]) : '',
      n = CALMO ? 99 : Math.floor(t0 * 26),
      pisca = !CALMO && t0 < 1.5 ? Math.sin((t0 / 1.5) * Math.PI * 2) ** 2 : 0, // o botão pisca, como nos mensageiros de antigamente
      s = [e, l.toFixed(1), Math.min(n, txt.length), txt, pisca.toFixed(2), DQ, L, hov == 'rec'].join();
    if (s != ass) {
      ass = s;
      const q = DQ;
      if (cv.width != Math.ceil(L0 * q)) {
        cv.width = Math.ceil(L0 * q);
        cv.height = Math.ceil(H0 * q);
      }
      const x = cv.getContext('2d');
      x.setTransform(q, 0, 0, q, 0, 0);
      x.clearRect(0, 0, L0, H0);
      const a = L0 - l,
        yc = H0 / 2;
      {
        const y = 6,
          h = H0 - 11,
          r = e == 1 ? 0 : e == 2 ? 9 : e == 3 ? 5 : 16;
        rr(x, a, y, l, h, r);
        const on = hov == 'rec';
        x.fillStyle = e == 1 ? (on ? '#dcdee3' : '#c6c8ce') : e == 2 ? (on ? '#0f4c93b0' : '#0f4c9366') : e == 3 ? (on ? '#e3e7ee' : '#f0f2f6') : on ? '#ffffff3a' : '#ffffff1f';
        x.fill();
        if (pisca > 0.02) {
          x.globalAlpha = pisca * 0.55;
          x.fillStyle = '#7fd08a';
          x.fill();
          x.globalAlpha = 1;
        }
        if (e == 1) relevo(x, a, y, l, h, 1, 1.6);
        cara(x, a + 6, yc - 12.5, 25, e);
      }
      const tx = a + 39,
        c = e == 2 || e == 4 ? '#fff' : '#14161c';
      x.save();
      x.beginPath();
      x.rect(a, 0, l - 7, H0);
      x.clip();
      x.fillStyle = e == 1 || e == 3 ? '#1f6328' : '#d5f7d8';
      x.font = F(1);
      x.fillText('wyll', tx, yc + 5);
      const d = x.measureText('wyll').width + 9;
      x.font = F();
      x.fillStyle = c;
      x.globalAlpha = lim(k * 1.4);
      x.fillText(txt.slice(0, n), tx + d, yc + 5);
      x.restore();
      tex = g.tex(cv, 0, tex);
    }
    g.quad(tex, g.ret(dir() - L0, M.A + (1 - al) * 10, L0, H0), undefined, al);
  }
  return {
    anda,
    pinta,
    mede,
    mexendo,
    // onde o Wyll cai quando desce da primeira tela
    alvo: () => dir() - w0 / 2,
    de_novo: () => visto.delete(0),
    // tudo o que ele já disse, na ordem
    historia: () => [0, ...Object.keys(FALA).filter((a) => visto.has(+a)).map((a) => FALA[a])],
    vista: () => !cel && al > 0.6 && aberto < 0,
    ret: () => [dir() - larg(), M.A + 3, larg(), M.TB - 6],
  };
})();
