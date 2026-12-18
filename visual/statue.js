// Radio Neon · lo scultore (16/12/2026): statue vere in tre dimensioni, calcolate dalla scheda grafica a ogni fotogramma.
// Una figura è un elenco di forme (arti affusolati, ovali, volti) che si fondono come creta, più migliaia di pezzetti
// (perle, anelli, petali, fiori, fiamme, riccioli). La scheda grafica ne ricava il rilievo, poi la luce: chiave con ombre vere,
// due controluce al neon, una luce vicina (lampada, terzo occhio), oro che riflette. Le figure si muovono cambiando le forme.
// Unità: quelle della figura; x a destra, y in giù, z verso chi guarda.
//   const F = new Figura(); F.vuota(); F.arto(...); F.ovale(...); F.pezzo(...);  statua(g, F, { x, y, sc, box, mat, ... })
// Se la scheda grafica non c'è, statua() non disegna niente e la scena resta con il suo sfondo.
'use strict';

const FIG_FORME = 420, FIG_PEZZI = 9000;
// tipi di pezzetto
const PZ = { perla: 0, anello: 1, petalo: 2, fiore: 3, fiamma: 4, ricciolo: 5, gemma: 6, squama: 7, mattone: 8 };
// rilievi della superficie: anelli di pelle, ciocche, pieghe di stoffa, pietra, riccioli, vene a raggio
const RV = { niente: 0, anelli: 1, ciocche: 2, pieghe: 3, pietra: 4, riccioli: 5, raggi: 6, roccia: 7 };
class Figura {
  constructor() { this.c = new Float32Array(16 * FIG_FORME); this.p = new Float32Array(12 * FIG_PEZZI); this.n = 0; this.m = 0; this.gr = 0; }
  forma(a, b, c, d, e, f, g, h, i, j, k, l, m, n, p, q) { if (this.n < FIG_FORME) { const v = this.c, o = 16 * this.n++; v[o] = a; v[o + 1] = b; v[o + 2] = c; v[o + 3] = d; v[o + 4] = e; v[o + 5] = f; v[o + 6] = g; v[o + 7] = h; v[o + 8] = i + 64 * this.gr; v[o + 9] = j; v[o + 10] = k; v[o + 11] = l; v[o + 12] = m; v[o + 13] = n; v[o + 14] = p; v[o + 15] = q; } return this; }
  vuota() { this.n = 0; this.m = 0; this.gr = 0; return this; }
  // da qui in poi le forme appartengono al gruppo n: si fondono solo tra loro
  gruppo(n) { this.gr = n; return this; }
  // un arto: dal punto 1 (raggio r1) al punto 2 (raggio r2). k = quanto si fonde con il resto; b, ba, bf = rilievo, quanto, quanto fitto
  arto(x1, y1, z1, r1, x2, y2, z2, r2, mat, k = 0.03, b = 0, ba = 0, bf = 0) { return this.forma(x1, y1, z1, r1, x2, y2, z2, r2, mat, k, b, ba, bf, 0, 0, 0); }
  ovale(x, y, z, rx, ry, rz, mat, rot = 0, k = 0.03, b = 0, ba = 0, bf = 0) { return this.forma(x, y, z, rz, rx, ry, rot, 0, mat, k, b, ba, bf, 1, 0, 0); }
  // un volto di fronte (vedi scuVoltoAlto): s = mezza larghezza agli zigomi; chiusi gli occhi 0-1; eta 0-1; gira = di quanto guarda di lato
  // i tratti (occhi, sopracciglia, labbra, segni) sono materiali di fila da m0: pelo, bianco, iride, nero, labbra, cenere, terzo occhio
  // segni: 1 le righe di cenere e il terzo occhio di Shiva, 2 il trucco nero dei re; terzo = quanto è aperto; guarda -1…1
  volto(x, y, z, s, mat, { rot = 0, chiuso = 0, eta = 0, k = 0.02, gira = 0, m0 = 0, segni = 0, terzo = 0, guarda = 0 } = {}) { return this.forma(x, y, z, s, gira, guarda, rot, m0, mat, k, segni, 0, terzo, 2, chiuso, eta); }
  // una fila di arti lungo una lista di punti [x, y, z, r]
  // (k0: quanto si fonde il primo tratto con ciò da cui parte)
  fila(pti, mat, k, b, ba, bf, k0 = k) { for (let i = 1; i < pti.length; i++) { const a = pti[i - 1], c = pti[i]; this.arto(a[0], a[1], a[2], a[3], c[0], c[1], c[2], c[3], mat, i < 3 ? k0 : k, b, ba, bf); } return this; }
  pezzo(tipo, x, y, z, rx, ry, rz, rot, mat, u = 0) { if (this.m < FIG_PEZZI) { const p = this.p, o = 12 * this.m++; p[o] = x; p[o + 1] = y; p[o + 2] = z; p[o + 3] = tipo; p[o + 4] = rx; p[o + 5] = ry; p[o + 6] = rz; p[o + 7] = rot; p[o + 8] = mat; p[o + 9] = u; } return this; }
  perla(x, y, z, r, mat) { return this.pezzo(0, x, y, z, r, r, r, 0, mat); }
  // quanto sporge la figura nel punto (x, y): per appoggiarci sopra collane e ornamenti (-9 = fuori)
  z(x, y, da = 0, a = this.n) {
    let Z = -9, G = -1, T = -9; const c = this.c;
    for (let i = da; i < a; i++) {
      const o = i * 16; let z;
      if (c[o + 13] === 0) {
        const bx = c[o + 4] - c[o], by = c[o + 5] - c[o + 1], px = x - c[o], py = y - c[o + 1], l = bx * bx + by * by, t = l > 1e-9 ? clamp((px * bx + py * by) / l, 0, 1) : 0, r = lerp(c[o + 3], c[o + 7], t), d = (px - bx * t) ** 2 + (py - by * t) ** 2;
        if (d >= r * r) continue; z = lerp(c[o + 2], c[o + 6], t) + Math.sqrt(r * r - d);
      } else if (c[o + 13] === 1) {
        const ca = Math.cos(c[o + 6]), sa = Math.sin(c[o + 6]), dx = x - c[o], dy = y - c[o + 1], e = ((dx * ca + dy * sa) / c[o + 4]) ** 2 + ((dy * ca - dx * sa) / c[o + 5]) ** 2;
        if (e >= 1) continue; z = c[o + 2] + c[o + 3] * Math.sqrt(1 - e);
      } else { const s = c[o + 3], v = scuVoltoAlto((x - c[o]) / s, (y - c[o + 1]) / s, { chiuso: [c[o + 14], c[o + 14]], eta: c[o + 15] }); if (v < 0) continue; z = c[o + 2] + v * s; }
      const g = c[o + 8] >> 6; if (g !== G) { T = Math.max(T, Z); Z = -9; G = g; }
      const k = c[o + 9] + 1e-4, h = Math.max(0, k - Math.abs(Z - z)) / k; Z = Math.max(Z, z) + h * h * k * 0.25 + (c[o + 10] && c[o + 13] < 2 && z > Z ? c[o + 11] * 0.6 : 0);   // come nella scheda grafica: le forme si fondono
    }
    return Math.max(T, Z);
  }
  // gira tutta la figura attorno all'asse verticale che passa per (cx, cz)
  gira(a, cx = 0, cz = 0, da = 0, dap = 0) {
    const co = Math.cos(a), si = Math.sin(a), G = (v, o, oz) => { const x = v[o] - cx, z = v[oz] - cz; v[o] = cx + x * co + z * si; v[oz] = cz - x * si + z * co; };
    for (let i = da; i < this.n; i++) { const o = i * 16, c = this.c; G(c, o, o + 2); if (c[o + 13] === 0) G(c, o + 4, o + 6); else if (c[o + 13] === 1) { const rx = c[o + 4], rz = c[o + 3]; c[o + 4] = Math.hypot(rx * co, rz * si); c[o + 3] = Math.hypot(rx * si, rz * co); } else c[o + 4] += a; }
    for (let i = dap; i < this.m; i++) { const o = i * 12, p = this.p; G(p, o, o + 2); const rx = p[o + 4], rz = p[o + 6]; p[o + 4] = Math.hypot(rx * co, rz * si); p[o + 6] = Math.hypot(rx * si, rz * co); }
    return this;
  }
  // sposta, ingrandisce e ruota (nel piano) ciò che è stato aggiunto dopo (da, dap)
  posa(da, dap, dx, dy, dz, sc = 1, rot = 0, spec = 1) {
    const co = Math.cos(rot), si = Math.sin(rot), P = (v, o) => { const x = v[o] * spec * sc, y = v[o + 1] * sc; v[o] = dx + x * co - y * si; v[o + 1] = dy + x * si + y * co; v[o + 2] = dz + v[o + 2] * sc; };
    for (let i = da; i < this.n; i++) { const o = i * 16, c = this.c; P(c, o); c[o + 3] *= sc; c[o + 9] *= sc; c[o + 11] *= sc; if (c[o + 13] === 0) { P(c, o + 4); c[o + 7] *= sc; } else if (c[o + 13] === 1) { c[o + 4] *= sc; c[o + 5] *= sc; c[o + 6] = c[o + 6] * spec + rot; } else { c[o + 6] = c[o + 6] * spec + rot; c[o + 4] *= spec; } }
    for (let i = dap; i < this.m; i++) { const o = i * 12, p = this.p; P(p, o); p[o + 4] *= sc; p[o + 5] *= sc; p[o + 6] *= sc; p[o + 7] = p[o + 7] * spec + rot; }
    return this;
  }
}

const STA = { gl: null, rotto: false, c: null, W: 0, H: 0 };
const STA_COMUNE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
`;
const STA_V = STA_COMUNE + `void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); gl_Position=vec4(p,0,1); }`;
// la creta si calcola a riquadri (STA_Q x STA_Q): ognuno guarda solo le forme che lo toccano. uG: prima inizio e quantità di ogni riquadro, poi gli elenchi
const STA_Q = 28, STA_RIGHE = 128;
const STA_CV = STA_COMUNE + `uniform sampler2D uG; flat out ivec2 lista;
float g(int i){ return texelFetch(uG,ivec2(i&255,i>>8),0).x; }
void main(){ int i=gl_InstanceID; lista=ivec2(int(g(i*2)+.5),int(g(i*2+1)+.5)); vec2 c=vec2(i%${STA_Q},i/${STA_Q}), v=vec2(gl_VertexID&1,gl_VertexID>>1); vec2 p=(c+v)/float(${STA_Q}); gl_Position=lista.y==0?vec4(2,2,0,1):vec4(p.x*2.-1.,1.-p.y*2.,0,1); }`;
const staElenco = new Float32Array(256 * STA_RIGHE), staQuanti = new Int32Array(STA_Q * STA_Q), staLim = new Int16Array(4 * FIG_FORME), staOrdine = new Int32Array(FIG_FORME);
function staRiquadri(F, bx, by, bw, bh) {
  const Q = STA_Q, c = F.c, or = staOrdine; staQuanti.fill(0);
  for (let i = 0; i < F.n; i++) {
    const o = i * 16, k = c[o + 9] + 0.012, t = c[o + 13]; let x0, x1, y0, y1;
    if (t === 0) { const a = c[o + 3] + k, b = c[o + 7] + k; x0 = Math.min(c[o] - a, c[o + 4] - b); x1 = Math.max(c[o] + a, c[o + 4] + b); y0 = Math.min(c[o + 1] - a, c[o + 5] - b); y1 = Math.max(c[o + 1] + a, c[o + 5] + b); }
    else if (t === 1) { const co = Math.cos(c[o + 6]), si = Math.sin(c[o + 6]), f = 1 + k / Math.max(1e-3, Math.min(c[o + 4], c[o + 5])), a = f * Math.hypot(c[o + 4] * co, c[o + 5] * si), b = f * Math.hypot(c[o + 4] * si, c[o + 5] * co); x0 = c[o] - a; x1 = c[o] + a; y0 = c[o + 1] - b; y1 = c[o + 1] + b; }
    else { const a = c[o + 3] * 1.85 + k; x0 = c[o] - a; x1 = c[o] + a; y0 = c[o + 1] - a; y1 = c[o + 1] + a; }
    const a = Math.max(0, Math.floor((x0 - bx) / bw * Q)), b = Math.min(Q - 1, Math.floor((x1 - bx) / bw * Q)), d = Math.max(0, Math.floor((y0 - by) / bh * Q)), e = Math.min(Q - 1, Math.floor((y1 - by) / bh * Q));
    staLim[i * 4] = a; staLim[i * 4 + 1] = b; staLim[i * 4 + 2] = d; staLim[i * 4 + 3] = e;
    for (let y = d; y <= e; y++) for (let x = a; x <= b; x++) staQuanti[y * Q + x]++;
  }
  let w = Q * Q * 2; for (let i = 0; i < Q * Q; i++) { staElenco[i * 2] = w; staElenco[i * 2 + 1] = 0; w += staQuanti[i]; }
  if (w > staElenco.length) throw new Error('troppe forme nei riquadri');
  for (let i = 0; i < F.n; i++) or[i] = i; or.subarray(0, F.n).sort((a, b) => (c[a * 16 + 8] >> 6) - (c[b * 16 + 8] >> 6) || a - b);
  for (let j = 0, i; j < F.n; j++) for (let y = staLim[(i = or[j]) * 4 + 2]; y <= staLim[i * 4 + 3]; y++) for (let x = staLim[i * 4]; x <= staLim[i * 4 + 1]; x++) { const q = (y * Q + x) * 2; staElenco[staElenco[q] + staElenco[q + 1]++] = i; }
  return Math.ceil(w / 256);
}
const STA_CRETA = STA_COMUNE + `
uniform sampler2D uD; uniform sampler2D uG; uniform vec4 uBox; uniform vec2 uPx; flat in ivec2 lista; out vec4 o;
float li(float x){ x=clamp(x,0.,1.); return x*x*(3.-2.*x); }
float G(float u,float v){ return exp(-u*u-v*v); }
float q2(float x){ return x*x; }
// il volto: lo stesso rilievo di scuVoltoAlto (scultura.js)
float volto(float x,float y,float ch,float eta,out float e){
  float ax=abs(x), larg=y<.35?1.:1.-.36*pow((y-.35)/1.15,1.5);
  e=q2(x/larg)+(y<.1?q2((y-.1)/1.32):q2((y-.1)/1.5)); if(y>1.6) e=max(e,1.2); if(e>=1.) return -1.;
  float z=.95*pow(1.-e,.42);
  float arco=-.2-.1*sin(clamp((ax-.08)/.75,0.,1.)*2.513)+.05*exp(-q2(ax/.14));
  z+=mix(.07,.15,eta)*exp(-q2((y-arco)/.095))*li((.86-ax)/.25);
  z-=mix(.2,.27,eta)*G((ax-.4)/.25,(y+.005)/.135)+.1*G((ax-.17)/.08,(y+.02)/.12);
  z+=(.15+.02*ch)*G((ax-.42)/.165,(y-.025)/.09);
  z-=.035*ch*exp(-q2((y-.062-.04*(1.-q2((ax-.42)/.2)))/.013))*li((.21-abs(ax-.42))/.05);
  z+=.03*(1.-ch)*exp(-q2((y+.055-.05*q2((ax-.42)/.2)*1.2+.02)/.016))*li((.23-abs(ax-.42))/.05);
  z-=.03*eta*exp(-q2((y-.2+.05*q2((ax-.42)/.2))/.022))*li((.24-abs(ax-.42))/.08);
  float n=clamp((y+.2)/.82,0.,1.), dorso=(.13+mix(.19,.25,eta)*n)*li((y+.3)/.18)*li((.75-y)/.13);
  z+=dorso*exp(-q2(ax/(mix(.07,.085,eta)+.055*n)))+.05*eta*G(ax/.1,(y-.12)/.1);
  z+=.1*G(ax/.12,(y-.61)/.085)+mix(.12,.17,eta)*G((ax-.15)/.065,(y-.63)/.075);
  z-=.14*G((ax-.09)/.05,(y-.735)/.03);
  z+=.13*G((ax-.62)/.2,(y-.3)/.13)-(.03+.16*eta)*G((ax-.56)/.17,(y-.74)/.22);
  float sx=.22+.22*li((y-.62)/.45); z-=.068*eta*exp(-q2((ax-sx)/.035))*li((y-.6)/.08)*li((1.12-y)/.12);
  z-=.03*G(ax/.035,(y-.82)/.07);
  z+=.1*G(ax/.25,(y-.93)/.045)+.11*G(ax/.2,(y-1.055)/.055)-.09*G(ax/.3,(y-.985+mix(.035,-.02,eta)*q2(ax/.25))/.017)-.05*G(ax/.2,(y-1.15)/.045);
  z+=.15*G(ax/.22,(y-1.31)/.12)-.06*G((ax-.86)/.13,(y+.2)/.28);
  return z;
}
// il materiale di ogni punto del volto: sopracciglia, occhi truccati, labbra, segni
float tratti(float x,float y,float ap,float segni,float te,float gu,float m,float m0){
  float ax=abs(x), l=sign(x);
  if(segni>.5&&segni<1.5){
    vec2 w=vec2(x,y+.56); float oc=length(w/vec2(.03+.09*te,.17)); if(oc<1.){ if(te<.02) return m0+6.; float ir=length(w/vec2(.075,.1)); return ir<1.?m0+6.:m0+1.; } if(oc<1.3) return m0+3.;
    for(int i=0;i<3;i++){ float yy=-.7+float(i)*.11+.05*x*x; if(abs(y-yy)<.026*(1.-ax*ax*1.6)&&ax<.6&&ax>.05+.14*te) return m0+5.; }
  }
  float a=(ax-.42)/.215, g=1.-a*a;
  if(ax>.12&&ax<.8){ float u=(ax-.12)/.68, yb=-.29-.13*sin(min(1.,u*1.25)*2.3)+.1*u*u; if(abs(y-yb)<mix(.05,.012,u)) return m0; }
  if(g>0.){
    float su=mix(.062+.04*g,.02-.1*g+.02*a,ap), gi=.052+.04*g; float co=segni>1.5?.04:.022;
    if(y>su&&y<gi&&ap>.12){ vec2 e=vec2(x-l*.42-gu*.07,y+.005); float ir=length(e); if(length(e+vec2(.028,.034))<.016) return m0+5.; if(ir<.042) return m0+3.; if(ir<.088) return m0+2.; return m0+1.; }
    if(abs(y-su)<co*(.6+.5*smoothstep(-1.,1.,a))) return m0+3.; if(segni>.5&&abs(y-gi)<.012+co*.25) return m0+3.;
  }
  if(a>=1.&&a<1.75&&abs(y-.045+.05*(a-1.))<.024*(1.75-a)) return m0+3.;   // la coda dell'occhio
  float q=x/.27; if(abs(q)<1.){ if(segni<1.5) y+=.035*q*q; float k=sqrt(1.-q*q), up=.985-.085*k*(1.-.22*exp(-q*q*40.)), lo=.985+.115*k; if(y>up&&y<lo) return abs(y-.985-.02*q*q)<.009?m0+3.:m0+4.; }
  return m;
}
float rilievo(float b,float a,float f,float t,float v,vec2 p){
  if(b>6.5){ float n=0., w=1.; vec2 s=p*f; for(int i=0;i<5;i++){ float h=1.-abs(2.*ru(s)-1.); n+=h*h*w; w*=.52; s=mat2(1.6,1.2,-1.2,1.6)*s+3.7; } return a*(n-1.1); }   // roccia spaccata
  if(b<1.5) return a*sin(t*f)*sqrt(max(0.,1.-v*v*.8));
  if(b<2.5) return a*(sin(v*f+2.*sin(t*5.+v*2.))+.5*sin(v*f*2.3+t*9.));
  if(b<3.5) return a*(sin((v*1.6+t*1.3)*f+sin(t*7.))+.4*sin((v*2.6-t)*f*1.7));
  if(b<4.5) return a*(ru(p*f)+.5*ru(p*f*2.7)+.25*ru(p*f*6.)-.85);
  if(b<5.5){ vec2 c=vec2(v*f*.5+.5*mod(floor(t*f),2.),t*f), d=fract(c)-.5; float l=length(d); return a*(max(0.,1.-l*2.2)+.5*sin(l*26.-atan(d.y,d.x)*1.)*max(0.,1.-l*2.)); }
  return a*sin(atan(v,t)*f)*length(vec2(t,v));
}
void main(){
  vec2 p=vec2(uBox.x+gl_FragCoord.x/uPx.x*uBox.z, uBox.y+(1.-gl_FragCoord.y/uPx.y)*uBox.w);
  float Z=-9., Q=9., M=0., T=0., top=-9., pix=uBox.z/uPx.x, gr=-1.; vec4 F=vec4(-9.,0.,0.,0.);
  for(int j=0;j<lista.y;j++){
    int e0=lista.x+j, i=int(texelFetch(uG,ivec2(e0&255,e0>>8),0).x+.5);
    vec4 a=texelFetch(uD,ivec2(0,i),0), b=texelFetch(uD,ivec2(1,i),0), c=texelFetch(uD,ivec2(2,i),0), d=texelFetch(uD,ivec2(3,i),0);
    float q,z,t,v,k=max(c.y,1e-4), gi=floor(c.x/64.); c.x-=gi*64.;
    if(gi!=gr){ float cv=clamp(.5-Q/pix,0.,1.); if(cv>0.&&Z>F.x) F=vec4(Z,M,T,max(cv,F.w)); Z=-9.; Q=9.; top=-9.; gr=gi; }
    if(d.y<.5){
      vec2 pa=p-a.xy, ba=b.xy-a.xy; float l=dot(ba,ba); t=l>1e-8?clamp(dot(pa,ba)/l,0.,1.):(a.z+a.w>b.z+b.w?0.:1.);
      float r=mix(a.w,b.w,t); vec2 e=pa-ba*t; float dd=length(e); q=dd-r; if(q>k+.01) continue;
      z=mix(a.z,b.z,t)+(q<0.?sqrt(r*r-dd*dd):-q*2.); v=(ba.x*pa.y-ba.y*pa.x)/(sqrt(l)+1e-5)/max(r,1e-4);
    } else if(d.y<1.5){
      vec2 e=p-a.xy; float cs=cos(b.z), sn=sin(b.z); e=vec2(e.x*cs+e.y*sn,e.y*cs-e.x*sn)/b.xy; float l=length(e); q=(l-1.)*min(b.x,b.y); if(q>k+.01) continue;
      z=a.z+(l<1.?a.w*sqrt(1.-l*l):-q*2.); t=e.y; v=e.x;
    } else {
      vec2 e=p-a.xy; float cs=cos(b.z), sn=sin(b.z), er; e=vec2(e.x*cs+e.y*sn,e.y*cs-e.x*sn)/a.w; if(dot(e,e)>6.) continue;
      float g=b.x; e.x-=g*.85*(1.-e.x*e.x)*(1.-.12*e.y*e.y);   // girato di lato: i tratti scorrono sul volto
      float h=volto(e.x,e.y,d.z,d.w,er); q=(sqrt(er)-1.)*.9*a.w; if(q>k+.01) continue;
      z=a.z+(h>=0.?h*a.w:-q*2.); t=e.y; v=e.x; if(h>=0.&&b.w>.5) c.x=tratti(e.x,e.y,1.-d.z,c.z,d.x,b.y,c.x,b.w);
    }
    if(c.z>.5 && d.y<1.5 && q<0.) z+=rilievo(c.z,c.w,d.x,t,v,p)*smoothstep(0.,.02,-q);
    if(z>top){ top=z; M=c.x; T=t; }
    float h=max(k-abs(Z-z),0.)/k; Z=max(Z,z)+h*h*k*.25;
    h=max(k-abs(Q-q),0.)/k; Q=min(Q,q)-h*h*k*.25;
  }
  float cov=clamp(.5-Q/pix,0.,1.); if(cov>0.&&Z>F.x) F=vec4(Z,M,T,max(cov,F.w)); if(F.w<=0.) discard;
  o=F; gl_FragDepth=clamp(.5-F.x*.2,0.,1.);
}`;
const STA_PV = STA_COMUNE + `
layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec4 a2; uniform vec4 uBox; out vec2 q; flat out vec4 A; flat out vec4 B; flat out vec4 C;
void main(){ q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; q*=1.04; vec2 l=q*a1.xy; float c=cos(a1.w), s=sin(a1.w); vec2 p=a0.xy+vec2(l.x*c-l.y*s,l.x*s+l.y*c);
  A=a0; B=a1; C=a2; gl_Position=vec4((p.x-uBox.x)/uBox.z*2.-1., 1.-(p.y-uBox.y)/uBox.w*2., 0, 1); }`;
const STA_PF = STA_COMUNE + `
in vec2 q; flat in vec4 A; flat in vec4 B; flat in vec4 C; out vec4 o;
void main(){
  float e=length(q), z, t=q.y, T=A.w, an=atan(q.y,q.x);
  if(T<.5){ if(e>1.) discard; z=sqrt(1.-e*e); }
  else if(T<1.5){ float u=(e-.76)/.24; if(abs(u)>1.) discard; z=sqrt(1.-u*u); }
  else if(T<2.5){ float w=sin(3.14159*pow(clamp((q.y+1.)*.5,0.,1.),.72)); if(abs(q.x)>w) discard; float u=q.x/max(w,.01); z=(1.-u*u)*.75+.25*(1.-abs(q.x)*3.>0.?1.-abs(q.x)*3.:0.)-.25*t*t+.06*sin(u*14.); }
  else if(T<3.5){ float r=.74+.26*abs(cos(an*4.+C.y)); if(e>r) discard; float g=e<.3?.55+.45*sqrt(1.-e*e*11.):0.; z=max(g,.75*(1.-e*e)*(.55+.45*abs(cos(an*4.+C.y)))+.22*abs(sin(an*7.+e*9.))); }
  else if(T<4.5){ float y=(q.y+1.)*.5, w=(1.-pow(1.-y,2.2))*sqrt(max(0.,1.-y))*1.35+.02, x=q.x+.28*sin(y*5.+C.y)*(1.-y); if(abs(x)>w) discard; z=1.-abs(x)/w; t=y; }
  else if(T<5.5){ if(e>1.) discard; z=.75*sqrt(1.-e*e)+.3*sin(e*13.-an*1.+C.y); }
  else if(T<6.5){ if(e>1.) discard; float f=cos(mod(an+.3927,.7854)-.3927)*e; z=f<.55?1.:1.-(f-.55)*1.9; }
  else if(T<7.5){ float w=sqrt(max(0.,1.-q.y*q.y)); if(abs(q.x)>w*.95) discard; z=.5+.5*q.y*.9+.2*(1.-abs(q.x)*2.); }
  else { if(max(abs(q.x),abs(q.y))>1.) discard; z=min(1.,(1.-max(abs(q.x),abs(q.y)))*6.); }
  z=A.z+B.z*z; o=vec4(z,C.x,t,1.); gl_FragDepth=clamp(.5-z*.2,0.,1.);
}`;
const STA_LUCE = STA_COMUNE + `
uniform sampler2D uT; uniform vec2 uPx; uniform vec4 uBox; uniform vec4 uMa[32]; uniform vec4 uMb[32]; uniform vec3 uL; uniform vec3 uLc; uniform vec3 uR1; uniform vec3 uR1c; uniform vec3 uR2; uniform vec3 uR2c;
uniform vec3 uAc; uniform vec3 uAg; uniform vec4 uP; uniform vec3 uPc; uniform vec4 uRiv; uniform vec3 uRivc; uniform float uTempo; out vec4 o;
vec4 S(ivec2 p){ ivec2 m=ivec2(uPx)-1; return texelFetch(uT,clamp(p,ivec2(0),m),0); }
void main(){
  ivec2 I=ivec2(gl_FragCoord.xy); vec4 c=S(I); if(c.a<=0.){ o=vec4(0); return; }
  float px=uBox.z/uPx.x, z=c.x; int mi=int(c.y+.5); vec2 P=vec2(uBox.x+gl_FragCoord.x*px, uBox.y+(1.-gl_FragCoord.y/uPx.y)*uBox.w);
  vec4 l=S(I+ivec2(-1,0)), r=S(I+ivec2(1,0)), u=S(I+ivec2(0,1)), d=S(I+ivec2(0,-1));
  float dl=l.a>0.?z-l.x:9., dr=r.a>0.?r.x-z:9., du=u.a>0.?z-u.x:9., dd=d.a>0.?d.x-z:9.;
  // dentro una superficie: media dei due lati; su uno spigolo: il lato più dolce
  float gx=abs(abs(dl)-abs(dr))<px*1.2?(dl+dr)*.5:(abs(dl)<abs(dr)?dl:dr), gy=abs(abs(du)-abs(dd))<px*1.2?(du+dd)*.5:(abs(du)<abs(dd)?du:dd);
  if(abs(gx)>8.) gx=0.; if(abs(gy)>8.) gy=0.;
  vec3 N=normalize(vec3(-gx,-gy,px));   // x a destra, y in giù, z verso chi guarda
  // ombra d'angolo e ombra portata
  float ao=0., j=hs(gl_FragCoord.xy);
  for(int i=0;i<14;i++){ float a=(float(i)+j)*2.399963, rr=.012+.011*float(i); vec2 of=vec2(cos(a),sin(a))*rr/px; vec4 s=S(I+ivec2(of)); if(s.a>0.){ float h=s.x-z-.004; ao+=clamp(h/rr,0.,1.)*smoothstep(.5,.15,h); } }
  ao=clamp(1.-ao*.16,0.,1.);
  float om=1.; vec3 Ld=normalize(uL);
  for(int i=1;i<=16;i++){ float k=(float(i)-.5+j*.6)*.022; vec4 s=S(I+ivec2(vec2(Ld.x,-Ld.y)*k/px)); if(s.a>0.){ float h=s.x-(z+Ld.z*k)-.008; if(h>0.&&h<.5) om=min(om,1.-clamp(h*14.,0.,1.)*(1.-float(i)/20.)); } }
  vec4 A=uMa[mi], B=uMb[mi]; vec3 al=A.rgb; float me=A.a, lu=fract(B.a), em=floor(B.a)/8.;
  float nl=dot(N,Ld), wr=mix(.3,0.,me), di=max(0.,(nl+wr)/(1.+wr))*om; vec3 R=reflect(vec3(0,0,-1),N);
  vec3 col=al*(mix(uAg,uAc,.5-.5*N.y)*ao*(1.-me*.6)+uLc*di*(1.-me*.55));
  col+=al*al*(1.-me)*uLc*smoothstep(.35,0.,abs(nl-.05))*.16*om;   // la luce che passa appena sotto la pelle
  float sp=pow(max(0.,dot(R,Ld)),mix(6.,70.,lu))*lu*om; col+=mix(vec3(1),al,me)*uLc*sp*mix(.55,1.6,me);
  float h=-R.y; vec3 en=uAc*smoothstep(-.1,.9,h)*1.6+uLc*(smoothstep(.3,.5,h)*smoothstep(.85,.6,h)*.9)+uAg*smoothstep(.1,-.8,h)*1.6+vec3(1.,.8,.55)*smoothstep(.12,.0,abs(h+.12+R.x*.2))*.35; col=mix(col,col*.45,me); col+=al*me*(en*en*1.5+en*.35)*mix(.25,1.,ao*om*.5+.5);
  float fr=pow(1.-clamp(N.z,0.,1.),2.4); vec2 nn=N.xy/(length(N.xy)+1e-4);
  col+=(uR1c*smoothstep(-.1,.9,dot(nn,normalize(uR1.xy)))+uR2c*smoothstep(-.1,.9,dot(nn,normalize(uR2.xy))))*fr*mix(vec3(.75),al*1.5,me*.6)*mix(.5,1.,ao);
  vec3 pl=uP.xyz-vec3(P,z); float pd=length(pl); pl/=pd; float pa=uP.w/(1.+pd*pd*9.); col+=al*uPc*pa*max(0.,dot(N,pl))*ao+uPc*pa*pow(max(0.,dot(R,pl)),24.)*lu*.8;
  col=mix(col,B.rgb*(.55+.6*max(0.,N.z))*em*2.,clamp(em,0.,1.)*.85);
  col=1.-exp(-col*1.25); col=pow(col,vec3(.4545));
  float al2=c.a;
  if(uRiv.x<1.){   // la figura nasce dalla luce: sale dal basso (o dal centro) con un orlo acceso
    float yn=uRiv.y>.5?length((P-vec2(uBox.x+uBox.z*.5,uBox.y+uBox.w*.5))/uBox.zw*2.)*.75:1.-(P.y-uBox.y)/uBox.w, f=yn+(ru(P*9.)*.6+ru(P*27.)*.4-.5)*.34, so=uRiv.x*1.5-.2, e=so-f;
    al2*=smoothstep(0.,.02,e); col=mix(col,uRivc*1.4,smoothstep(.13,0.,e)); }
  o=vec4(col*al2,al2);
}`;
function staAvvia() {
  if (STA.gl || STA.rotto) return STA.gl;
  try {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const gl = c.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, depth: false });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('la scheda grafica non basta');
    const pr = (v, f, nomi) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; nomi.forEach(n => { u[n] = gl.getUniformLocation(p, n); }); return { p, u }; };
    STA.creta = pr(STA_CV, STA_CRETA, ['uD', 'uG', 'uBox', 'uPx']); STA.pez = pr(STA_PV, STA_PF, ['uBox']);
    STA.luce = pr(STA_V, STA_LUCE, ['uT', 'uPx', 'uBox', 'uMa', 'uMb', 'uL', 'uLc', 'uR1', 'uR1c', 'uR2', 'uR2c', 'uAc', 'uAg', 'uP', 'uPc', 'uRiv', 'uRivc', 'uTempo']);
    STA.dati = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, STA.dati); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 4, FIG_FORME); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    STA.griglia = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, STA.griglia); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32F, 256, STA_RIGHE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    STA.vuoto = gl.createVertexArray(); STA.vao = gl.createVertexArray(); STA.buf = gl.createBuffer(); gl.bindVertexArray(STA.vao); gl.bindBuffer(gl.ARRAY_BUFFER, STA.buf); gl.bufferData(gl.ARRAY_BUFFER, 48 * FIG_PEZZI, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, 16 * i); gl.vertexAttribDivisor(i, 1); }
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); STA.gl = null; STA.W = 0; });
    STA.c = c; STA.gl = gl;
  } catch (e) { STA.rotto = true; errori.push('statue: ' + e.message); }
  return STA.gl;
}
function staMisura(W, H) {
  const gl = STA.gl; if (W <= STA.W && H <= STA.H) return;
  W = Math.max(W, STA.W); H = Math.max(H, STA.H); STA.W = STA.c.width = W; STA.H = STA.c.height = H;
  if (STA.tex) { gl.deleteTexture(STA.tex); gl.deleteRenderbuffer(STA.prof); gl.deleteFramebuffer(STA.fb); }
  STA.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, STA.tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, W, H); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  STA.prof = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, STA.prof); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H);
  STA.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, STA.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, STA.tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, STA.prof);
}
// da tinta, saturazione, luce (0-360, 0-100, 0-100) ai tre numeri di luce per la scheda grafica
function staRgb(h, s, l, f = 1) { s /= 100; l /= 100; const a = s * Math.min(l, 1 - l), q = n => { const k = (n + (((h % 360) + 360) % 360) / 30) % 12; return Math.pow(Math.max(0, l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))), 2.2) * f; }; return [q(0), q(8), q(4)]; }
// un materiale: colore, metallo 0-1, lucido 0-1, luce propria 0-4 (hl = la sua tinta)
function staMat(h, s, l, metallo = 0, lucido = 0.3, acceso = 0, hl = h, ll = 60) { return { a: [...staRgb(h, s, l), metallo], b: [...staRgb(hl, 95, ll), Math.round(clamp(acceso, 0, 4) * 8) + clamp(lucido, 0, 0.98)] }; }
// disegna la figura F sul foglio g: (x, y) è dove cade l'origine della figura, sc i pixel per unità, box [x0, y0, larghezza, altezza] in unità
function statua(g, F, o) {
  const gl = staAvvia(); if (!gl) return false;
  let [bx, by, bw, bh] = o.box, { x, y, sc, a = 1 } = o; if (a <= 0.004 || (o.rivela ?? 1) <= 0) return true;
  // solo la parte che si vede sul foglio
  const m = g.getTransform(), kx = Math.hypot(m.a, m.b) || 1;
  if (Math.abs(m.b) < 1e-6 && Math.abs(m.c) < 1e-6) { const X = v => (v - m.e) / m.a, Y = v => (v - m.f) / m.d, vx0 = (Math.min(X(0), X(g.canvas.width)) - x) / sc, vx1 = (Math.max(X(0), X(g.canvas.width)) - x) / sc, vy0 = (Math.min(Y(0), Y(g.canvas.height)) - y) / sc, vy1 = (Math.max(Y(0), Y(g.canvas.height)) - y) / sc, x1 = Math.min(bx + bw, vx1 + 0.02), y1 = Math.min(by + bh, vy1 + 0.02); bx = Math.max(bx, vx0 - 0.02); by = Math.max(by, vy0 - 0.02); bw = x1 - bx; bh = y1 - by; if (bw <= 0.001 || bh <= 0.001) return true; }
  let k = sc * kx * (o.qualita || 1.1); const tetto = o.punti || 1.3e6; k = Math.min(k, Math.sqrt(tetto / (bw * bh)), 2300 / bw, 2300 / bh);
  const W = Math.max(2, Math.ceil(bw * k)), H = Math.max(2, Math.ceil(bh * k)); bw = W / k; bh = H / k;
  staMisura(W, H);
  gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.bindFramebuffer(gl.FRAMEBUFFER, STA.fb); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  if (F.n) { const P = STA.creta; gl.useProgram(P.p); gl.bindVertexArray(STA.vuoto); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, STA.dati); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 4, F.n, gl.RGBA, gl.FLOAT, F.c, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, STA.griglia); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, staRiquadri(F, bx, by, bw, bh), gl.RED, gl.FLOAT, staElenco, 0); gl.uniform1i(P.u.uD, 0); gl.uniform1i(P.u.uG, 1); gl.uniform4f(P.u.uBox, bx, by, bw, bh); gl.uniform2f(P.u.uPx, W, H); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, STA_Q * STA_Q); }
  if (F.m) { const P = STA.pez; gl.useProgram(P.p); gl.bindVertexArray(STA.vao); gl.bindBuffer(gl.ARRAY_BUFFER, STA.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, F.p, 0, F.m * 12); gl.uniform4f(P.u.uBox, bx, by, bw, bh); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, F.m); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(STA.vuoto);
  const P = STA.luce, u = P.u, ma = new Float32Array(128), mb = new Float32Array(128); gl.useProgram(P.p); o.mat.forEach((q, i) => { ma.set(q.a, i * 4); mb.set(q.b, i * 4); });
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, STA.tex); gl.uniform1i(u.uT, 0); gl.uniform2f(u.uPx, W, H); gl.uniform4f(u.uBox, bx, by, bw, bh); gl.uniform4fv(u.uMa, ma); gl.uniform4fv(u.uMb, mb);
  const v3 = (n, v) => gl.uniform3f(u[n], v[0], v[1], v[2]);
  v3('uL', o.luce || [-0.5, -0.7, 0.6]); v3('uLc', o.luceC || [2.2, 2.0, 1.8]); v3('uR1', o.lato1 || [-1, -0.2, 0]); v3('uR1c', o.lato1C || [0.1, 1.4, 2.0]); v3('uR2', o.lato2 || [1, 0.1, 0]); v3('uR2c', o.lato2C || [2.0, 0.2, 1.6]);
  v3('uAc', o.cielo || [0.16, 0.18, 0.4]); v3('uAg', o.terra || [0.2, 0.07, 0.16]); const p = o.punto || [0, 0, 1, 0]; gl.uniform4f(u.uP, p[0], p[1], p[2], p[3]); v3('uPc', o.puntoC || [1, 1, 1]);
  gl.uniform4f(u.uRiv, o.rivela ?? 1, o.dalCentro ? 1 : 0, 0, 0); v3('uRivc', o.rivelaC || [1, 0.8, 0.4]); gl.uniform1f(u.uTempo, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
  const ga = g.globalAlpha; g.globalAlpha = ga * a; g.imageSmoothingQuality = 'high'; g.drawImage(STA.c, 0, STA.H - H, W, H, x + bx * sc, y + by * sc, bw * sc, bh * sc);
  if (o.riflesso) { const [yr, fo, sch] = o.riflesso; g.save(); g.beginPath(); g.rect(x + bx * sc - 9, yr, bw * sc + 18, 4e3); g.clip(); g.translate(0, yr); g.scale(1, -sch); g.globalAlpha = ga * a * fo; g.drawImage(STA.c, 0, STA.H - H, W, H, x + bx * sc, y + by * sc - yr, bw * sc, bh * sc); g.restore(); }
  g.globalAlpha = ga;
  return true;
}

// ---------------- pezzi pronti per le figure ----------------
const figTra = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// punti lungo una curva morbida che passa vicino ai punti dati (Catmull-Rom); ogni punto ha quanti numeri si vuole
function figCurva(p, n) {
  const o = [], m = p.length - 1;
  for (let i = 0; i <= n; i++) { const u = i / n * m, k = Math.min(m - 1, Math.floor(u)), t = u - k, A = p[Math.max(0, k - 1)], B = p[k], C = p[k + 1], D = p[Math.min(m, k + 2)]; o.push(B.map((b, j) => 0.5 * (2 * b + (C[j] - A[j]) * t + (2 * A[j] - 5 * b + 4 * C[j] - D[j]) * t * t + (3 * b - A[j] - 3 * C[j] + D[j]) * t * t * t))); }
  return o;
}
// una collana appoggiata alla figura: da (x1,y1) a (x2,y2) scendendo di «giu»; fa(x, y, z, i, n, angolo) mette ogni pezzo
function figCollana(F, x1, y1, x2, y2, giu, n, fa, sotto = 0) {
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = lerp(x1, x2, u), y = lerp(y1, y2, u) + giu * (1 - Math.pow(Math.abs(2 * u - 1), 2.3)), z = F.z(x, y, 0, sotto || F.n); if (z > -5) fa(x, y, z, i, n, Math.atan2(giu * -4.6 * Math.sign(2 * u - 1) * Math.pow(Math.abs(2 * u - 1), 1.3), x2 - x1)); }
}
// una mano: palmo, quattro dita e pollice. (x,y,z) il polso, a la direzione delle dita nel piano, apre 0 pugno - 1 aperta; m specchio
function figMano(F, x, y, z, s, a, apre, mat, m = 1, oro = 1) {
  const c = Math.cos(a), n = Math.sin(a), P = (u, v, w) => [x + (u * c - v * m * n) * s, y + (u * n + v * m * c) * s, z + w * s];
  const p = P(0.5, 0, 0.04); F.ovale(p[0], p[1], p[2], 0.56 * s, 0.4 * s, 0.22 * s, mat, a, 0.05 * s + 0.01);
  for (let i = 0; i < 4; i++) {
    const v = (i - 1.5) * 0.21, l = [0.82, 0.98, 0.92, 0.72][i], A = P(0.85, v, 0.06), q = 1 - apre, B = P(0.85 + l * 0.5 * (1 - q * 0.55), v * (1 + 0.12 * apre), 0.08 + q * 0.42), C = P(0.85 + l * (1 - q * 1.25), v * (1 + 0.2 * apre), 0.06 + q * 0.5);
    F.arto(...A, 0.115 * s, ...B, 0.1 * s, mat, 0.02 * s); F.arto(...B, 0.1 * s, ...C, 0.078 * s, mat, 0.015 * s);
    if (oro && i % 2) { const d = figTra(A, B, 0.45); F.pezzo(PZ.anello, d[0], d[1], d[2] + 0.02 * s, 0.07 * s, 0.14 * s, 0.13 * s, a, 1); }
  }
  const T = P(0.25, -0.36, 0.1), U = P(0.62, -0.62 - 0.1 * apre, 0.18 + 0.2 * (1 - apre)), W = P(0.95, -0.6 * (0.6 + 0.5 * apre), 0.22 + 0.35 * (1 - apre));
  F.arto(...T, 0.16 * s, ...U, 0.12 * s, mat, 0.05 * s); F.arto(...U, 0.12 * s, ...W, 0.085 * s, mat, 0.015 * s);
  return P;
}
// bracciali: giri di perle d'oro attorno a un arto nel punto u (0-1)
function figBracciale(F, A, B, u, r, mat = 1, gemma = 6, sp = 0.2) {
  const p = figTra(A, B, u), a = Math.atan2(B[1] - A[1], B[0] - A[0]), nx = -Math.sin(a), ny = Math.cos(a);
  for (const d of [-1, 0, 1]) for (let i = -5; i <= 5; i++) { const t = i / 5.2, q = Math.sqrt(1 - t * t); F.perla(p[0] + nx * t * r * 1.06 + Math.cos(a) * d * r * sp, p[1] + ny * t * r * 1.06 + Math.sin(a) * d * r * sp, p[2] + q * r * 1.02, r * (d ? 0.1 : 0.15), d ? mat : (i % 2 ? mat : gemma)); }
}
// il trono di loto: file di petali attorno a un'ellisse; apre 0 bocciolo - 1 aperto
function figLoto(F, x, y, z, rx, rz, quanti, apre, mat, mat2, file = 3, lun = 0.3) {
  for (let f = 0; f < file; f++) for (let i = 0; i < quanti; i++) {
    const a = (i + (f % 2) * 0.5) / quanti * TAU, c = Math.cos(a), n = Math.sin(a); if (n < -0.35) continue;
    const giu = lerp(-1, [0.5, 0.05, -0.55][f % 3], apre), l = lun * (1 - 0.12 * f), px = x + c * rx * (1 + 0.1 * (2 - f) * apre), pz = z + n * rz * (1 + 0.1 * (2 - f) * apre);
    // il petalo guarda in fuori: di lato si vede di sbieco, davanti di faccia
    const rot = c * lerp(-0.85, giu > 0 ? -1.15 : 1.1, apre), w = l * 0.42 * Math.sqrt(0.35 + 0.65 * n * n), ch = (1 - apre) * 0.5;
    F.pezzo(PZ.petalo, px + c * l * 0.42 * apre - c * ch * l * 0.7, y + giu * l * (0.62 + ch * 0.25 * f), pz + n * 0.07, w * (1 + ch * 0.5), l * 0.62 * (0.75 + 0.25 * Math.abs(giu)), 0.07 + 0.05 * n, giu > 0 ? rot : Math.PI + rot * -1 + Math.PI, f % 2 ? mat2 : mat, i);
  }
}
// una figura ferma, scolpita una volta sola su una tela (monti, porte, rilievi): poi si ristampa con drawImage
function statuaTela(F, o, px) { const c = document.createElement('canvas'), [x, y, w, h] = o.box; c.width = Math.ceil(w * px); c.height = Math.ceil(h * px); statua(c.getContext('2d'), F, { ...o, x: -x * px, y: -y * px, sc: px, qualita: o.qualita || 1.6 }); return c; }
