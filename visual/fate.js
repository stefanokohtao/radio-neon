// Radio Neon · «Le fate dei boschi» (18/12/2026): fate ed esseri mistici dei boschi, al neon.
// Un viaggio di una notte nel bosco incantato: il crepuscolo con i fuochi fatui che guidano il viaggiatore, il cerchio
// di funghi che si accende, le fate (esseri di luce con ali di libellula, il volto nascosto nella luce), le driadi che
// si staccano dalla corteccia, il guardiano del bosco (il Leshy delle leggende slave, alto come gli alberi, di rami,
// muschio e corna di legno), la danza di mezzanotte sotto la luna, l'alba con la rugiada sui funghi.
// Folklore celtico, inglese e slavo mescolato liberamente. Le figure (fata regina, driadi, Leshy, corteccia) sono
// «scolpite» con scultura.js, preparate una volta sola e ristampate. Attrezzi di camera e cielo da mesoamerica.js (window.MESO).
'use strict';
(() => {
const M = window.MESO;
const { morbido, curva } = M;

const Y0 = 0.3;                                   // la terra della radura
const AN = { y: 0.285, rx: 0.44, ry: 0.075 };     // il cerchio di funghi (un'ellisse: lo vediamo un po' dall'alto)
const SACRI = [-0.64, 0.64];                      // i due alberi antichi ai lati della radura (le case delle driadi)

// ---------------- piccoli attrezzi ----------------
function alone(g, x, y, rx, ry, h, a) {
  if (a <= 0.003 || rx <= 0 || ry <= 0) return;
  g.globalAlpha = Math.min(1, a); g.drawImage(bagliore(h), x - rx, y - ry, 2 * rx, 2 * ry); g.globalAlpha = 1;
}
function neonLeggero(g, p, col, w, forza = 1) {
  if (forza <= 0.01) return;
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
  g.globalAlpha = Math.min(1, 0.3 * forza); g.lineWidth = w * 3; g.stroke(p);
  g.globalAlpha = Math.min(1, 0.9 * forza); g.lineWidth = w; g.stroke(p);
  g.globalAlpha = 1; g.globalCompositeOperation = op;
}
function linea(p, pts) { pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); return p; }
// metà destra di una figura → figura intera (la sinistra appena diversa, così non sembra stampata)
const specchio = (pts, k = 0) => pts.concat(pts.slice().reverse().filter(p => p[0] > 1e-4).map(([x, y], i) => [-x * (1 + k * (hash(i * 7.3) - 0.5)), y]));
function ginocchio(hx, hy, fx, fy, l1, l2, lato) {
  const dx = fx - hx, dy = fy - hy, d = clamp(Math.hypot(dx, dy), 1e-4, l1 + l2 - 1e-4), a = Math.atan2(dy, dx), c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), b = a - lato * Math.acos(c);
  return [hx + Math.cos(b) * l1, hy + Math.sin(b) * l1];
}
// rami che si dividono: radici [x, y, angolo, lunghezza] → segmenti [x1, y1, x2, y2, livello]
function ramificazione(seme, radici, prof, spread) {
  const r = caso(seme), seg = [];
  const cresci = (x, y, a, l, d) => {
    const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; seg.push([x, y, x2, y2, d]);
    if (d >= prof) return;
    const n = d < 1 || r() < 0.55 ? 2 : 3;
    for (let i = 0; i < n; i++) cresci(x2, y2, a + (i - (n - 1) / 2) * spread + (r() - 0.5) * 0.35, l * (0.6 + r() * 0.18), d + 1);
  };
  for (const [x, y, a, l] of radici) cresci(x, y, a, l, 0);
  return seg;
}

// ---------------- figure scolpite, pronte su tela ----------------
function telaFigura(px, x0, y0, x1, y1, disegno) {
  const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * px); c.height = Math.ceil((y1 - y0) * px);
  const g = c.getContext('2d'); g.translate(-x0 * px, -y0 * px); g.scale(px, px); g.lineJoin = 'round';
  disegno(g);
  return { c, ox: -x0 * px, oy: -y0 * px, px };
}
// stampa una figura pronta: (x,y) l'origine della figura nel mondo, k = quanto è grande un'unità della figura, m = verso
function stampaFigura(g, F, x, y, k, a, m = 1, op = 'source-over') {
  if (a <= 0.01) return;
  g.save(); g.translate(x, y); g.scale(k / F.px * m, k / F.px); g.globalAlpha = Math.min(1, a); g.globalCompositeOperation = op;
  scuStampa(g, F.c, -F.ox, -F.oy, F.c.width, F.c.height); g.restore();
}
// un pezzo scolpito: rilievo, migliaia di trattini accesi dalla luce, orlo acceso solo dove la luce lo prende di taglio
function scolpisci(g, pts, o) {
  const poly = scuCurva(pts, o.passi || 5), ril = scuRilievo(poly, o.R, o.vol || [], o.celle || 110), p = scuCammino(poly);
  g.fillStyle = o.fondo; g.fill(p);
  scuStampaPelo(g, scuPelo(ril, { n: o.n, lun: o.lun, versi: o.versi, luce: o.luce, taglio: o.taglio, seme: o.seme || 7, arruffa: o.arruffa || 0.35, forza: o.forza || 1, lunghi: o.lunghi || null }), o.h, o.ht, o.w, null, o.sat || 70);
  if (o.orlo) scuOrlo(g, poly, o.orlo, o.w * 1.3);
  return poly;
}

// la corteccia dei due alberi antichi (unità del mondo; base del tronco in 0,0)
const TRONCO = [[0.09, -1.8], [0.084, -1.35], [0.092, -0.95], [0.1, -0.55], [0.112, -0.28], [0.135, -0.12], [0.2, -0.035], [0.27, 0.015], [0.27, 0.015], [0.15, 0.03], [0.06, 0.012],
  [-0.04, 0.025], [-0.16, 0.038], [-0.25, 0.028], [-0.25, 0.028], [-0.16, -0.045], [-0.118, -0.2], [-0.102, -0.5], [-0.092, -0.95], [-0.086, -1.35], [-0.09, -1.8]];
let TRONCO_PRONTO = null;
function tronco() {
  if (TRONCO_PRONTO) return TRONCO_PRONTO;
  let poly = null;
  const F = telaFigura(620, -0.3, -1.82, 0.3, 0.06, g => {
    poly = scolpisci(g, TRONCO, { R: 0.11, celle: 140, fondo: 'rgb(3,5,12)', n: 8500, lun: 0.034, seme: 41, arruffa: 0.18, forza: 0.62, h: 232, ht: 168, sat: 42, w: 0.0034,
      vol: [[0.02, -0.42, 0.035, 0.05, 0.05], [-0.03, -0.9, 0.03, 0.06, 0.04], [0.04, -1.3, 0.025, 0.04, 0.04], [0.15, -0.03, 0.08, 0.02, 0.03, 0.3], [-0.15, -0.02, 0.07, 0.02, 0.03, -0.3], [0, -0.65, 0.012, 0.2, -0.03]],
      versi: [[0, -1.6, 0, -1], [0, -0.9, 0.05, -1], [0, -0.4, 0, -1], [0.16, -0.02, 1, -0.35], [-0.15, -0.01, -1, -0.35]],
      luce: [0.55, -0.7, 0.45], taglio: [-0.95, 0.15, 0.12], orlo: [[0.55, -0.7, 215, 0.4], [-1, 0.1, 165, 0.6]] });
    // i nodi della corteccia: occhi scuri del legno
    const nodi = new Path2D(); for (const [x, y, r] of [[0.02, -0.42, 0.018], [-0.03, -0.9, 0.014], [0.04, -1.3, 0.012]]) { nodi.moveTo(x + r, y); nodi.ellipse(x, y, r, r * 1.6, 0, 0, TAU); }
    g.fillStyle = 'rgba(1,2,6,.85)'; g.fill(nodi); g.strokeStyle = hsl(168, 70, 45, 0.6); g.lineWidth = 0.003; g.stroke(nodi);
  });
  return TRONCO_PRONTO = { F, poly };
}

// la driade: una figura di legno vivo, alta 1, piedi in (0,0) che diventano radici; guarda verso sinistra della tela
const DRIADE = specchio([[0, -1.0], [0.032, -0.993], [0.052, -0.965], [0.056, -0.925], [0.046, -0.888], [0.026, -0.866], [0.024, -0.842], [0.06, -0.822], [0.092, -0.798], [0.104, -0.76],
  [0.1, -0.68], [0.094, -0.58], [0.09, -0.49], [0.084, -0.45], [0.068, -0.452], [0.064, -0.53], [0.072, -0.45], [0.077, -0.37], [0.066, -0.24], [0.054, -0.12], [0.07, -0.05], [0.13, -0.012], [0.19, 0.012], [0.19, 0.012],
  [0.1, 0.006], [0.115, 0.03], [0.115, 0.03], [0.04, 0.004], [0.016, 0.012]], 0.12);
const DRIADE_RAMI = ramificazione(53, [[-0.032, -0.985, -2.05, 0.1], [0.0, -1.0, -1.6, 0.11], [0.034, -0.985, -1.1, 0.1]], 3, 0.55);
let DRIADE_PRONTA = null;
function driade() {
  if (DRIADE_PRONTA) return DRIADE_PRONTA;
  let poly = null;
  const F = telaFigura(640, -0.24, -1.06, 0.24, 0.06, g => {
    poly = scolpisci(g, DRIADE, { R: 0.05, celle: 150, fondo: 'rgb(3,8,5)', n: 6200, lun: 0.022, seme: 19, arruffa: 0.25, forza: 1.0, h: 152, ht: 44, sat: 60, w: 0.0026,
      vol: [[0, -0.93, 0.04, 0.05, 0.03], [0.034, -0.7, 0.026, 0.022, 0.018], [-0.034, -0.7, 0.026, 0.022, 0.018], [0, -0.58, 0.04, 0.05, 0.012], [0.03, -0.3, 0.026, 0.1, 0.02], [-0.03, -0.3, 0.026, 0.1, 0.02], [0, -0.82, 0.014, 0.03, 0.01]],
      versi: [[0, -0.95, 0.15, -1], [0.08, -0.62, 0, 1], [-0.08, -0.62, 0, 1], [0, -0.6, 0.1, 1], [0.03, -0.25, 0, 1], [-0.03, -0.25, 0, 1], [0.14, 0.0, 1, 0.3], [-0.14, 0.0, -1, 0.3]],
      luce: [-0.6, -0.65, 0.45], taglio: [0.95, -0.25, 0.12], orlo: [[-0.6, -0.65, 150, 0.5], [1, -0.2, 44, 0.7]] });
    // le linee scure tra braccia e fianchi, tra le gambe
    const segni = new Path2D(); for (const l of [-1, 1]) { segni.moveTo(l * 0.068, -0.76); segni.quadraticCurveTo(l * 0.07, -0.6, l * 0.066, -0.47); }
    segni.moveTo(0, -0.37); segni.quadraticCurveTo(0.004, -0.2, 0, -0.03);
    g.lineCap = 'round'; g.strokeStyle = 'rgba(1,4,2,.9)'; g.lineWidth = 0.007; g.stroke(segni); g.strokeStyle = hsl(172, 70, 50, 0.35); g.lineWidth = 0.002; g.stroke(segni);
    // il volto, inciso e con gli occhi chiusi, appena accennato
    const V = scuVolto(150, { righe: 84, h: 155, ht: 44, luce: [-0.6, -0.6, 0.45], taglio: [0.95, -0.2, 0.12], chiuso: [1, 1], eta: 0.15, spessore: 1.1, fondo: 'rgb(3,8,5)' }), q = 0.04 / V.px;
    g.globalAlpha = 0.8; g.drawImage(V.tela, -V.ox * q, -0.935 - V.oy * q, V.tela.width * q, V.tela.height * q); g.globalAlpha = 1;
  });
  return DRIADE_PRONTA = { F, poly };
}

// la fata regina: alta 1, sottile, la veste che si scioglie in una coda di luce; il volto resta nella luce
const REGINA = [[0, -0.965], [0.036, -0.952], [0.052, -0.915], [0.044, -0.872], [0.022, -0.848], [0.026, -0.83], [0.07, -0.812], [0.074, -0.79], [0.056, -0.74], [0.042, -0.66], [0.036, -0.6], [0.058, -0.52], [0.086, -0.38],
  [0.092, -0.24], [0.07, -0.12], [0.05, -0.05], [0.075, 0.02], [0.075, 0.02], [0.02, -0.04], [-0.022, -0.13], [-0.05, -0.25], [-0.07, -0.38], [-0.058, -0.52], [-0.036, -0.6], [-0.042, -0.66], [-0.056, -0.74],
  [-0.074, -0.79], [-0.07, -0.812], [-0.026, -0.83], [-0.022, -0.848], [-0.044, -0.872], [-0.052, -0.915], [-0.036, -0.952]];
let REGINA_PRONTA = null;
function reginaTela() {
  if (REGINA_PRONTA) return REGINA_PRONTA;
  return REGINA_PRONTA = telaFigura(560, -0.13, -1.0, 0.13, 0.05, g => {
    scolpisci(g, REGINA, { R: 0.045, celle: 140, fondo: 'rgb(3,6,14)', n: 4200, lun: 0.03, seme: 23, arruffa: 0.2, forza: 1.1, h: 198, ht: 44, sat: 75, w: 0.0024,
      vol: [[0, -0.91, 0.04, 0.045, 0.03], [0, -0.73, 0.04, 0.03, 0.015], [0.02, -0.35, 0.05, 0.15, 0.02], [-0.02, -0.3, 0.04, 0.12, 0.015]],
      versi: [[0, -0.9, 0, 1], [0, -0.65, 0, 1], [0.04, -0.4, 0.1, 1], [0.02, -0.15, 0.4, 1], [0.05, -0.02, 0.6, 1]],
      lunghi: (x, y) => y > -0.6 ? 1.6 : 0.8,
      luce: [-0.35, -0.85, 0.5], taglio: [0.9, 0.1, 0.15], orlo: [[-0.35, -0.85, 190, 0.6], [1, 0.1, 44, 0.8]] });
  });
}

// il Leshy, il guardiano del bosco: un vecchio altissimo coperto di muschio e corteccia fino a terra, con la barba di
// muschio e le corna di legno (unità: alto 1 dai piedi alla testa). Le braccia sono rami e si disegnano dal vivo, perché ondeggiano.
const LESHY = specchio([[0, -1.0], [0.026, -0.994], [0.042, -0.968], [0.046, -0.93], [0.04, -0.895], [0.05, -0.87], [0.09, -0.852], [0.14, -0.836], [0.17, -0.806], [0.176, -0.765], [0.16, -0.7],
  [0.14, -0.6], [0.125, -0.5], [0.13, -0.4], [0.145, -0.3], [0.16, -0.2], [0.18, -0.1], [0.2, -0.03], [0.215, 0.0], [0.17, -0.022], [0.15, 0.008], [0.11, -0.028], [0.08, 0.004], [0.04, -0.022], [0.01, 0.0]], 0.12);
const BARBA = specchio([[0, -0.89], [0.034, -0.878], [0.044, -0.83], [0.04, -0.74], [0.03, -0.64], [0.014, -0.57], [0.004, -0.55]], 0.15);
const CORNA = ramificazione(61, [[0.03, -0.975, -0.78, 0.14]], 3, 0.62).concat(ramificazione(67, [[-0.03, -0.975, -2.36, 0.14]], 3, 0.62));
let LESHY_PRONTO = null;
function leshyTela() {
  if (LESHY_PRONTO) return LESHY_PRONTO;
  return LESHY_PRONTO = telaFigura(700, -0.25, -1.03, 0.25, 0.04, g => {
    const luna = [0.5, -0.75, 0.42], taglio = [-1, 0.25, 0.05];
    scolpisci(g, LESHY, { R: 0.11, celle: 150, fondo: 'rgb(2,6,5)', n: 10000, lun: 0.034, seme: 31, arruffa: 0.5, forza: 0.75, h: 142, ht: 36, sat: 48, w: 0.0026,
      vol: [[0, -0.72, 0.1, 0.08, 0.04], [0.13, -0.79, 0.05, 0.04, 0.03], [-0.13, -0.79, 0.05, 0.04, 0.03], [0, -0.94, 0.04, 0.05, 0.03], [0, -0.93, 0.05, 0.012, 0.02],
        [0.07, -0.3, 0.018, 0.25, 0.035], [-0.06, -0.28, 0.018, 0.25, 0.035], [0.0, -0.22, 0.015, 0.2, -0.03], [0.13, -0.2, 0.02, 0.18, 0.025], [-0.13, -0.2, 0.02, 0.18, 0.025]],
      versi: [[0, -0.95, 0, 1], [0.15, -0.8, 0.35, 1], [-0.15, -0.8, -0.35, 1], [0.1, -0.45, 0.05, 1], [-0.1, -0.45, -0.05, 1], [0.16, -0.08, 0.3, 1], [-0.16, -0.08, -0.3, 1]],
      lunghi: (x, y) => y > -0.8 ? 1.3 : 0.8, luce: luna, taglio, orlo: [[0.5, -0.75, 160, 0.45], [-1, 0.2, 36, 0.55]] });
    scolpisci(g, BARBA, { R: 0.03, celle: 90, fondo: 'rgb(2,6,5)', n: 1700, lun: 0.05, seme: 37, arruffa: 0.3, forza: 0.8, h: 132, ht: 40, sat: 55, w: 0.0024,
      versi: [[0, -0.88, 0, 1], [0.03, -0.7, -0.1, 1], [-0.03, -0.7, 0.1, 1]], luce: luna, taglio: [-1, 0.2, 0.02] });
    // le orbite profonde (gli occhi sono due braci, si accendono dal vivo)
    g.fillStyle = 'rgba(0,0,0,.92)';
    for (const l of [-1, 1]) { g.beginPath(); g.ellipse(l * 0.019, -0.927, 0.013, 0.008, l * 0.25, 0, TAU); g.fill(); }
  });
}

// l'ala di libellula: lunga 1, stretta, a celle; due ali (anteriore e posteriore, più larga alla base)
let ALI_PRONTE = null;
function ali() {
  if (ALI_PRONTE) return ALI_PRONTE;
  const r = caso(99);
  ALI_PRONTE = [1, 1.3].map(largo => telaFigura(520, -0.02, -0.07, 1.03, 0.14, g => {
    const su = u => -0.012 - 0.04 * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.pow(u, 0.8))), 0.8) + 0.012 * u;
    const giu = u => 0.01 + 0.07 * largo * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.pow(u, 0.62))), 0.9) + (largo - 1) * 0.12 * Math.exp(-(((u - 0.18) / 0.14) ** 2));
    const N = 60, bordo = [];
    for (let i = 0; i <= N; i++) { const u = i / N; bordo.push([u, su(u)]); }
    for (let i = N; i >= 0; i--) { const u = i / N; bordo.push([u, giu(u)]); }
    const forma = linea(new Path2D(), bordo); forma.closePath();
    const gr = g.createLinearGradient(0, 0, 1, 0);
    gr.addColorStop(0, 'hsla(185,90%,60%,.2)'); gr.addColorStop(0.5, 'hsla(255,90%,66%,.12)'); gr.addColorStop(0.85, 'hsla(315,90%,70%,.14)'); gr.addColorStop(1, 'hsla(190,90%,75%,.18)');
    g.fillStyle = gr; g.fill(forma);
    // le nervature: lunghe dalla base alla punta, poi i traversi che fanno le celle
    const lungo = [0, 0.13, 0.3, 0.5, 0.72, 0.9], fine = [1, 0.5, 1, 0.96, 0.85, 0.62];
    const at = (k, u) => lerp(su(u), giu(u), k);
    const vene = new Path2D(), celle = new Path2D();
    lungo.forEach((k, j) => { vene.moveTo(0, at(k, 0)); for (let i = 1; i <= N * fine[j]; i++) { const u = i / N; vene.lineTo(u, at(k, u) + 0.002 * Math.sin(u * 30 + j)); } });
    for (let u = 0.03; u < 0.985; u += 0.014 + r() * 0.01) for (let j = 0; j < lungo.length; j++) {
      const k1 = lungo[j], k2 = j + 1 < lungo.length ? lungo[j + 1] : 1;
      if (u > fine[j] && j > 0) continue;
      const v = u + (r() - 0.5) * 0.01; celle.moveTo(v, at(k1, v)); celle.lineTo(v + (r() - 0.5) * 0.012, at(k2, v));
    }
    linea(vene, bordo.slice(0, N + 1));
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = 'hsla(190,100%,70%,.14)'; g.lineWidth = 0.012; g.stroke(vene);
    g.strokeStyle = 'hsla(188,100%,84%,.85)'; g.lineWidth = 0.0036; g.stroke(vene);
    g.strokeStyle = 'hsla(205,100%,80%,.45)'; g.lineWidth = 0.0019; g.stroke(celle);
    // lo pterostigma: la macchiolina accesa vicino alla punta
    const pt = new Path2D(); pt.moveTo(0.86, at(0, 0.86)); pt.lineTo(0.92, at(0, 0.92)); pt.lineTo(0.92, at(0.16, 0.92)); pt.lineTo(0.86, at(0.16, 0.86)); pt.closePath();
    g.fillStyle = 'hsla(45,100%,70%,.9)'; g.fill(pt);
    g.globalCompositeOperation = 'source-over';
  }));
  return ALI_PRONTE;
}
// un'ala: attacco in (x,y), lato 1 a destra / -1 a sinistra, angolo, lunghezza, larghezza (1 = piena)
function stampaAla(g, j, x, y, lato, ang, len, larg, a) {
  if (a <= 0.01) return;
  const T = ali()[j];
  g.save(); g.translate(x, y); if (lato < 0) g.scale(-1, 1); g.rotate(ang); g.scale(len / T.px, len * larg / T.px); g.globalAlpha = Math.min(1, a);
  scuStampa(g, T.c, -T.ox, -T.oy, T.c.width, T.c.height); g.restore();
}

// ---------------- il bosco: tre file di alberi lontani, nebbia fra l'una e l'altra ----------------
const STRATI = [[0.3, 18, 0.022, 0.04, 11, [258, 45, 6], 280, 0.25], [0.55, 13, 0.04, 0.07, 12, [245, 45, 4.5], 205, 0.33], [0.8, 9, 0.065, 0.1, 13, [228, 50, 3], 172, 0.45]].map(([f, n, w0, w1, seme, fondo, orlo, forza]) => {
  const r = caso(seme), terra = Y0 - (1 - f) * 0.25, corpo = new Path2D(), lati = new Path2D(), rami = new Path2D();
  for (let i = 0; i < n; i++) {
    let x = -2.6 + (i + 0.2 + r() * 0.6) * 5.2 / n;
    if (f > 0.7 && Math.abs(x) < 0.42) x += (x < 0 ? -1 : 1) * 0.45;   // la radura
    const w = lerp(w0, w1, r()), pend = (r() - 0.5) * 0.12, sx = [], dx = [];
    for (let j = 0; j <= 12; j++) {
      const u = j * 0.18, lx = x + pend * u * 0.5 + 0.01 * Math.sin(u * 3 + i), ww = w * (0.55 + 0.45 * Math.exp(-u * 0.6)) * (1 + 0.9 * Math.exp(-u / 0.035));
      sx.push([lx - ww / 2, terra - u]); dx.push([lx + ww / 2, terra - u]);
    }
    linea(corpo, sx.concat(dx.slice().reverse())); corpo.closePath();
    linea(lati, dx.slice(0, 11));
    for (let b = 0; b < 2; b++) { const u = 0.5 + r() * 1.1, lx = x + pend * u * 0.5, d = r() < 0.5 ? -1 : 1, l = 0.15 + r() * 0.25, y = terra - u; rami.moveTo(lx, y); rami.quadraticCurveTo(lx + d * l * 0.5, y - l * 0.1, lx + d * l, y - l * 0.45); }
  }
  corpo.rect(-7, terra, 14, 5);
  return { f, terra, corpo, lati, rami, fondo, orlo, forza, wr: (w0 + w1) * 0.12 };
});
function strato(g, L, A, U, S, cam, s, ts, luci) {
  const k = U * Math.pow(cam[2], S.f), w = U * 0.0022 / k; M.vista(g, L, A, k, cam[0] * S.f, cam[1] * S.f);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = hsl(...S.fondo); g.fill(S.corpo);
  g.strokeStyle = hsl(...S.fondo); g.lineWidth = S.wr; g.stroke(S.rami);
  const h = lerp(S.orlo, 36, luci.alba), f = S.forza * luci.orli;
  neonLeggero(g, S.lati, hsl(h, 90, 58), w, f * (0.7 + s.medi * 0.5));
  neonLeggero(g, S.rami, hsl(h, 90, 55), w * 0.8, f * 0.6);
  // la nebbia che sta a terra davanti a questa fila
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x = cam[0] * S.f + ((i * 0.93 + ts * 0.025 * (0.5 + S.f) + hash(i + S.f * 10) * 2) % 4.6) - 2.3;
    alone(g, x, S.terra - 0.02, 0.75, 0.09, lerp(lerp(275, 190, S.f), 32, luci.alba), luci.nebbia * (0.07 + 0.05 * s.bassi));
  }
  g.globalCompositeOperation = 'source-over';
}
// la terra della radura: muschio e ciuffi d'erba (pronti una volta sola)
const ERBA = (() => { const r = caso(5), p = new Path2D(); for (let x = -3; x < 3; x += 0.012 + r() * 0.02) { const h = 0.008 + r() * 0.022, y = Y0 + r() * 0.012; p.moveTo(x, y); p.quadraticCurveTo(x + 0.004, y - h * 0.6, x + (r() - 0.5) * 0.02, y - h); } return p; })();
const MUSCHIO = (() => { const p = new Path2D(); p.moveTo(-3, Y0); for (let x = -3; x <= 3; x += 0.03) p.lineTo(x, Y0 + 0.004 * Math.sin(x * 37) + 0.003 * Math.sin(x * 91)); return p; })();
// il primo piano: felci e due tronchi scuri (si muovono più in fretta: sembra di camminare nel bosco)
const FELCI = (() => {
  const p = new Path2D(), r = caso(8);
  for (const [x0, y0, n, l0, m] of [[-0.98, 0.52, 6, 0.32, 1], [1.05, 0.54, 5, 0.3, -1], [-0.2, 0.62, 4, 0.2, 1]]) for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + m * (i - (n - 1) / 2) * 0.38 + (r() - 0.5) * 0.2, l = l0 * (0.75 + r() * 0.35);
    let x = x0, y = y0, a = a0; const N = 16, pts = [[x, y]];
    for (let j = 1; j <= N; j++) { a += (a0 < -Math.PI / 2 ? -1 : 1) * 0.07 * (j / N) * 1.6; x += Math.cos(a) * l / N; y += Math.sin(a) * l / N; pts.push([x, y]);
      const pl = 0.045 * l / 0.3 * Math.sin(Math.PI * (j / N) * 0.95 + 0.1);
      for (const s of [-1, 1]) { p.moveTo(x, y); p.quadraticCurveTo(x + Math.cos(a + s * 1.1) * pl * 0.6, y + Math.sin(a + s * 1.1) * pl * 0.6, x + Math.cos(a + s * 0.75) * pl, y + Math.sin(a + s * 0.75) * pl + pl * 0.2); } }
    linea(p, pts);
  }
  return p;
})();
const TRONCHI_VICINI = (() => { const p = new Path2D(); for (const [x, w] of [[-1.42, 0.22], [1.5, 0.26]]) { p.moveTo(x - w / 2, 0.8); p.lineTo(x - w * 0.42, -2); p.lineTo(x + w * 0.42, -2); p.lineTo(x + w / 2, 0.8); p.closePath(); } return p; })();

// ---------------- i funghi del cerchio ----------------
const FUNGHI = (() => {
  const r = caso(77), out = [];
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU + (r() - 0.5) * 0.16, picc = i % 3 === 2;
    out.push({ a, k: picc ? 0.032 + r() * 0.014 : 0.058 + r() * 0.04, lean: (r() - 0.5) * 0.3, h: [156, 172, 146, 184][i % 4], off: (r() - 0.5) * 0.03, seme: r() * 10 });
  }
  // si accendono dal davanti, a ventaglio, fino a quelli in fondo
  out.forEach(F => { const d = Math.abs((((F.a - Math.PI / 2) % TAU) + TAU + Math.PI) % TAU - Math.PI); F.dal = 15.2 + d / Math.PI * 8.5; });
  out.sort((a, b) => Math.sin(a.a) - Math.sin(b.a));   // da dietro in avanti
  return out;
})();
// la posizione di un fungo non cambia mai: calcolata una volta sola
const posFungo = F => F.pos || (F.pos = [Math.cos(F.a) * AN.rx + F.off, AN.y + Math.sin(F.a) * AN.ry]);
function fungo(g, F, s, ts, acc, w, rug, vicino) {
  const [x, y] = posFungo(F), sc = 0.82 + 0.18 * (Math.sin(F.a) + 1) / 2, k = F.k * sc;
  const tx = x + F.lean * k + 0.003 * Math.sin(ts * 0.9 + F.seme), ty = y - k, cw = k * 0.6, ch = k * 0.44;
  const cap = new Path2D();
  cap.moveTo(tx - cw / 2, ty + ch * 0.12);
  cap.bezierCurveTo(tx - cw * 0.5, ty - ch * 0.62, tx - cw * 0.14, ty - ch * 1.04, tx, ty - ch);
  cap.bezierCurveTo(tx + cw * 0.14, ty - ch * 1.04, tx + cw * 0.5, ty - ch * 0.62, tx + cw / 2, ty + ch * 0.12);
  cap.quadraticCurveTo(tx, ty + ch * 0.34, tx - cw / 2, ty + ch * 0.12); cap.closePath();
  const gambo = new Path2D(); gambo.moveTo(x, y); gambo.quadraticCurveTo(x + F.lean * k * 0.15, y - k * 0.5, tx, ty + ch * 0.2);
  const righe = new Path2D();
  for (let j = 1; j < 6; j++) {
    const u = j / 6 - 0.5, yb = ty + ch * 0.12 + ch * 0.2 * (1 - 4 * u * u);
    righe.moveTo(tx + u * cw * 0.1, ty - ch * 0.96); righe.quadraticCurveTo(tx + u * cw * 0.86, ty - ch * 0.55, tx + u * cw * 0.98, yb);   // le scanalature del cappello
    righe.moveTo(tx + u * cw * 0.92, yb + ch * 0.02); righe.lineTo(tx + u * cw * 0.2, ty + ch * 0.2);                                // le lamelle sotto
  }
  const e = clamp(acc, 0, 1.6), hh = F.h + 8 * Math.sin(ts * 0.3 + F.seme);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = hsl(hh, 70, 4 + 9 * Math.min(1, e)); g.fill(cap);
  g.globalCompositeOperation = 'lighter';
  alone(g, x, y, cw * 2.2, cw * 0.55, hh, 0.22 * e);                         // la luce per terra
  luce(g, tx, ty, cw * 1.1, hh, 0.45 * e);                                    // la luce che passa dal cappello
  neonLeggero(g, gambo, hsl(hh + 10, 90, 62), w * 0.9, 0.12 + 0.6 * e);
  neonLeggero(g, cap, hsl(hh, 100, 62), w, 0.15 + 0.75 * e);
  g.strokeStyle = hsl(hh - 10, 100, 72); g.globalAlpha = Math.min(1, 0.1 + 0.4 * e); g.lineWidth = w * 0.5; g.stroke(righe); g.globalAlpha = 1;
  if (rug > 0.01) for (let j = 0; j < 3; j++) {   // le gocce di rugiada sull'orlo del cappello, accese dall'alba
    const u = (j - 1) * 0.36 + (hash(F.seme + j) - 0.5) * 0.1, gx = tx + u * cw, gy = ty + ch * 0.14 + ch * 0.18 * (1 - 4 * u * u) + k * 0.02;
    const sc2 = 0.5 + 0.5 * Math.sin(s.t * (1.3 + j) + F.seme * 3);
    luce(g, gx, gy, k * 0.16 * (1 + sc2 * 0.6 + s.colpo * 0.4), 46, rug * (0.7 + 0.3 * sc2));
    luce(g, gx, gy, k * 0.05, 190, rug * (vicino ? 1 : 0.6));
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------------- creature di luce ----------------
function fuocoFatuo(g, x, y, r, h, a, t, s) {
  if (a <= 0.01) return;
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y, r * 8, h, a * 0.16 * (1 + s.bassi * 0.6));
  luce(g, x, y, r * 2.4, h, a * 0.75);
  const fl = 1 + 0.18 * Math.sin(t * 13 + x * 40), p = new Path2D(), cima = x + r * 0.25 * Math.sin(t * 5 + x * 9);
  p.moveTo(x - r * 0.7, y); p.quadraticCurveTo(x - r * 0.8, y - r * 1.5 * fl, cima, y - r * 2.7 * fl); p.quadraticCurveTo(x + r * 0.8, y - r * 1.4 * fl, x + r * 0.7, y); p.arc(x, y, r * 0.7, 0, Math.PI);
  neon(g, p, hsl(h, 100, 72), r * 0.22, a * 0.8, true);
  g.globalCompositeOperation = 'source-over';
}
// una fata piccola: alta k, (x,y) la punta della veste; ali di libellula che vibrano; la testa è solo luce
function fata(g, x, y, k, t, a, h, s, dir, scia) {
  if (a <= 0.01) return;
  const sx = x, sy = y - k * 0.72, vib = Math.sin(t * 42 + x * 57);
  g.globalCompositeOperation = 'lighter';
  for (const [px, py] of scia) luce(g, px, py, k * 0.2, h, a * 0.25);
  for (const lato of [-1, 1]) for (const j of [1, 0]) stampaAla(g, j, sx, sy + j * k * 0.05, lato, (j ? 0.18 : -0.5) + vib * (j ? -0.2 : 0.2), k * (j ? 0.78 : 0.9), 0.75 + 0.25 * Math.abs(vib), a * 0.95);
  luce(g, x, y - k * 0.55, k * 1.5, h, a * 0.2 * (1 + s.colpo));
  const b = new Path2D(); b.moveTo(x, y - k * 0.84); b.quadraticCurveTo(x + dir * k * 0.12, y - k * 0.4, x - dir * k * 0.14 + k * 0.04 * Math.sin(t * 3 + x * 20), y);
  neon(g, b, hsl(h, 90, 72), k * 0.06, a, true);
  luce(g, x, y - k * 0.9, k * 0.3, h + 10, a);
  luce(g, x, y - k * 0.9, k * 0.13, 50, a);
  g.globalCompositeOperation = 'source-over';
}
const TINTE_FATE = [192, 46, 168, 205, 38, 180, 300, 186, 52, 160, 198, 44];
const NF = TINTE_FATE.length;
// dove sta la fata i nel secondo ts: nasce da un fungo, gira attorno al cerchio, danza a mezzanotte
function posFata(i, ts) {
  const giro = ts * 0.32 + 1.1 * (Math.max(0, ts - 72) - Math.max(0, ts - 88)) + Math.max(0, ts - 88) * 0.2;
  const a = i / NF * TAU * (i % 2 ? 1 : -1) + giro * (i % 2 ? 1 : -1), R = 0.5 + 0.07 * Math.sin(i * 2.3) + 0.05 * Math.sin(ts * 0.6 + i);
  const alto = 0.1 + 0.06 * Math.sin(i * 1.7) + 0.04 * Math.sin(ts * 0.9 + i * 2) + 0.12 * peso2(ts, 43, 72) + 0.1 * Math.sin(ts * 1.7 + i) * peso2(ts, 72, 88);
  let x = Math.cos(a) * R, y = AN.y + Math.sin(a) * (AN.ry + 0.04) - alto;
  const F = FUNGHI[(i * 5) % FUNGHI.length], [fx, fy] = posFungo(F), nasce = liscio((ts - 28.5 - i * 0.28) / 3.2);
  x = lerp(fx, x, nasce); y = lerp(fy - F.k * 1.2, y, nasce);
  return [x, y, Math.cos(a) * (i % 2 ? -1 : 1)];
}
const peso2 = (t, a, b) => liscio((t - a) / 2) * liscio((b - t) / 2);

// la fata regina: (x,y) la punta della veste, alta H; apri = ali aperte 0-1; braccio = il braccio alzato con la luce
function regina(g, x, y, H, ts, t, a, apri, braccio, s, w) {
  if (a <= 0.01) return;
  const F = reginaTela(), sy = y - H * 0.79, vib = Math.sin(t * 30), hx = x, hy = y - H * 0.905;
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y - H * 0.5, H * 1.3, 195, a * 0.14 * (1 + s.bassi));
  for (const lato of [-1, 1]) for (const j of [1, 0]) {
    const chiusa = j ? 1.42 : 1.3, aperta = j ? 0.12 : -0.42, ang = lerp(chiusa, aperta, apri) + 0.05 * Math.sin(t * 1.7 + j) + vib * 0.035 * apri;
    stampaAla(g, j, x + lato * H * 0.012, sy + j * H * 0.045, lato, ang, H * (j ? 0.86 : 0.98), lerp(0.55, 1, apri), a);
  }
  // i capelli: fili di luce che ondeggiano come nell'acqua
  const cap = [new Path2D(), new Path2D()];
  for (let j = 0; j < 9; j++) {
    const u = j / 8, ex = hx - H * (0.18 + 0.12 * u) + H * 0.03 * Math.sin(t * 1.3 + j), ey = hy + H * (0.02 + 0.3 * u) + H * 0.03 * Math.sin(t * 1.1 + j * 1.7);
    const p = cap[j % 2]; p.moveTo(hx + H * (0.03 - 0.06 * u), hy - H * 0.04); p.bezierCurveTo(hx - H * 0.1, hy - H * (0.08 - 0.05 * u) + H * 0.04 * Math.sin(t * 1.6 + j), ex + H * 0.06, ey - H * 0.12, ex, ey);
  }
  neonLeggero(g, cap[0], hsl(46, 100, 68), w * 0.6, a * 0.7); neonLeggero(g, cap[1], hsl(190, 100, 70), w * 0.6, a * 0.55);
  g.globalCompositeOperation = 'source-over';
  stampaFigura(g, F, x, y, H, a);
  stampaFigura(g, F, x, y, H, a * (0.12 + s.bassi * 0.3 + s.colpo * 0.15), 1, 'lighter');
  // le braccia: sottili, di luce; la destra si alza e porta una piccola stella
  const br = new Path2D(), m = liscio(braccio);
  const mano = [x + H * lerp(0.12, 0.13, m), y - H * lerp(0.56, 1.1, m)], gomito = [x + H * lerp(0.1, 0.16, m), y - H * lerp(0.67, 0.93, m)];
  br.moveTo(x + H * 0.062, y - H * 0.8); br.quadraticCurveTo(gomito[0], gomito[1], mano[0], mano[1]);
  br.moveTo(x - H * 0.062, y - H * 0.8); br.quadraticCurveTo(x - H * 0.14, y - H * 0.7, x - H * lerp(0.13, 0.24, m), y - H * lerp(0.56, 0.62, m));
  neon(g, br, hsl(44, 90, 70), H * 0.011, a * 0.9, true);
  g.globalCompositeOperation = 'lighter';
  luce(g, mano[0], mano[1], H * (0.06 + 0.05 * s.colpo) * (0.3 + m), 50, a * (0.4 + 0.6 * m));
  luce(g, mano[0], mano[1], H * 0.28 * m, 185, a * 0.25 * (1 + s.alti));
  // il volto non si vede: è nascosto nella luce
  luce(g, hx, hy, H * 0.13, 48, a);
  luce(g, hx, hy, H * 0.36, 195, a * 0.32 * (1 + s.colpo * 0.6));
  g.globalCompositeOperation = 'source-over';
}

// rami vivi (capelli delle driadi, corna del Leshy): T porta i punti della figura nel mondo; cresce 0-1; vento sposta le punte
function rami(g, seg, T, cresce, w, h, a, vento, foglie, hf, s, t, muschio = false) {
  if (a <= 0.01 || cresce <= 0.01) return;
  const pp = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], punte = [], mu = new Path2D();
  for (const [x1, y1, x2, y2, d] of seg) {
    const c = clamp(cresce * 4.2 - d, 0, 1); if (c <= 0) continue;
    const v1 = vento * d * d * 0.004, v2 = vento * (d + 1) * (d + 1) * 0.004;
    const A1 = T(x1 + v1, y1), A2 = T(lerp(x1, x2, c) + v2, lerp(y1, y2, c));
    pp[Math.min(3, d)].moveTo(A1[0], A1[1]); pp[Math.min(3, d)].lineTo(A2[0], A2[1]);
    if (d === 3 && c >= 1) punte.push(A2);
    if (muschio && d >= 1 && c >= 1 && hash(x2 * 91 + y2 * 37) < 0.5) { const l = 0.035 + 0.04 * hash(x2 * 13); const B = T(x2 + v2 * 1.1, y2 + l); mu.moveTo(A2[0], A2[1]); mu.lineTo(B[0], B[1]); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, a); g.strokeStyle = 'rgb(4,5,4)'; g.lineCap = 'round';
  pp.forEach((p, d) => { g.lineWidth = w * (5 - d) * 1.4; g.stroke(p); });
  g.globalAlpha = 1;
  pp.forEach((p, d) => neonLeggero(g, p, hsl(h + d * 4, 85, 50 + d * 5), w * (1.6 - d * 0.25), a * (0.75 + s.medi * 0.4)));
  if (muschio) neonLeggero(g, mu, hsl(110, 80, 45), w * 0.5, a * 0.6);
  g.globalCompositeOperation = 'lighter';
  if (foglie > 0.01) punte.forEach((P, i) => luce(g, P[0], P[1], w * (4 + 3 * hash(i)) * (1 + s.colpo * 0.5), hf + 30 * hash(i * 3), foglie * a * (0.5 + 0.4 * Math.sin(t * 2 + i))));
  g.globalCompositeOperation = 'source-over';
}
// una driade: piedi in (x,y), alta H, m = verso; esce = quanto è uscita dalla corteccia (0 dentro, 1 fuori)
function driadeViva(g, x, y, H, m, a, esce, cresce, s, t, w) {
  const D = driade(), osc = 0.012 * Math.sin(t * 0.9 + x * 5);
  const T = (px, py) => { const yy = py; return [x + (px + osc * -yy) * H * m, y + yy * H]; };
  g.globalCompositeOperation = 'lighter';
  alone(g, x, y - H * 0.5, H * 0.45, H * 0.7, 120, a * 0.12 * (1 + s.bassi));
  g.globalCompositeOperation = 'source-over';
  rami(g, DRIADE_RAMI, T, cresce, w * 0.9, 40, a, Math.sin(t * 0.8 + x * 3) * 1.5, cresce, 95, s, t);
  g.save(); g.translate(x, y); g.transform(1, 0, osc * -1 * m, 1, 0, 0);
  stampaFigura(g, D.F, 0, 0, H, a * esce, m);
  stampaFigura(g, D.F, 0, 0, H, a * (1 - esce) * 0.55 + a * esce * (0.08 + s.bassi * 0.22), m, 'lighter');
  g.restore();
}

// un ramo vivo che si assottiglia: punti nel mondo, larghezza alla base e in punta; il lato acceso guarda verso «lx»
function ramoVivo(g, P, l0, l1, a, w, h, vic, t, lx = 1) {
  g.globalCompositeOperation = 'source-over'; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = Math.min(1, a);
  g.strokeStyle = vic ? 'rgb(4,7,6)' : 'rgb(2,4,4)';
  for (let i = 1; i < P.length; i++) { g.lineWidth = lerp(l0, l1, (i - 0.5) / (P.length - 1)); g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke(); }
  g.globalAlpha = 1;
  const orlo = new Path2D(), mu = new Path2D();
  P.forEach(([x, y], i) => {
    const A = P[Math.max(0, i - 1)], B = P[Math.min(P.length - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * lx, ny = dx / d * lx, r = lerp(l0, l1, i / (P.length - 1)) * 0.36;
    i ? orlo.lineTo(x + nx * r, y + ny * r) : orlo.moveTo(x + nx * r, y + ny * r);
    if (i % 2 === 1) { mu.moveTo(x - nx * r, y - ny * r); mu.lineTo(x - nx * r + 0.003 * Math.sin(t + i), y - ny * r + l0 * (0.8 + hash(i * 3.1))); }
  });
  const vena = new Path2D(); P.forEach(([x, y], i) => { const A = P[Math.max(0, i - 1)], B = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, r = lerp(l0, l1, i / (P.length - 1)) * 0.1 * Math.sin(i * 1.9); i ? vena.lineTo(x - (B[1] - A[1]) / d * r, y + (B[0] - A[0]) / d * r) : vena.moveTo(x, y); });
  neonLeggero(g, vena, hsl(150, 50, 32), w * 0.45, a * (vic ? 0.5 : 0.25));
  neonLeggero(g, orlo, hsl(h, 75, vic ? 55 : 42), w * 0.8, a * (vic ? 0.85 : 0.55));
  neonLeggero(g, mu, hsl(115, 80, 45), w * 0.5, a * (vic ? 0.5 : 0.3));
}
// il Leshy: piedi in (x,y), alto H, cammina (p = fase del passo, amp = ampiezza); a = presenza
function leshy(g, x, y, H, p, amp, a, ts, t, s, w) {
  if (a <= 0.01) return;
  const Ls = leshyTela(), ond = Math.sin(p * TAU), bob = -0.01 * Math.abs(ond) * amp, Y = y + bob * H, pieg = 0.035 * ond * amp + 0.01 * Math.sin(t * 0.6);
  // la figura ondeggia come un albero che cammina: i punti alti si spostano di più
  const T = (px, py) => [x + (px - pieg * py) * H, Y + py * H];
  // le radici dei piedi che escono dall'orlo, a passi
  const piede = (lato, off, vic) => {
    const q = (p + off) % 1, passo = 0.2 * amp;
    let fx, fy;
    if (q < 0.6) { fx = lato * 0.07 + passo / 2 - (q / 0.6) * passo; fy = 0; } else { const u = (q - 0.6) / 0.4; fx = lato * 0.07 - passo / 2 + u * passo; fy = -0.04 * Math.sin(Math.PI * u) * amp; }
    const rd = new Path2D();
    for (let j = 0; j < 7; j++) { const an = [-0.1, 0.3, 2.85, 3.25, 0.7, 2.4, 1.5][j], l = [0.1, 0.08, 0.09, 0.07, 0.05, 0.05, 0.03][j], P0 = T(fx + Math.cos(an) * 0.01, fy - 0.012), Q = T(fx + Math.cos(an) * l, fy + 0.008 + 0.006 * Math.sin(j * 3)), C = T(fx + Math.cos(an) * l * 0.45, fy - 0.004); rd.moveTo(P0[0], P0[1]); rd.quadraticCurveTo(C[0], C[1], Q[0], Q[1]); }
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgb(3,5,4)'; g.globalAlpha = Math.min(1, a); g.lineWidth = 0.014 * H; g.lineCap = 'round'; g.stroke(rd); g.globalAlpha = 1;
    neonLeggero(g, rd, hsl(30, 80, vic ? 50 : 36), w * 0.6, a * 0.6);
  };
  // le braccia: rami nodosi con le dita di rametti
  const braccio = (lato, vic) => {
    const sw = Math.sin((p + (lato > 0 ? 0.5 : 0)) * TAU) * 0.2 * amp + 0.05 * Math.sin(t * 0.7 + lato), P = [];
    let bx = lato * 0.165, by = -0.775, an = Math.PI / 2 - lato * 0.28 + sw;
    for (let i = 0; i < 7; i++) { P.push(T(bx + 0.006 * Math.sin(i * 4.1 + lato), by)); an += lato * (i === 3 ? -0.35 : 0.06) + 0.12 * Math.sin(i * 2.1 + lato * 1.7); bx += Math.cos(an) * 0.068; by += Math.sin(an) * 0.068; }
    P.push(T(bx, by));
    ramoVivo(g, P, 0.042 * H, 0.016 * H, a * (vic ? 1 : 0.8), w, 32, vic, t, -lato);
    const tw = new Path2D();   // rametti che spuntano dal braccio, con una foglia accesa
    for (const [i, d] of [[2, 1], [4, -1], [5, 1]]) { const [px, py] = P[i], an2 = an - lato * d * 0.9 - Math.PI * 0.15, l = 0.045 * H; tw.moveTo(px, py); tw.quadraticCurveTo(px + Math.cos(an2) * l * 0.6, py + Math.sin(an2) * l * 0.4, px + Math.cos(an2 - 0.3) * l, py + Math.sin(an2 - 0.3) * l - 0.01 * H);
      g.globalCompositeOperation = 'lighter'; luce(g, px + Math.cos(an2 - 0.3) * l, py + Math.sin(an2 - 0.3) * l - 0.01 * H, w * 4, 100, a * (0.4 + 0.4 * s.medi)); g.globalCompositeOperation = 'source-over'; }
    g.strokeStyle = 'rgb(3,5,4)'; g.globalAlpha = Math.min(1, a); g.lineWidth = 0.01 * H; g.stroke(tw); g.globalAlpha = 1; neonLeggero(g, tw, hsl(36, 70, vic ? 48 : 34), w * 0.5, a * 0.6);
    const di = new Path2D();
    for (let j = 0; j < 5; j++) {
      const da = an + (j - 2) * 0.3, l = 0.07 + 0.025 * Math.sin(j * 2.7), A0 = T(bx, by), A1 = T(bx + Math.cos(da) * l * 0.55, by + Math.sin(da) * l * 0.55), A2 = T(bx + Math.cos(da + lato * 0.25) * l, by + Math.sin(da + lato * 0.25) * l);
      di.moveTo(A0[0], A0[1]); di.quadraticCurveTo(A1[0], A1[1], A2[0], A2[1]);
      if (j % 2) { const B = T(bx + Math.cos(da) * l * 0.5 + lato * 0.025, by + Math.sin(da) * l * 0.5 + 0.02); di.moveTo(A1[0], A1[1]); di.lineTo(B[0], B[1]); }
    }
    g.strokeStyle = 'rgb(3,5,4)'; g.globalAlpha = Math.min(1, a); g.lineWidth = 0.012 * H; g.stroke(di); g.globalAlpha = 1;
    neonLeggero(g, di, hsl(34, 80, vic ? 52 : 38), w * 0.6, a * 0.7);
  };
  piede(-1, 0.5, false); piede(1, 0, true);
  g.globalCompositeOperation = 'lighter'; alone(g, x, Y - H * 0.55, H * 0.35, H * 0.6, 140, a * 0.1 * (1 + s.bassi)); g.globalCompositeOperation = 'source-over';
  g.save(); g.translate(x, Y); g.transform(1, 0, -pieg, 1, 0, 0);
  stampaFigura(g, Ls, 0, 0, H, a);
  stampaFigura(g, Ls, 0, 0, H, a * (0.05 + s.bassi * 0.18), 1, 'lighter');
  g.restore();
  braccio(-1, false); braccio(1, true);
  // le corna di legno, con il muschio che pende
  rami(g, CORNA, T, 1, w * 0.8, 26, a * 0.85, Math.sin(t * 0.6) * 0.6, a, 100, s, t, true);
  // gli occhi: due braci nel fondo delle orbite
  g.globalCompositeOperation = 'lighter';
  for (const l of [-1, 1]) { const [ex, ey] = T(l * 0.019, -0.927), ac = a * (0.55 + 0.45 * s.bassi + s.colpo * 0.4); luce(g, ex, ey, H * 0.011, 36, ac); luce(g, ex, ey, H * 0.04, 28, ac * 0.35); }
  g.globalCompositeOperation = 'source-over';
}
const LESHY_X = [[57, -1.9], [63.5, -0.08], [66, 0.06], [71, 0.9]];
const LESHY_Y = 0.2, LESHY_H = 0.98;

// ---------------- la luna (senza volto: solo luce e mari) ----------------
function luna(g, x, y, r, a, s) {
  if (a <= 0.01) return;
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y, r * 7, 215, a * 0.22 * (1 + s.bassi * 0.4)); luce(g, x, y, r * 2.6, 200, a * 0.4);
  g.globalCompositeOperation = 'source-over';
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  gr.addColorStop(0, `rgba(240,250,255,${a})`); gr.addColorStop(0.8, `rgba(190,215,240,${a})`); gr.addColorStop(1, `rgba(150,185,225,${a})`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.fillStyle = `rgba(90,120,170,${0.22 * a})`;
  for (const [u, v, q] of [[-0.3, -0.2, 0.28], [0.15, -0.35, 0.2], [0.25, 0.15, 0.3], [-0.15, 0.35, 0.18], [0.45, -0.1, 0.12]]) { g.beginPath(); g.ellipse(x + u * r, y + v * r, q * r, q * r * 0.8, u, 0, TAU); g.fill(); }
  const o = new Path2D(); o.arc(x, y, r, 0, TAU); neon(g, o, hsl(200, 100, 75), r * 0.03, a * 0.6, false);
}

// ---------------- la storia ----------------
// camera [secondo, centro x, centro y, ingrandimento]
const CAM = [[0, 0.58, -0.02, 0.95], [6, 0.42, 0.02, 1.05], [14, 0.05, 0.08, 1.25], [21, 0, 0.12, 1.45], [28, 0, 0.08, 1.35], [32, 0, 0.0, 1.7], [35.5, 0.0, -0.06, 2.9], [40, 0.0, -0.06, 3.0],
  [43.5, 0.2, 0.0, 1.6], [46.5, 0.47, -0.02, 1.9], [50.5, 0.44, -0.02, 1.85], [54.5, -0.3, -0.02, 1.55], [57.5, -0.2, -0.16, 1.0], [61, -0.2, -0.36, 0.7], [68, 0.25, -0.34, 0.7], [71.5, 0.2, -0.24, 0.82],
  [74, 0.0, -0.05, 1.02], [86, 0.0, 0.0, 1.12], [89, 0.0, 0.05, 1.18], [101, 0.0, 0.15, 1.6]];
// cielo [secondo, alto, mezzo, orizzonte: tinta, saturazione, luce ×3]
const CIELO = [[0, 268, 60, 7, 290, 55, 15, 322, 62, 27], [14, 252, 60, 5, 268, 55, 10, 292, 50, 17], [28, 236, 65, 4, 246, 55, 8, 262, 50, 12], [72, 226, 70, 4, 230, 60, 9, 240, 55, 15],
  [88, 226, 70, 4, 230, 60, 9, 240, 55, 15], [95, 218, 55, 9, 300, 45, 24, 28, 85, 48], [101, 205, 55, 15, 335, 55, 38, 40, 95, 62]];

scena({
  id: 'fate', nome: 'Le fate dei boschi', tema: 'Druidi',
  storia: [['Il crepuscolo nel bosco', 14], ['Il cerchio delle fate', 14], ['Le fate', 15], ['Le driadi', 14], ['Il guardiano del bosco', 15], ['La danza di mezzanotte', 15], ["L'alba e la rugiada", 14]],
  foto: 80,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts, t = s.t, w0 = Math.max(1, U * 0.0026);
    scuPrepara(ts, [[0.2, tronco], [1.2, ali], [3, reginaTela], [5, driade], [8, leshyTela]]);
    const cam = curva(CAM, ts), [cx, cy, z] = cam;
    const alba = morbido(ts, 89, 98), notte = morbido(ts, 72, 78) * (1 - alba);
    const luci = { alba, orli: 0.75 + 0.3 * notte + 0.2 * alba, nebbia: 1 + 0.6 * alba };

    // il cielo, le stelle, la luna
    const orizzonte = A / 2 + (STRATI[0].terra - cy * 0.3) * U * Math.pow(z, 0.3);
    M.cielo(g, L, A, curva(CIELO, ts), orizzonte);
    M.stelle(g, L, A, orizzonte, (0.35 + 0.65 * morbido(ts, 2, 20)) * (1 - alba), s, 47, 90);
    const sale = morbido(ts, 71, 79), cala = morbido(ts, 88, 100);
    if (sale > 0) luna(g, L / 2 + (0.5 - cx * 0.1 + cala * 0.15) * U, A / 2 + (lerp(0.32, -0.3, sale) + cala * 0.3 - cy * 0.12) * U, U * 0.07, 1 - cala * 0.75, s);
    // i raggi dell'alba
    if (alba > 0.01) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const x0 = L * (0.45 + i * 0.16) - cx * U * 0.2, gr = g.createLinearGradient(x0, 0, x0 - L * 0.3, A);
        gr.addColorStop(0, 'rgba(255,200,120,0)'); gr.addColorStop(0.45, `rgba(255,190,110,${0.07 * alba * (0.7 + s.medi * 0.5)})`); gr.addColorStop(1, 'rgba(255,190,110,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + L * 0.05, 0); g.lineTo(x0 - L * 0.22, A); g.lineTo(x0 - L * 0.34, A); g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    }
    for (const S of STRATI) strato(g, L, A, U, S, cam, s, ts, luci);

    // il piano della radura
    const k = U * z, w = w0 / k; M.vista(g, L, A, k, cx, cy);
    g.globalCompositeOperation = 'source-over';
    const tg = g.createLinearGradient(0, Y0, 0, Y0 + 0.6); tg.addColorStop(0, hsl(lerp(220, 30, alba), 40, 4 + alba * 4)); tg.addColorStop(1, 'rgb(1,2,4)');
    g.fillStyle = tg; g.fillRect(cx - 4, Y0, 8, 3);
    neonLeggero(g, MUSCHIO, hsl(lerp(150, 90, alba), 80, 45), w * 0.8, 0.35 + s.medi * 0.25);
    neonLeggero(g, ERBA, hsl(lerp(140, 80, alba), 70, 40), w * 0.6, 0.25 + 0.15 * s.alti);

    // il Leshy, dietro al cerchio e davanti al bosco
    const lesA = morbido(ts, 57, 59.5) * (1 - morbido(ts, 89, 96)), lesXora = lesA > 0.01 ? curva(LESHY_X, ts)[0] : 99;
    if (lesA > 0.01) {
      const lx = lesXora, dist = lx + 1.9, amp = clamp(Math.abs(curva(LESHY_X, ts + 0.05)[0] - lx) * 40, 0, 1);
      leshy(g, lx, LESHY_Y, LESHY_H, dist / (0.2 / 0.6) / LESHY_H, Math.max(0.15, amp), lesA, ts, t, s, w);
    }
    // i due alberi antichi
    const T = tronco();
    for (const [i, x] of SACRI.entries()) {
      const m = i ? 1 : -1;
      // un ramo grande verso il bosco
      const ra = new Path2D(); ra.moveTo(x, -1.0); ra.quadraticCurveTo(x + m * 0.25, -1.05, x + m * 0.5, -1.3); ra.moveTo(x + m * 0.2, -1.07); ra.quadraticCurveTo(x + m * 0.3, -1.2, x + m * 0.28, -1.4);
      g.strokeStyle = 'rgb(3,5,12)'; g.lineWidth = 0.05; g.lineCap = 'round'; g.stroke(ra); neonLeggero(g, ra, hsl(lerp(205, 36, alba), 80, 55), w, 0.4);
      stampaFigura(g, T.F, x, Y0, 1, 1, m);
      g.globalCompositeOperation = 'lighter';
      alone(g, x - m * 0.1, Y0 - 0.02, 0.18, 0.04, 150, 0.12 + 0.1 * s.bassi);
      g.globalCompositeOperation = 'source-over';
    }

    // le driadi: si staccano dalla corteccia (quella di destra, poi quella di sinistra), poi danzano attorno al cerchio
    const HD = 0.44;
    for (let i = 0; i < 2; i++) {
      const m = i ? -1 : 1, base = SACRI[1 - i], t0 = i ? 50.5 : 44.5;
      const dentro = morbido(ts, t0, t0 + 2.5), esce = morbido(ts, t0 + 2, t0 + 5.5), danza = morbido(ts, 72.5, 76), via = morbido(ts, 88.5 + i, 93 + i);
      if (dentro <= 0.01) continue;
      // il vuoto che lascia nella corteccia
      const vuoto = esce * (1 - morbido(ts, t0 + 6, t0 + 10)) * 0.8;
      if (vuoto > 0.01) {
        const D = driade(), p = new Path2D(); const q = HD * 0.96;
        D.poly.forEach(([u, v], j) => { const X = base + u * q * m, Y = Y0 - 0.005 + v * q; j ? p.lineTo(X, Y) : p.moveTo(X, Y); });
        p.closePath(); g.fillStyle = `rgba(1,3,2,${0.5 * vuoto})`; g.fill(p);
        neonLeggero(g, p, hsl(150, 90, 50), w * 0.7, vuoto * (0.25 + s.bassi * 0.3));
      }
      // dove sta: dentro il tronco → un passo verso la radura → in cerchio nella danza
      let x = lerp(base, base - m * 0.2, esce), y = Y0, H = HD;
      if (danza > 0) { const a = Math.PI * (i ? 0.15 : 1.15) + (ts - 72.5) * 0.55, dx = Math.cos(a) * AN.rx * 0.78, dy = AN.y + Math.sin(a) * AN.ry * 0.8; x = lerp(x, dx, danza); y = lerp(y, dy, danza); H = lerp(HD, HD * 0.62 * (0.85 + 0.15 * Math.sin(a)), danza); }
      const mm = danza > 0.5 ? (Math.cos(Math.PI * (i ? 0.15 : 1.15) + (ts - 72.5) * 0.55) > 0 ? -1 : 1) : m;
      driadeViva(g, x, y, H, mm, dentro * (1 - via), esce, morbido(ts, t0 + 3.5, t0 + 7.5), s, t, w);
    }

    // il cerchio di funghi: prima la metà di dietro
    const vicino = z > 1.4;
    const lesX = lesA > 0.01 ? lesXora : 99;
    const accFungo = F => {
      const pos = posFungo(F);
      return (0.08 + 0.92 * morbido(ts, F.dal, F.dal + 0.9)) * (0.6 + 0.35 * s.bassi + 0.25 * s.colpo * (0.4 + notte)) * (1 - 0.35 * alba)
        + 0.6 * Math.exp(-(((pos[0] - lesX) / 0.25) ** 2)) * lesA + 0.3 * notte * Math.max(0, Math.sin(ts * 2.2 + F.a * 2));
    };
    const rug = morbido(ts, 90, 96);
    g.globalCompositeOperation = 'lighter';
    alone(g, 0, AN.y, AN.rx * 1.5, AN.ry * 2.2, 165, morbido(ts, 15, 24) * (0.12 + 0.1 * s.bassi) * (1 - 0.4 * alba));
    g.globalCompositeOperation = 'source-over';
    for (const F of FUNGHI) if (Math.sin(F.a) < 0) fungo(g, F, s, ts, accFungo(F), w, rug, vicino);

    // la colonna di luce al centro del cerchio, da cui nasce la regina (e che pulsa nella danza)
    const colonna = peso2(ts, 29, 33.5) + notte * 0.5 * (0.4 + s.colpo);
    if (colonna > 0.01) {
      g.globalCompositeOperation = 'lighter';
      alone(g, 0, AN.y - 0.25, 0.06 + 0.03 * s.bassi, 0.35, 185, colonna * 0.35);
      alone(g, 0, AN.y - 0.05, 0.2, 0.06, 165, colonna * 0.4);
      g.globalCompositeOperation = 'source-over';
    }
    // spore che salgono dai funghi accesi
    const spore = morbido(ts, 16, 24) * (1 - morbido(ts, 92, 99) * 0.8);
    if (spore > 0.01) {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) {
        const F = FUNGHI[i % FUNGHI.length], [fx, fy] = posFungo(F), q = (t * (0.05 + 0.04 * hash(i)) + hash(i * 7)) % 1;
        luce(g, fx + 0.03 * Math.sin(t * 0.8 + i) * q + (hash(i * 3) - 0.5) * 0.04, fy - F.k - q * 0.45, 0.004 + 0.004 * hash(i + 2), F.h, spore * (1 - q) * (0.5 + s.alti * 0.8));
      }
      g.globalCompositeOperation = 'source-over';
    }

    // i fuochi fatui: guidano il viaggiatore verso la radura, si tuffano nei funghi; tornano a mezzanotte
    for (let i = 0; i < 5; i++) {
      const u = liscio((ts - 0.5 - i * 1.1) / 11.5), b = 1 - u;
      let x = b * b * 1.25 + 2 * b * u * 0.6 + u * u * (0.1 * Math.cos(i * 1.3)), y = b * b * 0.1 + 2 * b * u * 0.38 + u * u * 0.2;
      y += 0.02 * Math.sin(t * 2 + i * 1.7); x += 0.015 * Math.sin(t * 1.3 + i);
      const giro = morbido(ts, 12 + i * 0.4, 15 + i * 0.4), tuffo = morbido(ts, 18.5 + i * 0.7, 21 + i * 0.7);
      if (giro > 0) { const a = i * TAU / 5 + ts * 0.8, R = lerp(0.3, AN.rx, tuffo); x = lerp(x, Math.cos(a) * R, giro); y = lerp(y, lerp(0.18, AN.y - 0.05, tuffo) + Math.sin(a) * (AN.ry * 0.8), giro); }
      let al = morbido(ts, 0.5 + i * 1.1, 2.2 + i * 1.1) * (1 - tuffo);
      const torna = morbido(ts, 73 + i * 0.4, 76 + i * 0.4) * (1 - morbido(ts, 87.5 + i * 0.5, 91 + i * 0.5));
      if (torna > 0) { const a = -i * TAU / 5 - ts * 0.9, X = Math.cos(a) * 0.25, Y = AN.y - 0.12 + Math.sin(a) * 0.05 - 0.04 * Math.sin(ts * 2 + i); x = X; y = Y; al = torna; }
      fuocoFatuo(g, x, y, 0.012 * (0.8 + 0.3 * s.bassi), 165 + i * 8, al, t + i, s);
    }

    // le lucciole del crepuscolo
    const lucc = 1 - morbido(ts, 24, 30) + morbido(ts, 88, 92) * 0.5;
    if (lucc > 0.01) {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const x = (hash(i) - 0.5) * 2.6 + 0.08 * Math.sin(t * 0.3 + i), y = Y0 - 0.05 - hash(i * 5) * 0.5 + 0.05 * Math.sin(t * 0.5 + i * 2), bl = Math.max(0, Math.sin(t * (0.7 + hash(i * 9)) + i * 3));
        luce(g, x, y, 0.008 * (1 + bl), 80 + 40 * hash(i * 2), lucc * bl * 0.8);
      }
      g.globalCompositeOperation = 'source-over';
    }

    // le fate piccole
    const fateA = morbido(ts, 28.4, 30) * (1 - 0.45 * peso2(ts, 44, 71.5)) * (1 - morbido(ts, 88, 94));
    if (fateA > 0.01) for (let i = 0; i < NF; i++) {
      const [x, y, dir] = posFata(i, ts), scia = [];
      for (let j = 1; j <= 5; j++) { const P = posFata(i, ts - j * 0.07); scia.push(P); }
      const kk = 0.055 * (0.85 + 0.3 * hash(i * 4)) * (0.9 + 0.1 * Math.sin(Math.atan2(y - AN.y, x))) * (1 + 0.35 * notte);
      fata(g, x, y, kk, t + i * 0.37, fateA * (0.8 + 0.2 * Math.sin(t * 2 + i)) * (1 + s.colpo * 0.3), TINTE_FATE[i], s, dir, scia);
      // all'alba si sciolgono in scintille che salgono
      if (alba > 0.01 && fateA > 0.02) { g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 4; j++) { const q = ((ts - 88) * 0.3 + hash(i * 11 + j)) % 1; luce(g, x + (hash(i + j * 5) - 0.5) * 0.06, y - q * 0.3, 0.006, TINTE_FATE[i], (1 - q) * alba * 0.8); } g.globalCompositeOperation = 'source-over'; }
    }
    // la regina: nasce dalla colonna di luce, apre le ali (da vicino), poi torna nella danza sopra il centro
    const regA = morbido(ts, 30.5, 33) * (1 - morbido(ts, 42.5, 45)) + morbido(ts, 73.5, 77) * (1 - morbido(ts, 89, 94));
    if (regA > 0.01) {
      const prima = ts < 60, sali = morbido(ts, 30.5, 34.5);
      const x = prima ? 0 : 0.03 * Math.sin(ts * 0.7), y = prima ? lerp(AN.y - 0.02, 0.025, sali) + 0.006 * Math.sin(t * 1.2) : AN.y - 0.24 + 0.02 * Math.sin(ts * 1.1);
      const H = prima ? 0.17 : 0.13, apri = prima ? morbido(ts, 34.5, 37.5) : 1, braccio = prima ? morbido(ts, 37.5, 40) : 0.6 + 0.4 * Math.sin(ts * 0.8);
      regina(g, x, y, H, ts, t, regA, apri, braccio, s, w);
      if (alba > 0.01) { g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 10; j++) { const q = ((ts - 88) * 0.25 + hash(j * 7)) % 1; luce(g, x + (hash(j) - 0.5) * 0.1, y - H * 0.5 - q * 0.4, 0.008, 46, (1 - q) * alba); } g.globalCompositeOperation = 'source-over'; }
    }

    // il cerchio di funghi: la metà davanti
    for (const F of FUNGHI) if (Math.sin(F.a) >= 0) fungo(g, F, s, ts, accFungo(F), w, rug, vicino);

    // il primo piano: felci e tronchi scuri che passano davanti (più veloci: si cammina nel bosco)
    const kv = U * Math.pow(z, 1.3); M.vista(g, L, A, kv, cx * 1.3, cy * 1.3);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgb(1,2,4)'; g.fill(TRONCHI_VICINI);
    neonLeggero(g, TRONCHI_VICINI, hsl(lerp(265, 36, alba), 80, 45), w0 / kv, 0.25);
    neonLeggero(g, FELCI, hsl(lerp(150, 95, alba), 90, 45), w0 / kv * 0.9, 0.4 + 0.3 * s.medi + 0.2 * s.colpo);

    // passaggi: si esce dal buio; un lampo verde quando nascono le fate; un respiro di buio prima del guardiano
    M.velo(g, L, A, 'rgb(170,255,220)', 0.35 * Math.max(0, 1 - Math.abs(ts - 29.5) / 1.2));
    M.velo(g, L, A, '#000', 0.6 * Math.max(0, 1 - Math.abs(ts - 57) / 1.4));
    M.velo(g, L, A, '#000', 1 - morbido(ts, 0, 2.5));
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
});
})();
