/* Entradas: botões, gestos, projetos, idioma e a hora de ligar o monitor. */

/* ---------- botões invisíveis sobre o que está desenhado ---------- */
const HT = [];
const bts = $('#bts');
function add(id, r, on, nome, fn, op = {}) {
  const e = document.createElement(op.a ? 'a' : 'button');
  if (op.a) {
    e.href = op.a;
    e.target = '_blank';
    e.rel = 'noopener';
  } else e.type = 'button';
  e.hidden = true;
  e.addEventListener('pointerenter', (q) => q.pointerType == 'mouse' && ((hov = id), (mexeu = performance.now())));
  e.addEventListener('pointerleave', () => hov == id && (hov = null));
  e.addEventListener('focus', () => e.matches(':focus-visible') && ((hov = id), (mexeu = performance.now())));
  e.addEventListener('blur', () => hov == id && (hov = null));
  if (fn) e.addEventListener('click', (q) => !e.arrastou && fn(q));
  op.usa?.(e);
  bts.append(e);
  HT.push({ id, e, r, on, nome, v: false, s: '', m: op.m });
}
function poe() {
  for (const h of HT) {
    const v = h.on();
    if (v !== h.v) {
      h.v = v;
      h.e.hidden = !v;
      if (!v && hov == h.id) hov = null;
    }
    if (!v) continue;
    const [a, b, w, k] = h.r(),
      p = naTela(a, b),
      q = naTela(a + w, b + k),
      s = `left:${p[0].toFixed(1)}px;top:${p[1].toFixed(1)}px;width:${(q[0] - p[0]).toFixed(1)}px;height:${(q[1] - p[1]).toFixed(1)}px`;
    if (s !== h.s) {
      h.s = s;
      h.e.style.cssText = s;
    }
  }
}
function nomes() {
  document.documentElement.lang = L ? 'en' : 'pt-BR';
  for (const h of HT) h.e.setAttribute('aria-label', h.nome());
}
const naMesa = () => S < 0.5 && aberto < 0,
  icone = (i) => {
    const [x, y, w, h] = M.casas[i];
    return [x + 4, y - S * M.A * 1.04, w - 8, h - 8];
  },
  expl = (i) => cel && i == 4; // no celular, a quinta pasta é a das explorações
P.forEach((p, i) => add('i' + i, () => icone(i), () => naMesa() && !!M.casas[i], () => t(E.abrir) + ' ' + t(expl(i) ? E.expl : p.n), () => (expl(i) ? vai(NA) : vai(p.a, () => abre(i)))));
add('i' + N, () => icone(N), naMesa, () => t(E.ler), () => {
  // o arquivo abre e guarda a janelinha
  nota.fora = !nota.fora;
  nota.x = nota.y = 0;
  maiorNota(0);
});
add('i' + (N + 1), () => icone(N + 1), naMesa, () => t(E.cv), null, { a: '#', usa: (e) => (window.linkCV = e) });
// maximizar o leia-me redesenha a janelinha maior
function maiorNota(v) {
  if (!!nota.gr == !!v) return;
  nota.gr = v;
  nota.x = nota.y = 0;
  borda();
}
/* a janelinha do leia-me se arrasta como as de antigamente */
add('nota', () => [M.nota.x + nota.x, M.nota.y + nota.y - S * M.A * 1.16, M.nota.w, cel ? 34 : 38], () => naMesa() && !nota.fora, () => t(E.ler), null, {
  usa(e) {
    e.className = 'arrasta';
    e.tabIndex = -1;
    let d = null;
    e.addEventListener('pointerdown', (q) => {
      // com o dedo, passar por cima dela desce, como no resto da tela
      if (q.button || q.pointerType != 'mouse') return;
      d = [q.clientX, q.clientY, nota.x, nota.y];
      e.setPointerCapture(q.pointerId);
      q.stopPropagation();
    });
    e.addEventListener('pointermove', (q) => {
      if (!d) return;
      mexeu = performance.now();
      nota.x = lim(d[2] + (q.clientX - d[0]) / M.z, -M.nota.x + 4, M.W - M.EW - M.nota.x - M.nota.w - 4);
      nota.y = lim(d[3] + (q.clientY - d[1]) / M.z, -M.nota.y + 4, M.A - M.nota.y - 60);
    });
    const sai = () => (d = null);
    e.addEventListener('pointerup', sai);
    e.addEventListener('pointercancel', sai);
  },
});
add('vis', () => [V.x - V.h * 0.3, V.y - V.h * 0.95, V.h * 0.6, V.h * 0.95], () => S < 0.02 && liga > 2 && aberto < 0, () => t(E.descer), () => passo(1), { usa: (e) => (e.tabIndex = -1) });
P.forEach((p, i) =>
  add('j' + i, () => {
      const [x, y, w, h] = lugar(i),
        a = Math.max(0, y),
        b = Math.min(M.A, y + h);
      return [x, a, w, Math.max(0, b - a)];
    }, () => aberto < 0 && !p.min && Math.abs(S - p.a) < 1.2 && lugar(i)[1] < M.A - 12, () => t(E.abrir) + ' ' + t(p.r), () => vai(p.a, () => abre(i))),
);
/* os botões de cada janela: fechar também só guarda, e a pasta fica no lugar */
const folga = ([a, b, w, h]) => (cel ? [a - 2, b - 11, w + 4, h + 20] : [a - 1, b - 3, w + 2, h + 6]);
P.forEach((p, i) => {
  const vista = () => aberto < 0 && !p.min && Math.abs(S - p.a) < 0.3,
    r = (k) => () => {
      const [x, y] = lugar(i),
        [a, b, w, h] = folga(T.x.jan[i].v.bt[k]);
      return [x + a, y + b, w, h];
    },
    guarda1 = () => {
      p.min = 1;
      gira();
      setTimeout(() => HT.find((h) => h.id == 'm' + i)?.e.focus({ preventScroll: true }), 420);
    };
  add('wa' + i, r('a'), vista, () => t(E.min) + ' ' + t(p.n), guarda1);
  add('wb' + i, r('b'), vista, () => t(E.max) + ' ' + t(p.n), () => vai(p.a, () => abre(i)));
  add('wc' + i, r('c'), vista, () => t(E.fex) + ' ' + t(p.n), guarda1);
  add('m' + i, () => lugarMin(i), () => aberto < 0 && !!p.min && p.mk > 0.8 && Math.abs(S - p.a) < 1.2, () => t(E.abrir) + ' ' + t(p.n), () => {
    p.min = 0;
    gira();
  });
});
for (const k of ['a', 'b', 'c'])
  add('n' + k, () => {
      const [a, b, w, h] = folga(T.x.nota.bt[k]);
      return [M.nota.x + nota.x + a, M.nota.y + nota.y - S * M.A * 1.16 + b, w, h];
    }, () => naMesa() && !nota.fora, () => t(k == 'b' ? E.max : k == 'a' ? E.min : E.fex) + ' ' + t(E.ler), () => (k == 'b' ? maiorNota(!nota.gr) : (nota.fora = true)));
add('eu', () => Gente.caixaW(), () => cartaA && aberto < 0, () => t(E.eu), () => {
  toque = 1.95;
  mexeu = performance.now();
}, { usa: (e) => (e.tabIndex = -1) });
const AC = { ini: () => (Iniciar.aberto ? Iniciar.fecha() : Iniciar.abre()), mesa: () => vai(0), proj: () => vai(S > 0.6 && S < FIM - 0.5 && Math.round(Alvo) != 1 ? 1 : Math.max(1, Math.min(NA, Math.round(Alvo)))), sobre: () => sobre(), cont: () => vai(FIM, null, 1) };
function botoesBarra() {
  for (const it of M.it) if (!HT.some((h) => h.id == 't' + it.k)) add('t' + it.k, () => { const q = M.it.find((o) => o.k == it.k); return q ? [q.x, M.A + 3, q.w, M.TB - 6] : [0, 0, 0, 0]; }, () => aberto < 0 && M.it.some((o) => o.k == it.k), () => (it.k == 'mesa' ? t(E.mesa) : it.k == 'ini' ? t(E.todos) : t(E[it.k])), AC[it.k]);
}
// no celular o trilho é fino: encostar nele abre a barra, e aí aparecem as setas
const aberta = () => aberto < 0 && (!cel || Bar > 0.6);
add('tri', () => [M.W - 26, 0, 26, M.A], () => cel && aberto < 0 && Bar <= 0.6, () => t(E.elev), () => (tocada = 2.6), {
  usa(e) {
    e.tabIndex = -1;
    e.addEventListener('pointerdown', () => ((tocada = 2.6), gira()));
  },
});
add('su', () => [M.W - M.EB, 0, M.EB, M.ba], aberta, () => t(E.subir), () => passo(-1));
add('cab', () => [M.W - Math.max(M.BW ?? 0, 32), cabY(S), Math.max(M.BW ?? 0, 32), M.th], () => aberto < 0, () => t(E.elev), null, {
  usa(e) {
    e.className = 'cab';
    e.addEventListener('pointerdown', (q) => {
      if (q.button) return;
      arr = { y: q.clientY, s: S };
      tocada = 1.4;
      e.setPointerCapture(q.pointerId);
      q.stopPropagation();
    });
    e.addEventListener('pointermove', (q) => {
      if (!arr) return;
      mexeu = performance.now();
      const d = (q.clientY - arr.y) / M.z / (M.A - M.ba * 2 - 4 - M.th);
      Alvo = lim(arr.s + d * FIM, 0, FIM);
      gira();
    });
    const sai = () => {
      if (!arr) return;
      arr = null;
      alvo(Math.round(Alvo));
    };
    e.addEventListener('pointerup', sai);
    e.addEventListener('pointercancel', sai);
  },
});
add('de', () => [M.W - M.EB, M.A - M.ba, M.EB, M.ba], aberta, () => t(E.descer), () => passo(1));
add('rec', Recado.ret, Recado.vista, () => t(E.rec), () => vai(FIM, null, 1));
add('hr', () => [M.hr.x - 4, M.A + 3, M.hr.w - 8, M.TB - 6], () => !cel && aberto < 0, () => new Date().toLocaleDateString(L ? 'en-US' : 'pt-BR', { dateStyle: 'full' }), null, { usa: (e) => (e.tabIndex = -1) });
add('lg', () => [M.lg.x, M.A + 3, M.lg.w, M.TB - 6], () => aberto < 0, () => t(E.idioma), () => {
  L = 1 - L;
  guarda('wyll-lang', L ? 'en' : 'pt');
  glitch = CALMO ? 0 : 0.8;
  escreve();
  borda();
});
/* clique no trilho: vai para aquela altura */
$('#tela').addEventListener('click', (e) => {
  if (e.target != $('#tela') && e.target != vidro && e.target != bts) return;
  const b = $('#tela').getBoundingClientRect(),
    x = (e.clientX - b.left) / M.z,
    y = (e.clientY - b.top) / M.z;
  if (aberto < 0 && x > M.W - M.BW && y > M.ba && y < M.A - M.ba) alvo(Math.round(lim((y - M.ba - M.th / 2) / (M.A - M.ba * 2 - M.th)) * FIM));
});

/* ---------- um gesto, um andar ---------- */
let wa = 0,
  wt = 0,
  wl = 0,
  wp = 0;
const livre = (e) => aberto < 0 && !Carta.aberta && !e.target.closest?.('#carta,#menu');
addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || !livre(e)) return;
    e.preventDefault();
    const n = e.timeStamp, // a hora do gesto, não a de quando a página conseguiu ler
      d = e.deltaY * (e.deltaMode ? 34 : 1),
      ad = Math.abs(d);
    if (n - wt > 150 || Math.sign(d) != Math.sign(wa)) wa = wl = wp = 0;
    wa += d;
    const forte = ad >= wp * 0.97;
    wp = ad;
    wt = n;
    if (!wl ? Math.abs(wa) >= 20 : forte && Math.abs(wa) >= 260 && n - wl > 400) {
      wl = n;
      wa = Math.sign(d) * 0.01;
      passo(Math.sign(d));
    }
  },
  { passive: false },
);
let to = null;
$('#palco').addEventListener('pointerdown', (e) => {
  if (e.pointerType == 'mouse' || !e.isPrimary || !livre(e)) {
    if (!e.isPrimary) to = null;
    return;
  }
  dedoX = (e.clientX - $('#tela').getBoundingClientRect().left) / M.z;
  dedoT = tempo;
  to = { y: e.clientY, x: e.clientX, s: S, a: Math.round(Alvo), t: performance.now(), m: false, e: e.target };
});
addEventListener('pointermove', (e) => {
  // antes de a tela ter tamanho a conta daria um número impossível, e o fundo sumiria
  const b = e.pointerType == 'mouse' && $('#tela').getBoundingClientRect();
  if (b && b.width) {
    mx = lim(((e.clientX - b.left) / b.width) * 2 - 1, -1.2, 1.2);
    my = lim(((e.clientY - b.top) / b.height) * 2 - 1, -1.2, 1.2);
    mexeu = performance.now();
    ratoT = tempo;
  }
  if (!to || !e.isPrimary) return;
  const d = to.y - e.clientY;
  if (!to.m && Math.abs(d) > 9 && Math.abs(d) > Math.abs(e.clientX - to.x)) {
    to.m = true;
    arr = arr || { dedo: 1 };
    const b = to.e.closest('button,a');
    if (b) {
      b.arrastou = true;
      setTimeout(() => (b.arrastou = false), 700);
    }
  }
  if (to.m) {
    Alvo = lim(to.s + lim(d / (M.F * M.z * 0.86), -1, 1), 0, FIM);
    mexeu = performance.now();
    gira();
  }
});
const solto = (e) => {
  if (!to || !e.isPrimary) return;
  if (to.m) {
    const d = to.y - e.clientY,
      v = d / Math.max(1, performance.now() - to.t);
    arr = null;
    alvo(Math.abs(d) > 34 && (Math.abs(v) > 0.22 || Math.abs(d) > M.F * 0.26) ? to.a + Math.sign(d) : to.a);
  }
  // um toque no gramado leva o cursor de quem visita até lá
  if (!to.m && tg > 0.6 && Alvo == FIM && !to.e.closest('button,a,#contato')) Gente.vai(e.clientX, e.clientY);
  to = null;
};
addEventListener('pointerup', solto);
addEventListener('pointercancel', (e) => {
  if (to?.m) {
    arr = null;
    alvo(to.a);
  }
  to = null;
});
addEventListener('keydown', (e) => {
  if (aberto >= 0 || Carta.aberta || Iniciar.aberto || e.ctrlKey || e.metaKey || e.altKey) return;
  const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (d) {
    e.preventDefault();
    passo(d);
  } else if (e.key == 'Home') vai(0);
  else if (e.key == 'End') vai(FIM);
  else if (e.key == ' ' && e.target == document.body) {
    e.preventDefault();
    passo(e.shiftKey ? -1 : 1);
  }
});

/* ---------- o WB é o botão de ligar: apertou, a imagem do tubo se fecha e a primeira versão aparece ---------- */
function desliga(e) {
  const a = e.currentTarget;
  if (a.target == '_blank' || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (CALMO) return void (location.href = a.href);
  parado = true;
  const s = $('#tela').animate(
    [
      { transform: 'none', filter: 'brightness(1)', easing: 'cubic-bezier(.7,0,.9,.4)' },
      { transform: 'scale(1,.007)', filter: 'brightness(4) saturate(.3)', offset: 0.5, easing: 'cubic-bezier(.5,0,.4,1)' },
      { transform: 'scale(.004,.007)', filter: 'brightness(6) saturate(0)', offset: 0.88 },
      { transform: 'scale(0,.007)', filter: 'brightness(6)' },
    ],
    { duration: 560, fill: 'forwards' },
  );
  s.onfinish = () => (location.href = a.href);
  addEventListener(
    'pageshow',
    (q) => {
      if (!q.persisted) return;
      s.cancel();
      parado = false;
      gira();
    },
    { once: true },
  );
}
$('#wb').addEventListener('click', desliga);

/* ---------- textos do contato ---------- */
const CREDITO = [
  ['Direção criativa, design e fotografias: Wyllams\u00a0Brito.', 'Código e animação com apoio de IA.'],
  ['Creative direction, design and photography: Wyllams\u00a0Brito.', 'Code and animation with AI support.'],
];
// o monitor é um modelo 3D com licença CC BY 4.0, que pede autoria, link e aviso de que foi adaptado
const MONITOR = () => {
  const a = (u, s) => `<a href="${u}" target=_blank rel=noopener>${s}</a>`;
  return `${L ? '3D monitor' : 'Monitor 3D'}: ${a('https://skfb.ly/o9BvF', 'fizyman')} (${a('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}), ${L ? 'adapted' : 'adaptado'}`;
};
function escreve() {
  contato.innerHTML = `<h2>${t(HOME['contact-title']).replace(') ', ')<br>')}</h2><p>${t(HOME['contact-desc'])}</p>
<button class="mail" id=mail><span class=en>wyllbrito@outlook.com</span><b><i>${t(HOME['contact-copy'])}</i><i>${L ? 'Email copied' : 'E-mail copiado'}</i></b></button>
<div class=lk><a href="https://www.linkedin.com/in/wyllamsbrito/" target=_blank rel=noopener>LinkedIn</a><a href="${CV()}" target=_blank rel=noopener>${L ? 'Download résumé (PDF)' : 'Baixar currículo (PDF)'}</a></div>
<div class=pe><button id=sobe>${L ? 'Back to top' : 'Voltar ao início'}</button><small><span>${t(HOME['footer-rights'])}</span>${CREDITO[L].map((s) => `<span>${s}</span>`).join('')}${cel ? '' : `<span>${MONITOR()}</span>`}</small><a class=wbm aria-label="${t(E.v1)}"><img src="i/wb.webp" alt="" draggable=false></a></div>`;
  const wm = $('.wbm', contato),
    wb = $('#wb');
  wm.href = wb.href;
  wm.target = wb.target;
  wm.onclick = desliga;
  let vz = 0;
  $('#mail').onclick = async () => {
    const m = $('#mail');
    let ok = false;
    try {
      await navigator.clipboard.writeText('wyllbrito@outlook.com');
      ok = true;
    } catch {
      const a = document.createElement('textarea');
      a.value = 'wyllbrito@outlook.com';
      a.style.cssText = 'position:fixed;opacity:0';
      document.body.append(a);
      a.select();
      try {
        ok = document.execCommand('copy');
      } catch {}
      a.remove();
      m.focus();
    }
    if (!ok) return (location.href = 'mailto:wyllbrito@outlook.com');
    m.classList.add('ok');
    $('#diz').textContent = L ? 'Email copied' : 'E-mail copiado';
    clearTimeout(vz);
    vz = setTimeout(() => m.classList.remove('ok'), 2000);
    toque = Math.max(toque, 1.4);
  };
  $('#sobe').onclick = () => vai(0);
  window.linkCV.href = CV();
  cartaB.setAttribute('aria-label', t(E.sobre));
  $('#cartaB b').textContent = t(E.sobre);
  Carta.escreve(L);
  Gente.idioma();
  Iniciar.escreve();
  document.title = L ? 'Wyll Brito | UX Designer, iOS Developer' : 'Wyll Brito | UX Designer, iOS Developer';
  nomes();
}
// a carta abre na hora, de onde a pessoa clicou: não precisa descer até o térreo para ler
function sobre() {
  if (cartaA && Alvo == FIM) return Carta.abre(cartaB.getBoundingClientRect(), 1);
  const b = HT.find((h) => h.id == 'tsobre')?.e.getBoundingClientRect(),
    x = b?.width ? b.left + b.width / 2 : innerWidth / 2,
    y = b?.width ? b.top + b.height / 2 : innerHeight - 24;
  Carta.abre({ left: x - 22, top: y - 15, width: 44, height: 30 }, 1);
}
cartaB.onclick = () => Carta.abre(cartaB.getBoundingClientRect());

/* ---------- projetos ----------
   A janela da página sai de cima da janela do monitor e desliza até o lugar dela. Quem se mexe é a janela de verdade,
   em tamanho cheio: nenhuma foto é esticada. */
const proj = $('#proj'),
  barraP = $('#abrindo'),
  palco = $('#palco');
let quadroP = null;
// a imagem da capa na janela i, em px da página
function retTela(i) {
  const [x, y] = lugar(i),
    v = T.x.jan[i].v,
    w = P[i].ex && !cel ? Math.min(v.w, (v.h * 16) / 9) : v.w,
    p = naTela(x + v.x, y + v.y),
    q = naTela(x + v.x + w, y + v.y + v.h);
  return [M.x + p[0], M.y + p[1], q[0] - p[0], q[1] - p[1]];
}
// o monitor chega um pouco mais perto enquanto a página entra, e se afasta na volta
function chega(r, sim) {
  if (CALMO) return;
  palco.style.transformOrigin = `${r[0] + r[2] / 2}px ${r[1] + r[3] / 2}px`;
  const k = [{ transform: 'none' }, { transform: `scale(${cel ? 1.05 : 1.08})` }];
  palco.animate(sim ? k : k.reverse(), { duration: sim ? 520 : 460, easing: sim ? 'cubic-bezier(.4,0,.2,1)' : 'cubic-bezier(.2,.7,.2,1)' });
}
function espera(r) {
  barraP.style.cssText = `left:${r[0]}px;top:${r[1] + r[3] - 4}px;width:${r[2]}px`;
  barraP.getAnimations().forEach((a) => a.cancel());
  barraP.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 260, fill: 'both' });
  barraP.firstChild.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(.92)' }], { duration: 3200, delay: 200, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
}
// quando a página avisa que está pronta, ela entra por cima
function recebe(i) {
  const q = quadroP;
  let foi = 0;
  q.pronto = () => {
    if (foi++ || q != quadroP) return;
    const r = retTela(i);
    q.title = t(P[i].n);
    q.contentWindow.postMessage({ casa: 'entra', vt: K.C[P[i].id]?.v?.currentTime || 0, de: r }, '*');
    barraP.getAnimations().forEach((a) => a.cancel());
    // a página põe a janela no ponto de partida antes de aparecer
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        q.classList.add('on');
        chega(r, true);
        parado = true;
        for (const p of P) K.toca(p, false);
        q.focus();
      }),
    );
  };
}
function abre(i, deHist) {
  if (aberto >= 0) return;
  P[i].min = 0;
  P[i].mk = 0;
  aberto = i;
  poe();
  const p = P[i];
  if (!deHist) passoH('pushState', { p: i }, '#' + p.id);
  tamH = history.length;
  foto = () => {
    proj.hidden = false;
    quadroP = document.createElement('iframe');
    quadroP.title = t(p.n);
    quadroP.name = 'casa';
    quadroP.allow = 'fullscreen; accelerometer; gyroscope; autoplay; clipboard-write';
    quadroP.src = `../${p.id}/`;
    proj.prepend(quadroP);
    espera(retTela(i));
    recebe(i);
    const q = quadroP;
    q.addEventListener('load', () => setTimeout(() => q.pronto(), 3600), { once: true });
    setTimeout(() => q.pronto(), 7000);
    // no celular o monitor descansa, e a página carrega com a máquina livre
    if (cel) parado = true;
  };
  gira();
}
let depois = null,
  fechando = false,
  tamH = 0;
function fecha(f) {
  if (aberto < 0) return f?.();
  depois = f || null;
  // se a página do projeto criou passos próprios no histórico, a volta não passa por eles
  if (history.state?.p != null && history.length == tamH) {
    history.back();
    setTimeout(fechaJa, 500); // onde o histórico não responde, fecha do mesmo jeito
  } else {
    passoH('replaceState', null, location.pathname + location.search);
    fechaJa();
  }
}
/* de um projeto direto para outro: aparece o andar do outro, e a janela dele entra */
function troca(id) {
  const j = P.findIndex((p) => p.id == id);
  if (j < 0 || aberto < 0 || !quadroP) return;
  aberto = j;
  P[j].min = P[j].mk = 0;
  S = Alvo = P[j].a;
  Object.assign(Vis, { m: 'cabine', t: 9, espera: 0 });
  Vel = 0;
  passoH('replaceState', { p: j }, '#' + id);
  const q = quadroP;
  parado = false;
  foto = () => {
    q.classList.remove('on');
    setTimeout(() => {
      if (q != quadroP) return;
      espera(retTela(j));
      recebe(j);
      q.contentWindow.location.replace(new URL(`../${id}/`, location.href));
      setTimeout(() => q.pronto(), 5000);
    }, CALMO ? 1 : 240);
  };
  gira();
}
function fechaJa() {
  if (aberto < 0 || fechando) return;
  fechando = true;
  const i = aberto;
  // o texto pode ter mudado de idioma lá dentro
  const g0 = guarda('wyll-lang'),
    l = g0 == 'en' ? 1 : 0;
  if (g0 && l != L) {
    L = l;
    escreve();
    borda();
  }
  parado = false;
  gira();
  const r = retTela(i),
    q = quadroP;
  barraP.getAnimations().forEach((a) => a.cancel());
  if (q?.classList.contains('on')) {
    q.contentWindow.postMessage({ casa: 'sai', para: r }, '*');
    q.classList.add('sai');
    q.classList.remove('on');
    chega(r, false);
  }
  setTimeout(
    () => {
      q?.remove();
      quadroP = null;
      proj.hidden = true;
      aberto = -1;
      fechando = false;
      poe();
      HT.find((h) => h.id == 'j' + i)?.e.focus({ preventScroll: true });
      const f = depois;
      depois = null;
      f?.();
    },
    CALMO ? 20 : 430,
  );
}
addEventListener('popstate', (e) => {
  if (Carta.aberta) Carta.fechaJa();
  const i = e.state?.p;
  if (aberto >= 0 && i == null) fechaJa();
  else if (aberto < 0 && i != null) {
    S = Alvo = P[i].a;
    setTimeout(() => abre(i, 1), 60);
  }
});
addEventListener('message', (e) => {
  if (!quadroP || e.source != quadroP.contentWindow) return;
  const m = e.data?.casa;
  if (m == 'pronto') quadroP.pronto?.();
  if (m == 'volta') fecha();
  if (m == 'guarda') {
    // fechada lá dentro, a janela volta para o andar e se dobra na pasta
    const p = P[aberto];
    fecha(() => {
      p.min = 1;
      gira();
    });
  }
  if (m == 'ir') troca(e.data.id);
  if (m == 'inicio') fecha(() => vai(0));
  if (m == 'sobre') fecha(sobre);
  if (m == 'contato') fecha(() => vai(FIM, null, 1));
});

/* ---------- liga ---------- */
let rz = 0;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    mede();
    if (FT[0]?.cel !== cel) fotos(vizinhas()); // virou de lado: o corte da foto é outro
    borda();
    botoesBarra();
    nomes();
    gira();
  }, 90);
});
// o que não chega no prazo não segura a página
const noPrazo = (p, ms = 4000) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
const letra = (f) => noPrazo(document.fonts.load(f).catch(() => 0));
const imagem = (s) =>
  new Promise((r) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => r(i);
    i.onerror = () => r(null);
    i.src = s;
  });
(async () => {
  cel = innerWidth < 760 || innerHeight > innerWidth;
  // endereço direto: #projeto, #contato ou #sobre
  const h = location.hash.slice(1),
    i = P.findIndex((p) => p.id == h),
    andar = i >= 0 ? P[i].a : h == 'contato' || h == 'sobre' ? FIM : 0;
  // nenhuma imagem segura a página: numa conexão ruim ela abre sem a que falta, que entra quando chegar
  const vd = imagem('i/vidro.webp');
  const [, rf, wp] = await Promise.all([noPrazo(fotos([andar])), noPrazo(vd), cel ? null : noPrazo(imagem('i/wb-p.png')), cel ? null : noPrazo(moldura()), letra('600 16px G'), letra('700 40px N')]);
  const cps = Promise.all(P.map((p, i) => imagem(`../capas/${p.id}-640.webp`).then((m) => (CAPAS[i] = m))));
  const veio = await Promise.race([cps.then(() => 1), new Promise((r) => setTimeout(r, 1200))]);
  wbImg = wp;
  REF = g.tex(rf);
  if (!rf) vd.then((m) => m && (g.tex(m, 0, REF), gira()));
  mede();
  borda();
  botoesBarra();
  escreve();
  document.body.dataset.e = 1;
  if (i >= 0 || h == 'contato' || h == 'sobre') liga = 9;
  if (i >= 0) {
    passoH('replaceState', null, location.pathname);
    S = Alvo = P[i].a;
  }
  if (!veio) cps.then(() => borda());
  document.body.classList.add('pronta');
  gira();
  await K.carrega(P[i >= 0 ? i : 0]);
  if (i >= 0) abre(i);
  if (h == 'contato') vai(FIM, null, 1);
  if (h == 'sobre') sobre();
  fotos(vizinhas());
  await Promise.all(P.map((p) => K.carrega(p)));
  Gente.ok = 1;
})();
vidro.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  setTimeout(() => location.reload(), 300);
});
