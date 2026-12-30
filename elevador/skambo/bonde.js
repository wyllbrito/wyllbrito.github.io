// O bonde do final. Cada skate tem o próprio ritmo: remada (acelera de uma vez e perde embalo), cruzeiro que ora
// ultrapassa ora fica para trás, e curva. Os números foram sorteados por um teste que recusa qualquer trajeto em que
// dois skates se encostem do começo ao fim da cena, então mexer em um valor pede refazer o teste.
const V = 21,
  lim = (x) => Math.min(1, Math.max(0, x));
// [centro x, z] [cruzeiro: quanto, período, fase] [remada: quanto, período, fase] [curva: quanto, período, fase] [entra em, leva, vem de quanto para o lado]
export const TRAJETOS = /*T*/ [
  [
    [-6.8, 6.19],
    [5.81, 12.85, 4.54],
    [0.68, 2.59, 4.59],
    [1.06, 6.4, 0.77],
    [1.39, 3.16, -8.74],
  ],
  [
    [-6.64, -6.82],
    [4.55, 11.57, 4.61],
    [0.6, 3.41, 5.14],
    [3.51, 8.64, 3.07],
    [1.34, 3.12, 3.71],
  ],
  [
    [-19.36, 13.32],
    [6.53, 9.04, 3.82],
    [0.86, 2.55, 4.03],
    [2.72, 6.38, 6.04],
    [1.97, 3.81, 0.97],
  ],
  [
    [-26.33, -10.52],
    [4.65, 12.75, 3.68],
    [0.83, 3.32, 2.83],
    [0.92, 8.9, 1.97],
    [2.42, 3.49, -9.46],
  ],
  [
    [-27.85, 3.35],
    [9.79, 11.96, 3.05],
    [0.89, 2.65, 3.82],
    [4.44, 6.47, 1.25],
    [2.92, 4.13, -10.47],
  ],
  [
    [-37.07, -4.71],
    [7.78, 10.85, 1.1],
    [1.06, 3.2, 0.82],
    [1.51, 5.51, 5.24],
    [3.44, 4.01, -9.16],
  ],
  [
    [-32.51, 19.27],
    [5.45, 11.52, 1.19],
    [0.76, 2.46, 2.84],
    [0.87, 5.58, 6.11],
    [3.7, 3.94, -0.71],
  ],
  [
    [-41.26, 9.58],
    [5.08, 11.3, 2.42],
    [1.04, 3.32, 0.87],
    [3.83, 7.06, 2.58],
    [4.14, 3.04, 5.15],
  ],
  [
    [-39.82, -19.66],
    [7.14, 14.98, 1.38],
    [0.96, 2.79, 5.24],
    [1.7, 5.76, 1.62],
    [4.52, 3.09, 3.48],
  ],
  [
    [-54.68, -11],
    [8.99, 10.54, 2.07],
    [0.81, 2.78, 3.78],
    [1.05, 5.64, 2.04],
    [5.11, 3.31, -8.71],
  ],
]; /*T*/
// [skate, segundo, giros]: ollie quando não há giro, flip quando há
export const MANOBRAS = [
  [1, 9.6, 0],
  [4, 12.8, 1],
  [0, 16.4, 0],
  [6, 19.6, -1],
  [3, 23, 0],
  [2, 26.6, 1],
];
const DURA = 0.78,
  ALTURA = 3.3;
// O tempo de rolagem para junto com o embalo do skate principal
export const PARA = [32.2, 37.2];
export const rolo = (s) => {
  const [a, b] = PARA,
    u = lim((s - a) / (b - a));
  return Math.min(s, a) + (b - a) * (u - u * u * u + (u * u * u * u) / 2);
};
const onda = (t, [q, p, f]) => q * Math.sin((t * 6.28318) / p + f);
const remada = (t, [q, p, f]) => {
  const a = (t * 6.28318) / p + f;
  return -q * Math.sin(a + 0.62 * Math.sin(a));
};
const lugar = (P, s) => {
  const t = rolo(s),
    k = lim((s - P[4][0]) / P[4][1]),
    e = Math.pow(1 - k, 2.3);
  return [P[0][0] + onda(t, P[1]) + remada(t, P[2]) + (58 - P[0][0]) * e, P[0][1] + onda(t, P[3]) + P[4][2] * e];
};
// O skate de quem visita também rema e abre um pouco a curva
const MEU = [
  [0, 0],
  [1.1, 11, 0],
  [0.5, 3.1, 1.2],
  [0.55, 7.4, 0],
];
export const meu = (s) => {
  const t = rolo(s),
    k = lim((s - 1.5) / 4),
    q = k * k * (3 - 2 * k);
  return [(onda(t, MEU[1]) + remada(t, MEU[2])) * q, onda(t, MEU[3]) * q];
};
export function pose(P, s, i = -1) {
  const [x, z] = lugar(P, s),
    d = 0.04,
    [xa, za] = lugar(P, s - d),
    [xb, zb] = lugar(P, s + d),
    dz = (zb - za) / 2 / d,
    acel = (zb - 2 * z + za) / d / d,
    u = lim((s - PARA[0]) / (PARA[1] - PARA[0])),
    v = V * (1 - u * u * (3 - 2 * u)) - (xb - xa) / 2 / d;
  const r = {
    x,
    z,
    y: 0,
    rumo: Math.atan2(dz, Math.max(v, 6)),
    deita: Math.max(-0.16, Math.min(0.16, -acel * 0.035)),
    bico: 0,
    giro: 0,
    entrou: s > P[4][0],
  };
  for (const [n, ini, g] of MANOBRAS)
    if (n === i && s > ini && s < ini + DURA) {
      const w = (s - ini) / DURA;
      r.y = ALTURA * 4 * w * (1 - w);
      r.bico = -0.62 * Math.sin(w * 6.28318) * (1 - w * 0.45);
      r.giro = g * 6.28318 * w * w * (3 - 2 * w);
    }
  return r;
}
