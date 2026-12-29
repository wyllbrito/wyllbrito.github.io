// O estacionamento do Palácio Iguaçu no fim da tarde, modelado a partir de fotos do lugar.
// A praça em volta (gramados, prédios vizinhos, espelho d'água, horizonte) segue a posição do mapa: © OpenStreetMap, via Overture Maps.
// 1 unidade = 10 cm. O skate anda parado: quem passa por baixo dele é o chão.
import * as T from 'three';
import QUEDAS from './quedas.js?v=5';
// Lê uma queda gravada no segundo s. Devolve falso enquanto a peça ainda não entrou em cena
const qb = new T.Quaternion();
export function tira(n, s, p, q) {
  const f = QUEDAS[n];
  if (s < f[0][0]) return false;
  let i = 1;
  while (i < f.length - 1 && f[i][0] < s) i++;
  const a = f[i - 1],
    b = f[i],
    k = Math.min(1, (s - a[0]) / (b[0] - a[0]));
  p.set(a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k);
  q.set(a[4], a[5], a[6], a[7])
    .normalize()
    .slerp(qb.set(b[4], b[5], b[6], b[7]).normalize(), k);
  return true;
}
const VARAL = [-29, 29, -70, 70]; // as linhas de lâmpadas, em z
const quadro = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  t.colorSpace = T.SRGBColorSpace;
  return t;
};
const caixa = (m, x0, x1, y0, y1, z0, z1) => {
  const g = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m);
  g.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
};

/* ---------- piso ---------- */
// Concreto com juntas, vagas pintadas e faixas de pedra portuguesa. A textura guarda relevo (R,G) e tom (B); o desenho sai da conta.
function piso(tex, U) {
  const m = new T.MeshStandardMaterial({ roughness: 0.9 });
  m.onBeforeCompile = (q) => {
    Object.assign(q.uniforms, U, { uPiso: { value: tex } });
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vC;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=(modelMatrix*vec4(position,1.)).xz;');
    q.fragmentShader = q.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vC;uniform float uOff,uNoite,uAcende,uAnda;uniform sampler2D uPiso;float tinta,pedra;vec2 rel;
float linha(float x,float r){float a=max(fwidth(x),.004);return clamp((r-abs(x))/a+.5,0.,1.)*min(1.,2.*r/a);}
vec2 hh(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}`,
      )
      .replace(
        '#include <map_fragment>',
        `vec2 g=vC+vec2(uOff,0.);
 vec3 a=texture2D(uPiso,g/15.).rgb,b=texture2D(uPiso,mat2(.8,.6,-.6,.8)*g/6.1).rgb;
 float larga=texture2D(uPiso,g/210.+.37,3.).b,media=texture2D(uPiso,mat2(.6,.8,-.8,.6)*g/64.,2.5).b;
 float tom=1.+(a.b-.5)*1.5+(b.b-.5)*.8+clamp((media-.5)*1.5+(larga-.5)*3.,-.12,.2);
 vec2 placa=floor((g+vec2(25.,18.))/vec2(50.,36.));tom*=.91+.18*hh(placa).x;
 rel=(a.rg-.5)*1.5+(b.rg-.5)*1.1;
 // juntas de dilatação
 vec2 j=abs(mod(g+vec2(25.,18.),vec2(50.,36.))-vec2(25.,18.));float junta=max(linha(j.x-25.,.075),linha(j.y-18.,.075));tom*=1.-.68*junta;tom*=1.-.10*max(linha(j.x-25.,.55),linha(j.y-18.,.55));
 vec3 cor=vec3(.248,.262,.246)*max(tom,.12);
 // vagas: tinta gasta pelo pneu
 float fx=mod(g.x,25.)-12.5;tinta=linha(fx,.5)*step(-36.,g.y)*step(g.y,15.);
 tinta*=mix(.25,1.,smoothstep(.40,.53,a.b*.5+media*.35+b.b*.15))*.92;cor=mix(cor,vec3(.63,.615,.575)*(.72+.56*a.b),tinta);
 // pedra portuguesa
 float fz=min(abs(g.y+39.),abs(g.y-17.6)),faixa=step(fz,1.6);pedra=0.;
 vec2 p=g/.46;float w=max(fwidth(p.x),fwidth(p.y));
 if(faixa>.5){vec2 i=floor(p),f=fract(p);float d1=9.,d2=9.;vec2 id;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),h=hh(i+o);vec2 r=o+.18+.64*h-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=i+o;}else if(d<d2)d2=d;}
  float v=sqrt(d2)-sqrt(d1),c=mix(smoothstep(.03,.03+max(.12,w),v),.72,smoothstep(.35,1.4,w));vec2 h=hh(id+7.);vec3 pe=mix(vec3(.60,.585,.55),vec3(.40,.385,.36),h.x*h.x);cor=mix(vec3(.20,.19,.175),pe,c)*(.75+.5*media);pedra=1.;rel+=(h-.5)*.5*(1.-smoothstep(.3,1.,w));tinta=0.;}
 // a praça fica parada no mundo: gramado dos dois lados, a pista do palácio e, no fim, o parque do rio Belém
 vec2 o=vec2(vC.x-uAnda,vC.y);float bw=max(fwidth(o.x),fwidth(o.y)),cur=9.*sin(o.x*.011)+5.*sin(o.x*.027);
 float g1=o.y-96.-cur,g2=min(-150.-o.y,o.y+1040.),g3=-1350.-o.x+14.*sin(o.y*.02);g2=min(g2,abs(o.y+690.)-62.);g1=min(g1,abs(o.y-420.-o.x*.32)-16.);
 float gr=max(max(g1,g2),g3),mato=clamp(gr/bw+.5,0.,1.),guia=clamp((gr+2.6)/bw+.5,0.,1.)*(1.-mato)*step(gr,2.);
 cor=mix(cor,vec3(.44,.43,.39)*(.8+.3*a.b),guia*min(1.,5./bw));
 cor=mix(cor,mix(vec3(.050,.078,.026),vec3(.115,.128,.046),clamp(media*1.2+(larga-.5)*2.5-.1,0.,1.))*(.45+1.1*a.b)*(.8+.4*b.b),mato);tinta*=1.-mato;rel*=1.+mato;
 diffuseColor.rgb=cor;`,
      )
      // à noite, o chão recebe a luz das linhas do varal, que acendem do fundo para perto
      .replace(
        '#include <emissivemap_fragment>',
        `if(uNoite>0.){vec4 z=(vec4(vC.y)-vec4(${VARAL.join('.,')}.))/8.5;vec4 l=1./(1.+z*z);l*=l;float aceso=smoothstep(0.,60.,mix(-460.,170.,uAcende)-vC.x)*(.8+.2*cos(g.x*.0628));totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.60,.29)*(dot(l,vec4(1.))*.62+.05)*aceso*uNoite;}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        'float roughnessFactor=mix(mix(mix(.94,.78,smoothstep(.52,.62,media)),.72,tinta),1.,mato);',
      )
      .replace(
        '#include <normal_fragment_maps>',
        '{vec3 nw=normalize(vec3(rel.x*.15,1.,rel.y*.15));normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}',
      );
  };
  const p = new T.Mesh(new T.PlaneGeometry(5200, 5200).rotateX(-Math.PI / 2), m);
  p.receiveShadow = true;
  return p;
}

/* ---------- cones ---------- */
function cones(sol) {
  const g = new T.Group(),
    n = 36,
    VOLTA = 4,
    VAO = 50,
    listra = quadro(256, 512, (c, w, h) => {
      c.fillStyle = '#d6431b';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#e6e1d6';
      c.fillRect(0, h * 0.16, w, h * 0.17);
      c.fillRect(0, h * 0.47, w, h * 0.2);
      // uso: riscos, poeira que sobe do chão e a sombra das emendas
      for (let i = 0; i < 420; i++) {
        c.globalAlpha = Math.random() * 0.16;
        c.fillStyle = Math.random() < 0.6 ? '#3a2216' : '#f4ece0';
        c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 26, 1 + Math.random() * 2.4);
      }
      c.globalAlpha = 0.5;
      c.fillStyle = '#5d2413';
      for (const y of [0.16, 0.33, 0.47, 0.67]) c.fillRect(0, h * y - 1.5, w, 3);
      c.globalAlpha = 1;
      const s = c.createLinearGradient(0, h * 0.6, 0, h);
      s.addColorStop(0, '#0000');
      s.addColorStop(1, '#1f120ab0');
      c.fillStyle = s;
      c.fillRect(0, 0, w, h);
    });
  // um perfil só, torneado: aba da base, corpo e a boca aberta em cima
  const p2 = (a) => a.map((p) => new T.Vector2(...p)),
    corpo = new T.InstancedMesh(
      new T.LatheGeometry(
        p2([
          [1.62, 0.3],
          [1.5, 0.42],
          [1.36, 0.56],
          [1.27, 0.8],
          [0.42, 6.72],
          [0.4, 6.96],
          [0.33, 7.02],
          [0.25, 6.95],
          [0.24, 6.2],
        ]),
        40,
      ),
      new T.MeshStandardMaterial({ map: listra, roughness: 0.62, emissive: '#3a1206', emissiveIntensity: 0.35 }),
      n,
    );
  {
    const g = corpo.geometry,
      q = g.attributes.position,
      u = g.attributes.uv;
    for (let i = 0; i < q.count; i++) u.setY(i, (q.getY(i) - 0.3) / 6.7);
  }
  const base = new T.Shape();
  {
    const a = 1.95,
      r = 0.42;
    base.moveTo(-a + r, -a);
    base.lineTo(a - r, -a);
    base.quadraticCurveTo(a, -a, a, -a + r);
    base.lineTo(a, a - r);
    base.quadraticCurveTo(a, a, a - r, a);
    base.lineTo(-a + r, a);
    base.quadraticCurveTo(-a, a, -a, a - r);
    base.lineTo(-a, -a + r);
    base.quadraticCurveTo(-a, -a, -a + r, -a);
  }
  const pe = new T.InstancedMesh(
    new T.ExtrudeGeometry(base, {
      depth: 0.2,
      bevelEnabled: true,
      bevelSize: 0.06,
      bevelThickness: 0.07,
      bevelSegments: 2,
      curveSegments: 6,
    })
      .rotateX(-Math.PI / 2)
      .translate(0, 0.07, 0),
    new T.MeshStandardMaterial({ color: '#a33a1d', roughness: 0.78 }),
    n,
  );
  const longa = quadro(256, 64, (c, w, h) => {
    c.filter = 'blur(3px)';
    const s = c.createLinearGradient(0, 0, w, 0);
    s.addColorStop(0, 'rgba(20,14,16,.62)');
    s.addColorStop(1, 'rgba(20,14,16,.10)');
    c.fillStyle = s;
    c.beginPath();
    c.moveTo(6, 8);
    c.lineTo(w - 8, h / 2 - 3);
    c.lineTo(w - 8, h / 2 + 3);
    c.lineTo(6, h - 8);
    c.fill();
  });
  const som = new T.InstancedMesh(
    new T.PlaneGeometry(25, 3.9).rotateX(-Math.PI / 2).translate(11.6, 0.02, 0),
    new T.MeshBasicMaterial({ map: longa, transparent: true, depthWrite: false, fog: false }),
    n,
  );
  const o = new T.Object3D(),
    s = new T.Object3D(); // um cone na ponta de cada segunda faixa pintada. O desenho se repete a cada quatro cones, a mesma medida em que a fila recomeça: rodando, nenhum sai do lugar
  for (let i = 0; i < n; i++) {
    const k = i % VOLTA,
      x = (i - n / 2) * VAO + 12.5 + Math.sin(k * 7.3) * 0.9,
      z = -35.5 + Math.sin(k * 3.1) * 0.8;
    o.position.set(x, 0, z);
    o.rotation.set(0, Math.sin(k * 5.7) * 0.5, 0);
    o.updateMatrix();
    corpo.setMatrixAt(i, o.matrix);
    pe.setMatrixAt(i, o.matrix);
    s.position.set(x, 0, z);
    s.rotation.y = Math.atan2(sol.z, -sol.x);
    s.updateMatrix();
    som.setMatrixAt(i, s.matrix);
  }
  for (const m of [som, pe, corpo]) {
    m.frustumCulled = false;
    g.add(m);
  }
  g.anda = (km) => {
    const v = VAO * VOLTA;
    g.position.x = -(((km % v) + v) % v) + v / 2;
  };
  return g;
}

/* ---------- palácio ---------- */
function palacio(vidro) {
  const g = new T.Group(),
    X0 = -770,
    X1 = 40,
    Z = -1000,
    branco = new T.MeshStandardMaterial({ color: '#f4eee2', roughness: 0.85, emissive: '#4a3d38', emissiveIntensity: 0.3 }),
    forro = new T.MeshStandardMaterial({ color: '#6f675e', roughness: 1 }),
    col = new T.MeshStandardMaterial({ color: '#aaa296', roughness: 0.8 });
  const f = (m, ...c) => g.add(caixa(m, ...c));
  f(branco, X0, X1, 174, 186, Z - 150, Z + 26);
  f(branco, X0, X1, 46, 60, Z - 150, Z + 26);
  f(branco, X0, X0 + 9, 60, 174, Z - 150, Z + 26);
  f(branco, X1 - 9, X1, 60, 174, Z - 150, Z + 26);
  f(forro, X0 + 9, X1 - 9, 170, 174, Z - 20, Z + 22);
  const v = new T.Mesh(new T.PlaneGeometry(X1 - X0 - 18, 114), new T.MeshBasicMaterial({ map: vidro, color: '#b7b3a6' }));
  v.position.set((X0 + X1) / 2, 117, Z);
  g.add(v);
  // a caixa que sai da fachada
  f(branco, -190, -150, 96, 109, Z, Z + 34);
  // térreo recuado, em pedra polida que devolve o pôr do sol
  const pedra = quadro(1024, 64, (c, w, h) => {
    c.fillStyle = '#3d2a1d';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 52; i++) {
      c.globalAlpha = 0.25 + Math.random() * 0.5;
      c.fillStyle = ['#5b3d28', '#2b1d15', '#7a5232'][i % 3];
      c.fillRect((i * w) / 52, 0, w / 52 - 1, h);
    }
    for (let i = 0; i < 40; i++) {
      c.globalAlpha = 0.12 + Math.random() * 0.3;
      c.fillStyle = '#f0a050';
      c.fillRect(Math.random() * w, h * 0.25 + Math.random() * h * 0.4, 6 + Math.random() * 26, 3 + Math.random() * 9);
    }
    c.globalAlpha = 1;
    const s = c.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, '#000c');
    s.addColorStop(0.5, '#0002');
    c.fillStyle = s;
    c.fillRect(0, 0, w, h);
  });
  const t = new T.Mesh(new T.PlaneGeometry(X1 - X0, 48), new T.MeshBasicMaterial({ map: pedra }));
  t.position.set((X0 + X1) / 2, 24, Z - 46);
  g.add(t);
  f(forro, X0, X1, 0, 2.4, Z - 60, Z + 34);
  f(branco, X0, X0 + 92, 0, 46, Z - 140, Z + 4);
  f(branco, X1 - 34, X1, 0, 46, Z - 140, Z + 4);
  for (let x = X0 + 125; x < X1 - 40; x += 57) {
    const c = new T.Mesh(new T.CylinderGeometry(6.2, 6.2, 46, 20), col);
    c.position.set(x, 23, Z + 9);
    g.add(c);
  }
  f(branco, -560, -420, 186, 206, Z - 110, Z - 60);
  g.position.z = -190;
  return g;
}

/* ---------- mastros ---------- */
function bandeira(desenho, U, fase) {
  const m = new T.MeshStandardMaterial({
    map: desenho,
    side: T.DoubleSide,
    roughness: 0.8,
    emissiveMap: desenho,
    emissive: '#ffffff',
    emissiveIntensity: 0.16,
  });
  m.onBeforeCompile = (q) => {
    q.uniforms.uVento = U.uVento;
    q.vertexShader = q.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uVento;float onda(vec2 p){return sin(p.x*.13-uVento+${fase.toFixed(2)}+p.y*.05)*p.x*.11+sin(p.x*.24-uVento*1.6+p.y*.11)*p.x*.035;}`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        'float dx=onda(position.xy+vec2(1.,0.))-onda(position.xy);vec3 objectNormal=normalize(vec3(-dx,0.,1.));',
      )
      .replace('#include <begin_vertex>', 'vec3 transformed=position;transformed.z+=onda(position.xy);transformed.y-=position.x*.16;');
  };
  return new T.Mesh(new T.PlaneGeometry(62, 43, 28, 8).translate(31, -21.5, 0), m);
}
function mastros(U) {
  const g = new T.Group(),
    tubo = new T.MeshStandardMaterial({ color: '#d8d2c6', roughness: 0.5 }),
    br = quadro(400, 280, (c, w, h) => {
      c.fillStyle = '#00873a';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#f6cf0a';
      c.beginPath();
      c.moveTo(34, 140);
      c.lineTo(200, 34);
      c.lineTo(366, 140);
      c.lineTo(200, 246);
      c.fill();
      c.fillStyle = '#0a2a6c';
      c.beginPath();
      c.arc(200, 140, 70, 0, 7);
      c.fill();
      c.save();
      c.clip();
      c.strokeStyle = '#f2f0e8';
      c.lineWidth = 13;
      c.beginPath();
      c.arc(170, 300, 166, -1.9, -0.4);
      c.stroke();
      c.fillStyle = '#f2f0e8';
      for (let i = 0; i < 22; i++) c.fillRect(145 + Math.random() * 110, 150 + Math.random() * 52, 3, 3);
      c.restore();
    }),
    pr = quadro(400, 280, (c, w, h) => {
      c.fillStyle = '#0b7a3b';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#f1efe6';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(120, 0);
      c.lineTo(w, 196);
      c.lineTo(w, h);
      c.lineTo(280, h);
      c.lineTo(0, 84);
      c.fill();
      c.fillStyle = '#123a86';
      c.beginPath();
      c.arc(200, 140, 52, 0, 7);
      c.fill();
      c.strokeStyle = '#0b7a3b';
      c.lineWidth = 13;
      c.beginPath();
      c.arc(200, 140, 72, 0.5, 2.7);
      c.stroke();
    });
  [
    [0, 196, br, 0],
    [72, 180, pr, 1.7],
  ].forEach(([x, h, b, f]) => {
    const p = new T.Mesh(new T.CylinderGeometry(1.1, 2.5, h, 14), tubo);
    p.position.set(x, h / 2, 0);
    const v = bandeira(b, U, f);
    v.position.set(x + 1, h - 4, 0);
    g.add(p, v);
  });
  const b = new T.Mesh(new T.CylinderGeometry(1, 1, 9, 48), new T.MeshStandardMaterial({ color: '#b9ad98', roughness: 0.9 }));
  b.scale.set(66, 1, 26);
  b.position.set(32, 4.5, 0);
  g.add(b);
  g.position.set(70, 0, -1010);
  return g;
}

/* ---------- varal de lâmpadas ---------- */
// Fios com barriga entre um poste e outro. O brilho é um ponto por lâmpada: custa quase nada.
function varal(U) {
  const g = new T.Group(),
    H = 31,
    VAO = 100,
    X0 = -500,
    N = 6,
    alt = (x) => {
      const u = ((((x % VAO) + VAO) % VAO) / VAO) * 2 - 1;
      return H - 6.5 * (1 - u * u);
    },
    P = [],
    F = [],
    S = [];
  for (const z of VARAL) {
    for (let i = 0; i < N * 20; i++) {
      const x = X0 + i * 5 + 2.5;
      P.push(x, alt(x) - 0.5, z);
      S.push(((((i * 7919 + z * 31) % 20) + 20) % 20) / 20);
    }
    for (let i = 0; i < N * 10; i++) {
      const x = X0 + i * 10;
      F.push(x, alt(x), z, x + 10, alt(x + 10), z);
    }
  }
  const f = new T.LineSegments(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(F, 3)),
    new T.LineBasicMaterial({ color: '#0b120e', transparent: true }),
  );
  const poste = new T.InstancedMesh(
      new T.CylinderGeometry(0.28, 0.42, H, 10).translate(0, H / 2, 0),
      new T.MeshStandardMaterial({ color: '#5b5a50', roughness: 0.7, transparent: true }),
      N * VARAL.length,
    ),
    o = new T.Object3D();
  for (let i = 0; i < N; i++)
    VARAL.forEach((z, j) => {
      o.position.set(X0 + i * VAO, 0, z);
      o.updateMatrix();
      poste.setMatrixAt(i * VARAL.length + j, o.matrix);
    });
  poste.frustumCulled = f.frustumCulled = false;
  const b = new T.BufferGeometry();
  b.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  b.setAttribute('aS', new T.Float32BufferAttribute(S, 1));
  const luz = new T.Points(
    b,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: U,
      vertexShader: `attribute float aS;uniform float uAcende,uAltura;varying float vL;void main(){vec4 w=modelMatrix*vec4(position,1.);float k=mix(-460.,170.,uAcende)-w.x-aS*46.;
   vL=smoothstep(0.,5.,k)*(1.+1.3*exp(-max(k,0.)*.09));vec4 p=viewMatrix*w;gl_Position=projectionMatrix*p;gl_PointSize=clamp(uAltura*4.6/-p.z,2.,190.);}`,
      fragmentShader: `varying float vL;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.||vL<.01)discard;float miolo=smoothstep(.19,.12,r),halo=pow(1.-r,3.2)*.42;gl_FragColor=vec4((vec3(1.,.93,.76)*miolo+vec3(1.,.58,.24)*halo)*vL,1.);}`,
    }),
  );
  luz.frustumCulled = false;
  g.add(f, poste, luz);
  g.visible = false;
  g.anda = (km, n) => {
    g.visible = n > 0.001;
    g.position.x = -(((km % VAO) + VAO) % VAO);
    f.material.opacity = poste.material.opacity = Math.min(1, n * 1.6);
  };
  return g;
}

/* ---------- a praça em volta ---------- */
const acesas = (m, n) => {
  m.userData.acende = 1;
  m.onBeforeCompile = (q) => {
    q.uniforms.uNoite = n;
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoite;').replace(
      '#include <map_fragment>',
      `#include <map_fragment>
  {vec3 c=diffuseColor.rgb;float j=smoothstep(.34,.55,min(c.r,c.g))*smoothstep(.02,.14,c.g-c.b);diffuseColor.rgb=mix(c,c*vec3(.055,.085,.075)+vec3(1.,.62,.26)*j*.9,uNoite);}`,
    );
  };
  return m;
};
// Árvores: cada uma é uma pintura que gira para a câmera. Contra o pôr do sol viram silhueta; à noite o varal acende os troncos.
function arvoredo(atlas, sol, U) {
  const T_ = [];
  let s = 7;
  const al = () => (s = (s * 16807) % 2147483647) / 2147483647,
    poe = (x, z, h, t) => T_.push([x, z, h, t ?? Math.floor(al() * 6), al() < 0.5 ? 1 : 0]);
  for (let i = 0; i < 15; i++) poe(-1420 + i * 124 + al() * 70, 150 + al() * al() * 560, 130 + al() * 95); // araucárias da praça
  for (let i = 0; i < 8; i++) poe(-1500 + i * 150 + al() * 80, -215 - al() * 330, 125 + al() * 85); // canteiro à direita de quem anda
  for (const [x, z, h, t] of [
    [-835, -860, 190, 0],
    [-930, -760, 165, 2],
    [215, -820, 195, 4],
    [300, -930, 170, 1],
    [390, -760, 205, 0],
    [520, -900, 180, 5],
  ])
    poe(x, z, h, t); // ladeando o palácio
  for (let i = 0; i < 24; i++)
    poe(-1760 - al() * 420, -900 + i * 88 + al() * 60, i % 3 ? 85 + al() * 40 : 150 + al() * 70, i % 3 ? 6 + (i % 2) : undefined); // parque do rio Belém fecha a vista
  for (let i = 0; i < 9; i++) poe(-1500 + al() * 2000, 430 + al() * 460, 85 + al() * 40, 6 + (i % 2));
  for (let i = 0; i < 9; i++) poe(-1000 - i * 70, -760 - al() * 240, 95 + al() * 50, 6 + (i % 2));
  const g = new T.InstancedBufferGeometry(),
    q = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  g.index = q.index;
  g.attributes.position = q.attributes.position;
  g.attributes.uv = q.attributes.uv;
  T_.sort((a, b) => b[1] - a[1]);
  g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(T_.flatMap((t) => [t[0], t[1], t[2] / 0.94])), 3));
  g.setAttribute('aT', new T.InstancedBufferAttribute(new Float32Array(T_.flatMap((t) => [t[3], t[4]])), 2));
  g.instanceCount = T_.length;
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      alphaToCoverage: true,
      uniforms: { uA: { value: atlas }, uNoite: U.uNoite, uAcende: U.uAcende, uSol: { value: new T.Vector2(sol.x, sol.z).normalize() } },
      vertexShader: `attribute vec3 aP;attribute vec2 aT;varying vec2 u;varying float vD,vC,vY,vZ;uniform vec2 uSol;
   void main(){vec3 b=(modelMatrix*vec4(aP.x,0.,aP.y,1.)).xyz;vec2 d=b.xz-cameraPosition.xz;vD=length(d);d/=vD;vC=max(0.,dot(d,uSol));vec2 l=vec2(-d.y,d.x);vY=position.y*aP.z;vZ=b.z;
    vec3 w=b+vec3(l.x,0.,l.y)*position.x*aP.z*.6667+vec3(0.,position.y*aP.z-1.5,0.);u=vec2((mod(aT.x,4.)+mix(uv.x,1.-uv.x,aT.y))*.25,(1.-floor(aT.x/4.)+uv.y)*.5);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `uniform sampler2D uA;uniform float uNoite,uAcende;varying vec2 u;varying float vD,vC,vY,vZ;
   void main(){vec4 t=texture2D(uA,u);float a=clamp((t.a-.42)/max(fwidth(t.a),.001)+.5,0.,1.);if(a<.04)discard;float hz=1.-exp(-vD/3600.);
    vec3 dia=t.rgb*mix(vec3(1.55,1.42,1.3),vec3(.62,.56,.52),vC*vC);dia=mix(dia,mix(vec3(.46,.40,.42),vec3(.80,.50,.28),vC),hz*.62);
    vec3 noi=t.rgb*vec3(.10,.17,.14)+vec3(.008,.020,.014);noi=mix(noi,vec3(.10,.10,.06),hz*.55);
    noi+=t.rgb*vec3(2.2,1.25,.55)*exp(-vY*.028)*exp(-max(0.,abs(vZ)-70.)*.0075)*uAcende;
    gl_FragColor=vec4(mix(dia,noi,uNoite),a);}`,
    }),
  );
  m.frustumCulled = false;
  return m;
}
function vizinhos(U) {
  const g = new T.Group(),
    predio = (w, h, cor, vid, ny, nx, brise) =>
      acesas(
        new T.MeshBasicMaterial({
          toneMapped: false,
          map: quadro(512, 256, (c, W, H) => {
            c.fillStyle = cor;
            c.fillRect(0, 0, W, H);
            const a = W / nx,
              b = H / ny;
            for (let i = 0; i < nx; i++)
              for (let j = 0; j < ny; j++) {
                const k = (i * 7 + j * 13 + i * j * 5) % 17;
                c.fillStyle = k === 3 || k === 9 || k === 14 ? '#f0b45c' : vid[k % vid.length];
                c.fillRect(i * a + a * 0.1, j * b + b * 0.26, a * 0.8, b * 0.56);
              }
            if (brise) {
              c.fillStyle = brise;
              for (let i = 0; i <= nx; i++) c.fillRect(i * a - 2, 0, 4, H);
            }
            const s = c.createLinearGradient(0, 0, 0, H);
            s.addColorStop(0, '#0000');
            s.addColorStop(1, '#1c141066');
            c.fillStyle = s;
            c.fillRect(0, 0, W, H);
          }),
        }),
        U.uNoite,
      );
  const bloco = (m, x, z, w, h, p) => {
    const lisa = new T.MeshBasicMaterial({ color: '#6f6259', toneMapped: false }),
      b = new T.Mesh(new T.BoxGeometry(w, h, p), [m, m, lisa, lisa, m, m]);
    b.position.set(x, h / 2, z);
    g.add(b);
  };
  // Palácio das Araucárias: duas lâminas de vidro ligadas por um corpo baixo
  const ar = predio(0, 0, '#8b7f74', ['#3f5258', '#4b6064', '#36474e'], 8, 22);
  bloco(ar, -1720, 640, 190, 215, 560);
  bloco(ar, -2010, 690, 190, 215, 560);
  bloco(ar, -1865, 650, 110, 120, 300);
  // Tribunal de Contas, do lado do palácio
  bloco(predio(0, 0, '#a89a8a', ['#4a4640', '#565049', '#3b3a37'], 5, 16, '#b8aa98'), -1660, -1120, 640, 170, 300);
  // Assembleia, do outro lado
  bloco(predio(0, 0, '#9d9184', ['#4a5050', '#3d4444'], 4, 20, '#b3a796'), 1080, -640, 640, 130, 260);
  return g;
}
function agua(U) {
  // o espelho d'água na frente do palácio devolve a fachada e o céu
  const m = new T.ShaderMaterial({
    uniforms: { uNoite: U.uNoite, uVento: U.uVento },
    vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform float uNoite,uVento;void main(){vec3 v=normalize(w-cameraPosition);float o=sin(w.z*.42+uVento*1.3)*.5+sin(w.x*.13+w.z*.9-uVento*2.1)*.5;float e=-v.y+o*.012;vec3 c=mix(vec3(.74,.46,.27),vec3(.23,.29,.29),smoothstep(.015,.10,e+.02*sin(w.x*.05)));gl_FragColor=vec4(mix(c,c*vec3(.12,.16,.13),uNoite),1.);}`,
  });
  const g = new T.Group(),
    p = new T.Mesh(new T.PlaneGeometry(420, 120).rotateX(-Math.PI / 2), m);
  p.position.set(-250, 0.6, -470);
  const b = caixa(new T.MeshStandardMaterial({ color: '#b9b0a2', roughness: 0.9 }), -466, -34, 0, 3.4, -412, -405);
  g.add(p, b);
  return g;
}
function postes(U) {
  // iluminação da praça, na beira do gramado
  const g = new T.Group(),
    H = 64,
    P = [],
    n = 20,
    p = new T.InstancedMesh(
      new T.CylinderGeometry(0.7, 1.1, H, 8).translate(0, H / 2, 0),
      new T.MeshStandardMaterial({ color: '#6d6f69', roughness: 0.6 }),
      n,
    ),
    o = new T.Object3D();
  for (let i = 0; i < n; i++) {
    const x = -1300 + (i >> 1) * 110,
      z = i % 2 ? -140 : 122;
    o.position.set(x, 0, z);
    o.updateMatrix();
    p.setMatrixAt(i, o.matrix);
    P.push(x, H + 1.5, z);
  }
  p.frustumCulled = false;
  const l = new T.Points(
    new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: U,
      vertexShader:
        'uniform float uAltura;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(uAltura*17./-p.z,2.,150.);}',
      fragmentShader:
        'uniform float uNoite;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4((vec3(1.,.95,.82)*smoothstep(.17,.09,r)+vec3(1.,.72,.40)*pow(1.-r,3.)*.45)*uNoite,1.);}',
    }),
  );
  l.frustumCulled = false;
  g.add(p, l);
  return g;
}

export function estacionamento({ piso: tp, cidade, fachada, arvores }, sol, U) {
  Object.assign(U, { uOff: { value: 0 }, uVento: { value: 0 }, uAnda: { value: 0 } });
  const perto = new T.Group(),
    longe = new T.Group();
  tp.wrapS = tp.wrapT = T.RepeatWrapping;
  const cs = cones(sol);
  perto.add(piso(tp, U), cs);
  const fios = varal(U);
  perto.add(fios);
  const R = 2500,
    AL = R * 0.2863,
    anel = new T.Mesh(
      new T.CylinderGeometry(R, R, AL, 72, 1, true, (96 * Math.PI) / 180, (224 * Math.PI) / 180),
      acesas(
        new T.MeshBasicMaterial({ map: cidade, side: T.BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false }),
        U.uNoite,
      ),
    ); // a cidade escurece e as janelas que já estavam acesas aparecem
  anel.position.y = AL / 2 - R * 0.0209;
  anel.renderOrder = -1;
  longe.add(anel, palacio(fachada), mastros(U));
  const praca = new T.Group(),
    viz = vizinhos(U);
  praca.add(viz, agua(U), postes(U), arvoredo(arvores, sol, U));
  const g = new T.Group();
  g.add(longe, perto, praca);
  // as superfícies sem luz própria de cena escurecem à mão
  const apaga = [];
  g.traverse((m) => {
    for (const x of [m.material].flat()) if (x?.isMeshBasicMaterial && !x.userData.acende) apaga.push([x, x.color.clone(), x.transparent]);
  });
  const noturna = new T.Color('#1d3a33');
  g.noite = (n) => {
    for (const [m, c, t] of apaga) t ? (m.opacity = 1 - n) : m.color.copy(c).multiply(noturna.clone().lerp(new T.Color('#fff'), 1 - n));
    for (const m of brilham) m.emissiveIntensity = m.brilho * (1 - n * 0.86);
  };
  const brilham = [];
  g.traverse((m) => {
    const x = m.material;
    if (x?.emissiveIntensity && x.emissive?.getHex() && !brilham.includes(x)) {
      x.brilho = x.emissiveIntensity;
      brilham.push(x);
    }
  });
  // km: rodado desde sempre, para o desenho do chão; andou: quanto o skate avançou pela praça
  g.anda = (km, tempo, n = 0, andou = 0) => {
    praca.position.x = U.uAnda.value = andou;
    fios.anda(km, n);
    U.uOff.value = km;
    cs.anda(km);
    longe.position.x = 150 * Math.tanh(andou / 150);
    U.uVento.value = tempo / 420;
  };
  return g;
}
