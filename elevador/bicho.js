/* Quem visita: uma seta de mouse com perninhas. Muda de época junto com a tela. */
window.Bicho = (() => {
  const L = 110,
    A = 140; // caixa do desenho; pés em (55,130)
  const JEITO = {
    1: { f: '#fff', b: '#0c0d10', l: 5.5, o: '#0c0d10' },
    2: { b: '#1a4d8f', l: 3.4, o: '#0b2647' },
    3: { f: '#fff', b: '#15171c', l: 4, o: '#15171c' },
    4: { b: '#ffffffd8', l: 2.6, o: '#101a3c' },
  };
  function corpo(x) {
    x.beginPath();
    x.moveTo(0, -94);
    x.lineTo(33, -37);
    x.lineTo(11.5, -41);
    x.lineTo(9.5, -22);
    x.lineTo(-9.5, -22);
    x.lineTo(-11.5, -41);
    x.lineTo(-33, -37);
    x.closePath();
  }
  function membro(x, a, b, c, d, j, J, g) {
    x.beginPath();
    x.moveTo(a, b);
    x.quadraticCurveTo(j[0], j[1], c, d);
    x.lineCap = 'round';
    x.strokeStyle = J.b;
    x.lineWidth = g;
    x.stroke();
  }
  function copo(x, a, b, r, s = 1) {
    x.save();
    x.translate(a, b);
    x.rotate(r);
    x.scale(s, s);
    x.lineWidth = 2.4;
    x.strokeStyle = '#1b1511';
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(-7.5, -10);
    x.lineTo(7.5, -10);
    x.lineTo(5.5, 12);
    x.lineTo(-5.5, 12);
    x.closePath();
    x.stroke();
    x.fillStyle = '#f7f2e8';
    x.fill();
    x.fillStyle = '#a8743f';
    x.fillRect(-6.6, -4, 13.2, 9);
    x.fillStyle = '#231d19';
    x.beginPath();
    x.roundRect(-9, -14, 18, 5, 2);
    x.fill();
    x.restore();
  }
  // o: era, p (fase do passo), ar (0..1 no ar), ox/oy (olhar), ac (aceno), cp (copo), be (gole), sq (amassa), pi (pisca), v (lado), in (inclina), al (alegria), br (bravo)
  function desenha(x, o) {
    const J = JEITO[o.era],
      p = o.p || 0,
      anda = o.an || 0,
      ar = o.ar || 0;
    x.save();
    x.translate(55, 130);
    x.scale((o.v || 1) * (1 + (o.sq || 0) * 0.16), 1 - (o.sq || 0) * 0.16);
    x.lineJoin = 'round';
    // pernas
    for (const l of [-1, 1]) {
      const f = p + (l > 0 ? Math.PI : 0),
        fx = l * 8 + Math.sin(f) * 11 * anda + l * 5 * ar,
        fy = -Math.max(0, Math.cos(f)) * 8 * anda - ar * 7;
      membro(x, l * 5, -24, fx, fy - 2, [l * 6 + Math.sin(f) * 4 * anda + 3, -12 - ar * 3], J, J.l + 1.6);
      x.beginPath();
      x.ellipse(fx + 3, fy - 2, 6.6, 3.6, 0, 0, 7);
      x.fillStyle = J.b;
      x.fill();
    }
    const bob = Math.abs(Math.sin(p)) * 3.4 * anda;
    x.translate(0, -bob);
    x.translate(0, -22);
    x.rotate(-0.13 + (o.in || 0) + Math.sin(p) * 0.05 * anda);
    x.translate(0, 22);
    // braço de trás
    const bl = Math.sin(p) * 9 * anda;
    membro(x, -10, -36, -23 - bl * 0.3, -22 - ar * 26 + bl * 0.4, [-20, -34], J, J.l + 0.6);
    // corpo
    corpo(x);
    if (o.era == 1 || o.era == 3) {
      x.strokeStyle = J.b;
      x.lineWidth = J.l * 2;
      x.stroke();
      x.fillStyle = J.f;
      x.fill();
    } else if (o.era == 2) {
      x.strokeStyle = J.b;
      x.lineWidth = J.l * 2;
      x.stroke();
      const g = x.createLinearGradient(0, -94, 0, -22);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.5, '#cfeaff');
      g.addColorStop(0.54, '#7cc6fb');
      g.addColorStop(1, '#d9f3ff');
      x.fillStyle = g;
      x.fill();
      x.save();
      corpo(x);
      x.clip();
      x.fillStyle = '#ffffffb8';
      x.beginPath();
      x.ellipse(-13, -66, 13, 30, 0.5, 0, 7);
      x.fill();
      x.restore();
    } else {
      const g = x.createLinearGradient(-30, -90, 26, -22);
      g.addColorStop(0, '#ffffffd8');
      g.addColorStop(0.45, '#c9d6ff70');
      g.addColorStop(1, '#ffffffb0');
      x.fillStyle = g;
      x.fill();
      if (o.al > 0) {
        // feliz, ele fica branco: o sorriso aparece também de noite
        x.globalAlpha = o.al;
        x.fillStyle = '#f5f8ff';
        x.fill();
        x.globalAlpha = 1;
      }
      x.strokeStyle = J.b;
      x.lineWidth = J.l;
      x.stroke();
    }
    // a raiva sobe de baixo para cima, como num termômetro
    const br = o.br || 0;
    if (br > 0.02) {
      x.save();
      corpo(x);
      x.clip();
      x.fillStyle = o.era == 1 ? '#ff7a63' : '#ff4f38b8';
      x.fillRect(-40, -22 - 74 * br, 80, 80);
      x.restore();
    }
    // rosto
    const ex = lim(o.ox || 0) * 3.2,
      ey = lim(o.oy || 0) * 2.4,
      pi = Math.max(o.pi || 0, (o.be || 0) > 0.6 ? 1 : 0);
    x.fillStyle = J.o;
    for (const l of [-1, 1]) {
      x.beginPath();
      if (pi > 0.5 || o.al > 0.5) {
        x.strokeStyle = J.o;
        x.lineWidth = 2.6;
        x.lineCap = 'round';
        x.arc(l * 7.5 + ex, -53 + ey + (o.al > 0.5 ? 1.5 : -1.5), 3.6, o.al > 0.5 ? Math.PI * 1.1 : 0.2, o.al > 0.5 ? Math.PI * 1.9 : Math.PI - 0.2);
        x.stroke();
      } else if (br > 0.15) {
        x.ellipse(l * 7.5 + ex, -51.5 + ey, 2.9, 3.1, 0, 0, 7);
        x.fill();
        // sobrancelha
        x.strokeStyle = J.o;
        x.lineWidth = 3;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(l * 12.5 + ex, -60.5 + ey);
        x.lineTo(l * 3.4 + ex, -56 + ey);
        x.stroke();
      } else {
        x.ellipse(l * 7.5 + ex, -54 + ey - (o.su ? 1.5 : 0), 3.1 + (o.su || 0) * 0.9, 4.3 + (o.su || 0) * 1.6, 0, 0, 7);
        x.fill();
      }
    }
    if (o.al > 0.5) {
      // sorriso aberto
      x.fillStyle = J.o;
      x.beginPath();
      x.arc(ex, -47.5 + ey, 5, 0, Math.PI);
      x.closePath();
      x.fill();
    } else if (o.su > 0.3) {
      x.fillStyle = J.o;
      x.beginPath();
      x.ellipse(ex, -42 + ey, 3.6, 4.6, 0, 0, 7);
      x.fill();
    } else if (!(o.be > 0.4)) {
      x.strokeStyle = J.o;
      x.lineWidth = br > 0.15 ? 2.8 : 2.2;
      x.beginPath();
      if (br > 0.15) x.arc(ex, -39.5 + ey, 4.4, Math.PI * 1.15, Math.PI * 1.85);
      else x.arc(ex, -48 + ey, 3.6, 0.35, Math.PI - 0.35);
      x.stroke();
    }
    // fumacinha
    if (br > 0.5)
      for (const l of [-1, 1]) {
        const q = ((o.t || 0) * 1.9 + (l > 0 ? 0.5 : 0)) % 1;
        x.beginPath();
        x.arc(l * (17 + q * 12), -84 - q * 16, 3.4 + q * 5, 0, 7);
        x.fillStyle = `rgba(255,255,255,${o.era == 1 ? (q < 0.8 ? 1 : 0) : 0.95 * (1 - q)})`;
        x.fill();
        if (o.era != 4 && (o.era != 1 || q < 0.8)) {
          x.lineWidth = o.era == 1 ? 3 : 1.6;
          x.strokeStyle = J.b;
          x.globalAlpha = o.era == 1 ? 1 : 1 - q;
          x.stroke();
          x.globalAlpha = 1;
        }
      }
    // braço da frente
    const ac = o.ac || 0,
      be = o.be || 0;
    if (o.cp) {
      const hx = 27 - 15 * be,
        hy = -33 - 15 * be;
      membro(x, 10, -35, hx, hy + 3, [24, -24 - be * 6], J, J.l + 0.6);
      copo(x, hx + 1, hy - 2, -0.95 * be + 0.06, 1);
    } else {
      const w = Math.sin((o.t || 0) * 13) * 7 * ac;
      membro(x, 10, -36, 24 + ac * 9 + w + bl * 0.3, -22 - ac * 50 - ar * 26 * (1 - ac) - bl * 0.4, [24 + ac * 8, -34 - ac * 4], J, J.l + 0.6);
    }
    x.restore();
  }
  const lim = (v) => Math.max(-1, Math.min(1, v));
  // versão em pixel, para a primeira época
  function pixel(c, o, e) {
    const k = 0.42;
    c.width = Math.round(L * k);
    c.height = Math.round(A * k);
    const x = c.getContext('2d', { willReadFrequently: true });
    x.scale(k, k);
    desenha(x, o);
    const d = x.getImageData(0, 0, c.width, c.height),
      q = d.data;
    for (let i = 0; i < q.length; i += 4) {
      const v = q[i + 3] > 120;
      q[i + 3] = v ? 255 : 0;
      if (v && Math.abs(q[i] - q[i + 2]) < 24) q[i] = q[i + 1] = q[i + 2] = q[i] > 128 ? 255 : 12;
    }
    x.putImageData(d, 0, 0);
  }
  return { L, A, desenha, pixel };
})();
