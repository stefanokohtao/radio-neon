// Radio Neon · visual dei miti: La fenice, Il labirinto del Minotauro (13/12/2026)
// Due storie in atti (vedi «STORIE» in motore.js). Tutto sta dentro una funzione che parte da sola,
// così i nomi di questo file non si scontrano con quelli degli altri file di visual/.
// Dal 16/12/2026 le storie sono in 7 atti (circa 100 secondi): ognuna ha due atti nuovi, vedi «copione» qui sotto.
'use strict';
(() => {

// ---------------- attrezzi di questo file ----------------
// valori che cambiano lungo la storia: chiavi [[secondo, a, b, …], …] → [a, b, …]; passaggi morbidi (o dritti con lin)
function curva(k, t, lin = false) {
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
    const a = k[i - 1], b = k[i], u = (t - a[0]) / (b[0] - a[0]), m = lin ? u : liscio(u);
    return a.slice(1).map((x, j) => x + (b[j + 1] - x) * m);
  }
  return k[k.length - 1].slice(1);
}
// 0 prima di a, 1 tra a e b, 0 dopo b, con bordi morbidi di f secondi (come peso(), ma per un secondo qualsiasi)
const finestra = (t, a, b, f = 2) => liscio((t - a + f / 2) / f) * liscio((b + f / 2 - t) / f);
const morbido = (t, a, b) => liscio((t - a) / (b - a));
// Le storie allungate (16/12/2026): ogni scena ha un «copione», cioè il tempo delle sue tabelle e dei suoi movimenti di sempre.
// Una tabella [[secondo della storia, secondo del copione], …] dice a che punto del copione si è: negli atti di sempre il
// copione scorre (un po' più piano), negli atti nuovi sta fermo e sopra ci si disegna il resto. Così gli atti vecchi restano
// com'erano. Nelle scene «ts» è il tempo del copione e «tn» quello vero della storia (s.ts).
const copione = (k, t) => curva(k, t, true)[0];
// una spezzata di punti [x, y]; con «fino» < 1 solo la prima parte. Rende la punta (dove arriva il tratto)
function spezzata(p, pts, fino = 1) {
  const n = pts.length - 1, f = clamp(fino, 0, 1) * n, k = Math.floor(f);
  if (f <= 0) return null;
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= k; i++) p.lineTo(pts[i][0], pts[i][1]);
  if (k < n && f > k) { const a = pts[k], b = pts[k + 1], u = f - k, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u); p.lineTo(x, y); return [x, y]; }
  return pts[k];
}

// =====================================================================================================
// LA FENICE · il nido di braci, la fiamma, la nascita dal fuoco, il volo all'alba, il canto al sole (che risponde con una
// ruota di petali e raggi), il tramonto e il nido di mirra e cannella che la fenice si prepara, poi cenere e un uovo nuovo.
// Il mondo: il nido sta in (0, 0) in cima a una rupe; l'unità è il lato corto della tela (a ingrandimento 1).
// =====================================================================================================
const FEN_CAMERA = [   // secondo, centro x, centro y, ingrandimento
  [0, 0, -0.1, 1.05], [10, 0, -0.13, 1.6], [12.5, 0, -0.18, 1.5], [21, 0, -0.4, 1.06], [33, 0, -0.5, 0.98],
  [37, 0, -0.6, 0.68], [45, 0, -0.6, 0.68], [48.5, 0, -0.5, 0.92], [53, 0, -0.17, 1.3], [58, 0, -0.11, 1.12]];
const FEN_FIAMMA = [[0, 0.04], [10, 0.07], [12.5, 0.14], [19, 0.78], [22, 0.92], [26, 0.82], [30, 0.4], [34, 0.26], [38, 0.15], [47, 0.18], [49.5, 0.1], [51, 0.05], [58, 0.04]];
const FEN_CIELO = [   // secondo, poi alto / mezzo / orizzonte come tinta, saturazione, luce
  [0, 255, 60, 3, 265, 55, 6, 285, 45, 11],
  [12, 255, 60, 3, 270, 55, 7, 300, 50, 12],
  [22, 258, 60, 4, 290, 55, 9, 350, 65, 17],
  [34, 250, 55, 6, 300, 50, 14, 368, 80, 26],
  [41, 232, 55, 15, 318, 55, 30, 392, 95, 52],
  [46, 236, 55, 13, 325, 55, 27, 388, 95, 48],
  [52, 255, 60, 5, 290, 55, 10, 360, 65, 18],
  [58, 255, 60, 3, 265, 55, 6, 285, 45, 11]];
const FEN_SCOPPIO = 49.5;   // il secondo (del copione) in cui la fenice diventa scintille
// la storia in 7 atti: tra il volo e la cenere il copione si ferma a 47 per i due atti nuovi (il canto al sole, il nido di mirra)
const FEN_TEMPO = [[0, 0], [13, 11], [26, 22], [40, 34], [55, 47], [85, 47], [99, 58]];
const fenT = tn => copione(FEN_TEMPO, tn);
const FEN_CANTO = 55, FEN_MIRRA = 70, FEN_ROGO = 85;   // quando cominciano il canto, il nido di mirra e il rogo (secondi veri)

// dove sta la fenice (mondo) secondo il copione: sale dal fuoco, vola in un grande otto, torna sopra il nido
function fenVolo(ts) {
  if (ts < 34) return [0, lerp(-0.2, -0.55, liscio((ts - 23) / 7))];
  if (ts < 47) { const u = (ts - 34) / 13, e = liscio(u * 5) * liscio((1 - u) * 5); return [0.95 * Math.sin(u * TAU) * e, -0.55 - 0.28 * Math.sin(u * TAU * 2) * e]; }
  return [0, -0.55 - 0.07 * liscio((ts - 47) / 2.4)];
}
// dove sta davvero (secondi veri): in più si sposta di lato per cantare al sole e scende a spirale sul nido a portare i rami
function fenDove(tn) {
  const [x0, y0] = fenVolo(fenT(tn));
  const c = morbido(tn, FEN_CANTO, FEN_CANTO + 3.5) * (1 - morbido(tn, FEN_MIRRA - 1, FEN_MIRRA + 2.5));
  let x = x0 + 0.34 * c, y = y0 - 0.06 * c + 0.02 * c * Math.sin(tn * 1.3);
  const u = (tn - FEN_MIRRA) / (FEN_ROGO - FEN_MIRRA);
  if (u > 0 && u < 1) {
    const q = liscio(u / 0.6), R = 0.6 * Math.pow(Math.sin(Math.PI * Math.min(1, u / 0.6)), 0.8), th = q * 2.25 * TAU;
    x += Math.sin(th) * R; y += 0.1 * q * (1 - morbido(u, 0.82, 1)) + Math.cos(th) * R * 0.1;
  }
  return [x, y];
}

// Velocità (19/12/2026): sul Mac le passate larghe di neon() (alone a 7 e 3 volte lo spessore) sono la parte più cara di
// ogni linea. Per i disegni che stanno fermi nel mondo (il nido, i rami già posati del rogo) gli aloni si preparano una volta
// su una tela e si ristampano; la passata di colore resta vettoriale, così il tratto resta nitido. La tela si rifà quando
// cambia il disegno o quando l'ingrandimento si sposta di più del 3% (gli aloni allora sono larghi ±3%: non si vede).
const FEN_STAMPI = new Map();
function fenStampo(nome, chiave, k, box, w, prepara) {
  let c = FEN_STAMPI.get(nome);
  if (c && c.chiave === chiave && Math.abs(k / c.k - 1) <= 0.03) return c;
  const pad = 4 * w, x0 = box[0] - pad, y0 = box[1] - pad, L = Math.ceil((box[2] + pad - x0) * k), A = Math.ceil((box[3] + pad - y0) * k);
  if (!(L >= 1 && A >= 1) || L * A > 8e6) return null;
  const cnv = c ? c.cnv : document.createElement('canvas');
  cnv.width = L; cnv.height = A;   // così è anche vuota
  const x = cnv.getContext('2d');
  x.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); prepara(x); x.setTransform(1, 0, 0, 1, 0, 0);
  c = { chiave, k, cnv, x0, y0, lw: L / k, la: A / k }; FEN_STAMPI.set(nome, c);
  return c;
}
// le due passate larghe di neon() (le stesse, con forza F)
function fenAloni(x, p, col, w, F) {
  const op = x.globalCompositeOperation;
  x.globalCompositeOperation = 'lighter'; x.strokeStyle = col;
  x.globalAlpha = Math.min(1, 0.09 * F); x.lineWidth = w * 7; x.stroke(p);
  x.globalAlpha = Math.min(1, 0.22 * F); x.lineWidth = w * 3; x.stroke(p);
  x.globalAlpha = 1; x.globalCompositeOperation = op;
}
// la passata di colore (e l'anima) di neon()
function fenNucleo(g, p, col, w, forza, anima) {
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
  g.globalAlpha = Math.min(1, 0.85 * forza); g.lineWidth = w; g.stroke(p);
  if (anima) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.globalAlpha = Math.min(1, 0.55 * forza); g.lineWidth = w * 0.4; g.stroke(p); }
  g.globalAlpha = 1; g.globalCompositeOperation = op;
}
// come neon(), ma con gli aloni presi dalla tela «nome» (preparata con forza F: va data la forza più alta possibile)
function fenNeonFisso(g, nome, chiave, p, col, w, forza, F, k, box, anima = false) {
  if (forza <= 0.01) return;
  const c = fenStampo(nome, chiave + '|' + Math.round(w * k * 1000), k, box, w, x => fenAloni(x, p, col, w, F));
  if (!c) { neon(g, p, col, w, forza, anima); return; }
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, forza / F);
  g.drawImage(c.cnv, c.x0, c.y0, c.lw, c.la);
  g.globalAlpha = 1; g.globalCompositeOperation = op;
  fenNucleo(g, p, col, w, forza, anima);
}
const FEN_NIDO_BOX = [-0.47, -0.16, 0.47, 0.24];   // dove stanno i rametti e la conca del nido (mondo)
// colori CSS hsl → [r, g, b] 0…255 (per unire il tramonto alla sfumatura del cielo)
function fenRgb(h, s, l) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return [f(0), f(8), f(4)];
}

let FEN = null;   // disegni fissi (nido, rupe, monti): fatti una volta sola
function fenFissi() {
  if (FEN) return FEN;
  const r = caso(31), dietro = new Path2D(), davanti = new Path2D(), braci = [];
  for (let i = 0; i < 30; i++) {   // rametti dell'orlo di dietro
    const a = Math.PI + r() * Math.PI, x = Math.cos(a) * 0.3, y = Math.sin(a) * 0.07, d = 0.05 + r() * 0.08, an = (r() - 0.5) * 0.5 + x * 0.6;
    dietro.moveTo(x - Math.cos(an) * d, y - Math.sin(an) * d); dietro.quadraticCurveTo(x, y - 0.012, x + Math.cos(an) * d, y + Math.sin(an) * d);
  }
  for (let i = 0; i < 64; i++) {   // rametti intrecciati della conca, davanti
    const x = (r() * 2 - 1) * 0.29, lim = Math.sqrt(Math.max(0, 1 - (x / 0.31) ** 2)), y = lerp(0.06 * lim, 0.13 * lim, r());
    const d = 0.04 + r() * 0.09, an = (r() - 0.5) * 0.9;
    davanti.moveTo(x - Math.cos(an) * d, y - Math.sin(an) * d); davanti.quadraticCurveTo(x, y + 0.014, x + Math.cos(an) * d, y + Math.sin(an) * d);
  }
  for (let i = 0; i < 12; i++) { const l = i % 2 ? 1 : -1, y = 0.01 + r() * 0.08; davanti.moveTo(l * 0.25, y); davanti.lineTo(l * (0.34 + r() * 0.09), y - 0.04 + r() * 0.06); }
  for (let i = 0; i < 28; i++) { const a = r() * TAU, k = Math.sqrt(r()); braci.push([Math.cos(a) * 0.25 * k, Math.sin(a) * 0.05 * k + 0.005, r()]); }
  const conca = new Path2D(); conca.ellipse(0, 0, 0.31, 0.14, 0, Math.PI, 0, true); conca.ellipse(0, 0, 0.31, 0.07, 0, 0, Math.PI, false); conca.closePath();
  const cavo = new Path2D(); cavo.ellipse(0, 0, 0.31, 0.07, 0, 0, TAU);
  const rupe = new Path2D();
  [[-0.52, 0.1], [-0.38, 0.06], [-0.22, 0.1], [0, 0.085], [0.2, 0.11], [0.36, 0.06], [0.5, 0.09], [0.6, 0.24], [0.66, 0.3], [0.74, 0.55], [0.86, 0.8], [1.05, 1.8],
    [-1.0, 1.8], [-0.82, 0.75], [-0.7, 0.5], [-0.62, 0.34], [-0.58, 0.2]].forEach(([x, y], i) => i ? rupe.lineTo(x, y) : rupe.moveTo(x, y));
  rupe.closePath();
  const crepe = new Path2D();
  for (const c of [[-0.3, 0.12, -0.36, 0.3, -0.3, 0.5], [0.3, 0.12, 0.42, 0.28, 0.5, 0.6], [0.05, 0.1, 0, 0.3, 0.1, 0.55], [-0.55, 0.28, -0.45, 0.45, -0.5, 0.7]]) { crepe.moveTo(c[0], c[1]); crepe.lineTo(c[2], c[3]); crepe.lineTo(c[4], c[5]); }
  const monte = f => {
    const pieno = new Path2D(), cresta = new Path2D();
    for (let x = -4.5, i = 0; x <= 4.5; x += 0.04, i++) { const y = f(x); if (i) { pieno.lineTo(x, y); cresta.lineTo(x, y); } else { pieno.moveTo(x, y); cresta.moveTo(x, y); } }
    pieno.lineTo(4.5, 3); pieno.lineTo(-4.5, 3); pieno.closePath();
    return { pieno, cresta };
  };
  const lontani = monte(x => 0.09 - 0.24 * Math.pow(rumore(x * 1.1 + 10, 2.5), 1.7) - 0.05 * rumore(x * 4.3, 7));
  const colline = monte(x => 0.26 - 0.13 * Math.pow(rumore(x * 1.7 + 40, 9.2), 1.4) - 0.025 * rumore(x * 6, 3));
  FEN = { dietro, davanti, braci, conca, cavo, rupe, crepe, lontani, colline };
  return FEN;
}

// una piuma di fiamma: dalla base verso (dx,dy), lunga «lun», larga «lar»; la punta ondeggia di «onda»
function fiammaPiuma(p, bx, by, dx, dy, lun, lar, onda) {
  const nx = -dy, ny = dx, tx = bx + dx * lun + nx * onda, ty = by + dy * lun + ny * onda;
  const mx = bx + dx * lun * 0.55 - nx * onda * 0.4, my = by + dy * lun * 0.55 - ny * onda * 0.4;
  p.moveTo(bx + nx * lar * 0.35, by + ny * lar * 0.35);
  p.quadraticCurveTo(mx + nx * lar, my + ny * lar, tx, ty);
  p.quadraticCurveTo(mx - nx * lar * 0.7, my - ny * lar * 0.7, bx - nx * lar * 0.35, by - ny * lar * 0.35);
  p.closePath();
}

// lingue di fuoco che salgono da (0, base): due sfumature in tutto (fuori e anima)
function fenFiamme(g, H, s, base, larg, w) {
  if (H < 0.01) return;
  const fuori = new Path2D(), anima = new Path2D(), t = s.t;
  for (let i = 0; i < 13; i++) {
    const u = i / 12, centro = 1 - Math.abs(u - 0.5) * 2, bx = (u - 0.5) * 0.42 * larg * (0.6 + Math.min(1, H * 1.5) * 0.4);
    const h = H * (0.35 + 0.65 * centro) * (0.7 + 0.5 * rumore(i * 1.7, t * 2.2)), sw = (rumore(i * 3.1, t * 1.6) - 0.5) * h * 0.7, lw = (0.03 + 0.035 * centro) * larg * (0.8 + 0.4 * hash(i * 5.1));
    const ric = (rumore(i * 2.3 + 9, t * 3.1) - 0.5) * h * 0.25;   // la punta che si arriccia
    fuori.moveTo(bx - lw, base);
    fuori.bezierCurveTo(bx - lw * 1.7, base - h * 0.3, bx + sw * 0.4 - lw * 0.9 + ric, base - h * 0.62, bx + sw, base - h);
    fuori.bezierCurveTo(bx + sw * 0.4 + lw * 0.5 - ric, base - h * 0.55, bx + lw * 1.6, base - h * 0.28, bx + lw, base);
    fuori.closePath();
    if (i % 3 === 1) {   // l'anima chiara: poche lingue larghe al centro
      const h2 = h * 0.6, l2 = lw * 1.6 * (0.5 + centro);
      anima.moveTo(bx - l2, base); anima.bezierCurveTo(bx - l2 * 1.3, base - h2 * 0.35, bx + sw * 0.3 - l2 * 0.4, base - h2 * 0.7, bx + sw * 0.5, base - h2); anima.bezierCurveTo(bx + sw * 0.3 + l2 * 0.4, base - h2 * 0.7, bx + l2 * 1.3, base - h2 * 0.35, bx + l2, base); anima.closePath();
    }
  }
  const letto = 0.2 * larg * (0.6 + Math.min(1, H * 1.5) * 0.4);   // il letto di fuoco che unisce le basi
  fuori.moveTo(letto, base); fuori.ellipse(0, base, letto, Math.min(0.12, H * 0.25) + 0.02, 0, 0, TAU);
  g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(0, base, 0, base - H * 1.05);
  gr.addColorStop(0, 'rgba(255,236,170,.85)'); gr.addColorStop(0.25, 'rgba(255,140,40,.7)'); gr.addColorStop(0.6, 'rgba(235,40,40,.42)'); gr.addColorStop(1, 'rgba(140,0,80,0)');
  g.fillStyle = gr; g.fill(fuori);
  const gc = g.createLinearGradient(0, base, 0, base - H * 0.6);
  gc.addColorStop(0, 'rgba(255,255,235,.95)'); gc.addColorStop(0.5, 'rgba(255,220,90,.6)'); gc.addColorStop(1, 'rgba(255,160,40,0)');
  g.fillStyle = gc; g.fill(anima);
  luce(g, 0, base - H * 0.4, H * 1.1 + 0.15, 24, 0.35 + s.colpo * 0.2);
  g.globalCompositeOperation = 'source-over';
  neon(g, fuori, hsl(18, 100, 55), w * 0.6, 0.25 + s.alti * 0.4, false);
}

// l'uovo luminoso nel nido; «crepa» apre le crepe da cui uscirà il fuoco
function fenUovo(g, s, a, crepa, w) {
  const y = -0.045, rx = 0.06, ry = 0.08, pul = 1 + s.bassi * 0.08 + s.colpo * 0.05;
  g.globalCompositeOperation = 'lighter';
  luce(g, 0, y, 0.3 * pul + crepa * 0.25, 38, 0.55 * a);
  g.globalCompositeOperation = 'source-over';
  const gr = g.createRadialGradient(-rx * 0.3, y - ry * 0.35, 0, 0, y, ry * 1.05);
  gr.addColorStop(0, hsl(52, 100, 93, a)); gr.addColorStop(0.45, hsl(38, 100, 62, a)); gr.addColorStop(1, hsl(14, 100, 32, a));
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, y, rx * pul, ry * pul, 0, 0, TAU); g.fill();
  const segni = new Path2D();
  spirale(segni, 0, y, 0.006, 0.042, 2.2, s.t * 0.6, 1);
  for (let i = 0; i < 6; i++) { const an = i * TAU / 6 - s.t * 0.3; segni.moveTo(Math.cos(an) * 0.047, y + Math.sin(an) * 0.062); segni.lineTo(Math.cos(an) * 0.056, y + Math.sin(an) * 0.074); }
  neon(g, segni, hsl(20, 100, 55), w * 0.6, a * (0.5 + s.medi * 0.5), false);
  if (crepa > 0.01) {
    const cr = new Path2D(); cr.moveTo(-rx * 0.95, y - 0.005);
    for (let i = 1; i <= 8; i++) cr.lineTo(-rx + i * rx * 0.24, y - 0.005 + (i % 2 ? -0.02 : 0.012));
    cr.moveTo(-0.01, y - 0.02); cr.lineTo(0.005, y - 0.05); cr.lineTo(-0.008, y - 0.07);
    neon(g, cr, hsl(50, 100, 75), w * 0.9, crepa * 1.6 * a, true);
  }
}

// l'aureola di raggi dietro la fenice che nasce
function fenAureola(g, s, x, y, a, w) {
  const p = new Path2D(), r0 = 0.42, r1 = 0.5 + s.bassi * 0.05;
  cerchio(p, x, y, r0); cerchio(p, x, y, r1 + 0.03);
  for (let i = 0; i < 32; i++) {
    const an = i * TAU / 32 + s.t * 0.15, rr = r1 + 0.1 + 0.12 * s.v[(i * 3) % 48] + (i % 2 ? 0.08 : 0);
    p.moveTo(x + Math.cos(an - 0.045) * (r1 + 0.03), y + Math.sin(an - 0.045) * (r1 + 0.03)); p.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); p.lineTo(x + Math.cos(an + 0.045) * (r1 + 0.03), y + Math.sin(an + 0.045) * (r1 + 0.03));
  }
  neon(g, p, hsl(42, 100, 60), w, a * (0.6 + s.medi * 0.6));
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y, 0.95, 35, a * 0.32);
  for (let i = 0; i < 12; i++) { const an = -s.t * 0.4 + i * TAU / 12; luce(g, x + Math.cos(an) * 0.66, y + Math.sin(an) * 0.66, 0.04 + s.colpo * 0.03, 25 + i * 3, a); }
  g.globalCompositeOperation = 'source-over';
}

// la fenice vista di fronte (unità = la sua grandezza; origine sul petto, y in giù).
// ap: ali da chiuse (0) ad aperte (1); batt: battito (-1 giù … 1 su); verso: dove guarda la testa; coda: angolo della coda.
// Rende le punte (ali e occhi della coda) da cui partono le scintille.
function fenice(g, s, o) {
  const { ap, batt, verso, w } = o, t = s.t, fa = clamp(o.forza, 0, 2);
  const prim = new Path2D(), sec = new Path2D(), cop = new Path2D(), coda = new Path2D(), occhi = new Path2D(), punte = [];
  for (const l of [-1, 1]) {
    const e = lerp(-1.25, 0.32, ap) + batt * 0.6 * ap, e2 = e + lerp(-0.2, 0.42, ap) + batt * 0.38 * ap;
    const sx = l * 0.07, sy = -0.07, wx = sx + l * Math.cos(e) * 0.36, wy = sy - Math.sin(e) * 0.36;
    const tx = wx + l * Math.cos(e2) * 0.3, ty = wy - Math.sin(e2) * 0.3;
    for (let i = 0; i < 9; i++) {   // remiganti: le piume lunghe della mano
      const u = i / 8, bx = lerp(wx, tx, 0.1 + 0.9 * u), by = lerp(wy, ty, 0.1 + 0.9 * u);
      const f = e2 - (1 - u) * lerp(0.15, 1.35, ap) - 0.12, dx = l * Math.cos(f), dy = -Math.sin(f), lun = 0.26 + 0.24 * u + s.alti * 0.06;
      fiammaPiuma(prim, bx, by, dx, dy, lun, 0.05, Math.sin(t * 7 + i * 1.3 + l) * 0.04 * l);
      if (i === 8 || i === 4) punte.push([bx + dx * lun, by + dy * lun]);
    }
    for (let i = 0; i < 7; i++) {   // secondarie, sul braccio
      const u = i / 6, bx = lerp(sx, wx, 0.12 + 0.88 * u), by = lerp(sy, wy, 0.12 + 0.88 * u);
      const f = e - lerp(0.2, 1.45, ap) - u * 0.12, dx = l * Math.cos(f), dy = -Math.sin(f);
      fiammaPiuma(sec, bx, by, dx, dy, 0.22 + 0.05 * Math.sin(i * 2.3), 0.045, Math.sin(t * 6 + i * 1.7) * 0.03 * l);
    }
    for (let i = 0; i < 10; i++) {   // copritrici dorate, corte
      const u = i / 9, m = u < 0.55, k = m ? u / 0.55 : (u - 0.55) / 0.45 * 0.7;
      const bx = m ? lerp(sx, wx, k) : lerp(wx, tx, k), by = m ? lerp(sy, wy, k) : lerp(wy, ty, k);
      const f = (m ? e : e2) - lerp(0.25, 1.4, ap), dx = l * Math.cos(f), dy = -Math.sin(f);
      fiammaPiuma(cop, bx, by, dx, dy, 0.1 + 0.03 * Math.sin(i), 0.035, 0);
    }
  }
  const occhiCoda = [];
  for (let i = 0; i < 5; i++) {   // la coda: cinque piume lunghe che ondeggiano, con un «occhio» in fondo
    let a = o.coda + (i - 2) * 0.2, x = (i - 2) * 0.015, y = 0.25;
    const n = 14, passo = (0.78 + 0.22 * (1 - Math.abs(i - 2) / 2)) / n, pts = [];
    for (let j = 0; j <= n; j++) { pts.push([x, y, a]); a += Math.sin(t * 2.4 - j / n * 4 + i * 1.1) * 0.07 + (i - 2) * 0.015; x += Math.cos(a) * passo; y += Math.sin(a) * passo; }
    const lw = j => 0.008 + 0.024 * Math.pow(j / n, 1.4);
    pts.forEach(([px, py, pa], j) => { const q = lw(j); if (j) coda.lineTo(px - Math.sin(pa) * q, py + Math.cos(pa) * q); else coda.moveTo(px - Math.sin(pa) * q, py + Math.cos(pa) * q); });
    for (let j = n; j >= 0; j--) { const [px, py, pa] = pts[j], q = lw(j); coda.lineTo(px + Math.sin(pa) * q, py - Math.cos(pa) * q); }
    coda.closePath();
    const [ex, ey] = pts[n]; cerchio(occhi, ex, ey, 0.045); cerchio(occhi, ex, ey, 0.02); punte.push([ex, ey]); occhiCoda.push([ex, ey]);
  }
  const corpo = new Path2D();
  corpo.moveTo(0, -0.17); corpo.bezierCurveTo(0.12, -0.12, 0.12, 0.14, 0, 0.3); corpo.bezierCurveTo(-0.12, 0.14, -0.12, -0.12, 0, -0.17);
  const petto = new Path2D();   // squame sul petto
  for (let r = 0; r < 4; r++) for (let c = -1.5 + (r % 2) * 0.5; c <= 1.5; c += 1) { const x = c * 0.035, y = -0.08 + r * 0.06; if (Math.abs(x) > 0.075 - r * 0.006) continue; petto.moveTo(x - 0.018, y); petto.quadraticCurveTo(x, y + 0.03, x + 0.018, y); }
  const testa = new Path2D();   // collo lungo e testa di profilo, becco adunco da rapace
  testa.moveTo(-0.04, -0.14);
  testa.bezierCurveTo(-0.075, -0.26, -0.012, -0.34, -0.01, -0.42);
  testa.bezierCurveTo(-0.01, -0.47, 0.03, -0.5, 0.07, -0.49);
  testa.quadraticCurveTo(0.1, -0.485, 0.115, -0.47);
  testa.lineTo(0.2, -0.455); testa.quadraticCurveTo(0.215, -0.445, 0.2, -0.43);
  testa.lineTo(0.11, -0.445);
  testa.bezierCurveTo(0.07, -0.42, 0.05, -0.36, 0.045, -0.3);
  testa.bezierCurveTo(0.04, -0.24, 0.06, -0.19, 0.04, -0.14);
  testa.closePath();
  const cresta = new Path2D(), puntaCresta = [];
  for (let i = 0; i < 4; i++) {   // la cresta: quattro piume di fiamma che vanno all'indietro
    const a = -2.0 - i * 0.32 + Math.sin(t * 2.2 + i) * 0.12, lun = 0.2 + i * 0.03, dx = Math.cos(a), dy = Math.sin(a);
    fiammaPiuma(cresta, 0.03 - i * 0.012, -0.485 + i * 0.012, dx, dy, lun, 0.03, Math.sin(t * 5 + i) * 0.025);
    puntaCresta.push([0.03 - i * 0.012 + dx * lun, -0.485 + i * 0.012 + dy * lun]);
  }
  for (let i = 0; i < 3; i++) fiammaPiuma(cresta, -0.025, -0.36 + i * 0.07, -0.95, -0.3, 0.08 - i * 0.012, 0.022, Math.sin(t * 6 + i) * 0.012);   // ciuffi sul collo
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = hsl(12, 100, 48, 0.3 * fa); g.fill(coda);
  g.fillStyle = hsl(5, 100, 48, 0.34 * fa); g.fill(sec);
  g.fillStyle = hsl(22, 100, 50, 0.34 * fa); g.fill(prim);
  g.fillStyle = hsl(44, 100, 55, 0.4 * fa); g.fill(cop);
  g.globalCompositeOperation = 'source-over';
  neon(g, coda, hsl(14, 100, 58), w * 0.8, 0.6 * fa + s.medi * 0.4, false);
  neon(g, occhi, hsl(48, 100, 65), w, 0.8 * fa + s.colpo * 0.6, false);
  neon(g, sec, hsl(8, 100, 60), w * 0.8, 0.55 * fa + s.bassi * 0.4, false);
  neon(g, prim, hsl(26, 100, 60), w * 0.8, 0.6 * fa + s.bassi * 0.5, false);
  neon(g, cop, hsl(48, 100, 68), w * 0.7, 0.6 * fa + s.alti * 0.5, false);
  g.globalCompositeOperation = 'lighter';
  luce(g, 0, 0.02, 0.45, 32, 0.45 * fa + s.colpo * 0.3);
  for (const [x, y] of occhiCoda) luce(g, x, y, 0.06 + s.bassi * 0.03, 45, 0.6 * fa);
  g.fillStyle = hsl(38, 100, 58, 0.55 * Math.min(1, fa)); g.fill(corpo);
  g.globalCompositeOperation = 'source-over';
  neon(g, corpo, hsl(42, 100, 65), w, 0.8 * fa, true);
  neon(g, petto, hsl(30, 100, 60), w * 0.6, 0.6 * fa, false);
  g.save(); g.scale(verso, 1);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = hsl(32, 100, 55, 0.6 * Math.min(1, fa)); g.fill(testa); g.globalCompositeOperation = 'source-over';
  neon(g, testa, hsl(45, 100, 66), w, 0.85 * fa, true);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = hsl(18, 100, 52, 0.4 * Math.min(1, fa)); g.fill(cresta); g.globalCompositeOperation = 'source-over';
  neon(g, cresta, hsl(20, 100, 62), w * 0.8, 0.7 * fa + s.alti * 0.5, false);
  g.globalCompositeOperation = 'lighter';
  luce(g, 0.075, -0.472, 0.028 + s.colpo * 0.025, 50, fa);
  for (const [x, y] of puntaCresta) luce(g, x, y, 0.03, 28, 0.8 * fa);
  g.globalCompositeOperation = 'source-over';
  g.restore();
  return punte;
}

// ---- gli atti nuovi della fenice (16/12/2026): il canto al sole e il nido di mirra ----
// le tre corone che girano senza cambiare forma (petali, tacche, perle): centro (x, y), grandezza K, giro «rot», crescita q
function fenPetali(p, x, y, K, rot, q0) {
  const pt = (an, r) => [x + Math.cos(an) * r * K, y + Math.sin(an) * r * K];
  for (let lay = 0; lay < 2; lay++) for (let i = 0; i < 12; i++) {   // due giri di petali di loto
    const an = (i + lay * 0.5) * TAU / 12 + rot, d = TAU / 24 * 0.92, r0 = 0.36, r1 = r0 + (lay ? 0.09 : 0.17) * q0, m = (r0 + r1) / 2 + 0.02;
    const A1 = pt(an - d, r0), B1 = pt(an - d * 0.8, m), C1 = pt(an, r1), D1 = pt(an + d * 0.8, m), E1 = pt(an + d, r0);
    p.moveTo(A1[0], A1[1]); p.quadraticCurveTo(B1[0], B1[1], C1[0], C1[1]); p.quadraticCurveTo(D1[0], D1[1], E1[0], E1[1]);
    if (!lay) { const M = pt(an, r0 + 0.02), N = pt(an, r1 - 0.035); p.moveTo(M[0], M[1]); p.lineTo(N[0], N[1]); }
  }
}
function fenTacche(p, x, y, K, rot) {   // la corona delle tacche
  const pt = (an, r) => [x + Math.cos(an) * r * K, y + Math.sin(an) * r * K];
  cerchio(p, x, y, 0.56 * K); cerchio(p, x, y, 0.61 * K);
  for (let i = 0; i < 60; i++) { const an = i * TAU / 60 + rot, M = pt(an, 0.567), N = pt(an, i % 5 ? 0.59 : 0.603); p.moveTo(M[0], M[1]); p.lineTo(N[0], N[1]); }
}
function fenPerle(p, x, y, K, rot) {   // la corona di fuori: perle e piccoli soli
  const pt = (an, r) => [x + Math.cos(an) * r * K, y + Math.sin(an) * r * K];
  cerchio(p, x, y, 0.9 * K); cerchio(p, x, y, 1.0 * K);
  for (let i = 0; i < 32; i++) { const an = i * TAU / 32 + rot, [px, py] = pt(an, 0.95), gr = i % 4 ? 0.014 : 0.034; cerchio(p, px, py, gr * K); if (!(i % 4)) cerchio(p, px, py, 0.012 * K); }
}
// una corona al neon: cresciuta del tutto, i suoi aloni vengono da una tela (vedi fenStampo) che gira e si ingrandisce con lei
const FEN_K0 = 0.62;
function fenCorona(g, nome, costruisci, x, y, K, rot, q, col, w, forza, F, k) {
  if (forza <= 0.01) return;
  const p = new Path2D(); costruisci(p, x, y, K, rot, q);
  const c = q >= 1 && fenStampo(nome, Math.round(w * k * 1000), k, [-1.05 * FEN_K0, -1.05 * FEN_K0, 1.05 * FEN_K0, 1.05 * FEN_K0], w,
    xx => { const p0 = new Path2D(); costruisci(p0, 0, 0, FEN_K0, 0, 1); fenAloni(xx, p0, col, w, F); });
  if (!c) { neon(g, p, col, w, forza, false); return; }
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(K / FEN_K0, K / FEN_K0);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, forza / F);
  g.drawImage(c.cnv, c.x0, c.y0, c.lw, c.la);
  g.restore();
  fenNucleo(g, p, col, w, forza, false);
}
// la ruota del sole che risponde al canto: corone di petali, tacche, raggi e perle che girano in versi opposti
// e si accendono una dopo l'altra (unità: lo strato del sole; k: la sua scala sullo schermo)
function fenRuota(g, s, x, y, a, tn, w, k) {
  const e = tn - FEN_CANTO, q = j => morbido(e, 1 + j * 1.5, 3.5 + j * 1.5), K = FEN_K0 * (1 + s.bassi * 0.05 + s.colpo * 0.03);
  const pt = (an, r) => [x + Math.cos(an) * r * K, y + Math.sin(an) * r * K];
  const raggi = new Path2D();
  const q0 = q(0), q1 = q(1), q2 = q(2), q3 = q(3);
  if (q2 > 0.01) for (let i = 0; i < 48; i++) {   // raggi: lance, lingue ondulate e raggi corti, lunghi quanto la musica
    const an = i * TAU / 48 - tn * 0.04, r0 = 0.64, v = s.v[i];
    if (i % 4 === 0) { const r1 = r0 + (0.13 + 0.13 * v) * q2, M = pt(an - 0.032, r0), N = pt(an, r1), O = pt(an + 0.032, r0); raggi.moveTo(M[0], M[1]); raggi.lineTo(N[0], N[1]); raggi.lineTo(O[0], O[1]); }
    else if (i % 4 === 2) { const r1 = r0 + (0.1 + 0.1 * v) * q2, M = pt(an, r0), c1 = pt(an + 0.05, lerp(r0, r1, 0.35)), c2 = pt(an - 0.05, lerp(r0, r1, 0.7)), N = pt(an, r1); raggi.moveTo(M[0], M[1]); raggi.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], N[0], N[1]); }
    else { const M = pt(an, r0), N = pt(an, r0 + (0.04 + 0.06 * v) * q2); raggi.moveTo(M[0], M[1]); raggi.lineTo(N[0], N[1]); }
  }
  if (q2 > 0.01) cerchio(raggi, x, y, 0.64 * K);
  if (q0 > 0.01) fenCorona(g, 'ruotaPetali', fenPetali, x, y, K, tn * 0.07, q0, hsl(44, 100, 62), w, a * q0 * (0.55 + s.medi * 0.6), 1.15, k);
  if (q1 > 0.01) fenCorona(g, 'ruotaTacche', fenTacche, x, y, K, -tn * 0.05, q1, hsl(30, 100, 60), w * 0.8, a * q1 * (0.45 + s.alti * 0.6), 1.05, k);
  neon(g, raggi, hsl(18, 100, 60), w, a * q2 * (0.5 + s.bassi * 0.6), false);
  if (q3 > 0.01) fenCorona(g, 'ruotaPerle', fenPerle, x, y, K, tn * 0.09, q3, hsl(50, 100, 70), w * 0.8, a * q3 * (0.5 + s.colpo * 0.5), 1, k);
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y, 1.15 * K, 38, a * (0.22 + s.bassi * 0.15));
  g.globalCompositeOperation = 'source-over';
}
// il canto (coordinate dello schermo): un pentagramma di luce dal becco B al sole S che ondeggia con la musica,
// le note che lo percorrono, le onde che si allargano dal becco
function fenCanto(g, s, B, S, a, tn, U, w) {
  let dx = S[0] - B[0], dy = S[1] - B[1];
  const e = tn - FEN_CANTO, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, arriva = Math.max(0.2, (d - U * 0.13) / d);
  dx *= arriva; dy *= arriva;   // il canto arriva all'orlo del sole, non al centro
  const fino = morbido(e, 1.5, 6), righe = new Path2D();
  const pt = (j, q) => {
    const pan = Math.sin(Math.PI * q), o = (j - 2) * 0.013 * U * (0.25 + pan) + Math.sin(q * 9 - tn * 3.2 + j * 0.5) * U * (0.01 + 0.07 * s.v[4 + j * 6]) * pan;
    return [B[0] + dx * q + nx * o, B[1] + dy * q + ny * o - pan * U * 0.06];
  };
  if (fino > 0.01) {
    const n = Math.max(2, Math.ceil(44 * fino));
    for (let j = 0; j < 5; j++) for (let i = 0; i <= n; i++) { const [px, py] = pt(j, fino * i / n); i ? righe.lineTo(px, py) : righe.moveTo(px, py); }
    neon(g, righe, hsl(46, 100, 70), w * 0.7, a * (0.45 + s.medi * 0.6), false);
  }
  const dir = Math.atan2(dy, dx);
  for (let i = 0; i < 5; i++) {   // le onde del canto
    const f = (tn * 0.4 + i / 5) % 1, r = U * (0.035 + f * 0.4), onda = new Path2D();
    onda.arc(B[0], B[1], r, dir - 0.5, dir + 0.5);
    neon(g, onda, hsl(lerp(50, 330, f), 100, 68), w * 0.9, a * (1 - f) * (0.6 + s.colpo * 0.6), false);
  }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 22; i++) {   // le note
    const q = (tn * 0.2 * (0.7 + 0.6 * hash(i)) + hash(i * 3.1)) % 1;
    if (q > fino) continue;
    const [px, py] = pt(i % 5, q);
    luce(g, px, py, U * (0.009 + 0.006 * hash(i * 1.7) + 0.008 * s.colpo), 30 + i * 9, a * Math.min(1, Math.sin(Math.PI * q) * 3));
  }
  luce(g, B[0], B[1], U * (0.05 + s.colpo * 0.03), 50, a);
  g.globalCompositeOperation = 'source-over';
}
// gli uccelli del cielo accorrono al canto e girano attorno alla fenice (da lontano: due ali sottili)
function fenStormo(g, s, x, y, a, tn, w) {
  const p = new Path2D(), lontano = 1 + 2.6 * (1 - a) * (1 - a);
  for (let i = 0; i < 18; i++) {
    const h = hash(i * 2.7), th = tn * 0.42 * (0.8 + 0.4 * h) + i * TAU / 18, r = (0.52 + 0.2 * hash(i * 5.1)) * lontano;
    const px = x + Math.cos(th) * r * 1.2, py = y - 0.03 + Math.sin(th) * r * 0.5, q = 0.03 * (1 + 0.35 * Math.sin(th)), f = Math.sin(tn * 9 + i * 2) * 0.6;
    const tx = -Math.sin(th), nx = Math.abs(tx) > 0.3 ? 0.25 * Math.sign(tx) : 0;   // un po' girati verso dove vanno
    p.moveTo(px - q, py - f * q * 0.7); p.quadraticCurveTo(px - q * 0.45 + nx * q, py - q * 0.35, px + nx * q, py);
    p.quadraticCurveTo(px + q * 0.45 + nx * q, py - q * 0.35, px + q, py - f * q * 0.7);
  }
  neon(g, p, hsl(185, 70, 80), w * 0.8, a * (0.55 + s.alti * 0.5), false);
}
// il rogo: rami di mirra con le foglie e stecche di cannella arrotolate. Disegno fisso, fatto una volta
let FEN_PIRA = null;
function fenPira() {
  if (FEN_PIRA) return FEN_PIRA;
  const r = caso(53), rami = [];
  for (let i = 0; i < 30; i++) {   // tre giri: larghi in basso, poi più stretti e alti; i rami si incrociano in cima
    const lato = i % 2 ? 1 : -1, giro = Math.floor(i / 10);
    rami.push({ a: [lato * (0.06 + r() * 0.19), 0.035 + r() * 0.035], b: [-lato * (0.005 + r() * 0.05), -0.13 - giro * 0.05 - r() * 0.05], c: (r() - 0.5) * 0.07, foglie: i % 3 === 0 ? 2 + Math.floor(r() * 2) : 0, cannella: i % 5 === 4 });
  }
  FEN_PIRA = rami;
  let x0 = 9, y0 = 9, x1 = -9, y1 = -9;   // dove stanno i rami posati (con un margine per foglie e cannella)
  for (const ra of rami) {
    const [ax, ay] = ra.a, [bx, by] = ra.b, mx = (ax + bx) / 2 - (by - ay) * ra.c, my = (ay + by) / 2 + (bx - ax) * ra.c;
    for (const [x, y] of [[ax, ay], [bx, by], [mx, my]]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  }
  rami.box = [x0 - 0.08, y0 - 0.08, x1 + 0.08, y1 + 0.08];
  return rami;
}
const fenRamoQuando = i => FEN_MIRRA + 1.1 + i * 0.27;   // quando la fenice lascia cadere il ramo i
// un ramo da (ax, ay) a (bx, by): il legno (con la cannella arrotolata) e le foglioline
function fenRamo(legno, foglie, ra, i, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, nx = -dy, ny = dx, mx = (ax + bx) / 2 + nx * ra.c, my = (ay + by) / 2 + ny * ra.c;
  legno.moveTo(ax, ay); legno.quadraticCurveTo(mx, my, bx, by);
  if (ra.cannella) { spirale(legno, bx, by, 0.004, 0.016, 1.4, i, 1); spirale(legno, ax, ay, 0.004, 0.016, 1.4, i + 2, -1); }   // la cannella: una scorza arrotolata
  else for (let j = 1; j <= ra.foglie; j++) {   // le foglioline della mirra, a coppie
    const u = j / (ra.foglie + 1.2) + 0.12, px = lerp(lerp(ax, mx, u), lerp(mx, bx, u), u), py = lerp(lerp(ay, my, u), lerp(my, by, u), u);
    for (const l of [-1, 1]) { const ex = px + dx * 0.1 + nx * 0.14 * l, ey = py + dy * 0.1 + ny * 0.14 * l; foglie.moveTo(px, py); foglie.quadraticCurveTo(px + nx * 0.1 * l, py + ny * 0.1 * l, ex, ey); foglie.quadraticCurveTo(px + dx * 0.12, py + dy * 0.12, px, py); }
  }
}
let FEN_POSATI = null;   // i primi n rami già posati sul nido (non si muovono più): { n, legno, foglie }
function fenRogo(g, s, a, tn, w, kM) {
  const legno = new Path2D(), foglie = new Path2D(), legnoM = new Path2D(), foglieM = new Path2D(), gocce = [], rami = fenPira();
  let n = 0;
  rami.forEach((ra, i) => {
    const e = tn - fenRamoQuando(i);
    if (e < 0) return;
    let [ax, ay] = ra.a, [bx, by] = ra.b;
    if (e < 0.9) {   // sta cadendo dagli artigli della fenice, girando
      const k = liscio(e / 0.9), [fx, fy] = fenDove(fenRamoQuando(i)), an = e * 5 + i, lu = 0.11;
      ax = lerp(fx - Math.cos(an) * lu, ax, k); ay = lerp(fy + 0.14 - Math.sin(an) * lu, ay, k * k);
      bx = lerp(fx + Math.cos(an) * lu, bx, k); by = lerp(fy + 0.14 + Math.sin(an) * lu, by, k * k);
      fenRamo(legnoM, foglieM, ra, i, ax, ay, bx, by);
    } else if (i === n) n++;
    fenRamo(legno, foglie, ra, i, ax, ay, bx, by);
    if (e >= 0.9) gocce.push([bx, by, i]);
  });
  // i rami posati: aloni e legno scuro dalle tele (vedi fenStampo); quelli che cadono si disegnano come sempre
  if (n && (!FEN_POSATI || FEN_POSATI.n !== n)) {
    const lp = new Path2D(), fp = new Path2D();
    for (let i = 0; i < n; i++) fenRamo(lp, fp, rami[i], i, rami[i].a[0], rami[i].a[1], rami[i].b[0], rami[i].b[1]);
    FEN_POSATI = { n, legno: lp, foglie: fp };
  }
  const P = n ? FEN_POSATI : null, chiave = n + '|' + Math.round(w * kM * 1000);
  const scuro = P && fenStampo('rogoScuro', chiave, kM, rami.box, w, x => { x.strokeStyle = 'rgba(30,12,4,.85)'; x.lineWidth = w * 3.2; x.stroke(P.legno); });
  if (scuro) {   // il legno scuro, con l'orlo acceso
    g.globalAlpha = Math.min(1, a); g.drawImage(scuro.cnv, scuro.x0, scuro.y0, scuro.lw, scuro.la); g.globalAlpha = 1;
    g.strokeStyle = `rgba(30,12,4,${0.85 * a})`; g.lineWidth = w * 3.2; g.stroke(legnoM);
  } else { g.strokeStyle = `rgba(30,12,4,${0.85 * a})`; g.lineWidth = w * 3.2; g.stroke(legno); }
  const rami2 = [[legno, legnoM, P && P.legno, 'rogoLegno', hsl(24, 100, 52), w * 1.1, a * (0.42 + s.bassi * 0.3), 0.72],
    [foglie, foglieM, P && P.foglie, 'rogoFoglie', hsl(80, 85, 56), w * 0.6, a * (0.4 + s.alti * 0.5), 0.9]];
  for (const [tutto, cade, posati, nome, col, ww, forza, F] of rami2) {
    if (forza <= 0.01) continue;
    const c = posati && fenStampo(nome, chiave, kM, rami.box, w, x => fenAloni(x, posati, col, ww, F));
    if (!c) { neon(g, tutto, col, ww, forza, false); continue; }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, forza / F);
    g.drawImage(c.cnv, c.x0, c.y0, c.lw, c.la);
    g.globalAlpha = 1;
    fenAloni(g, cade, col, ww, forza);
    fenNucleo(g, tutto, col, ww, forza, false);
    g.globalCompositeOperation = 'source-over';
  }
  g.globalCompositeOperation = 'lighter';   // le lacrime di resina in cima ai rami
  for (const [x, y, i] of gocce) if (i % 2) luce(g, x, y, 0.009 + 0.004 * Math.sin(s.t * 3 + i), 42 + (i % 3) * 8, a * (0.45 + 0.35 * Math.sin(s.t * 2.3 + i * 1.7) + s.colpo * 0.3));
  g.globalCompositeOperation = 'source-over';
}
// l'incenso: nastri di fumo profumato che salgono dal rogo, ondeggiano e in cima si arricciano
function fenIncenso(g, s, a, tn, w) {
  const f1 = new Path2D(), f2 = new Path2D();
  for (let i = 0; i < 7; i++) {
    const p = i % 2 ? f1 : f2, x0 = (i - 3) * 0.03, H = (0.5 + 0.4 * hash(i * 3.3)) * a, dev = (i - 3) * 0.2 + (hash(i * 7.7) - 0.5) * 0.2, n = 36;
    let x = 0, y = 0;
    for (let j = 0; j <= n; j++) {
      const h = j / n;
      x = x0 + dev * h * h * 0.6 + Math.sin(h * 7 - tn * 1.1 + i * 2.1) * (0.05 + s.medi * 0.04) * h + Math.sin(h * 17 - tn * 2.3 + i) * 0.014 * h;
      y = -0.2 - h * H;
      j ? p.lineTo(x, y) : p.moveTo(x, y);
    }
    const v = i < 3 ? -1 : 1, R = (0.035 + 0.04 * hash(i * 1.9)) * a;
    spirale(p, x + v * R, y, R, R * 0.12, 1.7, v > 0 ? Math.PI : 0, v, true);
  }
  neon(g, f1, hsl(288, 80, 72), w * 0.8, a * (0.5 + s.alti * 0.4), false);
  neon(g, f2, hsl(172, 70, 68), w * 0.8, a * (0.45 + s.alti * 0.4), false);
}

scena({
  id: 'fenice', nome: 'La fenice', tema: 'Miti e creature',
  storia: [['Il nido di braci', 13], ['La fiamma sale', 13], ['Nasce dal fuoco', 14], ['Il volo', 15], ['Il canto al sole', 15], ['Il nido di mirra', 15], ['Cenere e rinascita', 14]],
  foto: 64,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), tn = s.ts, ts = fenT(tn), F = fenFissi(), wpx = Math.max(1, U * 0.0026);   // ts: il copione; tn: il tempo vero
    if (!st.stelle) { const r = caso(5); st.stelle = Array.from({ length: 110 }, () => [r(), r(), r()]); st.scintille = []; st.acc = 0; st.accF = 0; st.ph = 0; st.verso = 1; st.giro = 1; }
    // gli atti nuovi: il canto al sole (la fenice si sposta, il sole le viene incontro), poi il tramonto e il nido di mirra
    const canto = morbido(tn, FEN_CANTO, FEN_CANTO + 3.5) * (1 - morbido(tn, FEN_MIRRA - 1.5, FEN_MIRRA + 1.5));
    const versoSole = morbido(tn, FEN_CANTO, FEN_CANTO + 4), tram = morbido(tn, FEN_MIRRA - 1, FEN_ROGO - 3);   // restano fino alla fine
    const uM = clamp((tn - FEN_MIRRA) / (FEN_ROGO - FEN_MIRRA), 0, 1), vicino = morbido(tn, FEN_MIRRA, FEN_MIRRA + 3.5) * (1 - morbido(tn, FEN_ROGO - 3.5, FEN_ROGO));
    // la camera: si avvicina al nido, sale con la fiamma, segue la fenice in volo, torna giù
    const [bx, by] = fenDove(tn), segui = finestra(ts, 34, 47, 3);
    let [cx, cy, z] = curva(FEN_CAMERA, ts);
    cx += bx * 0.5 * segui; cy += (by + 0.55) * 0.4 * segui;
    cx = lerp(cx, -0.2, canto); cy = lerp(cy, -0.56, canto); z = lerp(z, 0.74, canto);
    cy = lerp(cy, -0.4, vicino); z = lerp(z, 0.8, vicino);
    const kS = f => U * Math.pow(z, f);   // scala di uno strato: f = 1 il mondo, f piccolo = lontano (si muove meno)
    const strato = f => { const k = kS(f); g.setTransform(k, 0, 0, k, L / 2 - cx * f * k, A / 2 - cy * f * k); return k; };
    const giorno0 = morbido(ts, 35, 42) * (1 - morbido(ts, 46, 53)), giorno = giorno0 * (1 - 0.5 * tram), notte = 1 - giorno;
    const pira = morbido(tn, FEN_MIRRA + 0.5, FEN_MIRRA + 2) * (1 - morbido(ts, FEN_SCOPPIO - 0.2, FEN_SCOPPIO + 2));   // il rogo: brucia con la fenice
    // le tele della ruota e del rogo servono solo nei loro atti: poi si lasciano andare (memoria)
    if (canto <= 0.01) for (const n of ['ruotaPetali', 'ruotaTacche', 'ruotaPerle']) FEN_STAMPI.delete(n);
    if (pira <= 0.01) { for (const n of ['rogoScuro', 'rogoLegno', 'rogoFoglie']) FEN_STAMPI.delete(n); FEN_POSATI = null; }
    const fuoco = (curva(FEN_FIAMMA, ts)[0] + 0.5 * finestra(ts, 48.3, 50.2, 1.4)) * (1 + s.bassi * 0.22);
    // cielo: notte, bagliore del fuoco, alba durante il volo, poi di nuovo notte (copre sempre tutta la tela)
    const c = curva(FEN_CIELO, ts), oriz = A / 2 + (0.14 - cy * 0.25) * kS(0.25);
    const qT = tram * giorno0, Y = Math.max(oriz, 1);
    if (qT > 0.01) {   // il tramonto: il cielo in alto si fa viola scuro, in basso rosso. È un velo sopra la sfumatura del cielo,
      // già sommato qui ai colori della sfumatura (una sola passata a tutta tela invece di due)
      const H = Math.max(Y, A), cielo = g.createLinearGradient(0, 0, 0, H), C = [fenRgb(c[0], c[1], c[2]), fenRgb(c[3], c[4], c[5]), fenRgb(c[6], c[7], c[8])];
      const V = [[0, 14, 4, 44, 0.7 * qT], [0.6, 110, 10, 70, 0.4 * qT], [1, 255, 70, 10, 0.3 * qT]];
      const mix = (a, b, u) => a.map((x, j) => x + (b[j] - x) * u);
      const stop = u => {
        const cs = u < 0.55 ? mix(C[0], C[1], u / 0.55) : mix(C[1], C[2], (u - 0.55) / 0.45);
        const vv = u < 0.6 ? mix(V[0].slice(1), V[1].slice(1), u / 0.6) : mix(V[1].slice(1), V[2].slice(1), (u - 0.6) / 0.4), al = vv[3];
        return `rgb(${cs.map((x, j) => (x * (1 - al) + vv[j] * al).toFixed(1)).join(',')})`;
      };
      for (let i = 0; i <= 20; i++) cielo.addColorStop(i / 20 * Y / H, stop(i / 20));
      if (Y < H) cielo.addColorStop(Y / H, `rgb(${C[2].map(x => x.toFixed(1)).join(',')})`);
      g.fillStyle = cielo; g.fillRect(0, 0, L, A);
    } else {
      const cielo = g.createLinearGradient(0, 0, 0, Y);
      cielo.addColorStop(0, hsl(c[0], c[1], c[2])); cielo.addColorStop(0.55, hsl(c[3], c[4], c[5])); cielo.addColorStop(1, hsl(c[6], c[7], c[8]));
      g.fillStyle = cielo; g.fillRect(0, 0, L, A);
    }
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, k] of st.stelle) luce(g, x * L, y * oriz, U * 0.0035 * (0.6 + k), 200 + k * 100, notte * (0.2 + 0.4 * Math.sin(s.t * 1.4 + k * 40) + s.alti * 0.3));
    // il sole che sorge (lontanissimo) con i raggi a tempo
    let soleS = [L * 0.2, A * 0.3];   // dove sta sullo schermo (per il canto)
    if (giorno > 0.01) {
      const k = strato(0.12), sx = -0.8 + 0.3 * versoSole, sy = lerp(0.3, -0.3, giorno0) + 0.1 * versoSole + 0.3 * tram, raggi = new Path2D();
      soleS = [L / 2 + (sx - cx * 0.12) * k, A / 2 + (sy - cy * 0.12) * k];
      luce(g, sx, sy, 1.1, 30, 0.45 * giorno);
      if (canto > 0.01) { fenRuota(g, s, sx, sy, canto, tn, wpx / k, k); g.globalCompositeOperation = 'lighter'; }
      for (let i = 0; i < 36; i++) { const a = i * TAU / 36 + s.t * 0.04, r1 = 0.2 + 0.12 * s.v[(i * 5) % 48] + (i % 2) * 0.06; raggi.moveTo(sx + Math.cos(a) * 0.15, sy + Math.sin(a) * 0.15); raggi.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1); }
      neon(g, raggi, hsl(38, 100, 62), wpx / k, giorno * (0.5 + s.medi * 0.6), false);
      g.globalCompositeOperation = 'lighter';
      luce(g, sx, sy, 0.3 * (1 + s.bassi * 0.25), 45, giorno);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = hsl(48, 100, 82, giorno); g.beginPath(); g.arc(sx, sy, 0.11, 0, TAU); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    // monti lontani, nuvole, colline (più vicine)
    let k = strato(0.25);
    g.fillStyle = hsl(272, 40, 5 + giorno * 9); g.fill(F.lontani.pieno);
    neon(g, F.lontani.cresta, hsl(lerp(290, 385, giorno), 100, 60), wpx / k, 0.3 + giorno * 0.4 + s.medi * 0.3, false);
    k = strato(0.42);
    const nub = new Path2D(), orli = new Path2D();
    for (let i = 0; i < 6; i++) {
      let x = hash(i + 1) * 7 - tn * 0.01 * (1 + hash(i + 9)); x = ((x + 3.5) % 7 + 7) % 7 - 3.5;
      const y = -0.32 - hash(i + 4) * 0.45, lw = 0.35 + hash(i + 2) * 0.4;
      for (let j = 0; j < 8; j++) {
        const ex = x + (j / 7 - 0.5) * lw, ey = y - Math.sin(j / 7 * Math.PI) * 0.035 + (hash(i * 5 + j) - 0.5) * 0.02, rx = 0.05 + 0.07 * hash(i * 7 + j), ry = 0.015 + 0.025 * hash(i * 3 + j);
        nub.moveTo(ex + rx, ey); nub.ellipse(ex, ey, rx, ry, 0, 0, TAU);
      }
      orli.moveTo(x - lw * 0.6, y + 0.03); orli.quadraticCurveTo(x, y + 0.055, x + lw * 0.6, y + 0.03);
    }
    g.fillStyle = hsl(lerp(270, 335, giorno), lerp(30, 70, giorno), lerp(9, 62, giorno), lerp(0.3, 0.2, giorno)); g.fill(nub);
    neon(g, orli, hsl(lerp(300, 395, giorno), 100, 65), wpx / k, 0.15 + giorno * 0.5 + fuoco * 0.2, false);
    k = strato(0.55);
    g.fillStyle = hsl(285, 35, 4 + giorno * 6); g.fill(F.colline.pieno);
    neon(g, F.colline.cresta, hsl(lerp(320, 400, giorno), 100, 58), wpx / k, 0.25 + giorno * 0.35 + s.bassi * 0.3, false);
    // il mondo: rupe e nido
    k = strato(1);
    const w = wpx / k;
    g.fillStyle = '#0a0612'; g.fill(F.rupe);
    neon(g, F.rupe, hsl(lerp(285, 385, giorno), 90, 50), w, 0.35 + fuoco * 0.4, false);
    neon(g, F.crepe, hsl(300, 80, 45), w * 0.6, 0.25 + s.medi * 0.2, false);
    g.globalCompositeOperation = 'lighter';
    luce(g, 0, -0.02, 0.5 + fuoco * 0.9, 22, 0.25 + fuoco * 0.5 + s.colpo * 0.15);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#140804'; g.fill(F.cavo);
    fenNeonFisso(g, 'nidoDietro', '', F.dietro, hsl(25, 90, 45), w * 0.8, 0.45 + s.bassi * 0.4, 0.85, k, FEN_NIDO_BOX);
    g.globalCompositeOperation = 'lighter';
    const brace = Math.max(1 - fuoco * 1.5, 0.3);
    for (const [x, y, q] of F.braci) luce(g, x, y, 0.035 + 0.02 * q, 15 + q * 25, brace * (0.35 + 0.45 * Math.sin(s.t * (2 + q * 3) + q * 20) + s.bassi * 0.5));
    g.globalCompositeOperation = 'source-over';
    // l'uovo: c'è all'inizio (poi si crepa e diventa fuoco) e torna alla fine
    const uovo = morbido(ts, 0, 2.5) * (1 - morbido(ts, 12.5, 14.5)) + morbido(ts, 52.5, 56);
    if (uovo > 0.01) fenUovo(g, s, Math.min(1, uovo), morbido(ts, 10, 12.8) * (1 - morbido(ts, 50, 52)), w);
    fenFiamme(g, fuoco, s, 0.085, 1, w);
    if (pira > 0.01) {   // il nido di mirra: i rami che la fenice lascia cadere, poi l'incenso
      fenRogo(g, s, pira, tn, w, k);
      const fumo = morbido(uM, 0.3, 0.75) * pira;
      if (fumo > 0.01) fenIncenso(g, s, fumo, tn, w);
    }
    g.fillStyle = '#1c0d06'; g.fill(F.conca);
    fenNeonFisso(g, 'nidoDavanti', '', F.davanti, hsl(28, 95, 48), w * 0.8, 0.45 + s.bassi * 0.5 + fuoco * 0.3, 1.5, k, FEN_NIDO_BOX);
    fenNeonFisso(g, 'nidoConca', '', F.conca, hsl(20, 100, 50), w, 0.4 + s.colpo * 0.4, 0.8, k, FEN_NIDO_BOX);
    // la fenice
    const nasce = morbido(ts, 23, 25.5);
    if (nasce > 0.01 && ts < FEN_SCOPPIO) {
      const v1 = fenDove(tn - 0.05), v2 = fenDove(tn + 0.05), vx = (v2[0] - v1[0]) / 0.1, vy = (v2[1] - v1[1]) / 0.1;
      if (canto > 0.3) st.verso = -1;   // canta girata verso il sole
      else if (Math.abs(vx) > 0.05) st.verso = vx > 0 ? 1 : -1;
      // la testa si gira in un terzo di secondo (prima saltava di colpo dall'altra parte)
      st.giro += clamp(st.verso - st.giro, -6 * s.dt, 6 * s.dt);
      const B = 0.55 * lerp(0.45, 1, morbido(ts, 23, 27.5)), incl = clamp(vx * 0.22, -0.45, 0.45);
      const ap = morbido(ts, 26, 30), amp = (lerp(0.12, 0.35, morbido(ts, 29, 31)) + 0.65 * finestra(ts, 34.5, 50, 2)) * (1 - 0.5 * canto);
      st.ph += s.dt * (0.35 + s.energia * 1.4) * (lerp(3, 7, morbido(ts, 33, 35)) + 4 * morbido(ts, 47.5, 49)) * (1 - 0.5 * canto);
      const batt = Math.sin(st.ph) * amp + s.colpo * 0.2 * ap, brucia = morbido(ts, 47.5, FEN_SCOPPIO);
      const aur = finestra(ts, 25, 34, 3);
      if (aur > 0.01) fenAureola(g, s, bx, by - 0.05, aur, w);
      if (canto > 0.01) fenStormo(g, s, bx, by, canto, tn, w);
      g.save(); g.translate(bx, by); g.rotate(incl); g.scale(B, B);
      const punte = fenice(g, s, { ap, batt, verso: st.giro, coda: Math.PI / 2 - clamp(vx, -1.2, 1.2) * 0.55 + vy * 0.2, forza: nasce * (1 + brucia * 0.8), w: w / B });
      if (brucia > 0.01) fenFiamme(g, 0.9 * brucia, s, 0.3, 1.6, w / B);   // prima di diventare scintille prende fuoco
      g.restore();
      const co = Math.cos(incl), si = Math.sin(incl);
      if (canto > 0.01) {   // il canto esce dal becco e va al sole (sullo schermo, perché il sole sta in uno strato lontano)
        const px = st.giro * 0.2 * B, py = -0.445 * B, becco = [L / 2 + (bx + co * px - si * py - cx) * k, A / 2 + (by + si * px + co * py - cy) * k];
        g.setTransform(1, 0, 0, 1, 0, 0);
        fenCanto(g, s, becco, soleS, canto, tn, U, wpx);
        strato(1);
      }
      // scintille dalle ali e dalla coda
      st.accF += s.dt * (4 + 30 * finestra(ts, 33, 50, 2)) + (s.battito ? 8 * ap : 0);
      while (st.accF >= 1) {
        st.accF--;
        if (st.scintille.length > 320) continue;
        const [px, py] = punte[Math.floor(Math.random() * punte.length)];
        st.scintille.push({ x: bx + B * (co * px - si * py), y: by + B * (si * px + co * py), vx: (Math.random() - 0.5) * 0.2 - vx * 0.1, vy: 0.03 + Math.random() * 0.12, v: 1, d: 0.5 + Math.random() * 0.6, h: 10 + Math.random() * 40, r: 0.007 + Math.random() * 0.01 });
      }
    }
    // scintille che salgono dal fuoco
    st.acc += s.dt * (0.8 + fuoco * 22) * (ts < FEN_SCOPPIO ? 1 : 0.3) + (s.battito ? 5 + fuoco * 12 : 0);
    while (st.acc >= 1) {
      st.acc--;
      if (st.scintille.length > 320) continue;
      st.scintille.push({ x: (Math.random() - 0.5) * 0.4, y: -0.02 - Math.random() * fuoco * 0.5, vx: (Math.random() - 0.5) * 0.15, vy: -0.15 - Math.random() * 0.35, v: 1, d: 0.35 + Math.random() * 0.5, h: 15 + Math.random() * 35, r: 0.008 + Math.random() * 0.012 });
    }
    g.globalCompositeOperation = 'lighter';
    for (let i = st.scintille.length - 1; i >= 0; i--) {
      const p = st.scintille[i];
      p.x += p.vx * s.dt + Math.sin(s.t * 3 + i) * 0.02 * s.dt; p.y += p.vy * s.dt; p.vy -= 0.05 * s.dt; p.v -= s.dt * p.d;
      if (p.v <= 0) { st.scintille.splice(i, 1); continue; }
      luce(g, p.x, p.y, p.r * (0.6 + p.v), p.h, p.v);
    }
    // lo scoppio: la fenice diventa scintille che volano via e ricadono nel nido
    const tau = ts - FEN_SCOPPIO;
    if (tau > 0) {
      const [ox, oy] = fenVolo(FEN_SCOPPIO);
      if (tau < 1.6) {
        luce(g, ox, oy, 0.4 + tau * 1.6, 40, (1 - tau / 1.6) * 1.2);
        const anello = new Path2D(); cerchio(anello, ox, oy, 0.1 + tau * 0.9); cerchio(anello, ox, oy, 0.05 + tau * 0.55);
        neon(g, anello, hsl(35, 100, 65), w * 2, (1 - tau / 1.6) * 1.5);
        g.globalCompositeOperation = 'lighter';
      }
      for (let i = 0; i < 230; i++) {
        const a = hash(i * 3.1) * TAU, v = 0.25 + hash(i * 7.7) * 0.85, d = 1 - Math.exp(-tau * 1.8);
        let x = ox + Math.cos(a) * (0.04 + v * d * 0.6), y = oy + Math.sin(a) * (0.04 + v * d * 0.6) + 0.12 * tau * tau;
        const m = liscio((tau - 1 - hash(i * 2.3) * 1.5) / 3), nx = (hash(i * 5.3) - 0.5) * 0.44, ny = -0.01 + (hash(i * 9.1) - 0.5) * 0.06;
        x = lerp(x, nx, m); y = lerp(y, ny, m);
        luce(g, x, y, (0.012 + hash(i) * 0.016) * (1 - m * 0.4), 12 + hash(i * 1.3) * 40, (1 - m * 0.75) * Math.min(1, tau * 8) * (0.6 + 0.4 * Math.sin(s.t * 9 + i)));
      }
      // la cenere che scende piano
      const cen = morbido(ts, FEN_SCOPPIO + 0.3, FEN_SCOPPIO + 2) * (1 - morbido(ts, 56, 58.5) * 0.7);
      if (cen > 0.01) {
        const p = new Path2D();
        for (let i = 0; i < 90; i++) {
          const x = (hash(i * 4.1) * 2 - 1) * 1.3 + Math.sin(ts * 0.9 + i) * 0.04, y = -1.25 + ((hash(i * 6.7) + (ts - 49) * 0.06 * (0.5 + hash(i))) % 1) * 1.5, q = 0.004 + hash(i * 2.2) * 0.006, a = ts * (1 + hash(i)) + i;
          p.moveTo(x - Math.cos(a) * q, y - Math.sin(a) * q * 0.5); p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.5);
        }
        g.globalCompositeOperation = 'source-over'; g.strokeStyle = `rgba(205,190,215,${0.65 * cen})`; g.lineWidth = w * 1.4; g.stroke(p);
      }
    }
    g.globalCompositeOperation = 'source-over';
  },
});

// =====================================================================================================
// IL LABIRINTO DEL MINOTAURO · il labirinto classico «cretese» a 7 giri, costruito come si faceva a mano dal suo seme:
// una croce, quattro angoli (spigolo in (±1, ±1)) e quattro punti (in (±2, ±2)). I 16 capi liberi si uniscono a due a due
// con archi sempre più larghi attorno al punto (0.5, -3): sopra sono semicerchi di raggio k - ½, ai lati scendono
// in quarti d'ellisse fino al loro capo nel seme. Il filo di Arianna percorre i giri nell'ordine vero: 3 2 1 4 7 6 5, poi il centro.
// Coordinate: quelle del seme (y in giù); poi il labirinto diventa un'isola nel mare, vista di sbieco, e arrivano Dedalo e Icaro.
// In mezzo, dopo il risveglio del Minotauro, il duello con Teseo (scudo e spada) e il ritorno lungo il filo, che diventa d'oro;
// alla fine la notte: la luna, la corona di Arianna che sale in cielo, il toro Asterione tra le stelle, la nave dalla vela nera.
// =====================================================================================================
const LAB_P = [[0, -3], [1, -3], [2, -2], [3, -1], [3, 0], [3, 1], [2, 2], [1, 3], [0, 3], [-1, 3], [-2, 2], [-3, 1], [-3, 0], [-3, -1], [-2, -2], [-1, -3]];
const LAB_ARCHI = [[0, 1], [15, 2], [14, 3], [13, 4], [12, 5], [11, 6], [10, 7], [9, 8]];   // capo sinistro e capo destro di ogni muro
const LAB_C = [0.5, -3.25];   // il centro della figura
function labGamba(pts, x0, q) {   // da (x0, -3) giù fino al capo q, arrivando in orizzontale (quarto d'ellisse)
  const rx = q[0] - x0, ry = q[1] + 3, n = Math.max(2, Math.ceil((Math.abs(rx) + ry) / 0.15));
  for (let i = 1; i <= n; i++) { const a = i / n * Math.PI / 2; pts.push([q[0] - rx * Math.cos(a), -3 + ry * Math.sin(a)]); }
}
function labArco(pts, r) { const n = Math.max(6, Math.ceil(r * Math.PI / 0.15)); for (let i = 1; i <= n; i++) { const a = Math.PI + Math.PI * i / n; pts.push([0.5 + Math.cos(a) * r, -3 + Math.sin(a) * r]); } }
function labMuro(k) {   // il muro k (1-8), dal capo sinistro, sopra, fino al capo destro
  const [i, j] = LAB_ARCHI[k - 1], a = LAB_P[i], b = LAB_P[j], r = k - 0.5, pts = [a];
  if (a[1] > -3) { const giu = []; labGamba(giu, 0.5 - r, a); giu.reverse(); pts.push(...giu.slice(1), [0.5 - r, -3]); }
  labArco(pts, r);
  if (k === 8) {   // l'ultimo muro passa sotto e risale nella croce: lascia l'ingresso tra (-1, 3) e (0, 3)
    labGamba(pts, 0.5 + r, [1, 4]);
    for (let q = 1; q <= 8; q++) { const t = Math.PI / 2 + q / 8 * Math.PI / 2; pts.push([1 + Math.cos(t), 3 + Math.sin(t)]); }
  } else if (b[1] > -3) labGamba(pts, 0.5 + r, b);
  return pts;
}
const labMezzo = (i, j) => [(LAB_P[i][0] + LAB_P[j][0]) / 2, (LAB_P[i][1] + LAB_P[j][1]) / 2];
function labCorridoio(k) {   // la linea di mezzo del corridoio tra il muro k e il k+1, da sinistra a destra
  const [l1, r1] = LAB_ARCHI[k - 1], [l2, r2] = LAB_ARCHI[k], a = labMezzo(l1, l2), b = labMezzo(r1, r2), pts = [a];
  if (a[1] > -3) { const giu = []; labGamba(giu, 0.5 - k, a); giu.reverse(); pts.push(...giu.slice(1), [0.5 - k, -3]); }
  labArco(pts, k);
  if (k === 7) { labGamba(pts, 0.5 + k, [1, 3.5]); for (let q = 1; q <= 6; q++) { const t = Math.PI / 2 + q / 6 * Math.PI / 2; pts.push([1 + Math.cos(t) * 0.5, 3 + Math.sin(t) * 0.5]); } }
  else if (b[1] > -3) labGamba(pts, 0.5 + k, b);
  return pts;
}
function labFilo() {   // il cammino intero dall'ingresso al centro (controllato: mai a meno di 0,29 dai muri)
  const pts = [[-0.5, 4.6]], P = Math.PI;
  const dritto = (...qq) => { for (const q of qq) { const p = pts[pts.length - 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.15)); for (let i = 1; i <= n; i++) pts.push([lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n)]); } };
  const giro = (c, a0, a1) => { for (let i = 1; i <= 14; i++) { const a = lerp(a0, a1, i / 14); pts.push([c[0] + Math.cos(a) * 0.707, c[1] + Math.sin(a) * 0.707]); } };   // inversione attorno a un punto del seme
  const corr = (k, indietro) => { let q = labCorridoio(k); if (indietro) q = q.reverse(); pts.push(...q.slice(1)); };
  dritto([-0.5, 3], [-0.5, 0.5], [-3, 0.5]);
  corr(5, false); giro([2, 2], -P / 4, -5 * P / 4);
  corr(6, true); giro([-2, 2], -3 * P / 4, P / 4);
  corr(7, false); dritto([0.5, 0.5], [3, 0.5]);
  corr(4, true); dritto([-0.5, -0.5], [-0.5, -3]);
  corr(1, false); giro([2, -2], -3 * P / 4, -7 * P / 4);
  corr(2, true); giro([-2, -2], -P / 4, 3 * P / 4);
  corr(3, false); dritto([0.5, -0.5], [0.5, -3], [0.5, -3.2]);
  return pts;
}
let LAB = null;
function labFissi() {
  if (LAB) return LAB;
  const muri = [1, 2, 3, 4, 5, 6, 7, 8].map(labMuro), filo = labFilo(), lun = [0];
  for (let i = 1; i < filo.length; i++) lun.push(lun[i - 1] + Math.hypot(filo[i][0] - filo[i - 1][0], filo[i][1] - filo[i - 1][1]));
  // il seme: la croce cresce dal centro, gli angoli dallo spigolo
  const croce = [[[0, 0], [0, -3]], [[0, 0], [0, 3]], [[0, 0], [-3, 0]], [[0, 0], [3, 0]]];
  const angoli = [[1, -1, 1, -3, 3, -1], [1, 1, 3, 1, 1, 3], [-1, 1, -1, 3, -3, 1], [-1, -1, -3, -1, -1, -3]].map(([a, b, c, d, e, f]) => [[[a, b], [c, d]], [[a, b], [e, f]]]);
  // l'isola: costa frastagliata, onda con le spirali minoiche tutt'intorno al labirinto
  const costa = new Path2D(), [ox, oy] = LAB_C;
  for (let i = 0; i <= 140; i++) { const a = i / 140 * TAU, r = 10.2 + 0.9 * rumore(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5) + 0.25 * Math.sin(a * 9); if (i) costa.lineTo(ox + Math.cos(a) * r, oy + Math.sin(a) * r); else costa.moveTo(ox + Math.cos(a) * r, oy + Math.sin(a) * r); }
  costa.closePath();
  const fregio = new Path2D();
  for (let i = 0; i <= 360; i++) { const a = i / 360 * TAU, r = 8.7 + 0.32 * Math.sin(a * 32); if (i) fregio.lineTo(ox + Math.cos(a) * r, oy + Math.sin(a) * r); else fregio.moveTo(ox + Math.cos(a) * r, oy + Math.sin(a) * r); }
  for (let i = 0; i < 32; i++) { const a = (i + 0.25) / 32 * TAU, x = ox + Math.cos(a) * 8.7, y = oy + Math.sin(a) * 8.7; spirale(fregio, x, y, 0.05, 0.3, 1.4, a, 1); }
  const anelli = new Path2D(); cerchio(anelli, ox, oy, 8.15); cerchio(anelli, ox, oy, 9.25);
  const luccichii = Array.from({ length: 70 }, (_, i) => { const a = hash(i * 3.3) * TAU, r = 11.5 + hash(i * 7.1) * 12; return [ox + Math.cos(a) * r, oy + Math.sin(a) * r, hash(i)]; });
  const r = caso(19), stelle = Array.from({ length: 150 }, () => [r(), Math.pow(r(), 1.3), r()]);   // il cielo dell'ultimo atto
  LAB = { muri, filo, lun, tot: lun[lun.length - 1], croce, angoli, costa, fregio, anelli, luccichii, stelle };
  return LAB;
}
const LAB_CAMERA = [   // secondo, ingrandimento, rotazione, inclinazione (0 dall'alto, 1 di sbieco), altezza del centro
  [0, 0.036, 0.6, 0, 0.5], [11.5, 0.052, 0, 0, 0.5], [14, 0.072, 0, 0, 0.5], [25.5, 0.074, 0, 0, 0.5],
  [29, 0.105, 0, 0, 0.5], [37, 0.1, 0, 0, 0.5], [42, 0.034, 0, 1, 0.8], [60, 0.032, 0, 1, 0.82]];
const LAB_CADUTA = 55.2, LAB_TUFFO = 57.4;   // Icaro cade e tocca il mare (secondi del copione)
// la storia in 7 atti: il copione si ferma a 36 (La spada di Teseo, con il Minotauro sveglio) e a 60 (La corona di Arianna, dopo il tramonto)
const LAB_TEMPO = [[0, 0], [13, 12], [29, 26], [41, 36], [55, 36], [69, 49], [82, 60], [97, 60]];
const labT = tn => copione(LAB_TEMPO, tn);
const LAB_SPADA = 41, LAB_NOTTE = 82;   // quando cominciano i due atti nuovi (secondi veri)
const LAB_COLPI = [2.6, 4.1, 5.5], LAB_AFFONDO = 7.2;   // il duello: tre colpi sul corno, poi l'affondo (secondi dentro l'atto)

// la testa del Minotauro, di fronte (unità: circa la metà della sua altezza; origine tra gli occhi)
let LAB_TESTA = null;   // le parti fisse della testa (corna, muso, occhi, dettagli, anello): preparate una volta sola
function labTesta() {
  if (LAB_TESTA) return LAB_TESTA;
  const corna = new Path2D(), muso = new Path2D(), dett = new Path2D(), oro = new Path2D();
  for (const l of [1, -1]) {
    corna.moveTo(l * 0.42, -0.5);
    corna.bezierCurveTo(l * 1.05, -0.55, l * 1.38, -0.95, l * 1.05, -1.52);
    corna.bezierCurveTo(l * 1.13, -1.0, l * 0.85, -0.78, l * 0.38, -0.72);
    corna.closePath();
    dett.moveTo(l * 0.48, -0.44); dett.quadraticCurveTo(l * 0.95, -0.5, l * 1.02, -0.22); dett.quadraticCurveTo(l * 0.78, -0.1, l * 0.52, -0.26);   // orecchie
    dett.moveTo(l * 0.08, -0.32); dett.quadraticCurveTo(l * 0.25, -0.42, l * 0.42, -0.26);                                                  // arcate
    dett.moveTo(l * 0.13, 0.8); dett.ellipse(l * 0.13, 0.74, 0.055, 0.075, l * 0.4, 0, TAU);                                              // narici
    for (let k = 0; k < 3; k++) { dett.moveTo(l * (0.72 + k * 0.1), -0.7 - k * 0.22); dett.lineTo(l * (0.86 + k * 0.08), -0.66 - k * 0.24); }   // anelli delle corna
  }
  muso.moveTo(-0.5, -0.62);
  muso.bezierCurveTo(-0.62, -0.2, -0.38, 0.25, -0.32, 0.6);
  muso.bezierCurveTo(-0.34, 0.95, -0.15, 1.08, 0, 1.08);
  muso.bezierCurveTo(0.15, 1.08, 0.34, 0.95, 0.32, 0.6);
  muso.bezierCurveTo(0.38, 0.25, 0.62, -0.2, 0.5, -0.62);
  muso.quadraticCurveTo(0, -0.8, -0.5, -0.62);
  cerchio(oro, 0, 0.92, 0.15);   // l'anello al naso
  const occhi = new Path2D();
  for (const l of [1, -1]) { occhi.moveTo(l * 0.1, -0.12); occhi.quadraticCurveTo(l * 0.24, -0.24, l * 0.38, -0.2); occhi.quadraticCurveTo(l * 0.26, -0.06, l * 0.1, -0.12); }
  LAB_TESTA = { corna, muso, dett, oro, occhi };
  return LAB_TESTA;
}
function minotauro(g, s, st, ts, a, w) {
  const T = labTesta(), corna = T.corna, muso = T.muso, occhi = T.occhi, dett = new Path2D(T.dett), oro = new Path2D(T.oro);   // copie: si aggiungono riccioli e labrys
  for (let k = -1; k <= 1; k++) spirale(dett, k * 0.17, -0.55 + Math.abs(k) * 0.04, 0.01, 0.07, 1.3, ts * 0.8 + k, 1);   // riccioli sulla fronte
  // la labrys, la doppia ascia di Creta, che gira sopra le corna
  const q = 0.72 + 0.28 * Math.cos(ts * 0.9), yA = -2.25;
  oro.moveTo(0, yA - 0.6); oro.lineTo(0, yA + 0.55);
  for (const l of [1, -1]) {   // le due lame a mezzaluna
    const e = l * q;
    oro.moveTo(e * 0.06, yA - 0.16); oro.quadraticCurveTo(e * 0.3, yA - 0.2, e * 0.62, yA - 0.48); oro.quadraticCurveTo(e * 0.42, yA, e * 0.62, yA + 0.48); oro.quadraticCurveTo(e * 0.3, yA + 0.2, e * 0.06, yA + 0.16); oro.closePath();
    oro.moveTo(e * 0.5, yA - 0.3); oro.quadraticCurveTo(e * 0.36, yA, e * 0.5, yA + 0.3);
  }
  const ira = 0.6 + s.colpo * 0.8 + s.bassi * 0.4;
  g.globalCompositeOperation = 'lighter';
  luce(g, 0, -0.2, 2.6, 350, a * (0.25 + s.colpo * 0.2));
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = `rgba(14,3,10,${0.85 * a})`; g.fill(muso); g.fill(corna);
  neon(g, corna, hsl(40, 100, 62), w * 1.4, a * (0.8 + s.medi * 0.5));
  neon(g, muso, hsl(350, 100, 58), w * 1.5, a * (0.7 + s.bassi * 0.6));
  neon(g, dett, hsl(15, 100, 62), w, a * (0.6 + s.alti * 0.6), false);
  neon(g, oro, hsl(48, 100, 62), w * 1.2, a * (0.7 + s.colpo * 0.5));
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = hsl(0, 100, 55, 0.7 * a); g.fill(occhi);
  for (const l of [1, -1]) luce(g, l * 0.24, -0.16, 0.22 * ira, 0, a * ira);
  // sbuffi di vapore dalle narici sui battiti
  for (let i = st.sbuffi.length - 1; i >= 0; i--) {
    const e = ts - st.sbuffi[i];
    if (e > 1.6 || e < 0) { st.sbuffi.splice(i, 1); continue; }
    for (const l of [1, -1]) for (let k = 0; k < 4; k++) {
      const d = e * (0.8 + k * 0.25);
      luce(g, l * (0.15 + d * 0.5), 0.8 + d * 0.75 + k * 0.05, 0.12 + d * 0.45, 195 + k * 10, a * 0.4 * (1 - e / 1.6));
    }
  }
  g.globalCompositeOperation = 'source-over';
}

// una figura con le ali di piume e cera, vista di fronte; perse(l, i) dice se la piuma i dell'ala l è già caduta
function alato(g, s, x, y, sc, batt, perse, h, forza, w) {
  if (forza <= 0.01) return;
  g.save(); g.translate(x, y); g.scale(sc, sc);
  const pi = new Path2D(), bracci = new Path2D(), corpo = new Path2D(), ws = w / sc;
  for (const l of [-1, 1]) {
    const e = 0.2 + batt * 0.6, ax = l * 0.06, ay = -0.05, tx = ax + l * Math.cos(e) * 0.62, ty = ay - Math.sin(e) * 0.62;
    bracci.moveTo(ax, ay); bracci.lineTo(tx, ty);
    for (let i = 0; i < 10; i++) {
      if (perse && perse(l, i)) continue;
      const u = i / 9, bx = lerp(ax, tx, 0.12 + 0.88 * u), by = lerp(ay, ty, 0.12 + 0.88 * u);
      const f = e - 1.35 + u * 1.15, dx = l * Math.cos(f), dy = -Math.sin(f), lun = 0.2 + 0.2 * u;
      const nx = -dy * 0.035, ny = dx * 0.035, ex = bx + dx * lun, ey = by + dy * lun, mx = (bx + ex) / 2, my = (by + ey) / 2;
      pi.moveTo(bx, by); pi.quadraticCurveTo(mx + nx, my + ny, ex, ey); pi.quadraticCurveTo(mx - nx, my - ny, bx, by);
      pi.moveTo(bx, by); pi.lineTo(ex, ey);
    }
  }
  cerchio(corpo, 0, -0.15, 0.06);
  corpo.moveTo(-0.05, -0.06); corpo.lineTo(0.05, -0.06); corpo.lineTo(0.035, 0.14); corpo.lineTo(-0.035, 0.14); corpo.closePath();
  corpo.moveTo(-0.02, 0.14); corpo.lineTo(-0.05, 0.36); corpo.moveTo(0.02, 0.14); corpo.lineTo(0.045, 0.35);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = hsl(h, 60, 70, 0.25 * forza); g.fill(pi);
  luce(g, 0, -0.02, 0.5, h, 0.45 * forza); g.fillStyle = hsl(45, 100, 70, 0.5 * forza); g.fill(corpo); g.globalCompositeOperation = 'source-over';
  neon(g, pi, hsl(h, 90, 75), ws, 0.6 * forza, false);
  neon(g, bracci, hsl(h + 10, 100, 60), ws * 1.4, 0.8 * forza);
  neon(g, corpo, hsl(45, 100, 75), ws * 1.2, 0.9 * forza);
  g.restore();
}
// dove volano Icaro e Dedalo (schermo): [x, y, grandezza]
function labIcaro(ts, L, A, U) {
  if (ts <= 48.5) { const u = morbido(ts, 39.5, 48.5); return [lerp(L / 2, L * 0.64, u) + Math.sin(u * TAU) * L * 0.05, lerp(A * 0.78, A * 0.29, u), lerp(0.03, 0.13, liscio(u * 1.3)) * U]; }
  const vola = t => [L * 0.64 + Math.sin((t - 48.5) * 1.3) * L * 0.015, A * 0.29 - A * 0.025 * morbido(t, 48.5, 53), U * 0.13];
  if (ts <= LAB_CADUTA) return vola(ts);
  const p = vola(LAB_CADUTA), e = Math.min(ts, LAB_TUFFO) - LAB_CADUTA;
  return [p[0] + L * 0.03 * e, p[1] + A * 0.095 * e * e, U * lerp(0.13, 0.1, e / 2.2)];
}
function labDedalo(ts, L, A, U) {
  if (ts <= 49) { const u = morbido(ts, 40.2, 49); return [lerp(L / 2, L * 0.38, u) - Math.sin(u * TAU) * L * 0.04, lerp(A * 0.78, A * 0.4, u), lerp(0.03, 0.11, liscio(u * 1.3)) * U]; }
  const v = morbido(ts, 49, 60.5); return [lerp(L * 0.38, L * 0.1, v), lerp(A * 0.4, A * 0.44, v), lerp(0.11, 0.03, v) * U];
}
const labStacco = (l, i) => 50 + (9 - i) * 0.5 + (l > 0 ? 0.22 : 0);   // quando si stacca la piuma i dell'ala l
function labPiumaLocale(l, i) {   // dove sta la piuma (centro e angolo) sull'ala ferma
  const e = 0.2, ax = l * 0.06, ay = -0.05, tx = ax + l * Math.cos(e) * 0.62, ty = ay - Math.sin(e) * 0.62, u = i / 9;
  const bx = lerp(ax, tx, 0.12 + 0.88 * u), by = lerp(ay, ty, 0.12 + 0.88 * u), f = e - 1.35 + u * 1.15, lun = 0.2 + 0.2 * u;
  return [bx + l * Math.cos(f) * lun / 2, by - Math.sin(f) * lun / 2, Math.atan2(-Math.sin(f), l * Math.cos(f)), lun];
}

// ---- gli atti nuovi del labirinto (16/12/2026): La spada di Teseo e La corona di Arianna ----
// il duello: dove sta la spada (mano e angolo), quanto la testa si lancia (carica) e quanto è respinta (urto)
function labDuello(e) {
  let w = 0, carica = 0, urto = 0;
  for (const c of LAB_COLPI) {
    const d = e - c;
    if (d > -0.16 && d < 0) w = Math.max(w, ((d + 0.16) / 0.16) ** 2); else if (d >= 0) w = Math.max(w, Math.exp(-d * 3.2));
    carica += finestra(d, -0.6, -0.05, 0.3);
    if (d >= 0) urto = Math.max(urto, Math.exp(-d * 5));
  }
  const af = morbido(e, 6.3, 7), lancio = clamp((e - 7) / 0.2, 0, 1) ** 2;
  return { px: lerp(3.5, 4.35 - 0.7 * lancio, af), py: lerp(-1.6, -3.5, af), ang: lerp(-1.14 - 0.75 * w, -Math.PI + 0.03, af), carica, urto, w };
}
// la spada greca a foglia (la mano sta nell'origine, la lama lungo +x)
function labSpada(p) {
  p.moveTo(0.25, -0.09); p.quadraticCurveTo(1.2, -0.06, 2, -0.17); p.quadraticCurveTo(2.75, -0.2, 3.1, 0); p.quadraticCurveTo(2.75, 0.2, 2, 0.17); p.quadraticCurveTo(1.2, 0.06, 0.25, 0.09); p.closePath();
  p.moveTo(0.32, 0); p.lineTo(2.8, 0);
  p.moveTo(0.26, -0.36); p.quadraticCurveTo(0.12, 0, 0.26, 0.36); p.lineTo(0.13, 0.36); p.quadraticCurveTo(0, 0, 0.13, -0.36); p.closePath();
  p.moveTo(0.06, -0.065); p.lineTo(-0.44, -0.065); p.moveTo(0.06, 0.065); p.lineTo(-0.44, 0.065);
  for (let i = 0; i < 4; i++) { p.moveTo(-0.06 - i * 0.1, -0.065); p.lineTo(-0.1 - i * 0.1, 0.065); }
  cerchio(p, -0.56, 0, 0.12);
}
// lo scudo tondo di Teseo: orlo, greca tutt'intorno, stella a sedici punte
function labScudo(p, stella, r, rot) {
  cerchio(p, 0, 0, r); cerchio(p, 0, 0, r * 0.93); cerchio(p, 0, 0, r * 0.66);
  const n = 18, d = TAU / n, r0 = r * 0.7, h = r * 0.19, pt = (a, q) => [Math.cos(a) * (r0 + h * q), Math.sin(a) * (r0 + h * q)];
  for (let i = 0; i < n; i++) {   // la greca: un gancio per ogni passo
    const a = rot + i * d;
    [[0, 0], [0, 1], [0.78, 1], [0.78, 0.32], [0.36, 0.32], [0.36, 0.66], [0.58, 0.66]].forEach(([u, q], j) => { const [x, y] = pt(a + u * d, q); j ? p.lineTo(x, y) : p.moveTo(x, y); });
    const [x1, y1] = pt(a, 0), [x2, y2] = pt(a - d * 0.22, 0); p.moveTo(x1, y1); p.lineTo(x2, y2);
  }
  for (let i = 0; i <= 32; i++) { const a = -rot * 0.6 + i * TAU / 32, q = r * (i % 2 ? 0.26 : i % 4 ? 0.44 : 0.6); i ? stella.lineTo(Math.cos(a) * q, Math.sin(a) * q) : stella.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  cerchio(stella, 0, 0, r * 0.13);
}
// Teseo affronta il Minotauro (coordinate del labirinto): scudo, spada, scintille dei colpi, poi le crepe e i cocci
function labTeseo(g, s, e, tn, w) {
  const D = labDuello(e), vis = morbido(e, 0.2, 1.6) * (1 - morbido(e, 8.4, 9.6));
  const colpo = [2.56, -4.53], fronte = [0.55, -3.5];
  if (vis > 0.01) {
    const sx = 4.7 - 0.45 * D.carica + 0.15 * D.urto, sy = -1.25 - 0.3 * D.carica + Math.sin(tn * 2.1) * 0.05, scudo = new Path2D(), stella = new Path2D(), spada = new Path2D();
    labScudo(scudo, stella, 1.15, tn * 0.3); labSpada(spada);
    g.globalCompositeOperation = 'lighter'; luce(g, sx, sy, 3.4, 200, 0.3 * vis); g.globalCompositeOperation = 'source-over';
    g.save(); g.translate(sx, sy);
    g.fillStyle = `rgba(4,10,24,${0.8 * vis})`; g.beginPath(); g.arc(0, 0, 1.15, 0, TAU); g.fill();
    neon(g, scudo, hsl(200, 100, 62), w * 1.1, vis * (0.7 + s.medi * 0.5 + D.carica * 0.5), false);
    neon(g, stella, hsl(48, 100, 66), w * 1.1, vis * (0.7 + s.colpo * 0.5));
    g.restore();
    g.save(); g.translate(D.px, D.py); g.rotate(D.ang);
    g.fillStyle = `rgba(6,14,26,${0.7 * vis})`; g.fill(spada);
    neon(g, spada, hsl(188, 100, 74), w * 1.3, vis * (0.9 + s.alti * 0.5 + D.w * 0.8));
    g.restore();
  }
  // le scintille di ogni colpo sul corno
  const raggi = new Path2D();
  g.globalCompositeOperation = 'lighter';
  for (const c of LAB_COLPI) {
    const d = e - c;
    if (d < 0 || d > 0.7) continue;
    const k = 1 - d / 0.7;
    luce(g, colpo[0], colpo[1], 0.6 + d * 4, 50, k * k * 1.3);
    for (let j = 0; j < 14; j++) { const a = hash(j * 3.3 + c) * TAU, v = 2 + hash(j * 7.1 + c) * 5, r0 = v * d * 0.75, r1 = v * d + 0.25 * k; raggi.moveTo(colpo[0] + Math.cos(a) * r0, colpo[1] + Math.sin(a) * r0 + d * d * 2); raggi.lineTo(colpo[0] + Math.cos(a) * r1, colpo[1] + Math.sin(a) * r1 + d * d * 2); }
  }
  g.globalCompositeOperation = 'source-over';
  neon(g, raggi, hsl(48, 100, 72), w, 1.1, true);
  // l'affondo: lampo, onda d'urto, crepe che si allargano dalla fronte
  const d = e - LAB_AFFONDO;
  if (d > 0 && d < 3) {
    const crepe = new Path2D(), q = clamp(d / 0.8, 0, 1), via = 1 - morbido(d, 1.2, 2.6);
    for (let j = 0; j < 9; j++) {
      const a0 = j * TAU / 9 + hash(j) * 0.5, pts = [fronte];
      for (let i = 1; i <= 6; i++) { const r = i * 0.42 * (0.7 + 0.6 * hash(j * 5 + i)), a = a0 + (hash(j * 9 + i * 3) - 0.5) * 0.9; pts.push([fronte[0] + Math.cos(a) * r, fronte[1] + Math.sin(a) * r]); }
      spezzata(crepe, pts, q);
    }
    neon(g, crepe, hsl(50, 100, 78), w * 1.2, via * 1.2, true);
    if (d < 1.4) { const onda = new Path2D(); cerchio(onda, fronte[0], fronte[1], 0.4 + d * 6.5); cerchio(onda, fronte[0], fronte[1], 0.2 + d * 4); neon(g, onda, hsl(190, 100, 78), w * 1.6, (1 - d / 1.4) * 1.3, false); }
    g.globalCompositeOperation = 'lighter'; luce(g, fronte[0], fronte[1], 1 + d * 5, 50, Math.exp(-d * 2.6) * 1.4); g.globalCompositeOperation = 'source-over';
  }
  // i cocci: la testa va in pezzi che volano via girando
  const dr = e - 7.9;
  if (dr > 0 && dr < 3.2) {
    const cocci = new Path2D(), oro = new Path2D();
    g.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 46; j++) {
      const t0 = hash(j * 2.1) * 0.7, dd = dr - t0;
      if (dd < 0 || dd > 2.4) continue;
      const a = hash(j * 5.7) * TAU, r0 = Math.sqrt(hash(j * 1.3)) * 2.1, x0 = 0.5 + Math.cos(a) * r0 * 0.75, y0 = -3.3 + Math.sin(a) * r0;
      const v = 0.9 + hash(j * 8.3) * 2.4, f = 1 - Math.exp(-dd * 1.5), x = x0 + Math.cos(a) * v * f * 2.2, y = y0 + Math.sin(a) * v * f * 2.2 + dd * dd * 0.35;
      const gr = 0.14 + hash(j * 4.4) * 0.24, rot = a + dd * (2 + hash(j) * 5) * (j % 2 ? 1 : -1), p = j % 3 ? cocci : oro;
      for (let i = 0; i <= 3; i++) { const b = rot + i * TAU / 3, q = gr * (i % 3 === 1 ? 0.55 : 1); i ? p.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q) : p.moveTo(x + Math.cos(b) * q, y + Math.sin(b) * q); }
      if (j % 4 === 0) luce(g, x, y, 0.2, 20, (1 - dd / 2.4));
    }
    g.globalCompositeOperation = 'source-over';
    const k = 1 - morbido(dr, 1.2, 3.2);
    neon(g, cocci, hsl(352, 100, 60), w, k, false);
    neon(g, oro, hsl(42, 100, 62), w, k, false);
  }
}
// la parte del filo dalla frazione «da» fino in fondo (quella che la torcia ha già ripercorso)
function labFiloDa(p, pts, da) {
  const n = pts.length - 1, f = clamp(da, 0, 1) * n, k = Math.floor(f);
  if (k >= n) return;
  const a = pts[k], b = pts[k + 1], u = f - k;
  p.moveTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u));
  for (let i = k + 1; i <= n; i++) p.lineTo(pts[i][0], pts[i][1]);
}
// la nave di Teseo che torna ad Atene con la vela nera (unità = la sua lunghezza; origine sulla linea d'acqua)
function labNave(g, s, x, y, sc, a, tn, w) {
  const scafo = new Path2D(), legno = new Path2D(), vela = new Path2D(), remi = new Path2D(), ws = w / sc;
  scafo.moveTo(-0.5, -0.03); scafo.quadraticCurveTo(-0.3, 0.09, 0, 0.09); scafo.quadraticCurveTo(0.38, 0.09, 0.64, 0.035);
  scafo.lineTo(0.5, -0.03); scafo.quadraticCurveTo(0, 0.015, -0.5, -0.03); scafo.closePath();
  legno.moveTo(-0.5, -0.03); legno.bezierCurveTo(-0.64, -0.2, -0.6, -0.42, -0.42, -0.4);   // la poppa che si arriccia
  for (let i = -1; i <= 1; i++) { legno.moveTo(-0.44, -0.4); legno.lineTo(-0.3, -0.46 + i * 0.045); }
  legno.moveTo(0.5, -0.03); legno.quadraticCurveTo(0.58, -0.12, 0.54, -0.24);
  legno.moveTo(0, 0); legno.lineTo(0, -0.66); legno.moveTo(-0.3, -0.6); legno.lineTo(0.3, -0.6);
  legno.moveTo(0, -0.66); legno.lineTo(-0.46, -0.06); legno.moveTo(0, -0.66); legno.lineTo(0.48, -0.06);
  cerchio(legno, 0.46, 0.02, 0.022);   // l'occhio dipinto a prua
  const gonfia = 0.05 + 0.02 * Math.sin(tn * 1.3);
  vela.moveTo(-0.29, -0.6); vela.lineTo(0.29, -0.6); vela.quadraticCurveTo(0.3 + gonfia, -0.36, 0.26, -0.15); vela.quadraticCurveTo(0, -0.11, -0.26, -0.15); vela.quadraticCurveTo(-0.3 + gonfia, -0.36, -0.29, -0.6); vela.closePath();
  for (let i = 0; i < 8; i++) { const xr = -0.34 + i * 0.09, o = Math.sin(tn * 2.4) * 0.05; remi.moveTo(xr, 0.02); remi.lineTo(xr - 0.07 + o, 0.15); }
  g.save(); g.translate(x, y + Math.sin(tn * 1.6) * sc * 0.02); g.rotate(Math.sin(tn * 1.1) * 0.03); g.scale(sc, sc);
  g.fillStyle = `rgba(2,1,6,${0.95 * a})`; g.fill(vela); g.fill(scafo);
  neon(g, vela, hsl(275, 80, 62), ws * 0.9, a * (0.45 + s.medi * 0.3), false);
  neon(g, scafo, hsl(34, 100, 58), ws, a * 0.7, false);
  neon(g, legno, hsl(30, 90, 58), ws * 0.7, a * 0.55, false);
  neon(g, remi, hsl(40, 80, 68), ws * 0.6, a * 0.5, false);
  g.restore();
}
// la notte dopo il tramonto (coordinate dello schermo): le stelle, la corona di Arianna che sale dal labirinto e diventa
// una costellazione, il toro Asterione (il nome del Minotauro: «lo stellato»), la nave dalla vela nera, le stelle cadenti
const LAB_CORONA = Array.from({ length: 7 }, (_, i) => { const th = lerp(0.1, 0.9, i / 6) * Math.PI; return [Math.cos(th), Math.sin(th) * 0.7 + (i % 2 ? 0.04 : -0.02)]; });
const LAB_TORO = [-1, 1].map(l => [[l * 1.05, -1.52], [l * 1.27, -0.98], [l * 0.45, -0.56], [l * 0.24, -0.16], [l * 0.32, 0.6], [0, 0.95]]);   // le stelle sulla testa del toro: corno, occhio, guancia, naso
function labNotte(g, s, st, Z, L, A, U, e, tn, nott, oriz, w) {
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) luce(g, (0.2 + i * 0.3 + 0.04 * Math.sin(tn * 0.1 + i * 2)) * L, oriz * (0.35 + 0.2 * Math.sin(i * 2.2)), U * 0.5, 250 + i * 25, nott * 0.13);   // veli di nebbia stellare
  for (const [x, y, q] of Z.stelle) luce(g, x * L, y * oriz * 0.97, U * 0.0045 * (0.6 + q) * (q > 0.9 ? 1.8 : 1), 190 + q * 80, nott * (0.35 + 0.35 * Math.sin(tn * (1 + q * 2) + q * 40) + s.alti * 0.35));
  // la luna sale dall'orizzonte con le corna in su, come le corna di consacrazione di Creta; la sua strada di luce porta al labirinto
  const lu = morbido(e, 0.3, 9), mx = L / 2, my = lerp(oriz + 0.1 * U, 0.25 * A, lu), mr = 0.062 * U;
  g.save(); g.beginPath(); g.rect(0, 0, L, oriz); g.clip();
  luce(g, mx, my, mr * 4.5, 50, nott * (0.4 + s.bassi * 0.15));
  const luna = new Path2D(), ombra = new Path2D();
  luna.arc(mx, my, mr, -0.499, Math.PI + 0.499, false); luna.arc(mx, my - mr * 0.42, mr * 0.88, Math.PI + 0.0667, -0.0667, true); luna.closePath();
  cerchio(ombra, mx, my, mr * 0.985);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = hsl(46, 90, 80, nott); g.fill(luna);
  neon(g, luna, hsl(46, 100, 70), w, nott * (0.8 + s.medi * 0.4));
  neon(g, ombra, hsl(230, 60, 60), w * 0.5, nott * 0.25, false);
  g.restore();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) { const q = (i + 0.5) / 16, y = oriz + (0.8 * A - oriz) * q; luce(g, mx + Math.sin(tn * 2.2 + i * 2.1) * U * 0.012 * (1 + q * 3), y, U * (0.012 + q * 0.03), 46, nott * lu * (0.3 + 0.3 * Math.sin(tn * 3.7 + i * 1.3))); }
  for (let i = 0; i < 26; i++) {   // il riflesso delle stelle sul mare
    const q = hash(i * 3.7), x = hash(i * 1.9) * L, y = oriz + (A - oriz) * (0.05 + 0.9 * q * q);
    luce(g, x + Math.sin(tn * 1.3 + i) * U * 0.01, y, U * (0.006 + 0.012 * q), 200, nott * Math.max(0, Math.sin(tn * (1.5 + q) + i * 2)) * 0.5);
  }
  // dal labirinto partono cerchi di luce sull'acqua
  const cerchi = new Path2D();
  for (let i = 0; i < 3; i++) { const r = (tn * 0.2 + i / 3) % 1, rx = U * (0.2 + 0.55 * r); cerchi.moveTo(L / 2 + rx, 0.82 * A); cerchi.ellipse(L / 2, 0.82 * A, rx, rx * 0.22, 0, 0, TAU); }
  neon(g, cerchi, hsl(46, 100, 65), w * 0.7, nott * (0.18 + s.bassi * 0.25), false);
  // le stelle cadenti, sui battiti
  if (s.battito && nott > 0.5 && Math.random() < 0.5) st.cadenti.push({ t: tn, x: (0.1 + Math.random() * 0.8) * L, y: Math.random() * 0.2 * A, a: 2.3 + Math.random() * 0.5 });
  const met = new Path2D();
  for (let i = st.cadenti.length - 1; i >= 0; i--) {
    const m = st.cadenti[i], d = tn - m.t;
    if (d > 0.9 || d < 0) { st.cadenti.splice(i, 1); continue; }
    const x = m.x + Math.cos(m.a) * d * U * 0.55, y = m.y + Math.sin(m.a) * d * U * 0.55;
    met.moveTo(x, y); met.lineTo(x - Math.cos(m.a) * U * 0.08, y - Math.sin(m.a) * U * 0.08);
  }
  neon(g, met, hsl(190, 100, 82), w * 0.8, 0.8, false);
  // la nave va verso l'orizzonte
  const pn = Math.pow(clamp(e / 15, 0, 1), 0.85), nx = lerp(0.67, 0.9, pn) * L, ny = lerp(0.78, oriz / A + 0.045, pn) * A, nsz = lerp(0.19, 0.065, pn) * U, visN = morbido(e, 0.3, 2);
  const scia = new Path2D();
  for (const l of [-1, 1]) { scia.moveTo(nx - nsz * 0.45, ny + nsz * 0.03); scia.quadraticCurveTo(nx - nsz * 1.1, ny + nsz * (0.1 + l * 0.06), nx - nsz * 2.1, ny + nsz * (0.3 + l * 0.2)); }
  neon(g, scia, hsl(195, 100, 72), w * 0.7, visN * (0.3 + s.alti * 0.3), false);
  labNave(g, s, nx, ny, nsz, visN, tn, w);
  // la corona: sette luci salgono a spirale dal centro del labirinto fino al loro posto in cielo
  const C = [0.24 * L, 0.19 * A], R = 0.14 * U, posto = LAB_CORONA.map(([x, y]) => [C[0] + x * R, C[1] + y * R]);
  const sale = i => liscio((e - 1.5 - i * 0.3) / 5.2);
  const dove = (i, p) => [lerp(L / 2, posto[i][0], p) + Math.sin(p * TAU * 1.25 + i * 0.9) * U * 0.1 * Math.sin(Math.PI * p), lerp(0.82 * A, posto[i][1], p) - Math.sin(Math.PI * p) * A * 0.05];
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const p = sale(i);
    if (p <= 0) continue;
    const [x, y] = dove(i, p), gemma = i === 3, hue = 40 + i * 6;
    if (p < 1) for (let j = 1; j <= 10; j++) { const q = p - j * 0.013; if (q > 0) { const [tx, ty] = dove(i, q); luce(g, tx, ty, U * 0.014 * (1 - j / 12), hue, 0.6 * (1 - j / 11)); } }
    luce(g, x, y, U * (gemma ? 0.03 : 0.02) * (1 + s.bassi * 0.3 + 0.15 * Math.sin(tn * 3 + i)), hue, 1);
  }
  luce(g, L / 2, 0.82 * A, U * 0.16, 45, finestra(e, 1.2, 5, 1.5) * (0.4 + s.colpo * 0.2));   // il bagliore da cui partono
  g.globalCompositeOperation = 'source-over';
  const lega = morbido(e, 8.3, 10.3);
  if (lega > 0.01) {   // il filo che le lega e le punte del diadema
    const arco = new Path2D(), punte = new Path2D(), su = morbido(e, 9.8, 11.5);
    spezzata(arco, posto, lega);
    posto.forEach(([x, y], i) => {
      const h = R * (i === 3 ? 0.62 : i % 2 ? 0.3 : 0.44) * su;
      if (h < 0.5) return;
      punte.moveTo(x, y); punte.lineTo(x, y - h); poligono(punte, x, y - h - R * 0.07, R * 0.07, 4, Math.PI / 2);
      if (i === 3) for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + tn * 0.3; punte.moveTo(x + Math.cos(a) * R * 0.2, y + Math.sin(a) * R * 0.2); punte.lineTo(x + Math.cos(a) * R * (0.34 + 0.12 * s.colpo), y + Math.sin(a) * R * (0.34 + 0.12 * s.colpo)); }
    });
    neon(g, arco, hsl(48, 100, 68), w * 0.9, nott * (0.7 + s.medi * 0.5), false);
    neon(g, punte, hsl(320, 90, 72), w * 0.7, nott * su * (0.6 + s.alti * 0.6), false);
    g.globalCompositeOperation = 'lighter';   // la corona si specchia nel mare
    for (let i = 0; i < 7; i++) luce(g, posto[i][0] + Math.sin(tn * 2 + i) * U * 0.008, oriz + A * (0.03 + 0.035 * i), U * (0.012 + 0.004 * i), 46, lega * (0.25 + 0.25 * Math.sin(tn * 3 + i * 1.9)));
    g.globalCompositeOperation = 'source-over';
  }
  // Asterione: le stelle del toro si accendono una alla volta, poi le linee, e dietro traspare la testa del Minotauro
  const T = [0.77 * L, 0.3 * A], RT = 0.1 * U, toro = morbido(e, 5.5, 7.5);
  if (toro > 0.01) {
    const linee = new Path2D(), fino = morbido(e, 8, 12), ombra = morbido(e, 10, 13.5) * nott;
    if (ombra > 0.01) { g.save(); g.translate(T[0], T[1]); g.scale(RT, RT); minotauro(g, s, st.cielo, tn, 0.24 * ombra, w / RT); g.restore(); }
    g.globalCompositeOperation = 'lighter';
    LAB_TORO.forEach((ramo, j) => {
      const pts = ramo.map(([x, y]) => [T[0] + x * RT, T[1] + y * RT]);
      spezzata(linee, pts, fino);
      pts.forEach(([x, y], i) => { const acc = morbido(e, 5.5 + i * 0.5 + j * 0.25, 6.3 + i * 0.5 + j * 0.25), occhio = j === 1 && i === 3; luce(g, x, y, U * (occhio ? 0.034 * (1 + s.bassi * 0.5 + s.colpo * 0.3) : 0.02) * acc, occhio ? 12 : 205, acc); });
    });
    for (let i = 0; i < 6; i++) luce(g, T[0] + 0.24 * RT + Math.sin(tn * 2 + i) * U * 0.008, oriz + A * (0.03 + 0.04 * i), U * (0.012 + 0.004 * i), 12, toro * (0.22 + 0.22 * Math.sin(tn * 3.3 + i * 1.7)));   // l'occhio rosso si specchia
    for (let i = 0; i < 7; i++) luce(g, T[0] + RT * (2.1 + 0.3 * Math.cos(i * 2.4) * (0.4 + hash(i))), T[1] + RT * (-0.6 + 0.26 * Math.sin(i * 2.4) * (0.4 + hash(i * 3))), U * 0.008, 210, toro * (0.6 + 0.4 * Math.sin(tn * 4 + i)));   // le Pleiadi
    g.globalCompositeOperation = 'source-over';
    neon(g, linee, hsl(200, 100, 70), w * 0.8, nott * (0.5 + s.medi * 0.4), false);
  }
  g.globalCompositeOperation = 'source-over';
}

scena({
  id: 'labirinto', nome: 'Il labirinto del Minotauro', tema: 'Miti e creature',
  storia: [['Il seme del labirinto', 13], ['Il filo di Arianna', 16], ['Il Minotauro', 12], ['La spada di Teseo', 14], ['Le ali di Icaro', 14], ['La cera si scioglie', 13], ['La corona di Arianna', 15]],
  foto: 24,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), tn = s.ts, ts = labT(tn), Z = labFissi(), wpx = Math.max(1, U * 0.0026);   // ts: il copione; tn: il tempo vero
    if (!st.sbuffi) { st.sbuffi = []; st.anelli = []; st.calore = []; st.cadenti = []; st.cielo = { sbuffi: [] }; st.phI = 0; st.phD = 1; }
    // gli atti nuovi: il duello (il Minotauro va in pezzi, la torcia torna indietro lungo il filo) e la notte
    const eS = tn - LAB_SPADA, eN = tn - LAB_NOTTE, rompe = morbido(eS, 7.9, 9.6), daOro = 1 - liscio((eS - 9.2) / 4.4), nott = morbido(eN, 0, 5);
    const tsP = ts + Math.max(0, eN);   // piume e cerchi sull'acqua continuano anche a copione fermo
    const [kz0, rot, incl, oy] = curva(LAB_CAMERA, ts);
    const kz = lerp(kz0, Math.min(kz0, 0.072), morbido(eS, 8.8, 12.5));   // al ritorno di Teseo la camera si allontana, e poi resta finché non lo fa il copione
    const giorno = morbido(ts, 38, 43) * (1 - 0.55 * morbido(ts, 56, 60)) * (1 - 0.9 * nott);
    // dove è arrivato il filo (a velocità costante lungo il cammino)
    let u = clamp((ts - 12.6) / 12.8, 0, 1); u = lerp(u, liscio(u), 0.35);
    const meta = u * Z.tot;
    let lo = 0, hi = Z.lun.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (Z.lun[m] < meta) lo = m; else hi = m; }
    const fino = (lo + clamp((meta - Z.lun[lo]) / ((Z.lun[hi] - Z.lun[lo]) || 1), 0, 1)) / (Z.filo.length - 1);
    const testa = Z.filo[Math.min(Z.filo.length - 1, Math.round(fino * (Z.filo.length - 1)))];
    const segui = 0.42 * finestra(ts, 12.5, 26, 2.5);
    const torcia = Z.filo[Math.round(daOro * (Z.filo.length - 1))], seguiR = 0.45 * finestra(eS, 9.4, 13.6, 2.4);   // la torcia che torna
    const camx = lerp(lerp(LAB_C[0], testa[0], segui), torcia[0], seguiR), camy = lerp(lerp(LAB_C[1], testa[1], segui), torcia[1], seguiR);
    // il mare (sempre, copre tutta la tela) e, quando la camera si inclina, il cielo con il sole
    const oriz = lerp(-0.5, 0.46, incl) * A;
    g.fillStyle = hsl(lerp(215, 200, giorno), 65, 4 + giorno * 10); g.fillRect(0, 0, L, A);
    const sole = [L * 0.76, lerp(A * 0.5, A * 0.18, morbido(ts, 38, 45)) + A * 0.22 * morbido(ts, 56.5, 62) + A * 0.3 * morbido(eN, -0.5, 5.5)], rs = U * 0.07 * (1 + 0.35 * morbido(ts, 49, 54)) * (1 + s.bassi * 0.1);
    if (oriz > 1) {
      const c1 = giorno, cielo = g.createLinearGradient(0, 0, 0, oriz), tram = morbido(ts, 55, 60);
      cielo.addColorStop(0, hsl(lerp(255, 250, c1), 60, Math.max(2, lerp(5, 20, c1) - tram * 8))); cielo.addColorStop(0.6, hsl(lerp(280, lerp(310, 250, nott), c1), 60, Math.max(5, lerp(10, 38, c1) - tram * 12 + nott * 4))); cielo.addColorStop(1, hsl(lerp(330, 395, c1 - tram * 0.3), 90, Math.max(8, lerp(20, 62, c1) - tram * 14 + nott * 6)));
      g.fillStyle = cielo; g.fillRect(0, 0, L, oriz);
      g.save(); g.beginPath(); g.rect(0, 0, L, oriz); g.clip();   // il sole tramonta dietro l'orizzonte
      g.globalCompositeOperation = 'lighter';
      luce(g, sole[0], sole[1], rs * 5, 30, 0.55 * giorno);
      const raggi = new Path2D();
      for (let i = 0; i < 40; i++) { const a = i * TAU / 40 + tn * 0.04, r1 = rs * (1.35 + 0.6 * s.v[(i * 7) % 48] + (i % 2) * 0.35 + 0.6 * morbido(ts, 49, 54)); raggi.moveTo(sole[0] + Math.cos(a) * rs * 1.15, sole[1] + Math.sin(a) * rs * 1.15); raggi.lineTo(sole[0] + Math.cos(a) * r1, sole[1] + Math.sin(a) * r1); }
      neon(g, raggi, hsl(42, 100, 62), wpx, giorno * (1 - nott) * (0.5 + s.medi * 0.6), false);
      // anelli di calore sui battiti, quando il sole scioglie la cera
      if (s.battito && ts > 48.5 && ts < 57) st.calore.push(ts);
      const cal = new Path2D();
      for (let i = st.calore.length - 1; i >= 0; i--) { const e = ts - st.calore[i]; if (e > 1.5 || e < 0) { st.calore.splice(i, 1); continue; } cerchio(cal, sole[0], sole[1], rs * (1.3 + e * 2.2)); }
      neon(g, cal, hsl(28, 100, 60), wpx * 1.2, 0.6 * giorno, false);
      luce(g, sole[0], sole[1], rs * 1.8, 45, giorno);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = hsl(48, 100, 85, giorno); g.beginPath(); g.arc(sole[0], sole[1], rs, 0, TAU); g.fill();
      g.restore();
      // onde in prospettiva e il riflesso del sole sul mare
      const onde = new Path2D();
      for (let i = 0; i < 18; i++) {
        const q = i / 18, y = oriz + (A - oriz) * q * q + 2, fase = tn * (0.52 + 0.87 * q) + i * 1.7, amp = 1 + q * 5;
        for (let x = -20, j = 0; x <= L + 20; x += L / 40, j++) { const yy = y + Math.sin(x / L * (14 - q * 8) + fase) * amp; if (j) onde.lineTo(x, yy); else onde.moveTo(x, yy); }
      }
      neon(g, onde, hsl(lerp(200, 190, giorno), 100, 55), wpx * 0.6, incl * (0.08 + 0.12 * giorno + 0.09 * nott + s.alti * 0.2), false);
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) { const q = i / 13, y = oriz + (A - oriz) * q; luce(g, sole[0] + Math.sin(tn * 2.6 + i * 2.1) * U * 0.02 * (1 + q * 3), y, U * (0.02 + q * 0.04), 40, giorno * incl * (1 - nott) * (0.35 + 0.3 * Math.sin(tn * 4.3 + i))); }
      g.globalCompositeOperation = 'source-over';
    }
    // il mondo del labirinto (con la camera che ruota, si avvicina e poi si inclina)
    const k = kz * U;
    g.setTransform(1, 0, 0, 1, 0, 0); g.translate(L / 2, oy * A); g.scale(1, 1 - 0.78 * incl); g.rotate(rot); g.scale(k, k); g.translate(-camx, -camy);
    const w = wpx / k;
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, q] of Z.luccichii) luce(g, x, y, 0.15 + q * 0.2, 190, (1 - incl) * (0.15 + 0.3 * Math.sin(tn * (1 + q) + q * 30) + s.alti * 0.3));
    g.globalCompositeOperation = 'source-over';
    // l'isola e il pavimento di pietra
    const pav = g.createRadialGradient(LAB_C[0], LAB_C[1], 0, LAB_C[0], LAB_C[1], 11);
    pav.addColorStop(0, hsl(30, 30, 9 + giorno * 14)); pav.addColorStop(0.75, hsl(275, 30, 7 + giorno * 10)); pav.addColorStop(1, hsl(250, 35, 5 + giorno * 6));
    g.fillStyle = pav; g.fill(Z.costa);
    neon(g, Z.costa, hsl(lerp(185, 40, giorno), 100, 60), w * 1.2, 0.5 + s.bassi * 0.4, false);
    const rosso = morbido(ts, 26, 29) * (1 - morbido(ts, 36, 40)) * (1 - morbido(eS, 7.2, 10.5));   // il labirinto si tinge di rosso quando si sveglia il Minotauro
    neon(g, Z.anelli, hsl(lerp(45, 350, rosso), 100, 55), w * 0.8, 0.3 + s.medi * 0.3, false);
    neon(g, Z.fregio, hsl(lerp(45, 350, rosso), 100, 62), w * 0.8, (0.35 + s.alti * 0.6) * morbido(ts, 0.5, 4), false);
    // il seme: la croce, poi i quattro angoli, poi i punti; i muri: ogni arco unisce due capi, dal più piccolo al più grande.
    // Da 11,5 s del copione è tutto finito e non cambia più: le linee si preparano una volta sola (Z.fatto)
    const fine = morbido(ts, 11.4, 12.4) * (1 - morbido(ts, 12.4, 13.5)), punte = [];
    let seme, puntini, muri;
    if (ts >= 11.5) {
      if (!Z.fatto) {
        seme = new Path2D(); puntini = new Path2D(); muri = new Path2D();
        Z.croce.forEach(sg => spezzata(seme, sg, 1));
        Z.angoli.forEach(ang => ang.forEach(sg => spezzata(seme, sg, 1)));
        [[2, -2], [2, 2], [-2, 2], [-2, -2]].forEach(([x, y]) => cerchio(puntini, x, y, 0.16));
        Z.muri.forEach(m => spezzata(muri, m, 1));
        Z.fatto = { seme, puntini, muri };
      }
      ({ seme, puntini, muri } = Z.fatto);
    } else {
      seme = new Path2D(); puntini = new Path2D(); muri = new Path2D();
      Z.croce.forEach(sg => { const p = spezzata(seme, sg, morbido(ts, 1, 3)); if (p && ts < 3.2) punte.push(p); });
      Z.angoli.forEach((ang, i) => ang.forEach(sg => { const p = spezzata(seme, sg, morbido(ts, 2.8 + i * 0.35, 4.6 + i * 0.35)); if (p && ts < 4.8 + i * 0.35) punte.push(p); }));
      [[2, -2], [2, 2], [-2, 2], [-2, -2]].forEach(([x, y], i) => { const a = morbido(ts, 5 + i * 0.3, 5.4 + i * 0.3); if (a > 0) cerchio(puntini, x, y, 0.16 * a); });
      Z.muri.forEach((m, i) => { const a0 = 6 + i * 0.62, p = spezzata(muri, m, clamp((ts - a0) / 1.1, 0, 1)); if (p && ts < a0 + 1.15) punte.push(p); });
    }
    const mino = finestra(ts, 27, 37.5, 2.5) * (1 - rompe);   // il Minotauro c'è finché Teseo non lo manda in pezzi
    const hM = lerp(lerp(185, 350, rosso), 42, morbido(ts, 38, 43)), forzaM = (0.75 + s.bassi * 0.5 + fine * 1.2 + rosso * s.colpo * 0.8) * (1 - 0.35 * mino);
    neon(g, muri, hsl(hM, 100, 58), w * 1.7, forzaM, ts < 26 || ts > 38);   // durante il Minotauro senza anima bianca (più leggero)
    neon(g, seme, hsl(lerp(45, 20, rosso), 100, 60), w * 1.8, forzaM);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = hsl(50, 100, 70, 0.9); g.fill(puntini);
    [[2, -2], [2, 2], [-2, 2], [-2, -2]].forEach(([x, y], i) => luce(g, x, y, 0.7 * finestra(ts, 4.9 + i * 0.3, 5.6 + i * 0.3, 0.6) + 0.25 * morbido(ts, 5, 6), 50, 0.9));
    for (const [x, y] of punte) luce(g, x, y, 0.6 + s.colpo * 0.3, 45, 1);   // la punta del «gesso» che disegna
    g.globalCompositeOperation = 'source-over';
    // il filo di Arianna, con il gomitolo all'ingresso e la torcia di Teseo in testa
    const vFilo = morbido(ts, 12.3, 13) * (1 - 0.7 * morbido(ts, 36, 41));
    if (vFilo > 0.01) {
      const fFilo = Math.min(fino, daOro);
      let filo;
      if (fFilo >= 1) filo = Z.filoIntero || (Z.filoIntero = (p => (spezzata(p, Z.filo, 1), p))(new Path2D()));   // il filo intero non cambia: preparato una volta
      else { filo = new Path2D(); spezzata(filo, Z.filo, fFilo); }
      neon(g, filo, hsl(355, 100, 58), w * 1.1, vFilo * (0.8 + s.medi * 0.5), ts < 26.5);
      if (daOro < 1) {   // dove la torcia è già ripassata, il filo diventa d'oro
        let oro;
        if (daOro <= 0) oro = Z.filoOro || (Z.filoOro = (p => (labFiloDa(p, Z.filo, 0), p))(new Path2D()));   // tutto d'oro: preparato una volta
        else { oro = new Path2D(); labFiloDa(oro, Z.filo, daOro); }
        neon(g, oro, hsl(46, 100, 62), w * 1.1, vFilo * (0.8 + s.medi * 0.5), false);
        const tor = finestra(eS, 9.2, 13.9, 0.8);
        if (tor > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, torcia[0], torcia[1], 3.2, 28, 0.3 * tor); luce(g, torcia[0], torcia[1] - 0.1, 0.7 + s.colpo * 0.4 + Math.sin(tn * 23) * 0.08, 38, tor); g.globalCompositeOperation = 'source-over'; }
      }
      const gom = finestra(ts, 12.5, 27, 1.5);
      if (gom > 0.01) {
        const r = 0.55 * (1 - 0.6 * u), gp = new Path2D(), gx = -0.5, gy = 5.25;
        cerchio(gp, gx, gy, r);
        for (let i = 0; i < 4; i++) { const a = i * 0.8 + u * 12; gp.moveTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r); gp.quadraticCurveTo(gx + Math.cos(a + 1.6) * r * 0.2, gy + Math.sin(a + 1.6) * r * 0.2, gx + Math.cos(a + Math.PI) * r, gy + Math.sin(a + Math.PI) * r); }
        neon(g, gp, hsl(355, 100, 62), w, gom);
      }
      if (ts > 12.5 && ts < 27) {
        const tor = finestra(ts, 12.5, 26.2, 1.2);
        g.globalCompositeOperation = 'lighter';
        luce(g, testa[0], testa[1], 3.2, 28, 0.3 * tor);
        luce(g, testa[0], testa[1] - 0.1, 0.7 + s.colpo * 0.4 + Math.sin(ts * 23) * 0.08, 38, tor);
        g.globalCompositeOperation = 'source-over';
      }
    }
    // il Minotauro si sveglia al centro: anelli di luce sui battiti, vapore dalle narici
    if (s.battito && mino > 0.3) { st.anelli.push(tn); st.sbuffi.push(tn); }
    if (st.anelli.length) {
      const an = new Path2D();
      for (let i = st.anelli.length - 1; i >= 0; i--) { const e = tn - st.anelli[i]; if (e > 1.3 || e < 0) { st.anelli.splice(i, 1); continue; } cerchio(an, LAB_C[0], LAB_C[1], 0.8 + e * 5); }
      neon(g, an, hsl(355, 100, 60), w * 1.5, mino * 0.7, false);
    }
    if (mino > 0.01) {
      const sz = 1.65 * lerp(0.35, 1, morbido(ts, 26.5, 30)) * (1 + s.bassi * 0.04) * (1 + 0.12 * rompe);
      const D = labDuello(eS), trema = eS > LAB_AFFONDO ? Math.exp(-(eS - LAB_AFFONDO) * 3) * Math.sin((eS - LAB_AFFONDO) * 42) * 0.06 : 0;   // nel duello si lancia ed è respinto
      g.save(); g.translate(LAB_C[0] + 0.3 * D.carica - 0.28 * D.urto + trema, LAB_C[1] + 0.2 + 0.22 * D.carica); g.rotate(0.06 * D.carica - 0.1 * D.urto + trema); g.scale(sz, sz);
      minotauro(g, s, st, tn, mino, w / sz);
      g.restore();
    }
    if (eS > 0 && eS < 12) labTeseo(g, s, eS, tn, w);
    g.setTransform(1, 0, 0, 1, 0, 0);
    // Dedalo e Icaro si alzano in volo verso il sole; la cera si scioglie, le piume cadono nel mare
    if (ts > 39) {
      st.phI += s.dt * (0.35 + s.energia * 1.4) * 6.5; st.phD += s.dt * (0.35 + s.energia * 1.4) * 5.2;
      const vis = morbido(ts, 39, 40.5), perse = (l, i) => ts >= labStacco(l, i);
      const [dx, dy, dsz] = labDedalo(ts, L, A, U);
      alato(g, s, dx, dy, dsz, Math.sin(st.phD) * 0.5, null, 190, vis * (1 - morbido(eN, 0, 2.5)), wpx);
      if (ts < LAB_TUFFO) {
        const [ix, iy, isz] = labIcaro(ts, L, A, U), cade = ts > LAB_CADUTA;
        g.save(); g.translate(ix, iy); if (cade) g.rotate((ts - LAB_CADUTA) * 2.6); g.translate(-ix, -iy);
        alato(g, s, ix, iy, isz, cade ? Math.sin(ts * 14) * 0.8 : Math.sin(st.phI) * 0.55 + s.colpo * 0.15, perse, 45, vis, wpx);
        g.restore();
      }
      // gocce di cera
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 22; j++) {
        const t0 = 49.5 + j * 0.26, e = ts - t0;
        if (e < 0 || e > 1.6) continue;
        const [ix, iy, isz] = labIcaro(t0, L, A, U), l = j % 2 ? 1 : -1, q = 0.2 + hash(j) * 0.4;
        luce(g, ix + l * isz * q, iy - isz * 0.1 * q + A * 0.17 * e * e, U * 0.006, 45, 1 - e / 1.6);
      }
      g.globalCompositeOperation = 'source-over';
      // piume che cadono volteggiando e cerchi sull'acqua dove toccano il mare
      const piume = new Path2D(), cerchi = new Path2D();
      for (const l of [-1, 1]) for (let i = 0; i < 10; i++) {
        const t0 = labStacco(l, i), e = tsP - t0;
        if (e < 0) continue;
        const [ix, iy, isz] = labIcaro(t0, L, A, U), [px, py, pa, lun] = labPiumaLocale(l, i);
        const x0 = ix + px * isz, y0 = iy + py * isz, yMare = A * (0.6 + 0.26 * hash(i * 3.7 + l)), eM = (yMare - y0) / (A * 0.085);
        if (e < eM) {
          const x = x0 + Math.sin(e * 2.2 + i) * L * 0.02 + e * L * 0.01 * l, y = y0 + A * 0.085 * e, a = pa + Math.sin(e * 2.5 + i) * 0.9 + e * 0.6 * l, h = lun * isz / 2;
          const cx = Math.cos(a) * h, cy = Math.sin(a) * h, nx = -cy * 0.18, ny = cx * 0.18;
          piume.moveTo(x - cx, y - cy); piume.quadraticCurveTo(x + nx, y + ny, x + cx, y + cy); piume.quadraticCurveTo(x - nx, y - ny, x - cx, y - cy); piume.lineTo(x + cx, y + cy);
        } else {
          const r = e - eM;
          if (r < 2.2) { const x = x0 + Math.sin(eM * 2.2 + i) * L * 0.02 + eM * L * 0.01 * l, rx = U * (0.01 + r * 0.035); cerchi.moveTo(x + rx, yMare); cerchi.ellipse(x, yMare, rx, rx * 0.22, 0, 0, TAU); }
        }
      }
      neon(g, piume, hsl(45, 90, 78), wpx * 0.9, 0.9, false);
      neon(g, cerchi, hsl(190, 100, 70), wpx * 0.8, 0.7, false);
      // il tuffo di Icaro
      const e = tsP - LAB_TUFFO;
      if (e > 0 && e < 3) {
        const [ix] = labIcaro(LAB_TUFFO, L, A, U), y = A * 0.725 + A * 0.0, sp = new Path2D();
        for (let r = 0; r < 3; r++) { const rx = U * (0.02 + (e - r * 0.25) * 0.06); if (rx > 0) { sp.moveTo(ix + rx, y); sp.ellipse(ix, y, rx, rx * 0.22, 0, 0, TAU); } }
        neon(g, sp, hsl(190, 100, 72), wpx, 1 - e / 3, false);
        g.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 16; j++) { const a = -Math.PI / 2 + (hash(j) - 0.5) * 1.8, v = U * (0.12 + hash(j + 5) * 0.2), q = Math.min(e, 1.2); luce(g, ix + Math.cos(a) * v * q, y + Math.sin(a) * v * q + A * 0.35 * q * q, U * 0.006, 195, Math.max(0, 1 - e / 1.2)); }
        luce(g, ix, y, U * 0.08, 45, Math.max(0, 1 - e) * 0.8);
        g.globalCompositeOperation = 'source-over';
      }
    }
    if (eN > 0) labNotte(g, s, st, Z, L, A, U, eN, tn, nott, oriz, wpx);
  },
});

})();
