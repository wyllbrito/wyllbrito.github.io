/* Motor de desenho: tudo o que aparece dentro do tubo passa por aqui. Usado também na abertura de cada projeto. */
window.Motor = function (cv, op = {}) {

  const gl = cv.getContext('webgl2', { alpha: !!op.alpha, antialias: !!op.liso, stencil: !!op.liso, premultipliedAlpha: true, powerPreference: 'default' });
  if (!gl) return null;
  const prog = (fs, vs) => {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const h = gl.createShader(t);
      gl.shaderSource(h, '#version 300 es\nprecision highp float;' + s);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p);
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; i < n; i++) {
      const a = gl.getActiveUniform(p, i).name.replace('[0]', '');
      u[a] = gl.getUniformLocation(p, a);
    }
    return { p, u };
  };
  const VS =
    'uniform vec4 P[4];uniform vec4 U;out vec2 v;out vec2 c;void main(){int i=gl_VertexID;c=vec2(i&1,i>>1);v=mix(U.xy,U.zw,c);gl_Position=P[i];}';
  // peça comum: textura × cor, transparência, soma de luz e cantos arredondados
  const PQ = prog(
      'in vec2 v;in vec2 c;uniform sampler2D t;uniform float al,ad,r;uniform vec2 z;uniform vec3 mu;out vec4 o;void main(){float a=al;if(r>0.){vec2 h=abs(c*z-z*.5)-z*.5+r;a*=1.-smoothstep(-.7,.7,length(max(h,0.))-r);}o=texture(t,v)*a;o.rgb=o.rgb*mu;o.a*=1.-ad;}',
      VS,
    ),
    // ponto de luz redondo
    PL = prog('in vec2 c;uniform vec4 q;out vec4 o;void main(){vec2 p=c*2.-1.;float d=max(0.,1.-dot(p,p));o=vec4(q.rgb*q.a*d*d,0.);}', VS),
    // cor chapada
    PC = prog(
      'in vec2 c;uniform vec4 q;uniform float r,mk;uniform vec2 z;out vec4 o;void main(){float a=1.;if(r>0.){vec2 h=abs(c*z-z*.5)-z*.5+r;a=1.-smoothstep(-.7,.7,length(max(h,0.))-r);}if(mk>0.&&a<.5)discard;o=vec4(q.rgb*q.a,q.a)*a;}',
      VS,
    ),
    // papel de parede: do dia à noite
    PM = prog(
      'in vec2 v;uniform sampler2D t,t2,t3;uniform float a,b;out vec4 o;void main(){vec3 c=mix(texture(t,v).rgb,texture(t2,v).rgb,a);o=vec4(mix(c,texture(t3,v).rgb,b),1.);}',
      VS,
    ),
    // capa de projeto vista numa tela antiga: menos cores, com o pontilhado de quem não tinha todas, e o branco amarelado do tubo
    PF = prog(
      `in vec2 v;uniform sampler2D t;uniform float al,an,n,pt;uniform vec3 mu;out vec4 o;
float bay(ivec2 p){int x=p.x^p.y;return float(((x&1)<<3)|((p.y&1)<<2)|(x&2)|((p.y&2)>>1))/16.;}
void main(){vec3 s=texture(t,v).rgb;float l=dot(s,vec3(.3,.59,.11));s=mix(vec3(l),s,1.-.16*an);s=mix(s,s*vec3(.985,.955,.865)+vec3(.03,.026,.034),an);
if(n>0.){float b=bay(ivec2(gl_FragCoord.xy/pt)&3);s=floor(s*n+b)/n;}o=vec4(s*mu,1.)*al;}`,
      VS,
    ),
    // brilho do fósforo: separa o que é claro e espalha
    PB = prog(
      'in vec2 v;uniform sampler2D t;uniform vec2 d;uniform float li;out vec4 o;vec3 f(vec2 u){vec3 c=texture(t,u).rgb;if(li>0.){float l=max(c.r,max(c.g,c.b));float m=min(c.r,min(c.g,c.b));c*=smoothstep(li,1.,mix(l,m,.72));}return c;}void main(){vec3 s=f(v)*.227;s+=(f(v+d*1.385)+f(v-d*1.385))*.316;s+=(f(v+d*3.231)+f(v-d*3.231))*.0703;o=vec4(s,1.);}',
      VS,
    ),
    // vidro das janelas da última época: desfoca o que está atrás e refrata a borda
    PV = prog(
      `in vec2 c;uniform sampler2D t;uniform vec2 z,tz;uniform vec2 of;uniform float r,al;uniform vec4 q;out vec4 o;
void main(){vec2 p=c*z,h=abs(p-z*.5)-z*.5+r;float d=length(max(h,0.))+min(max(h.x,h.y),0.)-r;float a=1.-smoothstep(-.7,.7,d);
float b=clamp(1.+d/13.,0.,1.);vec2 n=normalize(p-z*.5+.001)*b*b;vec2 u=(of+p-n*15.)/tz;vec3 s=texture(t,vec2(u.x,1.-u.y)).rgb;
s=mix(s,q.rgb,q.a);float L=dot(normalize(p-z*.5+.001),vec2(-.6,-.8));float e=smoothstep(-2.2,-.6,d);s+=e*(.24+.5*max(L,0.)+.22*max(-L,0.));s+=.07*(1.-c.y)*(1.-b);o=vec4(s,1.)*a*al;}`,
      VS,
    ),
    // o tubo: curva, bordas levemente distorcidas, fósforo, linhas e o tom de aparelho antigo
    PT = prog(
      `in vec2 v;uniform sampler2D t,bl,rf;uniform vec2 z,px,m;uniform float K,an,li,tm,per,gl;out vec4 o;
vec2 cv(vec2 c){vec2 q=c*c;return c*(1.+K*vec2(.044*q.y*(.45+.55*q.x),.064*q.x*(.45+.55*q.y)));}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 le(vec2 u){vec3 c=texture(t,u).rgb;vec3 w=texture(t,u+vec2(px.x,0)).rgb+texture(t,u-vec2(px.x,0)).rgb+texture(t,u+vec2(0,px.y)).rgb+texture(t,u-vec2(0,px.y)).rgb;return clamp(c+(c-w*.25)*.5,0.,1.);}
void main(){vec2 c=v*2.-1.,q=cv(c);vec2 u=q*.5+.5;u.y=1.-u.y;float rr=dot(c*c,c*c);
u.x+=an*gl*(hs(vec2(floor(u.y*90.),floor(tm*24.)))-.5)*.03;
vec2 ab=vec2(1.1*an,0.)/z+c*vec2(1,-1)*rr*(.9*an+.35)/z;
vec3 s=le(u);float cr=clamp(an*.75+.15,0.,1.);s.r=mix(s.r,texture(t,u+ab).r,cr);s.b=mix(s.b,texture(t,u-ab).b,cr);
vec3 bb=texture(bl,u).rgb;s+=bb*(1.-.82*min(bb,1.))*mix(.3,.62,an)*(1.-s*.55);
float l=dot(s,vec3(.3,.59,.11));s=mix(s,mix(vec3(l),s,.86)*vec3(1.035,1.,.915)+vec3(.022,.018,.004),an);
float y=mod(gl_FragCoord.y,per)/per;s*=1.-an*.17*smoothstep(.35,1.,y)*(1.-l*.45);
float g=mod(gl_FragCoord.x,3.);vec3 mk=g<1.?vec3(1.05,.965,.965):g<2.?vec3(.965,1.05,.965):vec3(.965,.965,1.05);s*=mix(vec3(1),mk,an);
s*=1.+an*(.012*sin(tm*47.)+.02*smoothstep(.0,.12,fract(u.y*-1.+tm*.11))*(1.-smoothstep(.12,.3,fract(u.y*-1.+tm*.11))));
s+=(hs(gl_FragCoord.xy+fract(tm)*61.)-.5)*.035*an;
float R=mix(14.,24.,K);vec2 h=abs(q)*z*.5-z*.5+R;float d=length(max(h,0.))+min(max(h.x,h.y),0.)-R;float dn=1.-smoothstep(-1.6,1.2,d);
s*=1.-(.16+.26*an)*pow(clamp(rr*.5,0.,1.),1.3);s*=1.-.5*exp(-max(-d,0.)/7.);s*=dn;s*=li;
vec3 f=texture(rf,v*.94+.03+m*.012).rgb;s+=(1.-s)*f*mix(.45,.9,an);
s+=(1.-s)*.10*exp(-abs(d+1.)/2.2)*smoothstep(.0,1.,v.x-v.y+.4);
vec2 b=(1.-abs(c))*z*.5;s*=1.-.5*exp(-min(b.x,b.y*1.1)/9.);o=vec4(s,1);}`,
      VS,
    );
  // o mesmo tubo com um terço das leituras, para quando a tela está andando
  const PTL = prog(
    `in vec2 v;uniform sampler2D t,bl,rf;uniform vec2 z,m;uniform float K,an,li,tm,per,gl;out vec4 o;
void main(){vec2 c=v*2.-1.,k=c*c;vec2 q=c*(1.+K*vec2(.044*k.y*(.45+.55*k.x),.064*k.x*(.45+.55*k.y)));vec2 u=q*.5+.5;u.y=1.-u.y;float rr=dot(k,k);
if(gl>0.)u.x+=an*gl*(fract(sin(dot(vec2(floor(u.y*90.),floor(tm*24.)),vec2(12.9898,78.233)))*43758.5453)-.5)*.03;
vec3 s=texture(t,u).rgb,bb=texture(bl,u).rgb;s+=bb*(1.-.82*min(bb,1.))*mix(.3,.62,an)*(1.-s*.55);
float l=dot(s,vec3(.3,.59,.11));s=mix(s,mix(vec3(l),s,.86)*vec3(1.035,1.,.915)+vec3(.022,.018,.004),an);
float y=mod(gl_FragCoord.y,per)/per;s*=1.-an*.17*smoothstep(.35,1.,y)*(1.-l*.45);
float R=mix(14.,24.,K);vec2 h=abs(q)*z*.5-z*.5+R;float d=length(max(h,0.))+min(max(h.x,h.y),0.)-R;float e=max(-d,0.);
float w=clamp(rr*.5,0.,1.);s*=(1.-(.16+.26*an)*w*w)*(1.-.5*exp(-e/7.))*(1.-smoothstep(-1.6,1.2,d))*li;
vec3 f=texture(rf,v*.94+.03+m*.012).rgb;s+=(1.-s)*f*mix(.45,.9,an);
vec2 b=(1.-abs(c))*z*.5;s*=1.-.5*exp(-min(b.x,b.y*1.1)/9.);o=vec4(s,1);}`,
    VS,
  );
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.bindVertexArray(gl.createVertexArray());
  const AN = gl.getExtension('EXT_texture_filter_anisotropic');
  const tex = (src, mip, o, seco) => {
    o ??= gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, o);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    const P = (a, b) => gl.texParameteri(gl.TEXTURE_2D, a, b);
    P(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    P(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    P(gl.TEXTURE_MAG_FILTER, seco ? gl.NEAREST : gl.LINEAR);
    P(gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : seco ? gl.NEAREST : gl.LINEAR);
    if (mip) {
      gl.generateMipmap(gl.TEXTURE_2D);
      if (AN) gl.texParameterf(gl.TEXTURE_2D, AN.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
    return o;
  };
  const liga = (n, t) => {
    gl.activeTexture(gl.TEXTURE0 + n);
    gl.bindTexture(gl.TEXTURE_2D, t);
  };
  let prg = null;
  const usa = (p) => {
    if (prg !== p) {
      prg = p;
      gl.useProgram(p.p);
    }
    return p.u;
  };
  const buf = new Float32Array(16),
    G = { gl, W: 1, H: 1, n: 0, tex };
  const UV = [0, 0, 1, 1],
    UM = [1, 1, 1];
  const vai = (u, q, uv) => {
    for (let i = 0; i < 4; i++) {
      buf[i * 4] = (q[i][0] / G.W) * 2 - 1;
      buf[i * 4 + 1] = 1 - (q[i][1] / G.H) * 2;
      buf[i * 4 + 2] = 0;
      buf[i * 4 + 3] = 1;
    }
    gl.uniform4fv(u.P, buf);
    if (u.U) gl.uniform4f(u.U, uv[0], uv[1], uv[2], uv[3]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    G.n++;
  };
  G.ret = (x, y, w, h) => [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h],
  ];
  // al: opacidade, mu: cor, ad: 1 soma como luz, r: canto arredondado (em px, com z = tamanho)
  G.quad = (t, q, uv = UV, al = 1, mu = UM, ad = 0, r = 0, z) => {
    if (al < 0.003 || !t) return;
    const u = usa(PQ);
    liga(0, t);
    gl.uniform1i(u.t, 0);
    gl.uniform1f(u.al, al);
    gl.uniform1f(u.ad, ad);
    gl.uniform1f(u.r, r);
    gl.uniform2f(u.z, z ? z[0] : 1, z ? z[1] : 1);
    gl.uniform3f(u.mu, mu[0], mu[1], mu[2]);
    vai(u, q, uv);
  };
  // an: o quanto a imagem envelhece; n: quantos tons por cor (0 deixa todos); pt: tamanho do ponto
  G.capa = (t, q, uv, al, mu, an, n, pt) => {
    if (al < 0.003 || !t) return;
    const u = usa(PF);
    liga(0, t);
    gl.uniform1i(u.t, 0);
    gl.uniform1f(u.al, al);
    gl.uniform1f(u.an, an);
    gl.uniform1f(u.n, n);
    gl.uniform1f(u.pt, pt);
    gl.uniform3f(u.mu, mu, mu, mu);
    vai(u, q, uv);
  };
  G.luz = (x, y, rx, ry, c, a) => {
    if (a < 0.004) return;
    const u = usa(PL);
    gl.uniform4f(u.q, c[0], c[1], c[2], a);
    vai(u, G.ret(x - rx, y - ry, rx * 2, ry * 2), UV);
  };
  G.cor = (q, c, a = 1, r = 0, z) => {
    if (a < 0.004) return;
    const u = usa(PC);
    gl.uniform4f(u.q, c[0], c[1], c[2], a);
    gl.uniform1f(u.r, r);
    gl.uniform2f(u.z, z ? z[0] : 1, z ? z[1] : 1);
    vai(u, q, UV);
  };
  // recorte com cantos redondos
  G.mascara = (x, y, w, h, r) => {
    if (x == null) return gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.STENCIL_TEST);
    gl.clearStencil(0);
    gl.clear(gl.STENCIL_BUFFER_BIT);
    gl.stencilFunc(gl.ALWAYS, 1, 255);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
    gl.colorMask(false, false, false, false);
    const u = usa(PC);
    gl.uniform1f(u.mk, 1);
    G.cor(G.ret(x, y, w, h), UM, 1, r, [w, h]);
    gl.uniform1f(usa(PC).mk, 0);
    gl.colorMask(true, true, true, true);
    gl.stencilFunc(gl.EQUAL, 1, 255);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
  };
  G.mundo = (t, q, a, b) => {
    const u = usa(PM);
    t.forEach((x, i) => liga(i, x));
    gl.uniform1i(u.t, 0);
    gl.uniform1i(u.t2, 1);
    gl.uniform1i(u.t3, 2);
    gl.uniform1f(u.a, a);
    gl.uniform1f(u.b, b);
    vai(u, q, UV);
  };
  // recorte: só desenha dentro do retângulo (em px da tela)
  G.corte = (x, y, w, h) => {
    if (x == null) return gl.disable(gl.SCISSOR_TEST);
    const e = G.esc;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.round(x * e), Math.round((G.H - y - h) * e), Math.max(0, Math.round(w * e)), Math.max(0, Math.round(h * e)));
  };
  /* quadros internos: um grande, suavizado, e três pequenos para o brilho e para o vidro */
  // e o mesmo conjunto em tamanho menor, para o movimento: trocar de um para o outro não cria nada de novo
  let F = null,
    velhos = [];
  const FS = [null, null];
  const alvo = (w, h) => {
    const t = gl.createTexture(),
      b = gl.createFramebuffer();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    // nasce apagado: sem isto o primeiro quadro pode trazer luz de outro andar
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, b, w, h };
  };
  const solta = (a) => a && (gl.deleteTexture(a.t), gl.deleteFramebuffer(a.b));
  G.quadros = (w, h, i = 0) => {
    const de = FS[i];
    if (de && de.w == w && de.h == h) return (F = de);
    if (de) velhos.push({ F: de, n: 3 });
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)),
      r = gl.createRenderbuffer(),
      a = gl.createFramebuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, r);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, a);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r);
    const st = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, st);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH24_STENCIL8, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, st);
    const p = (k) => [Math.max(8, w >> k), Math.max(8, h >> k)];
    // k: quanto este conjunto é menor que o outro, para o brilho e o vidro terem a mesma largura
    F = FS[i] = { w, h, r, a, s: st, k: i && FS[0] ? w / FS[0].w : 1, x: alvo(w, h), b1: alvo(...p(2)), b2: alvo(...p(2)), v1: alvo(...p(3)), v2: alvo(...p(3)) };
  };
  // os quadros trocados só são soltos alguns quadros depois
  const varre = () => {
    velhos = velhos.filter((v) => {
      if (v.n--) return true;
      const o = v.F;
      [o.x, o.b1, o.b2, o.v1, o.v2].forEach(solta);
      gl.deleteRenderbuffer(o.r);
      gl.deleteRenderbuffer(o.s);
      gl.deleteFramebuffer(o.a);
      return false;
    });
  };
  const borra = (de, para, dx, dy, li) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, para.b);
    gl.viewport(0, 0, para.w, para.h);
    const u = usa(PB),
      W = G.W,
      H = G.H;
    G.W = G.H = 1;
    liga(0, de);
    gl.uniform1i(u.t, 0);
    gl.uniform2f(u.d, dx / para.w, dy / para.h);
    gl.uniform1f(u.li, li);
    vai(u, G.ret(0, 0, 1, 1), [0, 1, 1, 0]);
    G.W = W;
    G.H = H;
  };
  const resolve = () => {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F.a);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F.x.b);
    gl.blitFramebuffer(0, 0, F.w, F.h, 0, 0, F.w, F.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  };
  const JOGA = [gl.COLOR_ATTACHMENT0, gl.DEPTH_STENCIL_ATTACHMENT];
  G.comeca = (W, H, esc) => {
    G.W = W;
    G.H = H;
    G.esc = esc;
    G.n = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.a);
    gl.viewport(0, 0, F.w, F.h);
    gl.disable(gl.SCISSOR_TEST);
    gl.clearColor(0, 0, 0, 1);
    // limpar tudo evita que a placa do celular traga da memória o quadro passado
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
  };
  // guarda o que já foi desenhado, desfocado, para as janelas de vidro
  G.fundoVidro = () => {
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
    resolve();
    borra(F.x.t, F.v1, 1.6 * F.k, 0, 0);
    borra(F.v1.t, F.v2, 0, 1.6 * F.k, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, F.a);
    gl.viewport(0, 0, F.w, F.h);
    gl.enable(gl.BLEND);
  };
  G.vidro = (x, y, w, h, r, c, al = 1) => {
    const u = usa(PV);
    liga(0, F.v2.t);
    gl.uniform1i(u.t, 0);
    gl.uniform2f(u.z, w, h);
    gl.uniform2f(u.tz, G.W, G.H);
    gl.uniform2f(u.of, x, y);
    gl.uniform1f(u.r, r);
    gl.uniform1f(u.al, al);
    gl.uniform4f(u.q, c[0], c[1], c[2], c[3]);
    vai(u, G.ret(x, y, w, h), UV);
  };
  G.termina = (o) => {
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
    resolve();
    gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, JOGA); // já copiado: não precisa ser guardado
    const k = F.k;
    borra(F.x.t, F.b1, k, 0, 0.62);
    borra(F.b1.t, F.b2, 0, k, 0);
    borra(F.b2.t, F.b1, 2.3 * k, 0, 0);
    borra(F.b1.t, F.b2, 0, 2.3 * k, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cv.width, cv.height);
    const u = usa(o.leve ? PTL : PT);
    liga(0, F.x.t);
    liga(1, F.b2.t);
    liga(2, o.reflexo);
    gl.uniform1i(u.t, 0);
    gl.uniform1i(u.bl, 1);
    gl.uniform1i(u.rf, 2);
    gl.uniform2f(u.z, G.W, G.H);
    if (u.px) gl.uniform2f(u.px, 1 / F.w, 1 / F.h);
    gl.uniform2f(u.m, o.mx || 0, o.my || 0);
    gl.uniform1f(u.K, o.K);
    gl.uniform1f(u.an, o.an);
    gl.uniform1f(u.li, o.li ?? 1);
    gl.uniform1f(u.gl, o.gl || 0);
    gl.uniform1f(u.tm, o.t % 97);
    gl.uniform1f(u.per, o.per);
    vai(u, G.ret(0, 0, G.W, G.H), UV);
    gl.enable(gl.BLEND);
    if (velhos.length) varre();
  };
  // versão simples, sem tubo: usada na abertura dos projetos
  G.direto = (W, H) => {
    G.W = W;
    G.H = H;
    G.esc = cv.width / W;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
  /* a mesma conta do vidro, para os botões ficarem onde a imagem curva está */
  const curva = (cx, cy, K) => {
    const a = cx * cx,
      b = cy * cy;
    return [cx * (1 + K * 0.044 * b * (0.45 + 0.55 * a)), cy * (1 + K * 0.064 * a * (0.45 + 0.55 * b))];
  };
  G.descurva = (x, y, K) => {
    let a = x,
      b = y;
    for (let i = 0; i < 5; i++) {
      const [u, v] = curva(a, b, K);
      a += x - u;
      b += y - v;
    }
    return [a, b];
  };
  G.curva = curva;
  return G;
};
