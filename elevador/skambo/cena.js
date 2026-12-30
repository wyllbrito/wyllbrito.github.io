// Cena da montagem: um skate só, com dois acabamentos (gravura na marca, realista na SKAMBAL).
// Tudo é função de est.t, a parada atual com fração: cada quadro pode ser desenhado em qualquer ordem.
import * as T from 'three';
import { TRAJETOS, PARA, pose, meu } from './bonde.js?v=7';
import { $, $$, calmo, raiz, corpo, en, L_, trocas, lista, rabisca, abre } from './comum.js?v=5';
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  mix = (a, b, k) => a + (b - a) * k;
const suave = (x) => x * x * x * (x * (x * 6 - 15) + 10);
const fase = (p, a, b) => suave(lim((p - a) / (b - a)));
const encaixa = (p, a, b) => {
  const x = lim((p - a) / (b - a)) - 1;
  return 1 + 2.2 * x * x * x + 1.2 * x * x;
}; // chega, passa um pouco e assenta
const rgb = (h) => {
  const n = parseInt(h.slice(1), 16);
  return new T.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};
const VERDE = '#024128',
  LIMA = '#e2f7bb',
  CREME = '#efe3c8',
  PRETO = '#141e18',
  VERM = '#b8342c';
const PALAVRA =
  'M208.5 180.4C231.5 176.6 246.3 161.9 248.5 140.7L249.0 135.9L249.0 87.2C249.0 36.7 249.0 35.0 248.0 30.8C247.0 26.9 244.8 20.4 243.8 18.7C235.2 4.1 223.8 -3.4 206.8 -5.8L202.6 -6.4L173.1 -6.2L143.6 -6.1L140.8 -5.5C121.8 -2.0 108.6 9.3 103.0 26.7C100.7 34.0 100.8 32.5 100.7 90.0L100.7 138.3L101.2 141.2C103.1 151.2 105.6 156.8 111.6 164.4C117.8 172.3 128.5 178.3 139.8 180.1C144.4 180.9 147.0 180.9 176.2 180.9L205.9 180.8L208.5 180.4ZM-114.9 179.5L-79.1 179.5L-78.5 179.0L-77.9 178.5L-77.9 169.0C-77.8 163.7 -77.8 157.4 -77.8 154.9C-77.7 152.4 -77.8 132.1 -77.9 109.8L-78.1 69.2L-78.6 68.6C-79.0 68.1 -79.5 67.9 -81.6 67.6C-90.0 66.4 -93.6 63.3 -94.8 56.1C-95.1 53.8 -95.3 34.6 -95.0 31.4C-94.2 23.5 -89.5 18.1 -82.8 17.2C-79.5 16.8 -78.8 16.6 -78.3 15.8L-77.9 15.1L-77.9 6.1C-77.9 -4.1 -77.9 -4.0 -79.7 -4.5C-81.0 -4.8 -133.9 -4.8 -135.3 -4.5C-137.2 -4.1 -145.7 4.0 -155.7 15.0C-157.7 17.3 -161.3 21.0 -163.6 23.3L-167.7 27.5L-169.3 27.5L-170.9 27.5L-176.9 21.2C-180.2 17.7 -183.5 14.2 -184.2 13.4C-184.9 12.5 -186.6 10.8 -187.9 9.5C-189.3 8.3 -192.7 4.8 -195.5 1.9C-198.3 -1.1 -201.0 -3.8 -201.5 -4.1L-202.4 -4.6L-230.1 -4.7C-249.3 -4.7 -258.1 -4.7 -258.8 -4.5C-260.5 -4.0 -260.5 -3.8 -260.5 6.3C-260.4 17.1 -260.6 16.5 -256.8 17.0C-249.7 18.0 -245.7 21.5 -243.8 28.4C-242.9 31.8 -243.2 55.1 -244.2 58.5C-245.6 63.8 -248.1 65.7 -255.0 67.2C-258.4 67.9 -259.2 68.1 -259.8 68.6L-260.4 69.3L-260.5 90.8C-260.7 120.5 -260.5 176.4 -260.2 177.6C-260.1 178.1 -259.7 178.7 -259.3 178.9L-258.7 179.4L-220.1 179.5C-174.5 179.6 -177.5 179.7 -177.0 177.2C-176.6 175.4 -176.6 68.5 -177.0 67.7C-177.5 66.6 -178.2 66.5 -182.9 66.5C-195.0 66.5 -199.6 64.0 -201.8 56.4L-202.3 54.4L-202.4 41.2L-202.5 28.0L-200.9 28.0L-199.2 28.0L-194.5 32.8C-191.9 35.5 -188.9 38.5 -187.7 39.6C-186.6 40.7 -182.3 45.0 -178.3 49.1C-171.1 56.3 -170.1 57.2 -169.0 57.2C-168.4 57.2 -164.9 54.2 -161.4 50.5C-159.9 48.9 -154.2 43.2 -148.8 37.8L-139.0 28.0L-137.5 28.0L-136.0 28.0L-136.0 40.9C-136.0 55.2 -136.1 55.8 -137.6 59.1C-140.3 64.7 -144.7 66.5 -155.5 66.5C-160.3 66.5 -160.8 66.6 -161.3 68.0C-161.7 69.2 -161.6 177.3 -161.1 178.2C-160.8 178.9 -160.3 179.2 -158.6 179.6C-158.4 179.7 -156.4 179.7 -154.4 179.6C-152.3 179.6 -134.6 179.5 -114.9 179.5ZM46.4 179.2C53.1 178.6 63.3 174.8 68.5 170.9C69.8 169.9 71.3 168.8 71.9 168.4C76.6 165.2 82.8 156.2 84.7 149.7C85.1 148.7 85.5 147.5 85.7 147.2C86.1 146.4 86.6 143.4 87.0 139.9C87.5 135.5 87.4 80.5 86.9 75.6C86.3 69.4 85.1 64.6 82.9 59.6C79.3 51.6 68.9 44.0 59.3 42.5L57.2 42.1L57.2 40.5L57.2 38.9L60.4 38.2C76.8 34.5 83.5 25.4 80.0 11.5C78.7 6.2 73.1 0.1 67.9 -1.6C59.0 -4.6 56.4 -4.8 20.9 -4.8C-69.6 -4.8 -62.2 -4.9 -62.9 -3.4C-63.5 -2.0 -63.4 13.6 -62.8 14.8C-62.3 15.7 -62.5 15.6 -57.6 16.6C-51.1 17.9 -47.1 22.6 -46.2 30.1C-45.8 33.7 -46.1 55.5 -46.6 57.4C-48.2 63.7 -51.8 66.7 -58.8 67.5C-61.8 67.9 -62.5 68.1 -62.9 69.1C-63.3 70.1 -63.5 176.7 -63.0 177.8C-62.9 178.1 -62.6 178.6 -62.3 178.9L-61.7 179.4L-28.2 179.5C14.6 179.7 42.9 179.6 46.4 179.2ZM0.9 66.3C-2.4 65.9 -2.3 66.4 -2.3 57.7L-2.4 51.0L-1.8 50.4L-1.2 49.9L13.6 49.8C23.6 49.8 28.9 49.8 30.0 50.0C39.1 51.6 39.9 63.4 31.1 65.9C29.5 66.4 4.8 66.7 0.9 66.3ZM160.0 65.9C153.8 63.6 153.3 62.0 153.1 43.9L152.9 30.6L153.5 28.0C154.8 21.7 157.8 18.3 163.7 16.7L165.6 16.1L174.8 16.2C195.6 16.2 197.6 19.2 196.9 49.9C196.6 59.7 195.4 63.1 191.2 65.4L189.9 66.1L187.2 66.1C181.3 66.1 177.9 62.5 176.6 55.0C175.8 49.8 174.4 50.0 173.0 55.4C171.4 61.9 170.2 63.7 166.5 65.5C165.1 66.3 161.4 66.5 160.0 65.9ZM3.6 31.3L-1.7 31.2L-2.2 30.7L-2.6 30.2L-2.6 23.9L-2.6 17.5L-2.1 16.9L-1.5 16.3L8.2 16.2C25.0 16.0 27.0 16.2 29.6 18.5C32.5 21.0 32.7 26.1 30.0 28.7C27.0 31.5 26.2 31.6 3.6 31.3ZM-164.0 -27.4C-137.9 -27.8 -119.3 -42.5 -115.6 -65.7C-114.9 -69.7 -114.8 -127.7 -115.4 -133.1C-116.9 -146.8 -122.4 -157.2 -130.9 -162.8C-135.6 -165.8 -137.5 -166.7 -143.9 -168.9C-152.0 -171.7 -161.8 -173.5 -175.2 -174.7C-177.0 -174.9 -180.1 -175.3 -182.1 -175.6C-184.2 -176.0 -187.5 -176.4 -189.4 -176.6C-196.8 -177.4 -201.4 -178.5 -204.7 -180.1C-212.8 -184.0 -211.4 -192.0 -202.2 -194.3C-200.1 -194.8 -181.6 -194.7 -178.8 -194.2C-173.5 -193.2 -168.6 -189.1 -167.7 -185.0C-167.6 -184.2 -167.2 -183.4 -166.7 -182.9L-166.0 -182.1L-152.2 -182.1C-144.6 -182.1 -137.2 -182.0 -135.8 -182.0C-134.3 -182.0 -130.9 -182.1 -128.3 -182.1L-123.5 -182.1L-122.9 -182.8L-122.4 -183.4L-122.6 -185.8C-123.4 -197.5 -131.8 -207.7 -144.3 -211.8C-151.8 -214.3 -154.9 -214.5 -192.0 -214.4C-225.4 -214.3 -230.0 -214.1 -235.9 -212.4C-249.1 -208.5 -254.6 -203.5 -257.4 -192.7L-258.1 -190.1L-257.9 -185.9C-257.3 -171.5 -244.8 -162.6 -220.5 -159.3C-218.5 -159.0 -214.8 -158.5 -212.3 -158.1C-209.8 -157.8 -205.5 -157.3 -202.8 -157.0C-192.1 -155.9 -183.5 -154.8 -180.9 -154.1C-180.0 -153.9 -178.1 -153.5 -176.6 -153.2C-168.7 -151.9 -165.5 -149.5 -165.5 -145.1C-165.5 -138.7 -167.5 -138.2 -191.4 -138.1C-206.7 -138.1 -207.9 -138.6 -209.5 -144.7C-210.6 -148.6 -209.7 -148.4 -225.8 -148.3C-259.3 -148.2 -259.4 -148.2 -260.0 -147.0C-260.3 -146.4 -260.4 -77.3 -260.1 -70.2L-259.9 -66.6L-258.6 -62.2C-255.4 -51.5 -253.3 -47.9 -246.6 -40.9C-240.3 -34.5 -231.4 -29.8 -222.4 -28.3C-221.6 -28.1 -220.1 -27.9 -219.1 -27.7C-216.0 -27.2 -184.7 -27.0 -164.0 -27.4ZM-28.3 -29.1C-27.9 -29.3 -27.5 -29.7 -27.3 -30.3C-27.0 -31.4 -26.8 -78.2 -27.0 -114.1L-27.1 -140.3L-27.9 -141.0C-28.4 -141.4 -29.0 -141.8 -29.2 -141.8C-32.4 -141.8 -39.2 -144.2 -40.6 -145.8L-41.5 -146.8L-41.5 -148.4L-41.5 -150.0L-40.8 -150.5C-40.4 -150.7 -39.0 -151.4 -37.6 -152.0C-36.2 -152.6 -33.0 -154.1 -30.5 -155.4C-28.0 -156.7 -24.2 -158.5 -22.2 -159.5L-18.4 -161.2L-16.8 -161.2L-15.2 -161.2L-14.5 -160.4C-13.7 -159.6 -8.2 -153.0 -6.2 -150.4C-2.3 -145.6 -3.4 -141.8 -8.6 -141.7C-10.4 -141.7 -11.5 -141.3 -11.9 -140.4C-12.1 -139.8 -12.2 -129.2 -12.3 -84.7L-12.4 -29.7L-11.8 -29.3L-11.3 -28.8L2.1 -28.7C27.1 -28.5 62.3 -28.6 63.1 -28.9C64.6 -29.6 64.5 -25.5 64.5 -84.6C64.5 -123.2 64.4 -138.6 64.2 -139.2C63.8 -140.4 63.2 -140.6 59.8 -140.8C53.4 -141.1 50.3 -143.0 43.2 -150.7C41.4 -152.8 35.8 -158.9 30.8 -164.4C19.3 -176.8 20.5 -175.4 20.6 -177.3L20.6 -178.8L25.9 -181.2C28.8 -182.5 32.4 -184.1 33.9 -184.7C35.4 -185.4 38.8 -186.9 41.4 -188.1C48.3 -191.2 50.0 -191.7 53.7 -192.1L56.8 -192.4L57.4 -193.1L58.0 -193.8L58.0 -202.4C58.0 -212.0 58.0 -212.2 56.4 -212.7C55.2 -213.1 -12.4 -213.0 -13.2 -212.6C-14.5 -211.8 -14.5 -211.9 -14.5 -201.8L-14.5 -192.5L-13.9 -191.8L-13.3 -191.1L-10.9 -191.0C-9.4 -190.9 -8.1 -190.6 -7.6 -190.3L-6.6 -189.9L-6.6 -188.2C-6.4 -185.7 -6.8 -185.3 -13.1 -182.5C-15.2 -181.6 -19.1 -179.8 -21.9 -178.5C-31.8 -173.9 -33.4 -173.2 -35.0 -172.6C-35.9 -172.3 -37.3 -171.6 -38.2 -171.1C-39.5 -170.4 -40.0 -170.3 -41.4 -170.2L-42.9 -170.2L-43.1 -170.8C-43.3 -171.7 -43.3 -175.9 -43.0 -177.8C-41.9 -184.9 -37.8 -189.2 -30.9 -190.6C-26.9 -191.5 -27.0 -191.0 -27.0 -202.9C-27.0 -210.7 -27.1 -211.7 -28.2 -212.4L-28.9 -212.9L-63.6 -212.8C-87.0 -212.8 -98.5 -212.6 -98.8 -212.5C-99.9 -211.9 -100.0 -211.0 -100.0 -202.2C-100.0 -192.1 -100.0 -192.0 -96.6 -192.0C-90.8 -192.0 -85.3 -187.3 -83.5 -181.0C-82.4 -177.0 -82.3 -155.0 -83.4 -151.1C-85.1 -144.8 -89.3 -141.6 -97.0 -140.6C-98.0 -140.5 -98.5 -140.3 -99.0 -139.7L-99.8 -139.0L-99.8 -133.2C-99.9 -87.5 -99.8 -30.6 -99.5 -30.1C-99.1 -29.3 -98.4 -28.9 -96.8 -28.8C-93.9 -28.5 -28.9 -28.7 -28.3 -29.1ZM144.0 -29.0C145.6 -29.6 145.5 -25.5 145.5 -85.0C145.5 -114.6 145.5 -139.3 145.4 -139.8C145.1 -141.5 144.4 -141.7 141.0 -141.8C133.4 -141.8 130.4 -144.1 130.4 -149.9L130.4 -152.6L131.0 -153.9C133.4 -158.4 133.7 -158.5 151.2 -158.5C168.9 -158.5 170.2 -158.2 172.3 -153.6C174.8 -148.1 170.7 -142.0 164.4 -142.0C159.6 -142.0 160.0 -143.7 160.1 -121.8C160.1 -111.8 160.1 -87.2 160.1 -67.1L160.2 -30.6L160.6 -29.9C161.3 -28.7 160.6 -28.8 202.4 -28.7C244.8 -28.7 243.1 -28.7 243.9 -29.9L244.4 -30.6L244.5 -41.5C244.6 -47.5 244.6 -53.6 244.4 -55.1C244.3 -56.6 244.3 -76.1 244.3 -98.5C244.3 -143.6 244.4 -140.0 242.6 -140.5C242.0 -140.6 240.1 -140.8 238.3 -141.0C231.1 -141.5 227.0 -144.4 222.9 -151.8C222.2 -152.9 221.0 -154.9 220.1 -156.2C218.4 -158.9 216.7 -161.9 214.7 -165.8C214.0 -167.2 213.1 -168.8 212.8 -169.4C212.4 -169.9 211.6 -171.3 211.0 -172.5C210.4 -173.7 209.3 -175.6 208.5 -176.7C207.8 -177.9 206.5 -180.1 205.8 -181.6C205.0 -183.1 204.0 -185.0 203.5 -185.8C202.9 -186.6 202.3 -187.8 201.9 -188.5C201.6 -189.3 200.5 -191.2 199.4 -192.9C198.4 -194.6 196.9 -197.2 196.1 -198.8C195.3 -200.3 194.0 -202.6 193.3 -203.9C192.5 -205.1 191.4 -206.9 190.9 -207.9C189.2 -210.9 188.5 -212.0 187.7 -212.4L186.9 -212.8L164.0 -212.9C135.2 -213.0 138.6 -213.6 135.2 -208.0C134.0 -206.0 132.3 -203.3 131.5 -201.9C130.6 -200.5 129.3 -198.3 128.6 -197.0C127.8 -195.7 126.9 -194.3 126.6 -193.8C126.2 -193.3 125.3 -191.8 124.6 -190.5C123.3 -188.0 118.4 -179.8 116.5 -177.0C115.9 -176.0 114.7 -174.0 113.8 -172.5C108.7 -163.5 103.6 -155.3 101.5 -152.8C101.0 -152.1 99.9 -150.7 99.1 -149.5C94.9 -143.7 90.7 -141.2 83.5 -140.6C80.8 -140.4 80.0 -140.1 79.6 -139.1C79.2 -138.1 79.0 -30.9 79.5 -30.1C80.1 -29.0 80.4 -28.9 85.2 -28.8C93.8 -28.5 143.1 -28.8 144.0 -29.0ZM141.3 -173.9L140.8 -174.0L140.8 -175.6C140.8 -176.9 140.9 -177.3 141.5 -178.2C141.9 -178.9 142.6 -179.9 142.9 -180.6C143.3 -181.3 144.2 -182.9 145.1 -184.1C145.9 -185.4 147.2 -187.6 148.0 -189.1L149.4 -191.9L151.2 -191.9L153.1 -191.9L155.0 -188.2C156.1 -186.2 157.2 -184.1 157.6 -183.6C158.0 -183.1 159.0 -181.5 159.8 -179.9L161.2 -177.2L161.2 -175.6L161.2 -174.1L153.9 -173.9C146.2 -173.7 142.3 -173.7 141.3 -173.9Z';

/* ---------- cena ---------- */
// Sem 3D no aparelho, a criação falha aqui e o inicio.js abre a versão completa no lugar
const tela = $('#tela'),
  R = new T.WebGLRenderer({ canvas: tela, antialias: true });
// Nitidez que se adapta: aparelho que não dá conta dos quadros desenha menos pontos, em vez de engasgar
const TOQUE = matchMedia('(pointer:coarse)').matches,
  NITIDEZ = [2, 1.6, 1.25, 1],
  q = { nivel: 0, trava: false, antes: 0, t: [] };
try {
  q.nivel = +(sessionStorage.getItem('sk-nivel') ?? (TOQUE ? ((navigator.deviceMemory || 8) <= 4 ? 2 : 1) : 0));
} catch {}
const nitidez = () => R.setPixelRatio(Math.min(devicePixelRatio, NITIDEZ[q.nivel]));
nitidez();
R.toneMapping = T.ACESFilmicToneMapping;
R.toneMappingExposure = 1.02;
R.shadowMap.enabled = true;
R.shadowMap.type = TOQUE ? T.PCFShadowMap : T.PCFSoftShadowMap;
R.shadowMap.autoUpdate = false;
R.setClearColor(VERDE);
const SOL_COR = '#ffb985',
  SOL_LUZ = 5.4,
  AMB = 1.45,
  NEVOA = '#8d6c60'; // fim de tarde: sol baixo e quente, sombra fria do céu
const cena = new T.Scene(),
  cam = new T.PerspectiveCamera(26, 1, 0.5, 90);
const sol = new T.DirectionalLight(SOL_COR, SOL_LUZ);
sol.castShadow = true;
sol.shadow.mapSize.setScalar(TOQUE ? 1024 : 2048);
sol.shadow.radius = TOQUE ? 3 : 5;
sol.shadow.bias = -0.0006;
sol.shadow.normalBias = 0.03;
Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
cena.add(sol, sol.target);
const varal = new T.DirectionalLight('#ffbe78', 0);
varal.position.set(6, 20, 5);
cena.add(varal); // a luz das lâmpadas sobre os skates
const U = {
    uFlat: { value: 0 },
    uM: { value: 0 },
    uT: { value: 0 },
    uClip: { value: 9 },
    uLima: { value: rgb(LIMA) },
    uPapel: { value: null },
    uTela: { value: new T.Vector2(1, 1) },
    uPx: { value: new T.Vector2(1, 1) },
  },
  NOITE = { uNoite: { value: 0 }, uAcende: { value: 0 }, uAltura: { value: 1 } };
const carrega = new T.TextureLoader(),
  espera = [];
const tex = (u, srgb) => {
  let ok;
  espera.push(new Promise((r) => (ok = r)));
  const t = carrega.load('t/' + u, ok, undefined, ok);
  t.anisotropy = R.capabilities.getMaxAnisotropy();
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  return t;
};
const quadro = (w, h, f, srgb) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  return t;
};

{
  const p = tex('../p/papel.webp');
  p.wrapS = p.wrapT = T.RepeatWrapping;
  U.uPapel.value = p;
}

/* ---------- os dois acabamentos ---------- */
const RUIDO = `float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}`;
// o papel do Figma cobre a tela inteira uma vez só, como nos slides
const TINTA = `uniform sampler2D uPapel;uniform vec2 uTela;vec3 impresso(vec3 c){float a=uTela.x/uTela.y/1.7778;vec3 p=texture2D(uPapel,(gl_FragCoord.xy/uTela-.5)*vec2(min(1.,a),min(1.,1./a))+.5).rgb/vec3(.906,.87,.786);p=mix(vec3(1.),p,1.25);float g=dot(p,vec3(.333));
 return mix(c*p,c*max(.4,1.+(g-1.)*2.6)+vec3(.012,.018,.012)*smoothstep(1.04,1.12,g),step(dot(c,vec3(.333)),.4));}`;
const VX = `uniform float uM;uniform float uT;varying vec3 vP;varying vec3 vN;varying vec2 vUv;
#ifdef MORFA
attribute vec3 aFlat;
#endif
vec3 pos(){vec3 q=position;
#ifdef MORFA
q=mix(q,aFlat,uM);
#endif
return q;}`;
function real(o) {
  const m = new T.MeshPhysicalMaterial({
    color: o.cor || '#fff',
    map: o.map || null,
    roughness: o.rug ?? 0.6,
    metalness: o.metal || 0,
    clearcoat: o.verniz || 0,
    clearcoatRoughness: 0.35,
    specularIntensity: o.brilho ?? 1,
    bumpMap: o.bump || null,
    bumpScale: o.bumpScale || 1,
    side: o.lado || T.FrontSide,
  });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uM;varying float vX;' + (o.morfa ? 'attribute vec3 aFlat;' : ''))
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvX=position.x;' + (o.morfa ? 'transformed=mix(transformed,aFlat,uM);' : ''),
      );
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uFlat,uClip;uniform vec3 uLima;varying float vX;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (o.corta ? 'if(vX<uClip)discard;' : ''))
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,uLima,uFlat);');
  };
  m.customProgramCacheKey = () => 'r' + !!o.morfa + !!o.corta;
  return m;
}
function xilo(o) {
  return new T.ShaderMaterial({
    defines: { ...(o.morfa && { MORFA: 1 }), ...(o.xmap && { MAPA: 1 }), ...(o.corta && { CORTA: 1 }) },
    side: o.lado || T.FrontSide,
    uniforms: {
      ...U,
      uMap: { value: o.xmap || null },
      uCol: { value: rgb(o.x || CREME) },
      uInk: { value: rgb(o.ink || PRETO) },
      uS: { value: o.sombra ?? 1 },
      uF: { value: o.freq || 7 },
    },
    vertexShader:
      VX +
      `void main(){vec3 q=pos();vP=position;vUv=uv;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
    fragmentShader:
      RUIDO +
      TINTA +
      `uniform sampler2D uMap;uniform vec3 uCol,uInk,uLima;uniform float uFlat,uS,uF,uT,uClip;varying vec3 vP,vN;varying vec2 vUv;
 void main(){
 #ifdef CORTA
 if(vP.x<uClip+(ru(vP.zz*9.+uT)-.5)*.1)discard;
 #endif
 vec3 c=uCol;
 #ifdef MAPA
 c=texture2D(uMap,vUv).rgb;
 #endif
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float l=dot(n,normalize(vec3(-.5,.62,.6)));
 float w=(ru(vP.xz*2.6+vP.y*2.+uT*7.)-.5)*.9;
 float s=abs(fract(dot(vP,vec3(.55,.9,.5))*uF+w)-.5)*2.;
 float d=(1.-smoothstep(-.25,.78,l))*uS;float a=fwidth(s)*.9+.02;
 float tinta=smoothstep(s-a,s+a,d*1.08-.04);tinta*=step(.02,d);
 gl_FragColor=vec4(impresso(mix(mix(c,uInk,tinta),uLima,uFlat)),1.);}`,
  });
}
const contorno = (cor, larg, morfa) =>
  new T.ShaderMaterial({
    defines: morfa ? { MORFA: 1 } : {},
    side: T.BackSide,
    uniforms: { ...U, uC: { value: rgb(cor) }, uW: { value: larg } },
    vertexShader:
      RUIDO +
      VX +
      `uniform vec2 uPx;uniform float uW,uFlat;attribute vec3 aN;void main(){vec3 q=pos();vP=q;vUv=vec2(0);vN=normal;vec4 p=projectionMatrix*modelViewMatrix*vec4(q,1.);
 vec2 n=normalize((projectionMatrix*vec4(normalMatrix*aN,0.)).xy+1e-5);p.xy+=n*uPx*uW*(.7+.7*ru(position.xz*4.+position.y*3.+uT*13.))*(1.-uFlat)*p.w;gl_Position=p;}`,
    fragmentShader:
      TINTA + `uniform vec3 uC;varying vec3 vP;varying vec3 vN;varying vec2 vUv;void main(){gl_FragColor=vec4(impresso(uC),1.);}`,
  });
const FORA = contorno(CREME, 3.4),
  FORAM = contorno(CREME, 3.6, 1),
  pares = [],
  bordas = [];
function normaisLisas(g) {
  const p = g.attributes.position,
    n = g.attributes.normal,
    m = new Map(),
    k = (i) => [0, 1, 2].map((j) => Math.round(p.array[i * 3 + j] * 500)).join();
  for (let i = 0; i < p.count; i++) {
    const q = k(i),
      v = m.get(q) || m.set(q, new T.Vector3()).get(q);
    v.x += n.getX(i);
    v.y += n.getY(i);
    v.z += n.getZ(i);
  }
  const a = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++)
    m.get(k(i))
      .clone()
      .normalize()
      .toArray(a, i * 3);
  g.setAttribute('aN', new T.BufferAttribute(a, 3));
}
const acab = (o) => ({ r: real(o), x: xilo(o) });
function peca(g, ms, pai, borda = true, morfa) {
  const l = Array.isArray(ms),
    m = new T.Mesh(g, l ? ms.map((a) => a.r) : ms.r);
  pares.push({ m, r: m.material, x: l ? ms.map((a) => a.x) : ms.x });
  m.castShadow = m.receiveShadow = true;
  pai.add(m);
  if (borda) {
    if (!g.attributes.aN) normaisLisas(g);
    const b = new T.Mesh(g, morfa ? FORAM : FORA);
    b.visible = false;
    m.add(b);
    bordas.push(b);
    m.borda = b;
  }
  return m;
}

/* ---------- shape ---------- */
// 1 unidade = 10 cm: shape de 80 x 21 cm, eixos a 42 cm um do outro, rodinhas de 53 mm
const W = 1.05,
  ESP = 0.115,
  K = 8 / 786,
  TRUCK = 2.09,
  EY = -0.62,
  RD = 0.27,
  RZ = 0.86,
  APOIO = RD - EY;
function geoShape() {
  // perfil de lado (vira o colchete da logo) x contorno de cima
  const xs = [];
  for (let i = 0; i <= 26; i++) xs.push(-4 + 0.0 + 1.16 * (1 - Math.cos(((i / 26) * Math.PI) / 2)));
  for (let i = 1; i < 40; i++) xs.push(-2.84 + (5.68 * i) / 40);
  for (let i = 26; i >= 0; i--) xs.push(4 - 1.16 * (1 - Math.cos(((i / 26) * Math.PI) / 2)));
  const n = xs.length,
    c0 = 9,
    c1 = n - 1 - c0,
    NV = 12;
  const larg = (x) => {
    const e = Math.max(0, Math.abs(x) - 2.84) / 1.16;
    return Math.max(0.0004, W * Math.pow(Math.max(0, 1 - Math.pow(e, 2.15)), 1 / 2.15));
  };
  const alt = (x) => {
    const e = Math.max(0, Math.abs(x) - 2.3);
    return e < 0.6 ? 0.33 * e * e : 0.1188 + 0.396 * (e - 0.6);
  };
  const y = (x, v) => alt(x) + 0.12 * v * v * (1 - lim((Math.abs(x) - 2.6) / 1.2) * 0.6);
  const perfil = (i, dentro) => {
    const H = 189 * K,
      B = 78 * K,
      E = 31 * K,
      X = 4;
    let px, py;
    if (i <= c0) {
      const k = i / c0;
      px = dentro ? -X + E : -X;
      py = mix(H, dentro ? B : 0, k);
    } else if (i >= c1) {
      const k = (n - 1 - i) / c0;
      px = dentro ? X - E : X;
      py = mix(H, dentro ? B : 0, k);
    } else {
      const k = (i - c0) / (c1 - c0);
      px = mix(dentro ? -X + E : -X, dentro ? X - E : X, k);
      py = dentro ? B : 0;
    }
    return [px, py];
  };
  const P = [],
    F = [],
    UV = [],
    I = [],
    G = new T.BufferGeometry();
  const lamina = (topo, off = 0) => {
    const b = P.length / 3,
      ini = I.length;
    for (let i = 0; i < n; i++) {
      const x = xs[i],
        w = larg(x),
        f = perfil(i, topo);
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1,
          z = v * w;
        P.push(x, y(x, z / W) + (topo ? off : -ESP), z);
        F.push(f[0], f[1], v * 0.04);
        UV.push(topo ? (x + 4) / 8 : 0.5 - z / (2 * W), topo ? 0.5 - z / (2 * W) : (x + 4) / 8);
      }
    }
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < NV; j++) {
        const a = b + i * (NV + 1) + j,
          c = a + NV + 1;
        topo ? I.push(a, a + 1, c, c, a + 1, c + 1) : I.push(a, c, a + 1, c, c + 1, a + 1);
      }
    G.addGroup(ini, I.length - ini, G.groups.length);
  };
  lamina(false);
  lamina(true);
  {
    const ini = I.length;
    for (const s of [-1, 1]) {
      const b = P.length / 3;
      for (let i = 0; i < n; i++) {
        const x = xs[i],
          z = s * larg(x),
          d = perfil(i, true),
          f = perfil(i, false);
        P.push(x, y(x, z / W) - ESP, z, x, y(x, z / W), z);
        F.push(f[0], f[1], s * 0.04, d[0], d[1], s * 0.04);
        UV.push(x, 0, x, 1);
      }
      for (let i = 0; i < n - 1; i++) {
        const a = b + i * 2;
        s > 0 ? I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    G.addGroup(ini, I.length - ini, 2);
  }
  const fecha = (g, ix) => {
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('aFlat', new T.Float32BufferAttribute(F, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    normaisLisas(g);
    return g;
  };
  fecha(G, I);
  const a = (NV + 1) * n,
    q = new T.BufferGeometry(),
    ix = [];
  P.length = 0;
  F.length = 0;
  UV.length = 0;
  I.length = 0;
  {
    const g2 = new T.BufferGeometry(),
      b = 0;
    for (let i = 0; i < n; i++) {
      const x = xs[i],
        w = larg(x) * 0.985,
        f = perfil(i, true);
      for (let j = 0; j <= NV; j++) {
        const v = (j / NV) * 2 - 1,
          z = v * w;
        P.push(x * 0.996, y(x, z / W) + 0.022, z);
        F.push(f[0], f[1], v * 0.04);
        UV.push((x + 4) / 8, 0.5 - z / (2 * W));
      }
    }
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < NV; j++) {
        const a = i * (NV + 1) + j,
          c = a + NV + 1;
        I.push(a, a + 1, c, c, a + 1, c + 1);
      }
    return { shape: G, lixa: fecha(g2, I), alt };
  }
}
const { shape: gShape, lixa: gLixa, alt } = geoShape();
const NOMES = ['sol', 'serpentes', 'ave'];
const faces = NOMES.map((n) => acab({ xmap: tex(n + '-x.png'), rug: 0.72, verniz: 0.08, sombra: 0.16, freq: 5, morfa: 1 }));
const madeira = acab({
  cor: '#b98a55',
  x: '#d9b98a',
  map: quadro(
    1024,
    128,
    (c, w, h) => {
      c.fillStyle = '#e9d3ae';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        c.globalAlpha = Math.random() * 0.16;
        c.fillStyle = '#7a4c22';
        c.fillRect(Math.random() * w, Math.random() * h, 60 + Math.random() * 320, 1);
      }
    },
    1,
  ),
  rug: 0.6,
  verniz: 0.2,
  sombra: 0.8,
  morfa: 1,
});
const FOLHAS = ['#c99a62', '#8e2f24', '#d6ab74', '#1d5b3b', '#c99a62', '#d6ab74', '#a87443'];
const lateral = (() => {
  const q = quadro(
      4,
      112,
      (c, w, h) =>
        FOLHAS.forEach((f, i) => {
          c.fillStyle = f;
          c.fillRect(0, i * 16, w, 16);
        }),
      1,
    ),
    x = quadro(4, 112, (c, w, h) => {
      c.fillStyle = '#e8d5ae';
      c.fillRect(0, 0, w, h);
      c.fillStyle = PRETO;
      for (let i = 1; i < 7; i += 2) c.fillRect(0, i * 16 + 3, w, 9);
    });
  for (const t of [q, x]) t.wrapS = T.RepeatWrapping;
  return acab({ map: q, xmap: x, rug: 0.7, sombra: 0, morfa: 1 });
})();

/* ---------- lixa ---------- */
const palavra = new Path2D(PALAVRA);
const pinta = (c, cor, k = 1) => {
  c.fillStyle = cor;
  c.save();
  c.scale(k, k);
  c.fill(palavra, 'evenodd');
  for (const s of [1, -1]) {
    c.fillRect(-393, s > 0 ? 265.5 : -343.5, 786, 78);
    for (const x of [-393, 362]) c.fillRect(x, s > 0 ? 154.5 : -343.5, 31, 189);
  }
  for (const x of [-385, 385])
    for (const y of [-67, 67]) {
      c.beginPath();
      c.arc(x, y, 49, 0, 7);
      c.fill();
    }
  c.restore();
};
const giz = (c, k) => {
  // riscos cruzados presos ao desenho, contorno repassado à mão e falhas do grão da lixa
  const m = document.createElement('canvas');
  m.width = 1024;
  m.height = 900;
  const g = m.getContext('2d');
  g.translate(512, 450);
  g.save();
  g.scale(1.16, 1.16);
  g.beginPath();
  const cam = new Path2D(PALAVRA);
  for (const s of [1, -1]) {
    cam.rect(-393, s > 0 ? 265.5 : -343.5, 786, 78);
    for (const x of [-393, 362]) cam.rect(x, s > 0 ? 154.5 : -265.5, 31, 111);
  }
  for (const x of [-385, 385])
    for (const y of [-67, 67]) {
      cam.moveTo(x + 49, y);
      cam.arc(x, y, 49, 0, 7);
    }
  g.save();
  g.clip(cam, 'evenodd');
  g.fillStyle = '#fff';
  g.globalAlpha = 0.34;
  g.fillRect(-500, -400, 1000, 800);
  g.lineCap = 'round';
  g.strokeStyle = '#fff';
  for (let i = 0; i < 620; i++) {
    const x = -520 + i * 1.72 + Math.random() * 9,
      y = (Math.random() - 0.5) * 640,
      l = 70 + Math.random() * 190;
    g.globalAlpha = 0.25 + Math.random() * 0.6;
    g.lineWidth = 2 + Math.random() * 5;
    g.beginPath();
    g.moveTo(x - l * 0.42, y + l / 2);
    g.quadraticCurveTo(x + (Math.random() - 0.5) * 9, y, x + l * 0.42, y - l / 2);
    g.stroke();
  }
  g.restore();
  g.strokeStyle = '#fff';
  g.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    g.save();
    g.translate((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);
    g.rotate((Math.random() - 0.5) * 0.006);
    g.globalAlpha = 0.62;
    g.lineWidth = 2.4 + Math.random() * 2.4;
    g.stroke(cam);
    g.restore();
  }
  g.restore();
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 26000; i++) {
    g.globalAlpha = 0.35 + Math.random() * 0.65;
    const q = 0.8 + Math.random() * 2.6;
    g.fillRect(-512 + Math.random() * 1024, -450 + Math.random() * 900, q, q);
  }
  c.globalAlpha = 0.96;
  c.drawImage(m, -512 * k, -450 * k, 1024 * k, 900 * k);
  c.globalAlpha = 1;
};
const grao = (claro) =>
  quadro(
    2048,
    538,
    (c, w, h) => {
      c.fillStyle = claro ? PRETO : '#0d0e10';
      c.fillRect(0, 0, w, h);
      if (!claro)
        for (let i = 0; i < 34; i++) {
          const x = Math.random() * w,
            y = Math.random() * h,
            r = 40 + Math.random() * 190,
            g = c.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, 'rgba(150,140,126,' + (0.02 + Math.random() * 0.05) + ')');
          g.addColorStop(1, 'rgba(150,136,116,0)');
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
        }
      for (let i = 0; i < (claro ? 2600 : 60000); i++) {
        const x = Math.random() * w,
          y = Math.random() * h;
        if (claro) {
          c.fillStyle = Math.random() < 0.45 ? CREME : PRETO;
          c.globalAlpha = 1;
          c.fillRect(x, y, 2 + Math.random() * 7, 2);
        } else {
          c.globalAlpha = Math.random() * 0.5;
          c.fillStyle = Math.random() < 0.28 ? '#74746f' : '#040404';
          c.fillRect(x, y, 1.5, 1.5);
        }
      }
      c.globalAlpha = 1;
      c.save();
      c.translate(w / 2, h / 2);
      giz(c, 0.5);
      c.restore();
    },
    !claro,
  );
const gr = grao(0),
  matLixa = acab({ map: gr, bump: gr, bumpScale: 1.2, brilho: 0.35, xmap: grao(1), rug: 1, sombra: 0, morfa: 1, corta: 1 });
const matRolo = acab({ cor: '#232324', x: PRETO, ink: CREME, rug: 0.95, freq: 5, sombra: 0.55 });

/* ---------- eixos, rodinhas, chave ---------- */
const metal = acab({ cor: '#b9bab6', x: CREME, metal: 1, rug: 0.43, freq: 8 }),
  ferro = acab({ cor: '#77736b', x: CREME, metal: 1, rug: 0.42, freq: 6 }),
  bucha = acab({ cor: '#8f2a20', x: VERM, rug: 0.5, verniz: 0.2, freq: 9 }),
  roda = acab({ cor: '#e9e4d2', x: LIMA, ink: VERDE, rug: 0.5, verniz: 0.12, freq: 7 }),
  selo = acab({ cor: VERDE, x: VERDE, rug: 0.5, sombra: 0 }),
  rolam = acab({ cor: '#8d8f8c', x: PRETO, metal: 1, rug: 0.3, sombra: 0 });
const cil = (a, b, h, s = 28) => new T.CylinderGeometry(a, b, h, s),
  caixa = (x, y, z) => new T.BoxGeometry(x, y, z, 1, 1, 1);
const giro = (g) => g.rotateX(Math.PI / 2);
const cano = (() => {
  // corpo do eixo: largo junto das rodinhas, estreito no encontro com o parafuso central
  const f = new T.Shape();
  f.moveTo(-0.6, -0.1);
  f.lineTo(0.6, -0.1);
  f.lineTo(0.6, 0.1);
  f.quadraticCurveTo(0.3, 0.12, 0.22, 0.24);
  f.quadraticCurveTo(0.18, 0.33, 0, 0.33);
  f.quadraticCurveTo(-0.18, 0.33, -0.22, 0.24);
  f.quadraticCurveTo(-0.3, 0.12, -0.6, 0.1);
  return new T.ExtrudeGeometry(f, {
    depth: 0.13,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.045,
    bevelSegments: 3,
    curveSegments: 8,
  })
    .translate(0, 0, -0.065)
    .rotateY(Math.PI / 2);
})();
const placa = (x, z, h) => {
  const f = new T.Shape(),
    r = 0.1;
  f.moveTo(-x + r, -z);
  f.lineTo(x - r, -z);
  f.quadraticCurveTo(x, -z, x, -z + r);
  f.lineTo(x, z - r);
  f.quadraticCurveTo(x, z, x - r, z);
  f.lineTo(-x + r, z);
  f.quadraticCurveTo(-x, z, -x, z - r);
  f.lineTo(-x, -z + r);
  f.quadraticCurveTo(-x, -z, -x + r, -z);
  return new T.ExtrudeGeometry(f, {
    depth: h - 0.03,
    bevelEnabled: true,
    bevelSize: 0.015,
    bevelThickness: 0.015,
    bevelSegments: 2,
    curveSegments: 5,
  })
    .translate(0, 0, -h / 2 + 0.015)
    .rotateX(Math.PI / 2);
};
const G_ = {
  base: placa(0.41, 0.275, 0.07),
  torre: cil(0.13, 0.2, 0.16, 20),
  pivo: cil(0.075, 0.1, 0.2, 14),
  pino: cil(0.05, 0.05, 0.5, 14),
  bu1: cil(0.145, 0.145, 0.1),
  bu2: cil(0.11, 0.14, 0.1),
  arru: cil(0.15, 0.15, 0.025),
  porca: cil(0.09, 0.09, 0.075, 6),
  cano,
  tubo: giro(cil(0.105, 0.105, 1.2, 24)),
  haste: giro(cil(0.04, 0.04, 2.04, 14)),
  pq: giro(cil(0.075, 0.075, 0.075, 6)),
  roda: giro(
    new T.LatheGeometry(
      [
        [0, -0.13],
        [0.105, -0.13],
        [0.125, -0.16],
        [0.185, -0.165],
        [0.225, -0.15],
        [0.255, -0.115],
        [0.27, -0.07],
        [0.27, 0.07],
        [0.255, 0.115],
        [0.225, 0.15],
        [0.185, 0.165],
        [0.125, 0.16],
        [0.105, 0.13],
        [0, 0.13],
      ].map((p) => new T.Vector2(...p)),
      56,
    ),
  ),
  rol: giro(cil(0.105, 0.105, 0.29)),
  paraf: cil(0.038, 0.038, 0.022, 12),
  rosca: cil(0.022, 0.022, 0.27, 8).translate(0, -0.135, 0),
};
const estrela = (pts, r1, r2, seed) => {
  const s = new T.Shape();
  for (let i = 0; i < pts * 2; i++) {
    const a = (i / pts) * Math.PI + 0.2,
      r = (i % 2 ? r2 : r1) * (seed && i % 2 === 0 ? 0.78 + 0.44 * ((Math.sin(i * seed) + 1) / 2) : 1);
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  return new T.ShapeGeometry(s);
};
const gSelo = estrela(9, 0.232, 0.16);
function eixo(sx) {
  const g = new T.Group();
  const p = (k, m, x = 0, y = 0, z = 0, b) => {
    const q = peca(G_[k], m, g, b);
    q.position.set(x, y, z);
    return q;
  };
  p('base', metal, 0, -ESP - 0.035);
  p('torre', metal, 0.17 * sx, -ESP - 0.13);
  p('pivo', metal, -0.27 * sx, -ESP - 0.15).rotation.z = -0.5 * sx;
  const t = new T.Group();
  t.position.set(0.13 * sx, EY + 0.12, 0);
  t.rotation.z = 0.42 * sx;
  g.add(t);
  for (const [k, m, y] of [
    ['pino', metal, 0.04],
    ['arru', ferro, 0.2],
    ['bu1', bucha, 0.13],
    ['bu2', bucha, -0.11],
    ['arru', ferro, -0.17],
    ['porca', ferro, -0.215],
  ]) {
    const q = peca(G_[k], m, t);
    q.position.y = y;
  }
  const c = p('cano', metal, 0, EY);
  c.rotation.z = 0.16 * sx;
  p('tubo', metal, 0, EY);
  p('haste', ferro, 0, EY);
  g.porcas = [-1, 1].map((z) => p('pq', ferro, 0, EY, z * (RZ + 0.12)));
  return g;
}
function rodinha() {
  const g = new T.Group();
  peca(G_.roda, roda, g);
  const r = peca(G_.rol, rolam, g, false);
  g.extras = [r];
  for (const s of [-1, 1]) {
    const e = peca(gSelo, selo, g, false);
    e.position.z = s * 0.1665;
    if (s < 0) e.rotation.y = Math.PI;
    const m = peca(G_.rol, rolam, g, false);
    m.scale.set(1, 1, 0.05);
    m.position.z = s * 0.166;
    g.extras.push(e, m);
  }
  return g;
}
function skate() {
  const g = new T.Group();
  g.shape = peca(gShape, [faces[0], madeira, lateral], g, true, 1);
  g.lixa = peca(gLixa, matLixa, g, false);
  g.paraf = [];
  for (const s of [-1, 1])
    for (const x of [-0.27, 0.27])
      for (const z of [-0.205, 0.205]) {
        const p = peca(G_.paraf, metal, g, false);
        p.position.set(s * TRUCK + x, 0.03, z);
        p.casa = p.position.clone();
        p.corpo = peca(G_.rosca, ferro, p, false);
        p.corpo.visible = false;
        g.paraf.push(p);
      }
  g.eixos = [1, -1].map((s) => {
    const e = eixo(s);
    e.position.x = s * TRUCK;
    g.add(e);
    return e;
  });
  g.rodas = [];
  for (const x of [1, -1])
    for (const z of [1, -1]) {
      const r = rodinha();
      r.casa = new T.Vector3(x * TRUCK, EY, z * RZ);
      g.add(r);
      g.rodas.push(r);
    }
  cena.add(g);
  return g;
}
const A = skate(),
  B = skate();
// uma rodinha com cor própria: é ela que conta o escambo
const trocada = real({ cor: '#e9e4d2', rug: 0.5, verniz: 0.12 });
{
  const m = A.rodas[0].children[0],
    p = pares.find((p) => p.m === m);
  p.r = m.material = trocada;
}
const arte = (s, i) => {
  const p = pares.find((p) => p.m === s.shape);
  p.r = [faces[i].r, madeira.r, lateral.r];
  p.x = [faces[i].x, madeira.x, lateral.x];
  s.arte = i;
};
const soltos = [0, 1].map(() => {
  const m = peca(gShape, [faces[0], madeira, lateral], cena, true, 1);
  return { shape: m, m };
});
const rolo = peca(giro(cil(1, 1, 2 * W, 40)), matRolo, A);
const chave = new T.Group();
{
  const p = (g, y, m = ferro) => {
    const q = peca(g, m, chave);
    q.position.y = y;
    return q;
  };
  p(cil(0.13, 0.13, 0.3, 6), 0.15);
  p(cil(0.06, 0.06, 1.1, 18), 0.8);
  p(cil(0.105, 0.105, 0.3, 24), 0.45, metal);
  p(cil(0.105, 0.105, 1.5, 24).rotateZ(Math.PI / 2), 1.38, matRolo);
  for (const s of [-1, 1]) {
    const q = p(cil(0.12, 0.12, 0.2, 6).rotateZ(Math.PI / 2), 1.38);
    q.position.x = s * 0.8;
  }
  cena.add(chave);
}
const basico = (cor, o = {}) => new T.MeshBasicMaterial({ color: cor, toneMapped: false, ...o });
// o estouro do A de SKAMBAL: abre em volta da peça e se desfaz em farpas, do centro para fora
const raios = [0, 1, 2, 3].map((i) => {
  const m = new T.Mesh(
    estrela(11, 1.2, 0.5, 3.1 + i),
    new T.ShaderMaterial({
      side: 2,
      depthTest: false,
      uniforms: { ...U, uR: { value: 0 } },
      vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        RUIDO +
        TINTA +
        'varying vec2 v;uniform float uR;uniform vec3 uLima;void main(){float r=length(v)+(ru(v*7.)-.5)*.16;if(r<uR)discard;gl_FragColor=vec4(impresso(uLima),1.);}',
    }),
  );
  m.renderOrder = 8;
  m.visible = false;
  cena.add(m);
  return m;
});
const estoura = (j, onde, k, tam) => {
  const m = raios[j];
  if (k <= 0 || k >= 1 || calmo) return;
  m.visible = true;
  m.position.copy(onde).applyQuaternion(A.quaternion).add(A.position);
  m.scale.setScalar(tam * (0.35 + 0.65 * (1 - Math.pow(1 - lim(k * 2.4), 3))) * (1 + k * 0.25));
  m.material.uniforms.uR.value = k < 0.22 ? 0 : mix(0.1, 1.45, (k - 0.22) / 0.78);
  m.rotation.z = j * 1.3 + k * 0.35;
};
const textoLogo = new T.Mesh(new T.PlaneGeometry(600 * K, 460 * K), basico('#fff', { transparent: true, depthTest: false }));
textoLogo.material.map = quadro(
  1800,
  1380,
  (c) => {
    c.scale(3, 3);
    c.translate(300, 230);
    c.fillStyle = LIMA;
    c.fill(palavra, 'evenodd');
  },
  1,
);
textoLogo.renderOrder = 9;
textoLogo.position.z = 0.3;
cena.add(textoLogo);

const BATE = 0.8;
let luz = 0; // quando o carimbo encosta, na virada da logo

/* ---------- fundos ---------- */
let rua = null,
  tira = () => false;
cena.fog = new T.Fog(NEVOA, 260, 3400); // o estacionamento e as quedas chegam com realista()
// sombra de contato: o escuro curto que prende o skate ao chão
const contato = (() => {
  const t = quadro(512, 256, (c, w, h) => {
    const b = (x, y, rx, ry, a) => {
      c.save();
      c.translate(w / 2 + x * 46, h / 2 + y * 46);
      c.scale(rx * 46, ry * 46);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(0,0,0,${a})`);
      g.addColorStop(0.45, `rgba(0,0,0,${a * 0.6})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    };
    b(0, 0, 4.6, 1.7, 0.42);
    b(0, 0, 3.4, 1.1, 0.3);
    for (const x of [-TRUCK, TRUCK]) for (const y of [-RZ, RZ]) b(x, y, 0.42, 0.34, 0.85);
  });
  const m = new T.Mesh(
    new T.PlaneGeometry(512 / 46, 256 / 46).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }),
  );
  m.position.y = 0.012;
  m.renderOrder = 1;
  cena.add(m);
  return m;
})();
const ceu = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uT: U.uT,
      uPapel: U.uPapel,
      uTela: U.uTela,
      uC: { value: new T.Vector2(0.5, 0.5) },
      uA: { value: 1 },
      uV: { value: 1 },
      uG: { value: 0 },
    },
    vertexShader: `varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:
      RUIDO +
      TINTA +
      `varying vec2 u;uniform vec2 uC;uniform float uA,uV,uT,uG;void main(){vec2 p=(u-uC)*vec2(uA,1.)/min(1.,uA*1.5);float r=length(p),a=atan(p.y,p.x)+uG;
 float w=(ru(p*9.+uT*3.)-.5);float k=26.;float s=abs(fract(a/6.28318*k+w*.05)-.5)*2.;float par=mod(floor(a/6.28318*k),2.);
 float raio=step(s,(par<.5?.62:.34)*(1.-smoothstep(.30,par<.5?1.05:.8,r)))*step(.30+w*.02,r);
 float g=abs(fract(p.y*46.+w*1.6)-.5)*2.;float luz=smoothstep(1.1,.1,r);float talho=step(g,luz*.42*step(.35,ru(vec2(p.x*7.,floor(p.y*46.))+3.)));
 float disco=1.-step(.285+w*.012,r);vec3 b=vec3(.008,.255,.157),c=vec3(.011,.29,.18),o=vec3(.004,.205,.127);
 vec3 q=mix(b,o,talho*.75);q=mix(q,c,raio);q=mix(q,c,disco*(1.-step(g,.25)));gl_FragColor=vec4(impresso(mix(b,q,uV)),1.);}`,
  }),
);
ceu.frustumCulled = false;
ceu.renderOrder = -9;
cena.add(ceu);
// sombra talhada em hachura: descola o skate do fundo sem sair da linguagem da gravura
const hachuras = [0, 1, 2].map(() => {
  const m = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { uT: U.uT, uTela: U.uTela, uPapel: U.uPapel, uL: { value: new T.Vector2(8, 2) }, uN: { value: 1 } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        RUIDO +
        TINTA +
        'varying vec2 u;uniform vec2 uL;uniform float uN,uT;void main(){vec2 p=(u-.5)*uL;float r=uL.y*.5-.06,w=ru(p*5.+uT*3.)-.5,d=length(vec2(max(abs(p.x)-(uL.x*.5-.06-r),0.),p.y))-r+w*.09;float l=abs(fract((gl_FragCoord.x+gl_FragCoord.y)/uN+w*.35)-.5)*2.;if(d>0.||l>smoothstep(0.,-.55,d)*.5+.42)discard;gl_FragColor=vec4(impresso(vec3(.002,.135,.083)),1.);}',
    }),
  );
  m.renderOrder = -8;
  m.visible = false;
  cena.add(m);
  return m;
});
const hx = new T.Vector3(),
  hz = new T.Vector3();
function hachura(n, o) {
  const m = hachuras[n];
  m.visible = !!o && o.visible;
  if (!m.visible) return;
  o.updateWorldMatrix(true, false);
  hx.set(1, 0, 0).transformDirection(o.matrixWorld);
  hz.set(0, 0, 1).transformDirection(o.matrixWorld);
  const a = Math.atan2(hx.y, hx.x),
    c = 8.25 * Math.max(0.3, Math.hypot(hx.x, hx.y)),
    l = Math.max(0.9, 2.2 * Math.abs(-Math.sin(a) * hz.x + Math.cos(a) * hz.y));
  m.position.setFromMatrixPosition(o.matrixWorld);
  m.position.x += 0.34;
  m.position.y -= 0.42;
  m.position.z -= 1.2;
  m.rotation.z = a;
  m.scale.set(c, l, 1);
  m.material.uniforms.uL.value.set(c, l);
  m.material.uniforms.uN.value = 11 * R.getPixelRatio();
}

// Céu do entardecer. Em tela em pé a lente abre e mostraria o alto do céu, já pálido: aqui a faixa laranja ocupa a mesma
// parte da tela no celular e no computador. À noite ele escurece até o verde da marca, com a brasa do lado do sol.
const ceuReal = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uNoite: NOITE.uNoite,
      uCeu: { value: null },
      uInv: { value: new T.Matrix4() },
      uK: { value: 1 },
      uSol: { value: new T.Vector2() },
    },
    vertexShader: `uniform mat4 uInv;varying vec3 vD;void main(){vec4 p=uInv*vec4(position.xy,1.,1.);vD=p.xyz/p.w;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader: `uniform sampler2D uCeu;uniform float uK,uNoite;uniform vec2 uSol;varying vec3 vD;void main(){vec3 d=normalize(vD);float e=asin(clamp(d.y,-1.,1.))*uK;
  vec3 c=texture2D(uCeu,vec2(atan(d.z,d.x)*.1591549+.5,e*.3183099+.5)).rgb;
  float lado=pow(max(0.,dot(normalize(d.xz),uSol)),2.),h=max(e,0.);vec3 n=mix(mix(vec3(.30,.27,.20),vec3(.93,.45,.16),lado),mix(vec3(.05,.16,.12),vec3(.17,.23,.15),lado),smoothstep(0.,.13,h));n=mix(n,vec3(.004,.105,.068),smoothstep(.08,.34,h));
  n*=.86+.3*dot(c,vec3(.333));gl_FragColor=vec4(mix(c,n,uNoite),1.);}`,
  }),
);
ceuReal.frustumCulled = false;
ceuReal.renderOrder = -9;
ceuReal.visible = false;
cena.add(ceuReal);

// O acabamento realista só entra na SKAMBAL: carrega depois que a gravura já está na tela
let pronto = false;
const baixa = (u, s) =>
  new Promise((r) =>
    carrega.load(
      't/' + u,
      (t) => {
        t.anisotropy = R.capabilities.getMaxAnisotropy();
        if (s) t.colorSpace = T.SRGBColorSpace;
        r(t);
      },
      undefined,
      () => r(null),
    ),
  );
const baixaArte = (i) =>
  (faces[i].foto ??= baixa(NOMES[i] + '.webp', 1).then((t) => {
    faces[i].r.map = t;
    faces[i].r.needsUpdate = true;
    suja = 9;
  }));
const realista = () =>
  (realista.p ??= (async () => {
    const [m, c, piso, cidade, fachada, arvores] = await Promise.all([
      import('./rua.js?v=10'),
      baixa('ceu.webp'),
      baixa('piso.webp'),
      baixa('cidade.webp', 1),
      baixa('fachada.webp', 1),
      baixa('arvores.webp'),
      ...[0, 1, 2].map(baixaArte),
    ]);
    rua = m.estacionamento({ piso, cidade, fachada, arvores }, SOL, NOITE);
    rua.visible = false;
    cena.add(rua);
    tira = m.tira;
    if (c) {
      c.wrapS = T.RepeatWrapping;
      c.generateMipmaps = false;
      c.minFilter = T.LinearFilter;
      ceuReal.material.uniforms.uCeu.value = c;
      ceuReal.material.uniforms.uSol.value.set(SOL.x, SOL.z).normalize();
      // o céu guardado em 8 bits volta a ser luz: abre a curva e gera o ambiente que ilumina o metal e a madeira
      const k = document.createElement('canvas');
      k.width = 256;
      k.height = 128;
      const g = k.getContext('2d', { willReadFrequently: true });
      g.drawImage(c.image, 0, 0, 256, 128);
      const p = g.getImageData(0, 0, 256, 128).data,
        f = new Float32Array(256 * 128 * 4);
      for (let y = 0; y < 128; y++)
        for (let x = 0; x < 256; x++) {
          const i = (y * 256 + x) * 4,
            o = ((127 - y) * 256 + x) * 4;
          const v = [0, 1, 2].map((j) => {
              const v = Math.min(0.955, Math.pow(p[i + j] / 255, 2.2));
              return v / (1 - v);
            }),
            m = (v[0] + v[1] + v[2]) / 3;
          for (let j = 0; j < 3; j++) f[o + j] = m + (v[j] - m) * 0.36;
          f[o + 3] = 1;
        }
      const d = new T.DataTexture(f, 256, 128, T.RGBAFormat, T.FloatType);
      d.mapping = T.EquirectangularReflectionMapping;
      d.minFilter = d.magFilter = T.LinearFilter;
      d.needsUpdate = true;
      const pm = new T.PMREMGenerator(R);
      cena.environment = pm.fromEquirectangular(d).texture;
      cena.environmentIntensity = AMB;
      pm.dispose();
      d.dispose();
    }
    await aquece(true);
    pronto = true;
    suja = 9;
  })());
// Tudo o que ainda vai aparecer é compilado e enviado antes, com um ponto de tela só: nada trava no meio da animação
async function aquece(r) {
  while (anim) await new Promise((f) => setTimeout(f, 120));
  if (r) bando.p ??= bando();
  const antes = modo;
  acabamento(r);
  await R.compileAsync(cena, cam).catch(() => {});
  while (anim) await new Promise((f) => setTimeout(f, 120));
  const l = [];
  cena.traverse((o) => {
    if (!o.visible) {
      l.push(o);
      o.visible = true;
    }
  });
  ceu.visible = !r;
  ceuReal.visible = r;
  acabamento(r);
  R.setScissorTest(true);
  R.setScissor(0, 0, 1, 1);
  R.shadowMap.needsUpdate = r;
  R.render(cena, cam);
  for (const o of l) o.visible = false;
  if (antes !== undefined) acabamento(antes);
  if (quadros.length) {
    monta(performance.now());
    desenha();
  }
  suja = 9;
}

/* ---------- o bonde do final ---------- */
// Escambo: quase todo skate do bonde roda com alguma rodinha que veio de outro. Ordem: trás e frente, um lado e outro.
const [CR, LM, VM, AM, AZ] = ['#efe6d0', '#c4ef6a', '#d8402c', '#f0a92c', '#3f9fc4'],
  RODINHAS = [
    [LM, CR, LM, LM],
    [VM, AM, VM, VM],
    [AM, AM, AM, AM],
    [LM, VM, VM, LM],
    [CR, CR, AZ, CR],
    [AZ, AM, VM, LM],
    [VM, CR, VM, CR],
    [LM, AZ, LM, LM],
    [AZ, AZ, AM, AZ],
    [CR, VM, CR, VM],
  ];
function funde(ms) {
  // junta as peças de um mesmo material numa geometria só
  const P = [],
    Nn = [],
    UV = [],
    v = new T.Vector3(),
    nm = new T.Matrix3();
  for (const m of ms) {
    const g = m.geometry,
      a = g.attributes,
      ix = g.index;
    nm.getNormalMatrix(m.matrixWorld);
    for (let k = 0, n = ix ? ix.count : a.position.count; k < n; k++) {
      const i = ix ? ix.getX(k) : k;
      v.fromBufferAttribute(a.position, i).applyMatrix4(m.matrixWorld);
      P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize();
      Nn.push(v.x, v.y, v.z);
      UV.push(a.uv.getX(i), a.uv.getY(i));
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
  return g;
}
function bando() {
  const g = new T.Group(),
    n = TOQUE ? 8 : 10,
    p = B.position.clone(),
    r = B.quaternion.clone();
  repouso(B);
  B.position.set(0, 0, 0);
  B.quaternion.identity();
  B.updateMatrixWorld(true);
  const metais = [];
  for (const e of B.eixos)
    e.traverse((m) => {
      if (m.isMesh && [G_.cano, G_.tubo, G_.base].includes(m.geometry)) metais.push(m);
    });
  const inst = (geo, mat, k) => {
    const m = new T.InstancedMesh(geo, mat, k);
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  g.shapes = [0, 1].map(() => inst(gShape, [faces[0].r, madeira.r, lateral.r], n / 2));
  g.lixas = inst(gLixa, matLixa.r, n);
  g.metais = inst(funde(metais), metal.r, n);
  // a cor precisa aparecer também sob a luz das lâmpadas, então a rodinha devolve um pouco da própria cor
  const borracha = new T.MeshStandardMaterial({ roughness: 0.45 });
  borracha.onBeforeCompile = (q) => {
    q.uniforms.uNoite = NOITE.uNoite;
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNoite;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*.34*uNoite;');
  };
  g.rodas = inst(G_.roda, borracha, n * 4);
  const casas = B.rodas.map((w) => w.matrixWorld.clone()),
    c = new T.Color();
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) g.rodas.setColorAt(i * 4 + j, c.set(RODINHAS[i][j]));
  g.sombra = inst(contato.geometry, contato.material, n);
  g.sombra.renderOrder = 1;
  const todos = [...g.shapes, g.lixas, g.metais, g.rodas, g.sombra];
  B.position.copy(p);
  B.quaternion.copy(r);
  g.visible = false;
  cena.add(g);
  const o = new T.Object3D(),
    tabua = new T.Object3D(),
    m4 = new T.Matrix4();
  o.rotation.order = tabua.rotation.order = 'YZX';
  g.anda = (s) => {
    g.visible = s > 0;
    if (!g.visible) return;
    g.shapes.forEach((m, j) => (m.material = [faces[(est.sel + 1 + j) % 3].r, madeira.r, lateral.r]));
    for (let i = 0; i < n; i++) {
      const q = pose(TRAJETOS[i], calmo ? 9 : s, i);
      o.position.set(q.x, APOIO + q.y, q.z);
      o.rotation.set(q.giro, q.rumo, q.bico);
      o.scale.setScalar(q.entrou ? 1 : 0);
      o.updateMatrix();
      // na curva só a tábua inclina, os quatro pés ficam no chão
      tabua.position.copy(o.position);
      tabua.scale.copy(o.scale);
      tabua.rotation.set(q.giro + q.deita, q.rumo, q.bico);
      tabua.updateMatrix();
      g.shapes[i % 2].setMatrixAt(i >> 1, tabua.matrix);
      g.lixas.setMatrixAt(i, tabua.matrix);
      g.metais.setMatrixAt(i, o.matrix);
      for (let j = 0; j < 4; j++) g.rodas.setMatrixAt(i * 4 + j, m4.multiplyMatrices(o.matrix, casas[j]));
      o.position.y = 0;
      o.rotation.set(0, q.rumo, 0);
      o.scale.multiplyScalar(1 - Math.min(0.45, q.y * 0.13));
      o.updateMatrix();
      g.sombra.setMatrixAt(i, o.matrix);
    }
    for (const m of todos) m.instanceMatrix.needsUpdate = true;
  };
  return g;
}

/* ---------- poses ---------- */
const V = (x, y, z) => new T.Vector3(x, y, z),
  Q = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler((x * Math.PI) / 180, (y * Math.PI) / 180, (z * Math.PI) / 180, 'ZYX'));
const base = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, 1, 0), V(0, 0, -1), V(-1, 0, 0)));
const topo = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(1, 0, 0), V(0, 0, 1), V(0, -1, 0)));
const de = (b, x, y, z) => Q(x, y, z).multiply(b),
  lado = new T.Quaternion();
// Uma pose por parada: giro, foco no comprimento do skate, meia-largura e meia-altura que precisam caber
const POSES = [
  [de(base, 0, 0, 0), 0, 4.15, 4.35],
  [de(base, -10, -24, -38), 0, 3.5, 3.9],
  [de(base, -14, 24, 34), -0.3, 3.4, 3.75],
  [de(topo, -16, -16, 24), 0, 4.2, 2.9],
  [de(topo, 16, 20, -28), 0, 2.7, 2],
  [de(base, -24, 34, -58), TRUCK, 2.7, 2.5],
  [de(base, -20, -36, -112), -TRUCK, 2.7, 2.5],
  [de(base, -34, 20, -62), 0, 4.2, 3.5],
  [de(base, -30, -30, -122), 0.9, 4.1, 3.95],
  [lado, 0, 5, 3.95],
  [lado, 0, 5, 3.95],
  [lado, 0, 5, 3.95],
  [lado, 0, 5, 3.95],
  [lado, 0, 5, 3.95],
  [lado, 0, 5, 3.95],
];
// Na SKAMBAL o skate fica no chão e quem anda é a câmera: volta (graus), altura (graus), ponto olhado, meia-largura e meia-altura que precisam caber
const EV = [
  [13, 2.6, [0, 1, 0], 4.9, 2.3],
  [10, 43, [-0.1, 0, 0.85], 4.6, 3.6],
  [-27, 11.5, [-0.35, 0.6, -0.7], 5.2, 2.7],
  [33, 6, [0, 0.75, 0], 5, 2.5],
  [7, 3.6, [0, 1.5, 0], 6.4, 3.2],
  [50, 9, [0, 0.75, 0], 5.2, 2.8],
  [83, 11.5, [-9, 0.4, 0], 8.6, 5],
];
const T15 = 4.05,
  T16 = 5.6,
  T17 = 2.3,
  DUR = [1500, 1300, 2800, 1400, 2700, 2500, 3400, 2400, 4600, 800, 800, 800, 800, 1900, T15 * 1e3, T16 * 1e3, T17 * 1e3, 1800, 1800, 8200],
  N = PARADAS.length - 1;
const RAIO = [1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1];
let W0 = 1,
  H0 = 1,
  quadros = [],
  suja = 9;
const est = {
  t: 0,
  alvo: 0,
  fica: 0,
  sel: 1,
  visto: new Set(),
  corte: 0,
  px: 0,
  py: 0,
  sobre: -1,
  roda: -1,
  rk: [0, 0, 0, 0],
  km: 0,
  vel: 0,
  andou: 0,
  aba: PARADAS.map(() => 0),
};
function mede() {
  W0 = innerWidth;
  H0 = innerHeight;
  const largo = W0 > 820;
  R.setSize(W0, H0, false);
  U.uPx.value.set(2 / W0, 2 / H0);
  const teto = largo ? 20 : 66,
    pe = 20;
  POSES[4][1] = largo ? 1.15 : 0;
  EV[0][0] = largo ? 7 : 13;
  EV[4][0] = largo ? 2 : 7; // no computador o texto fica à direita: a câmera gira para as bandeiras caberem ao lado dele
  $$('.folha').forEach((f) => {
    const sobra = () => f.scrollHeight > f.clientHeight + 1;
    f.classList.remove('rola', 'aperta');
    f.style.removeProperty('--z');
    if (f.id === 'f-fim') return;
    if (largo && !(W0 >= 1600 && H0 >= 900)) for (let z = 0.96; z > 0.84 && sobra(); z -= 0.04) f.style.setProperty('--z', z); // tela baixa: a folha encolhe um pouco antes de precisar rolar
    if (!largo && sobra()) f.classList.add('aperta');
    if (sobra()) f.classList.add('rola');
  });
  quadros = $$('.folha').map((f, i) => {
    const r = f.getBoundingClientRect(),
      cab = i ? teto : largo ? 92 : 74;
    const topo = r.top,
      q =
        i === N
          ? { x: 0, y: H0 * (largo ? 0.56 : 0.47), w: W0, h: H0 * (largo ? 0.34 : 0.38) }
          : largo
            ? { x: 0, y: cab, w: r.left - 16, h: H0 - cab - pe }
            : { x: 0, y: cab, w: W0, h: Math.max(i === 14 ? 215 : 120, r.top - cab - pe - 8) };
    if (i === 14) {
      q.letreiro = { ...q, h: q.h * (largo ? 0.31 : 0.34) };
      q.y += q.letreiro.h * (largo ? 1.5 : 1.62);
      q.h *= largo ? 0.56 : 0.54;
    }
    q.topo = topo;
    return q;
  });
  const poe = (e, q, m = 0.06) => {
    const g = q.w * m;
    Object.assign(e.style, { left: q.x + g + 'px', top: q.y + 'px', width: q.w - 2 * g + 'px', height: q.h + 'px' });
  };
  poe($('#p-fontes'), quadros[11]);
  $('#p-fontes').style.fontSize = Math.min((quadros[11].w * 0.88) / 6.1, quadros[11].h / 4.6) + 'px';
  poe($('#p-aplicacoes'), quadros[13], 0.04);
  const n = largo ? 2.15 : 2.2;
  $('#p-aplicacoes').style.setProperty('--fh', Math.min(quadros[13].h * 0.86, ((quadros[13].w * 0.92) / n) * 1.18) + 'px');
  {
    const q = quadros[14].letreiro,
      w = Math.min(q.w * (largo ? 0.86 : 0.94), q.h * (largo ? 3.3 : 3)),
      x = q.x + (q.w - w) / 2,
      y = q.y + (largo ? (q.h - w * 0.3) / 2 + 8 : 4);
    // o letreiro chega inteiro, do maior tamanho que cabe ao lado do texto, fica ali o tempo de ler e só então vai para o lugar
    const p = $('#p-skambal'),
      Lc = q.w + (largo ? 16 : 0),
      Ac = largo ? H0 : quadros[14].topo + 14,
      cab = largo ? 0 : 62,
      Lu = Lc - (largo ? 90 : 0),
      cheio = Math.min((Lu * 0.86) / w, ((Ac - cab) * 0.74) / (w * 0.3));
    Object.assign(p.style, { left: 0, top: 0, width: Lc + 'px', height: Ac + 'px' });
    Object.assign(p.firstChild.style, { width: w + 'px', left: x + 'px', top: y + 'px' });
    for (const [k, v] of [
      ['--dx', Lu / 2 - x - w / 2 + 'px'],
      ['--dy', (Ac + cab) / 2 - y - w * 0.15 + 'px'],
      ['--cheio', cheio],
    ])
      p.style.setProperty(k, v);
  }
  beira();
  suja = 9;
}
const v1 = V(),
  v2 = V(),
  cn = new T.Color(),
  movel = { on: false };
// Peças no lugar: o skate montado e parado
function repouso(o) {
  o.shape.position.set(0, 0, 0);
  o.lixa.position.set(0, 0, 0);
  o.shape.quaternion.identity();
  o.lixa.quaternion.identity();
  o.shape.visible = o.lixa.visible = true;
  o.eixos.forEach((e, n) => {
    e.visible = true;
    e.position.set((n ? -1 : 1) * TRUCK, 0, 0);
    e.rotation.set(0, 0, 0);
    e.scale.setScalar(1);
  });
  o.paraf.forEach((m) => {
    m.visible = true;
    m.position.copy(m.casa);
    m.quaternion.identity();
    m.corpo.visible = false;
  });
  o.rodas.forEach((r) => {
    r.visible = true;
    r.position.copy(r.casa);
    r.rotation.set(0, 0, 0);
    r.scale.setScalar(1);
    r.extras.forEach((e) => (e.visible = true));
  });
}
function poeChave(alvo, eixoY, u, volta) {
  chave.visible = u > 0.001;
  if (!chave.visible) return;
  alvo.addScaledVector(eixoY, (1 - u) * 7);
  chave.position.copy(alvo).applyQuaternion(A.quaternion).add(A.position);
  chave.quaternion
    .copy(A.quaternion)
    .multiply(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), eixoY))
    .multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), volta));
}
const nTruck = (n) => {
  const s = n ? -1 : 1;
  return [
    V(s * (TRUCK + 0.13 + 0.25 * Math.sin(0.42)), EY + 0.12 - 0.25 * Math.cos(0.42), 0),
    V(Math.sin(0.42 * s), -Math.cos(0.42 * s), 0),
  ];
};
const SOL = V(-0.868, 0.27, -0.416).normalize(),
  YV = alt(4) + 0.03;
/* ---------- oficina no chão ---------- */
const pa = V(),
  pb = V(),
  qa_ = new T.Quaternion(),
  qb_ = new T.Quaternion(),
  pd = V(),
  qd = new T.Quaternion(),
  n1 = V();
// A mão levanta a peça, dá a volta e chega pela direção do encaixe
function leva(o, k, p0, q0, p1, q1, chega, sobe = 1.1) {
  const e = suave(lim(k)),
    f = 1 - e,
    c1x = p0.x,
    c1y = p0.y + sobe,
    c1z = p0.z;
  for (const c of ['x', 'y', 'z']) {
    const a = c === 'x' ? c1x : c === 'y' ? c1y : c1z;
    o.position[c] = f * f * f * p0[c] + 3 * f * f * e * a + 3 * f * e * e * (p1[c] + chega[c]) + e * e * e * p1[c];
  }
  o.quaternion.copy(q0).slerp(q1, suave(lim(lim(k) / 0.78)));
}
const LOCAL = (x, y, z) => pb.set(x, y, z).applyQuaternion(qd).add(pd);
function oficina(s, montando) {
  // s em segundos: primeiro as peças caem, depois voltam para o lugar
  tira('shape', 9, pd, qd);
  const m = montando,
    ver = (n, o) => {
      const v = tira(n, m ? 9 : s, pa, qa_);
      o.visible = v;
      return v;
    };
  if (ver('shape', A.shape)) {
    A.shape.position.copy(pa);
    A.shape.quaternion.copy(qa_);
  }
  A.lixa.visible = A.shape.visible;
  A.lixa.position.copy(A.shape.position);
  A.lixa.quaternion.copy(A.shape.quaternion);
  const poe = (o, k, x, y, z, nx, ny, nz, sobe) => {
    o.position.copy(pa);
    o.quaternion.copy(qa_);
    if (k > 0) leva(o, k, pa, qa_, LOCAL(x, y, z), qd, n1.set(nx, ny, nz).applyQuaternion(qd), sobe);
  };
  A.paraf.forEach((o, n) => {
    o.corpo.visible = true;
    if (ver('paraf' + n, o)) poe(o, m ? (s - 0.05 - n * 0.05) / 0.62 : 0, o.casa.x, o.casa.y, o.casa.z, 0, 0.3, 0, 0.16);
  });
  A.eixos.forEach((o, n) => {
    if (ver('eixo' + n, o)) poe(o, m ? (s - 0.5 - n * 0.38) / 0.85 : 0, (n ? -1 : 1) * TRUCK, 0, 0, 0, -1.3, 0);
  });
  A.rodas.forEach((o, n) => {
    if (!ver('roda' + n, o)) return;
    const c = o.casa,
      k = m ? (s - 2.5 - [1, 0, 3, 2][n] * 0.3) / 0.85 : 0;
    poe(o, k, c.x, c.y, c.z, 0, 0, Math.sign(c.z) * 1.1);
    if (k > 0.7) o.rotateZ(Math.sign(c.z) * 9 * (1 - Math.exp(-(k - 0.7) * 2.2)));
  });
  if (!ver('chave', chave)) return;
  chave.position.copy(pa);
  chave.quaternion.copy(qa_);
  if (!m || s < 1.35) return;
  // a chave aperta os dois eixos e uma rodinha, e a mão a leva embora
  const pega = (j, o) => {
    if (j < 2) {
      const [p, e] = nTruck(j);
      o.p = p.applyQuaternion(qd).add(pd);
      o.e = e.applyQuaternion(qd);
    } else {
      o.p = LOCAL(TRUCK, EY, -RZ - 0.15).clone();
      o.e = V(0, 0, -1).applyQuaternion(qd);
    }
    o.q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), o.e);
    return o;
  };
  const G = [
      [1.35, 2.05, 2.45],
      [2.45, 2.85, 3.25],
      [3.85, 4.35, 4.85],
    ],
    j = s < 2.45 ? 0 : s < 3.85 ? 1 : 2,
    [a, b, c] = G[j],
    alvo = pega(j, {}),
    veio = j ? pega(j - 1, {}) : { p: pa.clone(), q: qa_.clone(), e: V(0, 1, 0) },
    giro = (n) => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), n);
  leva(chave, (s - a) / (b - a), veio.p, veio.q, alvo.p, alvo.q, n1.copy(alvo.e).multiplyScalar(0.9), j ? 0.9 : 1.3);
  if (s > b) {
    const h = lim((s - b) / (c - b));
    chave.quaternion.multiply(giro(-3.4 * (h - Math.sin(h * Math.PI * 4) / (Math.PI * 4))));
  }
  if (s > c) {
    const f = lim((s - c) / (j === 2 ? 0.75 : 0.6)),
      e = f * f;
    if (j === 2) {
      chave.position.addScaledVector(alvo.e, 7 * e);
      chave.position.y += 5 * e;
      chave.visible = f < 1;
    } else chave.position.addScaledVector(alvo.e, j === 1 ? 1.1 * suave(f) : 0);
  }
}
function monta(tempo) {
  const t = est.t,
    i = Math.min(N - 1, Math.floor(t)),
    p = t - i,
    P = (n) => lim(t - n),
    evento = t > 13,
    fim = P(8);
  const apaga = calmo ? 0 : fase(est.fica, PARA[0] - 7.6, PARA[1] - 8.4);
  if (apaga !== luz) tela.style.setProperty('--luz', 1 - 0.9 * (luz = apaga));
  // pose e enquadramento: o palco é o espaço que o texto deixa livre
  const kq = i === 8 ? fase(p, 0, 0.45) : fase(p, 0, 0.62),
    qa = quadros[i === 13 ? 14 : i],
    qb = quadros[i + 1],
    x = mix(qa.x, qb.x, kq),
    y = mix(qa.y, qb.y, kq),
    w = mix(qa.w, qb.w, kq),
    h = mix(qa.h, qb.h, kq),
    cx = x + w / 2,
    cy = y + h / 2;
  cam.fov = evento ? mix(62, 33, lim((W0 / H0 - 0.5) / 0.9)) : 26; // em pé, lente aberta: cabe o skate e cabe o palácio
  cam.aspect = W0 / H0;
  const tg = Math.tan((cam.fov * Math.PI) / 360),
    cabe = (pw, ph) => Math.max((ph * H0) / h, (pw * H0) / w) / tg;
  const e1 = P(0),
    vivo = calmo ? 0 : evento ? 0.5 : fase(e1, 0.3, 1) * (1 - fase(fim, 0, 0.2));
  if (evento) {
    const a = EV[i === 13 ? 0 : i - 14],
      b = EV[i - 13],
      k = i === 14 ? fase(p, 0.06, 0.42) : i === 15 ? fase(p, 0.02, 0.3) : i === 19 ? fase(p, 0.02, 0.62) : fase(p, 0, 0.85),
      m = (n) => mix(a[n], b[n], k),
      o = v1.set(...a[2]).lerp(v2.set(...b[2]), k),
      ol = calmo ? 0 : movel.on ? 2 : 1,
      az = ((m(0) + est.px * 7 * ol) * Math.PI) / 180,
      el = ((m(1) + est.py * 2 * ol) * Math.PI) / 180;
    cam.position
      .set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
      .multiplyScalar(cabe(m(3), m(4)) * (i === 13 ? mix(0.82, 1, fase(p, 0.1, 1)) : 1))
      .add(o);
    cam.position.y = Math.max(0.7, cam.position.y);
    cam.lookAt(o);
    cam.near = 1;
    cam.far = 5200;
  } else {
    const a = POSES[i],
      b = POSES[i + 1],
      k = i === 8 ? fase(p, 0, 0.34) : i === 2 ? fase(p, 0, 0.5) : fase(p, 0, 0.62),
      kz = i === 8 ? fase(p, 0.05, 0.5) : k,
      d = cabe(mix(a[2], b[2], kz), mix(a[3], b[3], kz));
    A.quaternion.copy(a[0]).slerp(b[0], k);
    cam.position.set(0, 0, d);
    cam.quaternion.identity();
    cam.near = Math.max(0.5, d - 24);
    cam.far = d + 70;
    if (vivo) A.quaternion.premultiply(Q(est.py * 7 * vivo, est.px * 11 * vivo, 0));
    A.position
      .set(mix(a[1], b[1], k), 0, 0)
      .applyQuaternion(A.quaternion)
      .negate();
  }
  const abalo = !calmo && fim > BATE && fim < 1 ? H0 * 0.02 * Math.exp(-(fim - BATE) * 36) * Math.cos((fim - BATE) * 400) : 0;
  cam.setViewOffset(W0, H0, W0 / 2 - cx + abalo * 0.3, H0 / 2 - cy - abalo, W0, H0);
  cam.updateProjectionMatrix();
  if (evento) {
    cam.updateMatrixWorld();
    const c = ceuReal.material.uniforms;
    c.uK.value = Math.min(1, 58 / cam.fov);
    c.uInv.value.extractRotation(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
    NOITE.uAltura.value = R.domElement.height / 2 / tg;
  }
  const c = ceu.material.uniforms;
  c.uC.value.set(cx / W0, 1 - cy / H0);
  c.uA.value = W0 / H0;
  c.uV.value = mix(RAIO[i], RAIO[i + 1], i === 8 ? fase(p, 0.45, 0.75) : fase(p, 0, 1));
  c.uG.value = kq * 0.24 + i * 0.24;
  {
    const m = $('#marca'),
      e = Math.min(w / 10, h / 7.9) * K * (t > 9 ? mix(1, 0.86, Math.min(1, t - 9)) : 1);
    m.style.transform = `translate(${cx}px,${cy}px) scale(${e})`;
  }
  est.corte = pronto || t >= 14 ? fase(P(13), 0.05, 0.85) : 0;
  repouso(A);
  chave.visible = rolo.visible = textoLogo.visible = false;
  raios.forEach((m) => (m.visible = false));
  U.uClip.value = -9;
  U.uM.value = U.uFlat.value = 0;
  B.visible = false;
  soltos.forEach((o) => (o.m.visible = false));
  hachuras.forEach((m) => (m.visible = false));
  if (rua) rua.visible = evento;
  contato.visible = evento;
  A.visible = evento || t < 9;
  est.rk.forEach((r, n) => {
    if (r > 0.001 && t <= 9) {
      A.rodas[n].position.z += Math.sign(A.rodas[n].casa.z) * 0.9 * Math.sin(Math.PI * lim(r / 0.62));
      A.rodas[n].rotation.z = -suave(lim(r)) * 12.56;
    }
  });
  if (evento) {
    // Cada etapa tem duração em segundos de verdade, a mesma da simulação de física que gravou as quedas
    const s15 = P(14) * T15,
      s16 = P(15) * T16,
      s17 = P(16) * T17,
      sf = (P(19) * DUR[19]) / 1000 + est.fica;
    A.quaternion.identity();
    A.position.set(0, APOIO, 0);
    let chao = 1;
    if (t > 14 && s15 < 1.12) {
      A.position.x = 26 * Math.pow(s15 / 1.12, 1.9);
    } // alguém empurra o skate para fora
    else if (t > 14 && t < 16) {
      A.position.set(0, 0, 0);
      oficina(P(15) > 0 ? s16 : s15 - 0.75, P(15) > 0);
      chao = 0;
    } else if (t >= 16 && t < 17) {
      tira('virada', Math.max(0, s17 - 0.12), A.position, A.quaternion);
      const k = fase(s17, 1.1, 1.8);
      A.position.lerp(v1.set(0, APOIO, 0), k);
      A.quaternion.slerp(lado, k);
      chao = lim(1.6 - A.position.y) * lim(1 - 2 * (A.quaternion.x ** 2 + A.quaternion.z ** 2));
    }
    if (t > 16.7) {
      // rodando: cada junta do piso passa primeiro nas rodinhas da frente, depois nas de trás
      const tac = (x) => {
          const d = ((((est.km + x + 25) % 50) + 75) % 50) - 25;
          return 0.035 * est.vel * Math.exp(-d * d * 7);
        },
        f = tac(-TRUCK),
        r = tac(TRUCK),
        z = calmo ? 0 : est.vel * 0.004 * Math.sin(est.km * 5.1);
      A.position.y += (f + r) / 2 + z;
      A.rotation.z += (r - f) / (2 * TRUCK);
    }
    // o final: o sol se põe, o bonde alcança o skate e o varal acende do fundo para perto
    // e, quando os skates estão parando, as luzes se apagam e fica só o letreiro
    const n = fase(sf, 1.1, 5.2);
    NOITE.uNoite.value = n;
    NOITE.uAcende.value = lim((sf - 2.6) / 4.6) * (1 - apaga);
    sol.intensity = mix(SOL_LUZ, 0.32, n);
    sol.color.set(SOL_COR).lerp(cn.set('#ff7a3c'), n);
    varal.intensity = 1.7 * fase(sf, 4, 6.6) * (1 - apaga);
    cena.environmentIntensity = mix(AMB, 0.22, n);
    cena.fog.color.set(NEVOA).lerp(cn.set('#2a2f22'), n);
    rua?.noite(n);
    if (sf > 0 && !calmo) {
      const [x, z] = meu(sf);
      A.position.x += x;
      A.position.z += z;
    }
    bando.p?.anda(sf);
    // das peças que caem no “leve” em diante, uma rodinha é de outro skate
    trocada.color.set(t > 14 && s15 >= 1.12 ? LM : '#e9e4d2');
    trocada.emissive.copy(trocada.color).multiplyScalar(0.3 * n);
    A.rodas.forEach((r) => {
      if (chao || t >= 16) r.rotation.z = -(est.km + A.position.x) / RD;
    });
    contato.visible = chao > 0;
    contato.position.x = A.position.x;
    contato.position.z = A.position.z;
    contato.material.opacity = chao * 0.9;
    sol.target.position.set(A.position.x, 0, 0);
    sol.position.copy(SOL).multiplyScalar(24).add(sol.target.position);
    rua?.anda(est.km, calmo ? 0 : tempo, n, est.andou);
    return;
  }
  if (bando.p) bando.p.visible = false;
  if (t > 9) return;
  // escolha do shape
  const vao = 2.72,
    ks = 1 - fase(e1, 0.1, 0.7),
    lugar = (s) => (s - 1) * vao;
  A.position.x += lugar(est.sel) * ks;
  A.position.z += Math.sin(Math.PI * fase(e1, 0, 0.7)) * 1.6;
  if (ks === 1 && est.sobre === est.sel) A.position.z += 0.5;
  let j = 0;
  for (let s = 0; s < 3; s++)
    if (s !== est.sel) {
      const o = soltos[j++],
        sg = Math.sign(s - est.sel);
      o.m.visible = e1 < 0.8;
      arte(o, s);
      o.m.quaternion.copy(POSES[0][0]);
      if (est.sobre === s) o.m.quaternion.premultiply(Q(0, -14, 0));
      o.m.position.set(lugar(s) + sg * 13 * fase(e1, 0.02, 0.6), 0, est.sobre === s ? 0.5 : 0);
    }
  const coice = (n, a) => {
    const q = P(n);
    return q > a && q < a + 0.14 ? Math.sin(((q - a) / 0.14) * Math.PI) : 0;
  };
  if (!calmo) A.position.z -= 0.22 * (coice(4, 0.6) + coice(5, 0.6) + coice(6, 0.34) + coice(6, 0.42) + coice(6, 0.5) + coice(6, 0.58));
  // lixa desenrola do nose ao tail
  {
    const q = fase(P(2), 0.36, 0.92),
      xx = mix(4.05, -4.05, q);
    U.uClip.value = q >= 1 ? -9 : xx;
    A.lixa.visible = q > 0;
    rolo.visible = q > 0 && q < 1;
    const r = mix(0.34, 0.05, q);
    rolo.scale.set(r, r, Math.max(0.25, Math.sqrt(1 - Math.pow(lim((Math.abs(xx) - 2.84) / 1.2), 2))));
    rolo.position.set(xx, alt(xx) + r + 0.02, 0);
    rolo.rotation.z = q * 30;
  }
  // eixos e parafusos
  A.eixos.forEach((e, n) => {
    const q = P(4 + n),
      k = encaixa(q, 0.36, 0.66);
    e.visible = q > 0.36;
    e.position.y = -6.5 * (1 - k);
    e.rotation.set(0, (1 - lim(k)) * 2.4, (1 - lim(k)) * 0.9);
  });
  A.paraf.forEach((m, n) => (m.visible = (n < 4 ? P(5) : P(4)) > 0.6));
  for (const n of [0, 1]) {
    const q = P(4 + n);
    if (q > 0.6 && q < 1) poeChave(...nTruck(n), fase(q, 0.66, 0.74) * (1 - fase(q, 0.9, 0.99)), fase(q, 0.73, 0.9) * 9);
  }
  // rodinhas
  const q3 = P(6);
  A.rodas.forEach((r, n) => {
    const s = 0.08 + n * 0.08,
      k = encaixa(q3, s, s + 0.3),
      z = Math.sign(r.casa.z);
    r.visible = q3 > s;
    r.position.z += z * 4.6 * (1 - k);
    if (q3 < 1) r.rotation.z = (1 - fase(q3, s, s + 0.62)) * -14 * z;
  });
  // aperto final: a chave fica no lugar até a virada
  {
    const q = P(7);
    if (q > 0 && fim < 0.2) poeChave(...nTruck(0), fase(q, 0.3, 0.6) * (1 - fase(fim, 0, 0.18)), fase(q, 0.55, 1) * 9);
  }
  // virada: dois skates trocam as rodinhas e viram a logo
  if (fim > 0) {
    repouso(B);
    U.uM.value = fase(fim, 0.42, 0.68);
    U.uFlat.value = fase(fim, 0.46, 0.66);
    const chega = fase(fim, 0.12, 0.38),
      abre = U.uM.value;
    A.position.y += -1.75 * chega * (1 - abre) - 3.5 * abre;
    B.visible = fim > 0.1;
    B.quaternion.setFromAxisAngle(V(1, 0, 0), Math.PI);
    B.position.set((1 - chega) * 3, mix(9.5, 1.75, chega) * (1 - abre) + 3.5 * abre, 0);
    for (const o of [A, B]) {
      const some = 1 - fase(fim, 0.36, 0.5);
      o.eixos.forEach((e) => {
        e.scale.setScalar(Math.max(0.001, some));
        e.visible = some > 0.01;
      });
      o.paraf.forEach((m) => (m.visible = some > 0.5));
      o.rodas.forEach((r) => {
        const k = fase(fim, 0.38, 0.72),
          alvo = v1.set(Math.sign(r.casa.x) * 385 * K, (o === A ? 1 : -1) * 67 * K, 0).sub(o.position);
        if (o === B) {
          alvo.y *= -1;
          alvo.z *= -1;
        }
        r.position.copy(r.casa).lerp(alvo, k);
        r.position.x += Math.sign(r.casa.x) * Math.sin(Math.PI * k) * (o === A ? 1.5 : 0.35);
        const s = mix(1, (49 * K) / RD, k);
        r.scale.set(s, s, mix(1, 0.06, k));
        r.rotation.z = -k * 7 * Math.sign(r.casa.x);
        r.extras.forEach((e) => (e.visible = k < 0.6));
      });
    }
    // a palavra é carimbada: despenca de perto da câmera, bate e afunda um pouco
    const cai = lim((fim - BATE + 0.06) / 0.06),
      q = Math.max(0, fim - BATE);
    textoLogo.visible = cai > 0;
    textoLogo.material.opacity = lim(cai * 2.2);
    textoLogo.rotation.z = -0.16 * (1 - cai * cai);
    textoLogo.scale.setScalar(q ? 1 - 0.07 * Math.exp(-q * 42) * Math.cos(q * 110) : mix(3.4, 1, cai * cai * cai));
  }
  // o estouro da SKAMBAL marca cada encaixe
  {
    const fica = !evento && t < 8.05 && fim <= 0.02;
    hachura(0, fica && A.shape);
    soltos.forEach((o, n) => hachura(n + 1, fica && o.m));
  }
  for (const n of [0, 1]) estoura(n, v2.set((n ? -1 : 1) * TRUCK, -0.45, 0), (P(4 + n) - 0.58) / 0.2, 1.7);
  if (P(6) > 0 && P(6) < 1) A.rodas.forEach((r, n) => estoura(n, r.casa, (q3 - (0.26 + n * 0.08)) / 0.3, 1.25));
  est.rk.forEach((r, n) => {
    if (r > 0.45 && t <= 9) estoura(n, A.rodas[n].casa, (r - 0.45) / 0.55, 1.25);
  });
  U.uT.value = calmo ? 0 : Math.floor(tempo / 170) % 5;
}
let modo;
function acabamento(r) {
  if (modo !== r) {
    modo = r;
    for (const p of pares) p.m.material = r ? p.r : p.x;
    for (const b of bordas) b.visible = !r;
  } else for (const p of pares) if (p.m === A.shape || p.m === soltos[0].m || p.m === soltos[1].m) p.m.material = r ? p.r : p.x;
  R.setClearColor(r ? NEVOA : '#024128');
  ceu.visible = !r;
  ceuReal.visible = r;
  if (est.t > 13) {
    if (rua) rua.visible = r;
    A.visible = r;
    if (!r) contato.visible = chave.visible = false;
  }
}
let sombra = true;
/* ---------- lente ---------- */
// O skate fica em foco e o que está longe amacia, como numa foto; depois a cor é acertada de uma vez. A cena é desenhada numa folha à parte e
// três passadas baratas cuidam do resto. Aparelho que já baixou a nitidez ao mínimo pula esta parte.
const lente = (() => {
  const folha = (o) => new T.WebGLRenderTarget(1, 1, { depthBuffer: false, generateMipmaps: false, ...o }),
    cheia = folha({ depthBuffer: true, samples: 4 }),
    meia = folha(),
    macia = folha();
  // a folha guarda a cor já pronta para a tela, igual ao que o canvas receberia
  cheia.texture.internalFormat = 'RGBA8';
  cheia.texture.colorSpace = T.SRGBColorSpace;
  cheia.isXRRenderTarget = true;
  cheia.depthTexture = new T.DepthTexture(1, 1);
  const u = {
    uCor: { value: cheia.texture },
    uFundo: { value: cheia.depthTexture },
    uMeia: { value: meia.texture },
    uMacia: { value: macia.texture },
    uPasso: { value: new T.Vector2() },
    uTam: { value: new T.Vector2() },
    uFoco: { value: 20 },
    uAbre: { value: 1 },
    uLonge: { value: new T.Vector2(1, 5200) },
    uRaio: { value: 6 },
    uNoite: NOITE.uNoite,
  };
  const FOCO = `uniform sampler2D uFundo;uniform float uFoco,uAbre;uniform vec2 uLonge;float fora(vec2 p){float z=texture2D(uFundo,p).r,d=uLonge.x*uLonge.y/(uLonge.y-z*(uLonge.y-uLonge.x));return clamp(1.-uFoco/d,0.,1.)*uAbre;}`,
    mat = (f) =>
      new T.ShaderMaterial({
        uniforms: u,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: 'varying vec2 v;' + f,
      }),
    reduz = mat(FOCO + 'uniform sampler2D uCor;void main(){gl_FragColor=vec4(texture2D(uCor,v).rgb,fora(v));}'),
    amacia = mat(
      `uniform sampler2D uMeia;uniform vec2 uPasso;uniform float uRaio;void main(){vec4 c=texture2D(uMeia,v);vec3 s=c.rgb*.02;float t=.02,a=0.;for(int i=0;i<26;i++){a+=2.39996;float r=sqrt((float(i)+.5)/26.);vec4 q=texture2D(uMeia,v+vec2(cos(a),sin(a))*r*uRaio*max(c.a,.25)*uPasso);float w=smoothstep(.04,.3,q.a)+.001,l=dot(q.rgb,vec3(.33));w*=1.+l*l*1.6;s+=q.rgb*w;t+=w;}gl_FragColor=vec4(s/t,1.);}`,
    ),
    revela = mat(
      FOCO +
        `uniform sampler2D uCor,uMacia;uniform float uNoite;uniform vec2 uTam;void main(){vec3 c=mix(texture2D(uCor,v).rgb,texture2D(uMacia,v).rgb,smoothstep(.06,.34,fora(v)));
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.93);c=mix(c,c*c*(3.-2.*c),.42);                 // contraste de filme
  c*=mix(vec3(.90,.99,1.10),vec3(1.035,1.,.955),smoothstep(.06,.62,l));                             // sombra fria, luz quente
  vec2 p=(v-.5)*vec2(1.,.92);c*=1.-.42*smoothstep(.32,.86,length(p));
  float g=fract(sin(dot(floor(v*uTam),vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.022*(1.-l);gl_FragColor=vec4(c,1.);}`,
    ),
    cn_ = new T.Scene(),
    cm = new T.Camera(),
    tela_ = new T.Mesh(new T.PlaneGeometry(2, 2), reduz);
  tela_.frustumCulled = false;
  cn_.add(tela_);
  const passa = (m, alvo) => {
    tela_.material = m;
    R.setRenderTarget(alvo);
    R.render(cn_, cm);
  };
  return {
    vale: () => q.nivel < NITIDEZ.length - 1,
    foto(corta) {
      const { x, y } = U.uTela.value;
      if (cheia.width !== x || cheia.height !== y) {
        cheia.setSize(x, y);
        const a = Math.ceil(x / 2),
          b = Math.ceil(y / 2);
        meia.setSize(a, b);
        macia.setSize(a, b);
        u.uPasso.value.set(1 / a, 1 / b);
        u.uTam.value.set(x, y);
        u.uRaio.value = b * 0.021;
      }
      const n = NOITE.uNoite.value,
        s = fase(est.t, 18.4, 19.3);
      u.uFoco.value = cam.position.distanceTo(v1.set(A.position.x, A.position.y, A.position.z)) * mix(mix(1.22, 1.5, s), 2.6, n);
      u.uAbre.value = mix(1, 0.7, n);
      u.uLonge.value.set(cam.near, cam.far);
      R.setRenderTarget(cheia);
      R.render(cena, cam);
      passa(reduz, meia);
      passa(amacia, macia);
      corta();
      passa(revela, null);
    },
  };
})();
function desenha() {
  R.getDrawingBufferSize(U.uTela.value);
  const px = Math.round(est.corte * W0);
  R.setScissorTest(true);
  for (const r of [true, false]) {
    const w = r ? px : W0 - px,
      corta = () => R.setScissor(r ? W0 - px : 0, 0, w, H0);
    if (w < 1) continue;
    acabamento(r);
    if (r && sombra) R.shadowMap.needsUpdate = true;
    if (r && lente.vale()) lente.foto(corta);
    else {
      corta();
      R.render(cena, cam);
    }
  }
}

/* ---------- textos, menus e mapa ---------- */
const CAPS = [
    ['Marca', 'Brand'],
    ['Logo', 'Logo'],
    ['SKAMBAL', 'SKAMBAL'],
  ],
  FOTOS = [
    ['shapes', 'shapes-3'],
    ['adesivo2', 'adesivo3'],
    ['roupas', 'loja'],
  ],
  PROP = [
    [1.128, 1.263],
    [0.482, 0.612],
    [1.1, 1.385],
  ];
function folhas() {
  const acoes = {
    shapes: () =>
      `<div class="escolha">${[
        ['Sol', 'Sun'],
        ['Serpentes', 'Snakes'],
        ['Ave', 'Bird'],
      ]
        .map((n, i) => `<button type="button" class="cheio" data-s="${i}">${L_(n)}</button>`)
        .join(
          '',
        )}</div><div class="acoes"><button type="button" class="fio" data-completo>${en() ? 'View simplified' : 'Ver simplificado'}</button></div>`,
    erros: () =>
      `<div class="chips">${ERROS.map((e) => `<button type="button" data-erro="${e[0]}">${en() ? e[2] : e[1]}</button>`).join('')}</div>`,
    fim: () =>
      `<div class="acoes"><button type="button" class="cheio" data-inicio>${en() ? 'Back' : 'Voltar'}</button><a class="fio" href="../#work" data-volta="lugar">${en() ? 'All projects' : 'Todos os projetos'}</a></div>`,
  };
  $('#folhas').innerHTML = PARADAS.map((s, i) => {
    const h = i ? 'h2' : 'h1',
      ab = est.aba[i];
    return `<section class="folha ${s.classe || ''}" id="f-${s.id}" data-i="${i}" aria-label="${L_(s.nome)}">${s.topo || ''}<${h} style="--k:${Math.min(1.5, 14.2 / Math.max(9.4, L_(s.titulo).replace(/<[^>]+>/g, '').length)).toFixed(2)}">${L_(s.titulo)}</${h}><div class="corpo">${s.sub ? `<p class="sub">${L_(s.sub)}</p>` : ''}${s.texto ? L_(s.texto) : ''}${s.abas ? `<div class="abas" role="group" aria-label="${L_(s.nome)}">${s.abas.map((a, j) => `<button type="button" data-aba="${j}" class="${j === ab ? 'aqui' : ''}" aria-pressed="${j === ab}">${L_(a[0])}</button>`).join('')}</div><div class="pilha">${s.abas.map((a, j) => `<div class="aba${j === ab ? ' aba-on' : ''}">${L_(a[1])}</div>`).join('')}</div>` : ''}${s.acoes ? acoes[s.acoes]() : ''}${s.nota ? `<p class="nota">${L_(s.nota)}</p>` : ''}</div></section>`;
  }).join('');
  $('#p-aplicacoes').innerHTML = FOTOS.map(
    (f, j) =>
      `<div class="${j === est.aba[13] ? 'aba-on' : ''}">${f.map((n, k) => `<button type="button" data-foto="${j}" style="aspect-ratio:${PROP[j][k]};--g:${(k ? 1.6 : -2) * (j % 2 ? -1 : 1)}deg" aria-label="${en() ? 'Open slide: ' : 'Abrir slide: '}${L_(PARADAS[13].abas[j][0])}"><img src="p/${n}.webp" alt="" loading="lazy"></button>`).join('')}</div>`,
  ).join('');
  $('#mapa').innerHTML = CAPS.map(
    (c, k) =>
      `<h3>${L_(c)}</h3><div>${PARADAS.map((s, i) => (s.cap === k && i ? `<button type="button" data-ir="${i}">${L_(s.nome)}</button>` : '')).join('')}${k === 2 ? `<button type="button" class="tudo-junto" data-completo>${en() ? 'View simplified' : 'Ver simplificado'}</button>` : ''}</div>`,
  ).join('');
  marcaErro('');
  textos();
  requestAnimationFrame(() => {
    if (lista()) return;
    mede();
    rabisca();
  });
}
function textos() {
  if (lista()) return;
  const n = est.alvo,
    s = PARADAS[n];
  $$('.folha').forEach((f, i) => f.classList.toggle('on', i === n && (i !== N || est.t > N - 0.42)));
  corpo.classList.toggle('dentro', n > 0);
  corpo.classList.toggle('fim', n === N);
  corpo.classList.toggle('rua', n > 13);
  $$('#partes [data-cap]').forEach((b) => {
    const q = +b.dataset.cap === s.cap;
    b.classList.toggle('aqui', q);
    q ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
  });
  est.visto.add(n + '-' + est.aba[n]);
  s.abas &&
    $$('.folha')
      [n].querySelectorAll('.abas button')
      .forEach((b, j) => b.classList.toggle('visto', est.visto.has(n + '-' + j)));
  // a barra mostra só o capítulo atual: um trecho por etapa, preenchido conforme as abas
  const cap = PARADAS.map((x, i) => i).filter((i) => i && PARADAS[i].cap === s.cap),
    q = cap.indexOf(n);
  $('#nome').textContent = n ? `${q + 1} ${en() ? 'of' : 'de'} ${cap.length}` : '';
  $('#passos').innerHTML = cap
    .map(
      (i, k) =>
        `<i style="flex-grow:${quantas(i) + 1}"><b style="width:${k < q ? 100 : k > q ? 0 : ((est.aba[n] + 1) / quantas(n)) * 100}%"></b></i>`,
    )
    .join('');
  const d = proximo(1);
  $('#prox').textContent = d ? L_(d[0] === n ? s.abas[d[1]][0] : PARADAS[d[0]].nome).replace(/^\d\. /, '') : '';
  $('#sobe').hidden = !d;
  $('#guia').classList.toggle('acaba', !d);
  $$('#mapa button').forEach((b) => {
    const i = +b.dataset.ir;
    b.classList.toggle('aqui', i === n);
    b.classList.toggle(
      'visto',
      est.aba.some((_, j) => est.visto.has(i + '-' + j)),
    );
  });
  $('#desce').disabled = n === 0;
  const aba = s.abas ? ', ' + L_(s.abas[est.aba[n]][0]) : '';
  $('#onde').setAttribute(
    'aria-label',
    `${L_(s.nome)}${aba}. ${$('#nome').textContent}. ${en() ? 'Open all steps' : 'Abrir todas as etapas'}`,
  );
  $('#fala').textContent = n ? `${L_(s.nome)}${aba}, ${$('#nome').textContent}` : '';
  palcos();
}
const beira = () => {
  const q = quadros[est.alvo];
  if (q) $('#mexe').style.translate = `0 ${Math.round(W0 > 820 ? H0 - 68 : q.topo - 50)}px`;
  $('#mexe').classList.toggle('plano', est.alvo > 8 && est.alvo < 14);
};
// O que fica por cima da cena: a logo em vetor, as fontes, as fotos e o letreiro
function palcos() {
  const n = est.alvo,
    t = est.t,
    m = $('#marca'),
    nele = t >= 9 && t < 13;
  m.classList.toggle('ja', n === 9 && t === 9);
  m.classList.toggle('on', nele && [9, 10, 12].includes(n));
  m.classList.toggle('v1', n === 9 && est.aba[9] === 1);
  m.classList.toggle('v2', n === 9 && est.aba[9] === 2);
  const f = $('#fundo'),
    c = est.aba[10];
  f.classList.toggle('on', ((n === 10 || n === 12) && nele) || (n === 9 && t === 9));
  f.classList.toggle('papelado', n === 12);
  f.style.backgroundColor = n === 10 ? ['#024128', '#e2f7bb', '#e5e5e5'][c] : '';
  f.classList.toggle('exata', n === 10);
  corpo.classList.toggle('claro', n === 12 || (n === 10 && c > 0));
  m.style.fill = n === 12 || (n === 10 && c) ? '#024128' : '';
  m.classList.toggle('gasta', n === 9);
  $('#p-fontes').classList.toggle('on', n === 11 && t > 10 && t < 12);
  $('#p-aplicacoes').classList.toggle('on', n === 13 && t > 12 && t <= 13);
  $('#p-skambal').classList.toggle('on', n === 14 && t > 13.42 && t < 14.4);
  if (n && n < N && (n < 9 || n > 13)) movel.passa?.();
  beira();
  if (n !== 12) marcaErro('');
  else if (t === 12 && !errado && !calmo) errado = setTimeout(ronda, 1100);
}
/* ---------- caderno: o item atual ganha um laço a lápis, o que já foi visto fica apagado ---------- */
// Os erros se revezam sozinhos: um erro, a logo certa, o erro seguinte. Quem aperta um nome vê aquele por mais tempo, e a volta segue dali.
let errado = 0,
  vez = -1;
const ronda = () => {
  errado = 0;
  if (est.alvo !== 12 || est.t !== 12 || lista()) return;
  if (document.hidden || $('#mapa').matches(':popover-open')) return (errado = setTimeout(ronda, 800));
  marcaErro(ERROS[(vez + 1) % ERROS.length][0], 1);
};
function marcaErro(e, sozinho) {
  const m = $('#marca');
  clearTimeout(errado);
  errado = 0;
  if (e) vez = ERROS.findIndex((x) => x[0] === e);
  else if (est.alvo !== 12) vez = -1;
  m.classList.remove('nao', ...ERROS.map((x) => x[0]));
  $$('[data-erro]').forEach((b) => {
    const q = b.dataset.erro === e;
    b.classList.toggle('aqui', q);
    if (q && !sozinho) b.classList.add('visto');
  });
  if (!e) return;
  void m.getBoundingClientRect();
  m.classList.add(e, 'nao');
  errado = setTimeout(
    () => {
      marcaErro('');
      if (!calmo) errado = setTimeout(ronda, 850);
    },
    sozinho ? 1900 : 3200,
  );
}
let anim = null,
  cortando = 0;
function vai(n) {
  n = lim(n, 0, N);
  if (n === est.alvo && !anim) return;
  const de = est.t,
    longe = Math.abs(n - de);
  est.alvo = n;
  est.sobre = -1;
  $('#p-skambal').classList.toggle('chega', n === 14 && de < 14);
  if (n !== 7) gira(-1);
  if (n >= 12) realista();
  const cena14 = n < de && ((de > 14 && de < 17.01) || de > 19); // de trás para a frente as peças cairiam para cima: melhor cortar
  if (calmo || longe > 1.001 || cena14) {
    anim = null;
    cortando = performance.now();
    tela.classList.add('corta');
    const eu = cortando;
    palcosSai();
    setTimeout(
      async () => {
        if (eu !== cortando) return;
        if (n >= 14) await realista();
        if (eu !== cortando) return;
        // o final sempre acontece inteiro, venha a pessoa de onde vier
        const f = n === N && !calmo;
        est.t = f ? n - 1 : n;
        est.fica = 0;
        est.andou = (n >= 19 && est.a19) || 0;
        if (f) anim = { de: n - 1, ate: n, ini: performance.now(), dur: DUR[n - 1] };
        suja = 9;
        textos();
        tela.classList.remove('corta');
      },
      calmo ? 0 : 230,
    );
    textos();
    return;
  }
  cortando = 0;
  tela.classList.remove('corta');
  if (!longe) return;
  anim = {
    de,
    ate: n,
    ini: performance.now(),
    dur: Math.max(1, DUR[Math.min(N - 1, Math.floor(Math.min(de, n) + 0.001))] * longe * (n < de ? 0.55 : 1)),
  };
  // a cena assume o lugar da logo em vetor antes de ela se desmontar
  textos();
}
const palcosSai = () => {
  for (const s of ['#marca', '#fundo', '.palco']) $$(s).forEach((e) => e.classList.remove('on'));
};
const quantas = (i) => PARADAS[i].abas?.length || 1;
// Um passo é a próxima coisa a ler: primeiro as abas da etapa, depois a etapa seguinte. Nada fica para trás sem querer.
const proximo = (s) => {
  const i = est.alvo,
    j = est.aba[i] + s;
  return j >= 0 && j < quantas(i) ? [i, j] : PARADAS[i + s] ? [i + s, s > 0 ? 0 : quantas(i + s) - 1] : null;
};
const passo = (s) => {
  const d = proximo(s);
  if (!d) return;
  if (d[0] === est.alvo) return poeAba(...d);
  if (anim) {
    if (performance.now() - anim.ini < 350) return;
    est.t = anim.ate;
    anim = null;
    suja = 9;
  }
  poeAba(...d);
  vai(d[0]);
};
function poeAba(i, n) {
  est.aba[i] = n;
  const f = $$('.folha')[i];
  f.querySelectorAll('.abas button').forEach((x, j) => {
    x.classList.toggle('aqui', j === n);
    x.setAttribute('aria-pressed', j === n);
  });
  f.querySelectorAll('.aba').forEach((x, j) => x.classList.toggle('aba-on', j === n));
  if (i === 13) $$('#p-aplicacoes>div').forEach((x, j) => x.classList.toggle('aba-on', j === n));
  if (i === est.alvo) {
    if (i === 7) gira(n);
    textos();
  }
}
const irA = (n) => {
  if (n !== est.alvo) poeAba(n, 0);
  vai(n);
};
const escolhe = (s) => {
  est.sel = s;
  est.sobre = -1;
  arte(A, s);
  arte(B, (s + 1) % 3);
  vai(1);
};
const gira = (n) => {
  est.roda = n;
  est.rk = est.rk.map((r, j) => (j === n ? 0.001 : 0));
  suja = 9;
};
// No toque, a seta responde ao soltar o dedo: logo depois de um arrasto rápido o Chrome engole o clique
for (const [id, s] of [
  ['#sobe', 1],
  ['#desce', -1],
]) {
  const b = $(id);
  let t = 0;
  b.addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse' && !b.disabled && b.contains(document.elementFromPoint(e.clientX, e.clientY))) {
      t = e.timeStamp;
      passo(s);
    }
  });
  b.addEventListener('click', (e) => {
    if (e.timeStamp - t > 500 || !t) passo(s);
  });
}
$('#partes').onclick = (e) => {
  if (lista()) return;
  const b = e.target.closest('[data-cap]');
  if (b) irA([1, 9, 14][b.dataset.cap]);
};
$('#mapa').onclick = (e) => {
  const b = e.target.closest('[data-ir]');
  if (b) {
    $('#mapa').hidePopover();
    irA(+b.dataset.ir);
  }
};
$('#mapa').addEventListener('toggle', (e) => {
  if (e.newState === 'open') {
    rabisca();
    $('#mapa .aqui')?.focus();
  }
});
$('#folhas').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset,
    i = +b.closest('.folha').dataset.i;
  if (d.s) escolhe(+d.s);
  else if (d.erro) marcaErro(d.erro);
  else if (d.aba) poeAba(i, +d.aba);
});
$('#folhas').addEventListener('pointerover', (e) => {
  const b = e.target.closest('[data-s]');
  if (b && e.pointerType === 'mouse') {
    est.sobre = +b.dataset.s;
    suja = 9;
  }
});
$('#folhas').addEventListener('pointerout', (e) => {
  if (e.target.closest('[data-s]')) {
    est.sobre = -1;
    suja = 9;
  }
});
$('#p-aplicacoes').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) abre(PARADAS[13].slides, [1, 3, 4][b.dataset.foto]);
};

/* ---------- gestos: um gesto, uma etapa ---------- */
const aberto = () => lista() || $('#album').open || $('#mapa').matches(':popover-open');
addEventListener('keydown', (e) => {
  if (aberto() || e.target.matches('select') || e.ctrlKey || e.metaKey || e.altKey) return;
  const s =
      { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key] ||
      (e.key === ' ' && !e.target.closest('button,a') ? (e.shiftKey ? -1 : 1) : 0),
    i = { Home: 0, End: N, 1: 1, 2: 9, 3: 14 }[e.key];
  if (s || i >= 0) {
    e.preventDefault();
    s ? passo(s) : irA(i);
  }
});
let roda_ = 0,
  roda_t = 0,
  trava = 0;
addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || aberto() || e.target.closest('.rola')) return;
    const a = e.timeStamp;
    if (a - trava < 160) {
      trava = a;
      return;
    }
    if (a - roda_t > 400) roda_ = 0;
    roda_t = a;
    roda_ += (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode ? 30 : 1);
    if (Math.abs(roda_) > 50) {
      passo(Math.sign(roda_));
      roda_ = 0;
      trava = a;
    }
  },
  { passive: true },
);
const qual = (e) => {
  if (!quadros.length || est.t > 0.01 || est.alvo) return -1;
  const c = quadros[0],
    esc = c.w / 2 / Math.max(4.15, (4.35 * c.w) / c.h),
    x = (e.clientX - c.x - c.w / 2) / esc,
    y = (e.clientY - c.y - c.h / 2) / esc;
  return Math.abs(y) < 4.2 && Math.abs(x) < 4 ? lim(Math.round(x / 2.72), -1, 1) + 1 : -1;
};
let toque = null,
  dedos = 0;
addEventListener('pointerdown', (e) => {
  if (e.isPrimary) dedos = 0;
  dedos++;
  if (dedos > 1 || aberto() || e.target.closest('header,nav,#guia,select')) {
    toque = null;
    return;
  }
  toque = { x: e.clientX, y: e.clientY, id: e.pointerId, cena: e.target === tela, rola: e.target.closest('.rola') };
});
addEventListener('pointerup', (e) => {
  if (!toque || e.pointerId !== toque.id) return;
  const dx = e.clientX - toque.x,
    dy = e.clientY - toque.y,
    h = Math.abs(dx) > Math.abs(dy),
    m = h ? dx : dy,
    q = toque;
  toque = null;
  if (Math.abs(m) > 38 && (e.pointerType !== 'mouse' || q.cena)) {
    if (!q.rola || h) {
      passo(m < 0 ? 1 : -1);
      calaClique();
    }
  } else if (q.cena && Math.abs(m) < 8) {
    const s = qual(e);
    if (s >= 0) escolhe(s);
  }
});
addEventListener('pointercancel', () => (toque = null));
// quem arrasta começando num botão quer passar de etapa, não apertar o botão
const calaClique = () => {
  const f = (e) => {
    e.stopPropagation();
    e.preventDefault();
  };
  addEventListener('click', f, { capture: true, once: true });
  setTimeout(() => removeEventListener('click', f, true), 60);
};
tela.onpointermove = (e) => {
  if (e.pointerType !== 'mouse') return;
  const s = qual(e);
  tela.style.cursor = s < 0 ? '' : 'pointer';
  est.sobre = s;
  est.ax = (e.clientX / W0 - 0.5) * 2;
  est.ay = (e.clientY / H0 - 0.5) * 2;
  suja = 30;
};

/* ---------- olhar em volta com o celular ---------- */
// A pose de quando ligou vira o centro. Vale o quanto a tela apontou para o lado e para cima, com o aparelho em pé ou deitado na mão.
if (TOQUE && !calmo && window.DeviceOrientationEvent) {
  const bt = $('#mexe'),
    rot = bt.querySelector('span'),
    pede = DeviceOrientationEvent.requestPermission,
    e0 = new T.Euler(),
    b0 = new T.Quaternion(),
    qn = new T.Quaternion(),
    f = V(),
    G = Math.PI / 180;
  let base = false,
    ox = 0,
    oy = 0,
    vx = 0,
    vy = 0,
    some,
    escolheu = false;
  const diz = (pt, eng, ms) => {
    clearTimeout(some);
    rot.innerHTML = en() ? eng : pt;
    bt.classList.add('fala');
    if (ms) some = setTimeout(() => bt.classList.remove('fala'), ms);
  };
  const estado = (v, fala) => {
    movel.on = v;
    base = false;
    ox = oy = 0;
    if (!v) est.ax = est.ay = 0;
    bt.setAttribute('aria-pressed', v);
    bt.setAttribute('aria-label', en() ? 'Look around by moving the phone' : 'Olhar em volta mexendo o celular');
    suja = 30;
    fala && (v ? diz('a cena segue o celular', 'the scene follows the phone', 2600) : diz('olhar em volta', 'look around', 2000));
  };
  const sente = (e) => {
    if (e.beta === null || e.gamma === null) return;
    if (!escolheu) {
      escolheu = true;
      bt.hidden = false;
      estado(true);
    }
    if (!movel.on) return;
    qn.setFromEuler(e0.set(e.beta * G, e.gamma * G, (e.alpha || 0) * G, 'ZXY'));
    if (!base) {
      b0.copy(qn).invert();
      base = true;
      ox = -vx;
      oy = -vy;
    }
    f.set(0, 0, -1).applyQuaternion(qn).applyQuaternion(b0);
    if (f.z > -0.5) {
      ox = -vx;
      oy = -vy;
      b0.copy(qn).invert();
      f.set(0, 0, -1);
    }
    const a = -(screen.orientation?.angle || 0) * G,
      x = f.x * Math.cos(a) - f.y * Math.sin(a),
      y = f.x * Math.sin(a) + f.y * Math.cos(a),
      S = 2.4;
    vx = x * S - ox;
    vy = y * S - oy;
    ox += vx * 0.0012;
    oy += vy * 0.0012;
    if (Math.abs(vx) > 1) {
      ox += vx - Math.sign(vx);
      vx = Math.sign(vx);
    }
    if (Math.abs(vy) > 1) {
      oy += vy - Math.sign(vy);
      vy = Math.sign(vy);
    }
    if (Math.abs(-vx - (est.ax || 0)) + Math.abs(-vy - (est.ay || 0)) > 0.014) {
      est.ax = -vx;
      est.ay = -vy;
    }
  };
  bt.onclick = async () => {
    escolheu = true;
    if (movel.on) return estado(false, true);
    if (pede)
      try {
        if ((await pede.call(DeviceOrientationEvent)) !== 'granted') {
          diz('o celular não liberou', 'the phone said no', 3200);
          return;
        }
      } catch {
        return;
      }
    estado(true, true);
  };
  // no iPhone o sistema pede licença, e só depois de um toque: o botão espera por ele
  if (pede) {
    bt.hidden = false;
    bt.setAttribute('aria-pressed', false);
    bt.setAttribute('aria-label', en() ? 'Look around by moving the phone' : 'Olhar em volta mexendo o celular');
    rot.textContent = en() ? 'look around' : 'olhar em volta';
  }
  // a frase aparece uma vez, quando a pessoa entra na montagem; depois fica só o ícone, quase apagado
  let disse = false;
  movel.passa = () => {
    if (bt.hidden || disse) return;
    disse = true;
    movel.on ? diz('a cena segue o celular', 'the scene follows the phone', 2600) : diz('olhar em volta', 'look around', 3200);
  };
  addEventListener('deviceorientation', sente);
  screen.orientation?.addEventListener?.('change', () => (base = false));
}

/* ---------- laço ---------- */
let ant = 0,
  idle = 0,
  seguido = false,
  marco = '';
const MARCOS = [10, 12, 13, 13.42, 14.4, 20 - 0.42];
// A mediana dos últimos quadros decide: se está lento, baixa um nível; se baixar não ajudou, volta e não mexe mais
function mede_(dt) {
  if (q.trava) return;
  q.t.push(dt);
  if (q.t.length < 26) return;
  const m = q.t.sort((a, b) => a - b)[13];
  q.t = [];
  if (q.antes && m > q.antes * 0.9) {
    q.nivel--;
    q.trava = true;
  } else if (m > 23 && q.nivel < NITIDEZ.length - 1) {
    q.antes = m;
    q.nivel++;
  } else {
    q.antes = 0;
    return;
  }
  nitidez();
  R.setSize(W0, H0, false);
  guarda('sk-nivel', q.nivel);
}
const guarda = (k, v) => {
  try {
    sessionStorage.setItem(k, v);
  } catch {}
};
function laco(a) {
  requestAnimationFrame(laco);
  if (!quadros.length) return;
  const cru = a - ant,
    dt = Math.min(50, cru);
  ant = a;
  let mexe = suja > 0;
  sombra = mexe || !!anim;
  if (suja > 0) suja--;
  if (anim) {
    const k = lim((a - anim.ini) / anim.dur);
    est.t = mix(anim.de, anim.ate, k);
    mexe = true;
    if (k >= 1) {
      est.t = anim.ate;
      anim = null;
      suja = 3;
      if (est.t === 7) gira(est.aba[7]);
      textos();
    } else {
      const x = MARCOS.filter((v) => est.t > v).length + '';
      if (x !== marco) {
        marco = x;
        textos();
      }
    }
  }
  if (est.roda >= 0 && est.rk[est.roda] < 1) {
    est.rk[est.roda] = Math.min(1, est.rk[est.roda] + dt / 1200);
    mexe = true;
  }
  est.vel = est.t > 16 ? fase(est.t - 16, 0.78, 1) * (1 - fase(est.t - 17, 0.1, 0.95)) : 0;
  if (est.t > 19) {
    est.fica = est.t === N ? est.fica + dt / 1000 : 0;
    est.vel = fase(((est.t - 19) * DUR[19]) / 1000, 0.2, 2.4) * (1 - fase(est.fica, PARA[0] - 8.2, PARA[1] - 8.2));
  } else est.fica = 0;
  if (est.vel > 0 && !calmo && est.corte === 1) {
    const d = (dt / 1000) * 21 * est.vel;
    est.km -= d;
    if (!anim || anim.ate > anim.de) est.andou += d;
    mexe = true;
  }
  if (est.t === 19) est.a19 = est.andou;
  else if (est.t < 16.5) est.andou = 0; // quanto o skate já avançou pela praça
  const dx = (est.ax || 0) - est.px,
    dy = (est.ay || 0) - est.py;
  if (Math.abs(dx) + Math.abs(dy) > 0.004) {
    est.px += dx * 0.08;
    est.py += dy * 0.08;
    mexe = true;
  }
  if (document.hidden || lista() || $('#album').open || (!mexe && (calmo || est.corte === 1 || a - idle < 170))) {
    seguido = false;
    return;
  }
  if (seguido && !document.hidden) mede_(cru);
  seguido = mexe;
  idle = a;
  monta(a);
  desenha();
}
arte(A, 1);
arte(B, 2);
trocas.push(folhas);
folhas();
// Na página a cena fica parada; quem volta encontra a etapa em que estava
const refaz = () => {
  if (lista()) return;
  mede();
  rabisca();
  suja = 9;
};
export const retoma = () => {
    folhas();
    refaz();
  },
  zera = () => {
    est.aba.fill(0);
    est.visto.clear();
    anim = null;
    est.t = est.alvo = 0;
    est.fica = 0;
  };
addEventListener('resize', refaz);
document.fonts?.ready.then(refaz);
document.fonts?.addEventListener?.('loadingdone', refaz);
Promise.all(espera).then(async () => {
  refaz();
  await aquece(false);
  $('#aviso').remove();
  requestAnimationFrame(laco);
  (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(realista, { timeout: 6000 });
});
window.__sk = {
  est,
  vai,
  poe(t, a = 0) {
    est.t = t;
    est.alvo = Math.round(t);
    anim = null;
    textos();
    monta(a);
    desenha();
  },
  quadros: () => quadros,
  pronto: () => pronto,
};
