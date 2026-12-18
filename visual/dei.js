// Radio Neon · visual degli dèi dell'India: Ganesh e Shiva (16/12/2026, richiesta dell'utente)
// Le figure sono statue vere in tre dimensioni (vedi statue.js), costruite qui forma per forma secondo la loro iconografia
// tradizionale; attorno, mandala, loti, acqua, montagne e fuoco disegnati sul foglio come nelle altre scene.
'use strict';

(() => {
// =====================================================================================================
// GANESH · il dio dalla testa d'elefante che toglie gli ostacoli, signore degli inizi e delle lettere.
// =====================================================================================================
const GAN_MAT = () => [
  staMat(266, 62, 34, 0.42, 0.6), staMat(38, 96, 56, 1, 0.85), staMat(44, 45, 86, 0, 0.6), staMat(342, 90, 34, 0.3, 0.6), staMat(200, 30, 92, 0, 0.85), staMat(230, 60, 5, 0, 0.95),   // 0 pelle, 1 oro, 2 avorio, 3 seta, 4 bianco, 5 pupilla
  staMat(345, 95, 42, 0.2, 0.95, 0.5, 345, 55), staMat(172, 95, 40, 0.2, 0.95, 0.5, 172, 50), staMat(328, 88, 50, 0.1, 0.5), staMat(286, 80, 44, 0.1, 0.5), staMat(22, 96, 54, 0, 0.25), staMat(46, 98, 56, 0, 0.25),   // 6 rubino, 7 smeraldo, 8-9 petali, 10-11 calendule
  staMat(44, 40, 92, 0, 0.2, 0.5, 44, 88), staMat(225, 14, 60, 0, 0.35), staMat(38, 62, 82, 0, 0.4), staMat(190, 95, 50, 0.3, 0.8, 0.6, 190, 55), staMat(255, 75, 40, 0.15, 0.5), staMat(300, 60, 24, 0.3, 0.5), staMat(34, 95, 44, 0.3, 0.9, 0.3, 34, 50), staMat(150, 70, 26, 0.1, 0.5),   // 12 cenere, 13 topo, 14 dolci, 15 laccio, 16 seta blu, 17 pelle scura
];
// P: t secondi, orecchie -1…1, prob (quanto la proboscide si porta alla bocca 0-1), occhi 0-1 aperti, scrive 0-1, respiro
function ganesh(F, P) {
  const t = P.t, re = Math.sin(t * 1.1) * 0.006;
  // il corpo: pancia, petto, spalle
  const G = [RV.pietra, 0.0045, 24]; F.ovale(0, 0.3 - re, 0.1, 0.46 + re, 0.42 + re, 0.42 + re * 2, 0, 0, 0.1, ...G); F.ovale(0, -0.1 - re, 0.02, 0.38, 0.3, 0.28, 0, 0, 0.12, ...G);
  F.ovale(-0.17, -0.1 - re, 0.16, 0.17, 0.14, 0.13, 0, 0.2, 0.08); F.ovale(0.17, -0.1 - re, 0.16, 0.17, 0.14, 0.13, 0, -0.2, 0.08);
  F.arto(-0.36, -0.2 - re, 0, 0.15, 0.36, -0.2 - re, 0, 0.15, 0, 0.1);
  const corpo = F.n;
  F.gruppo(1);   // le gambe incrociate, nella seta
  for (const m of [-1, 1]) { F.arto(m * 0.22, 0.66, 0.05, 0.22, m * 0.74, 0.76, 0.2, 0.17, 3, 0.07, RV.pieghe, 0.007, 11); F.arto(m * 0.74, 0.77, 0.22, 0.165, m * 0.12, 0.86 - (m > 0 ? 0.03 : 0), m > 0 ? 0.5 : 0.4, 0.1, 3, 0.06, RV.pieghe, 0.006, 12); }
  F.ovale(0, 0.66, 0.16, 0.46, 0.17, 0.3, 3, 0, 0.06, RV.pieghe, 0.006, 9);
  F.gruppo(0); for (const m of [-1, 1]) { const x = m * -0.1, y = m > 0 ? 0.83 : 0.87, z = m > 0 ? 0.55 : 0.45; F.arto(x + m * 0.12, y, z, 0.085, x - m * 0.16, y + 0.015, z + 0.02, 0.06, 0, 0.04); for (let i = 0; i < 4; i++) F.arto(x - m * 0.17, y - 0.03 + i * 0.026, z + 0.02, 0.026, x - m * (0.235 - i * 0.012), y - 0.03 + i * 0.027, z + 0.03, 0.021, 0, 0.008); figBracciale(F, [x + m * 0.2, y, z, 0], [x, y, z, 0], 0.3, 0.1, 1, 7, 0.28); }
  // le braccia di dietro: il pungolo e il laccio; quelle davanti: la zanna spezzata (o la benedizione) e i dolci
  const al = Math.sin(t * 0.9) * 0.02, spD = [-0.4, -0.2 - re, -0.08], spS = [0.4, -0.2 - re, -0.08];
  const gD = [-0.8, -0.2 + al, -0.04], gS = [0.8, -0.2 - al, -0.04], pD = [-0.86, -0.6 + al, 0.08], pS = [0.86, -0.6 - al, 0.08];
  for (const [a, b, c, m] of [[spD, gD, pD, 1], [spS, gS, pS, -1]]) { F.arto(...a, 0.135, ...b, 0.1, 0, 0.06); F.arto(...b, 0.1, ...c, 0.066, 0, 0.05); figBracciale(F, a, b, 0.5, 0.122); figBracciale(F, b, c, 0.86, 0.074, 1, 7, 0.3); figMano(F, c[0], c[1], c[2], 0.13, -Math.PI / 2 + m * 0.1, 0.12, 0, m); }
  const sc = P.scrive || 0, gA = [-0.63, 0.24, 0.2], pA = figTra([-0.6, -0.04 + al * 0.5, 0.52], [-0.4 + 0.1 * Math.sin(t * 2.1) * sc, 0.34 + 0.025 * Math.sin(t * 9) * sc, 0.68], sc), gB = [0.64, 0.24, 0.16], pB = [0.42, 0.34 + al * 0.6, 0.56];
  F.arto(-0.42, -0.16 - re, 0.05, 0.135, ...gA, 0.105, 0, 0.07); F.arto(...gA, 0.105, ...pA, 0.068, 0, 0.05); F.arto(0.42, -0.16 - re, 0.05, 0.135, ...gB, 0.105, 0, 0.07); F.arto(...gB, 0.105, ...pB, 0.068, 0, 0.05);
  figBracciale(F, [-0.42, -0.16, 0.05], gA, 0.45, 0.128); figBracciale(F, [0.42, -0.16, 0.05], gB, 0.45, 0.128); figBracciale(F, gA, pA, 0.85, 0.078, 1, 7, 0.3); figBracciale(F, gB, pB, 0.85, 0.078, 1, 7, 0.3);
  figMano(F, ...pA, 0.135, lerp(-Math.PI / 2 - 0.05, 0.5, sc), lerp(1, 0.2, sc), 0, 1); if (sc < 0.5) F.pezzo(PZ.fiore, pA[0], pA[1] - 0.075, pA[2] + 0.05, 0.034, 0.034, 0.012, 0, 6, 1);
  F.gruppo(3); if (sc > 0.3) F.fila(figCurva([[pA[0] - 0.02, pA[1] - 0.14, pA[2] + 0.1, 0.034], [pA[0] + 0.07, pA[1] - 0.02, pA[2] + 0.12, 0.028], [pA[0] + 0.13, pA[1] + 0.13, pA[2] + 0.1, 0.004]], 10), 2, 0.03);
  // la ciotola con i modaka, i dolci che ama
  const cx = pB[0] - 0.07, cy = pB[1] + 0.0, cz = pB[2] + 0.06; F.gruppo(0); figMano(F, pB[0] + 0.03, pB[1] + 0.07, pB[2] - 0.04, 0.13, Math.PI - 0.1, 0.8, 0, -1); F.gruppo(3);
  F.ovale(cx, cy + 0.02, cz, 0.13, 0.075, 0.12, 1, 0, 0.004); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; F.perla(cx + Math.cos(a) * 0.132, cy - 0.015 + Math.sin(a) * 0.02, cz + Math.sin(a) * 0.12, 0.011, i % 3 ? 1 : 6); }
  for (const [dx, dy, dz] of [[-0.065, -0.035, 0.03], [0, -0.04, 0.06], [0.065, -0.035, 0.03], [-0.03, -0.085, 0.03], [0.035, -0.085, 0.03], [0, -0.13, 0.03]]) { F.ovale(cx + dx, cy + dy, cz + dz, 0.038, 0.034, 0.036, 14, 0, 0.004, RV.raggi, 0.006, 10); F.arto(cx + dx, cy + dy - 0.02, cz + dz, 0.02, cx + dx, cy + dy - 0.05, cz + dz, 0.004, 14, 0.015); }
  // il pungolo (ankusha) e il laccio (pasha)
  F.arto(pD[0] - 0.02, pD[1] + 0.2, pD[2] + 0.08, 0.018, pD[0] + 0.03, pD[1] - 0.42, pD[2] + 0.08, 0.016, 1, 0.005); F.fila(figCurva([[pD[0] + 0.02, pD[1] - 0.3, pD[2] + 0.08, 0.02], [pD[0] - 0.1, pD[1] - 0.34, pD[2] + 0.09, 0.022], [pD[0] - 0.14, pD[1] - 0.24, pD[2] + 0.09, 0.014], [pD[0] - 0.1, pD[1] - 0.18, pD[2] + 0.09, 0.004]], 18), 1, 0.02); F.arto(pD[0] + 0.03, pD[1] - 0.42, pD[2] + 0.08, 0.034, pD[0] + 0.037, pD[1] - 0.54, pD[2] + 0.08, 0.003, 1, 0.01); F.perla(pD[0] + 0.025, pD[1] - 0.36, pD[2] + 0.1, 0.028, 6);
  { const l = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU * 0.96 + 1.75; l.push([pS[0] + 0.01 + Math.cos(a) * 0.12, pS[1] - 0.3 + Math.sin(a) * 0.17 + Math.sin(t * 2 + i) * 0.004, pS[2] + 0.06, 0.016]); } F.fila(l, 15, 0.012, RV.ciocche, 0.005, 5); F.fila([[pS[0] - 0.02, pS[1] - 0.13, pS[2] + 0.07, 0.016], [pS[0] + 0.03, pS[1] + 0.1, pS[2] + 0.07, 0.016], [pS[0] + 0.07, pS[1] + 0.2 + 0.01 * Math.sin(t * 2), pS[2] + 0.06, 0.012]], 15, 0.004, RV.anelli, 0.004, 24); }
  F.gruppo(0);   // la testa d'elefante
  const H = F.n, hp = F.m, oc = 1 - (P.occhi ?? 1), or = P.orecchie || 0;
  F.ovale(0, -0.54, 0.16, 0.3, 0.3, 0.28, 0, 0, 0.08, ...G); F.ovale(-0.11, -0.68, 0.235, 0.18, 0.15, 0.17, 0, -0.15, 0.1, ...G); F.ovale(0.11, -0.68, 0.235, 0.18, 0.15, 0.17, 0, 0.15, 0.1, ...G); F.ovale(0, -0.66, 0.26, 0.13, 0.17, 0.15, 0, 0, 0.1, ...G);
  F.ovale(-0.18, -0.4, 0.26, 0.14, 0.15, 0.14, 0, 0, 0.09, ...G); F.ovale(0.18, -0.4, 0.26, 0.14, 0.15, 0.14, 0, 0, 0.09, ...G);
  for (const m of [-1, 1]) {   // le orecchie a ventaglio: battono piano
    const co = Math.cos(0.35 + 0.3 * or), X = u => m * (0.24 + u * co), zo = 0.04 + 0.16 * Math.sin(0.35 + 0.3 * or) * 0.6;
    F.ovale(X(0.25), -0.52, zo, 0.3 * co, 0.33, 0.06, 0, m * 0.2, 0.06, RV.raggi, 0.008, 9); F.ovale(X(0.17), -0.36, zo + 0.01, 0.19 * co, 0.23, 0.05, 0, m * 0.35, 0.08);
    F.fila(figCurva([[X(0.02), -0.78, zo + 0.05, 0.03], [X(0.24), -0.86, zo + 0.02, 0.036], [X(0.48), -0.73, zo - 0.01, 0.034], [X(0.55), -0.5, zo - 0.01, 0.032], [X(0.44), -0.28, zo, 0.032], [X(0.26), -0.12, zo + 0.02, 0.035], [X(0.12), -0.2, zo + 0.06, 0.03]], 24), 0, 0.05);
    F.ovale(X(0.27), -0.5, zo + 0.045, 0.15 * co, 0.2, 0.012, 17, m * 0.2, 0.05, RV.raggi, 0.006, 7);
    for (let i = 0; i < 3; i++) F.pezzo(PZ.anello, X(0.3) + m * 0.0, -0.13 + i * 0.055, zo + 0.06, 0.03 - i * 0.004, 0.034 - i * 0.004, 0.02, 0, i === 1 ? 6 : 1);
    F.pezzo(PZ.gemma, X(0.3), 0.04, zo + 0.06, 0.022, 0.034, 0.02, 0, 7);
  }
  // la proboscide: ondeggia e scende verso i dolci; ogni tanto ne porta uno alla bocca
  const pr = P.prob || 0, w1 = Math.sin(t * 0.8) * 0.03, w2 = Math.sin(t * 0.8 - 0.9) * 0.04;
  const giu = [[0, -0.52, 0.36, 0.1], [0, -0.32, 0.47, 0.125], [0.01 + w1 * 0.4, -0.08, 0.57, 0.12], [0.03 + w1, 0.13, 0.62, 0.1], [0.11 + w2, 0.29, 0.66, 0.083], [0.23 + w2 * 0.6, 0.315, 0.7, 0.068], [0.3, 0.235, 0.71, 0.055], [0.27, 0.165, 0.71, 0.043]];
  const su = [[0, -0.52, 0.36, 0.1], [0, -0.32, 0.47, 0.125], [0.03, -0.09, 0.6, 0.12], [0.11, 0.06, 0.66, 0.1], [0.22, 0.05, 0.7, 0.083], [0.23, -0.08, 0.72, 0.068], [0.13, -0.12, 0.72, 0.055], [0.06, -0.06, 0.74, 0.043]];
  const tr = figCurva(giu.map((q, i) => q.map((v, j) => lerp(v, su[i][j], liscio(pr)))), 26); F.fila(tr, 0, 0.008, RV.anelli, 0.0045, 9, 0.05);
  const pu = tr[26]; F.pezzo(PZ.anello, pu[0], pu[1], pu[2] + 0.02, 0.036, 0.036, 0.02, 0, 17); if (pr > 0.05) F.ovale(pu[0] - 0.01, pu[1] - 0.03, pu[2] + 0.03, 0.036, 0.034, 0.034, 14, 0, 0.004, RV.raggi, 0.006, 10);
  F.gruppo(4);   // le zanne: una intera, una spezzata (Ekadanta, «dal dente solo»)
  F.fila(figCurva([[0.15, -0.3, 0.42, 0.048], [0.2, -0.2, 0.54, 0.042], [0.27, -0.14, 0.64, 0.03], [0.34, -0.16, 0.7, 0.008]], 14), 2, 0.004); F.arto(-0.15, -0.3, 0.42, 0.048, -0.19, -0.22, 0.52, 0.043, 2, 0.008, RV.pietra, 0.01, 40);
  for (const m of [-1, 1]) for (let i = 0; i < 8; i++) { const a = i / 7 * Math.PI; F.perla(m * (0.163 + Math.cos(a) * 0.05), -0.275 + Math.sin(a) * 0.02, 0.45 + Math.sin(a) * 0.052, 0.011, 1); }
  F.gruppo(0);   // gli occhi, con le palpebre; le ciglia d'oro
  const gx = (P.guarda || 0) * 0.016;
  for (const m of [-1, 1]) {
    const x = m * 0.168, y = -0.5, z = 0.385; F.ovale(x, y, z - 0.005, 0.072, 0.05, 0.05, 17, m * 0.1, 0.02);
    F.pezzo(PZ.perla, x, y, z + 0.008, 0.058, 0.031 * Math.max(0.05, 1 - oc), 0.05, m * 0.1, 4); if (oc < 0.8) { F.pezzo(PZ.perla, x + gx, y, z + 0.04, 0.03, 0.031 * (1 - oc * 0.8), 0.024, 0, 18); F.pezzo(PZ.perla, x + gx, y, z + 0.052, 0.017, 0.019 * (1 - oc * 0.8), 0.018, 0, 5); F.perla(x + gx - 0.007, y - 0.009, z + 0.066, 0.005, 12); }
    const pa = y - lerp(0.034, -0.012, oc); F.fila(figCurva([[x - m * 0.062, y + 0.008, z + 0.01, 0.01], [x - m * 0.03, pa - 0.002, z + 0.03, 0.019], [x + m * 0.02, pa, z + 0.034, 0.02], [x + m * 0.07, y + 0.016, z, 0.011]], 9), 0, 0.02);
    for (let i = 0; i < 9; i++) { const u = i / 8, X = m * lerp(0.09, 0.27, u), Y = -0.585 - 0.025 * Math.sin(u * 3.1) + 0.02 * u; F.perla(X, Y, F.z(X, Y, H, F.n) + 0.002, 0.0075, i % 2 ? 12 : 1); }
  }
  // i segni sulla fronte: tre righe di cenere, il punto rosso, il tridente
  for (let r = 0; r < 3; r++) for (let i = -9; i <= 9; i++) { const X = i * 0.012, Y = -0.735 + r * 0.032 + 0.0006 * i * i * 0.4, z = F.z(X, Y, H, F.n); F.pezzo(PZ.perla, X, Y, z, 0.009, 0.0065, 0.005, 0, 12); }
  F.pezzo(PZ.gemma, 0, -0.655, F.z(0, -0.655, H, F.n) + 0.004, 0.022, 0.034, 0.014, 0, 6);
  F.gruppo(5);   // la corona: fascia, cupole, punta; file di perle e gemme
  for (const [y, rx, ry, rz] of [[-0.86, 0.265, 0.1, 0.25], [-0.97, 0.2, 0.1, 0.19], [-1.07, 0.14, 0.085, 0.135], [-1.16, 0.088, 0.065, 0.085], [-1.23, 0.05, 0.045, 0.05]]) F.ovale(0, y, 0.14, rx, ry, rz, 1, 0, 0.012, RV.raggi, 0.005, 24);
  F.arto(0, -1.25, 0.14, 0.022, 0, -1.37, 0.14, 0.003, 1, 0.02); F.perla(0, -1.285, 0.15, 0.03, 6);
  for (const [y, rx, rz, n, q] of [[-0.8, 0.285, 0.275, 34, 0.017], [-0.835, 0.28, 0.27, 40, 0.011], [-0.93, 0.232, 0.222, 30, 0.013], [-1.035, 0.17, 0.165, 24, 0.012], [-1.125, 0.112, 0.112, 18, 0.011], [-1.2, 0.066, 0.068, 12, 0.01]]) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI; F.perla(Math.cos(a) * rx, y + Math.sin(a) * 0.035, 0.14 + Math.sin(a) * rz, q, q > 0.0165 ? (i % 4 === 1 ? 6 : i % 4 === 3 ? 7 : 1) : i % 5 === 2 ? 6 : 1); }
  for (let i = -3; i <= 3; i++) { const a = Math.PI / 2 + i * 0.34, x = Math.cos(a) * 0.28, z = 0.16 + Math.sin(a) * 0.26, q = 1 - Math.abs(i) * 0.12; F.pezzo(PZ.petalo, x, -0.9 + Math.abs(i) * 0.008, z, 0.052 * q, 0.095 * q, 0.04, 0, 1); F.pezzo(PZ.gemma, x, -0.885 + Math.abs(i) * 0.008, z + 0.035, 0.018 * q, 0.026 * q, 0.016, 0, i % 2 ? 7 : 6); }
  for (let i = 3; i < 24; i++) { const q = tr[i], d = tr[i + 1], a = Math.atan2(d[1] - q[1], d[0] - q[0]), nx = -Math.sin(a), ny = Math.cos(a); for (const v of [-0.62, 0.62]) F.pezzo(PZ.perla, q[0] + nx * v * q[3], q[1] + ny * v * q[3], q[2] + q[3] * 0.79, 0.008, 0.008, 0.006, 0, i % 2 ? 12 : 11); if (i % 3 === 0 && i < 20) { const r = q[3] * 0.26; F.pezzo(PZ.fiore, q[0], q[1], q[2] + q[3] - 0.002, r, r, 0.008, 0, i % 2 ? 6 : 11, i); } else if (i < 20) F.pezzo(PZ.perla, q[0], q[1], q[2] + q[3], 0.007, 0.007, 0.006, 0, 12); }
  for (const m of [-1, 1]) { for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, X = m * 0.2 + Math.cos(a) * 0.052, Y = -0.375 + Math.sin(a) * 0.052; F.perla(X, Y, F.z(X, Y, H, F.n), 0.0062, i % 3 ? 12 : 11); } F.pezzo(PZ.fiore, m * 0.2, -0.375, F.z(m * 0.2, -0.375, H, F.n), 0.034, 0.034, 0.008, 0, 10, 1);
    for (let i = 0; i < 26; i++) { const a = -2.6 + i / 25 * 4.2, X = m * (0.46 + Math.cos(a) * 0.2 * (0.8 + 0.2 * or)), Y = -0.5 + Math.sin(a) * 0.25, z = F.z(X, Y, H, F.n); if (z > -5) F.perla(X, Y, z, 0.0075, i % 4 ? 12 : 7); } }
  if (P.testa) { const a = P.testa, c = Math.cos(a), s = Math.sin(a), R = (v, o) => { const x = v[o], y = v[o + 1] + 0.25; v[o] = x * c - y * s; v[o + 1] = -0.25 + x * s + y * c; }; for (let i = H; i < F.n; i++) { R(F.c, i * 16); if (F.c[i * 16 + 13] === 0) R(F.c, i * 16 + 4); else F.c[i * 16 + 6] += a; } for (let i = hp; i < F.m; i++) { R(F.p, i * 12); F.p[i * 12 + 7] += a; } }
  // collane: oro e gemme sul petto, una lunga ghirlanda di calendule, il filo sacro
  for (const [g, n, q] of [[0.1, 30, 0.014], [0.16, 36, 0.011], [0.215, 40, 0.015]]) figCollana(F, -0.25, -0.22, 0.25, -0.22, g, n, (x, y, z, i) => F.perla(x, y, z + 0.006, q, i % 4 === 2 ? (i % 8 === 2 ? 6 : 7) : 1), corpo);
  figCollana(F, -0.22, -0.14, 0.22, -0.14, 0.17, 13, (x, y, z, i, n, a) => F.pezzo(PZ.petalo, x, y + 0.03, z + 0.01, 0.016, 0.034, 0.02, 0, 1), corpo);
  figCollana(F, -0.36, -0.2, 0.36, -0.2, 0.75, 46, (x, y, z, i) => F.pezzo(PZ.fiore, x, y, z + 0.018, 0.041, 0.041, 0.036, i * 1.3, i % 2 ? 10 : 11, i), corpo);
  for (let i = 0; i < 40; i++) { const u = i / 39, x = lerp(-0.3, 0.34, u) , y = lerp(-0.24, 0.5, Math.pow(u, 0.8)), z = F.z(x, y, 0, corpo); if (z > -5) F.perla(x, y, z + 0.003, 0.0085, 12); }
  // la cintura, con la fibbia e i pendenti
  for (let r = 0; r < 3; r++) for (let i = 0; i < 40; i++) { const x = lerp(-0.43, 0.43, i / 39), y = 0.555 + r * 0.026 + 0.085 * (1 - (x / 0.45) ** 2), z = Math.max(F.z(x, y, 0, corpo + 6), 0.2); F.perla(x, y, z + 0.008, r === 1 ? 0.016 : 0.01, r === 1 ? (i % 3 ? 1 : 6) : 1); }
  F.pezzo(PZ.anello, 0, 0.67, 0.53, 0.06, 0.05, 0.03, 0, 1); F.pezzo(PZ.gemma, 0, 0.67, 0.53, 0.034, 0.028, 0.03, 0, 7);
  return F;
}

// ---------------- sfondi comuni ----------------
// una ruota di mandala su tela, disegnata una volta: corone di petali, puntini e raggi. anelli: [[raggio, quanti, tipo, tinta], …]
function ruotaTela(R, anelli) {
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(R * 2.1); const g = c.getContext('2d'); g.translate(c.width / 2, c.width / 2); g.lineJoin = g.lineCap = 'round';
  for (const [r0, r1, n, tipo, h] of anelli) {
    const p = new Path2D(), a = r0 * R, b = r1 * R, q = TAU / n;
    for (let i = 0; i < n; i++) {
      const A = i * q, P = (r, u) => [Math.cos(A + u * q) * r, Math.sin(A + u * q) * r];
      if (tipo === 'petali') { p.moveTo(...P(a, -0.5)); p.bezierCurveTo(...P(lerp(a, b, 0.55), -0.62), ...P(lerp(a, b, 0.85), -0.2), ...P(b, 0)); p.bezierCurveTo(...P(lerp(a, b, 0.85), 0.2), ...P(lerp(a, b, 0.55), 0.62), ...P(a, 0.5)); p.moveTo(...P(a, -0.24)); p.quadraticCurveTo(...P(lerp(a, b, 0.6), -0.3), ...P(lerp(a, b, 0.78), 0)); p.quadraticCurveTo(...P(lerp(a, b, 0.6), 0.3), ...P(a, 0.24)); p.moveTo(...P(a, 0)); p.lineTo(...P(lerp(a, b, 0.6), 0)); }
      else if (tipo === 'punti') { const [x, y] = P((a + b) / 2, 0); cerchio(p, x, y, (b - a) * 0.34); }
      else if (tipo === 'raggi') { p.moveTo(...P(a, 0)); p.lineTo(...P(i % 2 ? b : lerp(a, b, 0.6), 0)); }
      else if (tipo === 'fiamme') { p.moveTo(...P(a, -0.5)); p.bezierCurveTo(...P(lerp(a, b, 0.5), -0.7), ...P(lerp(a, b, 0.6), 0.25), ...P(b, 0.3)); p.bezierCurveTo(...P(lerp(a, b, 0.7), 0.55), ...P(lerp(a, b, 0.3), 0.75), ...P(a, 0.5)); }
      else if (tipo === 'riccioli') { const [x, y] = P((a + b) / 2, 0); spirale(p, x, y, (b - a) * 0.46, 1, 1.5, A, i % 2 ? 1 : -1); }
    }
    cerchio(p, 0, 0, a); if (tipo === 'punti') cerchio(p, 0, 0, b);
    if (tipo === 'petali' || tipo === 'fiamme') { const sf = g.createRadialGradient(0, 0, a, 0, 0, b); sf.addColorStop(0, hsl(h, 90, 40, 0.32)); sf.addColorStop(1, hsl(h + 30, 95, 55, 0.04)); g.fillStyle = sf; g.fill(p, 'evenodd'); }
    neon(g, p, hsl(h, 100, 62), Math.max(1, R * 0.0032), 0.8, false);
  }
  return c;
}
const girata = (g, c, x, y, r, a, al) => { if (al <= 0.004) return; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = Math.min(1, al); g.drawImage(c, -r, -r, 2 * r, 2 * r); g.restore(); };
// il cielo: sfumatura e stelle che tremano
function cieloStelle(g, L, A, s, alto, basso, n, al = 1) {
  const sf = g.createLinearGradient(0, 0, 0, A); sf.addColorStop(0, alto); sf.addColorStop(1, basso); g.fillStyle = sf; g.fillRect(0, 0, L, A); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = hash(i * 3.1) * L, y = hash(i * 7.7) * A, q = 0.35 + 0.65 * Math.abs(Math.sin(s.t * (0.4 + hash(i)) + i)); luce(g, x, y, (1.2 + 3.2 * hash(i * 1.7) ** 3) * L / 1300 * (1 + s.alti), 190 + hash(i * 5) * 130, q * al); }
  g.globalCompositeOperation = 'source-over';
}
// l'acqua scura sotto la riga y0: velo, onde di luce, bagliori; tinte h1 e h2
function acquaSacra(g, L, A, s, y0, h1, h2, forza = 1) {
  const sf = g.createLinearGradient(0, y0, 0, A); sf.addColorStop(0, hsl(h1, 80, 14, 0.5 * forza)); sf.addColorStop(1, hsl(h2, 80, 4, 0.82 * forza)); g.fillStyle = sf; g.fillRect(0, y0, L, A - y0);
  const gr = [new Path2D(), new Path2D(), new Path2D()]; for (let i = 0; i < 130; i++) { const u = hash(i * 2.3) ** 1.6, y = y0 + u * (A - y0), l = L * (0.012 + 0.07 * u) * (0.5 + hash(i)), x = ((hash(i * 9.1) + s.t * 0.004 * (i % 2 ? 1 : -1)) % 1 + 1) % 1 * L * 1.1 - L * 0.05, w = Math.sin(s.t * 1.3 + i * 2.1); if (w < -0.2) continue; const p = gr[i % 3]; p.moveTo(x - l, y); p.quadraticCurveTo(x, y - l * 0.07 * w, x + l, y); }
  gr.forEach((p, i) => neon(g, p, hsl([h1, h2, h1 + 40][i], 100, 66), Math.max(1, A * 0.0012), (0.32 + s.alti * 0.6) * forza, false));
  const sp = g.createLinearGradient(0, y0 - A * 0.01, 0, y0 + A * 0.012); sp.addColorStop(0, hsl(h1, 100, 70, 0)); sp.addColorStop(0.5, hsl(h1, 100, 76, 0.3 * forza)); sp.addColorStop(1, hsl(h1, 100, 70, 0)); g.fillStyle = sp; g.fillRect(0, y0 - A * 0.01, L, A * 0.022);
}
// la macchina da presa: [[secondo, x, y, ingrandimento], …] in unità della figura; passaggi morbidi
function ripresa(k, t) { let i = 0; while (i < k.length - 2 && t >= k[i + 1][0]) i++; const a = k[i], b = k[i + 1], u = liscio((t - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(j => lerp(a[j], b[j], u)); }
const fra = (t, a, b) => liscio((t - a) / (b - a)), tratto = (t, a, b, f = 1.5) => fra(t, a, a + f) * (1 - fra(t, b - f, b));
// la sillaba Om, scritta con la luce: quanto = 0-1 il tratto già scritto
function omLuce(g, x, y, r, quanto, h, forza, w) {
  if (forza <= 0.01 || quanto <= 0) return;
  g.save(); g.translate(x, y); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${r}px "Kohinoor Devanagari", "Devanagari MT", serif`; g.lineJoin = 'round';
  g.globalCompositeOperation = 'lighter'; const lu = r * 6; if (quanto < 1) { g.setLineDash([lu * quanto, lu]); }
  for (const [q, al, l] of [[9, 0.08, 55], [4, 0.2, 60], [1.3, 0.9, 72]]) { g.strokeStyle = hsl(h, 100, l, Math.min(1, al * forza)); g.lineWidth = w * q; g.strokeText('ॐ', 0, 0); }
  g.setLineDash([]); g.fillStyle = hsl(h + 10, 100, 60, 0.35 * forza * fra(quanto, 0.7, 1)); g.fillText('ॐ', 0, 0); g.restore();
}

// ---------------- la storia di Ganesh ----------------
// I il suono, II il loto, III il dio, IV i doni, V la zanna che scrive, VI il topolino e le lampade, VII le strade aperte
const GAN_T = [0, 12, 25, 40, 56, 71, 86, 101];
const GAN_CAMERA = [[0, 0, 0.35, 1.0], [12, 0, 0.75, 1.5], [24, 0, 0.6, 1.35], [31, 0, -0.06, 0.94], [35, 0, -0.1, 0.96], [39.5, 0, -0.38, 1.9], [42, 0, -0.1, 1.0], [44, -0.72, -0.62, 2.5], [46.6, -0.72, -0.6, 2.6], [48.2, 0.75, -0.62, 2.5], [50.6, 0.75, -0.62, 2.6], [52.2, 0.36, 0.12, 2.3], [55, 0.34, 0.1, 2.35], [58.5, 0, -0.06, 1.0], [69, 0, -0.08, 0.94], [73, 0.1, 0.02, 0.92], [84, 0.05, 0.0, 0.95], [90, 0, -0.08, 0.93], [101, 0, -0.08, 1.1]];
const VERSI = ['धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः', 'मामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय', 'नारायणं नमस्कृत्य नरं चैव नरोत्तमम्', 'देवीं सरस्वतीं चैव ततो जयमुदीरयेत्'];   // versi veri del Mahabharata, in sanscrito
// il topolino Mushika: di tre quarti, con il dolce tra le zampe. Origine ai piedi
function topolino(F, t, dx, dy, dz, sc, m) {
  const a = F.n, b = F.m, c = Math.abs(Math.sin(t * 7)) * 0.02; F.ovale(0, -0.2, 0, 0.2, 0.2, 0.17, 13, 0, 0.06, RV.ciocche, 0.005, 30); F.ovale(0.12, -0.3 - c, 0.06, 0.13, 0.14, 0.12, 13, 0, 0.07, RV.ciocche, 0.004, 30); F.ovale(0.22, -0.45 - c, 0.1, 0.12, 0.1, 0.1, 13, 0.35, 0.06); F.arto(0.26, -0.44 - c, 0.13, 0.07, 0.37, -0.4 - c, 0.16, 0.03, 13, 0.05); F.perla(0.395, -0.4 - c, 0.17, 0.018, 6);
  F.ovale(0.13, -0.58 - c, 0.06, 0.075, 0.08, 0.02, 13, -0.3, 0.02); F.ovale(0.13, -0.58 - c, 0.075, 0.05, 0.055, 0.015, 9, -0.3, 0.01); F.ovale(0.27, -0.58 - c, 0.03, 0.06, 0.075, 0.02, 13, 0.3, 0.02); F.perla(0.265, -0.475 - c, 0.18, 0.022, 5); F.perla(0.272, -0.483 - c, 0.2, 0.006, 12);
  F.arto(0.14, -0.28, 0.14, 0.04, 0.29, -0.27 - c, 0.2, 0.026, 13, 0.02); F.ovale(0.33, -0.29 - c, 0.2, 0.06, 0.058, 0.058, 14, 0, 0.004, RV.raggi, 0.008, 10); F.ovale(0.1, -0.03, 0.12, 0.11, 0.04, 0.06, 13, 0, 0.02);
  F.fila(figCurva([[-0.15, -0.08, -0.05, 0.03], [-0.32, -0.02, -0.05, 0.022], [-0.46, -0.12 + 0.03 * Math.sin(t * 3), -0.05, 0.016], [-0.42, -0.28 + 0.04 * Math.sin(t * 3), -0.05, 0.008]], 14), 17, 0.02); for (let i = 0; i < 9; i++) { const q = (i + 0.5) / 9 * Math.PI; F.perla(0.17 + Math.cos(q) * 0.11, -0.37 - c + Math.sin(q) * 0.03, 0.08 + Math.sin(q) * 0.11, 0.015, i % 2 ? 1 : 6); }
  F.posa(a, b, dx, dy, dz, sc, 0, m);
}
// una lampada di terracotta con la fiamma (2D), sull'acqua
function lampada(g, x, y, r, t, i, forza) {
  g.globalCompositeOperation = 'source-over'; g.fillStyle = hsl(20, 70, 16); g.beginPath(); g.ellipse(x, y, r, r * 0.36, 0, 0, TAU); g.fill(); g.fillStyle = hsl(26, 80, 34); g.beginPath(); g.ellipse(x, y - r * 0.1, r * 0.86, r * 0.24, 0, 0, TAU); g.fill();
  const f = 1 + 0.2 * Math.sin(t * 9 + i * 3) + 0.1 * Math.sin(t * 17 + i), p = new Path2D(), dx = r * 0.14 * Math.sin(t * 5 + i); p.moveTo(x, y - r * 0.05); p.bezierCurveTo(x - r * 0.3, y - r * 0.4, x - r * 0.1 + dx, y - r * 0.8 * f, x + dx * 2, y - r * 1.25 * f); p.bezierCurveTo(x + r * 0.15 + dx, y - r * 0.8 * f, x + r * 0.3, y - r * 0.4, x, y - r * 0.05); g.globalCompositeOperation = 'lighter'; g.fillStyle = hsl(38, 100, 66, 0.95 * forza); g.fill(p);
  luce(g, x + dx, y - r * 0.6, r * 2.6, 30, 0.55 * forza); luce(g, x + dx, y - r * 0.45, r * 0.6, 46, forza); g.globalCompositeOperation = 'source-over';
}

scena({
  id: 'ganesh', nome: 'Ganesh', tema: 'Dèi e re antichi', foto: 38,
  storia: [['Il suono Om', 12], ["Il loto sull'acqua", 13], ["Il dio dalla testa d'elefante", 15], ['I doni delle quattro mani', 16], ['La zanna che scrive', 15], ['Il topolino e le lampade', 15], ['Le strade si aprono', 15]],
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A * 1.15), t = s.ts, w = Math.max(1, A / 700);
    if (!st.F) { st.F = new Figura(); st.M = GAN_MAT(); const R = Math.min(760, Math.max(200, U * 0.62)); st.r1 = ruotaTela(R, [[0.3, 0.46, 24, 'petali', 320], [0.47, 0.5, 72, 'punti', 45], [0.5, 0.68, 32, 'petali', 190], [0.69, 0.72, 96, 'punti', 320], [0.73, 0.98, 48, 'fiamme', 30]]); st.r2 = ruotaTela(R, [[0.2, 0.34, 16, 'petali', 45], [0.36, 0.44, 36, 'riccioli', 285], [0.46, 0.64, 40, 'petali', 265], [0.66, 0.74, 56, 'riccioli', 175], [0.76, 0.97, 72, 'raggi', 48]]); }
    const [cx, cy, zo] = ripresa(GAN_CAMERA, t), sc = U * 0.335 * zo, ox = L / 2 - cx * sc, oy = A * 0.5 - cy * sc, X = v => ox + v * sc, Y = v => oy + v * sc, acqua = Y(1.14);
    const apre = fra(t, 14, 24), nasce = fra(t, 25.5, 33), fine = fra(t, 93, 100), mand = fra(t, 27, 36), scrive = tratto(t, 57, 71, 2), battito = s.colpo;
    cieloStelle(g, L, A, s, '#05021a', t > 86 ? '#2a0a3a' : '#150626', 110);
    // la nebbia calda dietro al dio
    g.globalCompositeOperation = 'lighter'; luce(g, X(0), Y(0), sc * 2.6, 290, 0.35 * mand + 0.12); luce(g, X(0), Y(-0.4), sc * 1.7, 25, (0.28 + s.bassi * 0.35) * mand); g.globalCompositeOperation = 'source-over';
    // i mandala girano in versi opposti; alla fine si allargano e aprono la strada
    g.globalCompositeOperation = 'lighter'; const al = mand * (0.45 + 0.35 * s.medi + 0.25 * battito) * (1 - fine * 0.55), gr = 1 + fine * 1.3 + 0.03 * battito;
    girata(g, st.r1, X(0), Y(-0.25), sc * 1.62 * gr, t * 0.06, al); girata(g, st.r2, X(0), Y(-0.25), sc * 1.28 * (1 + fine * 2.2), -t * 0.09, al * 0.9);
    if (t > 84) for (let i = 0; i < 5; i++) { const q = ((t - 86) * 0.16 + i / 5) % 1; if (t > 86 + i * 0.6) girata(g, i % 2 ? st.r1 : st.r2, X(0), Y(-0.25), sc * (0.3 + q * q * 4.2), t * 0.1 * (i % 2 ? 1 : -1), Math.sin(q * Math.PI) * 0.3 * fra(t, 86, 89)); }
    g.globalCompositeOperation = 'source-over';
    // l'Om: nasce dal buio, con cerchi di suono; alla fine torna dietro la corona
    const om = tratto(t, 1, 15, 2); if (om > 0) { const x = L / 2, y = A * 0.42, r = U * 0.36 * (1 - 0.6 * fra(t, 11, 15)), yy = lerp(y, Y(0.7), fra(t, 11, 15)); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const q = (t * 0.22 + i / 7) % 1, p = new Path2D(); for (let k = 0; k <= 90; k++) { const a = k / 90 * TAU, rr = U * (0.12 + q * 0.75) * (1 + 0.02 * (1 + s.bassi * 4) * Math.sin(a * 12 + t * 3 + i)); k ? p.lineTo(x + Math.cos(a) * rr, yy + Math.sin(a) * rr) : p.moveTo(x + rr, yy); } neon(g, p, hsl(280 + q * 120, 100, 62), w * 1.2, (1 - q) * om * fra(t, 3, 7) * (0.5 + s.bassi), false); } luce(g, x, yy, r * 1.3, 35, om * 0.22); omLuce(g, x, yy, r, fra(t, 1, 8), 42, om * (0.9 + battito * 0.4), w * 1.5); g.globalCompositeOperation = 'source-over'; }
    // i versi che la zanna scrive: archi di lettere d'oro che si accendono una alla volta
    if (scrive > 0) { g.globalCompositeOperation = 'lighter'; g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = sc * 0.2; g.font = `600 ${fs}px "Kohinoor Devanagari", "Devanagari MT", serif`; VERSI.forEach((v, r) => { const q = fra(t, 58.2 + r * 2.6, 61.6 + r * 2.6); if (q <= 0) return; const lu = g.measureText(v).width, k = Math.min(1.25, sc * 4.3 / lu), y = Y(-1 + r * 0.5) + sc * 0.03 * Math.sin(t * 0.9 + r * 1.4), x0 = X(0) - lu * k / 2, xq = x0 + lu * k * q; g.save(); g.beginPath(); g.rect(x0 - fs, y - fs * 1.2, xq - x0 + fs, fs * 2.4); g.clip(); g.translate(X(0), y); g.scale(k, k); g.fillStyle = hsl(42 + r * 5, 100, 62, scrive * (0.75 + s.medi * 0.3)); g.fillText(v, 0, 0); g.strokeStyle = hsl(30, 100, 55, 0.25 * scrive); g.lineWidth = fs * 0.12; g.strokeText(v, 0, 0); g.restore(); if (q < 1) { luce(g, xq, y, fs * 1.5, 42, scrive); for (let i = 0; i < 7; i++) luce(g, xq - hash(i) * fs * 2, y + (hash(i * 3 + Math.floor(t * 9)) - 0.5) * fs * 2, fs * 0.16, 44, scrive); } }); g.globalCompositeOperation = 'source-over'; }
    acquaSacra(g, L, A, s, acqua, 285, 225);
    // le lampade sull'acqua: arrivano da lontano
    const lam = fra(t, 71, 77) * 0.999 + 0.001 * (t > 71); if (t > 70.5) for (let i = 0; i < 46; i++) { const u = (i + 0.5) / 46, d = Math.pow(u, 1.5), y = acqua + A * 0.012 + d * (A - acqua) * 1.02, x = L * (0.5 + (hash(i * 4.4) - 0.5) * (1 + (1 - lam) * 0.5)) + Math.sin(t * 0.4 + i) * L * 0.006, f = fra(t, 71 + hash(i * 1.3) * 6, 73 + hash(i * 1.3) * 6); if (f > 0.01 && (u < 0.45 || Math.abs(x - X(0)) > sc * 1.05)) lampada(g, x, y + Math.sin(t * 1.2 + i) * A * 0.002, U * lerp(0.008, 0.034, d), t, i, f); }
    // la statua
    const F = st.F.vuota(), vivo = t > 25; if (t > 12) {
      for (let i = 0; i < 9; i++) { const a = i * 2.4, x = Math.cos(a) * (1.15 + 0.3 * (i % 3)), z = -0.3 + 0.1 * (i % 4); if (Math.abs(x) > 0.7 && Math.abs(x) < 1.48) F.ovale(x, 1.15 + 0.04 * (i % 3) + (1 - fra(t, 12, 16)) * 0.5, z, 0.26, 0.05, 0.03, 19, 0.04 * Math.sin(t + i), 0.004, RV.raggi, 0.004, 14); }
      figLoto(F, 0, lerp(1.16, 0.98, apre) + (1 - fra(t, 12, 17)) * 0.75, 0.1, lerp(0.28, 0.82, apre), lerp(0.2, 0.5, apre), 22, apre, 8, 9, 3, 0.3);
      if (vivo) {
        const pr = Math.max(tratto(t, 53, 58, 1.6), tratto(t, 78, 84, 1.8)), danza = fra(t, 74, 78) * (1 - fra(t, 92, 96));
        ganesh(F, { t, orecchie: Math.sin(t * 1.25) * 0.9 + battito * 0.3 * danza, prob: pr, occhi: fra(t, 34, 37) * (((t * 0.21) % 1) < 0.025 ? 0.1 : 1) * 0.86, guarda: Math.sin(t * 0.35) * (1 - scrive) - scrive, scrive, testa: 0.025 * Math.sin(t * 0.7) + 0.07 * danza * Math.sin(t * 2.6) - 0.05 * scrive });
        F.gira(0.2 * Math.sin(t * 0.32) + 0.1 * danza * Math.sin(t * 1.3));
      }
      if (t > 71) { const e = fra(t, 72, 78); topolino(F, e < 1 ? t : t * 0.25, lerp(2.4, 1.02, e), 1.06, 0.75, 0.62, -1); }
      const dono = [tratto(t, 43, 47.4), tratto(t, 47.4, 51.4), tratto(t, 51.4, 56)], lu = 1 - 0.35 * fine;
      st.M[15].b[3] = Math.round((0.35 + battito * 0.6 + dono[1] * 0.8) * 8) + 0.6; for (const i of [6, 7]) st.M[i].b[3] = Math.round((0.35 + s.medi * 1.2 + battito * 0.8) * 8) + 0.95;
      const box = [-1.75, -1.5, 3.5, 3.3], op = { x: ox, y: oy, sc, box, mat: st.M, luce: [-0.55, -0.75, 0.45], luceC: [3.2 * lu, 2.3 * lu, 1.5 * lu], lato1C: [0.1, 2.0 + s.medi, 3.0 + s.medi * 2], lato2C: [3.2 + s.bassi * 2, 0.3, 2.2 + s.bassi], cielo: [0.13, 0.1, 0.36], terra: [0.3, 0.07, 0.12], riflesso: [acqua, 0.42, 0.55], punto: t > 70 ? [0, 1.1, 1.1, 1.4 * lam] : [0, 0.4, 1.2, (1 - fra(t, 24, 34)) * 1.5], puntoC: [3, 1.5, 0.4] };
      if (nasce < 1) { const n = F.n, m = F.m; if (vivo) { statua(g, F, { ...op, rivela: lerp(0.16, 1, nasce), rivelaC: [1, 0.75, 0.3] }); } else statua(g, F, op); } else statua(g, F, { ...op, a: 1 - fra(t, 94, 98.5) * 0.93 });
      // i doni si accendono quando la ripresa ci arriva vicino
      g.globalCompositeOperation = 'lighter'; [[-0.83, -0.95, 42], [0.87, -0.9, 190], [0.35, 0.18, 35]].forEach(([x, y, h], i) => { if (dono[i] <= 0.01) return; const p = new Path2D(), k = dono[i]; for (let j = 0; j < 28; j++) { const a = j / 28 * TAU + t * 0.3, r0 = sc * 0.2, r1 = r0 + sc * (0.06 + 0.16 * s.v[j]) * k; p.moveTo(X(x) + Math.cos(a) * r0, Y(y) + Math.sin(a) * r0); p.lineTo(X(x) + Math.cos(a) * r1, Y(y) + Math.sin(a) * r1); } neon(g, p, hsl(h, 100, 64), w * 1.5, k * 0.8, false); luce(g, X(x), Y(y), sc * 0.4, h, 0.3 * k); });
      if (scrive > 0.2) { const px = X(-0.27), py = Y(0.45); for (let i = 0; i < 26; i++) { const q = (t * 0.7 + i / 26) % 1, a = -0.9 - 1.3 * hash(i); luce(g, px + Math.cos(a) * q * sc * 0.9, py + Math.sin(a) * q * sc * 1.1, sc * 0.02 * (1 - q) + 1, 44, (1 - q) * scrive); } }
      g.globalCompositeOperation = 'source-over';
    }
    // petali di calendula che cadono, e alla fine polvere d'oro
    const pet = fra(t, 74, 80); if (pet > 0) { for (let i = 0; i < 70; i++) { const q = (hash(i * 2.2) + t * 0.05 * (0.7 + hash(i))) % 1, x = (hash(i * 6.1) * 1.1 - 0.05) * L + Math.sin(t + i) * L * 0.012, y = q * A * 1.1 - A * 0.05, r = U * 0.009 * (0.6 + hash(i * 3)), a = t * (0.6 + hash(i)) + i; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.35 + 0.6 * Math.abs(Math.sin(t * 1.4 + i))); g.globalAlpha = pet * 0.9; g.fillStyle = hsl([26, 44, 330][i % 3], 96, 56); g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r, -r * 0.2, 0, r * 1.2); g.quadraticCurveTo(-r, -r * 0.2, 0, -r); g.fill(); g.restore(); } g.globalAlpha = 1; }
    if (fine > 0) { g.globalCompositeOperation = 'lighter'; luce(g, X(0), Y(-0.2), sc * 1.9 * fine, 42, fine * 0.3); for (let i = 0; i < 150; i++) { const a = hash(i) * TAU, q = (hash(i * 3) + (t - 93) * 0.12) % 1; luce(g, X(0) + Math.cos(a) * q * L * 0.7, Y(-0.2) + Math.sin(a) * q * L * 0.5, w * 4 * (1 - q) + 1, 44, fine * (1 - q)); } omLuce(g, L / 2, A * 0.46, U * 0.4, fra(t, 95.5, 99.5), 44, fine, w * 1.5); g.globalCompositeOperation = 'source-over'; }
    else { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const q = (hash(i * 5.3) + t * 0.03 * (0.5 + hash(i))) % 1; luce(g, L * ((hash(i * 8.1) + 0.02 * Math.sin(t * 0.7 + i)) % 1), A * (1.02 - q), U * 0.005 * (0.5 + hash(i * 2)) * (1 + battito), [42, 320, 185][i % 3], Math.sin(q * Math.PI) * 0.8); } g.globalCompositeOperation = 'source-over'; }
  },
});

// =====================================================================================================
// SHIVA · l'asceta del monte Kailash, il Gange tra i capelli, il veleno che gli fa la gola blu, il terzo occhio,
// e Nataraja: il signore della danza che crea e dissolve l'universo dentro il cerchio di fuoco.
// =====================================================================================================
const SHI_MAT = () => [
  staMat(212, 62, 36, 0.32, 0.55), staMat(38, 96, 56, 1, 0.85), staMat(258, 55, 13, 0.35, 0.65), staMat(28, 92, 46, 0.05, 0.3), staMat(16, 60, 6, 0.1, 0.3), staMat(158, 88, 28, 0.55, 0.85), staMat(14, 72, 24, 0.15, 0.6),   // 0 pelle, 1 oro, 2 capelli, 3 tigre, 4 strisce, 5 cobra, 6 rudraksha
  staMat(48, 40, 90, 0, 0.3, 2, 46, 84), staMat(44, 20, 90, 0, 0.2, 0.3, 200, 85), staMat(18, 100, 55, 0, 0.5, 2.4, 18, 60), staMat(345, 45, 38, 0.1, 0.6), staMat(235, 60, 5, 0, 0.9), staMat(200, 20, 92, 0, 0.85),   // 7 luna, 8 cenere, 9 terzo occhio, 10 labbra, 11 nero, 12 bianco
  staMat(222, 22, 30, 0.1, 0.25), staMat(205, 35, 88, 0, 0.5), staMat(345, 95, 42, 0.2, 0.95, 0.5, 345, 55), staMat(206, 100, 46, 0.2, 0.7, 0, 200, 58), staMat(24, 100, 55, 0, 0.2, 2.6, 24, 56), staMat(345, 100, 50, 0, 0.2, 2, 345, 55),   // 13 roccia, 14 neve, 15 rubino, 16 gola, 17-18 fiamme
  staMat(285, 45, 24, 0.5, 0.6), staMat(188, 95, 50, 0.2, 0.8, 0.8, 186, 60), staMat(200, 90, 40, 0.2, 0.9, 0.3, 200, 60),
  staMat(250, 50, 5, 0.1, 0.5), staMat(200, 20, 92, 0, 0.85), staMat(196, 95, 42, 0.2, 0.9, 0.5, 190, 55), staMat(235, 60, 4, 0, 0.9), staMat(340, 55, 34, 0.1, 0.65), staMat(44, 20, 92, 0, 0.2, 0.3, 200, 88), staMat(18, 100, 55, 0, 0.5, 2.4, 20, 58),
  staMat(330, 88, 44, 0.2, 0.5), staMat(275, 80, 40, 0.2, 0.5),   // 22-28 i tratti del volto, 29-30 petali
  // 19 nano, 20 gemma azzurra, 21 iride
];
// la testa di Shiva, uguale nelle due figure: volto, capelli raccolti, luna, terzo occhio. P: occhi, terzo, t
function shivaTesta(F, x, y, z, s, P) {
  const t = P.t, oc = P.occhi || 0, te = P.terzo || 0; F.gruppo(2); F.ovale(x, y - 0.3 * s, z - 0.05 * s, 1.1 * s, 1.16 * s, 0.82 * s, 2, 0, 0.004, RV.ciocche, 0.05 * s, 26);
  F.gruppo(0); F.volto(x, y, z, s, 0, { chiuso: 1 - oc, eta: 0.04, k: 0.04 * s, m0: 22, segni: 1, terzo: te, guarda: P.guarda || 0 });
  for (const l of [-1, 1]) { F.ovale(x + l * 1.03 * s, y + 0.2 * s, z + 0.1 * s, 0.13 * s, 0.3 * s, 0.12 * s, 0, l * 0.15, 0.05 * s); F.arto(x + l * 1.05 * s, y + 0.46 * s, z + 0.12 * s, 0.07 * s, x + l * 1.06 * s, y + 0.66 * s, z + 0.12 * s, 0.055 * s, 0, 0.05 * s); F.pezzo(PZ.anello, x + l * 1.07 * s, y + 0.82 * s, z + 0.2 * s, 0.15 * s, 0.19 * s, 0.07 * s, 0, 1); F.perla(x + l * 1.07 * s, y + 1.02 * s, z + 0.26 * s, 0.055 * s, 15); }
  F.gruppo(2);   // i capelli tirati su in ciocche, attorcigliati sopra la testa
  for (let i = -7; i <= 7; i++) { const u = i / 7, a = u * 1.22; F.fila(figCurva([[x + Math.sin(a) * 0.98 * s, y - (0.93 - 0.42 * u * u) * s, z + (0.52 - 0.35 * u * u) * s, 0.1 * s], [x + Math.sin(a) * 0.86 * s, y - (1.2 - 0.25 * u * u) * s, z + (0.5 - 0.3 * u * u) * s, 0.115 * s], [x + u * 0.34 * s, y - 1.52 * s, z + 0.32 * s, 0.1 * s]], 5), 2, 0.03 * s, RV.ciocche, 0.014 * s, 7); }
  for (const [dy, rx, ry, b] of [[-1.68, 0.5, 0.27, 5], [-1.98, 0.43, 0.25, 7], [-2.24, 0.31, 0.21, 8], [-2.44, 0.17, 0.15, 9]]) F.ovale(x, y + dy * s, z + 0.1 * s, rx * s, ry * s, rx * 0.9 * s, 2, 0.14 * (b % 2 ? 1 : -1), 0.03 * s, RV.ciocche, 0.03 * s, 16);
  for (const [dy, rx, n] of [[-1.5, 0.46, 15], [-1.84, 0.49, 15]]) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI; F.pezzo(PZ.perla, x + Math.cos(a) * rx * s, y + dy * s + Math.sin(a) * 0.08 * s, z + 0.1 * s + Math.sin(a) * rx * s, 0.066 * s, 0.066 * s, 0.066 * s, 0, 6); }
  F.gruppo(3);   // la falce di luna
  const lu = []; for (let i = 0; i <= 16; i++) { const a = lerp(-0.25, Math.PI + 0.25, i / 16) + 0.35; lu.push([x + 0.66 * s + Math.cos(a) * 0.34 * s, y - 1.98 * s + Math.sin(a) * 0.34 * s, z + 0.55 * s, 0.002 * s + 0.095 * s * Math.pow(Math.sin(i / 16 * Math.PI), 0.9)]); } F.fila(lu, 7, 0.003);
}
// le ciocche lunghe: partono dietro la testa; fn(u, i) dà i punti
function ciocche(F, n, fn, pezzi = 9) { F.gruppo(2); for (let i = 0; i < n; i++) F.fila(figCurva(fn(n > 1 ? i / (n - 1) : 0, i), pezzi), 2, 0.006, RV.ciocche, 0.0045, 5); F.gruppo(0); }
// il cobra attorno al collo, con il cappuccio aperto
function cobra(F, punti, t, r, testa) {
  F.gruppo(4); F.fila(figCurva(punti, 30), 5, 0.005, RV.anelli, r * 0.14, 15); const [x, y, z] = testa, o = Math.sin(t * 1.3) * 0.1;
  F.ovale(x, y + r * 1.4, z, r * 2.5, r * 3.1, r * 0.8, 5, o, r * 0.8, RV.anelli, r * 0.1, 26); F.ovale(x + o * r, y - r * 1.5, z + r * 0.9, r * 1.15, r * 1.5, r, 5, o, r * 0.6); for (const l of [-1, 1]) { F.perla(x + o * r + l * r * 0.62, y - r * 1.5, z + r * 1.65, r * 0.26, 15); F.pezzo(PZ.anello, x + l * r * 1.05, y + r * 1.1, z + r * 0.85, r * 0.6, r * 0.75, r * 0.2, 0, 1); }
  F.gruppo(0);
}
function strisce(F, x, y, a, l, q, da, n2) { const z = F.z(x, y, da, n2); if (z > -5) F.pezzo(PZ.petalo, x, y, z, q, l, 0.012, a, 4); }
function shiva(F, P) {
  const t = P.t, re = Math.sin(t * 0.8) * 0.007, r0 = F.n;
  // la roccia con la neve, la pelle di tigre
  F.gruppo(5); F.ovale(0, 1.16, -0.05, 1.2, 0.24, 0.6, 13, 0, 0.08, RV.roccia, 0.09, 3.2); F.ovale(-0.75, 1.24, 0.12, 0.62, 0.2, 0.4, 13, 0.12, 0.06, RV.roccia, 0.09, 3.2); F.ovale(0.8, 1.26, 0.1, 0.64, 0.2, 0.4, 13, -0.14, 0.06, RV.roccia, 0.09, 3.2); F.ovale(0.1, 1.34, 0.2, 0.7, 0.16, 0.4, 13, 0.05, 0.06, RV.roccia, 0.09, 3.2); F.ovale(-1.0, 1.1, 0.05, 0.3, 0.06, 0.25, 14, 0.12, 0.05, RV.pietra, 0.02, 9); F.ovale(1.02, 1.12, 0.05, 0.32, 0.06, 0.25, 14, -0.12, 0.05, RV.pietra, 0.02, 9);
  F.gruppo(6); const t0 = F.n; F.ovale(0, 0.96, 0.2, 0.98, 0.12, 0.5, 3, 0, 0.05, RV.ciocche, 0.004, 60); for (let i = 0; i < 15; i++) { const x = -0.86 + i * 0.123; strisce(F, x, 0.985 + 0.02 * (i % 2), 0.15 * Math.sin(i * 3), 0.07, 0.016, t0, F.n); }
  F.gruppo(0); const b0 = F.n;   // il corpo
  F.ovale(0, -0.08 - re, 0, 0.27, 0.27, 0.17, 0, 0, 0.09); F.ovale(-0.125, -0.15 - re, 0.1, 0.145, 0.105, 0.085, 0, 0.12, 0.07); F.ovale(0.125, -0.15 - re, 0.1, 0.145, 0.105, 0.085, 0, -0.12, 0.07); F.ovale(0, 0.2, 0.02, 0.2, 0.26, 0.15, 0, 0, 0.1); F.ovale(0, 0.48, 0.04, 0.25, 0.2, 0.2, 0, 0, 0.09);
  for (const m of [-1, 1]) for (let r = 0; r < 3; r++) F.ovale(m * 0.055, 0.08 + r * 0.1, 0.128, 0.06, 0.05, 0.034, 0, 0, 0.07);
  F.arto(-0.3, -0.26 - re, 0, 0.115, 0.3, -0.26 - re, 0, 0.115, 0, 0.08); F.arto(0, -0.5, 0, 0.083, 0, -0.28, 0.02, 0.1, P.gola > 0.02 ? 16 : 0, 0.06);
  for (const m of [-1, 1]) F.arto(m * 0.03, -0.34, 0.09, 0.018, m * 0.26, -0.33, 0.06, 0.02, 0, 0.04);   // le clavicole
  const c1 = F.n;
  for (const m of [-1, 1]) { F.arto(m * 0.2, 0.68, 0.06, 0.165, m * 0.7, 0.8, 0.22, 0.12, 0, 0.06); F.ovale(m * 0.71, 0.8, 0.24, 0.115, 0.1, 0.11, 0, 0, 0.05); F.arto(m * 0.68, 0.82, 0.26, 0.1, m * -0.1, m > 0 ? 0.77 : 0.83, m > 0 ? 0.5 : 0.42, 0.06, 0, 0.04); const x = m * -0.2, y = m > 0 ? 0.755 : 0.83, z = m > 0 ? 0.52 : 0.44; F.arto(x + m * 0.08, y, z, 0.058, x - m * 0.12, y - 0.005, z + 0.01, 0.042, 0, 0.03); for (let i = 0; i < 4; i++) F.arto(x - m * 0.12, y - 0.028 + i * 0.02, z + 0.02, 0.019, x - m * (0.175 - i * 0.01), y - 0.028 + i * 0.021, z + 0.025, 0.015, 0, 0.006); figBracciale(F, [x + m * 0.2, y + 0.01, z - 0.02], [x, y, z], 0.3, 0.068, 6, 6, 0.3); }
  F.gruppo(6); const t1 = F.n; F.ovale(0, 0.63, 0.1, 0.34, 0.13, 0.26, 3, 0, 0.03, RV.ciocche, 0.004, 40); for (let i = 0; i < 11; i++) strisce(F, -0.28 + i * 0.056, 0.62 + 0.025 * Math.sin(i * 2.3), 0.3 * Math.sin(i * 1.7), 0.06, 0.013, t1, F.n);
  F.gruppo(0);
  // le braccia: i gomiti larghi, le mani in grembo una nell'altra
  for (const m of [-1, 1]) { const S = [m * 0.345, -0.22 - re, 0.0], G = [m * 0.47, 0.2, 0.06], W = [m * 0.17, 0.5 + re, 0.4]; F.ovale(m * 0.35, -0.22 - re, 0.01, 0.12, 0.13, 0.12, 0, 0, 0.06); F.arto(...S, 0.098, ...G, 0.076, 0, 0.05); F.ovale(m * 0.395, -0.03, 0.05, 0.07, 0.12, 0.075, 0, m * -0.25, 0.05); F.arto(...G, 0.076, ...W, 0.05, 0, 0.04); figBracciale(F, S, G, 0.42, 0.098, 6, 6, 0.22); figBracciale(F, G, W, 0.86, 0.056, 6, 6, 0.32); figMano(F, W[0], W[1] + (m > 0 ? 0 : 0.035), W[2] + (m > 0 ? 0.06 : 0.03), 0.105, m > 0 ? Math.PI - 0.1 : 0.1, 0.9, 0, m > 0 ? -1 : 1, 0);
    for (let r = 0; r < 3; r++) for (let i = -4; i <= 4; i++) { const a = Math.atan2(G[1] - S[1], G[0] - S[0]), c = figTra(S, G, 0.6 + r * 0.07), x = c[0] - Math.sin(a) * i * 0.017, y = c[1] + Math.cos(a) * i * 0.017, z = F.z(x, y, c1, F.n); if (z > -5) F.pezzo(PZ.perla, x, y, z + 0.002, 0.009, 0.009, 0.004, 0, 8); } }
  for (let r = 0; r < 3; r++) for (let i = -8; i <= 8; i++) { const x = i * 0.013, y = 0.02 + r * 0.03, z = F.z(x, y, b0, c1); F.pezzo(PZ.perla, x, y, z + 0.002, 0.009, 0.007, 0.004, 0, 8); }
  // la testa, le ciocche sulle spalle mosse dal vento
  shivaTesta(F, 0, -0.76, 0.02, 0.185, P);
  const ve = P.vento ?? 1;
  for (const m of [-1, 1]) ciocche(F, 7, (u, i) => { const o = k => Math.sin(t * 1.1 + i * 0.9 + k * 1.2 + m) * 0.022 * k * ve; return [[m * 0.12, -0.92, -0.08, 0.03], [m * (0.2 + 0.03 * u), -0.7, -0.04 - 0.05 * u, 0.034], [m * (0.21 + 0.13 * u) + o(1), -0.44, -0.02 + 0.06 * (1 - u), 0.032], [m * (0.21 + 0.27 * u) + o(2), -0.2, 0.15 * (1 - u) - 0.05, 0.028], [m * (0.2 + 0.36 * u) + o(3), 0.06 + 0.14 * u, 0.19 * (1 - u) - 0.06, 0.021], [m * (0.25 + 0.4 * u) + o(4), 0.22 + 0.2 * u, 0.2 * (1 - u) - 0.06, 0.006]]; }, 10);
  // collane di semi di rudraksha e il cobra
  for (const [g, n, q] of [[0.2, 30, 0.018], [0.4, 46, 0.021]]) figCollana(F, -0.17, -0.34, 0.17, -0.34, g, n, (x, y, z, i) => F.pezzo(PZ.fiore, x, y, z + 0.01, q, q, q * 0.9, i * 2, 6, i), c1);
  { const p = [0, 0.07]; F.pezzo(PZ.gemma, p[0], p[1] + 0.015, F.z(0, 0.08, b0, c1) + 0.02, 0.026, 0.034, 0.02, 0, 15); }
  const o = Math.sin(t * 1.3) * 0.02; cobra(F, [[-0.06, -0.4, -0.16, 0.02], [-0.17, -0.42, -0.02, 0.036], [-0.14, -0.33, 0.13, 0.04], [0.02, -0.29, 0.2, 0.042], [0.17, -0.34, 0.15, 0.042], [0.25, -0.42, 0.1, 0.04], [0.31 + o, -0.5, 0.15, 0.038], [0.33 + o * 1.5, -0.6, 0.17, 0.034]], t, 0.034, [0.335 + o * 2, -0.66, 0.18]);
  // il tridente e il tamburo a clessidra
  const T = -1.0; F.gruppo(7); F.arto(T, 1.2, 0.02, 0.02, T, -0.95, 0.02, 0.018, 1, 0.004); F.arto(T, -0.95, 0.02, 0.028, T, -1.3, 0.02, 0.03, 1, 0.02); F.arto(T, -1.3, 0.02, 0.03, T, -1.46, 0.02, 0.002, 1, 0.01);
  for (const m of [-1, 1]) F.fila(figCurva([[T, -0.93, 0.02, 0.024], [T + m * 0.12, -0.95, 0.02, 0.026], [T + m * 0.17, -1.08, 0.02, 0.026], [T + m * 0.13, -1.22, 0.02, 0.026], [T + m * 0.17, -1.38, 0.02, 0.003]], 22), 1, 0.003); F.perla(T, -0.95, 0.05, 0.035, 15);
  const du = Math.sin(t * 5) * 0.03 * (P.tamburo || 0); F.arto(T - 0.11, -0.66 + du, 0.1, 0.085, T, -0.66, 0.1, 0.03, 6, 0.004); F.arto(T, -0.66, 0.1, 0.03, T + 0.11, -0.66 - du, 0.1, 0.085, 6, 0.004); for (const m of [-1, 1]) { F.ovale(T + m * 0.15, -0.66 - m * du, 0.1, 0.03, 0.088, 0.088, 8, 0, 0.003); } F.pezzo(PZ.anello, T, -0.66, 0.12, 0.035, 0.05, 0.03, 0, 1);
  F.gruppo(8); F.fila(figCurva([[T, -0.72, 0.06, 0.012], [T + 0.06, -0.5, 0.07, 0.03], [T + 0.02, -0.3 + 0.02 * Math.sin(t), 0.07, 0.035], [T + 0.06, -0.12 + 0.02 * Math.sin(t), 0.07, 0.004]], 10), 18, 0.01, RV.pieghe, 0.005, 8);
  return F;
}
// ---------------- Nataraja ----------------
// le pose della danza: anca sx e dx, ginocchia, caviglie, spostamento del busto, gomiti e polsi delle quattro braccia
const NAT_POSE = [
  { b: [0, 0, 0.02], gA: [-0.33, 0.5, 0.26], cA: [-0.04, 0.92, 0.1], gR: [-0.03, 0.19, 0.46], cR: [-0.47, 0.36, 0.5], e: [[-0.62, -0.4, 0], [0.62, -0.4, 0], [-0.48, -0.06, 0.22], [0.2, -0.16, 0.36]], p: [[-0.82, -0.78, 0.1], [0.82, -0.78, 0.1], [-0.43, -0.36, 0.42], [-0.2, -0.04, 0.5]] },
  { b: [0.05, 0.03, -0.08], gA: [-0.22, 0.52, 0.28], cA: [-0.02, 0.92, 0.1], gR: [0.44, 0.22, 0.3], cR: [0.66, 0.56, 0.36], e: [[-0.58, -0.52, 0], [0.66, -0.3, 0], [-0.52, -0.14, 0.18], [0.48, -0.1, 0.24]], p: [[-0.62, -0.92, 0.12], [0.96, -0.6, 0.1], [-0.4, -0.44, 0.4], [0.6, 0.12, 0.44]] },
  { b: [-0.05, 0.05, 0.1], gA: [-0.4, 0.48, 0.22], cA: [-0.06, 0.92, 0.1], gR: [0.26, 0.06, 0.46], cR: [0.1, 0.42, 0.56], e: [[-0.68, -0.28, 0], [0.56, -0.54, 0], [-0.5, -0.2, 0.2], [0.42, -0.18, 0.28]], p: [[-0.98, -0.58, 0.1], [0.62, -0.94, 0.12], [-0.58, -0.5, 0.36], [0.2, -0.3, 0.5]] },
];
const natMischia = (A, B, k) => { const m = (a, b) => Array.isArray(a) ? a.map((v, i) => m(v, b[i])) : lerp(a, b, k), o = {}; for (const c in A) o[c] = m(A[c], B[c]); return o; };
function nataraja(F, P) {
  const t = P.t, d = P.danza, n = NAT_POSE.length, u = P.tempo % n, i0 = Math.floor(u), D = natMischia(NAT_POSE[0], natMischia(NAT_POSE[i0], NAT_POSE[(i0 + 1) % n], liscio(clamp((u - i0) * 1.5 - 0.25, 0, 1))), d), bx = D.b[0], by = D.b[1] + 0.02 * Math.sin(t * 4) * d, in_ = D.b[2];
  // il cerchio di fuoco
  F.gruppo(5); P.fiamme.length = 0; const R = 1.3, N = 44; for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU; if (Math.sin(a) > 0.86 && Math.sin(b) > 0.86) continue; F.arto(Math.cos(a) * R, -0.1 + Math.sin(a) * R, -0.22, 0.032, Math.cos(b) * R, -0.1 + Math.sin(b) * R, -0.22, 0.032, 1, 0.003); }
  for (let i = 0; i < 38; i++) { const a = -Math.PI / 2 + (i + 0.5 - 19) / 38 * TAU * 0.84, f = P.fuoco * (0.85 + 0.25 * Math.sin(t * 7 + i * 2.1) + 0.55 * P.v[i % 24]); P.fiamme.push([Math.cos(a) * R, -0.1 + Math.sin(a) * R, a, 0.3 * f, i]); F.perla(Math.cos(a) * R, -0.1 + Math.sin(a) * R, -0.185, 0.022, i % 2 ? 15 : 20); }
  // il loto e il nano dell'ignoranza, sotto il piede
  figLoto(F, 0, 1.22, 0, 0.5, 0.3, 18, 1, 29, 30, 2, 0.17); F.ovale(0, 1.14, 0, 0.5, 0.07, 0.3, 1, 0, 0.01); F.gruppo(6);
  F.ovale(0.02, 1.03, 0.08, 0.26, 0.095, 0.14, 19, 0.04, 0.05); F.ovale(-0.32, 1.0 + 0.01 * Math.sin(t * 3), 0.14, 0.1, 0.095, 0.1, 19, 0, 0.03); F.ovale(-0.31, 0.93, 0.1, 0.11, 0.055, 0.1, 2, 0, 0.02, RV.riccioli, 0.02, 6); for (const l of [-1, 1]) F.perla(-0.33 + l * 0.035, 0.99, 0.235, 0.014, 12); F.arto(-0.16, 1.05, 0.16, 0.045, -0.3, 1.1, 0.24, 0.032, 19, 0.03); F.arto(0.24, 1.03, 0.1, 0.075, 0.46, 0.98, 0.16, 0.05, 19, 0.04); F.arto(0.46, 0.98, 0.16, 0.05, 0.6, 1.09, 0.16, 0.035, 19, 0.02);
  F.gruppo(0); const dopo = F.n, dopoP = F.m;   // gambe
  const aS = [-0.11 + bx * 0.5, 0.14 + by, 0], aR = [0.11 + bx * 0.5, 0.14 + by, 0.02], cav = F.n;
  F.arto(...aS, 0.125, ...D.gA, 0.085, 0, 0.06); F.ovale(...D.gA, 0.08, 0.08, 0.085, 0, 0, 0.04); F.arto(...D.gA, 0.08, ...D.cA, 0.044, 0, 0.04); F.arto(D.cA[0], D.cA[1], D.cA[2] + 0.02, 0.046, D.cA[0] - 0.15, D.cA[1] + 0.035, D.cA[2] + 0.12, 0.034, 0, 0.03);
  F.arto(...aR, 0.125, ...D.gR, 0.085, 0, 0.06); F.arto(...D.gR, 0.082, ...D.cR, 0.044, 0, 0.04); { const a = Math.atan2(D.cR[1] - D.gR[1], D.cR[0] - D.gR[0]) + (D.cR[0] < D.gR[0] ? -0.5 : 0.5) * -1; F.arto(D.cR[0], D.cR[1], D.cR[2], 0.046, D.cR[0] + Math.cos(a) * 0.15, D.cR[1] + Math.sin(a) * 0.15, D.cR[2] + 0.04, 0.03, 0, 0.03); }
  figBracciale(F, D.gA, D.cA, 0.88, 0.052, 1, 15, 0.35); figBracciale(F, D.gR, D.cR, 0.88, 0.052, 1, 15, 0.35);
  // busto
  const Z = y => bx * lerp(1, 0.2, clamp((y + 0.4) / 0.6, 0, 1)) - in_ * (y - 0.1), b0 = F.n;
  F.gruppo(1); F.ovale(Z(0.1), 0.1 + by, 0, 0.2, 0.15, 0.15, 3, in_, 0.05, RV.ciocche, 0.003, 40); for (let i = 0; i < 8; i++) strisce(F, Z(0.1) - 0.14 + i * 0.04, 0.12 + by, 0.3 * Math.sin(i * 2), 0.06, 0.012, b0, F.n);
  F.gruppo(0); F.ovale(Z(-0.1), -0.08 + by, 0, 0.168, 0.21, 0.12, 0, in_, 0.09); F.ovale(Z(-0.33), -0.33 + by, 0, 0.23, 0.2, 0.15, 0, in_, 0.09); for (const m of [-1, 1]) F.ovale(Z(-0.38) + m * 0.1, -0.38 + by, 0.085, 0.115, 0.085, 0.075, 0, m * -0.12 + in_, 0.06); F.arto(Z(-0.46) - 0.24, -0.46 + by, 0, 0.09, Z(-0.46) + 0.24, -0.46 + by, 0, 0.09, 0, 0.07); F.arto(Z(-0.5), -0.5 + by, 0.01, 0.075, Z(-0.66), -0.66 + by, 0.01, 0.066, 0, 0.05); const c1 = F.n;
  // braccia: dietro con tamburo e fuoco, davanti la mano che protegge e quella che indica il piede
  const sp = [[-0.25, -0.46, -0.06], [0.25, -0.46, -0.06], [-0.26, -0.45, 0.03], [0.26, -0.45, 0.03]];
  D.e.forEach((e, i) => { const S = [Z(-0.46) + sp[i][0], sp[i][1] + by, sp[i][2]], E = [e[0] + bx, e[1] + by, e[2]], W = [D.p[i][0] + bx, D.p[i][1] + by, D.p[i][2]]; F.arto(...S, 0.08, ...E, 0.06, 0, 0.05); F.arto(...E, 0.06, ...W, 0.04, 0, 0.035); figBracciale(F, S, E, 0.5, 0.072, 1, 15, 0.24); figBracciale(F, E, W, 0.88, 0.046, 1, 20, 0.34); const a = Math.atan2(W[1] - E[1], W[0] - E[0]); figMano(F, ...W, 0.088, i === 2 ? -Math.PI / 2 : i === 3 ? a + 0.6 : a, i < 2 ? 0.25 : 1, 0, i % 2 ? -1 : 1, 0);
    if (i === 0) { F.gruppo(7); const x = W[0] - 0.02, y = W[1] - 0.09, z = W[2] + 0.09, q = 0.35 * Math.sin(t * 9) * d; F.arto(x - 0.1 * Math.cos(q), y - 0.1 * Math.sin(q), z, 0.07, x, y, z, 0.024, 6, 0.004); F.arto(x, y, z, 0.024, x + 0.1 * Math.cos(q), y + 0.1 * Math.sin(q), z, 0.07, 6, 0.004); for (const m of [-1, 1]) F.ovale(x + m * 0.135 * Math.cos(q), y + m * 0.135 * Math.sin(q), z, 0.024, 0.073, 0.073, 8, q, 0.003); F.gruppo(0); }
    if (i === 1) P.mano = [W[0], W[1] - 0.1, W[2]]; });
  // testa e capelli che volano con la danza
  const hx = Z(-0.9), hy = -0.87 + by, v = P.giro; shivaTesta(F, hx, hy, 0.05, 0.135, { t, occhi: P.occhi, terzo: P.terzo });
  for (const m of [-1, 1]) ciocche(F, 12, (w, i) => { const a = lerp(-0.7, 0.75, w), l = 0.62 + 0.18 * Math.sin(i * 2.4), o = k => (0.035 * Math.sin(t * 3 + i + k * 1.3) - v * 0.045 * m * k) * k * 0.45; return [0, 1, 2, 3, 4, 5].map(k => { const q = k / 5; return [hx + m * (0.1 + Math.cos(a * q * 1.15) * l * q), hy - 0.06 + Math.sin(a) * l * q * 0.9 + o(k) + 0.1 * q * q, -0.05 - 0.02 * i / 9, lerp(0.026, 0.005, q)]; }); }, 10);
  // collane, cintura, cobra al fianco
  for (const [g, k, q, mt] of [[0.1, 20, 0.013, 1], [0.2, 30, 0.015, 6]]) figCollana(F, hx - 0.12, -0.56 + by, hx + 0.12, -0.56 + by, g, k, (x, y, z, i) => F.perla(x, y, z + 0.008, q, i % 5 === 2 ? 15 : mt), c1);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) { const x = Z(0.05) + lerp(-0.19, 0.19, i / 23), y = 0.02 + r * 0.03 + by + 0.02 * Math.cos((i / 23 - 0.5) * 3), z = F.z(x, y, b0, c1); if (z > -5) F.perla(x, y, z + 0.006, r ? 0.009 : 0.014, i % 4 === 1 ? 15 : 1); }
  F.gruppo(8); F.fila(figCurva([[Z(0.1) + 0.16, 0.05 + by, 0.1, 0.02], [Z(0.1) + 0.32 + v * 0.08, 0.04 + by, 0.02, 0.03], [Z(0.1) + 0.5 + v * 0.14, -0.04 + by + 0.04 * Math.sin(t * 4), -0.02, 0.025], [Z(0.1) + 0.66 + v * 0.16, 0.04 + by + 0.06 * Math.sin(t * 4 - 1), -0.02, 0.004]], 14), 18, 0.01, RV.pieghe, 0.005, 9);
  F.gira(P.volta || 0, 0, 0, dopo, dopoP); if (P.mano) { const c = Math.cos(P.volta || 0), n = Math.sin(P.volta || 0); P.mano[0] = P.mano[0] * c + P.mano[2] * n; }
  return F;
}

// una lingua di fuoco fatta di luce: base in (x, y), verso l'angolo a, lunga l, larga q
function linguaFuoco(g, x, y, a, l, q, h, t, forza) {
  const co = Math.cos(a), si = Math.sin(a), o = Math.sin(t) * 0.22, P = (u, v) => [x + co * u * l - si * v * q, y + si * u * l + co * v * q];
  for (const [k, hh, li, al] of [[1, h, 50, 0.5], [0.68, h + 20, 58, 0.6], [0.4, h + 36, 78, 0.8]]) { const p = new Path2D(), K = (u, v) => P(u * k, v * k); p.moveTo(...K(0, 0)); p.bezierCurveTo(...K(0.1, -1.1), ...K(0.5, -0.8 + o), ...K(0.62, -0.15 + o)); p.quadraticCurveTo(...K(0.8, 0.3 + o), ...K(1, o * 2.4)); p.bezierCurveTo(...K(0.85, 0.9 + o), ...K(0.2, 1.2), ...K(0, 0)); g.fillStyle = hsl(hh, 100, li, al * forza); g.fill(p); }
}
let kailashFatto = null;
function kailash() {   // il monte: roccia scura e neve che si compenetrano, scolpiti una volta
  if (kailashFatto) return kailashFatto; const F = new Figura().vuota(), M = [staMat(232, 34, 24, 0.15, 0.3), staMat(214, 40, 84, 0, 0.45)];
  for (const [g, f, a] of [[0, 2.6, 0.26], [1, 3.4, 0.3]]) { F.gruppo(g); const z = g ? -0.1 : 0; F.arto(0.02, -0.98, z, 0.1, -0.1, 1.5, z, 1.35, g, 0.15, RV.roccia, a, f); F.arto(0.02, -0.9, z + 0.05, 0.1, 0.95, 1.2, z + 0.2, 0.6, g, 0.2, RV.roccia, a, f); F.arto(-0.02, -0.9, z + 0.05, 0.1, -1.1, 1.2, z + 0.15, 0.6, g, 0.2, RV.roccia, a, f); for (const [x, y, r] of [[-2.1, 0.5, 0.5], [2.05, 0.42, 0.55], [-3.1, 0.75, 0.6], [3.0, 0.72, 0.6], [1.45, 0.75, 0.4], [-1.5, 0.8, 0.4]]) F.arto(x, y - 0.2, z - 0.3, 0.06, x + 0.06, 1.7, z - 0.3, r + 0.5, g, 0.12, RV.roccia, a * 0.8, f); }
  return kailashFatto = statuaTela(F, { box: [-3.4, -1.3, 6.8, 2.3], mat: M, luce: [0.75, -0.6, 0.35], luceC: [1.5, 2.1, 3.4], lato1: [-1, -0.3, 0], lato1C: [1.2, 0.2, 1.6], lato2C: [0.2, 1.2, 1.8], cielo: [0.08, 0.1, 0.3], terra: [0.12, 0.03, 0.2] }, 260);
}
const SHI_CAMERA = [[0, 0, -0.25, 0.8], [12, 0, -0.2, 0.86], [17, 0, -0.1, 0.95], [26, 0, -0.45, 1.55], [30, 0, -0.1, 0.88], [41, 0, -0.1, 0.92], [46, 0, -0.5, 1.7], [54, 0, -0.48, 1.8], [58, 0, -0.78, 2.5], [67, 0, -0.86, 3.3], [68.2, 0, -0.05, 0.98], [76, 0, -0.05, 0.94], [80, 0, -0.06, 1.04], [85, 0, -0.05, 0.94], [101, 0, -0.05, 0.94]];
scena({
  id: 'shiva', nome: 'Shiva', tema: 'Dèi e re antichi', foto: 79,
  storia: [['Il monte Kailash', 12], ["L'asceta", 15], ['Il Gange tra i capelli', 14], ['Il veleno e la gola blu', 14], ['Il terzo occhio', 13], ['Nataraja, la danza cosmica', 20], ['La colonna di luce', 13]],
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A * 1.15), t = s.ts, w = Math.max(1, A / 700), bat = s.colpo;
    if (!st.F) { st.F = new Figura(); st.M = SHI_MAT(); st.fi = []; const R = Math.min(700, Math.max(200, U * 0.6)); st.r = ruotaTela(R, [[0.16, 0.3, 12, 'fiamme', 15], [0.32, 0.42, 30, 'riccioli', 190], [0.44, 0.62, 24, 'petali', 265], [0.64, 0.68, 80, 'punti', 45], [0.7, 0.98, 60, 'raggi', 200]]); }
    const [cx, cy, zo] = ripresa(SHI_CAMERA, t), sc = U * 0.335 * zo, ox = L / 2 - cx * sc, oy = A * 0.5 - cy * sc, X = v => ox + v * sc, Y = v => oy + v * sc;
    const danza = t > 68, vel = tratto(t, 41.5, 56, 2), gan = tratto(t, 27.5, 43, 2), ter = fra(t, 58.5, 61.5), lampo = fra(t, 65.5, 68) * (1 - fra(t, 68, 70.5)), col = fra(t, 88, 93);
    cieloStelle(g, L, A, s, danza ? '#0a0210' : '#03031a', danza ? '#2a0616' : vel > 0.02 ? '#0a1426' : '#171046', 170);
    if (!danza || t > 92) {   // la via lattea, la luna, il monte e il lago che lo riflette
      const no = danza ? fra(t, 92, 98) : 1, z = 1 + (zo - 0.86) * 0.22, mx = L / 2, my = A * (0.6 - cy * 0.04), q = U * 0.29 * z; g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 60; i++) { const u = i / 59, x = L * u, y = A * (0.42 - 0.34 * u + 0.1 * Math.sin(u * 5)) + (hash(i) - 0.5) * A * 0.14; luce(g, x, y, U * (0.06 + 0.12 * hash(i * 3)), [225, 275, 320][i % 3], 0.1 * no * (1 + s.medi)); }
      const lx = L * 0.8, ly = A * lerp(0.36, 0.17, fra(t, 0, 12)); luce(g, lx, ly, U * 0.22, 200, 0.45 * no); g.globalCompositeOperation = 'source-over';
      const K = kailash(); g.globalAlpha = no; g.drawImage(K, mx - 3.4 * q, my - 1.3 * q, 6.8 * q, 2.3 * q); const ho = my + 0.97 * q; g.save(); g.beginPath(); g.rect(0, ho, L, A); g.clip(); g.fillStyle = '#05061c'; g.fillRect(0, ho, L, A - ho); g.translate(0, ho * 2); g.scale(1, -1); g.globalAlpha = 0.4 * no; g.drawImage(K, mx - 3.4 * q, my - 1.3 * q, 6.8 * q, 2.3 * q); g.restore(); g.globalAlpha = 1; acquaSacra(g, L, A, s, ho, 200, 255, 0.8 * no);
      g.save(); g.globalAlpha = no; g.fillStyle = '#f4f0ff'; g.beginPath(); const lr = U * 0.045; g.arc(lx, ly, lr, -0.45, Math.PI - 0.15, false); g.bezierCurveTo(lx - lr * 0.62, ly + lr * 0.78, lx + lr * 0.72, ly + lr * 0.72, lx + lr * 0.9, ly - lr * 0.435); g.fill(); g.restore();
      for (let k = 0; k < 4; k++) { const y = my + q * (0.25 + k * 0.2), x = ((t * 0.006 * (k + 1) + k * 0.37) % 1.4 - 0.2) * L, sf = g.createRadialGradient(x, y, 0, x, y, U * 0.6); sf.addColorStop(0, hsl(240, 60, 70, 0.13 * no)); sf.addColorStop(1, hsl(240, 60, 60, 0)); g.save(); g.translate(0, y); g.scale(1, 0.16); g.translate(0, -y); g.fillStyle = sf; g.fillRect(x - U * 0.6, y - U * 0.6, U * 1.2, U * 1.2); g.restore(); }
    }
    const F = st.F.vuota(), M = st.M, base = { punti: 9e5, qualita: 1, x: ox, y: oy, sc, mat: M, luce: [0.5, -0.8, 0.45], luceC: [2.3, 2.5, 3.1], lato1C: [0.1, 2.2 + s.medi, 3.3 + s.medi * 2], lato2C: [3.0 + s.bassi * 2, 0.3, 2.6], cielo: [0.11, 0.14, 0.4], terra: [0.16, 0.05, 0.2] };
    g.globalCompositeOperation = 'lighter';
    if (!danza) {
      const ap = fra(t, 12.5, 20), oc = ter * 0.9; luce(g, X(0), Y(-0.6), sc * 1.5, 215, 0.35 * ap); girata(g, st.r, X(0), Y(-0.78), sc * (0.9 + 0.03 * bat), t * 0.05, ap * (0.2 + 0.3 * s.medi + ter * 0.5));
      if (gan > 0.01) { const p = [new Path2D(), new Path2D(), new Path2D()]; for (let i = 0; i < 46; i++) { const l = i % 2 ? 1 : -1, u = hash(i * 3.3), x0 = 0.02 * l, y0 = -1.24, xe = l * (0.42 + u * 0.95), top = 0.16 + 0.22 * hash(i), k0 = fra(t, 28 + u, 32 + u * 2); for (let k = 0; k <= 22 * k0; k++) { const v = k / 22, x = lerp(x0, xe, Math.pow(v, 0.6)) + 0.012 * Math.sin(v * 16 - t * 7 + i), y = y0 - top * 4 * v * (1 - v) * (1 - v) + 2.5 * v * v; k ? p[i % 3].lineTo(X(x), Y(y)) : p[i % 3].moveTo(X(x), Y(y)); } } p.forEach((q, i) => neon(g, q, hsl([190, 205, 178][i], 100, 72), w * 1.3, gan * 0.5)); }
      g.globalCompositeOperation = 'source-over';
      if (t > 12) {
        shiva(F, { t, occhi: oc, terzo: ter, gola: vel, tamburo: fra(t, 46, 50) * bat, vento: 1 + vel }); F.gira(0.17 * Math.sin(t * 0.28) * (1 - ter * 0.7)); M[16].b[3] = Math.round(vel * (0.7 + 0.5 * s.bassi + bat * 0.5) * 8) + 0.7; M[28].b[3] = Math.round((1 + ter * 2) * 8) + 0.5;
        statua(g, F, { ...base, box: [-1.65, -1.6, 3.3, 3.1], rivela: ap, rivelaC: [0.4, 0.9, 1.4], punto: ter > 0.01 ? [0, -0.87, 0.75, ter * 2.4] : [0, -0.45, 0.6, vel * 2.6], puntoC: ter > 0.01 ? [3, 1.3, 0.3] : [0.15, 0.9, 3] });
      }
      g.globalCompositeOperation = 'lighter';
      if (gan > 0.01) { for (let i = 0; i < 150; i++) { const l = i % 2 ? 1 : -1, u = hash(i * 3.3), v = (hash(i) + t * (0.2 + 0.12 * u)) % 1, x = lerp(0.02 * l, l * (0.42 + u * 0.95), Math.pow(v, 0.6)), y = -1.24 - (0.16 + 0.22 * hash(i % 46)) * 4 * v * (1 - v) * (1 - v) + 2.5 * v * v; luce(g, X(x), Y(y), sc * 0.018 * (1 + s.alti), 190, gan * fra(t, 28.5, 33) * 0.9); } luce(g, X(0), Y(-1.24), sc * 0.3 * (1 + bat * 0.3), 190, gan * 0.6); }
      if (vel > 0.01) {   // il veleno dell'oceano: nastri che salgono a spirale ed entrano nella gola
        for (let j = 0; j < 9; j++) { const p = new Path2D(); for (let k = 0; k <= 60; k++) { const v = k / 60, e = fra(t, 42 + j * 0.25, 47 + j * 0.3), a = j / 9 * TAU + v * 5 - t * 0.9, r = (1 - v) * (1 - v) * 1.5 + 0.02, x = Math.cos(a) * r, y = lerp(0.95, -0.44, Math.pow(v, 0.8)) + Math.sin(a) * r * 0.22; if (v > e) break; k ? p.lineTo(X(x), Y(y)) : p.moveTo(X(x), Y(y)); } neon(g, p, hsl([128, 285, 160][j % 3], 100, 52), w * (2 + 2 * s.bassi), vel * 0.75 * (1 - fra(t, 51.5, 55)), false); }
        for (let i = 0; i < 4; i++) { const u = (t * 0.45 + i / 4) % 1, p = new Path2D(); p.ellipse(X(0), Y(-0.44), sc * u * 0.9, sc * u * 0.5, 0, 0, TAU); neon(g, p, hsl(205, 100, 62), w * 1.5, (1 - u) * fra(t, 48, 51) * vel * 0.9, false); } luce(g, X(0), Y(-0.43), sc * 0.34, 205, vel * fra(t, 46, 50) * (0.5 + bat * 0.4));
      }
      if (ter > 0.01) {   // lo sguardo di fuoco
        const x = X(0.08 * Math.sin(t * 0.28) * 0.3), y = Y(-0.865), p = new Path2D(), n = 72; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.07, r0 = sc * 0.09, r1 = sc * (0.16 + ter * (0.25 + 1.2 * s.v[i % 40] * (1 + bat)) + lampo * 2.5); p.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); p.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); } neon(g, p, hsl(22 + 20 * Math.sin(t), 100, 60), w * 1.6, ter * 0.6, false);
        for (let i = 0; i < 9; i++) { const u = (t * 0.35 + i / 9) % 1, q = new Path2D(); poligono(q, x, y, sc * u * u * 2.4, i % 2 ? 3 : 6, t * 0.3 * (i % 2 ? 1 : -1) + i); neon(g, q, hsl(20 + i * 38 + t * 30, 100, 60), w * 1.5, Math.sin(u * Math.PI) * ter * 0.8, false); }
        luce(g, x, y, sc * (0.22 + lampo * 0.9), 30, ter * (1 - lampo * 0.35)); }
    } else {
      const fu = fra(t, 68, 73) * (1 - col), dz = fra(t, 70, 73) * (1 - fra(t, 85.5, 88)), tempo = (t - 70) * 0.42, P = { t, danza: dz, tempo: Math.max(0, tempo), fuoco: fu, fiamme: st.fi, v: s.v, colpo: bat, giro: Math.sin(t * 2.6) * dz, volta: 0.42 * Math.sin(t * 0.9) * dz, occhi: 0.85, terzo: 1 - col };
      nataraja(F, P); const via = 1 - fra(t, 89.5, 93.5);
      luce(g, X(0), Y(-0.1), sc * 2.1, 12, 0.45 * fu * (0.7 + s.bassi)); girata(g, st.r, X(0), Y(-0.1), sc * (1.22 + 0.05 * bat), -t * 0.16, 0.5 * fu * (0.4 + s.medi)); girata(g, st.r, X(0), Y(-0.1), sc * 2.3, t * 0.05, 0.22 * fu);
      if (via > 0) {
        for (const [x, y, a, l, i] of st.fi) linguaFuoco(g, X(x), Y(y), a, l * sc * 1.05, sc * 0.07, 350 + 14 * Math.sin(i), t * 6 + i * 2.1, via * Math.min(1, fu * 1.4));
        for (let i = 0; i < 70; i++) { const a = hash(i) * TAU, u = (hash(i * 3) + t * 0.22) % 1, r = 1.3 + u * 0.8; luce(g, X(Math.cos(a + 0.3 * u) * r), Y(-0.1 + Math.sin(a + 0.3 * u) * r - u * 0.3), sc * 0.018 * (1 - u) + 1, 25, (1 - u) * fu); }
        g.globalCompositeOperation = 'source-over';
        // l'eco della danza: le pose appena passate restano nell'aria, sempre più grandi
        const ew = Math.round(L / 2.5), eh = Math.round(A / 2.5); if (!st.e || st.e[0].width !== ew) st.e = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = ew; c.height = eh; return c; });
        const [e0, e1] = st.e, h = e1.getContext('2d'); st.e.reverse(); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'copy'; h.globalAlpha = 0.86; h.filter = 'none'; h.drawImage(e0, -ew * 0.012, -eh * 0.012, ew * 1.024, eh * 1.024);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.34 * dz * via; g.drawImage(e1, 0, 0, L, A); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        M[28].b[3] = Math.round((1.5 + bat) * 8) + 0.5;
        statua(g, F, { ...base, box: [-1.45, -1.55, 2.9, 2.95], a: via, rivela: fra(t, 67.5, 71), dalCentro: true, rivelaC: [1.6, 0.7, 0.2], luceC: [2.5, 2.1, 2.2], punto: P.mano ? [P.mano[0], P.mano[1] - 0.1, P.mano[2] + 0.25, 1.6 + bat * 2] : null, puntoC: [3.2, 1.2, 0.3], lato2C: [3.8 + s.bassi * 3, 0.9, 0.4], terra: [0.42, 0.1, 0.06] });
        h.globalCompositeOperation = 'lighter'; h.globalAlpha = 0.16; h.drawImage(g.canvas, 0, 0, ew, eh);
        g.globalCompositeOperation = 'lighter'; if (P.mano) { const x = X(P.mano[0]), y = Y(P.mano[1]); for (const [dx, l] of [[-0.03, 0.2], [0.03, 0.22], [0, 0.32]]) linguaFuoco(g, x + dx * sc, y + 0.03 * sc, -Math.PI / 2, l * sc * (1 + bat * 0.4), sc * 0.06, 8, t * 7 + dx * 60, via * fu); luce(g, x, y - sc * 0.08, sc * 0.26, 28, via * fu * 0.8); }
      }
      if (col > 0) {   // la colonna di luce senza inizio e senza fine
        const la = sc * (0.05 + 0.3 * col) * (1 - 0.8 * fra(t, 97, 101)) * (1 + 0.15 * s.bassi), f = col * (1 - 0.4 * fra(t, 98, 101)); for (const [k, al, h, l] of [[6, 0.16, 265, 55], [3, 0.25, 200, 60], [1.3, 0.6, 190, 75], [0.5, 0.95, 48, 92]]) { const sf = g.createLinearGradient(ox - la * k, 0, ox + la * k, 0); sf.addColorStop(0, hsl(h, 100, l, 0)); sf.addColorStop(0.5, hsl(h, 100, l, al * f)); sf.addColorStop(1, hsl(h, 100, l, 0)); g.fillStyle = sf; g.fillRect(ox - la * k, 0, la * k * 2, A); }
        for (let i = 0; i < 16; i++) { const u = ((t * 0.12 * (i % 2 ? 1 : -1) + i / 16) % 1 + 1) % 1, p = new Path2D(); p.ellipse(ox, A * u, la * (1.6 + 1.2 * Math.sin(i * 2)), la * 0.34, 0, 0, TAU); neon(g, p, hsl(190 + i * 14, 100, 66), w * 1.3, f * 0.55 * (0.5 + s.medi), false); } for (let i = 0; i < 120; i++) { const u = (hash(i) + t * (0.1 + 0.2 * hash(i * 2))) % 1, a = i + t * 0.8; luce(g, ox + Math.cos(a) * la * (1.5 + 3 * hash(i * 7)), A * (1 - u), w * 3 * (1 + hash(i)), [48, 190, 285][i % 3], f * 0.8); }
      }
    }
    if (lampo > 0.01) { g.globalAlpha = lampo * 0.5; g.fillStyle = '#ff9a50'; g.fillRect(0, 0, L, A); g.globalAlpha = 1; }
    if (!danza || t > 95) { const n = danza ? fra(t, 95, 99) : 1; for (let i = 0; i < 90; i++) { const u = (hash(i * 2.2) + t * 0.045 * (0.6 + hash(i))) % 1; luce(g, ((hash(i * 6.1) + t * 0.008 + 0.012 * Math.sin(t * 0.8 + i)) % 1) * L, u * A, w * (1.4 + 2.6 * hash(i * 3)), 205, 0.6 * n * Math.sin(u * Math.PI)); } }
    g.globalCompositeOperation = 'source-over';
  },
});
// gli attrezzi comuni, per le altre storie di questa famiglia (babilonia.js)
window.DEI = { ruotaTela, girata, cieloStelle, acquaSacra, ripresa, fra, tratto, linguaFuoco };
})();
