// Radio Neon · visual del mondo marino e del mondo animale: Abisso luminoso, Balene cosmiche, Stormo
// Dal 13/12/2026 ogni scena è un viaggio in atti (storia): quasi tutto si disegna in funzione di s.ts,
// così la scena è giusta anche se comincia a metà (anteprime, provini).
// Dal 16/12/2026 gli atti sono sette (circa 100 secondi): ai cinque di prima se ne sono aggiunti due nuovi per scena.
'use strict';
{   // tutto in un blocco: gli aiutanti di questo file restano suoi e non si scontrano con quelli degli altri file

// ---------- il tempo «di allora» ----------
// Gli atti di prima sono nati su una storia di 60 secondi e contano ancora quei secondi (tappe, incontri, salti).
// V dice che secondo «di allora» è all'inizio di ogni atto di oggi, più la fine: dentro un atto di prima il tempo
// di allora scorre (un po' più piano), dentro un atto nuovo sta fermo. Così gli atti di prima restano com'erano.
function tempoAllora(s, V, t = s.ts) {
  for (let i = s.inizi.length - 1; i >= 0; i--) if (t >= s.inizi[i] || i === 0) return lerp(V[i], V[i + 1], clamp((t - s.inizi[i]) / s.durate[i], 0, 1));
  return 0;
}

// ======================================================================================================
// ---------- Abisso luminoso: dalla superficie al fondo, tra meduse, un calamaro gigante, un pesce lanterna, le sorgenti calde e un nautilo ----------
// ======================================================================================================
// medusa: ombrello che pulsa, bracci e tentacoli; k presenza (0-1)
function medusa(g, x, y, d, h, s, f, U, k = 1) {
  if (k <= 0.01) return;
  const c = 0.5 + 0.5 * Math.sin(s.t * 1.7 + f) * (1 - s.colpo) + s.colpo * 0.9;   // contrazione
  const bw = d * (1 - 0.2 * c), bh = d * (0.72 + 0.18 * c), w = Math.max(1, U * 0.0025);
  g.lineJoin = 'miter';   // curve dolci: i giunti netti costano meno di quelli tondi
  const ten = new Path2D();
  for (let j = 0; j < 7; j++) {
    const x0 = x - bw * 0.85 + j * bw * 0.283;
    for (let i = 0; i <= 11; i++) {
      const u = i / 11, px = x0 + Math.sin(s.t * 2 + j * 0.9 + u * 5 - c) * bw * 0.28 * u, py = y + u * d * 3.2;
      i ? ten.lineTo(px, py) : ten.moveTo(px, py);
    }
  }
  const bracci = new Path2D();
  for (let j = 0; j < 2; j++) for (let i = 0; i <= 16; i++) {
    const u = i / 16, px = x + (j ? 1 : -1) * bw * 0.12 + Math.sin(s.t * 1.3 + j * 2 + u * 7) * bw * 0.2 * u, py = y + u * d * 2.2;
    i ? bracci.lineTo(px, py) : bracci.moveTo(px, py);
  }
  neon(g, ten, hsl(h + 30, 100, 65), w * 0.5, (0.35 + s.alti * 0.6) * k, false);
  neon(g, bracci, hsl(h, 100, 60), w * 1.4, (0.4 + s.medi * 0.5) * k, false);
  // ombrello con il bordo a festoni
  const om = new Path2D();
  om.moveTo(x - bw, y);
  om.bezierCurveTo(x - bw, y - bh * 1.35, x + bw, y - bh * 1.35, x + bw, y);
  for (let q = 8; q > 0; q--) { const xa = x - bw + (q - 0.5) * bw / 4, xb = x - bw + (q - 1) * bw / 4; om.quadraticCurveTo(xa, y + d * 0.12, xb, y); }
  g.fillStyle = hsl(h + 40, 100, 62, 0.2 * k); g.fill(om);
  neon(g, om, hsl(h, 100, 62), w, (0.7 + s.bassi * 0.6) * k);
  const cuore = new Path2D();
  for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + s.t * 0.2; cuore.moveTo(x + Math.cos(a) * bw * 0.32 + bw * 0.13, y - bh * 0.45 + Math.sin(a) * bh * 0.18); cuore.ellipse(x + Math.cos(a) * bw * 0.32, y - bh * 0.45 + Math.sin(a) * bh * 0.18, bw * 0.13, bh * 0.1, a, 0, TAU); }
  neon(g, cuore, hsl(h + 180, 100, 65), w * 0.6, (0.6 + s.colpo) * k, false);
  g.lineJoin = 'round';
}
// ctenoforo: un ovale trasparente con otto file di ciglia dove scorre l'arcobaleno
function ctenoforo(g, x, y, S, s, k, U) {
  if (k <= 0.01) return;
  const rx = S * 0.42, ry = S * 0.72, w = Math.max(1, U * 0.0016), gira = s.t * 0.6;
  const corpo = new Path2D(); corpo.ellipse(x, y, rx, ry, 0, 0, TAU);
  g.fillStyle = `rgba(120,200,255,${0.06 * k})`; g.fill(corpo);
  neon(g, corpo, hsl(190, 100, 70), w, 0.4 * k, false);
  const ten = new Path2D();   // due tentacoli lunghi
  for (const l of [-1, 1]) for (let i = 0; i <= 20; i++) {
    const u = i / 20, px = x + l * rx * 0.3 + Math.sin(s.t * 1.4 + u * 6 + l) * S * 0.3 * u, py = y + ry * 0.55 + u * S * 2.2;
    i ? ten.lineTo(px, py) : ten.moveTo(px, py);
  }
  neon(g, ten, hsl(205, 100, 70), w * 0.6, 0.3 * k, false);
  g.globalCompositeOperation = 'lighter';
  for (let r = 0; r < 8; r++) {
    const fi = r / 8 * TAU + gira, cx = Math.sin(fi), al = (Math.cos(fi) > 0 ? 0.95 : 0.35) * k;
    for (let j = 1; j < 7; j++) {
      const v = j / 7, px = x + rx * Math.sin(Math.PI * v) * cx, py = y - ry + 2 * ry * v;
      luce(g, px, py, U * 0.008 * (1 + s.alti * 1.5), v * 280 + r * 30 - s.t * 260, al * (0.55 + 0.45 * Math.sin(v * 9 - s.t * 7 + r)));
    }
  }
  g.globalCompositeOperation = 'source-over';
}
// tartaruga marina vista da sotto, controluce: carapace a esagoni, pinne a falce che remano (testa verso destra)
function tartaruga(g, x, y, S, s, k, U) {
  if (k <= 0.01) return;
  const w = Math.max(1, U * 0.002), rem = Math.sin(s.t * 1.5);
  const P = (a, b) => [x + a * S, y + b * S];
  const sag = new Path2D();
  sag.ellipse(x, y, S, S * 0.74, 0, 0, TAU);                                       // carapace
  sag.moveTo(...P(1.5, 0)); sag.ellipse(...P(1.2, 0), S * 0.3, S * 0.21, 0, 0, TAU);   // testa
  const pinna = (bx, by, fi, lu, l) => {   // una pinna a foglia: base, direzione, lunghezza, lato
    const dx = Math.cos(fi), dy = l * Math.sin(fi), nx = -dy * l, ny = dx * l;
    sag.moveTo(...P(bx + 0.18, by)); sag.quadraticCurveTo(...P(bx + dx * lu * 0.6 + nx * 0.25, by + dy * lu * 0.6 + ny * 0.25), ...P(bx + dx * lu, by + dy * lu));
    sag.quadraticCurveTo(...P(bx + dx * lu * 0.45 - nx * 0.06, by + dy * lu * 0.45 - ny * 0.06), ...P(bx - 0.18, by)); sag.closePath();
  };
  for (const l of [-1, 1]) {
    pinna(0.42, 0.6 * l, (100 + 40 * rem) * Math.PI / 180, 1.3, l);
    pinna(-0.78, 0.45 * l, (150 + 12 * rem) * Math.PI / 180, 0.5, l);
  }
  g.fillStyle = `rgba(3,24,36,${0.9 * k})`; g.fill(sag);
  neon(g, sag, hsl(160, 100, 60), w, (0.55 + s.bassi * 0.5) * k);
  const scudi = new Path2D();
  for (let i = -1; i <= 1; i++) poligono(scudi, x + i * 0.42 * S, y, 0.2 * S, 6, Math.PI / 6);
  for (const l of [-1, 1]) for (let i = -1; i <= 1; i++) poligono(scudi, x + i * 0.4 * S + 0.05 * S, y + l * 0.44 * S, 0.15 * S, 5, l * Math.PI / 2);
  neon(g, scudi, hsl(45, 100, 60), w * 0.7, (0.35 + s.medi * 0.5) * k, false);
  g.globalCompositeOperation = 'lighter'; luce(g, ...P(1.3, -0.08), U * 0.008, 60, 0.9 * k); g.globalCompositeOperation = 'source-over';
}
// banco di pesci argentati che gira attorno a un capo che si sposta
function banco(g, L, A, U, s, st, k, dy) {
  if (k <= 0.01) return;
  const capo = [L * (0.5 + 0.36 * Math.sin(s.fase * 0.11)), A * (0.6 + 0.16 * Math.sin(s.fase * 0.17)) + dy];
  const dir = Math.atan2(A * 0.16 * 0.17 * Math.cos(s.fase * 0.17), L * 0.36 * 0.11 * Math.cos(s.fase * 0.11));
  const pesci = new Path2D(), occhi = [];
  const c = Math.cos(dir), sn = Math.sin(dir);
  for (const f of st.pesci) {
    const ox = Math.cos(f.o + s.t * 0.4) * f.d * U * 0.17, oy = Math.sin(f.o * 1.7 + s.t * 0.5) * f.d * U * 0.075;
    const x = capo[0] + ox * c - oy * sn, y = capo[1] + ox * sn + oy * c;
    const q = U * 0.015 * (0.7 + f.k * 0.6), cod = Math.sin(s.t * 9 + f.o * 5) * 0.4;
    const P = (a, b) => [x + a * q * c - b * q * sn, y + a * q * sn + b * q * c];
    pesci.moveTo(...P(1.4, 0)); pesci.lineTo(...P(0, -0.55)); pesci.lineTo(...P(-1.2, 0)); pesci.lineTo(...P(-1.9, -0.6 + cod));
    pesci.lineTo(...P(-1.9, 0.6 + cod)); pesci.lineTo(...P(-1.2, 0)); pesci.lineTo(...P(0, 0.55)); pesci.closePath();
    occhi.push(P(0.85, -0.12));
  }
  g.fillStyle = `rgba(150,210,235,${0.22 * k})`; g.fill(pesci);
  neon(g, pesci, hsl(190, 100, 70), Math.max(1, U * 0.0012), (0.45 + s.medi * 0.4 + s.colpo * 0.3) * k, false);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y] of occhi) luce(g, x, y, U * 0.004, 60, 0.8 * k);
  g.globalCompositeOperation = 'source-over';
}
// pesce lanterna degli abissi, rivolto a sinistra: S grandezza, k presenza del corpo, ke dell'esca, bocca 0-1; dà la posizione dell'esca
function lanterna(g, x, y, S, s, k, ke, bocca, U) {
  const w = Math.max(1, U * 0.0022), ap = bocca * 0.42, co = Math.sin(s.t * 2.2) * 0.08;
  const P = (a, b) => [x + a * S, y + b * S];
  const sw = Math.sin(s.t * 1.3) * 0.12, sw2 = Math.cos(s.t * 0.9) * 0.08;
  const esca = P(-1.38 + sw, -0.5 + sw2);
  if (k > 0.01) {
    const corpo = new Path2D();
    corpo.moveTo(...P(-1.0, 0.02));
    corpo.bezierCurveTo(...P(-0.98, -0.42), ...P(-0.55, -0.74), ...P(-0.05, -0.64));
    corpo.bezierCurveTo(...P(0.4, -0.56), ...P(0.72, -0.3), ...P(0.98, -0.12));
    corpo.lineTo(...P(1.38, -0.46 + co)); corpo.quadraticCurveTo(...P(1.24, co * 0.5), ...P(1.38, 0.44 + co)); corpo.lineTo(...P(0.98, 0.12));
    corpo.bezierCurveTo(...P(0.62, 0.46), ...P(0.12, 0.64), ...P(-0.42, 0.56 + ap * 0.4));
    corpo.bezierCurveTo(...P(-0.8, 0.52 + ap), ...P(-1.06, 0.4 + ap), ...P(-1.14, 0.2 + ap));
    corpo.lineTo(...P(-0.46, 0.12 + ap * 0.25));
    corpo.closePath();
    const bocc = new Path2D(); bocc.moveTo(...P(-1.0, 0.02)); bocc.lineTo(...P(-0.46, 0.12 + ap * 0.25)); bocc.lineTo(...P(-1.14, 0.2 + ap)); bocc.closePath();
    g.fillStyle = `rgba(40,2,24,${0.9 * k})`; g.fill(bocc);
    g.fillStyle = `rgba(4,5,12,${0.96 * k})`; g.fill(corpo);
    neon(g, corpo, hsl(175, 100, 55), w, (0.35 + s.bassi * 0.4) * k);
    // pieghe della pelle, pinna pettorale, spine sul dorso
    const det = new Path2D();
    for (let i = 0; i < 3; i++) { det.moveTo(...P(-0.15 + i * 0.28, -0.5 + i * 0.06)); det.quadraticCurveTo(...P(0.02 + i * 0.28, -0.1), ...P(-0.12 + i * 0.28, 0.42 - i * 0.05)); }
    for (let i = 0; i < 5; i++) { const a = 0.4 + i * 0.22 + Math.sin(s.t * 3 + i) * 0.06; det.moveTo(...P(0.1, 0.18)); det.lineTo(...P(0.1 + Math.cos(a) * 0.34, 0.18 + Math.sin(a) * 0.34)); }
    for (let i = 0; i < 4; i++) { det.moveTo(...P(0.2 + i * 0.13, -0.58 + i * 0.08)); det.lineTo(...P(0.3 + i * 0.13, -0.78 + i * 0.09)); }
    neon(g, det, hsl(280, 100, 65), w * 0.6, 0.35 * k, false);
    // denti lunghi come aghi
    const denti = new Path2D();
    for (let i = 0; i < 7; i++) {
      const u = i / 7, ax = lerp(-0.98, -0.5, u), ay = lerp(0.03, 0.11, u), l = lerp(0.2, 0.07, u);
      denti.moveTo(...P(ax - 0.035, ay)); denti.lineTo(...P(ax + 0.01, ay + l)); denti.lineTo(...P(ax + 0.035, ay));
    }
    for (let i = 0; i < 6; i++) {
      const u = i / 6, ax = lerp(-1.1, -0.55, u), ay = lerp(0.2 + ap, 0.13 + ap * 0.25, u), l = lerp(0.26, 0.09, u);
      denti.moveTo(...P(ax - 0.04, ay)); denti.lineTo(...P(ax - 0.01, ay - l)); denti.lineTo(...P(ax + 0.04, ay));
    }
    g.fillStyle = `rgba(225,240,255,${0.55 * k})`; g.fill(denti);
    neon(g, denti, hsl(190, 100, 80), w * 0.5, 0.4 * k, false);
    g.globalCompositeOperation = 'lighter';
    luce(g, ...P(-0.55, -0.24), S * 0.12, 50, 0.9 * k); luce(g, ...P(-0.55, -0.24), S * 0.035, 0, k);   // l'occhio
    for (let i = 0; i < 8; i++) { const u = i / 7; luce(g, ...P(lerp(-0.3, 0.85, u), lerp(0.08, 0.0, u) + Math.sin(u * 6) * 0.04), S * 0.035 * (1 + s.alti * 2), 185, (0.5 + 0.5 * Math.sin(s.t * 4 - i)) * k); }
    g.globalCompositeOperation = 'source-over';
  }
  // la canna (illicio) dalla fronte all'esca, e la luce dell'esca
  const canna = new Path2D(); canna.moveTo(...P(-0.32, -0.66)); canna.quadraticCurveTo(...P(-0.85 + sw * 0.5, -1.35), esca[0], esca[1]);
  neon(g, canna, hsl(70, 100, 65), w * 0.8, (0.25 + 0.5 * k) * ke, false);
  g.globalCompositeOperation = 'lighter';
  luce(g, esca[0], esca[1], Math.max(U * 0.12, S * 0.9) * (1 + s.colpo * 0.4), 75, (0.35 + s.colpo * 0.3) * ke);
  luce(g, esca[0], esca[1], Math.max(U * 0.025, S * 0.16) * (1 + s.bassi * 0.5), 65, ke);
  g.globalCompositeOperation = 'source-over';
  return esca;
}
// manta vista dall'alto, rivolta a destra (ruotare con il contesto): ali che remano piano e un Seme della Vita sul dorso
function manta(g, S, s, k, U) {
  if (k <= 0.01) return;
  const w = Math.max(1, U * 0.002), f = Math.sin(s.t * 1.2), P = (a, b) => [a * S, b * S];
  const p = new Path2D(), tip = l => P(-0.3 + 0.1 * f, l * (0.98 - 0.12 * Math.abs(f)));
  p.moveTo(...P(0.32, -0.12));
  p.bezierCurveTo(...P(0.3, -0.45), ...P(0.05, -0.8), ...tip(-1)); p.quadraticCurveTo(...P(-0.15, -0.36), ...P(-0.42, -0.14));
  p.lineTo(...P(-0.5, 0)); p.lineTo(...P(-0.42, 0.14));
  p.quadraticCurveTo(...P(-0.15, 0.36), ...tip(1)); p.bezierCurveTo(...P(0.05, 0.8), ...P(0.3, 0.45), ...P(0.32, 0.12));
  p.quadraticCurveTo(...P(0.52, 0.2), ...P(0.5, 0.08)); p.lineTo(...P(0.4, 0.05)); p.lineTo(...P(0.4, -0.05)); p.quadraticCurveTo(...P(0.52, -0.2), ...P(0.32, -0.12)); p.closePath();
  g.fillStyle = `rgba(4,16,40,${0.9 * k})`; g.fill(p);
  neon(g, p, hsl(195, 100, 62), w, (0.6 + s.bassi * 0.5) * k);
  const coda = new Path2D(); coda.moveTo(...P(-0.52, 0)); coda.quadraticCurveTo(...P(-0.9, 0.04 * f), ...P(-1.35, 0.1 * Math.sin(s.t * 1.2 - 1)));
  neon(g, coda, hsl(195, 100, 62), w * 0.7, 0.5 * k, false);
  const seme = new Path2D(), r = S * 0.09;
  cerchio(seme, 0, 0, r); for (let i = 0; i < 6; i++) cerchio(seme, Math.cos(i * TAU / 6 + s.t * 0.3) * r, Math.sin(i * TAU / 6 + s.t * 0.3) * r, r);
  cerchio(seme, 0, 0, r * 2);
  for (const l of [-1, 1]) for (let i = 0; i < 5; i++) { seme.moveTo(...P(0.14 - i * 0.05, l * 0.13)); seme.lineTo(...P(0.1 - i * 0.05, l * 0.2)); }   // le branchie
  neon(g, seme, hsl(285, 100, 66), w * 0.7, (0.45 + s.medi * 0.6) * k, false);
}
// polpo dumbo: testa a campana, due «orecchie» che remano, gonna di braccia unite da una membrana
function dumbo(g, x, y, S, s, k, U) {
  if (k <= 0.01) return;
  const w = Math.max(1, U * 0.002), f = Math.sin(s.t * 3), P = (a, b) => [x + a * S, y + b * S];
  const p = new Path2D();
  p.ellipse(x, y - 0.2 * S, 0.38 * S, 0.42 * S, 0, Math.PI * 0.92, Math.PI * 2.08);   // la testa
  const orlo = [];
  for (let i = 0; i <= 16; i++) { const u = i / 16, a = lerp(-0.55, 0.55, u); orlo.push(P(a * (1 + 0.1 * f), 0.42 + (i % 2 ? 0.1 : 0) + 0.05 * Math.sin(s.t * 2 + u * 6) - 0.06 * f)); }
  for (const q of orlo.slice().reverse()) p.lineTo(q[0], q[1]);
  p.closePath();
  const orecchie = new Path2D();
  for (const l of [-1, 1]) { const [ex, ey] = P(l * 0.42, -0.38); orecchie.moveTo(ex + l * 0.22 * S, ey); orecchie.ellipse(ex, ey, 0.22 * S, 0.11 * S, l * (0.35 + 0.5 * f), 0, TAU); }
  g.fillStyle = `rgba(40,8,30,${0.85 * k})`; g.fill(p); g.fill(orecchie);
  neon(g, p, hsl(345, 100, 66), w, (0.6 + s.bassi * 0.5) * k);
  neon(g, orecchie, hsl(20, 100, 62), w * 0.8, (0.55 + s.medi * 0.5) * k);
  const bracci = new Path2D();
  for (let i = 0; i <= 16; i += 2) { bracci.moveTo(...P(0, 0.02)); bracci.lineTo(orlo[i][0], orlo[i][1]); }
  neon(g, bracci, hsl(330, 100, 70), w * 0.5, 0.35 * k, false);
  g.globalCompositeOperation = 'lighter';
  for (const l of [-1, 1]) luce(g, ...P(l * 0.15, -0.18), S * 0.12, 50, 0.9 * k);
  luce(g, x, y - 0.1 * S, S * 1.6, 340, (0.15 + s.colpo * 0.2) * k);
  g.globalCompositeOperation = 'source-over';
}
// un ramo di corallo, ricorsivo: segmenti e punte in coordinate con la base in (0,0) e l'alto verso y negative
function corallo(r, tipo) {
  const seg = [], punte = [];
  const ramo = (x, y, a, l, n) => {
    const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l;
    seg.push([x, y, x2, y2]);
    if (n <= 0) { punte.push([x2, y2]); return; }
    const q = r() < 0.35 ? 3 : 2;
    for (let i = 0; i < q; i++) ramo(x2, y2, a + (i - (q - 1) / 2) * (0.5 + r() * 0.35) + (r() - 0.5) * 0.25, l * (0.66 + r() * 0.14), n - 1);
  };
  ramo(0, 0, -Math.PI / 2 + (r() - 0.5) * 0.3, 0.32, 4);
  return { seg, punte, t: tipo };
}
// il fondo: rocce, camini delle sorgenti calde con i pennacchi, vermi tubo e coralli che si accendono
function fondale(g, L, A, U, s, st, yF, k, bolle) {
  const ts = s.ts, w = Math.max(1, U * 0.002);
  const quota = x => yF + (rumore(x / L * 7, 2.5) - 0.5) * A * 0.12;
  const camini = [[0.2, 0.3], [0.53, 0.42], [0.83, 0.24]];
  const cime = camini.map(([cx, h]) => { const x = cx * L; return [x, quota(x) - h * U]; });
  // bagliore caldo e pennacchi di acqua calda che salgono tremolando
  g.globalCompositeOperation = 'lighter';
  cime.forEach(([x, y], c) => luce(g, x, y + camini[c][1] * U * 0.45, U * 0.34 * (1 + s.bassi * 0.3), 18, 0.4 * k));
  cime.forEach(([x0, y0], c) => {
    for (let j = 0; j < 22; j++) {
      const u = (ts * 0.16 + j / 22 + c * 0.37) % 1, y = y0 - u * A * 0.75, x = x0 + Math.sin(u * 7 + ts * 1.3 + j) * U * 0.025 * (1 + u * 3);
      luce(g, x, y, U * (0.02 + u * 0.055) * (1 + s.colpo * 0.3), lerp(32, -55, u), (1 - u) * 0.55 * k);
    }
  });
  g.globalCompositeOperation = 'source-over';
  // rocce e camini
  const roccia = new Path2D(); roccia.moveTo(0, A + 2);
  for (let i = 0; i <= 48; i++) { const x = i / 48 * L; roccia.lineTo(x, quota(x)); }
  roccia.lineTo(L, A + 2); roccia.closePath();
  const cam = new Path2D();
  camini.forEach(([cx, h]) => {
    const x = cx * L, yb = quota(x) + U * 0.03, yt = yb - h * U - U * 0.03, b = U * 0.05, t = U * 0.018;
    cam.moveTo(x - b, yb);
    for (let i = 1; i <= 6; i++) { const u = i / 6; cam.lineTo(x - lerp(b, t, u) * (1 + 0.25 * Math.sin(i * 2.3 + cx * 9)), lerp(yb, yt, u)); }
    for (let i = 6; i >= 0; i--) { const u = i / 6; cam.lineTo(x + lerp(b, t, u) * (1 + 0.25 * Math.cos(i * 1.7 + cx * 5)), lerp(yb, yt, u)); }
    cam.closePath();
  });
  g.fillStyle = `rgba(3,4,10,${k})`; g.fill(cam);
  neon(g, cam, hsl(15, 100, 55), w, (0.45 + s.bassi * 0.6) * k, false);
  g.fill(roccia);
  neon(g, roccia, hsl(260, 80, 55), w * 0.6, 0.3 * k, false);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y] of cime) luce(g, x, y, U * 0.05 * (1 + s.colpo * 0.8), 28, 0.8 * k);
  g.globalCompositeOperation = 'source-over';
  // vermi tubo con il pennacchio rosso, ai piedi dei camini
  const tubi = new Path2D(), piume = new Path2D();
  camini.forEach(([cx], c) => {
    for (let j = 0; j < 8; j++) {
      const l = j < 4 ? -1 : 1, x = cx * L + l * U * (0.06 + (j % 4) * 0.017), yb = quota(x) + U * 0.01;
      const hh = U * (0.05 + 0.06 * hash(j * 3 + c)), sw = Math.sin(ts * 1.6 + j + c) * U * 0.01;
      tubi.moveTo(x, yb); tubi.quadraticCurveTo(x, yb - hh * 0.6, x + sw, yb - hh);
      for (let q = -2; q <= 2; q++) { const a = -Math.PI / 2 + q * 0.32 + Math.sin(ts * 2 + j + q) * 0.1; piume.moveTo(x + sw, yb - hh); piume.lineTo(x + sw + Math.cos(a) * U * 0.018, yb - hh + Math.sin(a) * U * 0.018); }
    }
  });
  neon(g, tubi, hsl(40, 30, 85), w * 0.9, 0.35 * k, false);
  neon(g, piume, hsl(355, 100, 58), w * 1.1, (0.6 + s.medi * 0.6) * k);
  // coralli che ondeggiano e si accendono in punta
  const rami = [new Path2D(), new Path2D()], punte = [];
  for (const c of st.coralli) {
    const bx = c.x * L, by = quota(bx) + U * 0.01, sc = c.sc * U, sw = Math.sin(ts * 0.9 + c.f) * 0.12;
    const M = (x, y) => [bx + (x - sw * y) * sc, by + y * sc];   // più in alto, più ondeggia
    for (const [x1, y1, x2, y2] of c.seg) { rami[c.t].moveTo(...M(x1, y1)); rami[c.t].lineTo(...M(x2, y2)); }
    c.punte.forEach(([x, y], i) => { if (i % 2 === 0) punte.push([...M(x, y), c.t]); });
  }
  g.lineCap = 'butt';   // tanti segmenti corti: senza le punte tonde costano molto meno (e non si vede)
  neon(g, rami[0], hsl(312, 100, 62), w * 1.2, (0.5 + s.medi * 0.5) * k);
  neon(g, rami[1], hsl(172, 100, 55), w * 1.2, (0.5 + s.medi * 0.5) * k);
  g.lineCap = 'round';
  g.globalCompositeOperation = 'lighter';
  punte.forEach(([x, y, t], i) => luce(g, x, y, U * 0.012 * (1 + s.alti * 2 + (i % 4 === 0 ? s.colpo : 0)), t ? 150 : 330, (0.5 + 0.4 * Math.sin(ts * 3 + i)) * k));
  g.globalCompositeOperation = 'source-over';
  // alla fine colonne di bolle salgono dai camini, verso la luce lontana
  const kb = bolle * k;
  if (kb > 0.01) {
    const bol = new Path2D();
    cime.forEach(([x0, y0], c) => {
      for (let j = 0; j < 12; j++) { const u = (ts * 0.35 + j / 12 + c * 0.2) % 1; cerchio(bol, x0 + Math.sin(u * 9 + j) * U * 0.02, y0 - u * A, U * (0.004 + 0.004 * hash(j + c))); }
    });
    g.strokeStyle = `rgba(190,240,255,${0.5 * kb})`; g.lineWidth = Math.max(1, U * 0.0015); g.stroke(bol);
  }
}
// calamaro gigante visto da sopra, la punta del mantello verso destra (ruotare con il contesto): nuota all'indietro a getti.
// Mantello con le pinne, testa con due grandi occhi, otto braccia, due tentacoli lunghi con le clave; sulla pelle corrono onde di colore.
// getto 0-1: quanto sta spingendo (il mantello si stringe, le braccia si chiudono); mostra 0-1: si ferma e apre le braccia a stella
function calamaro(g, S, s, k, U, getto, mostra = 0) {
  if (k <= 0.01) return;
  const w = Math.max(1, U * 0.002), P = (a, b) => [a * S, b * S], st = 1 - 0.14 * getto, ap = (1 - 0.55 * getto) * (1 + 1.5 * mostra);
  // braccia e tentacoli (dietro al corpo)
  const braccia = new Path2D(), punti = [];
  for (let i = 0; i < 8; i++) {
    const v = i / 7 * 2 - 1, lu = 0.5 + 0.28 * hash(i * 3.3 + 1);
    for (let j = 0; j <= 12; j++) {
      const u = j / 12, x = -0.2 - u * lu, y = v * 0.075 + v * 0.2 * u * ap + Math.sin(u * 6.5 - s.t * 3.2 + i * 1.3) * 0.04 * u;
      j ? braccia.lineTo(...P(x, y)) : braccia.moveTo(...P(x, y));
      if (i % 2 === 0 && j > 1 && j % 2 === 0) punti.push([x, y, i + j]);
    }
  }
  const tent = new Path2D(), clave = new Path2D(), cime = [];
  for (const l of [-1, 1]) {
    let x = 0, y = 0, xp = 0, yp = 0;
    for (let j = 0; j <= 18; j++) {
      const u = j / 18; xp = x; yp = y;
      x = -0.2 - u * 1.22; y = l * (0.03 + 0.1 * u * ap) + Math.sin(u * 5 - s.t * 1.9 + l) * 0.07 * u;
      j ? tent.lineTo(...P(x, y)) : tent.moveTo(...P(x, y));
    }
    const an = Math.atan2(y - yp, x - xp), [cx, cy] = P(x + Math.cos(an) * 0.07, y + Math.sin(an) * 0.07);
    clave.moveTo(cx + 0.09 * S * Math.cos(an), cy + 0.09 * S * Math.sin(an)); clave.ellipse(cx, cy, 0.09 * S, 0.028 * S, an, 0, TAU);
    cime.push([cx, cy]);
  }
  neon(g, tent, hsl(20, 100, 60), w * 0.7, (0.4 + s.medi * 0.4) * k, false);
  g.fillStyle = `rgba(60,8,20,${0.85 * k})`; g.fill(clave);
  neon(g, clave, hsl(35, 100, 62), w * 0.8, 0.7 * k, false);
  neon(g, braccia, hsl(8, 100, 60), w * 1.1, (0.5 + s.medi * 0.5) * k, false);
  // pinne, mantello, testa
  const fl = Math.sin(s.t * 2.6) * 0.035, pinne = new Path2D();
  for (const l of [-1, 1]) {
    pinne.moveTo(...P(0.99, 0)); pinne.quadraticCurveTo(...P(0.93, l * (0.2 + fl)), ...P(0.74, l * (0.3 + fl)));
    pinne.quadraticCurveTo(...P(0.6, l * (0.24 + fl * 0.5)), ...P(0.52, l * 0.13 * st)); pinne.lineTo(...P(0.8, 0)); pinne.closePath();
  }
  const corpo = new Path2D();
  corpo.moveTo(...P(1, 0));
  corpo.bezierCurveTo(...P(0.78, -0.1 * st), ...P(0.42, -0.21 * st), ...P(0.03, -0.155 * st));
  corpo.quadraticCurveTo(...P(-0.02, 0), ...P(0.03, 0.155 * st));
  corpo.bezierCurveTo(...P(0.42, 0.21 * st), ...P(0.78, 0.1 * st), ...P(1, 0));
  corpo.closePath();
  const testa = new Path2D(); testa.ellipse(...P(-0.09, 0), 0.14 * S, 0.105 * S, 0, 0, TAU);
  g.fillStyle = `rgba(44,4,18,${0.92 * k})`; g.fill(pinne); g.fill(testa); g.fill(corpo);
  neon(g, pinne, hsl(350, 100, 62), w * 0.8, (0.5 + s.medi * 0.4) * k, false);
  neon(g, testa, hsl(5, 100, 60), w * 0.9, 0.6 * k, false);
  neon(g, corpo, hsl(355, 100, 60), w, (0.65 + s.bassi * 0.6) * k);
  // la penna (la «spina» trasparente) e le pieghe del mantello
  const det = new Path2D(); det.moveTo(...P(0.06, 0)); det.lineTo(...P(0.94, 0));
  for (let i = 0; i < 5; i++) { const x = 0.14 + i * 0.15, hh = 0.16 * st * (1 - i * 0.11); det.moveTo(...P(x, -hh)); det.quadraticCurveTo(...P(x + 0.05, 0), ...P(x, hh)); }
  neon(g, det, hsl(320, 100, 68), w * 0.5, 0.3 * k, false);
  // gli occhi: grandi, scuri, a mandorla, con un filo d'oro e la pupilla a fessura
  const occhi = new Path2D(), pupille = new Path2D();
  for (const l of [-1, 1]) {
    const [ex, ey] = P(-0.085, l * 0.066);
    occhi.moveTo(ex + 0.05 * S, ey); occhi.ellipse(ex, ey, 0.05 * S, 0.03 * S, l * 0.25, 0, TAU);
    pupille.moveTo(ex - 0.026 * S, ey + l * 0.005 * S); pupille.quadraticCurveTo(ex, ey - l * 0.012 * S, ex + 0.026 * S, ey + l * 0.005 * S);
  }
  g.fillStyle = `rgba(6,2,5,${k})`; g.fill(occhi);
  neon(g, occhi, hsl(44, 100, 58), w * 0.6, 0.7 * k, false);
  neon(g, pupille, hsl(50, 100, 75), w * 0.6, 0.8 * k, false);
  g.globalCompositeOperation = 'lighter';
  for (const l of [-1, 1]) luce(g, ...P(-0.06, l * 0.058), S * 0.016, 50, 0.9 * k);
  // la pelle: macchie di colore che si accendono a onde dalla testa alla punta; ventose di luce sulle braccia
  for (let i = 0; i < 10; i++) {
    const x = 0.1 + i * 0.085, la = 0.17 * st * Math.sin(Math.PI * Math.min(1, 0.22 + i * 0.085)) * (1 - i * 0.04);
    for (let j = -2; j <= 2; j++) {
      const on = 0.5 + 0.5 * Math.sin(i * 0.8 - s.t * 5 + Math.abs(j) * 0.9);
      luce(g, ...P(x + (j % 2 ? 0.03 : 0), j * la * 0.42), S * 0.03 * (0.6 + on * 0.8 + s.colpo * 0.5 + mostra * 0.5), 330 + 70 * on + i * 5 + mostra * 150 * on, (0.25 + 0.75 * on * on) * k);
    }
  }
  for (const [x, y, q] of punti) luce(g, ...P(x, y), S * 0.022 * (1 + s.alti * 2), 20 + q * 9, (0.4 + 0.5 * Math.sin(s.t * 4 - q)) * k);
  for (const [x, y] of cime) { luce(g, x, y, S * 0.2 * (1 + s.colpo * 0.5), 45, 0.45 * k); luce(g, x, y, S * 0.05, 60, k); }
  luce(g, ...P(0.4, 0), S * 0.75, 345, (0.16 + s.bassi * 0.25) * k);
  g.globalCompositeOperation = 'source-over';
}
// nautilo: la conchiglia è una spirale che triplica a ogni giro, divisa in camere; dall'apertura escono cappuccio, occhio e tentacoli.
// (x,y) centro della spirale, S raggio, gira rotazione, acc 0-1: le camere si accendono dal centro verso l'apertura.
// Dà { p(θ): punto della spirale (anche oltre la conchiglia), tM: angolo dell'apertura }
function nautilo(g, x, y, S, s, k, U, gira, acc) {
  const w = Math.max(1, U * 0.002), cresce = Math.log(3) / TAU, tM = Math.PI * 0.62 + gira, t0 = tM - 2.6 * TAU;
  const r = th => S * Math.exp(cresce * (th - tM));
  const p = (th, q = 1) => { const rr = r(th) * q; return [x + Math.cos(th) * rr, y + Math.sin(th) * rr]; };
  if (k <= 0.01) return { p, tM };
  const c = Math.cos(tM), sn = Math.sin(tM), B = (ra, ta) => [x + (c * ra - sn * ta) * S, y + (sn * ra + c * ta) * S];   // lungo il raggio dell'apertura, e in avanti
  // i tentacoli e il corpo che esce dall'apertura
  const ten = new Path2D();
  for (let i = 0; i < 12; i++) {
    const v = i / 11, lu = 0.42 + 0.2 * hash(i * 2.1 + 5), sp = lerp(-0.25, 0.5, v);
    for (let j = 0; j <= 10; j++) {
      const u = j / 10, on = Math.sin(u * 5 - s.t * 2.2 + i * 0.9) * 0.05 * u;
      const q = B(lerp(0.5, 0.93, v) + sp * u * lu + on, 0.26 + u * lu * (1 - Math.abs(sp) * 0.3));
      j ? ten.lineTo(q[0], q[1]) : ten.moveTo(q[0], q[1]);
    }
  }
  neon(g, ten, hsl(28, 100, 62), w * 0.9, (0.45 + s.medi * 0.5) * k, false);
  const corpo = new Path2D();
  corpo.moveTo(...B(1 / 3, 0)); corpo.quadraticCurveTo(...B(0.3, 0.4), ...B(0.62, 0.34)); corpo.quadraticCurveTo(...B(0.97, 0.34), ...B(1, 0)); corpo.closePath();
  g.fillStyle = `rgba(50,14,6,${0.92 * k})`; g.fill(corpo);
  neon(g, corpo, hsl(18, 100, 58), w, (0.55 + s.bassi * 0.4) * k);
  const capp = new Path2D(); capp.moveTo(...B(0.34, 0.02)); capp.quadraticCurveTo(...B(0.32, 0.36), ...B(0.6, 0.33));
  neon(g, capp, hsl(40, 100, 66), w * 1.8, 0.6 * k, false);
  const occhio = new Path2D(); cerchio(occhio, ...B(0.66, 0.13), 0.06 * S);
  g.fillStyle = `rgba(6,3,2,${k})`; g.fill(occhio);
  neon(g, occhio, hsl(50, 100, 70), w * 0.8, 0.9 * k);
  // la conchiglia: fondo scuro, i setti tra le camere, il sifone che le attraversa, il bordo
  const guscio = new Path2D(), n = 150;
  for (let i = 0; i <= n; i++) { const q = p(t0 + (tM - t0) * i / n); i ? guscio.lineTo(q[0], q[1]) : guscio.moveTo(q[0], q[1]); }
  const ombra = new Path2D(); for (let i = 0; i <= 50; i++) { const q = p(tM - TAU * i / 50); i ? ombra.lineTo(q[0], q[1]) : ombra.moveTo(q[0], q[1]); } ombra.closePath();
  g.fillStyle = `rgba(6,8,22,${0.94 * k})`; g.fill(ombra);
  const passo = 0.4, N = Math.floor((2.35 * TAU - 0.55) / passo), setti = new Path2D(), camere = [];
  for (let i = 0; i < N; i++) {
    const th = tM - 0.55 - i * passo, dentro = th - TAU > t0 ? 1 / 3 : 0;   // il giro più interno arriva al centro
    const a = p(th), b = p(th, dentro), m = p(th - 0.26, (1 + dentro) * 0.5);   // i setti fanno la pancia verso il centro
    setti.moveTo(a[0], a[1]); setti.quadraticCurveTo(m[0], m[1], b[0], b[1]);
    camere.push([...p(th + passo * 0.36, (1 + dentro) * 0.5), r(th) * (1 - dentro) * 0.5, N - 1 - i]);
  }
  const sif = new Path2D();
  for (let i = 0; i <= 90; i++) { const q = p(t0 + (tM - 0.55 - t0) * i / 90, 0.66); i ? sif.lineTo(q[0], q[1]) : sif.moveTo(q[0], q[1]); }
  neon(g, sif, hsl(300, 100, 68), w * 0.5, 0.35 * k, false);
  neon(g, setti, hsl(190, 100, 66), w * 0.7, (0.4 + s.medi * 0.4) * k, false);
  guscio.moveTo(...p(tM)); guscio.lineTo(...p(tM, 1 / 3));
  neon(g, guscio, hsl(42, 100, 62), w * 1.2, (0.7 + s.bassi * 0.5) * k);
  // le camere si accendono una dopo l'altra, dal centro: ognuna con il suo colore, a tempo di musica
  g.globalCompositeOperation = 'lighter';
  for (const [cx, cy, rr, o] of camere) {
    const on = liscio(acc * (N + 3) - o) * k; if (on <= 0.01) continue;
    luce(g, cx, cy, rr * (0.75 + s.v[(o * 3) % 48] * 0.9 + s.colpo * 0.25), 300 - o * 9 + s.t * 30, on * (0.45 + 0.55 * Math.abs(Math.sin(o * 0.7 - s.t * 2.4))));
  }
  luce(g, x, y, S * (0.5 + 1.1 * acc) * (1 + s.colpo * 0.3), 45, (0.25 + 0.3 * acc) * k);
  g.globalCompositeOperation = 'source-over';
  return { p, tM };
}
// le tappe di allora all'inizio di ogni atto di oggi (IV il calamaro e VII il nautilo sono nuovi)
const ABISSO_V = [0, 11, 23, 36, 36, 48, 60, 60];
scena({
  id: 'abisso', nome: 'Abisso luminoso', tema: 'Mondo marino',
  storia: [['Sotto la superficie', 13], ['La discesa nel blu', 14], ['Il giardino delle meduse', 15], ['Il calamaro gigante', 14],
    ['La lanterna degli abissi', 14], ['Le sorgenti del fondo', 14], ['La spirale del nautilo', 16]],
  foto: 36,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts, w = Math.max(1, U * 0.002);
    // tv: il secondo «di allora» (gli atti di prima); t4 e t7: i secondi dentro i due atti nuovi
    const tv = tempoAllora(s, ABISSO_V), trv = (a, b) => liscio((tv - a) / (b - a));
    const i4 = s.inizi[3], t4 = ts - i4, i7 = s.inizi[6], t7 = ts - i7;
    if (!st.plancton) {
      const r = caso(7);
      st.plancton = Array.from({ length: 130 }, () => ({ x: r(), y: r(), z: 0.3 + r() * 0.7, h: 150 + r() * 90, f: r() * TAU }));
      st.neve = Array.from({ length: 200 }, () => [r(), r(), 0.3 + r() * 0.7, r() * TAU]);
      st.meduse = [[0.16, 0.09, 190, 19.0, 0.07], [0.4, 0.06, 290, 20.5, 0.065], [0.62, 0.12, 320, 22.0, 0.06], [0.84, 0.055, 165, 23.0, 0.075], [0.27, 0.075, 255, 24.5, 0.07], [0.74, 0.065, 205, 25.5, 0.065]]
        .map(([x, d, h, e, v]) => ({ x, d, h, e, v, f: r() * TAU }));
      st.pesci = Array.from({ length: 40 }, () => ({ o: r() * TAU, d: 0.3 + r() * 0.9, k: r() }));
      st.bolle = Array.from({ length: 30 }, () => ({ x: r(), y: r(), r: 0.003 + r() * 0.008, v: 0.03 + r() * 0.05 }));
      st.coralli = [[0.07, 0.2, 0], [0.33, 0.16, 1], [0.42, 0.13, 0], [0.66, 0.18, 1], [0.95, 0.22, 0]].map(([x, sc, t], i) => ({ x, sc, f: i * 1.7, ...corallo(r, t) }));
      st.lampi = [];
    }
    // la «camera»: quante altezze di schermo è scesa, e quanta luce arriva ancora dall'alto
    // (negli atti nuovi il tempo di allora è fermo: con il calamaro si scende ancora un po', con il nautilo lo sguardo si alza appena)
    const camAl = x => 0.006 * x + 2.2 * liscio((x - 10) / 13) + 0.7 * liscio((x - 47) / 8);
    const camDi = t => camAl(tempoAllora(s, ABISSO_V, t)) + 0.32 * liscio((t - i4) / s.durate[3]) - 0.07 * liscio((t - i7) / 6), cam = camDi(ts);
    const chiaro = 1 - 0.93 * trv(7, 21);
    // la sfumatura del mare si rifà solo quando cambia (dopo la discesa resta uguale per quasi tutta la storia)
    const chiave = A + ':' + chiaro.toFixed(4);
    if (st.mareChiave !== chiave) {
      const mare = g.createLinearGradient(0, 0, 0, A);
      mare.addColorStop(0, hsl(196, 80, 4 + 26 * chiaro)); mare.addColorStop(0.5, hsl(205, 75, 3 + 12 * chiaro)); mare.addColorStop(1, hsl(222, 70, 2 + 5 * chiaro));
      st.mare = mare; st.mareChiave = chiave;
    }
    sfondo(g, L, A, s, st.mare, 0.5);
    // I · la superficie vista da sotto: cielo chiaro che tremola, il sole, i raggi
    const yS = A * (0.1 - cam);
    if (yS > -A * 0.06 && chiaro > 0.05) {
      g.globalCompositeOperation = 'lighter';
      if (yS > 0) { g.fillStyle = hsl(188, 90, 60, 0.16 * chiaro); g.fillRect(0, 0, L, yS); }
      luce(g, L * 0.62, yS - A * 0.05, U * 0.38, 50, 0.5 * chiaro); luce(g, L * 0.62, yS - A * 0.05, U * 0.14, 55, 0.8 * chiaro);
      g.globalCompositeOperation = 'source-over';
      const onde = new Path2D();
      for (let q = 0; q < 3; q++) for (let i = 0; i <= 60; i++) {
        const x = i / 60 * L, y = yS + q * A * 0.02 + Math.sin(i * 0.5 + s.t * (1.2 + q * 0.3) + q) * A * 0.006 * (1 + s.bassi) + Math.sin(i * 0.17 - s.t * 0.7 + q) * A * 0.008;
        i ? onde.lineTo(x, y) : onde.moveTo(x, y);
      }
      neon(g, onde, hsl(185, 100, 75), w, 0.45 * chiaro);
    }
    if (chiaro > 0.12) {
      const y0 = Math.max(0, yS), rg = g.createLinearGradient(0, y0, 0, y0 + A * 0.9);
      rg.addColorStop(0, `rgba(140,230,255,${(0.08 + s.alti * 0.05) * chiaro})`); rg.addColorStop(1, 'rgba(140,230,255,0)');
      const raggi = new Path2D();
      for (let i = 0; i < 7; i++) {
        const x = L * (0.04 + i * 0.155) + Math.sin(s.t * 0.17 + i * 1.3) * L * 0.04, ww = L * (0.02 + 0.015 * hash(i));
        raggi.moveTo(x - ww * 0.3, y0); raggi.lineTo(x + ww * 0.3, y0); raggi.lineTo(x + ww * 1.5 + L * 0.07, y0 + A * 0.9); raggi.lineTo(x - ww * 0.4 + L * 0.07, y0 + A * 0.9); raggi.closePath();
      }
      g.globalCompositeOperation = 'lighter'; g.fillStyle = rg; g.fill(raggi); g.globalCompositeOperation = 'source-over';
    }
    // plancton (fermo nel mare: sale sullo schermo quando la camera scende) e neve marina che cade piano
    g.globalCompositeOperation = 'lighter';
    const kp = 0.3 + 0.7 * (1 - chiaro), granelli = new Path2D(), q = Math.max(1, U * 0.002);
    for (const p of st.plancton) {
      const y = ((p.y - ts * 0.008 * p.z - cam * p.z) % 1 + 1) % 1, x = ((p.x + Math.sin(ts * 0.3 + p.f) * 0.02) % 1 + 1) % 1;
      const tw = 0.5 + 0.5 * Math.sin(s.t * 2.5 + p.f * 3);
      if (p.z > 0.6) luce(g, x * L, y * A, U * 0.005 * p.z * (1 + s.alti * 2), p.h, (0.25 + tw * 0.5) * p.z * kp);
      else granelli.rect(x * L, y * A, q, q);
    }
    g.fillStyle = `rgba(150,240,230,${0.45 * kp})`; g.fill(granelli);
    g.globalCompositeOperation = 'source-over';
    const kn = trv(8, 14);
    if (kn > 0.01) {
      // velocità della camera (altezze al secondo): durante la discesa la neve diventa strisce
      const vel = (camDi(ts + 0.05) - camDi(ts - 0.05)) * 10;
      const neve = new Path2D();
      for (const [x0, y0, z, f] of st.neve) {
        const y = ((y0 + ts * 0.01 * z - cam * z) % 1 + 1) % 1 * A, x = (x0 + Math.sin(ts * 0.2 + f) * 0.01) * L, lu = Math.max(U * 0.002, vel * z * A * 0.08);
        neve.moveTo(x, y); neve.lineTo(x, y + lu);
      }
      g.strokeStyle = `rgba(200,225,255,${0.35 * kn})`; g.lineWidth = Math.max(1, U * 0.0022); g.lineCap = 'butt'; g.stroke(neve); g.lineCap = 'round';
    }
    // bollicine (superficie) e scintille del plancton toccato, a ogni battito
    const kb = 1 - trv(12, 17);
    if (kb > 0.01) {
      const bol = new Path2D();
      for (const b of st.bolle) cerchio(bol, (b.x + Math.sin(s.t * 2 + b.v * 99) * 0.005) * L, (((b.y - ts * b.v - cam) % 1 + 1) % 1) * A, b.r * U);
      g.strokeStyle = `rgba(180,240,255,${0.4 * kb})`; g.lineWidth = Math.max(1, U * 0.0015); g.stroke(bol);
    }
    if (s.battito && tv > 11 && t7 < 14) st.lampi.push({ x: Math.random() * L, y: A * (0.1 + Math.random() * 0.75), t: s.t, h: 165 + Math.random() * 70 });
    g.globalCompositeOperation = 'lighter';
    for (let i = st.lampi.length - 1; i >= 0; i--) {
      const q = st.lampi[i], e = (s.t - q.t) / 1.2;
      if (e >= 1 || e < 0 || st.lampi.length > 5) { st.lampi.splice(i, 1); continue; }
      for (let j = 0; j < 8; j++) { const a = j * TAU / 8 + q.h, rr = U * 0.07 * Math.sqrt(e); luce(g, q.x + Math.cos(a) * rr, q.y + Math.sin(a) * rr, U * 0.007, q.h, (1 - e) * 0.8); }
    }
    g.globalCompositeOperation = 'source-over';
    // I · una tartaruga marina passa controluce; il banco di pesci argentati
    const kt = 1 - trv(13, 16);
    if (kt > 0.01 && tv < 17) {
      const xt = L * lerp(-0.2, 1.2, (tv + 1) / 15), yt = A * (0.34 + 0.03 * Math.sin(ts * 0.6)) - cam * A * 0.8;
      tartaruga(g, xt, yt, U * 0.085, s, kt, U);
    }
    banco(g, L, A, U, s, st, 1 - trv(13, 20), -cam * A * 0.5);
    // II · una manta scende con noi nel blu, girando piano
    const kma = trv(11.5, 13) * (1 - trv(23, 25));
    if (kma > 0.01) {
      const u = (tv - 11.5) / 13.5, xm = L * lerp(-0.25, 1.25, u), ym = A * (0.3 + 0.25 * u + 0.06 * Math.sin(ts * 0.7));
      g.save(); g.translate(xm, ym); g.rotate(0.12 + 0.1 * Math.sin(ts * 0.5)); manta(g, U * 0.22, s, kma, U); g.restore();
    }
    // II · un sifonoforo: una lunga catena di luci che attraversa il buio, con un'onda di luce che la percorre
    const kc = trv(14, 16.5) * (1 - trv(31, 34));
    if (kc > 0.01) {
      const u0 = (tv - 14) / 20, hx = L * lerp(1.1, -0.35, u0), hy = A * lerp(0.8, 0.2, u0), dir = Math.atan2(0.6 * A, 1.45 * L);
      const catena = new Path2D(), perle = [];
      for (let j = 0; j < 26; j++) {
        const d = j * U * 0.042, ond = Math.sin(j * 0.6 - ts * 2.2) * U * 0.03 * Math.min(1, j / 5);
        const x = hx + Math.cos(dir) * d - Math.sin(dir) * ond, y = hy + Math.sin(dir) * d + Math.cos(dir) * ond;
        j ? catena.lineTo(x, y) : catena.moveTo(x, y); perle.push([x, y]);
      }
      neon(g, catena, hsl(200, 100, 65), w * 0.9, 0.55 * kc, false);
      g.globalCompositeOperation = 'lighter';
      const onda = (ts * 0.9) % 1.4 - 0.2;
      perle.forEach(([x, y], j) => { const v = Math.exp(-Math.pow((j / 26 - onda) * 7, 2)); luce(g, x, y, U * (0.01 + 0.015 * v) * (1 + s.alti), lerp(190, 320, j / 26), (0.35 + 0.65 * v) * kc); });
      g.globalCompositeOperation = 'source-over';
    }
    // III · il giardino: ctenofori arcobaleno e meduse che salgono pulsando a tempo
    // (quando arriva il calamaro le meduse non si fermano: salgono via più in fretta, tm è il loro tempo)
    const tm = tv + clamp(t4, 0, 8) * 1.4, kvia = 1 - liscio((tm - 41) / 5);
    const kg = daAtto(s, 2, 3) * kvia;
    if (kg > 0.01) {
      ctenoforo(g, L * (0.33 + 0.03 * Math.sin(ts * 0.3)), A * lerp(1.15, 0.2, (tm - 23) / 16), U * 0.1, s, kg, U);
      ctenoforo(g, L * (0.7 + 0.03 * Math.sin(ts * 0.25 + 2)), A * lerp(1.2, 0.15, (tm - 26.5) / 17), U * 0.08, s, kg, U);
    }
    const km = kvia;
    if (km > 0.01 && tv > 18) for (const m of st.meduse) {
      const y = 1.25 - (tm - m.e) * m.v - s.colpo * 0.004;
      if (y < -0.4 || y > 1.3) continue;
      medusa(g, (m.x + Math.sin(ts * 0.2 + m.f) * 0.025) * L, y * A, m.d * U * 1.3, m.h + 30 * Math.sin(s.fase * 0.1), s, m.f, U, km * (0.6 + m.d * 4));
    }
    // IV · il calamaro gigante attraversa il buio a getti, tra i pesciolini lanterna che salgono in fila;
    // poi lascia una nuvola d'inchiostro luminoso e fugge
    const kq4 = liscio((t4 + 0.3) / 1.8) * (1 - liscio((t4 - s.durate[3] + 1) / 2.5));
    if (kq4 > 0.01) {
      // la migrazione dei pesciolini lanterna: una fila di lumini che sale di traverso, in fondo
      const corpi = new Path2D(), lumi = [];
      for (let j = 0; j < 64; j++) {
        const q = ((hash(j * 1.7) + ts * 0.035 * (0.7 + 0.6 * hash(j * 4.1))) % 1 + 1) % 1, banda = hash(j * 9.3) - 0.5;
        const x = L * (-0.08 + 1.16 * q) + banda * U * 0.1, y = A * (1.06 - 1.12 * q) + banda * A * 0.34 + Math.sin(q * 14 + j) * U * 0.02;
        const lu = U * 0.024 * (0.6 + 0.6 * hash(j * 2.9)), dx = L * 1.16, dy = -A * 1.12, d = Math.hypot(dx, dy);
        corpi.moveTo(x, y); corpi.lineTo(x - dx / d * lu, y - dy / d * lu);
        lumi.push([x, y, j], [x - dx / d * lu * 0.6, y - dy / d * lu * 0.6 + lu * 0.2, j + 3]);
      }
      g.strokeStyle = `rgba(130,200,240,${0.55 * kq4})`; g.lineWidth = Math.max(1, U * 0.0034); g.stroke(corpi);
      g.globalCompositeOperation = 'lighter';
      for (const [x, y, j] of lumi) luce(g, x, y, U * 0.009 * (1 + s.alti * 1.5), 185 + (j % 5) * 10, (0.55 + 0.45 * Math.sin(s.t * 5 + j * 1.9)) * kq4);
      g.globalCompositeOperation = 'source-over';
    }
    // la nuvola d'inchiostro luminoso: resta dove il calamaro l'ha lasciata, si allarga girando come una piccola galassia
    // e si spegne piano (anche a inizio atto V: la luce della lanterna compare lì dentro)
    const eta = t4 - 8.2;
    if (eta > 0 && eta < 9.2) {
      const kn2 = liscio(eta / 0.5) * (1 - liscio((eta - 4.5) / 4.5)), nx = L * 0.47, ny = A * 0.47 + eta * A * 0.01, R = U * 0.42 * Math.sqrt(Math.min(1, (eta + 0.15) / 5.5));
      const buio = g.createRadialGradient(nx, ny, 0, nx, ny, R * 1.15);
      buio.addColorStop(0, `rgba(10,3,30,${0.8 * kn2})`); buio.addColorStop(0.6, `rgba(14,4,40,${0.5 * kn2})`); buio.addColorStop(1, 'rgba(8,3,26,0)');
      g.fillStyle = buio; g.fillRect(nx - R * 1.2, ny - R * 1.2, R * 2.4, R * 2.4);
      const veli = new Path2D();   // i fili dell'inchiostro, a spirale
      for (let q = 0; q < 6; q++) for (let i = 0; i <= 22; i++) {
        const u = i / 22, a = q * TAU / 6 + eta * 0.3 + u * 2.6 + Math.sin(u * 5 + ts * 0.8 + q) * 0.18, rr = R * (0.08 + 0.92 * u) * (0.9 + 0.1 * Math.sin(ts * 0.6 + q * 2));
        i ? veli.lineTo(nx + Math.cos(a) * rr, ny + Math.sin(a) * rr * 0.82) : veli.moveTo(nx + Math.cos(a) * rr, ny + Math.sin(a) * rr * 0.82);
      }
      neon(g, veli, hsl(272 + 20 * Math.sin(ts * 0.4), 100, 62), w * 1.1, (0.32 + s.bassi * 0.3) * kn2, false);
      g.globalCompositeOperation = 'lighter';
      luce(g, nx, ny, R * 0.9, 265, 0.3 * kn2);
      for (let j = 0; j < 150; j++) {
        const u = Math.sqrt(hash(j * 2.3 + 1)), rr = R * u * (0.9 + 0.1 * Math.sin(ts * 0.9 + j));
        const a = (j % 6) * TAU / 6 + eta * 0.3 + u * 2.6 + (hash(j * 5.9) - 0.5) * 0.9 + Math.sin(ts * 0.7 + j) * 0.12;
        luce(g, nx + Math.cos(a) * rr, ny + Math.sin(a) * rr * 0.82, U * (0.007 + 0.016 * hash(j * 7.1)) * (1 + s.colpo * 0.6 + s.v[(j * 7) % 48]), 250 + 90 * hash(j * 3.3) + 25 * Math.sin(ts + j), (0.4 + 0.6 * Math.abs(Math.sin(ts * 2.2 + j * 2.7))) * kn2);
      }
      g.globalCompositeOperation = 'source-over';
    }
    if (kq4 > 0.01 && t4 < 13) {
      // nuota all'indietro, la punta del mantello avanti (verso sinistra); al centro si ferma e apre le braccia a stella,
      // mentre i colori gli corrono sulla pelle; poi l'inchiostro, e scatta via
      const mostra = liscio((t4 - 5) / 1.6) * (1 - liscio((t4 - 8) / 0.5)), fuga = liscio((t4 - 8.3) / 3);
      const getto = Math.pow(0.5 + 0.5 * Math.sin(ts * 3.1), 3) * (1 - mostra);
      const xc = L * (lerp(1.5, 0.56, liscio((t4 - 0.8) / 5.6)) - 0.012 * Math.max(0, t4 - 3)) - L * 0.9 * fuga * fuga - getto * U * 0.012;
      const yc = A * (0.47 + 0.06 * Math.sin(t4 * 0.55 + 0.6) * (1 - mostra * 0.6)) - A * 0.12 * fuga;
      g.save(); g.translate(xc, yc); g.rotate(Math.PI + 0.1 * Math.sin(t4 * 0.7) + 0.25 * fuga);
      calamaro(g, U * 0.46, s, kq4, U, Math.max(getto, fuga * (1 - fuga) * 4), mostra);
      g.restore();
    }
    // V · il pesce lanterna: prima solo la sua luce lontana, poi si avvicina, apre la bocca e ci inghiotte
    const k4 = peso(s, 4, 2);
    if (k4 > 0.01) {
      const avv = trv(38.5, 45), salto = trv(45, 48);
      const S = U * (lerp(0.07, 0.42, avv) + 0.65 * salto * salto);
      const x = lerp(L * lerp(0.66, 0.6, avv), L / 2 + 0.75 * S, salto), y = lerp(A * lerp(0.42, 0.5, avv), A / 2 - 0.12 * S, salto);
      const bocca = clamp(trv(44, 46.5) + s.colpo * 0.15 * avv, 0, 1.1);
      const esca = lanterna(g, x, y, S, s, k4 * liscio(avv * 1.4 - 0.15), k4, bocca, U);
      // piccole prede attirate dalla luce
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 14; j++) {
        const a = j * 2.4 + ts * (0.8 + hash(j) * 1.2), rr = Math.max(U * 0.05, S * 0.3) * (0.6 + 0.6 * hash(j * 7)) * (1 - 0.3 * Math.sin(ts * 2 + j));
        luce(g, esca[0] + Math.cos(a) * rr, esca[1] + Math.sin(a) * rr * 0.7, U * 0.006, 185 + j * 8, 0.7 * k4 * (1 - salto));
      }
      g.globalCompositeOperation = 'source-over';
    }
    // VI · il fondo sale incontro alla camera: sorgenti calde, vermi tubo, coralli
    const k5 = daAtto(s, 5, 2);
    if (k5 > 0.01) {
      fondale(g, L, A, U, s, st, A * (1.32 - 0.52 * trv(47.5, 54.5) + 0.07 * liscio(t7 / 6)), k5, trv(54, 57));
      const kd = trv(50, 52);
      dumbo(g, L * lerp(0.1, 0.72, (tv - 49.5 + clamp(t7, 0, 16) * 0.22) / 11), A * (0.34 + 0.05 * Math.sin(ts * 1.1)) - s.colpo * U * 0.01, U * 0.11, s, kd, U);
    }
    // VII · dal buio arriva un nautilo: le camere della conchiglia si accendono una a una, poi la sua spirale
    // continua oltre il guscio e si apre su tutto il mare, con il plancton che la percorre
    const k7 = daAtto(s, 6, 2);
    if (k7 > 0.01) {
      const arr = liscio((t7 + 0.5) / 6.5), acc = liscio((t7 - 3) / 6), apre = liscio((t7 - 7.5) / 7.5), Sn = U * 0.21;
      const nx = L * lerp(-0.2, 0.37, arr) + Math.sin(ts * 0.4) * U * 0.012, ny = A * lerp(0.26, 0.4, arr) + Math.sin(ts * 0.7) * U * 0.014;
      const gira = 0.12 * Math.sin(ts * 0.8) - (1 - arr) * 0.9;
      // la spirale che continua (dietro alla conchiglia): due bracci, una linea d'oro e i lumi che la risalgono
      if (apre > 0.01) {
        const info = nautilo(g, nx, ny, Sn, s, 0, U, gira, acc), giri = 1.75 * apre, linea = new Path2D();
        const nl = Math.ceil(giri * 60);
        for (let i = 0; i <= nl; i++) { const q = info.p(info.tM + giri * TAU * i / nl); i ? linea.lineTo(q[0], q[1]) : linea.moveTo(q[0], q[1]); }
        for (let i = 0; i <= nl; i++) { const q = info.p(info.tM + giri * TAU * i / nl), x = 2 * nx - q[0], y = 2 * ny - q[1]; i ? linea.lineTo(x, y) : linea.moveTo(x, y); }
        neon(g, linea, hsl(44, 100, 62), w * 0.9, (0.3 + s.bassi * 0.4 + s.colpo * 0.25) * k7, false);
        g.globalCompositeOperation = 'lighter';
        for (let j = 0; j < 110; j++) {
          const u = ((j / 55 + ts * 0.045) % 1 + 1) % 1; if (u > apre) continue;
          const q = info.p(info.tM + u * 1.75 * TAU), l = j < 55 ? 1 : -1, d = Math.hypot(q[0] - nx, q[1] - ny), on = Math.sin(Math.PI * Math.min(1, u / Math.max(0.05, apre)));
          const sb = (hash(j * 3.7) - 0.5) * d * 0.09;
          luce(g, nx + l * (q[0] - nx) + sb, ny + l * (q[1] - ny) - sb, U * (0.006 + 0.012 * u) * (1 + s.v[(j * 5) % 48] * 1.6), 40 + u * 150 + (l < 0 ? 140 : 0), (0.5 + 0.5 * on) * k7);
        }
        g.globalCompositeOperation = 'source-over';
      }
      nautilo(g, nx, ny, Sn, s, k7, U, gira, acc);
    }
    // il profondimetro: tacche che scorrono mentre si scende
    const kq = 0.4 * trv(10, 13) * (1 - trv(56, 59));
    if (kq > 0.01) {
      const p = new Path2D(), x = L - U * 0.05, base = cam * 10;
      for (let j = 0; j <= 11; j++) { const idx = Math.floor(base) + j, y = (idx / 10 - cam) * A; p.moveTo(x, y); p.lineTo(x - U * (idx % 5 === 0 ? 0.03 : 0.012), y); }
      p.moveTo(x, 0); p.lineTo(x, A);
      neon(g, p, hsl(180, 100, 65), Math.max(1, U * 0.0012), kq, false);
    }
  },
});

// ======================================================================================================
// ---------- Balene cosmiche: megattere fatte di stelle in un mare di stelle, dalla nascita alla ruota, al salto e al volo in cielo ----------
// ======================================================================================================
// balena rivolta a destra, testa in (X,Y); k presenza; nasce 0-1: le stelle si radunano sul contorno, poi si accende la sagoma;
// corpo 0-1: quanto si vede la sagoma; piega: la schiena si curva (nuota in cerchio);
// cost 0-1: la balena come costellazione (stelle sui punti della sagoma, coda e pinna comprese, unite da un filo);
// raduno 0-1: le stelle della costellazione arrivano da sparse al loro posto
function balena(g, X, Y, S, fase, s, h, U, k = 1, nasce = 1, corpo = 1, piega = 0, cost = 0, raduno = 1) {
  const yS = u => 0.05 * Math.sin(TAU * 0.55 * u - fase * 1.6) * u * u + piega * u * u;
  const sp = u => 0.1 * (u < 0.18 ? Math.sqrt(u / 0.18) * 0.88 + 0.12 : Math.pow(Math.max(0, 1 - (u - 0.18) / 0.82), 1.15));
  const sb = u => 0.13 * (u < 0.2 ? Math.sqrt(u / 0.2) * 0.82 + 0.18 : Math.pow(Math.max(0, 1 - (u - 0.2) / 0.8), 1.3));
  const P = (u, dy) => [X - u * S, Y + (yS(u) + dy) * S];
  const w = Math.max(1, U * 0.0025);
  if (cost > 0.01) {
    const yc = yS(1), fl = Math.sin(fase * 1.6) * 0.03, ap = Math.sin(fase * 1.2) * 0.05 + piega * 0.16, pt = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8 * 0.92; pt.push(P(u, -sp(u))); }
    for (const [x, y] of [[1.05, yc - 0.13 + fl], [1.0, yc], [1.05, yc + 0.13 + fl]]) pt.push([X - x * S, Y + y * S]);
    for (let i = 8; i >= 0; i--) { const u = i / 8 * 0.92; pt.push(P(u, sb(u))); }
    const n0 = pt.length;
    pt.push(P(0.27, sb(0.27) * 0.8), [X - 0.47 * S, Y + (0.33 + ap) * S], P(0.4, sb(0.4) * 0.9), P(0.13, -0.005));   // la pinna lunga e l'occhio
    pt.forEach((q, j) => { const e = liscio(raduno * 1.6 - hash(j * 1.3 + 2) * 0.6); q[0] += (hash(j * 3.1) - 0.5) * S * 1.7 * (1 - e); q[1] += (hash(j * 7.7) - 0.5) * S * 1.1 * (1 - e); q[2] = e; });
    const lin = new Path2D();
    for (let j = 0; j < n0; j++) j ? lin.lineTo(pt[j][0], pt[j][1]) : lin.moveTo(pt[j][0], pt[j][1]);
    lin.closePath(); lin.moveTo(pt[n0][0], pt[n0][1]); lin.lineTo(pt[n0 + 1][0], pt[n0 + 1][1]); lin.lineTo(pt[n0 + 2][0], pt[n0 + 2][1]);
    neon(g, lin, hsl(205, 100, 76), w * 0.4, liscio(raduno * 2.2 - 1.1) * 0.75 * cost * (1 + s.medi * 0.6), false);
    g.globalCompositeOperation = 'lighter';
    pt.forEach(([x, y, e], j) => luce(g, x, y, U * (j % 4 === 0 || j >= n0 ? 0.013 : 0.008) * (1 + s.v[(j * 5) % 48] * 1.4), 195 + j * 6, (0.5 + 0.5 * e) * cost));
    g.globalCompositeOperation = 'source-over';
  }
  if (k <= 0.01) return P(1, 0);
  if (nasce < 1) {   // stelle sparse che volano al loro posto sul contorno
    const pt = [];
    for (let j = 0; j < 36; j++) {
      const sopra = j < 18, u = (sopra ? j : j - 18) / 17 * 0.92, q = sopra ? P(u, -sp(u)) : P(u, sb(u));
      const e = liscio(nasce * 1.6 - hash(j * 1.3) * 0.6), ox = (hash(j * 3.1) - 0.5) * S * 1.6, oy = (hash(j * 7.7) - 0.5) * S;
      pt.push([q[0] + ox * (1 - e), q[1] + oy * (1 - e), e]);
    }
    const lin = new Path2D();
    for (let j = 1; j < 36; j++) if (j !== 18) { lin.moveTo(pt[j - 1][0], pt[j - 1][1]); lin.lineTo(pt[j][0], pt[j][1]); }
    neon(g, lin, hsl(h + 180, 100, 75), w * 0.4, liscio(nasce * 2 - 0.5) * 0.7 * k, false);
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, e] of pt) luce(g, x, y, U * 0.009 * (1 + s.alti * 1.5) * (1.6 - e * 0.6), h + 160, (0.45 + 0.55 * e) * k);
    g.globalCompositeOperation = 'source-over';
    k *= liscio((nasce - 0.55) / 0.45);
  }
  k *= corpo;
  if (k <= 0.01) return P(1, 0);
  const sagoma = new Path2D();
  let q = P(0, 0); sagoma.moveTo(q[0], q[1]);
  for (let i = 0; i <= 30; i++) { const u = i / 30 * 0.92; q = P(u, -sp(u)); sagoma.lineTo(q[0], q[1]); }
  const yc = yS(1), fl = Math.sin(fase * 1.6) * 0.03;
  for (const [x, y] of [[0.97, yS(0.97) - 0.02], [1.05, yc - 0.13 + fl], [1.0, yc], [1.05, yc + 0.13 + fl], [0.97, yS(0.97) + 0.02]]) sagoma.lineTo(X - x * S, Y + y * S);
  for (let i = 30; i >= 0; i--) { const u = i / 30 * 0.92; q = P(u, sb(u)); sagoma.lineTo(q[0], q[1]); }
  sagoma.closePath();
  const gr = g.createLinearGradient(X, Y - 0.12 * S, X, Y + 0.14 * S);
  gr.addColorStop(0, `rgba(10,22,70,${0.92 * k})`); gr.addColorStop(1, `rgba(30,12,70,${0.92 * k})`);
  g.fillStyle = gr; g.fill(sagoma);
  neon(g, sagoma, hsl(h, 100, 62), w, (0.7 + s.bassi * 0.6) * k);
  // pinna pettorale lunga (come le megattere), che si muove
  const pin = new Path2D(), ap = Math.sin(fase * 1.2) * 0.05 + piega * 0.16;
  q = P(0.27, sb(0.27) * 0.8); pin.moveTo(q[0], q[1]);
  pin.quadraticCurveTo(X - 0.34 * S, Y + (0.2 + ap) * S, X - 0.47 * S, Y + (0.33 + ap) * S);
  pin.quadraticCurveTo(X - 0.4 * S, Y + (0.17 + ap) * S, X - 0.36 * S, Y + (yS(0.36) + sb(0.36) * 0.9) * S);
  g.fillStyle = `rgba(16,14,72,${0.9 * k})`; g.fill(pin);
  neon(g, pin, hsl(h + 30, 100, 62), w * 0.8, (0.6 + s.medi * 0.5) * k);
  // pieghe della gola, bocca
  const det = new Path2D();
  for (let j = 0; j < 4; j++) { q = P(0.03, sb(0.03) * (0.3 + j * 0.2)); det.moveTo(q[0], q[1]); q = P(0.33, sb(0.33) * (0.25 + j * 0.2)); det.lineTo(q[0], q[1]); }
  q = P(0, 0.005); det.moveTo(q[0], q[1]); q = P(0.17, 0.02); det.lineTo(q[0], q[1]);
  neon(g, det, hsl(h + 40, 100, 70), w * 0.5, 0.4 * k, false);
  // costellazione lungo il fianco, e l'occhio
  const stelle = [];
  for (let u = 0.08; u < 0.86; u += 0.07) stelle.push(P(u, -sp(u) * 0.25 + 0.02 * Math.sin(u * 30)));
  const linee = new Path2D(); stelle.forEach(([x, y], i) => i ? linee.lineTo(x, y) : linee.moveTo(x, y));
  neon(g, linee, hsl(h + 180, 100, 75), w * 0.35, (0.35 + s.alti * 0.5) * k, false);
  g.globalCompositeOperation = 'lighter';
  stelle.forEach(([x, y], i) => luce(g, x, y, U * 0.007 * (1 + s.v[(i * 5) % 48] * 1.8), h + 160, 0.9 * k));
  q = P(0.13, -0.005); luce(g, q[0], q[1], U * 0.006, 55, k);
  g.globalCompositeOperation = 'source-over';
  return P(1, 0);
}
// la coda di una balena che esce dal mare di stelle e si rituffa; (x,y) è dove il peduncolo si allarga nei lobi
function codaBalena(g, x, y, S, s, k, h, U) {
  if (k <= 0.01) return;
  const w = Math.max(1, U * 0.0022), fl = Math.sin(s.t * 1.5) * 0.04;
  const p = new Path2D();
  p.moveTo(x - S * 0.1, y + S * 0.5);
  p.quadraticCurveTo(x - S * 0.08, y + S * 0.2, x - S * 0.05, y);
  p.quadraticCurveTo(x - S * 0.35, y, x - S * 0.62, y - S * (0.26 + fl));
  p.quadraticCurveTo(x - S * 0.32, y - S * 0.36, x, y - S * 0.24);
  p.quadraticCurveTo(x + S * 0.32, y - S * 0.36, x + S * 0.62, y - S * (0.26 - fl));
  p.quadraticCurveTo(x + S * 0.35, y, x + S * 0.05, y);
  p.quadraticCurveTo(x + S * 0.08, y + S * 0.2, x + S * 0.1, y + S * 0.5);
  p.closePath();
  g.fillStyle = `rgba(12,18,70,${0.92 * k})`; g.fill(p);
  neon(g, p, hsl(h, 100, 62), w, (0.7 + s.bassi * 0.5) * k);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1; luce(g, x + u * S * 0.55, y - S * (0.3 - 0.06 * Math.abs(u)), U * 0.007, h + 160, 0.9 * k); }
  g.globalCompositeOperation = 'source-over';
}
// luna con crateri e aloni; fasek: 1 falce sottile, 0 mezza, -1 piena
function lunaCosmica(g, x, y, r, fasek, s, U, k) {
  if (k <= 0.01) return;
  const w = Math.max(1, U * 0.002);
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y, r * 4.5, 230, 0.3 * k); luce(g, x, y, r * 2, 200, 0.4 * k);
  g.globalCompositeOperation = 'source-over';
  const p = new Path2D();
  p.arc(x, y, r, -Math.PI / 2, Math.PI / 2, false);
  p.ellipse(x, y, r * Math.max(0.01, Math.abs(fasek)), r, 0, Math.PI / 2, -Math.PI / 2, fasek > 0);
  p.closePath();
  g.fillStyle = `rgba(232,236,255,${0.95 * k})`; g.fill(p);
  if (fasek < 0) {
    const cr = new Path2D();
    for (const [a, b, c] of [[-0.35, -0.3, 0.2], [0.3, 0.1, 0.26], [-0.1, 0.45, 0.14], [0.45, -0.45, 0.1], [-0.55, 0.25, 0.12], [0.05, -0.05, 0.08]]) cerchio(cr, x + a * r, y + b * r, c * r);
    g.fillStyle = `rgba(160,165,220,${0.4 * k})`; g.fill(cr);
    neon(g, cr, hsl(260, 100, 70), w * 0.5, 0.3 * k, false);
  }
  const al = new Path2D();
  for (let i = 1; i <= 3; i++) cerchio(al, x, y, r * (1.1 + i * 0.14 + s.bassi * 0.06));
  neon(g, al, hsl(190 + Math.sin(s.t * 0.4) * 40, 100, 70), w, (0.2 + s.bassi * 0.5) * k * (fasek < 0 ? 1 : 0.5), false);
}
// aurora: due tende di raggi verticali che ondeggiano (ogni raggio: un piede corto e sfumato, una chioma lunga); yB il pelo del mare
function auroraCosmica(g, L, A, yB, s, ts, k, U) {
  if (k <= 0.01) return;
  g.globalCompositeOperation = 'lighter';
  const n = 110, lw = L / n * 1.25;
  for (let b = 0; b < 2; b++) for (let i = 0; i < n; i++) {
    const u = i / (n - 1), on = rumore(u * 38 - ts * 0.45 + b * 9, b * 3.7 + ts * 0.08), tenda = rumore(u * 3.2 + ts * 0.12 + b * 5, 1.5 + b);
    const al = (0.08 + 1.1 * on * on) * (0.25 + 0.75 * tenda * tenda) * k * (0.7 + s.v[(i + b * 17) % 48] * 0.9);
    if (al < 0.012) continue;
    const y = yB - A * (0.13 + 0.16 * b) + Math.sin(u * 4.4 + ts * 0.23 + b * 2.1) * A * 0.07 + Math.sin(u * 12 - ts * 0.37 + b) * A * 0.02;
    const alt = A * (0.24 + 0.34 * rumore(u * 5 + ts * 0.3, 5 + b * 2.3)) * (0.75 + 0.5 * on) * (1 + s.bassi * 0.25), im = bagliore(b ? 285 + 30 * on : 135 + 40 * tenda);
    g.globalAlpha = Math.min(1, al);
    g.drawImage(im, 0, 0, 64, 32, u * L - lw, y - alt, lw * 2, alt);
    g.drawImage(im, 0, 32, 64, 32, u * L - lw, y, lw * 2, alt * 0.14);
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
// le tappe di allora all'inizio di ogni atto di oggi (V la ruota e VII il volo sono nuovi; la ruota comincia un attimo
// prima che la camera risalga, al secondo 46,4 di allora)
const BALENE_V = [0, 11, 23, 36, 46.4, 46.4, 60, 60];
scena({
  id: 'balene', nome: 'Balene cosmiche', tema: 'Mondo marino',
  storia: [['Il mare di stelle', 12], ['Il canto dal profondo', 13], ['Nate dalle stelle', 15], ['La madre e il piccolo', 13],
    ['La ruota delle balene', 16], ['Il salto nella luna', 15], ['Il volo tra le costellazioni', 16]],
  foto: 76.7,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts, w = Math.max(1, U * 0.002);
    // tv: il secondo «di allora» (gli atti di prima); t5 e t7: i secondi dentro i due atti nuovi; tf: tv che dopo la fine continua
    const tv = tempoAllora(s, BALENE_V), trv = (a, b) => liscio((tv - a) / (b - a));
    const t5 = ts - s.inizi[4], t7 = ts - s.inizi[6], tf = tv + Math.max(0, t7);
    if (!st.cielo || st.cielo.width !== L || st.cielo.height !== A) {
      const c = document.createElement('canvas'); c.width = L; c.height = A;
      const x = c.getContext('2d'), r = caso(21);
      const gr = x.createLinearGradient(0, 0, 0, A); gr.addColorStop(0, '#030218'); gr.addColorStop(1, '#06102a');
      x.fillStyle = gr; x.fillRect(0, 0, L, A);
      x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {   // nebulose
        const nx = r() * L, ny = r() * A, nr = (0.2 + r() * 0.35) * Math.max(L, A), h = [280, 190, 320, 220][i % 4];
        const ng = x.createRadialGradient(nx, ny, 0, nx, ny, nr); ng.addColorStop(0, hsl(h, 90, 45, 0.16)); ng.addColorStop(1, hsl(h, 90, 40, 0));
        x.fillStyle = ng; x.fillRect(0, 0, L, A);
      }
      st.cielo = c; st.stelle = Array.from({ length: 230 }, () => [r(), r(), r()]); st.onde = []; st.scia = []; st.turno = 0;
    }
    g.drawImage(st.cielo, 0, 0);
    // il pelo del mare di stelle: la camera ci si tuffa (atto II) e risale (atto VI)
    const yS = A * (0.62 - 0.88 * trv(12, 17.5) + 0.93 * trv(46.5, 51.5)), giu = A * 0.62 - yS;
    const hb = 195 + 25 * Math.sin(s.fase * 0.1);
    // II · il canto: anelli che salgono dal profondo; le stelle si accendono al loro passaggio
    const kc = trv(13, 16) * (1 - trv(27, 31)), Ox = L * 0.5, Oy = A * 1.15, Rmax = Math.hypot(L, A) * 1.1;
    const anelli = [];
    if (kc > 0.01) for (let q = 0; q < 5; q++) anelli.push((ts * 0.16 + q / 5) % 1);
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, z] of st.stelle) {
      const px = ((x - s.t * 0.002 * (0.3 + z)) % 1 + 1) % 1 * L, py = y * A;
      let a = 0.3 + 0.5 * Math.abs(Math.sin(s.t * (0.5 + z) + x * 40)), r = U * 0.004 * (0.4 + z);
      if (anelli.length) {
        const d = Math.hypot(px - Ox, py - Oy);
        for (const u of anelli) { const e = Math.abs(d - u * Rmax) / (U * 0.05); if (e < 1) { a += (1 - e) * (1 - u) * kc; r *= 1 + (1 - e) * 1.5 * kc; } }
      }
      luce(g, px, py, r, 200 + z * 80, a);
    }
    g.globalCompositeOperation = 'source-over';
    // il cielo sopra il mare: falce di luna all'inizio, luna piena che sorge alla fine, stelle cadenti
    const k5 = daAtto(s, 5, 2);
    if (yS > 0) {
      g.save(); g.beginPath(); g.rect(0, 0, L, yS); g.clip();
      auroraCosmica(g, L, A, yS, s, ts, liscio((t7 + 1) / 5), U);   // VII · l'aurora si accende dietro la luna
      lunaCosmica(g, L * 0.8, yS - A * 0.42, U * 0.06, 0.45, s, U, 1 - k5);
      lunaCosmica(g, L * 0.56, yS - A * (0.02 + 0.32 * trv(48.5, 53)), U * 0.19, -1, s, U, k5);
      // una costellazione a forma di balena: le balene vere nasceranno dalle stelle
      const kcos = 1 - trv(11, 13);
      if (kcos > 0.01) {
        const pts = [[0, 0], [-0.16, -0.09], [-0.4, -0.11], [-0.64, -0.06], [-0.84, -0.01], [-1, -0.13], [-0.95, 0.02], [-1, 0.14], [-0.84, 0.04], [-0.6, 0.12], [-0.42, 0.22], [-0.3, 0.12], [-0.1, 0.09], [0, 0]];
        const cx = L * 0.52, cy = yS - A * 0.36, sc = U * 0.42, lin = new Path2D(), acc = trv(0.5, 6);
        const n = Math.max(2, Math.ceil(acc * pts.length));
        pts.slice(0, n).forEach(([a, b], i) => { const x = cx + a * sc, y = cy + b * sc; i ? lin.lineTo(x, y) : lin.moveTo(x, y); });
        neon(g, lin, hsl(205, 100, 75), w * 0.6, 0.3 * kcos * (1 + s.medi), false);
        g.globalCompositeOperation = 'lighter';
        pts.slice(0, n).forEach(([a, b], i) => luce(g, cx + a * sc, cy + b * sc, U * 0.012 * (1 + s.v[(i * 3) % 48]), 200 + i * 9, kcos));
        g.globalCompositeOperation = 'source-over';
      }
      for (const [t0, x0, y0] of [[2.2, 0.22, 0.08], [5.6, 0.62, 0.05], [8.8, 0.4, 0.15], [49.8, 0.15, 0.08], [57.4, 0.7, 0.05],
        [62.6, 0.66, 0.03], [66.4, 0.04, 0.3], [69.2, 0.3, 0.02], [72, 0.74, 0.33], [73.8, 0.1, 0.12], [75.3, 0.5, 0.04]]) {
        const e = (tf - t0) / 0.9; if (e < 0 || e > 1) continue;
        const hx = L * (x0 + e * 0.2), hy = yS - A * 0.62 + A * (y0 + e * 0.09), p = new Path2D();
        p.moveTo(hx - L * 0.07 * Math.min(1, e * 3), hy - A * 0.032 * Math.min(1, e * 3)); p.lineTo(hx, hy);
        neon(g, p, hsl(200, 100, 80), w, 1 - e, false);
        g.globalCompositeOperation = 'lighter'; luce(g, hx, hy, U * 0.012, 200, 1 - e); g.globalCompositeOperation = 'source-over';
      }
      g.restore();
    }
    // I · una coda lontana esce dal mare di stelle e si rituffa (sotto il velo dell'acqua resta in ombra)
    const kcoda = trv(4.5, 5.2) * (1 - trv(9.6, 10.3));
    if (kcoda > 0.01) {
      const u = clamp((tv - 4.8) / 5, 0, 1), S = U * 0.2;
      codaBalena(g, L * 0.3, yS + S * (1.0 - 1.1 * Math.sin(Math.PI * u)), S, s, kcoda, hb + 60, U);
    }
    // VI · alla fine la madre saluta con la coda prima di tornare giù
    const kfin = trv(56.6, 57.2) * (1 - liscio((t7 - 0.7) / 1));
    if (kfin > 0.01) {
      const u = clamp((tf - 56.8) / 4, 0, 1), S = U * 0.17;
      codaBalena(g, L * 0.84, yS + S * (1.0 - 1.1 * Math.sin(Math.PI * u)), S, s, kfin, hb, U);
    }
    // VI · il salto: la madre esce dal mare, passa davanti alla luna e si rituffa; poi il piccolo
    const salti = [];
    if (tv > 49) {
      const salto = (t0, dur, x0, x1, base, alto, S, h, fase) => {
        const u = (tv - t0) / dur, X = L * lerp(x0, x1, u), Y = yS + base - alto * Math.sin(Math.PI * u);
        const ue = Math.asin(clamp(base / alto, 0, 1)) / Math.PI;   // quando la testa passa il pelo dell'acqua
        salti.push([L * lerp(x0, x1, ue), t0 + dur * ue, S / U], [L * lerp(x0, x1, 1 - ue), t0 + dur * (1 - ue), S / U]);
        if (u < -0.25 || u > 1.3) return;
        // la scia di polvere di stelle lungo l'arco
        g.globalCompositeOperation = 'lighter';
        for (let j = 1; j <= 22; j++) {
          const uj = u - j * 0.02; if (uj < ue || uj > 1 - ue) continue;
          luce(g, L * lerp(x0, x1, uj) + (hash(j * 3) - 0.5) * S * 0.2, yS + base - alto * Math.sin(Math.PI * uj) + (hash(j * 5) - 0.5) * S * 0.2, U * 0.008, h + 160, (1 - j / 22) * 0.8);
        }
        g.globalCompositeOperation = 'source-over';
        g.save(); g.translate(X, Y); g.rotate(Math.atan2(-alto * Math.PI * Math.cos(Math.PI * u), L * (x1 - x0)));
        balena(g, 0, 0, S, fase, s, h, U, 1);
        g.restore();
      };
      salto(50.8, 4.8, 0.1, 0.94, A * 0.15, A * 0.5, U * 0.5, hb, s.fase);
      salto(53.8, 3.6, 0.2, 0.64, A * 0.08, A * 0.3, U * 0.19, hb + 100, s.fase * 1.5);
    }
    // VII · il volo: la madre e poi il piccolo escono dal mare e non ricadono: salgono nuotando nel cielo, e lassù
    // la sagoma si spegne e restano le stelle: due costellazioni. Altre stelle si radunano: tutto il branco è in cielo
    if (t7 > 0) {
      const volo = (da, dur, P0, P1, P2, S, h, fase) => {
        const pt = q => [(1 - q) * (1 - q) * P0[0] + 2 * q * (1 - q) * P1[0] + q * q * P2[0], (1 - q) * (1 - q) * P0[1] + 2 * q * (1 - q) * P1[1] + q * q * P2[1]];
        const u = liscio((t7 - da) / dur), [X, Y] = pt(u), a = pt(Math.max(0, u - 0.01)), b = pt(Math.min(1, u + 0.01));
        // lo spruzzo dove esce dal mare
        for (let tt = da; tt < da + dur; tt += 0.1) { const q = pt(liscio((tt - da) / dur)); if (q[1] < yS) { salti.push([q[0], 60 + tt, S / U * 0.8]); break; } }
        // la scia di polvere di stelle lungo la salita
        g.globalCompositeOperation = 'lighter';
        const fermo = 1 - liscio((t7 - da - dur) / 2);
        for (let j = 1; j <= 44; j++) {
          const q = pt(u - j * 0.013); if (u - j * 0.013 < 0 || q[1] > yS) break;
          luce(g, q[0] + (hash(j * 3 + da) - 0.5) * S * 0.24, q[1] + (hash(j * 5 + da) - 0.5) * S * 0.24, U * 0.008 * (1 + s.alti), h + 160, (1 - j / 44) * 0.8 * fermo);
        }
        g.globalCompositeOperation = 'source-over';
        const kcos = liscio((t7 - da - dur + 0.5) / 2.5), sag = 1 - 0.8 * liscio((t7 - da - dur) / 3);
        g.save(); g.translate(X, Y); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
        balena(g, 0, 0, S, fase, s, h, U, liscio((t7 - da + 1.2) / 1.5), 1, sag, 0, kcos);
        g.restore();
      };
      // il branco nel cielo: le stelle si radunano in altre due balene
      for (const [x, y, S, rot, h, da] of [[0.3, 0.2, 0.21, -0.22, hb + 70, 9.5], [0.975, 0.17, 0.23, 0.14, hb - 35, 10.8]]) {
        const na = liscio((t7 - da) / 5);
        if (na <= 0.01) continue;
        g.save(); g.translate(L * x, yS - A * y); g.rotate(rot);
        balena(g, 0, 0, U * S, s.fase * 0.8 + x * 9, s, h, U, liscio((t7 - da - 2.5) / 2.5), 1, 0.16, 0, liscio((t7 - da) / 1.2), na);
        g.restore();
      }
      volo(1.5, 8, [L * 0.1, yS + A * 0.2], [L * 0.15, yS - A * 0.5], [L * 0.4, yS - A * 0.485], U * 0.42, hb, s.fase);
      volo(3.5, 7.5, [L * 0.42, yS + A * 0.15], [L * 0.6, yS - A * 0.47], [L * 0.91, yS - A * 0.47], U * 0.17, hb + 100, s.fase * 1.5);
      // i soffi del branco rimasto sotto: fontane di stelle
      salti.push([L * 0.3, 67.2, 0.15], [L * 0.76, 70.6, 0.19], [L * 0.52, 73.2, 0.15], [L * 0.88, 75, 0.14]);
    }
    // il velo del mare di stelle
    const y0 = Math.max(0, yS);
    if (y0 < A) {
      const ma = g.createLinearGradient(0, y0, 0, A);
      ma.addColorStop(0, 'rgba(18,40,125,.5)'); ma.addColorStop(1, 'rgba(4,10,42,.68)');
      g.fillStyle = ma; g.fillRect(0, y0, L, A - y0);
    }
    // sopra l'acqua: righe di stelle che ondeggiano in prospettiva, il riflesso della luna, il pelo dell'acqua
    const kr = clamp((yS / A - 0.15) / 0.25, 0, 1);
    if (kr > 0.01) {
      g.globalCompositeOperation = 'lighter';
      for (let r = 0; r < 7; r++) {
        const z = (r + 1) / 7, yr = yS + (A - yS) * Math.pow((r + 0.6) / 7, 1.6), n = 22 + r * 3;
        for (let i = 0; i < n; i++) {
          const x = (((i + 0.5) / n + ts * 0.003 * (1 + z) * (r % 2 ? 1 : -1)) % 1 + 1) % 1 * L;
          const y = yr + Math.sin(i * 0.9 + s.t * (0.8 + z) + r) * A * 0.007 * (1 + 2 * z) * (1 + s.bassi);
          luce(g, x, y, U * 0.007 * (0.5 + z * 1.5) * (1 + s.alti), 190 + r * 12, (0.55 + 0.4 * Math.sin(i * 2.1 + s.t * 2 + r)) * kr);
        }
      }
      g.globalCompositeOperation = 'source-over';
      const rif = new Path2D(), mx = L * lerp(0.8, 0.56, k5);
      for (let j = 0; j < 14; j++) {
        const u = j / 13, y = yS + (A - yS) * Math.pow(u, 1.3) + A * 0.01, hw = U * (0.012 + 0.05 * u) * (0.6 + 0.4 * Math.sin(s.t * 3 + j * 1.7)) * (0.4 + 0.6 * k5);
        const dx = Math.sin(s.t + j) * U * 0.01; rif.moveTo(mx + dx - hw, y); rif.lineTo(mx + dx + hw, y);
      }
      neon(g, rif, hsl(215, 100, 82), w, 0.5 * kr, false);
    }
    if (yS > -A * 0.05 && yS < A * 1.05) {
      const p = new Path2D();
      for (let i = 0; i <= 64; i++) { const x = i / 64 * L, y = yS + Math.sin(i * 0.55 + s.t * 1.4) * A * 0.006 * (1 + s.bassi * 1.5) + Math.sin(i * 0.21 - s.t * 0.8) * A * 0.008; i ? p.lineTo(x, y) : p.moveTo(x, y); }
      neon(g, p, hsl(190, 100, 70), w, 0.6 + s.medi * 0.4);
    }
    // spruzzi di stelle e anelli dove le balene escono e rientrano
    for (const [x, te, f] of salti) {
      const e = tf - te; if (e < 0 || e > 3.2) continue;
      const an = new Path2D();
      for (let i = 0; i < 3; i++) { const rx = Math.max(1, (e * 0.2 + i * 0.05) * U * f * 2); an.moveTo(x + rx, yS); an.ellipse(x, yS, rx, rx * 0.14, 0, 0, TAU); }
      neon(g, an, hsl(195, 100, 75), w, (1 - e / 3.2) * 0.8, false);
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 26; j++) {
        const vx = (hash(j + te * 7) - 0.5) * U * 0.8 * f * 2, vy = -U * (0.35 + hash(j * 1.7 + te) * 0.6) * f * 2;
        const xx = x + vx * e, yy = yS + vy * e + 0.55 * U * e * e;
        if (yy < yS + 2) luce(g, xx, yy, U * 0.008, 185 + j * 6, 1 - e / 3.2);
      }
      g.globalCompositeOperation = 'source-over';
    }
    // sott'acqua: luce lontana dall'alto e bolle di stelle che salgono (scendono quando la camera risale)
    const ks = 1 - clamp(yS / (A * 0.3), 0, 1);
    if (ks > 0.01) {
      g.globalCompositeOperation = 'lighter';
      luce(g, L * 0.5, Math.min(yS, 0) - A * 0.1, U * 0.9, 215, 0.22 * ks);
      // fasci di luce lunare che entrano nell'acqua e ondeggiano
      const rg = g.createLinearGradient(0, 0, 0, A);
      rg.addColorStop(0, `rgba(150,170,255,${0.07 * ks})`); rg.addColorStop(1, 'rgba(150,170,255,0)');
      const fasci = new Path2D();
      for (let i = 0; i < 6; i++) {
        const x = L * (0.08 + i * 0.17) + Math.sin(s.t * 0.15 + i * 1.7) * L * 0.05, ww = L * (0.025 + 0.02 * hash(i + 3));
        fasci.moveTo(x - ww * 0.4, 0); fasci.lineTo(x + ww * 0.4, 0); fasci.lineTo(x + ww * 1.6 - L * 0.05, A); fasci.lineTo(x - ww * 0.6 - L * 0.05, A); fasci.closePath();
      }
      g.fillStyle = rg; g.fill(fasci);
      for (let j = 0; j < 36; j++) {
        const y = (((hash(j * 3) - ts * 0.05 * (0.5 + hash(j * 2)) - giu / A * 0.9) % 1) + 1) % 1 * A;
        const x = (hash(j * 5.3) + Math.sin(ts * 0.8 + j) * 0.01) * L;
        luce(g, x, y, U * 0.006 * (1 + s.alti * 1.5), 180 + hash(j) * 80, 0.7 * ks);
      }
      g.globalCompositeOperation = 'source-over';
    }
    // II · le onde del canto e le sue righe, e un'ombra enorme che passa sotto
    if (kc > 0.01) {
      anelli.forEach((u, q) => { const p = new Path2D(); cerchio(p, Ox, Oy, u * Rmax); neon(g, p, hsl(285 + q * 14, 100, 65), w * 1.4, (1 - u) * 0.6 * kc, false); });
      for (let r = 0; r < 3; r++) {
        const p = new Path2D(), yb = A * (0.28 + r * 0.2) - ((ts * 0.04 + r * 0.07) % 0.2) * A;
        for (let i = 0; i <= 80; i++) {
          const u = i / 80, b = s.v[(i + r * 13) % 48], y = yb + Math.sin(u * 22 + ts * 3 + r * 2) * A * 0.03 * (0.3 + b * 1.6) * Math.sin(Math.PI * u);
          i ? p.lineTo(u * L, y) : p.moveTo(u * L, y);
        }
        neon(g, p, hsl(170 + r * 50, 100, 65), w * 0.8, 0.45 * kc, false);
      }
    }
    const kom = trv(18, 20) * (1 - trv(23, 25.5));
    if (kom > 0.01) balena(g, L * lerp(-0.1, 0.75, (tv - 18) / 8), A * 0.86, U * 1.1, s.fase * 0.6, s, hb + 20, U, 0.3 * kom);
    // III · le balene nascono dalle stelle; IV · la grande diventa la madre e accanto a lei nasce il piccolo;
    // V · la ruota: la madre e le due compagne nuotano in cerchio attorno al piccolo, e dalle loro code nasce una galassia
    const kp = daAtto(s, 2, 1.5) * (1 - trv(46.4, 48.5));
    if (kp > 0.01) {
      const vic = trv(35, 39), via = trv(36, 41), t3 = clamp(tv - 23, 0, 13);
      const giro = liscio(t5 / 4), Cx = L * 0.5, Cy = A * 0.5, Rw = U * 0.33;
      const rampa = t5 <= 0 ? 0 : t5 < 3 ? t5 * t5 / 6 : t5 - 1.5, fiM = -Math.PI / 2 + 0.6 * rampa;   // dove sta la madre sulla ruota
      // una balena girata (rot) e curva (piega); dà dov'è la coda, per la scia
      const girata = (X, Y, S, rot, fase, h, k, nasce, piega) => {
        if (!rot && !piega) return balena(g, X, Y, S, fase, s, h, U, k, nasce);
        g.save(); g.translate(X, Y); g.rotate(rot); balena(g, 0, 0, S, fase, s, h, U, k, nasce, 1, piega); g.restore();
        const c = Math.cos(rot), sn = Math.sin(rot); return [X - c * S - sn * piega * S, Y - sn * S + c * piega * S];
      };
      // V · la galassia (dietro alle balene): tre bracci di stelle dalle code verso il centro, polvere, anelli
      const kga = liscio((t5 - 2) / 3) * kp;
      if (kga > 0.01) {
        const cres = liscio((t5 - 2.5) / 9), bracci = new Path2D(), punti = [], NB = 48;
        g.globalCompositeOperation = 'lighter';
        luce(g, Cx, Cy, U * (0.14 + 0.3 * cres) * (1 + s.bassi * 0.4 + s.colpo * 0.2), hb + 150, (0.3 + 0.35 * cres) * kga);
        luce(g, Cx, Cy, U * 0.1 * cres * (1 + s.colpo * 0.6), 50, 0.55 * cres * kga);
        g.globalCompositeOperation = 'source-over';
        for (let j = 0; j < 3; j++) {
          const fi0 = fiM + j * TAU / 3 - 1.3;
          for (let i = 0; i < NB; i++) {
            const u = i / (NB - 1); if (u > cres) break;
            const a = fi0 - u * 5.4, rr = Rw * 1.3 * Math.pow(1 - u, 0.9) + U * 0.015, x = Cx + Math.cos(a) * rr, y = Cy + Math.sin(a) * rr;
            i ? bracci.lineTo(x, y) : bracci.moveTo(x, y); punti.push([x, y, u, j, i]);
          }
        }
        const anelli = new Path2D();
        for (let q = 0; q < 3; q++) { const u = (ts * 0.2 + q / 3) % 1; cerchio(anelli, Cx, Cy, Math.max(1, u * Rw * 0.85 * cres)); }
        neon(g, anelli, hsl(hb + 90, 100, 70), w * 0.8, (0.12 + s.colpo * 0.3) * cres * kga, false);
        neon(g, bracci, hsl(hb + 150, 100, 72), w * 0.7, (0.3 + s.medi * 0.4) * kga, false);
        g.globalCompositeOperation = 'lighter';
        for (const [x, y, u, j, i] of punti) {
          const d = U * 0.035 * (1 - u * 0.6), jx = (hash(i * 3.1 + j) - 0.5) * d, jy = (hash(i * 7.3 + j) - 0.5) * d;
          luce(g, x + jx, y + jy, U * (0.005 + 0.007 * (1 - u)) * (1 + s.v[(i * 3 + j * 7) % 48] * 2), hb + [140, 215, 100][j] + u * 70, (0.5 + 0.5 * Math.sin(i * 1.3 - ts * 3 + j)) * kga);
        }
        for (let q = 0; q < 80; q++) {   // la polvere che gira, più svelta vicino al centro
          const rr = Rw * (0.08 + 0.95 * Math.sqrt(hash(q * 1.9 + 2))) * cres, a = hash(q * 4.7) * TAU + ts * 0.5 * (1.3 - rr / Rw);
          luce(g, Cx + Math.cos(a) * rr, Cy + Math.sin(a) * rr, U * 0.0045 * (1 + s.alti * 2), hb + 120 + hash(q) * 120, (0.3 + 0.5 * Math.abs(Math.sin(ts * 1.7 + q))) * kga);
        }
        g.globalCompositeOperation = 'source-over';
      }
      const code = [];
      if (via < 1) {
        const k2 = kp * (1 - via);
        code.push(balena(g, L * (0.58 + 0.018 * t3 + 0.25 * via), A * (0.22 - 0.15 * via) + Math.sin(ts * 0.3) * A * 0.02, U * 0.25 * (1 - 0.5 * via), s.fase * 1.1 + 2, s, hb + 70, U, k2, trv(25.5, 31)));
        code.push(balena(g, L * (0.12 + 0.024 * t3 + 0.2 * via), A * (0.76 + 0.15 * via) + Math.sin(ts * 0.27 + 1) * A * 0.02, U * 0.3 * (1 - 0.5 * via), s.fase * 0.9 + 4, s, hb - 35, U, k2, trv(27.5, 33)));
      }
      // V · le due compagne tornano per la ruota, nascendo di nuovo dalle stelle
      if (t5 > 0) for (let j = 1; j <= 2; j++) {
        const fi = fiM + j * TAU / 3, da = 0.4 + j * 1.1, rr = lerp(U * 0.8, Rw, liscio((t5 - da) / 4.6));
        code.push(girata(Cx + Math.cos(fi) * rr, Cy + Math.sin(fi) * rr, U * (j === 1 ? 0.37 : 0.39), fi + Math.PI / 2, s.fase * (j === 1 ? 1.1 : 0.9) + j * 2, hb + (j === 1 ? 70 : -35),
          kp * liscio((t5 - da) / 1.5), liscio((t5 - da) / 4.2), 0.45));
      }
      const Xm0 = L * lerp(0.3 + 0.022 * t3, 0.7 + 0.03 * Math.sin((tv - 36) * 0.35), vic), Ym0 = A * lerp(0.47, 0.38, vic) + Math.sin(ts * 0.35) * A * 0.035 * (1 - giro), Sm0 = U * lerp(0.46, 0.78, vic);
      const Xm = lerp(Xm0, Cx + Math.cos(fiM) * Rw, giro), Ym = lerp(Ym0, Cy + Math.sin(fiM) * Rw, giro), Sm = lerp(Sm0, U * 0.42, giro);
      code.push(girata(Xm, Ym, Sm, fiM + Math.PI / 2, s.fase, hb, kp, trv(23.5, 29), 0.45 * giro));
      const kpic = daAtto(s, 3, 1) * kp;
      let Xc = 0, Yc = 0;
      if (kpic > 0.01) {
        // il piccolo gira sotto la madre; a metà atto sale a toccarla e si accende una luce tra loro
        const fi = (tv - 37) * 0.7, tocco = Math.sin(Math.PI * clamp((tv - 41.5) / 3.5, 0, 1)), psi = -0.9 * t5;
        Xc = Xm0 - Sm0 * (0.08 - 0.16 * Math.cos(fi) * (1 - tocco)); Yc = Ym0 + Sm0 * (0.5 + 0.08 * Math.sin(fi) - 0.27 * tocco);
        // V · nella ruota il piccolo sta al centro e gira al contrario
        Xc = lerp(Xc, Cx + Math.cos(psi) * U * 0.06, giro); Yc = lerp(Yc, Cy + Math.sin(psi) * U * 0.06, giro);
        code.push(girata(Xc, Yc, lerp(Sm0 * 0.33, U * 0.16, giro), giro * (psi - Math.PI / 2), s.fase * 1.5 + 1, hb + 100, kpic, trv(36.5, 40.5), -0.4 * giro));
        if (tocco > 0.3 && giro < 0.01) {
          g.globalCompositeOperation = 'lighter';
          luce(g, Xc - Sm * 0.02, Yc - Sm * 0.04, U * 0.14 * tocco * (1 + s.colpo * 0.5), hb + 140, tocco * tocco * 0.7);
          g.globalCompositeOperation = 'source-over';
        }
        // stelle che salgono dallo sfiatatoio della madre
        if (giro < 0.99) {
          g.globalCompositeOperation = 'lighter';
          for (let j = 0; j < 16; j++) {
            const u = (ts * 0.45 + j / 16) % 1;
            luce(g, Xm - Sm * 0.1 + Math.sin(u * 8 + j) * U * 0.02 * u, Ym - Sm * 0.08 - u * A * 0.35, U * 0.007 * (1 - u * 0.5), hb + 150, (1 - u) * 0.8 * kpic * (1 - giro));
          }
          g.globalCompositeOperation = 'source-over';
        }
      }
      // il canto: a ogni battito un arco dalla madre; nell'atto IV il piccolo risponde (nella ruota tacciono: canta la galassia)
      if (s.battito && tv > 25 && giro < 0.3) {
        const piccolo = kpic > 0.5 && (st.turno++ % 2 === 1);
        st.onde.push(piccolo ? { x: Xc + Sm * 0.01, y: Yc, r: Sm * 0.02, a: 0.9, h: hb + 200 } : { x: Xm + Sm * 0.03, y: Ym, r: Sm * 0.05, a: 1, h: hb + 120 });
      }
      if (kp > 0.6) for (const c of code) if (Math.random() < 0.6) st.scia.push({ x: c[0], y: c[1], vx: -U * 0.03 * Math.random(), vy: (Math.random() - 0.5) * U * 0.02, v: 1, h: hb + 140 });
    }
    for (let i = st.onde.length - 1; i >= 0; i--) {
      const o = st.onde[i]; o.r += s.dt * U * 0.25; o.a -= s.dt * 0.45;
      if (o.a <= 0) { st.onde.splice(i, 1); continue; }
      const p = new Path2D(); p.arc(o.x, o.y, o.r, -0.7, 0.7);
      neon(g, p, hsl(o.h, 100, 70), Math.max(1, U * 0.002), o.a);
    }
    g.globalCompositeOperation = 'lighter';
    for (let i = st.scia.length - 1; i >= 0; i--) {
      const p = st.scia[i]; p.x += p.vx * s.dt; p.y += p.vy * s.dt; p.v -= s.dt * 0.5;
      if (p.v <= 0 || st.scia.length > 300) { st.scia.splice(i, 1); continue; }
      luce(g, p.x, p.y, U * 0.006 * p.v, p.h, p.v * 0.8);
    }
    g.globalCompositeOperation = 'source-over';
  },
});

// ======================================================================================================
// ---------- Stormo: migliaia di storni al tramonto sopra un cerchio di pietre, il falco, le forme, la notte e il sogno ----------
// ======================================================================================================
// il cerchio di pietre: il grande trilite al centro (il sole tramonta nella sua porta) e ai lati pietre più vicine e più grandi
// ritte: [x, base, larghezza, altezza, cima piatta]; architravi: [x0, x1, cima, spessore]
function cerchioPietre(L, U, oriz) {
  const ritte = [], archi = [], c = L / 2, bc = oriz + U * 0.012;
  ritte.push([c - U * 0.15, bc, U * 0.065, U * 0.27, 1], [c + U * 0.15, bc, U * 0.065, U * 0.27, 1]);
  archi.push([c - U * 0.205, c + U * 0.205, bc - U * 0.312, U * 0.042]);
  for (const l of [-1, 1]) {
    const b2 = oriz + U * 0.018;
    ritte.push([c + l * U * 0.33, oriz + U * 0.004, U * 0.048, U * 0.15, 0]);
    ritte.push([c + l * U * 0.45, b2, U * 0.055, U * 0.2, 1], [c + l * U * 0.6, b2, U * 0.055, U * 0.2, 1]);
    archi.push([c + l * U * 0.525 - U * 0.115, c + l * U * 0.525 + U * 0.115, b2 - U * 0.235, U * 0.035]);
    ritte.push([c + l * U * 0.8, oriz + U * 0.05, U * 0.085, U * 0.29, 0]);
  }
  return { ritte, archi };
}
function pietra(p, x, base, w, h, piatta, seme) {
  const r = n => (hash(seme * 7.3 + n) - 0.5) * w * 0.25;
  p.moveTo(x - w / 2 + r(1), base);
  p.lineTo(x - w / 2 + r(2) * 0.6, base - h * 0.55);
  if (piatta) { p.lineTo(x - w / 2 + r(3) * 0.3, base - h); p.lineTo(x + w / 2 + r(4) * 0.3, base - h); }
  else {
    p.lineTo(x - w * 0.42 + r(3), base - h + w * 0.18);
    p.quadraticCurveTo(x - w * 0.3, base - h - w * 0.05, x + r(4) * 0.5, base - h);
    p.quadraticCurveTo(x + w * 0.35, base - h + r(5) * 0.3, x + w * 0.46 + r(6) * 0.5, base - h + w * 0.2);
  }
  p.lineTo(x + w / 2 + r(7) * 0.6, base - h * 0.5);
  p.lineTo(x + w / 2 + r(8), base);
  p.closePath();
}
// falco pellegrino visto da sopra, il becco verso destra (ruotare con il contesto): sagoma scura con il filo d'oro.
// apre 0 = ali chiuse a goccia, in picchiata; 1 = ali aperte a falce
function falco(g, S, s, k, apre, U) {
  if (k <= 0.01) return;
  const w = Math.max(1, U * 0.0016), P = (a, b) => [a * S, b * S], p = new Path2D();
  const bt = Math.sin(s.t * 10) * 0.1 * apre, ax = lerp(-0.62, -0.18, apre), ay = lerp(0.36, 1.2, apre);   // la punta dell'ala
  p.moveTo(...P(1, 0));                                                                       // il becco
  p.quadraticCurveTo(...P(0.72, -0.15), ...P(0.42, -0.17));                                   // testa e spalla
  p.quadraticCurveTo(...P(0.32, -ay * 0.62), ...P(ax, -ay - bt));                             // bordo d'attacco, fino alla punta
  p.quadraticCurveTo(...P(ax + 0.2, -ay * 0.42), ...P(-0.2, -0.15));                          // bordo d'uscita
  p.lineTo(...P(-0.95, -0.19)); p.lineTo(...P(-0.82, 0)); p.lineTo(...P(-0.95, 0.19)); p.lineTo(...P(-0.2, 0.15));   // la coda
  p.quadraticCurveTo(...P(ax + 0.2, ay * 0.42), ...P(ax, ay + bt));
  p.quadraticCurveTo(...P(0.32, ay * 0.62), ...P(0.42, 0.17));
  p.quadraticCurveTo(...P(0.72, 0.15), ...P(1, 0));
  p.closePath();
  g.fillStyle = `rgba(10,3,8,${0.95 * k})`; g.fill(p);
  neon(g, p, hsl(42, 100, 62), w, (0.7 + s.colpo * 0.5) * k);
  // le penne: qualche riga sulle ali e sulla coda
  const pe = new Path2D();
  for (const l of [-1, 1]) for (let i = 1; i <= 3; i++) { const u = i / 4; pe.moveTo(...P(lerp(0.3, ax + 0.1, u), l * lerp(0.16, ay * 0.9, u))); pe.lineTo(...P(lerp(-0.12, ax + 0.16, u), l * lerp(0.15, ay * 0.72, u))); }
  pe.moveTo(...P(-0.3, 0.07)); pe.lineTo(...P(-0.9, 0.11)); pe.moveTo(...P(-0.3, -0.07)); pe.lineTo(...P(-0.9, -0.11));
  neon(g, pe, hsl(28, 100, 60), w * 0.6, 0.45 * k, false);
  g.globalCompositeOperation = 'lighter'; luce(g, ...P(0.72, 0), S * 0.16, 45, 0.9 * k); g.globalCompositeOperation = 'source-over';
}
// le tappe di allora all'inizio di ogni atto di oggi (III il falco e VII il sogno sono nuovi)
const STORMO_V = [0, 11, 23, 23, 38, 48, 60, 60];
scena({
  id: 'stormo', nome: 'Stormo', tema: 'Mondo animale',
  storia: [['Il sole tra le pietre', 12], ['Lo stormo si raduna', 13], ['Il falco', 14], ['Le forme nel cielo', 17], ['Cala la notte', 12],
    ['La luna e il riposo', 14], ['Il sogno dello stormo', 16]],
  foto: 48,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts, oriz = A * 0.8, w = Math.max(1, U * 0.0012), N = 700;
    // tv: il secondo «di allora» (gli atti di prima); tfa e t7: i secondi dentro i due atti nuovi
    const tv = tempoAllora(s, STORMO_V), trv = (a, b) => liscio((tv - a) / (b - a)), tfa = ts - s.inizi[2], t7 = ts - s.inizi[6];
    if (!st.uccelli) {
      const r = caso(44); let np = 0;
      st.uccelli = Array.from({ length: N }, (_, i) => ({ a: r() * 2 - 1, b: r() * 2 - 1, c: r(), f: r() * TAU, q: r(), m: r(), n: r(), gr: i % 7, posa: i % 15 === 4 ? np++ : -1 }));
      st.posati = np;
      st.stelle = Array.from({ length: 170 }, () => [r(), r() * 0.92, r(), r()]);
    }
    const notte = trv(36, 46), hs = 300 + 25 * Math.sin(s.fase * 0.05);
    // cielo: dal tramonto alla notte (il colore basso passa per il viola, non per il verde)
    const cielo = g.createLinearGradient(0, 0, 0, oriz);
    cielo.addColorStop(0, hsl(255, 60, lerp(7, 3, notte)));
    cielo.addColorStop(0.55, hsl(lerp(hs, 250, notte), 70, lerp(22, 8, notte)));
    cielo.addColorStop(1, hsl(22 - 140 * notte + 10 * Math.sin(s.t * 0.1), lerp(95, 60, notte), lerp(50, 13, notte)));
    sfondo(g, L, A, s, cielo, 0.6);
    // V · le stelle si accendono una alla volta
    if (tv > 36) {   // le più deboli sono puntini in un solo tracciato, solo le più grandi hanno il bagliore
      g.globalCompositeOperation = 'lighter';
      const punti = new Path2D(), q = Math.max(1, U * 0.0016);
      for (const [x, y, z, ta] of st.stelle) {
        const a = liscio((tv - 37 - ta * 9) / 1.2) * (0.35 + 0.65 * Math.abs(Math.sin(s.t * (0.6 + z) + x * 50)));
        if (a <= 0.01) continue;
        if (z > 0.8) luce(g, x * L, y * oriz, U * 0.0065 * (1 + s.alti), 200 + z * 60, a);
        else if (a > 0.3) punti.rect(x * L - q / 2, y * oriz - q / 2, q * (0.6 + z), q * (0.6 + z));
      }
      g.fillStyle = 'rgba(200,215,255,.8)'; g.fill(punti);
      g.globalCompositeOperation = 'source-over';
    }
    // VI · la luna sorge a destra del grande trilite
    const kl = daAtto(s, 5, 2), mx = L * 0.5 + U * 0.39, Rm = U * 0.075, my = oriz + Rm * 1.2 - trv(47.5, 57) * U * 0.42;
    if (kl > 0.01) {
      g.globalCompositeOperation = 'lighter'; luce(g, mx, my, Rm * 6, 225, 0.3 * kl); luce(g, mx, my, Rm * 2.2, 205, 0.5 * kl); g.globalCompositeOperation = 'source-over';
      const lu = new Path2D(); cerchio(lu, mx, my, Rm);
      g.fillStyle = `rgba(236,238,255,${0.95 * kl})`; g.fill(lu);
      const cr = new Path2D(); for (const [a, b, c] of [[-0.3, -0.3, 0.22], [0.32, 0.12, 0.25], [-0.1, 0.45, 0.13], [0.4, -0.45, 0.1]]) cerchio(cr, mx + a * Rm, my + b * Rm, c * Rm);
      g.fillStyle = `rgba(165,170,220,${0.45 * kl})`; g.fill(cr);
      const al = new Path2D(); cerchio(al, mx, my, Rm * (1.25 + s.bassi * 0.1)); cerchio(al, mx, my, Rm * 1.5);
      neon(g, al, hsl(205, 100, 72), Math.max(1, U * 0.0018), (0.3 + s.bassi * 0.5) * kl, false);
    }
    // I-V · il sole con gli anelli sacri, che scende piano nella porta del trilite
    const R = U * 0.105 * (1 + s.bassi * 0.06), sx = L / 2, sy = oriz - R * 0.45 + R * 1.65 * trv(2, 43), ksol = 1 - trv(40, 45);
    if (ksol > 0.01) {
      g.globalCompositeOperation = 'lighter'; luce(g, sx, sy, R * 3.2, 35, 0.55 * ksol); g.globalCompositeOperation = 'source-over';
      const sol = g.createRadialGradient(sx, sy - R * 0.3, 0, sx, sy, R); sol.addColorStop(0, '#fff4b0'); sol.addColorStop(0.6, '#ffb03a'); sol.addColorStop(1, '#ff3d7f');
      g.globalAlpha = ksol; g.fillStyle = sol; g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.fill(); g.globalAlpha = 1;
      const anelli = new Path2D(); for (let q = 1; q <= 3; q++) cerchio(anelli, sx, sy, R * (1 + q * 0.22));
      for (let q = 0; q < 24; q++) { const a = q * TAU / 24 + s.fase * 0.03; anelli.moveTo(sx + Math.cos(a) * R * 1.12, sy + Math.sin(a) * R * 1.12); anelli.lineTo(sx + Math.cos(a) * R * 1.6, sy + Math.sin(a) * R * 1.6); }
      neon(g, anelli, hsl(40, 100, 60), Math.max(1, U * 0.002), (0.4 + s.medi * 0.5) * ksol, false);
    }
    // I · raggi del tramonto che escono dalla porta del trilite e si aprono a ventaglio nel cielo
    const kra = 1 - trv(11, 17);
    if (kra > 0.01 && ksol > 0.01) {
      const rg = g.createRadialGradient(sx, sy, R, sx, sy, U * 1.1);
      rg.addColorStop(0, `rgba(255,190,110,${0.1 * kra * (1 + s.bassi * 0.6)})`); rg.addColorStop(1, 'rgba(255,150,90,0)');
      const rag = new Path2D(), r0 = R * 1.1, r1 = U * 1.2;
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * 0.21 + Math.sin(ts * 0.3 + i) * 0.04, d = 0.012 + 0.03 * hash(i * 2.7);
        rag.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0); rag.lineTo(sx + Math.cos(a - d) * r1, sy + Math.sin(a - d) * r1); rag.lineTo(sx + Math.cos(a + d) * r1, sy + Math.sin(a + d) * r1); rag.closePath();
      }
      g.globalCompositeOperation = 'lighter'; g.fillStyle = rg; g.fill(rag); g.globalCompositeOperation = 'source-over';
    }
    // le pietre, la terra e i posatoi non cambiano: si preparano una volta per ogni misura della tela
    if (!st.geo || st.geo.L !== L || st.geo.A !== A) {
      const { ritte, archi } = cerchioPietre(L, U, oriz);
      // i posatoi per l'atto V: architravi e cime delle pietre più alte
      const posti = archi.map(([x0, x1, y]) => [x0 + U * 0.012, x1 - U * 0.012, y]);
      for (const [x, b, wd, h, piatta] of ritte) if (!piatta) posti.push([x - wd * 0.22, x + wd * 0.22, b - h]);
      const lungo = posti.reduce((t, p) => t + p[1] - p[0], 0);
      const dove = j => { let d = (j + 0.5) / st.posati * lungo; for (const [x0, x1, y] of posti) { if (d <= x1 - x0) return [x0 + d, y]; d -= x1 - x0; } return [posti[0][0], posti[0][2]]; };
      const terra = new Path2D(); terra.moveTo(0, A);
      for (let i = 0; i <= 40; i++) { const x = i / 40 * L; terra.lineTo(x, oriz + Math.sin(i * 0.5) * A * 0.012 + Math.sin(i * 0.17 + 1) * A * 0.02); }
      terra.lineTo(L, A); terra.closePath();
      const pie = new Path2D();
      ritte.forEach(([x, b, wd, h, piatta], i) => pietra(pie, x, b, wd, h, piatta, i + 1));
      for (const [x0, x1, y, sp] of archi) { pie.moveTo(x0, y + sp); pie.lineTo(x0 + sp * 0.15, y); pie.lineTo(x1 - sp * 0.15, y); pie.lineTo(x1, y + sp); pie.closePath(); }
      st.geo = { L, A, ritte, archi, terra, pie, posti: Array.from({ length: st.posati }, (_, j) => dove(j)) };
    }
    const { ritte, archi } = st.geo, posto = j => st.geo.posti[j];
    // lo stormo: nuvola libera, gruppi che arrivano, forme nel cielo, discesa al riposo
    const t = s.fase * 0.9, cresce = 0.6 + 0.4 * trv(6, 20);
    const C = [L * (0.5 + 0.22 * Math.sin(t * 0.13)), A * (0.28 + 0.07 * Math.sin(t * 0.19 + 1))];
    // III · il falco: scende sullo stormo disegnando un otto, lo attraversa tre volte e poi vola via dentro il sole.
    // Lo stormo si stringe, gli fa il vuoto attorno, si spacca in due al suo passaggio e si richiude.
    const kfa = peso(s, 2, 2.5), wF = liscio((tfa + 1) / 2.5) * (1 - liscio((tfa - 13) / 3));
    const falcoDove = q => {   // dov'è il falco al secondo q dell'atto (e quanto è già avviato verso il sole)
      const th = (q - 4) * Math.PI / 3, e = liscio((q - 0.6) / 2.6), u = liscio((q - 9.8) / 4.6);
      const x = lerp(L * 1.25, L * 0.5 - L * 0.4 * Math.sin(th), e), y = lerp(-A * 0.15, A * 0.33 + A * 0.2 * Math.sin(2 * th), e);
      return [lerp(x, sx, u), lerp(y, oriz - R * 0.3, u), u];
    };
    const kfal = liscio((tfa - 0.6) / 0.8) * (1 - liscio((tfa - 13.9) / 0.6)), Pf = falcoDove(tfa), rho = U * 0.15 * kfal * (1 - 0.8 * Pf[2]);
    let urto = 0; const spacchi = [];
    if (kfa > 0.01) {
      C[0] = lerp(C[0], L * 0.5, wF); C[1] = lerp(C[1], A * 0.33, wF);
      [[4, -1, 1], [7, 1, 1], [10, -1, 0.55]].forEach(([tc, verso, f]) => {
        const ta = tfa - tc; if (ta < -0.3) return;
        const d = Math.hypot(0.4 * L, 0.4 * A), amp = liscio((ta + 0.3) / 0.5) * Math.exp(-Math.max(0, ta) / 1.3) * U * 0.075 * f;
        if (ta > 0) urto += liscio(ta / 0.25) * Math.exp(-ta / 0.9) * f;
        spacchi.push([-0.4 * A / d, verso * 0.4 * L / d, amp]);   // la normale alla rotta del falco, e di quanto ci si scosta
      });
    }
    const stretta = 1 - 0.2 * wF + 0.22 * urto;
    const W = L * (0.15 + 0.06 * Math.sin(t * 0.31)) * cresce * stretta, H = A * (0.09 + 0.05 * Math.sin(t * 0.43 + 2)) * cresce * stretta, rot = 0.5 * Math.sin(t * 0.11) * (1 - 0.6 * wF);
    const cr = Math.cos(rot), sr = Math.sin(rot), k0 = U * 0.0105;
    const onda = peso(s, 1, 3) + peso(s, 4, 3) * 0.6 + urto * 1.4;   // onde di densità che attraversano lo stormo
    const F = [L * 0.5, A * 0.27], d0 = U * 0.09, rotT = ts * 0.35, Bs = U * 0.3, batti = Math.sin(ts * 3.6);
    const sm = (x, a, b) => liscio((x - a) / (b - a));
    const volo = new Path2D(), giu = new Path2D();
    for (let i = 0; i < N; i++) {
      const b = st.uccelli[i];
      const u = b.a + 0.35 * Math.sin(b.b * 2.5 + t * 0.8), v = b.b + 0.4 * Math.sin(b.a * 2.2 + t * 0.6 + b.c * 2) + 0.5 * Math.sin(u * 1.6 + t * 0.4);
      const du = u + onda * 0.18 * Math.sin(u * 3 - ts * 2.6);
      let x = C[0] + (du * W) * cr - (v * H) * sr + Math.sin(s.t * 3 + b.f * 9) * U * 0.003, y = C[1] + (du * W) * sr + (v * H) * cr;
      // I-II · i gruppi arrivano dai lati e si fondono nella nuvola
      const q = (tv - 0.3 - b.gr * 2.3) / 6.5;
      if (q < 1) {
        if (q <= 0) continue;
        const e = liscio(q), lato = b.gr % 2 ? 1 : -1;
        x = lerp(L / 2 + lato * (L / 2 + U * 0.2) + b.a * U * 0.07, x, e);
        y = lerp(A * (0.08 + 0.05 * b.gr) + b.b * U * 0.035, y, e) - Math.sin(Math.PI * e) * A * 0.06;
      }
      // III · il falco: lo stormo si apre in due lungo la sua rotta, e attorno a lui resta il vuoto
      if (kfa > 0.01) {
        const rx = x - C[0], ry = y - C[1];
        for (const [nx, ny, amp] of spacchi) { const lato = clamp((rx * nx + ry * ny) / (U * 0.03), -1, 1); x += nx * lato * amp; y += ny * lato * amp; }
        const fx = x - Pf[0], fy = y - Pf[1], d2 = fx * fx + fy * fy;
        if (d2 < rho * rho) { const d = Math.sqrt(d2) + 0.001, pu = 1 - d / rho; x += fx / d * pu * pu * rho * 0.9; y += fy / d * pu * pu * rho * 0.9; }
      }
      // IV · le forme: triskele, grande uccello, serpente (ogni storno con un piccolo ritardo, come un'onda)
      const dl = b.c * 1.1;
      const wT = sm(tv, 23 + dl, 25.5 + dl) - sm(tv, 28 + dl, 30 + dl), wB = sm(tv, 28 + dl, 30 + dl) - sm(tv, 33 + dl, 35 + dl), wS = sm(tv, 33 + dl, 35 + dl) - sm(tv, 36.5 + dl, 39 + dl);
      let picc = 1;
      if (wT + wB + wS > 0.001) {
        let fx = x * (1 - wT - wB - wS), fy = y * (1 - wT - wB - wS);
        if (wT > 0) {   // tre spirali che si toccano al centro
          const th = rotT + (i % 3) * TAU / 3, uu = Math.sqrt(b.m), an = th + Math.PI - (1 - uu) * 1.4 * TAU;
          fx += (F[0] + Math.cos(th) * d0 + Math.cos(an) * d0 * uu + b.a * U * 0.006) * wT; fy += (F[1] + Math.sin(th) * d0 + Math.sin(an) * d0 * uu + b.b * U * 0.006) * wT;
        }
        if (wB > 0) {   // il grande uccello che batte le ali
          let bx, by;
          if (b.q < 0.6) {
            const l = b.q < 0.3 ? -1 : 1, su = b.m, cor = 0.42 * (1 - Math.pow(su, 1.5)) + 0.06 + 0.07 * Math.max(0, Math.sin(su * 30)) * su;
            bx = l * (0.12 + su * 0.95); by = -0.05 - batti * 0.45 * Math.pow(su, 1.2) + 0.08 * su + b.n * cor;
          } else if (b.q < 0.78) { const rr = Math.sqrt(b.m); bx = Math.cos(b.f) * rr * 0.11; by = 0.02 + Math.sin(b.f) * rr * 0.3; }
          else if (b.q < 0.86) { const rr = Math.sqrt(b.m); bx = Math.cos(b.f) * rr * 0.085; by = -0.36 + Math.sin(b.f) * rr * 0.085; }
          else if (b.q < 0.88) { bx = (b.m - 0.5) * 0.05 * (1 - b.n); by = -0.44 - b.n * 0.08; }
          else { const an = Math.PI / 2 + (b.m - 0.5) * 0.9, ln = 0.2 + b.n * 0.2; bx = Math.cos(an) * ln; by = 0.28 + Math.sin(an) * ln; }
          fx += (F[0] + bx * Bs) * wB; fy += (F[1] + by * Bs) * wB;
        }
        if (wS > 0) {   // il serpente che ondeggia attraversando il cielo
          const uu = b.m, hw = U * (uu > 0.93 ? 0.04 : 0.026 * (0.35 + 0.65 * Math.sqrt(Math.sin(Math.PI * Math.min(1, uu * 1.08)))));
          fx += (F[0] + (uu - 0.5) * Math.min(L * 0.95, U * 1.9) + (tv - 35) * U * 0.03) * wS;
          fy += (F[1] + Math.sin(uu * 9.4 - ts * 2.2) * U * 0.09 * (0.4 + 0.6 * uu) + b.b * hw) * wS;
        }
        x = fx; y = fy; picc = 1 - 0.15 * (wT + wB + wS);
      }
      // VI · al riposo: quasi tutti scendono a vortice dietro le colline, alcuni si posano sulle pietre
      const qr = (tv - 48.3 - b.q * 6.5) / 2.6;
      if (qr > 0) {
        const e = liscio(qr);
        if (b.posa >= 0) {
          const [px, py] = posto(b.posa);
          if (qr >= 1) {   // posato: corpo inclinato, testa, becco, coda; ogni tanto si gira
            const kk = k0 * 0.75, d = (b.posa % 3 ? 1 : -1) * (Math.sin(s.t * 0.5 + b.f * 5) > 0.75 ? -1 : 1);
            giu.moveTo(px + kk * 0.9, py - kk * 0.9); giu.ellipse(px, py - kk * 0.9, kk * 0.9, kk * 0.62, -0.35 * d, 0, TAU);
            cerchio(giu, px + d * kk * 0.65, py - kk * 1.75, kk * 0.42);
            giu.moveTo(px + d * kk * 0.95, py - kk * 1.88); giu.lineTo(px + d * kk * 1.5, py - kk * 1.72); giu.lineTo(px + d * kk * 0.95, py - kk * 1.6);
            giu.moveTo(px - d * kk * 0.7, py - kk * 0.75); giu.lineTo(px - d * kk * 1.55, py - kk * 0.15); giu.lineTo(px - d * kk * 1.25, py - kk * 0.02); giu.closePath();
            continue;
          }
          x = lerp(x, px, e); y = lerp(y, py - k0 * 0.6, e) - Math.sin(Math.PI * e) * U * 0.05;
        } else {
          if (qr >= 1) continue;
          const an = b.f + e * 9, rr = U * 0.12 * (1 - e) * Math.min(1, e * 3);
          x = lerp(x, L * 0.3 + b.a * U * 0.04, e) + Math.cos(an) * rr; y = lerp(y, oriz + U * 0.08, e * e);
        }
      }
      const kk = k0 * (0.55 + b.c * 0.6) * picc, al = Math.sin(s.t * 13 + b.f * 7) * 0.7;
      volo.moveTo(x - kk, y - kk * al); volo.lineTo(x, y); volo.lineTo(x + kk, y - kk * al);
    }
    // gli storni: sagome scure al tramonto, scintille d'argento di notte
    // (estremi e giunti netti: con migliaia di segmenti fitti quelli tondi costano molto a tutto schermo)
    g.lineCap = 'butt'; g.lineJoin = 'bevel';
    if (notte < 0.95) { g.globalAlpha = 1 - notte * 0.8; g.strokeStyle = '#07020d'; g.lineWidth = Math.max(1.2, U * 0.0028); g.stroke(volo); g.globalAlpha = 1; }
    // il loro bagliore: due passate soltanto (la terza, larghissima, su 700 storni fitti rallenta troppo)
    const fb = 0.3 + s.colpo * 0.9 + s.alti * 0.3 + notte * 0.4 + urto * 0.5;
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = hsl(lerp(hs + 60, 200, notte), 100, 65);
    g.globalAlpha = Math.min(1, 0.3 * fb); g.lineWidth = w * 3.5; g.stroke(volo);
    g.globalAlpha = Math.min(1, 0.85 * fb); g.lineWidth = w; g.stroke(volo);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.lineCap = 'round'; g.lineJoin = 'round';
    // III · il falco con la sua scia; quando entra nel sole, il sole risponde con tre anelli
    if (kfal > 0.01) {
      const a = falcoDove(tfa - 0.04), b = falcoDove(tfa + 0.04), vx = (b[0] - a[0]) / 0.08, vy = (b[1] - a[1]) / 0.08;
      const scia = new Path2D();
      for (let j = 0; j <= 14; j++) { const q = falcoDove(tfa - j * 0.04); j ? scia.lineTo(q[0], q[1]) : scia.moveTo(q[0], q[1]); }
      neon(g, scia, hsl(40, 100, 65), w * 1.3, 0.3 * kfal * clamp(Math.hypot(vx, vy) / (U * 0.6), 0, 1), false);
      g.save(); g.translate(Pf[0], Pf[1]); g.rotate(Math.atan2(vy, vx));
      falco(g, U * 0.07 * (1 - 0.66 * Pf[2]), s, kfal, 1 - 0.9 * clamp((vy / U - 0.1) / 0.28, 0, 1) * (1 - Pf[2]), U);
      g.restore();
    }
    const elam = (tfa - 14.3) / 2.8;
    if (elam > 0 && elam < 1) {
      const an = new Path2D(); for (let q = 0; q < 3; q++) cerchio(an, sx, sy, R * (1.1 + 4.2 * elam + q * 0.35 * elam));
      neon(g, an, hsl(45, 100, 66), w * 1.6, (1 - elam) * 0.9, false);
      g.globalCompositeOperation = 'lighter'; luce(g, sx, oriz - R * 0.3, R * 2.6 * (1 - elam * 0.5), 45, (1 - elam) * (1 - elam) * 0.9); g.globalCompositeOperation = 'source-over';
    }
    // le tracce luminose delle forme
    const kT = sm(tv, 24.8, 26.8) - sm(tv, 28.3, 30.3), kB = sm(tv, 30, 31.5) - sm(tv, 33.3, 35), kS = sm(tv, 35, 36.5) - sm(tv, 37.5, 39.5);
    if (kT > 0.01) {
      const p = new Path2D();
      for (let j = 0; j < 3; j++) {
        const th = rotT + j * TAU / 3, cx = F[0] + Math.cos(th) * d0, cy = F[1] + Math.sin(th) * d0;
        for (let i = 0; i <= 60; i++) { const uu = i / 60, an = th + Math.PI - (1 - uu) * 1.4 * TAU; i ? p.lineTo(cx + Math.cos(an) * d0 * uu, cy + Math.sin(an) * d0 * uu) : p.moveTo(cx, cy); }
      }
      neon(g, p, hsl(45, 100, 62), w * 1.6, (0.5 + s.colpo * 0.5) * kT);
    }
    if (kB > 0.01) {
      const p = new Path2D();
      for (const l of [-1, 1]) {
        const ala = su => -0.05 - batti * 0.45 * Math.pow(su, 1.2) + 0.08 * su;
        for (let i = 0; i <= 24; i++) { const su = i / 24; i ? p.lineTo(F[0] + l * (0.12 + su * 0.95) * Bs, F[1] + ala(su) * Bs) : p.moveTo(F[0] + l * 0.12 * Bs, F[1] + ala(0) * Bs); }
        for (let i = 24; i >= 0; i--) { const su = i / 24; p.lineTo(F[0] + l * (0.12 + su * 0.95) * Bs, F[1] + (ala(su) + 0.42 * (1 - Math.pow(su, 1.5)) + 0.06) * Bs); }
      }
      cerchio(p, F[0], F[1] - 0.36 * Bs, 0.09 * Bs);
      p.moveTo(F[0] - 0.08 * Bs, F[1] + 0.3 * Bs); p.lineTo(F[0] - 0.2 * Bs, F[1] + 0.62 * Bs); p.lineTo(F[0] + 0.2 * Bs, F[1] + 0.62 * Bs); p.lineTo(F[0] + 0.08 * Bs, F[1] + 0.3 * Bs);
      neon(g, p, hsl(195, 100, 65), w * 1.6, (0.5 + s.colpo * 0.5) * kB);
      g.globalCompositeOperation = 'lighter'; luce(g, F[0] + 0.03 * Bs, F[1] - 0.38 * Bs, U * 0.02, 50, kB); g.globalCompositeOperation = 'source-over';
    }
    if (kS > 0.01) {
      const p = new Path2D();
      for (let i = 0; i <= 60; i++) { const uu = i / 60, xx = F[0] + (uu - 0.5) * Math.min(L * 0.95, U * 1.9) + (tv - 35) * U * 0.03, yy = F[1] + Math.sin(uu * 9.4 - ts * 2.2) * U * 0.09 * (0.4 + 0.6 * uu); i ? p.lineTo(xx, yy) : p.moveTo(xx, yy); }
      neon(g, p, hsl(160, 100, 58), w * 1.4, (0.45 + s.colpo * 0.5) * kS);
      g.globalCompositeOperation = 'lighter';
      luce(g, F[0] + 0.48 * Math.min(L * 0.95, U * 1.9) + (tv - 35) * U * 0.03, F[1] + Math.sin(9.4 * 0.98 - ts * 2.2) * U * 0.09 - U * 0.012, U * 0.02, 55, kS);
      g.globalCompositeOperation = 'source-over';
    }
    // la terra con le colline
    g.fillStyle = '#08030c'; g.fill(st.geo.terra);
    // I-IV · la via di luce del sole che entra dalla porta del trilite
    const kv = 0.9 * (1 - trv(33, 42));
    if (kv > 0.01) {
      const vg = g.createLinearGradient(0, oriz, 0, A); vg.addColorStop(0, `rgba(255,190,90,${0.32 * kv})`); vg.addColorStop(1, 'rgba(255,110,60,0)');
      const via = new Path2D(); via.moveTo(L / 2 - U * 0.12, oriz + U * 0.012); via.lineTo(L / 2 + U * 0.12, oriz + U * 0.012); via.lineTo(L / 2 + U * 0.55, A); via.lineTo(L / 2 - U * 0.55, A); via.closePath();
      g.globalCompositeOperation = 'lighter'; g.fillStyle = vg; g.fill(via); g.globalCompositeOperation = 'source-over';
    }
    // le pietre: controluce arancio al tramonto, bordo d'argento al chiaro di luna
    const pie = st.geo.pie;
    g.fillStyle = '#0a0410'; g.fill(pie);
    neon(g, pie, hsl(25 - 170 * notte, 100, lerp(55, 70, notte)), w, (0.25 + s.bassi * 0.4) * (1 - 0.3 * notte + 0.3 * kl * notte), false);
    // V-VII · i segni incisi sulle pietre si accendono: spirali, coppelle con anelli, un triskele sull'architrave
    const ki = daAtto(s, 4, 3);
    if (ki > 0.01) {
      // spirale piccola con pochi lati (sono segni minuscoli: tanti segmenti costerebbero senza vedersi)
      const giro = (p, x, y, r, giri, a0) => { const n = Math.ceil(giri * 16); for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + u * giri * TAU; i ? p.lineTo(x + Math.cos(a) * r * u, y + Math.sin(a) * r * u) : p.moveTo(x, y); } };
      const inc = new Path2D();
      ritte.forEach(([x, b, wd, h], i) => {
        const cy = b - h * 0.55, r = wd * 0.3;
        if (i % 2) giro(inc, x, cy, r, 2.2, ts * 0.5);
        else { cerchio(inc, x, cy, r * 0.35); cerchio(inc, x, cy, r * 0.7); cerchio(inc, x, cy, r); }
      });
      const [a0, a1, ay, asp] = archi[0], tx = (a0 + a1) / 2, ty = ay + asp / 2, tr = asp * 0.3;
      for (let j = 0; j < 3; j++) { const th = j * TAU / 3 + ts * 0.3; giro(inc, tx + Math.cos(th) * tr, ty + Math.sin(th) * tr, tr, 1.2, th + Math.PI); }
      g.lineJoin = 'miter';
      neon(g, inc, hsl(165 + 30 * Math.sin(ts * 0.3), 100, 60), w * 1.3, (0.4 + s.bassi * 0.7 + s.colpo * 0.4) * ki, false);
      g.lineJoin = 'round';
    }
    // VI · gli storni posati sulle pietre
    g.fillStyle = '#05020a'; g.fill(giu);
    neon(g, giu, hsl(210, 90, 72), w * 0.8, 0.35 * kl, false);
    // V-VII · lucciole sui prati
    const kf = daAtto(s, 4, 3);
    if (kf > 0.01) {
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 26; j++) {
        const x = (hash(j * 3.7) + Math.sin(ts * 0.21 + j) * 0.03) * L, y = oriz - U * 0.05 + hash(j * 5.1) * (A - oriz + U * 0.03) + Math.sin(ts * 0.5 + j * 2) * U * 0.02;
        const bl = Math.pow(Math.max(0, Math.sin(ts * (1.3 + hash(j)) + j * 2.4)), 3);
        if (bl > 0.02) luce(g, x, y, U * 0.012 * (1 + s.alti), 75, bl * kf);
      }
      g.globalCompositeOperation = 'source-over';
    }
    // VII · il sogno dello stormo: gli storni dormono sulle pietre e da ognuno sale un lume. I lumi si radunano in cielo
    // in uno stormo di luce che gira in cerchio e sboccia in un fiore a sei petali; le pietre mandano fasci verso l'alto
    // e sul prato si accende la stella a otto punte del cerchio
    const k7 = daAtto(s, 6, 2.5);
    if (k7 > 0.01) {
      const acc = liscio((t7 + 0.5) / 5);
      // le linee di forza sul prato (il cerchio visto di scorcio)
      const ex = L / 2, ey = oriz + U * 0.095, rx = Math.min(L * 0.48, U * 0.82), ry = U * 0.06, prato = new Path2D(), nodi = [];
      prato.ellipse(ex, ey, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + TAU * acc);
      prato.moveTo(ex + rx * 0.5, ey); prato.ellipse(ex, ey, rx * 0.5, ry * 0.5, 0, 0, TAU * acc);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + ts * 0.05; nodi.push([ex + Math.cos(a) * rx, ey + Math.sin(a) * ry]); }
      const ks = liscio((t7 - 2.5) / 4);
      for (let i = 0; i < 8; i++) { const a = nodi[i], b = nodi[(i + 3) % 8]; prato.moveTo(a[0], a[1]); prato.lineTo(lerp(a[0], b[0], ks), lerp(a[1], b[1], ks)); }
      neon(g, prato, hsl(165 + 30 * Math.sin(ts * 0.3), 100, 60), w * 1.2, (0.3 + s.bassi * 0.5 + s.colpo * 0.2) * k7, false);
      // i fasci che salgono dalle pietre, a tempo di musica
      const fasci = new Path2D();
      const piedi = archi.map(([x0, x1, y], i) => [(x0 + x1) / 2, y, (x1 - x0) * (i ? 0.2 : 0.3), i * 5]);
      ritte.forEach(([x, b, wd, h, piatta], i) => { if (!piatta) piedi.push([x, b - h, wd * 0.6, i * 3 + 7]); });
      for (const [x, y, wd, q] of piedi) {
        const l = wd * (0.14 + s.v[q % 48] * 0.5), dx = (x - L / 2) * 0.1;   // un fascio largo e tenue e, dentro, un'anima stretta
        fasci.moveTo(x - l * 0.5, y); fasci.lineTo(x + l * 0.5, y); fasci.lineTo(x + l * 1.7 + dx, 0); fasci.lineTo(x - l * 1.7 + dx, 0); fasci.closePath();
        fasci.moveTo(x - l * 0.15, y); fasci.lineTo(x + l * 0.15, y); fasci.lineTo(x + l * 0.5 + dx, 0); fasci.lineTo(x - l * 0.5 + dx, 0); fasci.closePath();
      }
      const fg = g.createLinearGradient(0, oriz - U * 0.2, 0, 0);
      fg.addColorStop(0, `rgba(110,255,215,${0.22 * k7 * acc})`); fg.addColorStop(1, 'rgba(120,190,255,0)');
      g.globalCompositeOperation = 'lighter'; g.fillStyle = fg; g.fill(fasci);
      for (const [x, y] of nodi) luce(g, x, y, U * 0.014 * (1 + s.colpo), 160, 0.8 * k7 * ks);
      g.globalCompositeOperation = 'source-over';
      // gli anelli della luna si allargano nel cielo
      for (let q = 0; q < 3; q++) {
        const u = (ts * 0.14 + q / 3) % 1, an = new Path2D(); cerchio(an, mx, my, Rm * (1.5 + u * 4));
        neon(g, an, hsl(210, 100, 74), w * 1.2, (1 - u) * 0.4 * k7, false);
      }
      // stelle cadenti
      for (const [t0, x0, y0] of [[2.4, 0.12, 0.08], [6.9, 0.7, 0.04], [10.3, 0.25, 0.2], [13.1, 0.82, 0.14], [15, 0.4, 0.05]]) {
        const e = (t7 - t0) / 0.9; if (e < 0 || e > 1) continue;
        const hx = L * (x0 + e * 0.16), hy = A * (y0 + e * 0.08), p = new Path2D();
        p.moveTo(hx - L * 0.06 * Math.min(1, e * 3), hy - A * 0.03 * Math.min(1, e * 3)); p.lineTo(hx, hy);
        neon(g, p, hsl(200, 100, 82), w * 1.4, 1 - e, false);
      }
      // lo stormo di luce
      const Fx = L / 2, Fy = A * 0.26, Rr = U * 0.19, M = 240, fiore = liscio((t7 - 7) / 4.5), rotF = ts * 0.12, kst = liscio((t7 - 10.5) / 3.5);
      if (kst > 0.01) {   // la stella a sei punte tra i petali, e i due cerchi
        const geo = new Path2D();
        for (let q = 0; q < 2; q++) for (let i = 0; i <= 3; i++) { const a = rotF + q * Math.PI / 3 + i * TAU / 3; i ? geo.lineTo(Fx + Math.cos(a) * Rr, Fy + Math.sin(a) * Rr) : geo.moveTo(Fx + Math.cos(a) * Rr, Fy + Math.sin(a) * Rr); }
        cerchio(geo, Fx, Fy, Rr * 1.12); cerchio(geo, Fx, Fy, Rr * 0.577);
        neon(g, geo, hsl(48, 100, 66), w * 0.9, (0.3 + s.colpo * 0.5 + s.bassi * 0.3) * kst * k7, false);
      }
      const ali = new Path2D();
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < M; j++) {
        const da = 0.6 + hash(j * 1.7 + 3) * 4.4; if (t7 < da) continue;
        const e = liscio((t7 - da) / 3.2), dentro = j % 3 === 0, [px, py] = posto(j % st.posati);
        const a = dentro ? -(j / M) * TAU - ts * 0.3 : (j / M) * TAU + ts * 0.22;
        const r = (dentro ? Rr * 0.44 * (1 + 0.22 * fiore * Math.cos(6 * (a - rotF))) : Rr * (1 - 0.42 * fiore * Math.pow(Math.sin(3 * (a - rotF)), 2))) + (hash(j * 5.3) - 0.5) * U * (dentro ? 0.016 : 0.024);
        const giro = Math.sin(Math.PI * e), x = lerp(px, Fx + Math.cos(a) * r, e) + giro * U * 0.07 * Math.sin(j * 2.1 + ts * 0.8), y = lerp(py - U * 0.012, Fy + Math.sin(a) * r, e) - giro * U * 0.04;
        luce(g, x, y, U * (dentro ? 0.008 : 0.0065) * (1 + s.alti * 1.5 + (dentro ? s.colpo * 0.7 : s.v[(j * 3) % 48])), dentro ? 45 + 25 * Math.sin(j) : 185 + 85 * hash(j * 3.1),
          (0.5 + 0.5 * Math.abs(Math.sin(ts * 2 + j * 1.3))) * k7 * liscio((t7 - da) / 0.5));
        if (j % 2 === 0) { const kk = U * 0.008, al = Math.sin(s.t * 9 + j) * 0.6; ali.moveTo(x - kk, y - kk * al); ali.lineTo(x, y); ali.lineTo(x + kk, y - kk * al); }
      }
      luce(g, Fx, Fy, Rr * 1.5 * (1 + s.colpo * 0.2), 200, 0.22 * fiore * k7);
      g.strokeStyle = hsl(195, 100, 80); g.globalAlpha = 0.6 * k7; g.lineWidth = w; g.stroke(ali);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
  },
});

}
