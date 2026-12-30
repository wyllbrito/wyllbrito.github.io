// O e-book como caderno de verdade: capa dura com textura e dourado, folhas que dobram ao virar e arame duplo passando pelos
// mesmos furos que o e-book já desenhava. É WebGL 2 sem biblioteca. As medidas são as das páginas: 1280 × 720 viram 1,28 × 0,72.
// Em movimento, cada quadro usa quatro luzes com sombra borrada. Parado, o desenho se refina por meio segundo, somando dezenas
// de posições de luz (sombra e contorno ficam como numa foto), e depois não gasta mais nada.
(() => {
  'use strict';
  const W = 1.28,
    H = 0.72,
    ULT = 37, // folhas que viram: a capa (0) e as páginas 1 a 36. A 37 é a contracapa, que fica na mesa
    T = 0.00105, // espessura do papel
    TB = 0.0135, // da capa dura
    SH = 0.042, // do canto da folha ao centro do furo
    CZ = TB + ((ULT - 1) * T) / 2,
    R = 0.058, // raio do arame
    ABA = 0.011; // quanto a capa sobra em volta do miolo

  /* ---------- sombreadores ---------- */
  const DEF = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArrayShadow;
#define PI 3.14159265
const float W=${W},H=${H},T=${T},TB=${TB},SH=${SH},CZ=${CZ},R=${R},ABA=${ABA};
uniform int tipo; // 0 mesa, 1 folha, 2 capa dura, 3 miolo, 4 arame
uniform vec4 fo;  // folha: progresso, altura parada à direita, altura parada à esquerda, arrasto
uniform vec2 pk;  // canto levantado, lado
`;
  const FORMA = `
float S(float p){p=clamp((p-.1)/.8,0.,1.);return p*p*p*(p*(p*6.-15.)+10.);}
vec2 furo(float p){float a=asin((fo.y-CZ)/R),b=PI-asin((fo.z-CZ)/R),f=mix(a,b,p);return vec2(0,CZ)+R*vec2(cos(f),sin(f));}
// a folha é uma linha que sai do furo e vai mudando de ângulo até a ponta; a ponta sai antes, atrasa no ar e assenta por último
vec3 folha(float s,float v){
  float q=fo.x*(1.-fo.x)*4.,p=clamp(fo.x+(.5-v)*.13*q,0.,1.);
  float a=PI*S(p),b=PI*mix(p,p*p*(3.-2.*p),.35)-fo.w*sin(PI*p)*sin(PI*p);
  vec2 h=furo(S(p));
  float L=s-SH;
  if(L<=0.)return vec3(h+L*vec2(cos(a),sin(a)),v).xzy;
  float n=18.,d=L/n;vec2 o=h;
  for(float i=0.;i<n;i++){float u=(i+.5)*d/(W-SH);float g=clamp(a+(b-a)*pow(u,1.25),0.,PI);o+=d*vec2(cos(g),sin(g));}
  // o canto que se levanta quando o mouse chega perto
  float c=max(0.,(s/W-.62)/.38)*max(0.,.62-v);o.y+=pk.x*c*c*.62;o.x-=pk.x*c*c*.12*pk.y;
  return vec3(o.x,v,o.y);
}
void forma(vec3 A,vec3 B,out vec3 P,out vec3 N,out vec3 U){
  U=vec3(0);
  if(tipo==0){P=vec3(A.xy*vec2(6.,4.),0);N=vec3(0,0,1);}
  else if(tipo==1){
    float s=A.x*W,v=A.y;P=folha(s,v);
    vec3 dx=folha(min(s+.012,W),v)-folha(max(s-.012,0.),v),dy=folha(s,min(v+.02,1.))-folha(s,max(v-.02,0.));
    P.y=(v-.5)*H;dx.y=0.;dy.y*=H;N=normalize(cross(dx,dy));U=vec3(A.xy,0);
  }else if(tipo==2){
    float a=PI*S(fo.x);vec2 h=furo(S(fo.x)),d=vec2(cos(a),sin(a)),n=vec2(-d.y,d.x);
    float s=A.x*(W+ABA),y=(A.y-.5)*(H+2.*ABA);
    vec2 o=h+(s-SH)*d+A.z*TB*n;P=vec3(o.x,y,o.y);
    N=normalize(vec3(B.x*d.x+B.z*n.x,B.y,B.x*d.y+B.z*n.y));U=vec3(s/W,y/H+.5,A.z);
  }else if(tipo==3){
    float z=mix(fo.y,fo.z,A.z),x=sqrt(R*R-(z-CZ)*(z-CZ))+A.x*W-SH;P=vec3(fo.x*x,(A.y-.5)*H,z);N=vec3(B.x*fo.x,B.yz);U=vec3(A.x,A.y,z);
  }else{
    vec2 c=vec2(cos(A.x),sin(A.x));float k=float(gl_InstanceID/2),lado=float(gl_InstanceID%2)*2.-1.;
    vec3 n=vec3(c.x*cos(A.y),sin(A.y),c.y*cos(A.y));
    P=vec3(c.x*R,.342-.086*k+lado*(.0062+.0012*c.x),CZ+c.y*R)+n*.0030;N=n;U=vec3(A.xy,k);
  }
}
`;
  const FURA = `
// furos quadrados e cantos arredondados: iguais no papel, na capa e na sombra
bool vaza(vec2 u,float r){
  vec2 p=vec2(u.x*W,(1.-u.y)*H),q=abs(vec2(p.x-W*.5,p.y-H*.5))-vec2(W,H)*.5+r;
  if(r>0.&&q.x>0.&&q.y>0.&&length(q)>r)return true;
  float k=clamp(floor((p.y-.018)/.086+.5),0.,8.);vec2 f=abs(p-vec2(SH,.018+.086*k))-vec2(.0095,.0165);
  return max(f.x,f.y)<0.;
}
`;
  const VS =
    DEF +
    `layout(location=0) in vec3 A;layout(location=1) in vec3 B;uniform mat4 vp;out vec3 P,N,U;` +
    FORMA +
    `void main(){forma(A,B,P,N,U);gl_Position=vp*vec4(P,1);}`;
  const FSOMBRA =
    DEF +
    `in vec3 P,N,U;` +
    FURA +
    `void main(){if(tipo==1&&vaza(U.xy,.012))discard;if(tipo==2&&vaza(U.xy,0.))discard;if(tipo==4&&P.z<0.)discard;}`;
  const FS =
    DEF +
    `in vec3 P,N,U;out vec4 cor;
uniform sampler2D pag,grao;uniform sampler2DArrayShadow som;uniform mat4 lvp[4];uniform vec3 ld[4];uniform float lp[4],raio[4];
uniform vec3 olho;uniform vec2 mapa[4];uniform int qual,taps,fino;uniform float tem,semente,escuro,alt;` +
    FURA +
    `
// a beira da arte se repete em espelho para cobrir a sobra do revestimento
float beira(float x,float m){if(x<0.)x=m-abs(mod(x,2.*m)-m);if(x>1.)x=1.-(m-abs(mod(x-1.,2.*m)-m));return x;}
float h2(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
// A página é lida mais fina que a tela, em quatro pontos por pixel, e a média é feita nas cores do arquivo, como o navegador
// faz com uma foto: assim o texto preto não clareia. As inclinações são medidas antes de furar o papel.
vec2 ax,ay;
vec3 arte(vec2 u,vec2 k){
  if(fino==0)return lin(texture(pag,u,-.35).rgb); // no celular, com a folha no ar, uma leitura basta
  vec2 x=ax*k,y=ay*k,a=x*.125+y*.375,b=x*.375-y*.125;x*=.5;y*=.5;
  return lin((textureGrad(pag,u+a,x,y).rgb+textureGrad(pag,u-a,x,y).rgb+textureGrad(pag,u+b,x,y).rgb+textureGrad(pag,u-b,x,y).rgb)*.25);
}
float luz(int i,vec3 p,vec3 n){
  vec4 q=lvp[i]*vec4(p+n*.0022,1);vec3 c=q.xyz*.5+.5;
  if(c.x<0.||c.x>1.||c.y<0.||c.y>1.)return 1.;c.z=min(c.z,1.);
  // a busca acompanha a inclinação da própria superfície, para o papel não fazer sombra em si mesmo
  mat4 m=lvp[i];vec3 r0=vec3(m[0][0],m[1][0],m[2][0]),r1=vec3(m[0][1],m[1][1],m[2][1]),r2=vec3(m[0][2],m[1][2],m[2][2]);
  float s2=length(r2),nd=max(dot(n,-r2)/s2,.16);vec2 g=clamp(s2*vec2(dot(n,r0)/dot(r0,r0),dot(n,r1)/dot(r1,r1))/nd,-3.,3.);
  float a=h2(gl_FragCoord.xy+semente*5.588+float(i)*23.7)*(semente>0.?6.283:.9),s=0.,r=raio[i],f=(abs(g.x)+abs(g.y))*mapa[i].y;
  int m1=i==0?taps:(taps+1)/2;
  for(int k=0;k<m1;k++){float t=a+float(k)*2.399963,d=sqrt((float(k)+.5)/float(m1));vec2 o=r*d*vec2(cos(t),sin(t));s+=texture(som,vec4((c.xy+o)*mapa[i].x,float(i),min(1.,c.z+dot(g,o)-.0009-r*.035-f)));}
  return s/float(m1);
}
// o estúdio que se reflete no dourado e no arame: uma janela grande à esquerda e um rebatedor
vec3 estudio(vec3 d){
  float j=smoothstep(.34,.0,abs(d.x+.42))*smoothstep(.5,.1,abs(d.y-.35))*step(0.,d.z);
  float f=smoothstep(.1,.0,abs(d.x-.62))*smoothstep(.8,.3,abs(d.y))*step(0.,d.z);
  return vec3(.20,.17,.15)*(.55+.45*d.z)+vec3(1.,.95,.86)*(j*2.6+f*1.1);
}
void main(){
  ax=dFdx(U.xy);ay=dFdy(U.xy);
  vec3 n=normalize(N),v=normalize(olho-P),al=vec3(1);float bri=0.,met=0.,asp=.6,trans=0.;
  if(!gl_FrontFacing&&tipo==1)n=-n;
  if(tipo==4&&P.z<0.)discard;
  if(tipo==1){
    if(vaza(U.xy,.012))discard;
    vec2 px=U.xy;float gx=max(px.x,55.5/1280.);
    vec3 im=arte(vec2(gx,1.-px.y),vec2(1,-1));im=mix(vec3(.985,.92,.75),im,tem);
    if(gl_FrontFacing)al=im;
    else al=vec3(.95,.86,.695)*(1.-.085*(1.-dot(im,vec3(.3,.6,.1))));
    vec2 w=texture(grao,px*vec2(W,H)*4.6).rg-.5;
    n=normalize(n+vec3(w.x,w.y,0)*.10);al*=.985+.03*(texture(grao,px*vec2(W,H)*4.6).r);
    bri=.045;asp=.55;trans=.22;
  }else if(tipo==2){
    if(vaza(U.xy,0.))discard;
    vec2 q=U.xy;
    vec2 w=texture(grao,U.xy*vec2(W,H)*5.2).ba-.5;
    if(qual==0){ // capa: a arte entra depois da faixa dos furos
      {
        vec2 a=vec2((q.x*1280.-60.)/(1280.-60.),(q.y-.5)*1.049+.5);
        a=vec2(beira(a.x,.0125),beira(a.y,.024));
        vec3 im=mix(vec3(.36,.02,.03),arte(vec2(a.x,1.-a.y),vec2(1280./1220.,-1.049)),tem);al=im;
        float ou=smoothstep(.20,.36,im.g/max(im.r,.02))*smoothstep(.66,.52,im.b/max(im.g,.02))*smoothstep(.12,.3,im.r)*tem;
        float br=smoothstep(.55,.8,im.b)*tem;
        met=ou;n=normalize(n+vec3(w,0)*mix(.42,.10,max(ou,br)));bri=mix(.07,1.,ou);asp=mix(.42,.22,ou);
        if(ou>0.)al=mix(al,vec3(.93,.62,.24)*(.55+.6*dot(im,vec3(.33))),ou*.8);
      }
      if(U.z<.02){ // por dentro: a dobra do revestimento e a guarda de papel
        vec2 b=min(vec2((W+ABA)-q.x*W,min(q.y*H+ABA,H+ABA-q.y*H)),vec2(1));float e=min(b.x,b.y);
        if(e>.026){al=vec3(.97,.875,.70)*(.985+.03*texture(grao,U.xy*vec2(W,H)*4.6).r);n=normalize(N+vec3(texture(grao,U.xy*vec2(W,H)*4.6).rg-.5,0)*.1);met=0.;bri=.04;asp=.55;}
        else{al=vec3(.30,.012,.02);al*=1.-.35*smoothstep(.0225,.026,e);met=0.;}
      }
    }else{ // contracapa
      vec2 a=vec2((q.x*1280.-60.)/(1280.-60.),(q.y-.5)*1.049+.5);
      a=clamp(a,vec2(.006),vec2(.994));al=mix(vec3(.115,.0015,.004),arte(vec2(a.x,1.-a.y),vec2(1280./1220.,-1.049)),tem);
      n=normalize(n+vec3(w,0)*.34);bri=.06;asp=.42;
    }
  }else if(tipo==3){
    float l=texture(grao,vec2(P.x*.9+P.y*1.3,U.z*52.)).r,l2=texture(grao,vec2(P.x*.21+P.y*.33,U.z*19.)).g;
    al=vec3(.95,.90,.79)*(.70+.30*smoothstep(.25,.75,l)+.12*(l2-.5));
    if(abs(N.z)>.5&&vaza(U.xy,0.))al=vec3(.02);
  }else if(tipo==4){al=vec3(.012);bri=1.;asp=.12;met=.0;}

  float esc=0.;vec3 dif=vec3(0),esp=vec3(0);
  for(int i=0;i<4;i++){
    float nl=dot(n,ld[i]),z=max(ld[i].z,.3),g=dot(normalize(N)*(gl_FrontFacing||tipo!=1?1.:-1.),ld[i]);
    float s=(nl>0.&&g>-.02)?luz(i,P,g>0.?normalize(N)*(gl_FrontFacing||tipo!=1?1.:-1.):-normalize(N)):0.;
    float e=lp[i]*min(max(nl,0.)/z,1.22)*s;dif+=vec3(e);esc+=lp[i]*s*min(1.,max(nl,0.)/z);
    if(trans>0.&&g<0.)dif+=lp[i]*trans*vec3(1.,.90,.74)*min(-g/z,1.4)*luz(i,P,-normalize(N)*(gl_FrontFacing?1.:-1.));
    if(i==0){vec3 h=normalize(ld[0]+v);float k=2./(asp*asp)-1.;esp+=vec3(1.,.96,.9)*pow(max(dot(n,h),0.),k)*(k+2.)*.045*bri*s*max(nl,0.);}
  }
  if(tipo==0){float a=clamp(1.-esc/(lp[0]+lp[1]*3.)*1.012,0.,1.);a=pow(a,1.15)*mix(.62,.80,escuro)*smoothstep(0.,.09,gl_FragCoord.y/alt)*smoothstep(1.,.93,gl_FragCoord.y/alt);cor=vec4(mix(vec3(.16,.035,.03),vec3(0),escuro)*a,a);return;}
  // um pouco de luz que volta do próprio papel, para a sombra não ficar cinza
  dif+=vec3(.125,.100,.078)*(tipo==3?1.6:1.);
  vec3 r=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),5.);
  vec3 c=al*dif*(1.-met*.75);
  if(tipo==4)c+=estudio(r)*(.10+.75*fr)*(.35+.65*esc);
  else if(met>0.)c+=estudio(r)*al*met*(.25+.75*esc)*.9;
  c+=esp*(met>0.?mix(vec3(1),al*2.4,met):vec3(1));
  if(tipo==2)c+=estudio(r)*(.012+.10*fr)*esc*(1.-met);
  c/=1.+max(max(c.r,max(c.g,c.b))-.94,0.)*.75;c=min(c,vec3(1.));cor=vec4(c,1);
}`;
  const VT = `#version 300 es
out vec2 u;void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(u*2.-1.,0,1);}`;
  const FT = `#version 300 es
precision highp float;in vec2 u;out vec4 c;uniform sampler2D a,b;uniform float ma,mb;uniform vec2 ea,eb;uniform int modo;
void main(){vec4 x=texture(a,u*ea)*ma;if(modo==1){c=x;return;}if(mb>0.)x+=texture(b,u*eb)*mb;c=vec4(pow(max(x.rgb,0.),vec3(1./2.2)),x.a);if(x.a<.999&&x.a>0.){vec3 k=x.rgb/x.a;c.rgb=pow(max(k,0.),vec3(1./2.2))*x.a;}}`;

  /* ---------- contas ---------- */
  const mul = (a, b) => {
    const o = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k];
    return o;
  };
  const norma = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((x) => x / l);
  };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const pesc = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const suave = (x) => x * x * (3 - 2 * x);

  // devolve null quando o aparelho não dá conta: aí a página usa a fita de imagens
  window.CADERNO = (alvo, { arquivo, aoMudar, aoAbrir, calmo, escuro }) => {
    const quadro = alvo.parentElement,
      tela = document.createElement('canvas');
    tela.className = 'caderno';
    tela.setAttribute('aria-hidden', 'true');
    const gl = tela.getContext('webgl2', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return null;
    const flutua = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'),
      aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const faz = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ]) {
        const h = gl.createShader(t);
        gl.shaderSource(h, s);
        gl.compileShader(h);
        gl.attachShader(p, h);
        p.h = [...(p.h || []), h];
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        if (!gl.isContextLost()) console.error(p.h.map((h) => gl.getShaderInfoLog(h)).join('\n') || gl.getProgramInfoLog(p));
        return null;
      }
      const u = {};
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const { name } = gl.getActiveUniform(p, i);
        u[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
      }
      return { p, u };
    };
    const cena = faz(VS, FS),
      somb = faz(VS, FSOMBRA),
      tinta = faz(VT, FT);
    if (!cena || !somb || !tinta) return null;
    quadro.prepend(tela);

    /* ---------- malhas ---------- */
    const malha = (v, i) => {
      const a = gl.createVertexArray();
      gl.bindVertexArray(a);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(i), gl.STATIC_DRAW);
      return { a, n: i.length };
    };
    const grade = (nx, ny, f) => {
      const v = [],
        i = [];
      for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) v.push(...f(x / nx, y / ny));
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) {
          const a = y * (nx + 1) + x;
          i.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
        }
      return malha(v, i);
    };
    // placa de cantos arredondados, com a quina levemente quebrada (chanfro)
    const placa = (larg, alt, r, ch, voltas) => {
      const c = [],
        v = [],
        i = [];
      for (let q = 0; q < 4; q++)
        for (let k = 0; k <= 7; k++) {
          const a = (q + k / 7) * (Math.PI / 2),
            ox = q === 0 || q === 3 ? larg - r : r,
            oy = q < 2 ? alt - r : r;
          c.push([ox, oy, Math.cos(a), Math.sin(a)]);
        }
      const m = c.length,
        ponto = (k, dentro, z, nx, nz) => {
          const [ox, oy, x, y] = c[k % m];
          v.push((ox + x * (r - dentro)) / larg, (oy + y * (r - dentro)) / alt, z, x * nx, y * nx, nz);
        };
      // topo e fundo
      for (const z of [1, 0]) {
        const b = v.length / 6;
        for (let k = 0; k < m; k++) ponto(k, ch, z, 0, z ? 1 : -1);
        for (let k = 1; k < m - 1; k++) z ? i.push(b, b + k, b + k + 1) : i.push(b, b + k + 1, b + k);
      }
      // lados: o chanfro usa a normal do meio, para a luz correr na quina
      const h = ch / TB,
        aneis = [
          [ch, 1, 0.3, 0.95],
          [0, 1 - h, 0.95, 0.3],
        ];
      for (let k = 1; k < voltas; k++) aneis.push([0, 1 - h - ((1 - 2 * h) * k) / voltas, 1, 0]);
      aneis.push([0, h, 0.95, -0.3], [ch, 0, 0.3, -0.95]);
      const b = v.length / 6;
      for (const [d, z, nx, nz] of aneis) for (let k = 0; k <= m; k++) ponto(k, d, z, nx, nz);
      for (let a = 0; a < aneis.length - 1; a++)
        for (let k = 0; k < m; k++) {
          const p = b + a * (m + 1) + k,
            q = p + m + 1;
          i.push(p, q, p + 1, p + 1, q, q + 1);
        }
      return malha(v, i);
    };
    const mMesa = grade(1, 1, (x, y) => [x - 0.5, y - 0.5, 0, 0, 0, 1]),
      mFolha = grade(44, 12, (x, y) => [x, y, 0, 0, 0, 1]),
      mCapa = placa(W + ABA, H + 2 * ABA, 0.016, 0.0022, 1),
      mMiolo = placa(W, H, 0.012, 0, 6),
      mArame = grade(56, 9, (x, y) => [x * Math.PI * 2, y * Math.PI * 2, 0, 0, 0, 0]);

    /* ---------- texturas ---------- */
    // fibra do papel (r, g) e grão do revestimento da capa (b, a), feitos na hora
    const grao = gl.createTexture();
    {
      const n = 256,
        d = new Uint8Array(n * n * 4),
        campo = new Float32Array(n * n),
        couro = new Float32Array(n * n);
      let s = 7;
      const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 5200; k++) {
        let x = al() * n,
          y = al() * n,
          a = al() * 6.28;
        const f = (al() - 0.5) * 0.9,
          c = 6 + al() * 16;
        for (let q = 0; q < c; q++) {
          campo[(((y + n) % n) | 0) * n + (((x + n) % n) | 0)] += f;
          x += Math.cos(a);
          y += Math.sin(a);
          a += (al() - 0.5) * 0.3;
        }
      }
      // o grão: células irregulares com vinco entre elas
      const g = 30,
        ps = Array.from({ length: g * g }, () => [al(), al()]);
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const u = (x / n) * g,
            v = (y / n) * g;
          let a = 9,
            b = 9;
          for (let j = -1; j < 2; j++)
            for (let i = -1; i < 2; i++) {
              const cx = Math.floor(u) + i,
                cy = Math.floor(v) + j,
                p = ps[((cy + g) % g) * g + ((cx + g) % g)],
                e = Math.hypot(cx + p[0] - u, cy + p[1] - v);
              if (e < a) ((b = a), (a = e));
              else if (e < b) b = e;
            }
          couro[y * n + x] = Math.min(1, (b - a) * 2.4);
        }
      const pega = (c, x, y) => c[((y + n) % n) * n + ((x + n) % n)];
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const k = (y * n + x) * 4;
          d[k] = lim(128 + (pega(campo, x, y) + pega(campo, x + 1, y)) * 26, 0, 255);
          d[k + 1] = lim(128 + (pega(campo, x, y) + pega(campo, x, y + 1)) * 26, 0, 255);
          d[k + 2] = lim(128 + (pega(couro, x - 1, y) - pega(couro, x + 1, y)) * 120, 0, 255);
          d[k + 3] = lim(128 + (pega(couro, x, y - 1) - pega(couro, x, y + 1)) * 120, 0, 255);
        }
      gl.bindTexture(gl.TEXTURE_2D, grao);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
    const nada = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, nada);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 246, 224, 255]));
    // só as páginas por perto ficam na memória da placa de vídeo
    const pags = new Map();
    function pagina(i) {
      if (i < 0 || i > ULT) return null;
      let p = pags.get(i);
      if (p) {
        p.uso = performance.now();
        return p;
      }
      p = { t: null, f: 0, uso: performance.now() };
      pags.set(i, p);
      const im = new Image();
      im.decoding = 'async';
      im.src = arquivo(i);
      // a imagem tem 2560 de largura; a placa recebe uma vez e meia o que a tela mostra, já reduzida fora da linha principal
      const pede = esc * W * dpr * 1.5,
        larg = pede <= 1290 ? 1280 : pede <= 2000 ? 1920 : 2560;
      im.decode()
        .then(() =>
          larg < im.naturalWidth
            ? createImageBitmap(im, { resizeWidth: larg, resizeHeight: (larg * 9) / 16, resizeQuality: 'high' }).catch(() => im)
            : im,
        )
        .then((im) => {
          p.t = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, p.t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im);
          im.close?.();
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
          if (pags.size > 9)
            for (const [k, q] of [...pags].sort((a, b) => a[1].uso - b[1].uso).slice(0, pags.size - 9))
              if (q.t && Math.abs(k - pos) > 2) {
                gl.deleteTexture(q.t);
                pags.delete(k);
              }
          // só a página que está à vista redesenha o caderno; as vizinhas chegam em silêncio
          if (voos.length || canto || i === pos || i === pos - 1 || i === 0 || i === ULT) acorda();
          else p.f = 1;
        })
        .catch(() => pags.delete(i));
      return p;
    }

    /* ---------- estado ---------- */
    let pos = 0, // página à direita quando tudo assentar
      voos = [], // folhas no ar: { i, p, v, para, mao }
      abre = 0, // 0 fechado, visto de lado; 1 aberto, visto de cima
      vAbre = 0,
      canto = 0,
      vCanto = 0,
      querCanto = 0,
      giro = [0, 0],
      querGiro = [0, 0],
      espia = 0, // a capa que se entreabre uma vez, quando o caderno chega à tela
      visivel = false,
      dedo = null,
      quadroId = 0,
      antes = 0,
      amostras = 0,
      parado = 0,
      lg = 0,
      at = 0,
      esc = 1,
      cx = 0,
      cy = 0,
      dpr = 1;
    const MAXA = 40;
    let max = MAXA;
    // em movimento, se os quadros demoram, a resolução cai um degrau: a fluidez vem antes. Parado, volta tudo ao máximo
    const NIVEIS = [
      [1, 12],
      [0.85, 9],
      [0.72, 7],
      [0.6, 6],
    ];
    const toque = matchMedia('(pointer:coarse)').matches;
    // o degrau que serviu da última vez já vale na próxima visita
    const NV = 'caderno-nivel';
    let nivel = toque ? 1 : 0,
      lentos = 0,
      pw = 0,
      ph = 0;
    try {
      nivel = lim(+(localStorage.getItem(NV) ?? nivel) || 0, toque ? 1 : 0, NIVEIS.length - 1);
    } catch {}

    /* ---------- alvos de desenho ---------- */
    let fb = null;
    const NS = toque ? 1024 : 1536,
      // em movimento cada luz usa um pedaço menor do mapa: a borda da sombra sai macia, sem chiado, e custa menos
      NM = toque ? [512, 192, 192, 192] : [768, 224, 224, 224],
      sTex = gl.createTexture(),
      sFb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, sTex);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.DEPTH_COMPONENT24, NS, NS, 4);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    function alvos(w, h) {
      if (fb && fb.w === w && fb.h === h) return;
      if (fb) {
        fb.t.forEach((t) => gl.deleteTexture(t));
        fb.r.forEach((r) => gl.deleteRenderbuffer(r));
        fb.f.forEach((f) => gl.deleteFramebuffer(f));
      }
      const tex = (fmt) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return t;
      };
      const rb = (fmt, s) => {
        const r = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, r);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, fmt, w, h);
        return r;
      };
      const fbo = (t, r, d) => {
        const f = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        if (t) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        if (r) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r);
        if (d) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
        return f;
      };
      const F = flutua ? gl.RGBA16F : gl.RGBA8,
        FM = flutua ? gl.SRGB8_ALPHA8 : gl.RGBA8,
        ms = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, FM, gl.SAMPLES)[0] || 0),
        mov = tex(FM),
        uma = tex(F),
        soma = tex(F),
        c4 = rb(FM, ms),
        d4 = rb(gl.DEPTH_COMPONENT24, ms),
        d1 = rb(gl.DEPTH_COMPONENT24, 0);
      fb = { w, h, mov, uma, soma, t: [mov, uma, soma], r: [c4, d4, d1] };
      fb.fms = fbo(null, c4, d4);
      fb.fmov = fbo(mov);
      fb.fuma = fbo(uma, null, d1);
      fb.fsoma = fbo(soma);
      fb.f = [fb.fms, fb.fmov, fb.fuma, fb.fsoma];
      amostras = 0;
    }

    /* ---------- câmera ---------- */
    const D = 5.4;
    let olho = [0, 0, D],
      base = null,
      cxA = 0;
    function camera(jx, jy) {
      const k = suave(lim(abre)),
        inc = mix(0.62, 0.3, k) + giro[1] * 0.03,
        yaw = mix(-0.27 + giro[0] * 0.08, giro[0] * 0.035, k),
        z = mix(0.84, 1, k);
      const alv = [mix(W / 2, W / 2 + 0.012, k), 0, 0.03];
      const f = [Math.sin(yaw) * Math.sin(inc), -Math.cos(yaw) * Math.sin(inc), Math.cos(inc)],
        dir = norma(
          cruz(
            [Math.sin(-yaw) * -1, Math.cos(yaw), 0].map((v, i) => (i === 0 ? -Math.sin(yaw) : v)),
            f,
          ),
        ),
        cim = cruz(f, dir);
      olho = [alv[0] + f[0] * D, alv[1] + f[1] * D, alv[2] + f[2] * D];
      cxA = mix(lg / 2, cx, k);
      const e = esc * z,
        sx = (2 * e) / lg,
        sy = (2 * e) / at,
        ox = (2 * (cxA + jx)) / lg - 1,
        oy = 1 - (2 * (cy + jy)) / at,
        n = 2.2,
        fa = 9;
      // vista: x, y e profundidade na frente da câmera; a projeção já sai na escala da página em pixels
      const V = new Float32Array([
        dir[0],
        cim[0],
        f[0],
        0,
        dir[1],
        cim[1],
        f[1],
        0,
        dir[2],
        cim[2],
        f[2],
        0,
        -pesc(dir, olho),
        -pesc(cim, olho),
        -pesc(f, olho),
        1,
      ]);
      const Pj = new Float32Array([
        sx * D,
        0,
        0,
        0,
        0,
        sy * D,
        0,
        0,
        -ox,
        -oy,
        -(fa + n) / (fa - n),
        -1,
        0,
        0,
        (-2 * fa * n) / (fa - n),
        0,
      ]);
      base = { dir, cim, f, e, alv };
      return mul(Pj, V);
    }
    // do ponto na tela ao ponto na página parada
    function toca(x, y) {
      if (!base) return null;
      const { dir, cim, f, e } = base,
        a = (x - cxA) / (e * D),
        b = -(y - cy) / (e * D),
        r = [0, 1, 2].map((i) => dir[i] * a + cim[i] * b - f[i]),
        zt = TB + (ULT - pos) * T,
        t = (zt - olho[2]) / r[2];
      return [(olho[0] + r[0] * t) / W, (olho[1] + r[1] * t) / H + 0.5];
    }

    /* ---------- luzes ---------- */
    const JAN = norma([-0.5, 0.52, 0.84]),
      KEY = 0.5,
      CEU = 0.135;
    let semente = 1;
    const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
    // uma sequência bem espalhada: as amostras cobrem o céu por igual desde o começo
    const espalha = (i, b) => {
      let f = 1,
        r = 0;
      while (i > 0) ((f /= b), (r += f * (i % b)), (i = Math.floor(i / b)));
      return r;
    };
    function luzes(n) {
      const l = [];
      if (n === null) {
        l.push([JAN, KEY, 0.011]);
        for (let k = 0; k < 3; k++) {
          const a = 0.7 + (k * Math.PI * 2) / 3;
          l.push([norma([Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.78]), CEU, 0.034]);
        }
        return l;
      }
      const a = espalha(n + 1, 2) * 6.2832,
        d = Math.sqrt(espalha(n + 1, 3)) * 0.17;
      const x = norma(cruz(JAN, [0, 0, 1])),
        y = cruz(JAN, x);
      l.push([norma(JAN.map((v, i) => v + (x[i] * Math.cos(a) + y[i] * Math.sin(a)) * d)), KEY, 0.0012]);
      for (let k = 0; k < 3; k++) {
        const i = n * 3 + k + 1,
          s = Math.sqrt(espalha(i, 2) * 0.9),
          b = espalha(i, 3) * 6.2832;
        l.push([norma([Math.cos(b) * s, Math.sin(b) * s, Math.sqrt(1 - s * s)]), CEU, 0.0016]);
      }
      return l;
    }
    function vistaDaLuz(d, treme) {
      const x = norma(cruz([0, 1, 0.01], d)),
        y = cruz(d, x),
        a = [1e9, 1e9, 1e9],
        b = [-1e9, -1e9, -1e9],
        esq = Math.max(-1.3, -((cx / esc) * 1.06) + W / 2 - 0.1),
        alto = voos.length ? 1.12 : 0.13;
      for (let i = 0; i < 8; i++) {
        const p = [i & 1 ? 1.36 : pos || voos.length ? esq : -0.1, i & 2 ? 0.4 : -0.4, i & 4 ? alto : 0];
        [x, y, d].forEach((e, k) => {
          const v = pesc(e, p);
          a[k] = Math.min(a[k], v);
          b[k] = Math.max(b[k], v);
        });
      }
      const s = [0, 1, 2].map((k) => 2 / (b[k] - a[k] + 0.04)),
        o = [0, 1, 2].map((k) => -(a[k] + b[k]) / 2);
      const jx = treme ? (sorte() - 0.5) / NS : 0,
        jy = treme ? (sorte() - 0.5) / NS : 0;
      return new Float32Array([
        x[0] * s[0],
        y[0] * s[1],
        -d[0] * s[2],
        0,
        x[1] * s[0],
        y[1] * s[1],
        -d[1] * s[2],
        0,
        x[2] * s[0],
        y[2] * s[1],
        -d[2] * s[2],
        0,
        o[0] * s[0] + jx,
        o[1] * s[1] + jy,
        -o[2] * s[2],
        1,
      ]);
    }

    /* ---------- desenho ---------- */
    const zDir = (i) => TB + (ULT - i) * T,
      zEsq = (i) => TB + i * T;
    function pecas(pr, comCor) {
      const { u } = pr,
        t = (tipo, m, fo, i, qual = 0, n = 0, pk = [0, 0]) => {
          gl.uniform1i(u.tipo, tipo);
          gl.uniform4f(u.fo, ...fo);
          gl.uniform2f(u.pk, ...pk);
          if (comCor) {
            const p = i === null ? null : pagina(i);
            gl.uniform1i(u.qual, qual);
            gl.uniform1f(u.tem, p?.t ? suave(p.f) : 0);
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, p?.t || nada);
          }
          gl.bindVertexArray(m.a);
          n
            ? gl.drawElementsInstanced(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0, n)
            : gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
        };
      const ar = voos.map((v) => v.i),
        // a primeira folha que descansa à direita e a última que descansa à esquerda
        d = ar.length ? Math.max(...voos.map((v) => v.fim)) : pos,
        e = ar.length ? Math.min(...ar) - 1 : pos - 1;
      // da frente para o fundo: o que fica coberto nem chega a ser pintado
      t(4, mArame, [0, 0, 0, 0], null, 0, 18);
      for (const v of voos) if (v.i) t(1, mFolha, [v.p, zDir(v.i), zEsq(v.i), v.arr], v.i);
      const r = Math.max(d, 1);
      if (r < ULT - 0.5) {
        t(1, mFolha, [0, zDir(r), zEsq(r), 0], r, 0, 0, d === pos && !voos.length ? [canto, 1] : [0, 0]);
        if (r < ULT - 1) t(3, mMiolo, [1, TB, zDir(r + 1), 0], null);
      }
      if (e >= 1) {
        t(1, mFolha, [1, zDir(e), zEsq(e), 0], e);
        if (e > 1) t(3, mMiolo, [-1, TB, zEsq(e - 1), 0], null);
      }
      const capaNoAr = voos.find((v) => v.i === 0);
      t(2, mCapa, [capaNoAr ? capaNoAr.p : d === 0 ? espia : 1, zDir(0) - T, TB, 0], 0, 0);
      t(2, mCapa, [0, 0, 0, 0], ULT, 1); // contracapa, na mesa
      if (comCor) {
        gl.depthMask(false);
        t(0, mMesa, [0, 0, 0, 0], null);
        gl.depthMask(true);
      }
    }
    function pinta(n, jx, jy) {
      const L = luzes(n),
        M = L.map((l) => vistaDaLuz(l[0], n !== null)),
        lado = (i) => (n === null ? NM[i] : NS);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(somb.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, sFb);
      gl.colorMask(false, false, false, false);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.5, 2);
      for (let i = 0; i < 4; i++) {
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, sTex, 0, i);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.viewport(0, 0, lado(i), lado(i));
        gl.uniformMatrix4fv(somb.u.vp, false, M[i]);
        pecas(somb, false);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.colorMask(true, true, true, true);
      gl.useProgram(cena.p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, n === null ? fb.fms : fb.fuma);
      gl.viewport(0, 0, n === null ? pw : fb.w, n === null ? ph : fb.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const u = cena.u;
      gl.uniformMatrix4fv(u.vp, false, camera(jx, jy));
      gl.uniform3f(u.olho, ...olho);
      gl.uniformMatrix4fv(
        u.lvp,
        false,
        M.flatMap((m) => [...m]),
      );
      gl.uniform3fv(
        u.ld,
        L.flatMap((l) => l[0]),
      );
      gl.uniform1fv(
        u.lp,
        L.map((l) => l[1]),
      );
      gl.uniform1fv(
        u.raio,
        L.map((l) => l[2]),
      );
      gl.uniform2fv(
        u.mapa,
        L.flatMap((l, i) => [lado(i) / NS, n === null ? 1 / lado(i) : 0]),
      );
      gl.uniform1i(u.taps, n === null ? NIVEIS[nivel][1] : 3);
      gl.uniform1i(u.fino, n === null && toque ? 0 : 1);
      gl.uniform1f(u.semente, n === null ? 0 : (n % 61) + 1);
      gl.uniform1f(u.escuro, escuro() ? 1 : 0);
      gl.uniform1f(u.alt, n === null ? ph : fb.h);
      gl.uniform1i(u.pag, 0);
      gl.uniform1i(u.grao, 1);
      gl.uniform1i(u.som, 2);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, grao);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, sTex);
      pecas(cena, true);
    }
    function passa(a, ma, b, mb, modo, ea = 1, eb = 1) {
      gl.useProgram(tinta.p);
      gl.disable(gl.DEPTH_TEST);
      gl.uniform1i(tinta.u.a, 0);
      gl.uniform1i(tinta.u.b, 1);
      gl.uniform1f(tinta.u.ma, ma);
      gl.uniform1f(tinta.u.mb, mb);
      gl.uniform1i(tinta.u.modo, modo);
      gl.uniform2f(tinta.u.ea, ...(ea === 1 ? [1, 1] : [pw / fb.w, ph / fb.h]));
      gl.uniform2f(tinta.u.eb, ...(eb === 1 ? [1, 1] : [pw / fb.w, ph / fb.h]));
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, b);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, a);
      gl.bindVertexArray(mMesa.a);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function mexendoAgora() {
      pw = Math.round(fb.w * NIVEIS[nivel][0]);
      ph = Math.round(fb.h * NIVEIS[nivel][0]);
      pinta(null, 0, 0);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb.fms);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, fb.fmov);
      gl.blitFramebuffer(0, 0, pw, ph, 0, 0, pw, ph, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, fb.w, fb.h);
      gl.disable(gl.BLEND);
      passa(fb.mov, 1, nada, 0, 0, 0);
      amostras = 0;
    }
    function refina() {
      pinta(amostras, (espalha(amostras + 1, 2) - 0.5) * 0.9, (espalha(amostras + 1, 3) - 0.5) * 0.9);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb.fsoma);
      if (!amostras) gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      passa(fb.uma, 1, nada, 0, 1);
      amostras++;
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const k = suave(lim(amostras / 14));
      passa(fb.soma, k / amostras, fb.mov, 1 - k, 0, 1, 0);
    }

    /* ---------- movimento ---------- */
    const DUR = 0.95;
    function passo(dt) {
      let vivo = false;
      for (const p of pags.values())
        if (p.t && p.f < 1) {
          p.f = Math.min(1, p.f + dt * 5);
          vivo = true;
        }
      for (const v of voos) {
        if (v.espera > 0) {
          v.espera -= dt;
          vivo = true;
          continue;
        }
        if (v.mao) {
          const a = v.p;
          v.p += (v.meta - v.p) * (1 - Math.exp(-dt * 22));
          v.vel = v.vel * 0.7 + ((v.p - a) / Math.max(dt, 0.004)) * 0.3;
        } else {
          // a folha sai devagar, passa rápido pelo alto e pousa em cima do ar
          const alvoV = (v.para ? 1 : -1) * v.rit;
          v.vel += (alvoV - v.vel) * (1 - Math.exp(-dt * 7));
          v.p = lim(v.p + v.vel * dt);
        }
        const q = lim(v.vel * 0.85, -1.05, 1.05);
        v.arr += (q - v.arr) * (1 - Math.exp(-dt * 9));
        vivo = true;
      }
      const antesN = voos.length;
      voos = voos.filter((v) => v.mao || v.espera > 0 || (v.para ? v.p < 1 : v.p > 0));
      if (antesN && !voos.length) vivo = true;
      const ab = pos > 0 || voos.some((v) => v.p > 0.02) ? 1 : 0;
      vAbre += ((ab - abre) * 34 - vAbre * 11.5) * dt;
      abre += vAbre * dt;
      if (Math.abs(ab - abre) > 0.0006 || Math.abs(vAbre) > 0.002) vivo = true;
      else abre = ab;
      vCanto += ((querCanto - canto) * 150 - vCanto * 19) * dt;
      canto += vCanto * dt;
      if (Math.abs(querCanto - canto) > 0.002 || Math.abs(vCanto) > 0.01) vivo = true;
      else canto = querCanto;
      for (let i = 0; i < 2; i++) {
        const d = querGiro[i] - giro[i];
        if (Math.abs(d) > 0.004) {
          giro[i] += d * (1 - Math.exp(-dt * 6));
          vivo = true;
        }
      }
      if (espia > 0 || espiaT >= 0) {
        if (espiaT >= 0) {
          espiaT += dt;
          espia = pos || voos.length ? 0 : 0.255 * Math.sin(lim(espiaT / 1.7) * Math.PI) ** 1.4;
          if (espiaT > 1.7) ((espiaT = -1), (espia = 0));
        }
        vivo = true;
      }
      return vivo;
    }
    let espiaT = -1;
    function laco(agora) {
      quadroId = 0;
      if (!visivel || !fb) return;
      const foi = (agora - antes) / 1000,
        dt = Math.min(0.05, foi || 0.016);
      antes = agora;
      if (passo(dt)) {
        if (!parado && foi > 0) {
          lentos = Math.max(0, lentos + (foi > 0.12 ? 2 : foi > 0.024 ? 1 : -0.5));
          if (lentos > 6 && nivel < NIVEIS.length - 1) {
            lentos = 0;
            nivel++;
            try {
              localStorage.setItem(NV, nivel);
            } catch {}
          }
        }
        parado = 0;
        mexendoAgora();
      } else {
        if (!parado++) mexendoAgora();
        // com a página rolando, o acabamento espera: a placa fica livre para a rolagem
        if (rolando) return;
        // aparelho mais lento: para antes, quando a diferença já não se vê
        if (amostras > 1 && foi > 0.045) max = Math.min(max, 16);
        if (!flutua || amostras >= max) {
          [pos + 1, pos + 2].forEach(pagina);
          return;
        }
        refina();
      }
      quadroId = requestAnimationFrame(laco);
    }
    let rolando = 0;
    addEventListener(
      'scroll',
      () => {
        clearTimeout(rolando);
        rolando = setTimeout(() => {
          rolando = 0;
          if (visivel && !quadroId) {
            antes = performance.now();
            quadroId = requestAnimationFrame(laco);
          }
        }, 160);
      },
      { passive: true },
    );
    function acorda() {
      parado = 0;
      if (visivel && !quadroId) {
        antes = performance.now();
        quadroId = requestAnimationFrame(laco);
      }
    }
    // Leva o caderno à página n. Um salto grande vira várias folhas de uma vez, em leque, sem passar uma por uma.
    function vai(n, modo) {
      n = lim(Math.round(n), 0, ULT);
      if (n === pos && !voos.some((v) => v.mao)) return;
      const de = pos,
        para = n > de;
      pos = n;
      [n, n + 1, n - 1].forEach(pagina);
      if (modo === 'auto' || calmo.matches) {
        voos = [];
      } else {
        // quem já estava no ar segue o rumo novo
        voos.forEach((v) => {
          v.mao = false;
          v.para = v.i < n;
          v.rit = 1.5 / DUR;
        });
        const no = new Set(voos.map((v) => v.i)),
          quem = [];
        for (let i = Math.min(de, n); i < Math.max(de, n); i++) no.has(i) || quem.push(i);
        const m = Math.min(quem.length, 6),
          sel = [];
        for (let k = 0; k < m; k++)
          sel.push([quem[Math.floor((k * quem.length) / m)], (quem[Math.floor(((k + 1) * quem.length) / m) - 1] ?? 0) + 1]);
        if (!para) sel.reverse();
        sel.forEach(([i, f], k) =>
          voos.push({ i, fim: f, p: para ? 0 : 1, vel: 0, arr: 0, para, espera: k * 0.085, rit: (m > 1 ? 1.35 : 1.12) / DUR, mao: false }),
        );
        voos.forEach((v) => pagina(v.i));
        voos.sort((a, b) => a.i - b.i);
      }
      aoMudar(pos);
      acorda();
    }

    /* ---------- tamanho ---------- */
    function mede() {
      const q = quadro.getBoundingClientRect(),
        a = alvo.getBoundingClientRect(),
        l = document.documentElement.clientWidth;
      if (!a.width) return;
      const cima = Math.round(a.width * 0.33 + 24),
        baixo = Math.round(a.width * 0.09 + 18);
      lg = l;
      at = Math.round(a.height + cima + baixo);
      dpr = Math.min(devicePixelRatio || 1, 3, Math.sqrt(4.2e6 / (lg * at)));
      tela.style.width = lg + 'px';
      tela.style.height = at + 'px';
      tela.style.left = -q.left + 'px';
      tela.style.top = a.top - q.top - cima + 'px';
      const w = Math.round(lg * dpr),
        h = Math.round(at * dpr);
      if (tela.width !== w || tela.height !== h) {
        tela.width = w;
        tela.height = h;
      }
      esc = (a.width / W) * 0.975;
      cx = a.left + a.width / 2 + a.width * 0.006;
      cy = cima + a.height / 2;
      alvos(w, h);
      acorda();
    }
    new ResizeObserver(mede).observe(alvo);
    addEventListener('resize', mede);
    let chegou = false;
    new IntersectionObserver(
      ([e]) => {
        visivel = e.isIntersecting;
        if (visivel) {
          [0, 1, 2].forEach((i) => pagina(pos + i));
          mede();
          acorda();
        }
      },
      { rootMargin: '30% 0px' },
    ).observe(alvo);
    new IntersectionObserver(
      ([e], o) => {
        if (!e.isIntersecting || chegou) return;
        chegou = true;
        o.disconnect();
        if (pos || calmo.matches) return;
        setTimeout(() => {
          if (pos || voos.length) return;
          espiaT = 0;
          acorda();
        }, 500);
      },
      { threshold: 0.75 },
    ).observe(alvo);

    /* ---------- mão: arrastar vira a folha, clicar na borda também, clicar no meio abre em tela cheia ---------- */
    const local = (e) => {
      const r = tela.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const meta = (x) => {
      // a borda solta acompanha o dedo
      const l = (x - cx) / esc / W + 0.5;
      return Math.acos(lim(l, -1, 1)) / Math.PI;
    };
    alvo.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const [x, y] = local(e);
      dedo = { id: e.pointerId, x, y, x0: x, y0: y, v: null, t: e.timeStamp, vx: 0 };
    });
    const levanta = (v) => {
      if (v === querCanto) return;
      querCanto = v;
      acorda();
    };
    addEventListener('pointermove', (e) => {
      const [x, y] = local(e);
      if (dedo && dedo.id === e.pointerId) {
        const dx = x - dedo.x0;
        dedo.vx = dedo.vx * 0.6 + ((x - dedo.x) / Math.max(1, e.timeStamp - dedo.t)) * 0.4;
        dedo.t = e.timeStamp;
        dedo.x = x;
        if (!dedo.v && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(y - dedo.y0)) {
          const fr = dx < 0,
            i = fr ? pos : pos - 1;
          if (i < 0 || i >= ULT || calmo.matches) {
            dedo.solta = true;
            return;
          }
          alvo.setPointerCapture?.(e.pointerId);
          alvo.classList.add('pega');
          querCanto = 0;
          let v = voos.find((q) => q.i === i);
          if (!v) {
            v = { i, fim: i + 1, p: fr ? 0 : 1, vel: 0, arr: 0, espera: 0, rit: 1.3 / DUR };
            voos.push(v);
            voos.sort((a, b) => a.i - b.i);
          }
          v.mao = true;
          v.para = fr;
          // a folha é pega onde o dedo está: a distância até a borda entra na conta
          v.folga = fr ? cx + esc * W * 0.5 - dedo.x0 : cx - esc * W * 1.5 - dedo.x0;
          dedo.v = v;
          pos = i;
          pagina(i);
          pagina(i + 1);
        }
        if (dedo.v) {
          const v = dedo.v,
            larg = Math.max(esc * W * 0.9, 120),
            q = lim((v.para ? -dx : dx) / larg);
          v.meta = v.para ? Math.max(0.02, (Math.acos(1 - 2 * q) / Math.PI) * 1.0) : 1 - Math.max(0.02, Math.acos(1 - 2 * q) / Math.PI);
          acorda();
        }
        return;
      }
      if (e.pointerType !== 'mouse') return;
      const r = alvo.getBoundingClientRect();
      const perto = e.clientY > r.top - 160 && e.clientY < r.bottom + 160;
      // fechado, o caderno acompanha o mouse de leve; aberto, fica quieto para a leitura
      if (perto && !pos && !voos.length) {
        querGiro = [lim((e.clientX / innerWidth) * 2 - 1, -1, 1), lim(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1)];
        acorda();
      } else if (querGiro[0] || querGiro[1]) ((querGiro = [0, 0]), acorda());
      if (!perto) return;
      const t = e.target === alvo ? toca(x, y) : null,
        borda = t && t[0] > 0.9 && t[0] < 1.03 && pos < ULT;
      alvo.classList.toggle('vira', !!borda);
      levanta(borda && pos > 0 && !voos.length ? 1 : 0);
    });
    const larga = (e) => {
      if (!dedo || dedo.id !== e.pointerId) return;
      const { v, vx, solta, x, y } = dedo;
      dedo = null;
      if (v) {
        alvo.classList.remove('pega');
        const passou = v.para ? v.p > 0.34 || vx < -0.35 : v.p < 0.66 || vx > 0.35,
          segue = e.type === 'pointerup' && !(v.para ? vx > 0.4 : vx < -0.4) && passou;
        v.mao = false;
        v.para = v.para ? segue : !segue;
        v.rit = 1.45 / DUR;
        pos = v.para ? v.i + 1 : v.i;
        [pos + 1, pos - 1].forEach(pagina);
        aoMudar(pos);
        acorda();
        return;
      }
      if (e.type !== 'pointerup' || solta || e.target !== alvo) return;
      const t = toca(x, y);
      if (!t || t[1] < -0.05 || t[1] > 1.05) return;
      if (t[0] > 0.9 && pos < ULT) vai(pos + 1);
      else if (t[0] < -0.03) vai(pos - 1);
      else aoAbrir();
    };
    addEventListener('pointerup', larga);
    addEventListener('pointercancel', larga);
    alvo.addEventListener('pointerleave', () => {
      levanta(0);
      alvo.classList.remove('vira');
    });
    // dois dedos para o lado, no touchpad: um gesto, uma folha
    let roda = 0,
      rodaT = 0;
    alvo.addEventListener(
      'wheel',
      (e) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        e.preventDefault();
        if (e.timeStamp - rodaT > 220) roda = 0;
        rodaT = e.timeStamp;
        if (roda === null) return;
        roda += e.deltaX;
        if (Math.abs(roda) > 40) {
          vai(pos + Math.sign(roda));
          roda = null;
        }
      },
      { passive: false },
    );
    tela.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      visivel = false;
      caderno.perdeu?.();
    });
    const caderno = {
      vai,
      at: () => pos,
      ultima: () => pos,
      conta: () => aoMudar(pos),
      refaz: mede,
      acorda,
      tela,
      // usado só pelos testes, que andam no tempo sem depender do relógio
      _: {
        passo,
        mexendoAgora,
        refina,
        estado: () => ({ pos, voos, abre, amostras, canto, nivel }),
        por: (o) => {
          voos = o.voos ?? voos;
          abre = o.abre ?? abre;
          pos = o.pos ?? pos;
          canto = o.canto ?? canto;
          espia = o.espia ?? espia;
          pags.forEach((p) => (p.f = 1));
        },
      },
    };
    return caderno;
  };
})();
