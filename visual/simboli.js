// Radio Neon · visual dei simboli antichi: Cerchio delle rune, Spirali di pietra, Albero cosmico
// Dal 13/12/2026 ogni scena racconta una storia in atti (un piccolo viaggio, vedi «storia»): tutto si disegna
// in funzione di s.ts, così si può cominciare anche a metà storia. Dal 16/12/2026 gli atti sono sette (circa 97 s):
// ai cinque di prima se ne sono aggiunti due nuovi per scena (vedi «due orologi» più sotto).
'use strict';

// ---------- attrezzi dei simboli (restano in comune, come prima) ----------
// Le 24 rune del futhark antico, come segmenti in un riquadro: x da -0.5 a 0.5, y da -1 (in alto) a 1 (in basso)
const RUNE = [
  [[-0.3, -1, -0.3, 1], [-0.3, -0.3, 0.35, -0.9], [-0.3, 0.15, 0.35, -0.45]],                                   // Fehu
  [[-0.35, -1, -0.35, 1], [-0.35, -1, 0.35, -0.4], [0.35, -0.4, 0.35, 1]],                                       // Uruz
  [[-0.25, -1, -0.25, 1], [-0.25, -0.5, 0.3, 0], [0.3, 0, -0.25, 0.5]],                                          // Thurisaz
  [[-0.3, -1, -0.3, 1], [-0.3, -1, 0.3, -0.5], [-0.3, -0.4, 0.3, 0.1]],                                          // Ansuz
  [[-0.3, -1, -0.3, 1], [-0.3, -1, 0.3, -0.6], [0.3, -0.6, -0.3, -0.1], [-0.3, -0.1, 0.35, 1]],                  // Raidho
  [[0.3, -0.8, -0.3, 0], [-0.3, 0, 0.3, 0.8]],                                                                    // Kenaz
  [[-0.45, -0.9, 0.45, 0.9], [0.45, -0.9, -0.45, 0.9]],                                                           // Gebo
  [[-0.3, -1, -0.3, 1], [-0.3, -1, 0.3, -0.6], [0.3, -0.6, -0.3, -0.2]],                                         // Wunjo
  [[-0.35, -1, -0.35, 1], [0.35, -1, 0.35, 1], [-0.35, -0.3, 0.35, 0.2]],                                        // Hagalaz
  [[0, -1, 0, 1], [-0.35, -0.4, 0.35, 0.2]],                                                                      // Naudiz
  [[0, -1, 0, 1]],                                                                                                // Isaz
  [[-0.05, -0.8, -0.4, -0.35], [-0.4, -0.35, -0.05, 0.1], [0.05, -0.1, 0.4, 0.35], [0.4, 0.35, 0.05, 0.8]],       // Jera
  [[0, -1, 0, 1], [0, -1, 0.35, -0.7], [0, 1, -0.35, 0.7]],                                                       // Eihwaz
  [[-0.35, -1, -0.35, 1], [-0.35, -1, 0, -0.6], [0, -0.6, 0.35, -1], [-0.35, 1, 0, 0.6], [0, 0.6, 0.35, 1]],     // Perthro
  [[0, -1, 0, 1], [0, -0.3, -0.4, -0.9], [0, -0.3, 0.4, -0.9]],                                                   // Algiz
  [[0.3, -1, -0.3, -0.3], [-0.3, -0.3, 0.3, 0.3], [0.3, 0.3, -0.3, 1]],                                          // Sowilo
  [[0, -1, 0, 1], [0, -1, -0.4, -0.5], [0, -1, 0.4, -0.5]],                                                       // Tiwaz
  [[-0.3, -1, -0.3, 1], [-0.3, -1, 0.3, -0.5], [0.3, -0.5, -0.3, 0], [-0.3, 0, 0.3, 0.5], [0.3, 0.5, -0.3, 1]],  // Berkano
  [[-0.35, -1, -0.35, 1], [0.35, -1, 0.35, 1], [-0.35, -1, 0, -0.5], [0, -0.5, 0.35, -1]],                       // Ehwaz
  [[-0.35, -1, -0.35, 1], [0.35, -1, 0.35, 1], [-0.35, -1, 0.35, -0.2], [0.35, -1, -0.35, -0.2]],                // Mannaz
  [[-0.25, -1, -0.25, 1], [-0.25, -1, 0.3, -0.5]],                                                                // Laguz
  [[0, -0.6, 0.4, 0], [0.4, 0, 0, 0.6], [0, 0.6, -0.4, 0], [-0.4, 0, 0, -0.6]],                                   // Ingwaz
  [[-0.4, -1, -0.4, 1], [0.4, -1, 0.4, 1], [-0.4, -1, 0.4, 1], [0.4, -1, -0.4, 1]],                              // Dagaz
  [[0, -1, 0.35, -0.45], [0, -1, -0.35, -0.45], [-0.35, -0.45, 0.35, 0.65], [0.35, -0.45, -0.35, 0.65]],         // Othala
];
// fase lunare: f da 0 (nuova) a 0.5 (piena) a 1
function luna(p, x, y, m, f) {
  const k = Math.cos(f * TAU);
  p.moveTo(x, y - m);
  if (f <= 0.5) { p.arc(x, y, m, -Math.PI / 2, Math.PI / 2, false); p.ellipse(x, y, Math.abs(k) * m + 0.01, m, 0, Math.PI / 2, -Math.PI / 2, k > 0); }
  else { p.arc(x, y, m, -Math.PI / 2, Math.PI / 2, true); p.ellipse(x, y, Math.abs(k) * m + 0.01, m, 0, Math.PI / 2, -Math.PI / 2, k < 0); }
  p.closePath();
}

// incisioni rupestri: cervo, orante, sole (k è la grandezza)
function cervo(p, x, y, k) {   // incisione rupestre di un cervo
  segmenti(p, [[-0.6, -0.1, 0.45, -0.15], [0.45, -0.15, 0.5, 0.1], [0.5, 0.1, -0.55, 0.12], [-0.55, 0.12, -0.6, -0.1],
    [-0.5, 0.12, -0.55, 0.6], [-0.35, 0.12, -0.3, 0.6], [0.3, 0.11, 0.25, 0.6], [0.45, 0.1, 0.5, 0.6],
    [0.45, -0.15, 0.65, -0.45], [0.65, -0.45, 0.88, -0.38], [0.65, -0.45, 0.55, -0.88], [0.6, -0.62, 0.4, -0.75],
    [0.57, -0.78, 0.72, -0.98], [0.63, -0.55, 0.82, -0.72], [-0.6, -0.1, -0.72, -0.28]], x, y, k);
}
function orante(p, x, y, k) {   // figura umana con le braccia alzate
  cerchio(p, x, y - 0.75 * k, 0.12 * k);
  segmenti(p, [[0, -0.62, 0, 0.25], [-0.5, -0.95, -0.45, -0.4], [-0.45, -0.4, 0, -0.35], [0, -0.35, 0.45, -0.4], [0.45, -0.4, 0.5, -0.95],
    [0, 0.25, -0.32, 0.9], [0, 0.25, 0.32, 0.9]], x, y, k);
}
function soleInciso(p, x, y, k) {
  cerchio(p, x, y, 0.33 * k); cerchio(p, x, y, 0.08 * k);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; p.moveTo(x + Math.cos(a) * 0.45 * k, y + Math.sin(a) * 0.45 * k); p.lineTo(x + Math.cos(a) * 0.72 * k, y + Math.sin(a) * 0.72 * k); }
}

{   // da qui in giù i nomi restano dentro questo blocco: nessun conflitto con gli altri file dei visual
const faseLuna = luna, incidiCervo = cervo, incidiOrante = orante, incidiSole = soleInciso;
const giroAngolo = a => Math.atan2(Math.sin(a), Math.cos(a));
// neon leggero (due passate, senza l'alone più largo): per le linee fitte o molte, dove l'alone largo costa tanto e quasi non si vede
function neonLieve(g, p, col, w, forza = 1) {
  if (forza <= 0.01) return;
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
  g.globalAlpha = Math.min(1, 0.32 * forza); g.lineWidth = w * 3; g.stroke(p);
  g.globalAlpha = Math.min(1, 0.9 * forza); g.lineWidth = w; g.stroke(p);
  g.globalAlpha = 1; g.globalCompositeOperation = op;
}

// ---------- due orologi (storie a sette atti, dal 16/12/2026) ----------
// Le storie sono nate in cinque atti (~60 s) e i loro secondi stanno scritti nel codice. Per allungarle senza guastare
// gli atti di prima, ogni scena ha due orologi: «ts» è il tempo vero (non si ferma mai: è quello che muove le cose e che
// comanda gli atti nuovi) e «tv» è il tempo del racconto di allora, che cammina negli atti vecchi e resta fermo durante
// i due atti nuovi. tappe: [[secondo vero, secondo del racconto], …]; durate: gli atti di allora.
// Rende «sv»: come «s» ma con l'orologio del racconto, da dare a tra(), peso(), daAtto() per le cose degli atti vecchi.
function racconto(st, s, tappe, durate) {
  let v = st.rac;
  if (!v) { let t = 0; v = st.rac = { ts: 0, durate, inizi: durate.map(d => { const a = t; t += d; return a; }) }; }
  const n = tappe.length - 1;
  let i = 0; while (i < n - 1 && s.ts >= tappe[i + 1][0]) i++;
  const [a, ta] = tappe[i], [b, tb] = tappe[i + 1];
  v.ts = s.ts >= tappe[n][0] ? tappe[n][1] + (s.ts - tappe[n][0]) : ta + (tb - ta) * clamp((s.ts - a) / (b - a), 0, 1);
  return v;
}

// ---------- Cerchio delle rune: la storia ----------
// I   Pietre nella nebbia    cerchio di pietre erette visto da terra, nebbia e luna; il druido al centro alza il bastone
// II  Le rune si accendono   un fascio di luce, la vista sale sopra il cerchio: le pietre svaniscono, le 24 rune si accendono una per una
// III La tela del destino   (nuovo) una navetta di luce tende un filo di sette in sette rune, finché le lega tutte; un secondo filo
//                            più fine; al centro la rete del Wyrd (nove aste), dove le rune vengono lette una a una
// IV  Il giro della luna     al centro la luna passa per tutte le sue fasi, attorno l'anello delle otto lune; onde a ogni battito
// V   Il triskele danza      la luna piena diventa il triskele; le otto lune diventano piccoli triskeli che girano
// VI  Le tre rune della sorte (nuovo) il triskele si srotola in tre grandi bracci a spirale; le rune lasciano l'anello e li
//                            percorrono; tre rune entrano nei medaglioni del passato, del presente e del futuro
// VII Rune tra le stelle     le rune volano via e diventano costellazioni; il triskele resta una stella; torna la nebbia
// I secondi scritti nel codice degli atti di prima sono secondi del racconto (tv, vedi «due orologi»): RUNE_TAPPE.
const RUNE_TAPPE = [[0, 0], [13, 12], [26, 23.3], [42, 23.3], [55, 36], [68, 48], [84, 48], [97, 60]];
const RUNE_SORTE = [4, 13, 22];   // Raidho il viaggio, Perthro la sorte, Dagaz il giorno: passato, presente, futuro

// striscia di nebbia che si ripete senza giunture in orizzontale (fatta una volta sola)
function telaNebbia() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d'), r = caso(23);
  for (let i = 0; i < 60; i++) {
    const px = r() * 512, py = 44 + r() * 40, ry = Math.min(36, py - 4, 124 - py), a = 0.06 + r() * 0.09;
    for (const dx of [-512, 0, 512]) {
      x.setTransform(2.6, 0, 0, 1, px + dx, py);
      const gr = x.createRadialGradient(0, 0, 0, 0, 0, ry);
      gr.addColorStop(0, `rgba(175,195,240,${a})`); gr.addColorStop(1, 'rgba(175,195,240,0)');
      x.fillStyle = gr; x.fillRect(-ry, -ry, ry * 2, ry * 2);
    }
  }
  return c;
}
function nebbia(g, tela, y, h, a, scorri, L) {
  if (a <= 0.01) return;
  const w = L * 1.5, o = ((scorri % w) + w) % w;
  g.globalAlpha = Math.min(1, a);
  g.drawImage(tela, -o, y, w, h); g.drawImage(tela, w - o, y, w, h);
  g.globalAlpha = 1;
}
// profilo di una pietra eretta: base in (x, y), larga l, alta h (aperto in basso: il riempimento lo chiude, il neon no)
function pietraEretta(p, x, y, l, h, n) {
  const a = hash(n * 1.7), b = hash(n * 2.3 + 1), c = hash(n * 3.9 + 2), pk = (b - 0.5) * 0.6;   // pk: dove sta la cima
  p.moveTo(x - l * 0.5, y);
  p.lineTo(x - l * (0.42 + a * 0.12), y - h * (0.5 + c * 0.2));
  p.quadraticCurveTo(x - l * (0.4 - pk * 0.3), y - h * (0.9 + pk * 0.25), x + l * pk, y - h);
  p.quadraticCurveTo(x + l * (0.4 + pk * 0.3), y - h * (0.9 - pk * 0.25), x + l * (0.45 - a * 0.1), y - h * (0.55 + b * 0.15));
  p.lineTo(x + l * 0.52, y);
}
// il druido: mantello con il cappuccio, visto di fronte (piedi in x, y; alto h)
function druido(p, x, y, h) {
  const X = u => x + u * h, Y = v => y + v * h;
  p.moveTo(X(0), Y(-1));
  p.quadraticCurveTo(X(0.17), Y(-0.99), X(0.16), Y(-0.8));
  p.quadraticCurveTo(X(0.27), Y(-0.74), X(0.27), Y(-0.6));
  p.quadraticCurveTo(X(0.3), Y(-0.3), X(0.37), Y(0));
  p.lineTo(X(-0.37), Y(0));
  p.quadraticCurveTo(X(-0.3), Y(-0.3), X(-0.27), Y(-0.6));
  p.quadraticCurveTo(X(-0.27), Y(-0.74), X(-0.16), Y(-0.8));
  p.quadraticCurveTo(X(-0.17), Y(-0.99), X(0), Y(-1));
  p.closePath();
}
// triskele: tre spirali che partono dal centro («passi» punti per giro: meno punti, meno fatica)
function triskele(p, x, y, R, ang, passi = 40) {
  const n = Math.ceil(2.1 * passi);
  for (let j = 0; j < 3; j++) {
    const a = ang + j * TAU / 3, sx = x + Math.cos(a) * R * 0.5, sy = y + Math.sin(a) * R * 0.5;
    for (let i = 0; i <= n; i++) {
      const u = i / n, b = a + Math.PI + u * 2.1 * TAU, r = lerp(R * 0.5, R * 0.04, u), px = sx + Math.cos(b) * r, py = sy + Math.sin(b) * r;
      i ? p.lineTo(px, py) : p.moveTo(px, py);
    }
  }
}
// un triskele al neon già dipinto (uno per colore): le spirali fitte e larghe costano molto da ridisegnare ogni volta
function triskeleDipinto(st, h, U, w) {
  if (st.triskU !== U) { st.triskU = U; st.trisk = new Map(); }
  const k = ((Math.round(h / 15) * 15) % 360 + 360) % 360;
  let c = st.trisk.get(k);
  if (!c) {
    const R = U * 0.05, x = (c = document.createElement('canvas')).getContext('2d'), p = new Path2D();
    c.width = c.height = 2 * Math.ceil(R + w * 6); c.R = R;
    x.lineCap = x.lineJoin = 'round'; triskele(p, c.width / 2, c.height / 2, R, 0, 28); neon(x, p, hsl(k, 100, 62), w, 1);
    st.trisk.set(k, c);
  }
  return c;
}
// una runa in (x, y), alta 2h, ruotata di th (0 = dritta); i capi dei tratti finiscono in «capi» (per le costellazioni)
function runa(p, k, x, y, h, th, capi) {
  const c = Math.cos(th), sn = Math.sin(th);
  for (const [x1, y1, x2, y2] of RUNE[k]) {
    const ax = x + (x1 * c - y1 * sn) * h, ay = y + (x1 * sn + y1 * c) * h, bx = x + (x2 * c - y2 * sn) * h, by = y + (x2 * sn + y2 * c) * h;
    p.moveTo(ax, ay); p.lineTo(bx, by);
    if (capi) capi.push(ax, ay, bx, by);
  }
}

scena({
  id: 'rune', nome: 'Cerchio delle rune', tema: 'Simboli antichi',
  storia: [['Pietre nella nebbia', 13], ['Le rune si accendono', 13], ['La tela del destino', 16], ['Il giro della luna', 13],
    ['Il triskele danza', 13], ['Le tre rune della sorte', 16], ['Rune tra le stelle', 13]],
  foto: 80.5,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), cx = L / 2, ts = s.ts, w = Math.max(1, U * 0.0028);
    const sv = racconto(st, s, RUNE_TAPPE, [12, 12, 12, 12, 12]), tv = sv.ts;   // il tempo del racconto di prima
    if (!st.stelle) {
      st.nebbia = telaNebbia();
      st.stelle = Array.from({ length: 170 }, (_, i) => [hash(i * 1.31 + 0.2), hash(i * 2.93 + 5.1), hash(i * 4.17 + 9.3), hash(i * 7.71 + 3.7) * TAU]);
      st.polvere = Array.from({ length: 60 }, (_, i) => [hash(i + 0.5) * TAU, 0.25 + hash(i + 99.5) * 0.85, hash(i + 7.5)]);
      st.luce = new Float32Array(24); st.i = 0; st.onde = [];
    }
    if (s.battito) { st.i = (st.i + 5) % 24; st.luce[st.i] = 1; st.onde.push(ts); }   // a ogni battito una runa s'infiamma e parte un'onda
    for (let k = 0; k < 24; k++) st.luce[k] *= Math.exp(-s.dt * 1.4);
    st.onde = st.onde.filter(t0 => ts >= t0 && ts - t0 < 3).slice(-6);

    // la «camera»: da terra (atto I, ci si avvicina piano; davanti al druido le pietre lasciano un varco) sale sopra il cerchio
    // (atto II, poi il cerchio comincia a girare); nell'atto V il cerchio si allontana
    const sali = tra(sv, 12.5, 18.5), lontano = tra(sv, 49, 57), terra = 1 - sali;
    const incl = lerp(0.3, 1, sali), cy = lerp(A * 0.66, A * 0.5, sali);
    const R1 = lerp(Math.min(L * 0.4, U * 0.8), U * 0.4, sali) * lerp(0.88, 1, tra(sv, 0, 12)) * (1 - lontano * 0.3);
    const rot = -Math.PI / 2 + 0.2618 + 0.05 * Math.max(0, ts - 13), hR = U * 0.045 * (1 - lontano * 0.3);

    // cielo e stelle
    const viola = tra(sv, 36, 40) * (1 - tra(sv, 49, 54));
    const kF = cx + ',' + cy + ',' + L + ',' + A + ',' + viola;   // la sfumatura del cielo si rifà solo quando cambia
    if (st.fondoK !== kF) {
      st.fondoK = kF; st.fondo = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(L, A) * 0.75);
      st.fondo.addColorStop(0, hsl(lerp(228, 285, viola), 55, lerp(10, 13, viola))); st.fondo.addColorStop(1, '#020108');
    }
    const fondo = st.fondo;
    sfondo(g, L, A, s, fondo, lerp(0.52, 0.65, tra(sv, 47, 50)));   // scia sempre sopra 0,5: così nessun alone resta «incollato»
    const vs = lerp(0.6, 0.35, sali) + 0.6 * tra(sv, 48, 54);
    g.fillStyle = '#e4ecff';
    for (const [x, y, k, f] of st.stelle) {
      const a = vs * (0.3 + 0.7 * Math.abs(Math.sin(ts * (0.5 + k) + f))) * (0.7 + s.alti * 0.6), r = U * (0.001 + k * 0.0022);
      g.globalAlpha = Math.min(1, a); g.fillRect(x * L - r, y * A - r, 2 * r, 2 * r);
    }
    g.globalAlpha = 1;

    // da terra: la luna, le colline, la nebbia lontana
    if (terra > 0.01) {
      const mx = L * 0.76, my = A * 0.19 - sali * A * 0.5, mr = U * 0.05;
      g.globalCompositeOperation = 'lighter';
      luce(g, mx, my, mr * 7, 220, 0.3 * terra); luce(g, mx, my, mr * 2.4, 205, 0.55 * terra);
      g.globalCompositeOperation = 'source-over';
      const disco = new Path2D(), mari = new Path2D();
      cerchio(disco, mx, my, mr);
      cerchio(mari, mx - mr * 0.3, my - mr * 0.15, mr * 0.3); cerchio(mari, mx + mr * 0.28, my + mr * 0.3, mr * 0.22); cerchio(mari, mx + mr * 0.1, my - mr * 0.45, mr * 0.14);
      g.globalAlpha = terra; g.fillStyle = '#eef2ff'; g.fill(disco); g.fillStyle = 'rgba(160,172,205,.55)'; g.fill(mari); g.globalAlpha = 1;
      const hy = cy - R1 * incl - U * 0.07 - sali * A * 0.4, cresta = new Path2D(), colle = new Path2D();
      colle.moveTo(0, A);
      for (let i = 0; i <= 40; i++) {
        const x = i / 40 * L, y = hy - U * (0.09 * rumore(i * 0.3 + 2, 1.7) + 0.03 * Math.sin(i * 0.45));
        colle.lineTo(x, y); i ? cresta.lineTo(x, y) : cresta.moveTo(x, y);
      }
      colle.lineTo(L, A); colle.closePath();
      nebbia(g, st.nebbia, hy - U * 0.1, U * 0.26, 0.45 * terra, ts * U * 0.02, L);
      g.globalAlpha = terra; g.fillStyle = '#04040b'; g.fill(colle); g.globalAlpha = 1;
      neon(g, cresta, hsl(215, 60, 60), w * 0.5, 0.35 * terra, false);
      const suolo = new Path2D(); suolo.ellipse(cx, cy, R1 * 1.15, R1 * incl * 1.15, 0, 0, TAU);
      neon(g, suolo, hsl(160, 60, 45), w * 0.6, 0.3 * terra, false);
    }

    // le pietre erette (prima quelle dietro), il druido in mezzo
    const misura = j => { const dz = (Math.sin(rot + j * TAU / 12) + 1) / 2, sc = lerp(0.6, 1.12, dz); return [sc, U * 0.28 * sc * (0.8 + 0.45 * hash(j + 0.5)), dz]; };
    const pietre = [];
    if (terra > 0.01) for (let j = 0; j < 12; j++) { const a = rot + j * TAU / 12; pietre.push([Math.sin(a), a, j]); }
    pietre.sort((p, q) => p[0] - q[0]);
    const pietra = ([sa, a, j]) => {
      const [sc, h, dz] = misura(j), l = h * (0.3 + 0.14 * hash(j + 2.5)), p = new Path2D();
      pietraEretta(p, cx + Math.cos(a) * R1, cy + sa * R1 * incl, l, h, j);
      g.globalAlpha = terra; g.fillStyle = hsl(228, 20, lerp(7, 15, dz)); g.fill(p); g.globalAlpha = 1;
      neon(g, p, hsl(195, 80, 65), w * 0.8 * sc, (0.3 + 0.3 * dz + st.luce[j * 2] * 0.6) * terra, false);
    };
    let j0 = 0;
    for (; j0 < pietre.length && pietre[j0][0] < 0.25; j0++) pietra(pietre[j0]);
    const alza = tra(sv, 8, 11.5), dv = terra * (1 - tra(sv, 12.5, 15));
    const dh = U * 0.3, dx = cx, dy = cy + R1 * incl * 0.25;
    const px = dx + dh * (0.32 - 0.06 * alza), py = dy - dh * (1.1 + 0.32 * alza);   // la punta del bastone
    if (dv > 0.01) {
      const p = new Path2D(); druido(p, dx, dy, dh);
      g.globalAlpha = dv; g.fillStyle = '#06050c'; g.fill(p);
      g.fillStyle = '#000'; g.beginPath(); g.ellipse(dx, dy - dh * 0.83, dh * 0.07, dh * 0.085, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
      neon(g, p, hsl(150, 80, 58), w, (0.6 + s.colpo * 0.3) * dv, false);
      const bastone = new Path2D();
      bastone.moveTo(dx + dh * 0.34, dy - dh * (0.32 * alza - 0.02)); bastone.lineTo(px, py);
      bastone.moveTo(dx + dh * 0.2, dy - dh * 0.66); bastone.lineTo(dx + dh * 0.31, dy - dh * (0.5 + 0.3 * alza));
      neon(g, bastone, hsl(35, 70, 55), w * 1.2, 0.6 * dv, false);
      const corda = new Path2D(); corda.moveTo(dx - dh * 0.28, dy - dh * 0.45); corda.quadraticCurveTo(dx, dy - dh * 0.4, dx + dh * 0.28, dy - dh * 0.45);
      corda.moveTo(dx - dh * 0.05, dy - dh * 0.42); corda.lineTo(dx - dh * 0.08, dy - dh * 0.25); corda.moveTo(dx - dh * 0.01, dy - dh * 0.42); corda.lineTo(dx - dh * 0.01, dy - dh * 0.27);
      neon(g, corda, hsl(45, 60, 55), w * 0.6, 0.5 * dv, false);
      const amuleto = new Path2D(); triskele(amuleto, dx, dy - dh * 0.6, dh * 0.05, ts * 0.8, 14);
      neon(g, amuleto, hsl(48, 100, 62), w * 0.6, (0.7 + s.colpo) * dv, false);
      g.globalCompositeOperation = 'lighter';   // gli occhi nel cappuccio
      luce(g, dx - dh * 0.03, dy - dh * 0.83, dh * 0.025, 50, 0.6 * dv); luce(g, dx + dh * 0.03, dy - dh * 0.83, dh * 0.025, 50, 0.6 * dv);
      g.globalCompositeOperation = 'source-over';
    }
    for (; j0 < pietre.length; j0++) pietra(pietre[j0]);
    nebbia(g, st.nebbia, cy - U * 0.1, U * 0.3, 0.4 * terra, -ts * U * 0.035, L);
    // fuochi fatui che vagano tra le pietre
    if (terra > 0.01) {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const a = ts * (0.12 + hash(i * 3.3) * 0.1) + i * 2.1, r = R1 * (0.35 + 0.6 * hash(i * 5.7));
        const fx = cx + Math.cos(a) * r, fy = cy + Math.sin(a) * r * incl - U * (0.05 + 0.05 * Math.sin(ts * 1.3 + i));
        const tw = 0.5 + 0.5 * Math.sin(ts * (1.5 + hash(i)) + i * 4);
        luce(g, fx, fy, U * 0.025 * (0.7 + tw * 0.6), 150 + i * 8, (0.25 + 0.5 * tw + s.alti * 0.3) * terra);
      }
      g.globalCompositeOperation = 'source-over';
    }

    // la luce del bastone: diventa il centro del cerchio; all'inizio dell'atto II sale un fascio verso il cielo
    const lx = lerp(px, cx, sali), ly = lerp(py, cy, sali), accesa = tra(sv, 7.5, 11.5);
    const fascio = tra(sv, 10.5, 12) * (1 - tra(sv, 14.5, 17.5));
    if (fascio > 0.01) {
      const gr = g.createLinearGradient(0, ly, 0, 0), p = new Path2D();
      gr.addColorStop(0, hsl(150, 100, 75)); gr.addColorStop(0.6, hsl(175, 100, 65, 0.5)); gr.addColorStop(1, hsl(190, 100, 60, 0));
      p.moveTo(lx, ly); p.lineTo(lx, -U * 0.05);
      neon(g, p, gr, U * (0.006 + 0.004 * s.colpo), fascio);
    }

    // l'anello si disegna mentre le rune si accendono; le onde dei battiti
    const hBase = lerp(lerp(160, 42, tra(sv, 13, 17)), 212, tra(sv, 25, 29));
    const iride = tra(sv, 37, 40) * (1 - tra(sv, 49, 53));
    // atto VI: l'anello si scioglie (e non torna: nell'atto VII sarebbe svanito comunque)
    const q6 = ts - 68, sciolto = 1 - tra(s, 68.3, 71);
    const anelloV = tra(sv, 12.5, 15) * (1 - tra(sv, 48.5, 52)) * sciolto;
    if (anelloV > 0.01) {
      const pr = clamp((tv - 13) / 7.2, 0, 1), p = new Path2D();
      for (const r of [R1 - hR * 1.6, R1 + hR * 1.6]) { p.moveTo(cx + Math.cos(rot) * r, cy + Math.sin(rot) * r * incl); p.ellipse(cx, cy, r, r * incl, 0, rot, rot + TAU * pr); }
      neon(g, p, hsl(205 + iride * ts * 25, 90, 55), w * 0.8, (0.55 + s.medi * 0.5) * anelloV);
    }
    const marea = daAtto(sv, 2) * (1 - tra(sv, 49, 52));
    if (marea > 0.01) for (const t0 of st.onde) {
      const e = (ts - t0) / 3, p = new Path2D(); cerchio(p, cx, cy, U * 0.06 + e * R1 * 1.25);
      neon(g, p, hsl(200 + iride * 100, 90, 65), w * 0.6, 0.5 * marea * (1 - e), false);
    }

    // ATTO III · la tela del destino: i fili tesi da runa a runa e, in mezzo, la rete del Wyrd dove le rune vengono lette
    const tela = tra(s, 26, 27.5) * (1 - tra(s, 40.2, 42.3));
    let letta = -1, lettaF = 0;   // la runa che viene letta adesso (s'infiamma anche nell'anello)
    if (tela > 0.01) {
      const q = ts - 26, Rin = R1 - hR * 1.6, Rh = Rin * 0.6;
      const P = k => { const a = rot + k * TAU / 24; return [cx + Math.cos(a) * Rin, cy + Math.sin(a) * Rin * incl]; };
      // un filo da runa a runa (fr: quanto è steso); sul battito vibra come una corda pizzicata
      const corda = (p, k1, k2, fr, j) => {
        const [x1, y1] = P(k1), [x2, y2] = P(k2), dx = x2 - x1, dy = y2 - y1, n = Math.hypot(dx, dy) || 1;
        const am = U * 0.014 * s.colpo * Math.sin(j * 2.4 + ts * 26) * fr;
        p.moveTo(x1, y1); p.quadraticCurveTo(x1 + dx * fr / 2 - dy / n * am, y1 + dy * fr / 2 + dx / n * am, x1 + dx * fr, y1 + dy * fr);
      };
      // la navetta tende il primo filo di sette in sette rune: è un filo solo, e le tocca tutte e ventiquattro
      const steso = clamp((q - 1) / 7.2, 0, 1) * 24, fili = new Path2D(), fini = new Path2D();
      for (let j = 0; j < 24 && j < steso; j++) corda(fili, (j * 7) % 24, (j * 7 + 7) % 24, Math.min(1, steso - j), j);
      neon(g, fili, hsl(158, 100, 56), w * 0.8, (0.5 + s.medi * 0.5) * tela, false);
      // il secondo filo, più fine, di cinque in cinque
      for (let k = 0; k < 24; k++) { const fr = tra(s, 32 + k * 0.14, 33.4 + k * 0.14); if (fr > 0.01) corda(fini, k, (k + 5) % 24, fr, k + 30); }
      neonLieve(g, fini, hsl(278, 100, 68), w * 0.5, (0.45 + s.alti * 0.6) * tela);
      g.globalCompositeOperation = 'lighter';
      const sulFilo = d => { const j = Math.floor(d) % 24, fr = d - Math.floor(d), [x1, y1] = P((j * 7) % 24), [x2, y2] = P((j * 7 + 7) % 24); return [lerp(x1, x2, fr), lerp(y1, y2, fr)]; };
      if (steso > 0 && steso < 24) { const [x, y] = sulFilo(steso); luce(g, x, y, U * 0.035, 150, tela); luce(g, x, y, U * 0.012, 60, tela); }
      for (let i = 0; i < 14; i++) {   // perle di luce che scorrono lungo il filo già teso
        const d = (i * 24 / 14 + q * 1.3) % 24; if (d > steso) continue;
        const [x, y] = sulFilo(d);
        luce(g, x, y, U * 0.011 * (1 + s.colpo * 0.6), 48, 0.8 * tela);
      }
      g.globalCompositeOperation = 'source-over';
      // la rete del Wyrd: nove aste (tre dritte, tre che salgono, tre che scendono) in cui sta ogni runa
      const rete = tra(s, 30.3, 32.8) * (1 - tra(s, 40, 41.8)), hG = Rh * 0.6 * lerp(0.15, 1, 1 - tra(s, 40, 41.8));
      if (rete > 0.01) {
        const aste = new Path2D(), cornice = new Path2D();
        for (const c of [-0.48, 0, 0.48]) { aste.moveTo(cx + c * hG, cy - 1.2 * hG * rete); aste.lineTo(cx + c * hG, cy + 1.2 * hG * rete); }
        for (const c of [-0.62, 0, 0.62]) for (const v of [-1, 1]) {
          aste.moveTo(cx - 0.62 * hG * rete, cy + (c - 0.68 * v * rete) * hG); aste.lineTo(cx + 0.62 * hG * rete, cy + (c + 0.68 * v * rete) * hG);
        }
        cerchio(cornice, cx, cy, Rh * 0.97 * rete); cerchio(cornice, cx, cy, Rh * 0.88 * rete);
        for (let k = 0; k < 24; k++) { const a = rot + k * TAU / 24; cornice.moveTo(cx + Math.cos(a) * Rh * 0.88 * rete, cy + Math.sin(a) * Rh * 0.88 * rete); cornice.lineTo(cx + Math.cos(a) * Rh * 0.97 * rete, cy + Math.sin(a) * Rh * 0.97 * rete); }
        neonLieve(g, cornice, hsl(158, 90, 60), w * 0.5, 0.6 * rete * tela);
        neonLieve(g, aste, hsl(185, 80, 74), w * 0.7, (0.5 + s.colpo * 0.3) * rete * tela);
        // le rune lette una a una, nell'ordine del filo; una lancetta di luce indica la runa nell'anello
        const nl = (q - 6.8) / 0.3;
        if (nl >= 0 && nl < 24) {
          const n = Math.floor(nl), fr = nl - n, p = new Path2D(), lanc = new Path2D();
          letta = (n * 7) % 24; lettaF = 1 - fr * 0.5;
          if (n > 0) { const eco = new Path2D(); runa(eco, ((n - 1) * 7) % 24, cx, cy, hG, 0); neonLieve(g, eco, hsl(40, 100, 60), w * 1.2, 0.3 * (1 - fr) * (1 - fr) * tela); }
          runa(p, letta, cx, cy, hG, 0);
          neon(g, p, hsl(46, 100, 64), w * 2.2, (0.9 + 0.8 * (1 - fr)) * tela);
          const a = rot + letta * TAU / 24;
          lanc.moveTo(cx + Math.cos(a) * Rh, cy + Math.sin(a) * Rh); lanc.lineTo(cx + Math.cos(a) * Rin, cy + Math.sin(a) * Rin);
          neonLieve(g, lanc, hsl(46, 100, 70), w, (1 - fr * 0.7) * tela);
        }
      }
    }

    // l'Awen dei druidi (tre raggi e tre punti nei cerchi) nasce dalla luce, poi lascia il posto alla luna
    const awen = tra(sv, 19, 21.5) * (1 - tra(sv, 24.5, 26.5)) * (1 - tra(s, 26.3, 28.6));
    if (awen > 0.01) {
      const r = U * 0.15 * (0.7 + 0.3 * awen) * (1 + s.bassi * 0.06), p = new Path2D(), punti = new Path2D(), cerchi = new Path2D();
      p.moveTo(cx - r * 0.3, cy - r * 0.42); p.lineTo(cx - r * 0.62, cy + r * 0.55);
      p.moveTo(cx, cy - r * 0.52); p.lineTo(cx, cy + r * 0.62);
      p.moveTo(cx + r * 0.3, cy - r * 0.42); p.lineTo(cx + r * 0.62, cy + r * 0.55);
      cerchio(punti, cx - r * 0.3, cy - r * 0.6, r * 0.05); cerchio(punti, cx, cy - r * 0.72, r * 0.05); cerchio(punti, cx + r * 0.3, cy - r * 0.6, r * 0.05);
      cerchio(cerchi, cx, cy, r * 0.95); cerchio(cerchi, cx, cy, r * 1.08);
      neon(g, p, hsl(48, 100, 62), w * 2, (0.8 + s.colpo * 0.8) * awen);
      neon(g, punti, hsl(48, 100, 70), w * 1.5, awen);
      neon(g, cerchi, hsl(150, 90, 58), w * 0.8, (0.5 + s.medi * 0.5) * awen);
    }
    // il cerchio di pietre visto dall'alto, appena fuori dall'anello
    const cime = sali * (1 - tra(sv, 48.5, 52));
    if (cime > 0.01) {
      const p = new Path2D();
      for (let j = 0; j < 12; j++) { const a = rot + j * TAU / 12, r = R1 + hR * 3.2, l = U * 0.022 * (0.8 + 0.4 * hash(j + 0.5)); p.moveTo(cx + Math.cos(a) * r + l, cy + Math.sin(a) * r); p.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, l, l * 0.65, a, 0, TAU); }
      g.globalAlpha = cime; g.fillStyle = '#10121e'; g.fill(p); g.globalAlpha = 1;
      neon(g, p, hsl(195, 70, 62), w * 0.6, (0.35 + s.alti * 0.4) * cime, false);
    }
    // la luna grande al centro: nuova, piena, nuova, piena
    const lunaC = tra(sv, 23.5, 26.5) * (1 - tra(sv, 37, 40));
    const fl = clamp(tv - 24, 0, 12) / 8, ill = 0.5 - 0.5 * Math.cos(fl * TAU);
    if (lunaC > 0.01) {
      const m0 = U * 0.1 * (1 + s.bassi * 0.06), raggi = new Path2D();
      for (let i = 0; i < 16; i++) {
        const b = -ts * 0.15 + i * TAU / 16, r0 = m0 * 1.25, r1 = m0 * (1.9 + 0.5 * s.v[i * 3]);
        raggi.moveTo(cx + Math.cos(b) * r0, cy + Math.sin(b) * r0); raggi.lineTo(cx + Math.cos(b) * r1, cy + Math.sin(b) * r1);
      }
      neon(g, raggi, hsl(210, 80, 70), w * 0.6, (0.2 + 0.6 * ill) * lunaC, false);
      g.globalCompositeOperation = 'lighter'; luce(g, cx, cy, m0 * 3.2, 215, (0.15 + 0.5 * ill) * lunaC); g.globalCompositeOperation = 'source-over';
      const disco = new Path2D(), lit = new Path2D();
      cerchio(disco, cx, cy, m0); faseLuna(lit, cx, cy, m0, fl % 1);
      g.globalAlpha = lunaC; g.fillStyle = '#0b0e1e'; g.fill(disco); g.fillStyle = '#e6ecff'; g.fill(lit); g.globalAlpha = 1;
      neon(g, disco, hsl(215, 80, 70), w, 0.5 * lunaC);
    }
    // l'anello delle otto lune, che poi diventano triskeli
    const anelloLune = tra(sv, 24, 27.5) * (1 - tra(sv, 49, 52)) * sciolto;
    if (anelloLune > 0.01) {
      const R2 = U * 0.265 * (1 - lontano * 0.3) * lerp(0.2, 1, anelloLune), m = U * 0.026;
      const lune = new Path2D(), bordi = new Path2D(), figli = [];
      for (let k = 0; k < 8; k++) {
        const a = -ts * 0.12 + k * TAU / 8, x = cx + Math.cos(a) * R2, y = cy + Math.sin(a) * R2;
        const mt = tra(sv, 39 + k * 0.45, 39.9 + k * 0.45);
        if (mt < 0.99) { faseLuna(lune, x, y, m * (1 - mt), (k / 8 + fl) % 1); cerchio(bordi, x, y, m * (1 - mt)); }
        if (mt > 0.01) figli.push([x, y, m * 1.9 * mt * (1 + s.v[k * 5] * 0.4), ts * (k % 2 ? 1.4 : -1.4)]);
      }
      g.globalAlpha = anelloLune * (0.55 + s.alti * 0.4); g.fillStyle = 'rgba(205,225,255,.9)'; g.fill(lune); g.globalAlpha = 1;
      neon(g, bordi, hsl(220, 80, 70), w * 0.6, 0.45 * anelloLune);
      if (figli.length) {   // i piccoli triskeli: già dipinti, si girano e si mettono al loro posto
        const c = triskeleDipinto(st, 300 + ts * 25, U, w * 1.1), fz = Math.min(1, (0.7 + s.bassi * 0.6) * anelloLune);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = fz;
        for (const [x, y, r, a] of figli) { const k = r / c.R; g.setTransform(k * Math.cos(a), k * Math.sin(a), -k * Math.sin(a), k * Math.cos(a), x, y); g.drawImage(c, -c.width / 2, -c.height / 2); }
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      }
    }
    // il triskele: nasce dalla luna piena, danza, poi si fa stella
    const tri = tra(sv, 36.5, 40.5), stella = tra(sv, 49, 54);
    if (tri > 0.01) {
      const R3 = U * 0.16 * tri * (1 - 0.9 * stella) * (1 + s.bassi * 0.12 + s.colpo * 0.06) * lerp(1, 0.55, tra(s, 68.5, 72)), ang = ts * 0.9 + s.fase * 0.3;
      const p = new Path2D(), rg = new Path2D();
      triskele(p, cx, cy, R3, ang); cerchio(rg, cx, cy, R3 * 1.08);
      neon(g, p, hsl(315 + 30 * Math.sin(ts * 0.4), 100, 62), w * 2 * (1 - stella * 0.6), (0.8 + s.bassi) * (1 - stella * 0.5));
      neon(g, rg, hsl(45, 100, 60), w, (0.5 + s.colpo) * (1 - stella));
      const eco = tra(sv, 42, 44.5) * (1 - tra(sv, 48, 51)) * sciolto;   // l'eco del triskele, che gira al contrario
      if (eco > 0.01) { const q = new Path2D(); triskele(q, cx, cy, R3 * 1.55, -ang * 0.7 + 0.5, 24); neon(g, q, hsl(180 + ts * 20, 100, 60), w * 1.1, 0.45 * eco, false); }
    }

    // ATTO VI · le tre rune della sorte: il triskele si srotola in tre grandi bracci a spirale (tondi vicino al centro,
    // schiacciati verso i bordi, così restano nel riquadro) e tre rune vanno nei medaglioni di passato, presente e futuro
    const bracci = tra(s, 68.5, 70.5) * (1 - tra(s, 84.5, 89)), lungo = tra(s, 68.5, 74);
    const angB = -ts * 0.1, kyB = clamp(A / L, 0.45, 1), rB0 = U * 0.06, rB1 = L * 0.47;
    const braccio = (j, u, da = 0) => {
      const th = angB + da + j * TAU / 3 + u * 1.15 * TAU, r = rB0 + (rB1 - rB0) * Math.pow(u, 1.4), ky = lerp(1, kyB, liscio((u - 0.5) / 0.4));
      return [cx + Math.cos(th) * r, cy + Math.sin(th) * r * ky];
    };
    const MED = [0, 1, 2].map(c => { const a = -Math.PI / 2 + (c - 1) * TAU / 3; return [cx + Math.cos(a) * U * 0.25, cy + Math.sin(a) * U * 0.25, 72.5 + c * 2.4]; });
    const medV = MED.map(m => tra(s, m[2] - 0.6, m[2] + 0.4) * (1 - tra(s, 82.6, 84.8)));
    if (bracci > 0.01) {
      const p = new Path2D(), p2 = new Path2D();
      for (let j = 0; j < 3; j++) for (let i = 0; i <= 120; i++) {
        const u = i / 120 * lungo, [x, y] = braccio(j, u), [x2, y2] = braccio(j, u, 0.2);
        i ? p.lineTo(x, y) : p.moveTo(x, y);
        if (i >= 26) i > 26 ? p2.lineTo(x2, y2) : p2.moveTo(x2, y2);
      }
      const kB = cx + ',' + cy + ',' + rB1;   // la sfumatura dei bracci non cambia: si fa una volta sola
      if (st.braccioK !== kB) {
        const gb = st.braccioG = g.createRadialGradient(cx, cy, 0, cx, cy, rB1); st.braccioK = kB;
        gb.addColorStop(0, hsl(320, 100, 62)); gb.addColorStop(0.3, hsl(42, 100, 60)); gb.addColorStop(0.65, hsl(172, 100, 56)); gb.addColorStop(1, hsl(228, 100, 62));
      }
      const gr = st.braccioG;
      neon(g, p, gr, w * 1.3, (0.5 + s.bassi * 0.5) * bracci, false);
      neonLieve(g, p2, gr, w * 0.6, 0.45 * bracci);
      g.globalCompositeOperation = 'lighter';   // polvere di stelle che scorre lungo i bracci
      for (let i = 0; i < 72; i++) {
        const u = ((hash(i * 1.7 + 0.3) + q6 * 0.03) % 1) * lungo, [x, y] = braccio(i % 3, u, (hash(i * 3.1) - 0.3) * 0.34);
        luce(g, x, y, U * 0.005 * (1 + hash(i * 5.3) * 1.6), 320 - u * 130, bracci * (0.35 + 0.5 * Math.abs(Math.sin(ts * 2.2 + i))) * (0.7 + s.alti));
      }
      g.globalCompositeOperation = 'source-over';
    }
    MED.forEach(([mx, my, t0], c) => {
      const v = medV[c]; if (v < 0.01) return;
      const rm = U * 0.095, hue = [205, 48, 320][c], disco = new Path2D(), anelli = new Path2D(), tacche = new Path2D(), filo = new Path2D();
      cerchio(disco, mx, my, rm * v); cerchio(anelli, mx, my, rm * v); cerchio(anelli, mx, my, rm * 0.84 * v);
      for (let i = 0; i < 24; i++) { const a = ts * 0.3 * (c % 2 ? 1 : -1) + i * TAU / 24; tacche.moveTo(mx + Math.cos(a) * rm * 0.84 * v, my + Math.sin(a) * rm * 0.84 * v); tacche.lineTo(mx + Math.cos(a) * rm * (i % 2 ? 0.92 : 1) * v, my + Math.sin(a) * rm * (i % 2 ? 0.92 : 1) * v); }
      // il filo che la lega al triskele, con la luce che scorre verso la runa
      const dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy) || 1, k = (d - rm) / d;
      filo.moveTo(cx, cy); filo.quadraticCurveTo(cx + dx * 0.5 - dy * 0.22, cy + dy * 0.5 + dx * 0.22, cx + dx * k, cy + dy * k);
      g.globalAlpha = 0.8 * v; g.fillStyle = '#0a0616'; g.fill(disco); g.globalAlpha = 1;
      g.setLineDash([U * 0.014, U * 0.03]); g.lineDashOffset = -ts * U * 0.1;
      neonLieve(g, filo, hsl(hue, 100, 70), w * 0.8, 0.8 * v);
      g.setLineDash([]);
      neon(g, anelli, hsl(hue, 100, 62), w, (0.6 + s.colpo * 0.5) * v);
      neonLieve(g, tacche, hsl(hue + 25, 100, 70), w * 0.6, 0.7 * v);
      const d0 = ts - t0;   // l'onda di quando la runa arriva
      if (d0 > 0 && d0 < 1.6) {
        const o = new Path2D(); cerchio(o, mx, my, rm * (1 + d0 * 1.1));
        neon(g, o, hsl(hue, 100, 70), w * 0.8, 1 - d0 / 1.6, false);
        g.globalCompositeOperation = 'lighter'; luce(g, mx, my, rm * 2.6, hue, 0.7 * (1 - d0 / 1.6)); g.globalCompositeOperation = 'source-over';
      }
    });
    const lega = tra(s, 77.8, 80) * (1 - tra(s, 82.4, 84.4));   // quando ci sono tutte e tre, un giro di luce le lega
    if (lega > 0.01) {
      const p = new Path2D();
      for (let c = 0; c < 3; c++) { const a0 = -Math.PI / 2 + (c - 1) * TAU / 3 + 0.4, r = U * 0.25; p.moveTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r); p.arc(cx, cy, r, a0, a0 + (TAU / 3 - 0.8) * lega); }
      g.setLineDash([U * 0.02, U * 0.025]); g.lineDashOffset = -ts * U * 0.08;
      neon(g, p, hsl(48, 100, 66), w * 0.9, (0.6 + s.colpo * 0.6) * lega, false);
      g.setLineDash([]);
    }

    // le 24 rune: sulle pietre (atto I), nell'anello (II-V), sui bracci e nei medaglioni (VI), in volo fino a diventare costellazioni (VII)
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 24; k++) {
      const a = rot + k * TAU / 24, pari = k % 2 === 0, dopo = tv - (13 + k * 0.3);
      const vis = dopo >= 0 ? 1 : (pari ? 0.4 : 0);
      if (vis <= 0) continue;
      const lampo = dopo >= 0 ? Math.exp(-dopo * 2.2) * 1.4 : 0;
      let x = cx + Math.cos(a) * R1, y = cy + Math.sin(a) * R1 * incl, h = hR, th = giroAngolo(a + Math.PI / 2) * sali;
      if (pari && sali < 1) { const ph = misura(k / 2)[1]; y -= ph * 0.55 * (1 - sali); h = lerp(ph * 0.2, hR, sali); }
      let scelta = 0;
      if (q6 > 0) {   // atto VI: tre rune nei medaglioni, le altre lungo i bracci (sette per braccio)
        const c = RUNE_SORTE.indexOf(k);
        if (c >= 0) {
          const e6 = tra(s, MED[c][2] - 2, MED[c][2]);
          x = lerp(x, MED[c][0], e6); y = lerp(y, MED[c][1], e6); h = lerp(h, hR * 1.5, e6 * (0.3 + 0.7 * medV[c])); th = lerp(th, 0, e6);
          scelta = e6 * (1 + 1.2 * Math.pow(Math.max(0, Math.sin((ts - 78) * TAU / 1.8 - c * TAU / 3)), 4) * tra(s, 78, 79) * medV[c]);
        } else {
          const m = k - (k > 4) - (k > 13) - (k > 22), e6 = tra(s, 68.8 + m * 0.12, 71.6 + m * 0.12);
          const [bx, by] = braccio(m % 3, 0.52 + Math.floor(m / 3) * 0.063 + 0.004 * Math.min(q6, 21) * lungo);
          x = lerp(x, bx, e6); y = lerp(y, by, e6); h = lerp(h, hR * 0.85, e6);
          th += giroAngolo(Math.atan2(by - cy, bx - cx) + Math.PI / 2 - th) * e6;
        }
      }
      const u = clamp((tv - 48.6 - ((k * 7) % 24) * 0.24) / 3.6, 0, 1), e = liscio(u);
      if (u > 0) {
        const f = 0.5 + 0.5 * hash(k * 3.7 + 1), aa = a + (0.7 + hash(k * 5.3) * 0.9) * e;
        x = lerp(x, cx + Math.cos(aa) * lerp(R1, L * 0.47 * f, e), e); y = lerp(y, cy + Math.sin(aa) * lerp(R1 * incl, A * 0.44 * f, e), e);
        h = lerp(h, U * (0.05 + 0.04 * hash(k * 9.1)), e); th = lerp(th, 0, e);
      }
      const hue = hBase + iride * (k * 15 + ts * 30) + (pari ? 0 : 8);
      const p = new Path2D(), capi = u > 0 ? [] : null;
      runa(p, k, x, y, h, th, capi);
      g.globalCompositeOperation = 'source-over';
      neon(g, p, hsl(hue, lerp(100, 55, e), lerp(58, 74, e)), w * lerp(1.1, 0.5, e) * Math.sqrt(h / hR),
        vis * (0.45 + lampo + st.luce[k] * 1.2 + s.v[k * 2] * 0.5 + (k === letta ? lettaF * 1.6 : 0) + scelta * 0.7) * lerp(1, 0.6, e));
      g.globalCompositeOperation = 'lighter';
      if (k === letta) luce(g, x, y, hR * 2.4, 46, 0.6 * lettaF);
      if (capi) for (let i = 0; i < capi.length; i += 2) luce(g, capi[i], capi[i + 1], U * 0.008 * (1 + s.alti), hue, e * (0.55 + 0.45 * Math.sin(ts * 3 + i + k)));
      if (dopo >= 0 && dopo < 0.9) for (let i = 0; i < 6; i++) {   // scintille quando la runa si accende
        const b = a + i * TAU / 6 + k, d = U * 0.09 * dopo;
        luce(g, x + Math.cos(b) * d, y + Math.sin(b) * d * lerp(0.5, 1, sali), U * 0.008, hue + 10, 1 - dopo / 0.9);
      }
    }
    // la luce centrale e la polvere di stelle che gira
    luce(g, lx, ly, U * (0.03 + 0.03 * accesa + 0.03 * s.colpo) * (1 + tri) * (1 - 0.45 * stella), lerp(lerp(150, 45, sali), 205, stella), 0.85 * accesa * (1 - lunaC * 0.7));
    if (stella > 0.01) {   // il triskele è diventato una stella: quattro raggi sottili
      const p = new Path2D(), r = U * (0.07 + 0.03 * s.colpo) * stella;
      p.moveTo(cx - r, cy); p.lineTo(cx + r, cy); p.moveTo(cx, cy - r * 1.4); p.lineTo(cx, cy + r * 1.4);
      neon(g, p, hsl(205, 80, 75), w * 0.6, stella * (0.6 + s.alti * 0.5));
    }
    const pv = sali * (1 - lontano * 0.6);
    if (pv > 0.01) for (const [a, r, k] of st.polvere) {
      const an = a + ts * 0.05 * (0.5 + k);
      luce(g, cx + Math.cos(an) * r * U * 0.6, cy + Math.sin(an) * r * U * 0.6, U * 0.004 * (1 + k * 2), 220 + k * 80, pv * (0.35 + 0.3 * Math.sin(ts * 2 + a * 5)));
    }
    g.globalCompositeOperation = 'source-over';
    // alla fine torna la nebbia (e la storia può ricominciare dalle pietre)
    nebbia(g, st.nebbia, A * 0.5, A * 0.6, 0.6 * tra(sv, 55, 60), -ts * U * 0.03, L);
  },
});

// ---------- Spirali di pietra: la storia ----------
// I   La grotta nel buio         buio pesto: una fiaccola entra da sinistra e attraversa la parete; le incisioni che tocca si accendono
// II  Mani e spirali             la fiaccola resta piantata e la grotta si schiarisce; compaiono le mani in negativo, color ocra
// III Gli animali si destano     cervi, cavalli, stambecchi e cinghiali incisi si staccano dalla roccia e camminano
// IV  La grande caccia           (nuovo) il branco parte al galoppo (con gli echi, come gli animali a più zampe delle grotte), inseguito dai cacciatori con l'arco: le frecce volano
// V   La danza del fuoco         la vista scende sul fuoco: figure danzano in cerchio, scintille a ogni battito
// VI  L'alba del solstizio       (nuovo) il fuoco si fa brace, i danzatori si fermano a braccia alzate; dall'ingresso entra una lama
//                                di sole che attraversa la parete (come a Newgrange) e accende una a una le tre spirali
// VII Il grande sole             le scintille salgono e accendono il grande sole a spirale; poi torna il buio
// I secondi scritti nel codice degli atti di prima sono secondi del racconto (tv, vedi «due orologi»): SPIRALI_TAPPE.
const SPIRALI_TAPPE = [[0, 0], [12, 11], [24, 22], [37, 32.8], [53, 32.8], [66, 46], [82, 46], [96, 58]];

// i disegni incisi nella pietra (come a Newgrange); c centro e r raggio entro cui la fiaccola li accende (r 0: si accendono nell'atto II)
function incisioni(U) {
  const m = [];
  const tri = new Path2D(), d = 0.085 * U;   // tripla spirale al centro
  for (let j = 0; j < 3; j++) { const a = -Math.PI / 2 + j * TAU / 3; spirale(tri, Math.cos(a) * d, Math.sin(a) * d, 0.075 * U, 0.006 * U, 2.6, a + Math.PI * 0.9, 1); }
  for (let i = 0; i <= 90; i++) { const t = i / 90 * TAU, r = 0.2 * U * (0.86 + 0.14 * Math.cos(3 * t)); i ? tri.lineTo(Math.cos(t - Math.PI / 2) * r, Math.sin(t - Math.PI / 2) * r) : tri.moveTo(0, -r); }
  m.push({ p: tri, h: 0, c: [0, 0], r: 0.2 * U });
  for (const [x, y, n] of [[-0.62, -0.2, 4], [0.36, 0.3, 3], [-0.34, 0.34, 2]]) {   // coppelle con anelli
    const p = new Path2D(); for (let k = 1; k <= n; k++) cerchio(p, x * U, y * U, k * 0.032 * U);
    cerchio(p, x * U, y * U, 0.008 * U); p.moveTo(x * U + (n + 0.3) * 0.032 * U, y * U); p.lineTo(x * U + (n + 2.5) * 0.032 * U, y * U + 0.04 * U);
    m.push({ p, h: 30, c: [x * U, y * U], r: (n + 1) * 0.032 * U });
  }
  const los = new Path2D();   // losanghe
  for (let i = -5; i <= 5; i++) { const x = i * 0.11 * U, y = 0.4 * U; poligono(los, x, y, 0.055 * U, 4); poligono(los, x, y, 0.025 * U, 4); }
  m.push({ p: los, h: 60, c: [0, 0.4 * U], r: 0 });
  const zz = new Path2D();   // zig-zag in alto
  for (let r = 0; r < 2; r++) for (let i = 0; i <= 22; i++) { const x = (-0.66 + i * 0.06) * U, y = (-0.4 + r * 0.05 + (i % 2) * 0.035) * U; i ? zz.lineTo(x, y) : zz.moveTo(x, y); }
  m.push({ p: zz, h: 90, c: [0, -0.38 * U], r: 0 });
  const fc = new Path2D(), fo = new Path2D(), fs = new Path2D(), fz = new Path2D();   // cervo, orante, sole, serpente
  incidiCervo(fc, 0.58 * U, -0.18 * U, 0.13 * U); incidiOrante(fo, -0.62 * U, 0.17 * U, 0.12 * U); incidiSole(fs, 0.62 * U, 0.2 * U, 0.1 * U);
  for (let i = 0; i <= 30; i++) { const x = (0.28 + i * 0.006) * U, y = (-0.33 + 0.02 * Math.sin(i * 0.6)) * U; i ? fz.lineTo(x, y) : fz.moveTo(x, y); }
  m.push({ p: fc, h: 120, c: [0.58 * U, -0.2 * U], r: 0.1 * U }, { p: fo, h: 120, c: [-0.62 * U, 0.17 * U], r: 0.1 * U },
    { p: fs, h: 120, c: [0.62 * U, 0.2 * U], r: 0.08 * U }, { p: fz, h: 120, c: [0.37 * U, -0.33 * U], r: 0.08 * U });
  return m;
}
// dove sta la fiaccola nel secondo t (rispetto al centro della parete): entra da sinistra, attraversa, dopo 10 s resta piantata
function fiaccola(t, U) {
  t = Math.min(t, 10);
  const e = liscio(t / 10);
  return [U * (-1.05 + 1.65 * e + 0.04 * Math.sin(t * 2.1)), U * (0.06 + 0.16 * Math.sin(t * 0.95 + 0.4) - 0.05 * Math.sin(t * 2.3))];
}
// una mano in negativo (palmo verso di noi, dita in su), alta circa 1.7 k
const MANO = [[-0.25, 0.8], [-0.33, 0.3], [-0.55, 0.05], [-0.68, -0.18], [-0.6, -0.25], [-0.48, -0.12], [-0.32, 0], [-0.34, -0.45], [-0.3, -0.75],
  [-0.22, -0.78], [-0.16, -0.48], [-0.13, -0.88], [-0.04, -0.92], [0.03, -0.52], [0.07, -0.85], [0.15, -0.86], [0.2, -0.47], [0.26, -0.68],
  [0.33, -0.66], [0.36, -0.3], [0.33, 0.3], [0.25, 0.8]];
function mano(p, x, y, k, rot, specchio) {
  const c = Math.cos(rot), s = Math.sin(rot);
  MANO.forEach(([u, v], i) => { u *= specchio; const px = x + (u * c - v * s) * k, py = y + (u * s + v * c) * k; i ? p.lineTo(px, py) : p.moveTo(px, py); });
  p.closePath();
}
// le mani sulla parete: x, y (in U), rotazione, grandezza, colore, specchiata
const MANI = [[-0.4, -0.18, -0.25, 0.075, 18, 1], [-0.25, -0.24, 0.1, 0.065, 28, -1], [0.22, -0.2, 0.2, 0.07, 12, -1],
  [-0.8, 0.0, -0.35, 0.07, 22, 1], [0.82, -0.08, 0.35, 0.07, 30, -1], [-0.13, 0.25, -0.1, 0.06, 15, 1], [0.2, 0.2, 0.25, 0.06, 25, -1]];

// animale inciso che cammina: tipo 0 cervo, 1 cavallo, 2 stambecco, 3 cinghiale; ph il passo, dir 1 verso destra, -1 verso sinistra
// zoccoli sulla riga y + 0.6 k; corsa (0-1): dal passo al galoppo (zampe a coppie, davanti e dietro, e falcata lunga)
function animale(p, x, y, k, tipo, ph, dir, corsa = 0) {
  const X = u => x + u * k * dir, Y = v => y + v * k, b = Math.sin(ph * 2) * 0.02;
  const corto = tipo === 3 ? 0.7 : 1, yB = 0.6 - 0.46 * corto + b, yT = yB - (tipo === 3 ? 0.3 : 0.22);
  // corpo
  p.moveTo(X(-0.52), Y(yB - 0.05));
  p.quadraticCurveTo(X(-0.05), Y(yT - 0.05), X(0.42), Y(yT + 0.02));
  p.lineTo(X(0.48), Y(yB - 0.02));
  p.quadraticCurveTo(X(0), Y(yB + 0.07), X(-0.52), Y(yB - 0.05));
  // zampe: anca, ginocchio, zoccolo (a coppie diagonali)
  for (const [hx, f, av, fg] of [[-0.42, 0, -1, 0], [-0.3, Math.PI, -1, 0.6], [0.3, Math.PI, 1, Math.PI], [0.41, 0, 1, Math.PI + 0.6]]) {
    const q = ph + lerp(f, fg, corsa), sw = Math.sin(q), su = Math.max(0, -Math.cos(q)), lg = 0.6 - yB;
    p.moveTo(X(hx), Y(yB));
    p.lineTo(X(hx + sw * (0.06 + 0.1 * corsa) + av * 0.03), Y(yB + lg * 0.5 - su * (0.04 + 0.05 * corsa)));
    p.lineTo(X(hx + sw * (0.14 + 0.22 * corsa)), Y(0.6 - su * (0.08 + 0.1 * corsa)));
  }
  if (tipo === 0 || tipo === 2) {   // cervo e stambecco: collo sottile, testa alta
    p.moveTo(X(0.38), Y(yT + 0.02)); p.lineTo(X(0.6), Y(yT - 0.3)); p.lineTo(X(0.8), Y(yT - 0.2)); p.lineTo(X(0.62), Y(yT - 0.15)); p.lineTo(X(0.47), Y(yB - 0.06));
    p.moveTo(X(-0.52), Y(yB - 0.08)); p.lineTo(X(-0.62), Y(yT - 0.02));   // coda corta
    if (tipo === 0) {   // corna ramificate
      p.moveTo(X(0.6), Y(yT - 0.31)); p.lineTo(X(0.5), Y(yT - 0.78)); p.moveTo(X(0.55), Y(yT - 0.52)); p.lineTo(X(0.74), Y(yT - 0.66));
      p.moveTo(X(0.52), Y(yT - 0.68)); p.lineTo(X(0.66), Y(yT - 0.9)); p.moveTo(X(0.5), Y(yT - 0.78)); p.lineTo(X(0.36), Y(yT - 0.9));
      p.moveTo(X(0.58), Y(yT - 0.4)); p.lineTo(X(0.38), Y(yT - 0.5));
    } else {   // grandi corna arcuate, barbetta
      p.moveTo(X(0.6), Y(yT - 0.32)); p.quadraticCurveTo(X(0.55), Y(yT - 0.95), X(0.16), Y(yT - 0.72));
      p.moveTo(X(0.64), Y(yT - 0.3)); p.quadraticCurveTo(X(0.62), Y(yT - 0.85), X(0.26), Y(yT - 0.76));
      p.moveTo(X(0.74), Y(yT - 0.18)); p.lineTo(X(0.72), Y(yT - 0.04));
    }
  } else if (tipo === 1) {   // cavallo: collo forte, criniera, coda lunga
    p.moveTo(X(0.36), Y(yT)); p.lineTo(X(0.58), Y(yT - 0.34)); p.lineTo(X(0.84), Y(yT - 0.12)); p.lineTo(X(0.66), Y(yT - 0.06)); p.lineTo(X(0.48), Y(yB - 0.04));
    for (let i = 0; i < 5; i++) { const u = i / 5, bx = lerp(0.38, 0.57, u), by = lerp(yT - 0.02, yT - 0.32, u); p.moveTo(X(bx), Y(by)); p.lineTo(X(bx - 0.1), Y(by - 0.06 + Math.sin(ph + i) * 0.02)); }
    p.moveTo(X(0.58), Y(yT - 0.34)); p.lineTo(X(0.6), Y(yT - 0.44));
    p.moveTo(X(-0.52), Y(yB - 0.12)); p.quadraticCurveTo(X(-0.72 - Math.sin(ph) * 0.04), Y(yB), X(-0.68), Y(yB + 0.3));
  } else {   // cinghiale: testa bassa, setole, zanne
    p.moveTo(X(0.42), Y(yT + 0.02)); p.lineTo(X(0.66), Y(yT + 0.08)); p.lineTo(X(0.86), Y(yB - 0.12)); p.lineTo(X(0.86), Y(yB - 0.03)); p.lineTo(X(0.5), Y(yB));
    p.moveTo(X(0.8), Y(yB - 0.06)); p.quadraticCurveTo(X(0.86), Y(yB - 0.2), X(0.76), Y(yB - 0.2));
    for (let i = 0; i < 7; i++) { const u = -0.4 + i * 0.13, by = yT - 0.02 + Math.abs(u) * 0.05; p.moveTo(X(u), Y(by)); p.lineTo(X(u - 0.03), Y(by - 0.09)); }
    p.moveTo(X(-0.52), Y(yB - 0.12)); p.quadraticCurveTo(X(-0.66), Y(yB - 0.2), X(-0.6), Y(yB - 0.02));
    p.moveTo(X(0.62), Y(yT + 0.06)); p.lineTo(X(0.6), Y(yT - 0.06));
  }
}
// il branco: tipo, grandezza (U), riga y (U), dove dorme inciso x (U), verso, colore
const BRANCO = [[0, 0.12, 0.24, -0.55, 1, 28], [1, 0.12, 0.24, 0.05, 1, 12], [3, 0.11, 0.24, 0.62, 1, 38],
  [2, 0.095, -0.215, 0.6, -1, 45], [0, 0.09, -0.215, -0.05, -1, 20], [1, 0.095, -0.215, -0.62, -1, 32]];

// figura che danza attorno al fuoco: br braccia (-1 giù, 1 su), ga il passo (-1..1); piedi in y + 0.88 k
function danzatore(p, x, y, k, br, ga) {
  cerchio(p, x, y - 0.78 * k, 0.11 * k);
  const hx = x + ga * 0.05 * k;
  p.moveTo(x, y - 0.66 * k); p.lineTo(hx, y + 0.15 * k);
  for (const sx of [-1, 1]) {
    p.moveTo(x, y - 0.5 * k);
    p.lineTo(x + sx * 0.3 * k, y - (0.42 + 0.18 * br) * k);
    p.lineTo(x + sx * (0.4 - 0.1 * Math.abs(br)) * k, y - (0.42 + 0.55 * br) * k);
    const pg = sx * ga, su = Math.max(0, pg);
    p.moveTo(hx, y + 0.15 * k);
    p.lineTo(x + (sx * 0.2 + pg * 0.12) * k, y + (0.5 - su * 0.14) * k);
    p.lineTo(x + (sx * 0.24 + pg * 0.06) * k, y + (0.88 - su * 0.12) * k);
  }
}

// cacciatore inciso che corre con l'arco: ph il passo, dir il verso, tira (0-1) quanto è tesa la corda; piedi in y + 0.88 k
function cacciatore(p, x, y, k, ph, dir, tira) {
  const X = u => x + u * k * dir, Y = v => y + v * k, b = Math.abs(Math.sin(ph)) * 0.05;
  cerchio(p, X(0.12), Y(-0.82 - b), 0.1 * k);
  p.moveTo(X(0.09), Y(-0.71 - b)); p.lineTo(X(-0.06), Y(0.1 - b));   // il busto, piegato in avanti
  for (const f of [0, Math.PI]) {   // le gambe in corsa: anca, ginocchio, piede
    const sw = Math.sin(ph + f), su = Math.max(0, Math.cos(ph + f));
    p.moveTo(X(-0.06), Y(0.1 - b));
    p.lineTo(X(0.06 + sw * 0.22), Y(0.5 - su * 0.1));
    p.lineTo(X(-0.04 + sw * 0.44 - su * 0.14), Y(0.88 - su * 0.24));
  }
  const sy = -0.5 - b, ax = 0.56, ay = -0.56 - b, cx = ax - 0.1 - 0.36 * tira;   // spalla, mano dell'arco, mano della corda
  p.moveTo(X(0.05), Y(sy)); p.lineTo(X(ax), Y(ay));
  p.moveTo(X(ax - 0.1), Y(ay - 0.44)); p.quadraticCurveTo(X(ax + 0.2), Y(ay), X(ax - 0.1), Y(ay + 0.44));   // l'arco
  p.moveTo(X(ax - 0.1), Y(ay - 0.44)); p.lineTo(X(cx), Y(ay)); p.lineTo(X(ax - 0.1), Y(ay + 0.44));         // la corda
  p.moveTo(X(0.05), Y(sy)); p.lineTo(X(cx - 0.16), Y(ay - 0.14)); p.lineTo(X(cx), Y(ay));                   // il braccio che tira
  if (tira > 0.05) { p.moveTo(X(cx), Y(ay)); p.lineTo(X(cx + 0.66), Y(ay)); }                                // la freccia incoccata
}
// i cacciatori: grandezza (U), riga y (U), da dove partono x (U: fuori vista, dietro l'ultimo animale della riga), verso, colore
const CACCIATORI = [[0.105, 0.22, -0.93, 1, 8], [0.105, 0.22, -1.14, 1, 350], [0.088, -0.235, 1.24, -1, 16], [0.088, -0.235, 1.44, -1, 358]];

scena({
  id: 'spirali', nome: 'Spirali di pietra', tema: 'Simboli antichi',
  storia: [['La grotta nel buio', 12], ['Mani e spirali', 12], ['Gli animali si destano', 13], ['La grande caccia', 16],
    ['La danza del fuoco', 13], ["L'alba del solstizio", 16], ['Il grande sole', 14]],
  foto: 79.6,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), cx = L / 2, cy = A / 2, ts = s.ts, w = Math.max(1, U * 0.0035);
    const sv = racconto(st, s, SPIRALI_TAPPE, [11, 11, 12, 12, 12]), tv = sv.ts;   // il tempo del racconto di prima
    if (!st.pietra || st.pietra.width !== L || st.pietra.height !== A) {
      // la pietra: un colore scuro con macchie, poi i solchi incisi (fatta una volta sola)
      const c = document.createElement('canvas'); c.width = L; c.height = A;
      const x = c.getContext('2d'), r = caso(11);
      x.fillStyle = '#1a140f'; x.fillRect(0, 0, L, A);
      for (let i = 0; i < 2600; i++) {
        x.fillStyle = r() < 0.5 ? `rgba(255,235,210,${r() * 0.04})` : `rgba(0,0,0,${r() * 0.08})`;
        x.beginPath(); x.ellipse(r() * L, r() * A, (2 + r() * 30) * U / 600, (2 + r() * 18) * U / 600, r() * 3, 0, TAU); x.fill();
      }
      for (let i = 0; i < 14; i++) {   // crepe
        x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = U * (0.002 + r() * 0.003); x.beginPath();
        let px = r() * L, py = r() * A; x.moveTo(px, py);
        for (let j = 0; j < 6; j++) { px += (r() - 0.5) * U * 0.12; py += (r() - 0.3) * U * 0.08; x.lineTo(px, py); }
        x.stroke();
      }
      st.motivi = incisioni(U);
      x.translate(cx, cy); x.lineCap = 'round'; x.lineJoin = 'round';
      for (const m of st.motivi) {
        x.strokeStyle = 'rgba(0,0,0,.75)'; x.lineWidth = U * 0.011; x.stroke(m.p);
        x.translate(-U * 0.0015, -U * 0.0015); x.strokeStyle = 'rgba(255,225,190,.1)'; x.lineWidth = U * 0.004; x.stroke(m.p); x.translate(U * 0.0015, U * 0.0015);
      }
      st.pietra = c;
      // quando la fiaccola passa vicino a ogni incisione
      st.rivela = st.motivi.map((m, i) => {
        if (m.r > 0) for (let t = 0; t <= 10; t += 0.05) { const [fx, fy] = fiaccola(t, U); if (Math.hypot(fx - m.c[0], fy - m.c[1]) < m.r + 0.14 * U) return t; }
        return 11.5 + i * 0.45;
      });
      st.lucciole = Array.from({ length: 40 }, (_, i) => [hash(i * 3.1), hash(i * 5.7), hash(i * 9.3)]);
      // forme che non cambiano: preparate una volta sola (mani, legna del fuoco, fili verso il sole)
      st.mani = MANI.map(([x, y, r, kk, , sp]) => { const p = new Path2D(); mano(p, x * U, y * U, kk * U, r, sp); return p; });
      st.legna = new Path2D(); const lx0 = 0, ly0 = 0.3 * U;
      st.legna.moveTo(lx0 - 0.07 * U, ly0 + 0.015 * U); st.legna.lineTo(lx0 + 0.07 * U, ly0 - 0.01 * U); st.legna.moveTo(lx0 - 0.07 * U, ly0 - 0.01 * U); st.legna.lineTo(lx0 + 0.07 * U, ly0 + 0.015 * U);
      st.fili = new Path2D(); const sx0 = 0, sy0 = -0.02 * U;
      st.motivi.forEach((m, i) => { if (i) { st.fili.moveTo(m.c[0], m.c[1]); st.fili.quadraticCurveTo((m.c[0] + sx0) / 2 + m.c[1] * 0.3, (m.c[1] + sy0) / 2 - m.c[0] * 0.3, sx0, sy0); } });
    }
    const FX = 0, FY = 0.3 * U, SX = 0, SY = -0.02 * U;   // il fuoco e il grande sole (rispetto al centro)
    const [tx, ty] = fiaccola(tv, U);
    // luce e «camera», atto per atto: da vicino sulla fiaccola, poi tutta la parete, poi giù sul fuoco, poi su verso il sole
    let lx = tx, ly = ty - 0.03 * U, lr = 0.42, buio = 0.95, z = 1.25, fx = tx * 0.45, fy = ty * 0.3, k;
    k = tra(sv, 10.5, 15); lx = lerp(lx, 0, k); ly = lerp(ly, 0, k); lr = lerp(lr, 1.35, k); buio = lerp(buio, 0.5, k); z = lerp(z, 1, k); fx = lerp(fx, 0, k); fy = lerp(fy, 0, k);
    k = tra(sv, 22, 26); buio = lerp(buio, 0.42, k);
    // atto IV, la caccia: un po' più vicino e più scuro, la luce trema di più
    const q4 = ts - 37, foga = tra(s, 38, 41.5) * (1 - tra(s, 51, 53.5));
    buio = lerp(buio, 0.74, foga); z = lerp(z, 1.16, foga); lr = lerp(lr, 1.05, foga);
    fx = lerp(fx, 0.45 * U * Math.sin(q4 * 0.42), foga); fy = lerp(fy, 0.04 * U, foga);
    k = tra(sv, 33.5, 37.5); lx = lerp(lx, FX, k); ly = lerp(ly, FY - 0.08 * U, k); lr = lerp(lr, 0.85, k); buio = lerp(buio, 0.8, k); z = lerp(z, 1.28, k); fx = lerp(fx, FX, k); fy = lerp(fy, FY * 0.75, k);
    // atto VI, l'alba del solstizio: la grotta torna buia e tutta in vista; la luce segue la punta della lama di sole
    const q6 = ts - 66, punta = liscio((q6 - 3) / 7.5), penombra = tra(s, 66.5, 70) * (1 - tra(sv, 46.4, 49));
    const RX = -1.04 * U, RY = -0.19 * U, px = lerp(RX, 0, punta), py = lerp(RY, 0, punta);   // da dove entra la lama, dov'è la punta
    k = tra(s, 66.5, 70.5); lr = lerp(lr, 0.6, k); buio = lerp(buio, 0.9, k); z = lerp(z, 1, k); fx = lerp(fx, 0, k); fy = lerp(fy, 0, k);
    k = tra(s, 68.5, 71); lx = lerp(lx, px, k); ly = lerp(ly, py, k);
    k = tra(sv, 46.5, 51); lx = lerp(lx, SX, k); ly = lerp(ly, SY, k); lr = lerp(lr, 1.6, k); buio = lerp(buio, 0.3, k); z = lerp(z, 1.04, k); fx = lerp(fx, SX, k); fy = lerp(fy, SY, k);
    k = tra(sv, 55, 58); lr = lerp(lr, 0.3, k); buio = lerp(buio, 0.96, k); z = lerp(z, 1.2, k);
    lr *= U * (1 + (0.14 + 0.14 * foga) * (rumore(ts * 7, 0.5) - 0.5));
    g.save();
    g.translate(cx + fx, cy + fy); g.scale(z, z); g.translate(-cx - fx, -cy - fy);
    g.drawImage(st.pietra, 0, 0);
    g.translate(cx, cy);
    // il buio, con un buco di luce attorno alla fiaccola (poi al fuoco, poi al sole)
    const velo = g.createRadialGradient(lx, ly, lr * 0.12, lx, ly, lr);
    velo.addColorStop(0, 'rgba(0,0,0,0)'); velo.addColorStop(0.55, `rgba(0,0,0,${buio * 0.6})`); velo.addColorStop(1, `rgba(0,0,0,${buio})`);
    g.fillStyle = velo; g.fillRect(-cx - L, -cy - A, 3 * L, 3 * A);
    g.globalCompositeOperation = 'lighter'; luce(g, lx, ly, lr * 0.9, 28, 0.14); g.globalCompositeOperation = 'source-over';

    // le incisioni accese: luce che scorre dentro i solchi
    const sole = tra(sv, 46.5, 51) * (1 - tra(sv, 55.5, 58)), spegni = 1 - 0.85 * tra(sv, 55.5, 58);
    const fioco = lerp(1, 0.5, peso(sv, 2, 3)) * lerp(1, 0.65, peso(sv, 3, 3)) * spegni * lerp(1, 0.4, penombra) * lerp(1, 0.6, foga);
    // quanto la lama di sole tocca un punto (0-1): vicino al suo asse e già raggiunto dalla punta
    const tocco = (x, y, r) => {
      const f = ((x - RX) * -RX + (y - RY) * -RY) / (RX * RX + RY * RY), d = Math.abs((x - RX) * RY - (y - RY) * RX) / Math.hypot(RX, RY);
      return clamp((punta - f) / 0.07, 0, 1) * (1 - clamp((d - r) / (0.1 * U), 0, 1));
    };
    const lama = tra(s, 68.6, 70) * (1 - tra(sv, 48.5, 52));
    const h0 = 32 + 40 * Math.sin(s.fase * 0.08);
    st.motivi.forEach((m, i) => {
      const t0 = st.rivela[i];
      let on = tra(sv, t0, t0 + 1.3) * fioco;
      if (i === 0) on *= 1 - 0.8 * sole;
      if (on < 0.01) return;
      const banda = s.v[(i * 9) % 48], h = h0 + m.h * 0.6;
      neon(g, m.p, hsl(h, 100, 55), w, (0.18 + banda * 0.5 + s.colpo * 0.5) * on, false);
      g.setLineDash([U * 0.035, U * 0.09]); g.lineDashOffset = -s.fase * U * (0.12 + i * 0.01);
      neonLieve(g, m.p, hsl(h + 300 * (0.5 + 0.5 * Math.sin(s.fase * 0.05)), 100, 68), w * 1.2, (0.8 + banda) * on);
      g.setLineDash([]);
      const lampo = tv - t0;   // il lampo quando la fiaccola la tocca
      if (lampo > 0 && lampo < 1.5 && m.r > 0) { g.globalCompositeOperation = 'lighter'; luce(g, m.c[0], m.c[1], m.r * 1.6, h, 0.6 * (1 - lampo / 1.5)); g.globalCompositeOperation = 'source-over'; }
    });
    if (lama > 0.01) st.motivi.forEach((m, i) => {   // dorate dove passa la lama di sole
      const d = i && m.r > 0 ? tocco(m.c[0], m.c[1], m.r) * lama : 0;
      if (d > 0.01) neonLieve(g, m.p, hsl(44, 100, 66), w * 1.2, 0.9 * d);
    });

    // le mani in negativo: un soffio d'ocra attorno alla mano
    MANI.forEach(([x, y, r, kk, hh, sp], i) => {
      const t0 = 12 + i * 1.2, a = tra(sv, t0, t0 + 0.7) * spegni * (1 - 0.4 * peso(sv, 3, 3)) * lerp(1, 0.5, penombra);
      if (a < 0.01) return;
      const X = x * U, Y = y * U, K = kk * U, soffio = clamp(tv - t0, 0, 1);
      g.globalCompositeOperation = 'lighter';
      if (lama > 0.01) luce(g, X, Y, K * 2.2, 44, 0.6 * tocco(X, Y, K) * lama);
      luce(g, X, Y, K * 1.7 * (1 + s.colpo * 0.12), hh, 0.55 * a);
      for (let j = 0; j < 8; j++) { const b = hash(i * 13 + j) * TAU, d = K * (0.8 + hash(i * 7 + j) * 0.7) * (0.4 + 0.6 * soffio); luce(g, X + Math.cos(b) * d, Y + Math.sin(b) * d, K * 0.14, hh, 0.45 * a); }
      if (tv - t0 < 1.2) luce(g, X, Y, K * 3, hh + 10, 0.5 * (1 - (tv - t0) / 1.2));
      g.globalCompositeOperation = 'source-over';
      const p = st.mani[i];
      g.globalAlpha = 0.9 * a; g.fillStyle = '#1d140e'; g.fill(p); g.globalAlpha = 1;
      neon(g, p, hsl(hh, 100, 62), w * 0.7, (0.35 + s.v[i * 4 + 2] * 0.6 + s.colpo * 0.4) * a, false);
    });

    // gli animali incisi si destano e camminano; nell'atto IV (la caccia) partono al galoppo. «galoppo» è la strada in più
    // fatta correndo (in passi), contata sul tempo vero perché durante la caccia il tempo del racconto sta fermo
    const galoppo = q4 <= 0 ? 0 : Math.min(q4, 16) + 2.4 * (q4 < 1.5 ? 0 : q4 < 4.5 ? (q4 - 1.5) ** 2 / 6 : q4 - 3), corre = tra(s, 38.5, 41.5);
    const giro = x => ((x + 1.05 * U) % (2.1 * U) + 2.1 * U) % (2.1 * U) - 1.05 * U;   // la parete gira in tondo: chi esce da un lato rientra dall'altro
    // durante la caccia il giro è più lungo: così si vede passare prima il branco, poi i cacciatori, poi un momento di parete vuota
    const giroC = x => ((x + 1.5 * U) % (3 * U) + 3 * U) % (3 * U) - 1.5 * U, fuga = dir => dir * 0.085 * U * (galoppo + Math.max(0, tv - 32.8));
    const anim = tra(sv, 21.5, 23) * (1 - tra(sv, 33, 35));
    if (anim > 0.01) BRANCO.forEach(([tipo, kk, y, x0, dir, hh], i) => {
      const desto = 22.6 + i * 0.7, passi = Math.max(0, tv - desto) + galoppo;
      const x = q4 <= 0 ? giro(x0 * U + dir * 0.085 * U * passi) : giroC(giro(x0 * U + dir * 0.085 * U * (32.8 - desto)) + fuga(dir));
      const yy = y * U - corre * 0.014 * U * Math.abs(Math.sin(passi * 2.75 + i));
      const p = new Path2D(), sveglio = tra(sv, desto, desto + 0.5);
      if (corre > 0.05) {   // in corsa lasciano due echi dietro di sé, come gli animali a più zampe dipinti nelle grotte
        const eco = new Path2D(), eco2 = new Path2D();
        animale(eco, x - dir * kk * U * 0.3 * corre, yy, kk * U, tipo, passi * 5.5 + i - 0.7, dir, corre);
        animale(eco2, x - dir * kk * U * 0.6 * corre, yy, kk * U, tipo, passi * 5.5 + i - 1.4, dir, corre);
        neonLieve(g, eco, hsl(hh - 12, 100, 55), w * 0.8, 0.4 * corre * anim); neonLieve(g, eco2, hsl(hh - 24, 100, 50), w * 0.7, 0.2 * corre * anim);
      }
      animale(p, x, yy, kk * U, tipo, passi * 5.5 + i, dir, corre);
      neon(g, p, hsl(hh + 20 * Math.sin(ts + i), 100, lerp(50, 62, sveglio)), w * lerp(0.7, 1.1, sveglio), (0.3 + sveglio * (0.6 + s.v[i * 6] * 0.6 + s.colpo * 0.5)) * anim);
      g.globalCompositeOperation = 'lighter';
      if (tv - desto > 0 && tv - desto < 1.2) luce(g, x, y * U, kk * U * 2.5, hh, 0.7 * (1 - (tv - desto) / 1.2) * anim);
      if (corre > 0.05) for (let j = 0; j < 4; j++) {   // la polvere alzata dagli zoccoli
        const e = (passi * 0.9 + j / 4) % 1;
        luce(g, x - dir * kk * U * (0.5 + e * 1.3), y * U + kk * U * (0.58 - e * 0.25), kk * U * (0.1 + e * 0.22), hh, 0.4 * (1 - e) * corre * anim);
      }
      g.globalCompositeOperation = 'source-over';
    });
    // ATTO IV · la grande caccia: i cacciatori entrano di corsa dietro al branco e tirano con l'arco
    const caccia = tra(s, 37.6, 38.6) * (1 - tra(sv, 33, 35.2));
    if (caccia > 0.01) {
      const strada = Math.max(0, tv - 22.6) + galoppo, frecce = new Path2D(), scie = new Path2D();
      g.globalCompositeOperation = 'lighter'; luce(g, 0, 0.05 * U, U * 1.2, 8, (0.16 + 0.1 * s.colpo) * foga); g.globalCompositeOperation = 'source-over';
      CACCIATORI.forEach(([kk, y, x0, dir, hh], n) => {
        const K = kk * U, x = giroC(x0 * U + fuga(dir)), Y = y * U, v = 1;
        if (Math.abs(x) > 1.1 * U) return;
        // il tiro: tende la corda, lascia, la freccia vola davanti a lui
        const c = (ts - 40.2 - n * 0.55) / 2.3, cf = c - Math.floor(c), tira = c < 0 ? 0 : cf < 0.55 ? liscio(cf / 0.5) : 0;
        const p = new Path2D(), eco = new Path2D();
        cacciatore(eco, x - dir * K * 0.3 * corre, Y, K, strada * 4.4 + n * 1.3 - 0.6, dir, tira);
        neonLieve(g, eco, hsl(hh - 10, 100, 50), w * 0.8, 0.35 * corre * v * caccia);
        cacciatore(p, x, Y, K, strada * 4.4 + n * 1.3, dir, tira);
        neon(g, p, hsl(hh + 12 * Math.sin(ts * 0.7 + n), 100, 62), w * 1.15, (0.85 + s.v[n * 7 + 3] * 0.5 + s.colpo * 0.5) * v * caccia);
        g.globalCompositeOperation = 'lighter';
        if (c >= 0 && cf >= 0.55) {
          const d = (cf - 0.55) / 0.45, ax = x + dir * (K * 0.3 + d * 0.62 * U), ay = Y - K * 0.6 + (d * d * 0.05 - d * 0.025) * U, pen = (d * 0.1 - 0.025) / 0.62;
          if (Math.abs(ax) < 1.05 * U) {
            const bx = ax + dir * K * 0.85, by = ay + pen * K * 0.85;   // la punta
            frecce.moveTo(ax, ay); frecce.lineTo(bx, by);
            frecce.moveTo(bx - dir * K * 0.14, by - K * 0.07); frecce.lineTo(bx, by); frecce.lineTo(bx - dir * K * 0.14, by + K * 0.07);
            frecce.moveTo(ax - dir * K * 0.08, ay - K * 0.06); frecce.lineTo(ax + dir * K * 0.06, ay); frecce.lineTo(ax - dir * K * 0.08, ay + K * 0.06);
            scie.moveTo(ax, ay); scie.lineTo(ax - dir * Math.min(d * 0.62 * U, K * 2.6), ay - pen * K * 1.6);
            luce(g, bx, by, K * 0.3, 45, (1 - d * d) * caccia);
            if (d > 0.8) {   // dove cade, uno sprazzo di scintille
              const e = (d - 0.8) / 0.2;
              luce(g, bx, by, K * 1.3 * e, 50, 0.8 * (1 - e) * caccia);
              for (let j = 0; j < 6; j++) { const b = j * TAU / 6 + n; luce(g, bx + Math.cos(b) * K * 0.9 * e, by + Math.sin(b) * K * 0.9 * e, K * 0.12, 40, (1 - e) * caccia); }
            }
          }
        }
        g.globalCompositeOperation = 'source-over';
      });
      neonLieve(g, scie, hsl(38, 100, 60), w * 0.6, 0.45 * caccia);
      neon(g, frecce, hsl(48, 100, 72), w * 0.9, caccia);
    }

    // il fuoco e la danza in cerchio
    // nell'atto VI il fuoco si fa brace (si ravviva per il grande sole) e i danzatori si fermano, le braccia alzate verso la luce
    const brace = tra(s, 66.5, 70) * (1 - tra(sv, 46.3, 48.5)), fermi = tra(s, 66.3, 69.3);
    const td = ts < 66 ? ts : 66 + (ts - 66 < 3 ? (ts - 66) - (ts - 66) ** 2 / 6 : 1.5);   // il tempo della danza, che rallenta e si ferma
    const fuoco = tra(sv, 33, 36) * (1 - tra(sv, 50, 54)) * lerp(1, 0.3, brace), danza = tra(sv, 34, 37) * (1 - tra(sv, 47, 50));
    const dietro = new Path2D(), davanti = new Path2D();
    if (danza > 0.01) for (let i = 0; i < 7; i++) {
      const th = i * TAU / 7 + td * 0.45, sn = Math.sin(th), pr = (sn + 1) / 2, kk = U * 0.12 * lerp(0.8, 1.12, pr);
      const br = lerp(clamp(Math.sin(td * 3.2 + i * 0.9) + s.colpo * 0.6, -1, 1), 0.85 + 0.12 * Math.sin(ts * 1.1 + i), fermi), ga = Math.sin(td * 6 + i * 1.7) * (1 - fermi);
      danzatore(sn < 0 ? dietro : davanti, FX + Math.cos(th) * U * 0.42, FY + sn * U * 0.07 - 0.88 * kk + U * 0.02, kk, br, ga);
    }
    if (danza > 0.01) neon(g, dietro, hsl(18, 100, 55), w * 0.9, 0.55 * danza);
    if (fuoco > 0.01) {
      const fl = 1 + 0.12 * Math.sin(ts * 21) + 0.08 * Math.sin(ts * 33 + 1) + s.bassi * 0.3;
      g.globalCompositeOperation = 'lighter';
      luce(g, FX, FY - 0.05 * U, U * 0.42 * fuoco * fl, 26, 0.45 * fuoco);
      luce(g, FX, FY - 0.04 * U, U * 0.13 * fuoco * fl, 40, 0.8 * fuoco);
      // lingue di fuoco: strette, di altezze diverse, che leccano l'aria; dentro, un cuore più chiaro
      const fiamme = new Path2D(), cuore = new Path2D();
      for (let j = 0; j < 7; j++) {
        const d = j - 3, hx = FX + d * 0.017 * U, wf = U * (0.02 - Math.abs(d) * 0.002);
        const hf = U * (0.2 - Math.abs(d) * 0.03) * (0.75 + 0.25 * rumore(ts * 3 + j * 1.7, j) + 0.25 * s.v[j * 3]) * fuoco;
        const sw = Math.sin(ts * 6 + j * 1.7) * wf * 1.3 + Math.sin(ts * 11 + j) * wf * 0.4;
        for (const [p, k] of [[fiamme, 1], [cuore, 0.5]]) {
          p.moveTo(hx - wf * k, FY);
          p.bezierCurveTo(hx - wf * k * 1.4, FY - hf * k * 0.45, hx + sw * 0.3, FY - hf * k * 0.7, hx + sw * k, FY - hf * k);
          p.bezierCurveTo(hx + sw * 0.3 + wf * k * 0.5, FY - hf * k * 0.65, hx + wf * k * 1.4, FY - hf * k * 0.4, hx + wf * k, FY);
          p.closePath();
        }
      }
      g.fillStyle = 'rgba(255,110,25,.3)'; g.fill(fiamme); g.fillStyle = 'rgba(255,220,120,.45)'; g.fill(cuore);
      g.globalCompositeOperation = 'source-over';
      neon(g, fiamme, hsl(30, 100, 58), w * 0.9, 0.75 * fuoco);
      neonLieve(g, cuore, hsl(50, 100, 75), w * 0.7, 0.8 * fuoco);
      neon(g, st.legna, hsl(20, 80, 40), w * 1.6, 0.7 * fuoco, false);
      // scintille: salgono dal fuoco; nell'atto V vanno verso il sole
      g.globalCompositeOperation = 'lighter';
      const versoSole = tra(sv, 46, 50);
      for (let i = 0; i < 40; i++) {
        const T = 2.2, et = ((ts * 0.8 + hash(i) * T) % T) / T;
        const sx = FX + (hash(i * 3) - 0.5) * 0.1 * U + Math.sin(et * 9 + i) * 0.03 * U * et, sy = FY - et * U * lerp(0.45, 0.32, versoSole);
        luce(g, lerp(sx, SX + Math.cos(i) * 0.05 * U, versoSole * et), sy, U * 0.008 * (1 + s.alti), 30 + (i % 3) * 10, (1 - et) * fuoco * (0.6 + s.colpo * 0.6));
      }
      g.globalCompositeOperation = 'source-over';
    }
    if (danza > 0.01) neon(g, davanti, hsl(25, 100, 60), w * 1.1, 0.8 * danza);

    // ATTO VI · l'alba del solstizio: la lama di sole entra dall'ingresso, attraversa la parete e accende le tre spirali
    if (q6 > 0 && tv < 51) {
      const nx = -RY / Math.hypot(RX, RY), ny = RX / Math.hypot(RX, RY), viva = lama * (0.88 + 0.12 * Math.sin(ts * 9) * Math.sin(ts * 3.7) + s.bassi * 0.15);
      g.globalCompositeOperation = 'lighter';
      // il chiarore freddo dell'alba all'ingresso, prima della lama
      luce(g, RX + 0.12 * U, RY, U * 0.6, 215, 0.3 * tra(s, 66.8, 69.5) * (1 - tra(sv, 47, 50)));
      if (lama > 0.01) {
        // la lama: più strati sottili sommati, così ha i bordi morbidi; si allarga un poco andando verso la punta
        for (const [kl, al] of [[3.4, 0.05], [2.1, 0.08], [1.2, 0.14], [0.5, 0.3]]) {
          const h0 = U * 0.012 * kl, h1 = U * (0.012 + 0.03 * punta) * kl;
          g.beginPath(); g.moveTo(RX + nx * h0, RY + ny * h0); g.lineTo(px + nx * h1, py + ny * h1); g.lineTo(px + (px - RX) * 0.03, py + (py - RY) * 0.03);
          g.lineTo(px - nx * h1, py - ny * h1); g.lineTo(RX - nx * h0, RY - ny * h0); g.closePath();
          g.fillStyle = `rgba(255,214,130,${al * viva})`; g.fill();
        }
        luce(g, px, py, U * 0.16 * (1 + s.colpo * 0.1), 42, 0.55 * viva); luce(g, px, py, U * 0.05, 50, 0.9 * viva);   // la macchia di sole sulla roccia
        for (let i = 0; i < 54; i++) {   // il pulviscolo che danza nella lama
          const f = (hash(i * 1.9 + 0.4) + ts * 0.012 * (hash(i * 4.3) - 0.3) + 1) % 1; if (f > punta) continue;
          const hw = U * (0.012 + 0.03 * punta * f) * 1.5, o = (hash(i * 7.7) - 0.5) * 2 * hw + Math.sin(ts * (0.6 + hash(i * 2.1)) + i) * hw * 0.3;
          luce(g, lerp(RX, 0, f) + nx * o, lerp(RY, 0, f) + ny * o, U * 0.004 * (1 + hash(i * 3.3) * 1.6), 46, viva * (0.35 + 0.65 * Math.abs(Math.sin(ts * 1.7 + i * 2.3))) * (0.7 + s.alti));
        }
      }
      g.globalCompositeOperation = 'source-over';
      // le tre spirali si riempiono d'oro una dopo l'altra, dal bordo fino al cuore; poi tutto il segno arde
      const oro = 1 - tra(sv, 47, 50.5), d = 0.085 * U;
      for (let j = 0; j < 3 && oro > 0.01; j++) {
        const fr = tra(s, 76.4 + j * 1.45, 78 + j * 1.45); if (fr < 0.01) continue;
        const a = -Math.PI / 2 + j * TAU / 3, sx = Math.cos(a) * d, sy = Math.sin(a) * d, p = new Path2D();
        spirale(p, sx, sy, 0.075 * U, lerp(0.075, 0.006, fr) * U, 2.6 * fr, a + Math.PI * 0.9, 1);
        neon(g, p, hsl(44, 100, 62), w * 1.7, (0.9 + s.colpo * 0.5) * oro);
        const ta = a + Math.PI * 0.9 + 2.6 * fr * TAU, tr = lerp(0.075, 0.006, fr) * U, dopo = ts - (78 + j * 1.45);
        g.globalCompositeOperation = 'lighter';
        if (fr < 1) luce(g, sx + Math.cos(ta) * tr, sy + Math.sin(ta) * tr, U * 0.035, 48, oro);
        if (dopo > 0 && dopo < 1.8) luce(g, sx, sy, U * 0.2 * (0.5 + dopo / 1.8), 44, 0.8 * (1 - dopo / 1.8) * oro);
        g.globalCompositeOperation = 'source-over';
        if (dopo > 0 && dopo < 2.2) { const o = new Path2D(); cerchio(o, sx, sy, U * (0.08 + dopo * 0.16)); neon(g, o, hsl(40, 100, 66), w * 0.7, 0.7 * (1 - dopo / 2.2) * oro, false); }
      }
      const arde = tra(s, 80.2, 81.6) * oro;
      if (arde > 0.01) neon(g, st.motivi[0].p, hsl(46, 100, 64), w * 1.3, (0.55 + s.bassi * 0.5) * arde);
    }

    // il grande sole a spirale: tutte le incisioni gli mandano un filo di luce
    if (sole > 0.01) {
      const R = U * 0.3 * sole * (1 + s.bassi * 0.06 + s.colpo * 0.04), giri = lerp(1, 4, sole), rr = -ts * 0.8;
      const sp = new Path2D(), raggi = new Path2D(), anelli = new Path2D(), fili = st.fili;
      spirale(sp, SX, SY, R * 0.03, R * 0.6, giri, rr, 1);
      cerchio(anelli, SX, SY, R * 0.68); cerchio(anelli, SX, SY, R * 0.74);
      for (let i = 0; i < 24; i++) {
        const a = ts * 0.15 + i * TAU / 24, r1 = R * (0.98 + 0.3 * s.v[i * 2] + (i % 2) * 0.12);
        raggi.moveTo(SX + Math.cos(a) * R * 0.82, SY + Math.sin(a) * R * 0.82); raggi.lineTo(SX + Math.cos(a) * r1, SY + Math.sin(a) * r1);
      }
      g.globalCompositeOperation = 'lighter'; luce(g, SX, SY, R * 1.6, 40, 0.5 * sole); luce(g, SX, SY, R * 0.4, 50, 0.9 * sole); g.globalCompositeOperation = 'source-over';
      g.setLineDash([U * 0.02, U * 0.05]); g.lineDashOffset = -ts * U * 0.25;
      neon(g, fili, hsl(45, 100, 65), w * 0.6, 0.45 * sole * tra(sv, 49, 52), false);
      g.setLineDash([]);
      neon(g, sp, hsl(42, 100, 60), w * 1.5, (1 + s.bassi * 0.6) * sole);
      neon(g, anelli, hsl(25, 100, 58), w, (0.6 + s.colpo * 0.6) * sole);
      neon(g, raggi, hsl(35 + 20 * Math.sin(ts), 100, 60), w * 1.4, (0.7 + s.medi * 0.6) * sole);
    }

    // la fiaccola (piantata dopo il primo atto; si spegne quando si accende il fuoco)
    const fv = 1 - tra(sv, 33.5, 36);
    if (fv > 0.01) {
      const fl = 1 + 0.15 * Math.sin(ts * 23) + 0.1 * Math.sin(ts * 37 + 1), manico = new Path2D();
      manico.moveTo(tx + 0.025 * U, ty + 0.17 * U); manico.lineTo(tx, ty + 0.01 * U);
      neon(g, manico, hsl(25, 60, 38), w * 2.2, 0.8 * fv, false);
      const fiamma = new Path2D(), hf = U * 0.07 * fl;
      fiamma.moveTo(tx - 0.018 * U, ty); fiamma.quadraticCurveTo(tx - 0.02 * U, ty - hf * 0.5, tx + Math.sin(ts * 6) * 0.01 * U, ty - hf);
      fiamma.quadraticCurveTo(tx + 0.02 * U, ty - hf * 0.5, tx + 0.018 * U, ty); fiamma.closePath();
      g.globalCompositeOperation = 'lighter';
      luce(g, tx, ty - 0.02 * U, U * 0.2 * fl, 28, 0.35 * fv); luce(g, tx, ty - 0.025 * U, U * 0.06 * fl, 40, 0.85 * fv);
      g.fillStyle = 'rgba(255,150,40,.4)'; g.globalAlpha = fv; g.fill(fiamma); g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      neon(g, fiamma, hsl(42, 100, 62), w * 0.8, fv);
    }
    g.restore();
    // lucciole
    g.globalCompositeOperation = 'lighter';
    const lv = lerp(0.4, 1, tra(sv, 11, 14)) * spegni;
    for (const [a, b, kk] of st.lucciole) {
      const x = (a + 0.03 * Math.sin(s.t * (0.3 + kk) + b * 9) + ts * 0.004 * (kk - 0.5)) % 1, y = (b + 0.03 * Math.cos(s.t * (0.4 + kk) + a * 7)) % 1;
      luce(g, ((x + 1) % 1) * L, ((y + 1) % 1) * A, U * 0.009 * (0.6 + kk), 40 + kk * 40, lv * (0.3 + 0.4 * Math.sin(s.t * 2.2 + kk * 20) + s.alti * 0.4));
    }
    g.globalCompositeOperation = 'source-over';
  },
});

// ---------- Albero cosmico: la storia ----------
// I   Il seme nella terra         sotto terra il seme pulsa; le radici scendono tra i fili di luce del sottosuolo
// II  Il germoglio                il germoglio buca la terra e cresce davvero, ramo dopo ramo; la vista sale con lui; un'alba viola
// III La chioma tocca le stelle   notte: la chioma piena tocca le stelle con fili di luce; aurore; la linfa sale nei rami
// IV  La ruota del cielo          (nuovo) l'albero è l'asse del mondo: il cielo gli gira attorno (le stelle lasciano scie ad arco), il sole e la
//                                 luna si rincorrono sopra la chioma e sotto le radici, il giorno e la notte si alternano, la chioma cambia stagione
// V   I nove mondi                nove sfere di luce tra rami e radici; l'aquila sopra la chioma, il serpente in fondo, lo scoiattolo corre sul tronco
// VI  Il crepuscolo dei mondi     (nuovo) il cielo si fa rosso, il vento scuote i rami e porta le faville; nove fulmini spengono i mondi uno a uno
// VII Pioggia di stelle           le foglie cadono come stelle fin dentro la terra, l'albero torna seme e la vista scende con loro
// I secondi scritti nel codice degli atti di prima sono secondi del racconto (tv, vedi «due orologi»): ALBERO_TAPPE.
const ALBERO_TAPPE = [[0, 0], [12, 11], [25, 23], [38, 35], [54, 35], [68, 48], [84, 48], [97, 60]];
const ALBERO_FULMINI = [3, 5, 1, 2, 6, 7, 0, 8, 4];   // l'ordine in cui i fulmini spengono i mondi: per ultimo quello di mezzo
// un fulmine da (x1, y1) a (x2, y2): una spezzata sempre uguale a sé stessa (seme n), con due rami
function saetta(p, x1, y1, x2, y2, n, k) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const punto = j => { const u = j / 11, o = (hash(n * 7.3 + j * 3.1) - 0.5) * 2 * k * Math.sin(Math.PI * u) * (j % 2 ? 1 : 0.6); return [x1 + dx * u + nx * o, y1 + dy * u + ny * o]; };
  for (let j = 0; j <= 11; j++) { const [x, y] = punto(j); j ? p.lineTo(x, y) : p.moveTo(x, y); }
  for (const j of [3, 6]) {
    let [x, y] = punto(j); const v = hash(n * 3.9 + j) < 0.5 ? -1 : 1;
    p.moveTo(x, y);
    for (let i = 1; i <= 3; i++) { x += dx / 11 * 0.8 + nx * v * k * (0.5 + hash(n + j * 5 + i)); y += dy / 11 * 0.8 + ny * v * k * (0.5 + hash(n + j * 5 + i)); p.lineTo(x, y); }
  }
}

// un ramo e i suoi figli. o.cr è la crescita (0-1), livello per livello; i rami del livello d finiscono in o.liv[d],
// le punte in o.punte (x, y, livello, crescita), il cammino dello scoiattolo in o.catena
function ramifica(o, x, y, ang, len, d, seme, verso, segui) {
  const gd = clamp(o.cr * (o.max + 1) - d, 0, 1);
  if (gd <= 0) return;
  const a = ang + Math.sin(o.t * 0.6 + d * 0.7 + seme) * o.vento, l = len * Math.pow(gd, 0.7);
  const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l;
  const qx = x + Math.cos(a + 0.25 * verso) * l * 0.5, qy = y + Math.sin(a + 0.25 * verso) * l * 0.5;
  o.liv[d].moveTo(x, y); o.liv[d].quadraticCurveTo(qx, qy, x2, y2);
  if (o.linfa && d <= 4) { o.linfa.moveTo(x, y); o.linfa.quadraticCurveTo(qx, qy, x2, y2); }
  if (segui && o.catena) o.catena.push(x2, y2);
  if (d === o.max || gd < 1) { o.punte.push(x2, y2, d, gd); return; }
  const sp = 0.36 + 0.12 * Math.sin(seme * 7.1) + o.apri, k = 0.74 + 0.05 * Math.sin(seme * 3.3);
  ramifica(o, x2, y2, a - sp, len * k, d + 1, seme * 1.7 + 1.3, verso, segui && d % 2 === 0 && d < 3);
  ramifica(o, x2, y2, a + sp * (0.85 + 0.3 * hash(seme)), len * k, d + 1, seme * 1.3 + 2.1, -verso, segui && d % 2 === 1 && d < 3);
}
// un mondo già dipinto (sfera scura, bordo, paralleli, anello): a ogni fotogramma si aggiungono solo il meridiano e la lunetta
function mondoDipinto(R, hh, w) {
  const c = document.createElement('canvas'), m = Math.ceil(R * 2 + w * 4), x = c.getContext('2d'), p = new Path2D(), q = new Path2D();
  c.width = c.height = 2 * m; c.R = R; x.lineCap = x.lineJoin = 'round';
  cerchio(p, m, m, R);
  for (const f of [-0.45, 0, 0.45]) { const rx = R * Math.sqrt(1 - f * f); q.moveTo(m + rx, m + f * R); q.ellipse(m, m + f * R, rx, R * 0.16, 0, 0, TAU); }
  q.moveTo(m + Math.cos(-0.35) * R * 1.75, m + Math.sin(-0.35) * R * 1.75); q.ellipse(m, m, R * 1.75, R * 0.42, -0.35, 0, TAU);
  x.fillStyle = hsl(hh, 70, 12); x.globalAlpha = 0.85; x.fill(p); x.globalAlpha = 1;
  neon(x, p, hsl(hh, 100, 62), w, 0.9);
  neon(x, q, hsl(hh + 20, 100, 70), w * 0.5, 0.7, false);
  return c;
}
// lo scoiattolo di luce, con la testa verso +x (k è circa mezza lunghezza del corpo)
function scoiattolo(p, k, salto) {
  p.moveTo(k * 0.5, 0); p.ellipse(0, 0, k * 0.5, k * 0.27, 0, 0, TAU);
  cerchio(p, k * 0.6, -k * 0.08, k * 0.19);
  p.moveTo(k * 0.58, -k * 0.24); p.lineTo(k * 0.66, -k * 0.44); p.lineTo(k * 0.73, -k * 0.22);
  p.moveTo(-k * 0.45, -k * 0.05); p.quadraticCurveTo(-k * 1.15, -k * 0.2, -k * 0.95, -k * 0.8); p.quadraticCurveTo(-k * 0.7, -k * 1.25, -k * 0.45, -k * 0.85);
  p.moveTo(k * 0.3, k * 0.2); p.lineTo(k * (0.45 + salto * 0.15), k * 0.42);
  p.moveTo(-k * 0.3, k * 0.2); p.lineTo(k * (-0.25 - salto * 0.15), k * 0.44);
}

scena({
  id: 'albero', nome: 'Albero cosmico', tema: 'Simboli antichi',
  storia: [['Il seme nella terra', 12], ['Il germoglio', 13], ['La chioma tocca le stelle', 13], ['La ruota del cielo', 16],
    ['I nove mondi', 14], ['Il crepuscolo dei mondi', 16], ['Pioggia di stelle', 13]],
  foto: 50,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), cx = L / 2, ts = s.ts, w = Math.max(1, U * 0.003), len0 = U * 0.17, SEME = U * 0.06;
    const sv = racconto(st, s, ALBERO_TAPPE, [11, 12, 12, 13, 12]), tv = sv.ts;   // il tempo del racconto di prima
    if (st.misura !== L + 'x' + A) {   // ciò che dipende dalla grandezza (fatto una volta sola)
      st.misura = L + 'x' + A;
      const xs = Math.min(1, L / A / 1.6);
      // la chioma piena, ferma: da qui cadono le foglie e qui si appoggiano stelle e mondi
      const o = { cr: 1, max: 9, t: 0, vento: 0, apri: 0.05, liv: Array.from({ length: 10 }, () => new Path2D()), punte: [] };
      ramifica(o, 0, SEME, -Math.PI / 2, len0, 0, 1, 1, false);
      st.cima = o.punte;
      let x0 = 0, y0 = 0, y1 = -1e9;
      for (let i = 0; i < o.punte.length; i += 4) { x0 = Math.max(x0, Math.abs(o.punte[i])); y0 = Math.min(y0, o.punte[i + 1]); y1 = Math.max(y1, o.punte[i + 1]); }
      st.chioma = [x0, y0, y1];
      st.astri = [];   // nove stelle grandi sopra la chioma, ognuna legata alla foglia più vicina
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + (i + 0.5) * Math.PI / 9, sx = Math.cos(a) * (x0 + U * 0.07), sy = y1 + Math.sin(a) * (y1 - y0 + U * 0.08);
        let best = 0, bd = 1e18;
        for (let j = 0; j < o.punte.length; j += 4) { const d = (o.punte[j] - sx) ** 2 + (o.punte[j + 1] - sy) ** 2; if (d < bd) { bd = d; best = j; } }
        st.astri.push([sx, sy, best]);
      }
      // i nove mondi: x, y, colore (in cima, ai lati della chioma, sulla terra, tra le radici)
      st.mondi = [[0, y0 - U * 0.1, 48], [-x0 * 0.95, y1 - U * 0.03, 130], [x0 * 0.95, y1 - U * 0.03, 185],
        [-U * 0.66 * xs, -U * 0.06, 205], [0, -U * 0.045, 160], [U * 0.66 * xs, -U * 0.06, 12],
        [-U * 0.42 * xs, U * 0.21, 275], [U * 0.42 * xs, U * 0.21, 320], [0, U * 0.33, 230]];
      // il sottosuolo: strati, sassi, fili di luce
      const strati = new Path2D(), sassi = new Path2D(), fili = new Path2D(), r = caso(31);
      for (let k = 1; k <= 5; k++) for (let i = 0; i <= 44; i++) {
        const x = (-1.6 + i * 0.073) * U, y = (k * 0.15 + Math.sin(i * 0.5 + k * 2) * 0.012 + rumore(i * 0.3, k) * 0.02) * U;
        i ? strati.lineTo(x, y) : strati.moveTo(x, y);
      }
      for (let i = 0; i < 26; i++) { const x = (r() * 2.8 - 1.4) * U, y = (0.08 + r() * 0.75) * U, rx = (0.015 + r() * 0.03) * U; sassi.moveTo(x + rx, y); sassi.ellipse(x, y, rx, rx * (0.5 + r() * 0.3), 0, 0, TAU); }
      for (let i = 0; i < 30; i++) {
        let x = (r() * 2.6 - 1.3) * U, y = (0.06 + r() * 0.7) * U, a = r() * TAU, v = (r() - 0.5) * 0.5; fili.moveTo(x, y);
        for (let j = 0; j < 22; j++) { v += (r() - 0.5) * 0.35; a += v * 0.3; x += Math.cos(a) * 0.016 * U; y += Math.sin(a) * 0.011 * U; fili.lineTo(x, y); }
      }
      st.suolo = [strati, sassi, fili];
      // il sottosuolo fermo, dipinto una volta a metà risoluzione (sfocato come uno sfondo lontano); si sposta con la camera
      const sw = Math.max(2.8 * U, L / 0.8 + 0.2 * U), tela = document.createElement('canvas'), tx = tela.getContext('2d');
      tela.width = Math.ceil(sw / 2); tela.height = Math.ceil(0.95 * U / 2);
      tx.scale(0.5, 0.5); tx.translate(sw / 2, 0); tx.lineCap = tx.lineJoin = 'round';
      neon(tx, strati, hsl(290, 45, 35), w * 0.5, 0.45, false);
      tx.fillStyle = '#0b0610'; tx.fill(sassi); neon(tx, sassi, hsl(275, 40, 45), w * 0.4, 0.3, false);
      neon(tx, fili, hsl(175, 90, 55), w * 0.4, 0.35, false);
      // due pietre sepolte con le tacche dell'ogham e tre ammoniti fossili (spirali con le costole)
      const pietre = new Path2D(), tacche = new Path2D(), fossili = new Path2D();
      for (const [px, py, h, inc, n] of [[-0.78, 0.4, 0.17, -0.2, 3], [0.82, 0.52, 0.15, 0.25, 7]]) {
        tx.save(); tx.translate(px * U, py * U); tx.rotate(inc);
        const p = new Path2D(); pietraEretta(p, 0, 0, h * 0.4 * U, h * U, n); tx.fillStyle = '#120b16'; tx.fill(p); neon(tx, p, hsl(270, 40, 50), w * 0.5, 0.4, false);
        const t = new Path2D(), xs = -h * 0.12 * U; t.moveTo(xs, -h * 0.08 * U); t.lineTo(xs, -h * 0.9 * U);
        for (let i = 0; i < 9; i++) { const y = -(0.15 + i * 0.08) * h * U, k = 1 + (i * 3 + n) % 4, d = i % 3; t.moveTo(xs - (d === 1 ? 0.06 : 0) * h * U, y); t.lineTo(xs + (d === 0 ? 0.1 : d === 1 ? 0.06 : -0.1) * h * U * k * 0.5, y + (d === 2 ? 0.02 : 0) * h * U); }
        neon(tx, t, hsl(150, 90, 60), w * 0.5, 0.6, false);
        tx.restore();
      }
      for (const [fx, fy, fr, fa] of [[-0.35, 0.55, 0.035, 0.5], [0.42, 0.3, 0.028, 2.1], [0.15, 0.68, 0.04, 4]]) {
        const X = fx * U, Y = fy * U, R = fr * U;
        spirale(fossili, X, Y, R * 0.08, R, 3, fa, 1);
        for (let i = 0; i < 26; i++) { const u = i / 26, a = fa + u * 3 * TAU, r = lerp(R * 0.08, R, u); if (u > 0.4) { fossili.moveTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); fossili.lineTo(X + Math.cos(a) * r * 0.72, Y + Math.sin(a) * r * 0.72); } }
      }
      neon(tx, fossili, hsl(35, 80, 55), w * 0.4, 0.45, false);
      st.suoloTela = tela; st.suoloW = sw;
      st.mondiTele = st.mondi.map(([, , hh], i) => mondoDipinto(U * (i === 4 ? 0.04 : 0.05), hh, w));
      st.stelle = Array.from({ length: 160 }, (_, i) => [hash(i * 1.7 + 0.3), hash(i * 3.1 + 2.2), hash(i * 5.3 + 1.1), hash(i * 2.9 + 4.4) * TAU]);
    }
    const [x0, y0, y1] = st.chioma;

    // la «camera»: sotto terra col seme, sale con l'albero, si allontana per i nove mondi, ridiscende con le foglie
    let base = lerp(0.3, 0.72, tra(sv, 12, 22));
    base = lerp(base, 0.69, tra(sv, 23, 28)); base = lerp(base, 0.64, tra(sv, 35, 39)); base = A * lerp(base, 0.28, tra(sv, 52, 59.5));
    const z = lerp(lerp(1, 0.8, tra(sv, 35, 39)), 1, tra(sv, 52, 59));
    // ATTO IV · la ruota del cielo: «giro» è l'angolo di cui il cielo ha girato attorno alla cima dell'albero (un giro intero
    // nell'atto: parte piano, corre, si ferma dov'era), «corsa» quanto va veloce (0-1). Il sole fa due giri, la luna gli sta di fronte
    const q4 = clamp(ts - 38, 0, 16), giro = TAU * (q4 / 16 - Math.sin(TAU * q4 / 16) / TAU), corsa = (1 - Math.cos(TAU * q4 / 16)) / 2;
    const ruota = tra(s, 38.3, 40.5) * (1 - tra(s, 51.8, 53.8)), xs = Math.min(1, L / A / 1.6);
    const OY = -0.16 * U, ORX = 0.76 * U * xs, ORY = 0.44 * U, psi = Math.PI / 2 + 2 * giro;
    const soleX = Math.cos(psi) * ORX, soleY = OY + Math.sin(psi) * ORY, lunaX = -Math.cos(psi) * ORX, lunaY = OY - Math.sin(psi) * ORY;
    const giorno = ruota * liscio((0.04 * U - soleY) / (0.22 * U));
    // ATTO VI · il crepuscolo dei mondi: il rosso del cielo, la tempesta, il lampo dell'ultimo fulmine
    const q6 = ts - 68, rosso = tra(s, 68.3, 71.5) * (1 - tra(s, 84.5, 89)), tempesta = tra(s, 69, 72) * (1 - tra(s, 83, 86));
    const tFulmine = i => 70.2 + i * 1.25;
    let lampo = 0;
    if (q6 > 0 && q6 < 16) for (let i = 0; i < 9; i++) { const d = ts - tFulmine(i); if (d >= 0 && d < 1) lampo = Math.max(lampo, Math.exp(-d * 5)); }

    // il cielo: notte, un'alba viola mentre cresce il germoglio, poi notte cosmica
    const alba = peso(sv, 1, 5), pb = clamp(base / A, 0.02, 0.98);
    const cielo = g.createLinearGradient(0, 0, 0, A);
    cielo.addColorStop(0, hsl(lerp(lerp(255, 212, giorno), 345, rosso), 70, lerp(5, 9, alba) + 15 * giorno + 3 * rosso));
    cielo.addColorStop(pb * 0.6, hsl(lerp(lerp(266, 190, giorno), 352, rosso), lerp(62, 70, giorno), lerp(9, 16, alba) + 20 * giorno + 6 * rosso));
    cielo.addColorStop(pb * 0.97, hsl(lerp(lerp(lerp(275, 330, alba), 165, giorno), 14, rosso), lerp(55, 70, alba) + 20 * rosso, lerp(13, 27, alba) + 22 * giorno + 14 * rosso));
    cielo.addColorStop(pb, '#0d0710'); cielo.addColorStop(1, '#0d0710');
    sfondo(g, L, A, s, cielo, 0.55);
    const vs = (lerp(0.5, 0.2, alba) + 0.5 * tra(sv, 23, 27)) * (1 - 0.7 * giorno) * (1 - 0.5 * rosso);
    // le stelle: nell'atto IV girano attorno alla cima dell'albero (il polo) e lasciano una scia ad arco, lunga quanto corrono
    const poloY = base + (y0 - 0.03 * U) * z, cg = Math.cos(giro), sg = Math.sin(giro), scia = corsa * 0.5;
    const scie = scia > 0.01 ? [new Path2D(), new Path2D(), new Path2D()] : null;
    // (le stelle vanno in 16 gruppi di trasparenza, un riempimento per gruppo invece di 160)
    const NB = 16, gruppi = new Array(NB + 1).fill(null);
    st.stelle.forEach(([x, y, k, f], i) => {
      let px = x * L, py = y * A * 0.97;
      if (giro > 0 && giro < TAU) {
        const dx = px - cx, dy = py - poloY; px = cx + dx * cg - dy * sg; py = poloY + dx * sg + dy * cg;
        if (scie && py < base + U * 0.1) { const rr = Math.hypot(dx, dy), th = Math.atan2(py - poloY, px - cx); scie[i % 3].moveTo(cx + Math.cos(th - scia) * rr, poloY + Math.sin(th - scia) * rr); scie[i % 3].arc(cx, poloY, rr, th - scia, th); }
      }
      if (py > base - U * 0.02 || px < 0 || px > L || py < 0) return;
      const a = vs * (0.3 + 0.7 * Math.abs(Math.sin(ts * (0.4 + k) + f))) * (0.7 + s.alti * 0.6), r = U * (0.001 + k * 0.002);
      const b = Math.round(Math.min(1, a) * NB); if (b <= 0) return;
      (gruppi[b] || (gruppi[b] = new Path2D())).rect(px - r, py - r, 2 * r, 2 * r);
    });
    g.fillStyle = '#e8eeff';
    for (let b = 1; b <= NB; b++) if (gruppi[b]) { g.globalAlpha = b / NB; g.fill(gruppi[b]); }
    g.globalAlpha = 1;
    if (scie) {
      // altre stelle, che si vedono solo mentre il cielo corre: riempiono gli angoli che girando resterebbero vuoti
      for (let i = 0; i < 110; i++) {
        const rr = U * (0.1 + 1.25 * hash(i * 2.7 + 0.9)), th = hash(i * 5.1 + 3.3) * TAU + giro;
        if (poloY + Math.sin(th) * rr > base + U * 0.1) continue;
        scie[i % 3].moveTo(cx + Math.cos(th - scia) * rr, poloY + Math.sin(th - scia) * rr); scie[i % 3].arc(cx, poloY, rr, th - scia, th);
      }
      // la ruota: due cerchi graduati attorno al polo, che girano col cielo
      const cerchi = new Path2D();
      for (const [rr, n] of [[U * 0.17, 12], [U * 0.66, 36]]) {
        cerchio(cerchi, cx, poloY, rr); cerchio(cerchi, cx, poloY, rr * 1.05);
        for (let i = 0; i < n; i++) { const a = giro + i * TAU / n, k = i % 3 ? 1.05 : 1.12; cerchi.moveTo(cx + Math.cos(a) * rr, poloY + Math.sin(a) * rr); cerchi.lineTo(cx + Math.cos(a) * rr * k, poloY + Math.sin(a) * rr * k); }
      }
      neonLieve(g, cerchi, hsl(48, 90, 62), w * 0.5, 0.4 * corsa * ruota);
      // le scie: una passata sola per colore (sono tante e lunghe), l'alone soltanto a un terzo di loro
      const fs = (0.5 + s.alti * 0.5) * Math.min(1, corsa * 3) * (1 - 0.45 * giorno), ws = Math.max(1, U * 0.0016);
      g.globalCompositeOperation = 'lighter';
      scie.forEach((p, i) => { g.strokeStyle = hsl([200, 48, 300][i], 90, 74); g.globalAlpha = Math.min(1, 0.9 * fs); g.lineWidth = ws; g.stroke(p); });
      g.globalAlpha = Math.min(1, 0.3 * fs); g.lineWidth = ws * 3.5; g.stroke(scie[2]);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    if (rosso > 0.01) {   // il tramonto di sangue, dalla parte opposta all'alba del germoglio
      g.globalCompositeOperation = 'lighter'; luce(g, cx - U * 0.62, base, U * 0.7, 8, 0.45 * rosso); luce(g, cx - U * 0.62, base, U * 0.16, 28, 0.6 * rosso);
      if (lampo > 0.02) { g.fillStyle = `rgba(190,170,255,${0.16 * lampo})`; g.fillRect(0, 0, L, base); }
      g.globalCompositeOperation = 'source-over';
    }
    if (alba > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, cx + U * 0.6, base, U * 0.55, 330, 0.4 * alba); luce(g, cx + U * 0.6, base, U * 0.15, 30, 0.5 * alba); g.globalCompositeOperation = 'source-over'; }
    g.fillStyle = '#0d0710'; g.fillRect(0, base, L, A - base);
    // aurore
    const aur = tra(sv, 23, 27) * (1 - tra(sv, 37, 40)) * (1 - tra(s, 38.5, 41.5));   // con la ruota del cielo le aurore se ne vanno
    if (aur > 0.01) for (let i = 0; i < 3; i++) {
      const p = new Path2D();
      for (let k = 0; k <= 40; k++) { const x = k / 40 * L, y = A * (0.12 + i * 0.07) + Math.sin(k * 0.35 + ts * 0.35 + i * 2) * A * 0.04; k ? p.lineTo(x, y) : p.moveTo(x, y); }
      neon(g, p, hsl(140 + i * 60 + 30 * Math.sin(ts * 0.1), 100, 55), U * 0.006, (0.25 + s.alti * 0.5) * aur, false);
    }

    g.save(); g.translate(cx + (hash(Math.floor(ts * 30)) - 0.5) * U * 0.012 * lampo, base + (hash(Math.floor(ts * 30) + 9) - 0.5) * U * 0.012 * lampo); g.scale(z, z);
    // sotto terra: strati, sassi e fili di luce che scorrono (vivi soprattutto all'inizio e alla fine)
    const [strati, sassi, fili] = st.suolo;
    const sotto = Math.max(peso(sv, 0, 4), tra(sv, 52, 58));
    g.globalAlpha = lerp(0.7, 1, sotto); g.drawImage(st.suoloTela, -st.suoloW / 2, 0, st.suoloW, st.suoloTela.height * 2); g.globalAlpha = 1;
    if (sotto > 0.03) {   // la luce che scorre nei fili, quando la storia è sotto terra
      g.setLineDash([U * 0.015, U * 0.05]); g.lineDashOffset = -ts * U * 0.08;
      neon(g, fili, hsl(165, 100, 70), w * 0.7, (0.2 + 0.6 * sotto) * (0.6 + s.colpo * 0.6), false);
      g.setLineDash([]);
    }
    const h0 = 290 + 40 * Math.sin(s.fase * 0.07), hT = lerp(115, h0, tra(sv, 17, 27));
    const terra = new Path2D(); terra.moveTo(-L, 0); terra.lineTo(L, 0);
    neon(g, terra, hsl(lerp(115, h0, tra(sv, 17, 27)) - 40, 100, 60), Math.max(1, U * 0.002), 0.5);
    if (ruota > 0.01) {   // il sole e la luna si rincorrono: sopra la chioma, giù oltre l'orizzonte, sotto le radici
      const orbite = new Path2D(), k = U * 0.05, sole = new Path2D(), raggi = new Path2D(), cuore = new Path2D();
      const sottoS = lerp(1, 0.55, liscio(soleY / (0.08 * U))), sottoL = lerp(1, 0.55, liscio(lunaY / (0.08 * U)));
      orbite.ellipse(0, OY, ORX, ORY, 0, psi - 1.1 * corsa - 0.02, psi);
      const codaL = new Path2D(); codaL.ellipse(0, OY, ORX, ORY, 0, psi + Math.PI - 1.1 * corsa - 0.02, psi + Math.PI);
      neonLieve(g, orbite, hsl(40, 100, 62), w * 1.4, 0.5 * ruota * sottoS); neonLieve(g, codaL, hsl(212, 100, 70), w * 1.2, 0.45 * ruota * sottoL);
      g.globalCompositeOperation = 'lighter';
      luce(g, soleX, soleY, k * 6.5, 40, 0.42 * ruota * sottoS); luce(g, soleX, soleY, k * 2.2, 48, 0.8 * ruota * sottoS);
      luce(g, lunaX, lunaY, k * 4, 215, 0.4 * ruota * sottoL);
      g.globalCompositeOperation = 'source-over';
      cerchio(sole, soleX, soleY, k); cerchio(sole, soleX, soleY, k * 0.82);
      spirale(cuore, soleX, soleY, k * 0.06, k * 0.74, 2.5, -ts * 1.3, 1);
      for (let i = 0; i < 16; i++) { const a = ts * 0.5 + i * TAU / 16, r1 = k * (i % 2 ? 1.45 : 1.85) * (1 + s.v[i * 2] * 0.3); raggi.moveTo(soleX + Math.cos(a) * k * 1.15, soleY + Math.sin(a) * k * 1.15); raggi.lineTo(soleX + Math.cos(a) * r1, soleY + Math.sin(a) * r1); }
      g.globalAlpha = 0.85 * ruota; g.fillStyle = '#2a1602'; g.fill(sole); g.globalAlpha = 1;
      neon(g, sole, hsl(44, 100, 62), w, ruota * sottoS); neon(g, cuore, hsl(52, 100, 70), w * 0.8, (0.8 + s.bassi * 0.5) * ruota * sottoS, false);
      neon(g, raggi, hsl(34, 100, 60), w * 0.9, (0.7 + s.colpo * 0.5) * ruota * sottoS, false);
      const disco = new Path2D(), lit = new Path2D(), m = k * 0.8;
      cerchio(disco, lunaX, lunaY, m); faseLuna(lit, lunaX, lunaY, m, 0.12 + 0.3 * q4 / 16);
      g.globalAlpha = ruota; g.fillStyle = '#0b0e1e'; g.fill(disco); g.globalAlpha = ruota * sottoL; g.fillStyle = '#e6ecff'; g.fill(lit); g.globalAlpha = 1;
      neon(g, disco, hsl(215, 80, 70), w * 0.8, 0.6 * ruota * sottoL);
    }

    // l'albero che cresce (e alla fine torna seme), con le radici
    const cr = tra(sv, 11.5, 24) * (1 - tra(sv, 52.5, 58.5)), rc = tra(sv, 1, 16) * (1 - tra(sv, 53, 59));
    // la tempesta dell'atto VI: i rami si piegano di più e tremano più in fretta (il tempo del vento corre); l'albero si fa livido, azzurro contro il cielo rosso
    const tVento = s.t + 3.5 * clamp(q6 - 1.5, 0, 15.5), stag = q4 < 16 ? giro * 360 / TAU : 0;   // stag: le stagioni, un giro di colori insieme al cielo
    const o = { cr, max: 9, t: tVento, vento: 0.05 * (1 + s.medi * 1.5) * (1 + 1.5 * tempesta), apri: s.bassi * 0.14, liv: Array.from({ length: 10 }, () => new Path2D()), punte: [], linfa: new Path2D(), catena: [0, 0] };
    const r = { cr: rc, max: 7, t: s.t, vento: 0.05, apri: s.bassi * 0.1, liv: Array.from({ length: 8 }, () => new Path2D()), punte: [] };
    if (cr > 0) ramifica(o, 0, SEME, -Math.PI / 2, len0, 0, 1, 1, true);
    if (rc > 0) ramifica(r, 0, SEME, Math.PI / 2, U * 0.075, 0, 5, 1, false);
    // i nove mondi e i loro fili verso l'albero (dietro i rami)
    // (nell'atto VI ogni mondo si spegne quando lo coglie il suo fulmine, e non torna)
    const mondiV = st.mondi.map((m, i) => { const t0 = 35.4 + [4, 0, 8, 1, 2, 3, 5, 6, 7].indexOf(i) * 0.85, tf = tFulmine(ALBERO_FULMINI.indexOf(i)); return [t0, tra(sv, t0, t0 + 0.8) * (1 - tra(sv, 48.5, 51.5)) * (1 - tra(s, tf, tf + 0.3))]; });
    if (tv > 35 && tv < 52) {
      const legami = new Path2D();
      st.mondi.forEach(([mx, my], i) => {
        const ap = mondiV[i][1]; if (ap < 0.05 || i === 4) return;
        const q = my > 0 ? r.punte : o.punte; let bx = 0, by = 0, bd = 1e18;
        for (let j = 0; j < q.length; j += 4) { const d = (q[j] - mx) ** 2 + (q[j + 1] - my) ** 2; if (d < bd) { bd = d; bx = q[j]; by = q[j + 1]; } }
        if (bd < 1e18) { legami.moveTo(mx, my); legami.quadraticCurveTo((mx + bx) / 2, Math.min(my, by) - U * 0.04, bx, by); }
      });
      g.setLineDash([U * 0.012, U * 0.03]); g.lineDashOffset = -ts * U * 0.12;
      neon(g, legami, hsl(55, 100, 70), w * 0.6, 0.55 * tra(sv, 36, 38) * (1 - tra(sv, 48.5, 51)), false);
      g.setLineDash([]);
    }
    r.liv.forEach((p, d) => (d >= 4 ? neonLieve : neon)(g, p, hsl(h0 - 80 + d * 8, 90, 50), Math.max(1, U * 0.009 * Math.pow(0.72, d)), (0.35 + s.bassi * 0.4) * (0.6 + 0.4 * rc), false));
    o.liv.forEach((p, d) => (d >= 6 ? neonLieve : neon)(g, p, hsl(lerp(hT + d * 16 + stag, 128 + d * 5, 0.75 * rosso), 100, 58 + 6 * rosso), Math.max(1, U * 0.012 * Math.pow(0.72, d) * lerp(0.5, 1, cr)), 0.55 + s.medi * 0.6 + lampo * 0.7, d < 3));
    const lf = tra(sv, 14, 18) * (1 - tra(sv, 50, 53));   // la linfa che sale
    if (lf > 0.01) { g.setLineDash([U * 0.02, U * 0.07]); g.lineDashOffset = -ts * U * 0.22; neon(g, o.linfa, hsl(hT + 60, 100, 75), w * 1.2, lf * (0.35 + s.colpo * 0.9)); g.setLineDash([]); }

    // il seme che pulsa (all'inizio e alla fine), con le sue onde
    const semeV = Math.max(1 - tra(sv, 15, 19), tra(sv, 54, 59.5));
    if (semeV > 0.01) {
      const pul = 1 + s.bassi * 0.25 + s.colpo * 0.2, p = new Path2D();
      for (let i = 0; i < 3; i++) { const f = (ts * 0.45 + i / 3) % 1, q = new Path2D(); cerchio(q, 0, SEME, U * (0.03 + f * 0.25)); neon(g, q, hsl(50, 100, 65), w * 0.6, (1 - f) * 0.5 * semeV, false); }
      g.globalCompositeOperation = 'lighter'; luce(g, 0, SEME, U * 0.1 * pul, 45, 0.6 * semeV); luce(g, 0, SEME, U * 0.035 * pul, 55, 0.9 * semeV); g.globalCompositeOperation = 'source-over';
      p.ellipse(0, SEME, U * 0.016 * pul, U * 0.024 * pul, 0.3, 0, TAU);
      g.fillStyle = hsl(42, 90, 55, semeV); g.fill(p); neon(g, p, hsl(50, 100, 68), w, semeV);
    }
    // i nove mondi: sfere con paralleli, un meridiano che gira, un anello e una piccola luna
    st.mondi.forEach(([mx0, my0, hh], i) => {
      const [t0, ap] = mondiV[i]; if (ap < 0.01) return;
      const R = U * (i === 4 ? 0.04 : 0.05) * ap * (1 + s.v[(i * 5) % 48] * 0.3), mx = mx0 + Math.sin(ts * 0.5 + i) * U * 0.008, my = my0 + Math.cos(ts * 0.4 + i * 2) * U * 0.008;
      g.globalCompositeOperation = 'lighter';
      luce(g, mx, my, R * 3.2, hh, 0.45 * ap);
      if (tv > t0 && tv - t0 < 1.3) luce(g, mx, my, R * 7, hh, 0.6 * (1 - (tv - t0) / 1.3));
      if (s.colpo > 0.05) luce(g, mx, my, R * 1.4, hh, 0.35 * s.colpo * ap);
      g.globalCompositeOperation = 'source-over';
      const tela = st.mondiTele[i], kk = R / tela.R, q = new Path2D(), m = Math.cos(ts * 0.9 + i);
      g.globalAlpha = Math.min(1, ap * 1.3); g.drawImage(tela, mx - tela.width / 2 * kk, my - tela.height / 2 * kk, tela.width * kk, tela.height * kk); g.globalAlpha = 1;
      q.moveTo(mx, my - R); q.ellipse(mx, my, R * Math.abs(m) + 0.01, R, 0, -Math.PI / 2, Math.PI * 1.5);
      neon(g, q, hsl(hh + 20, 100, 70), w * 0.5, 0.7 * ap, false);
      const c = Math.cos(-0.35), sn = Math.sin(-0.35), lu = ts * 1.6 + i, lx = Math.cos(lu) * R * 1.75, ly = Math.sin(lu) * R * 0.42;
      g.globalCompositeOperation = 'lighter'; luce(g, mx + lx * c - ly * sn, my + lx * sn + ly * c, R * 0.35, hh + 40, ap); g.globalCompositeOperation = 'source-over';
    });
    // il serpente attorno al mondo più basso
    const serpe = tra(sv, 38, 40) * (1 - tra(sv, 48, 50.5)) * (1 - tra(s, tFulmine(7) + 0.2, tFulmine(7) + 1.6));
    if (serpe > 0.01) {
      const [mx, my] = st.mondi[8], Rr = U * 0.085, p = new Path2D(), a0 = ts * 0.7;
      let hx = 0, hy = 0, ha = 0;
      for (let i = 0; i <= 60; i++) {
        const u = i / 60, a = a0 + u * TAU * 0.85, rr = Rr + Math.sin(u * 28 - ts * 4) * U * 0.008;
        hx = mx + Math.cos(a) * rr; hy = my + Math.sin(a) * rr * 0.75; ha = a;
        i ? p.lineTo(hx, hy) : p.moveTo(hx, hy);
      }
      const tx = -Math.sin(ha), ty = Math.cos(ha) * 0.75, tl = Math.hypot(tx, ty), k = U * 0.02;
      p.moveTo(hx, hy); p.lineTo(hx + (tx / tl) * k * 1.6 - (ty / tl) * k * 0.6, hy + (ty / tl) * k * 1.6 + (tx / tl) * k * 0.6);
      p.lineTo(hx + (tx / tl) * k * 2.2, hy + (ty / tl) * k * 2.2);
      p.lineTo(hx + (tx / tl) * k * 1.6 + (ty / tl) * k * 0.6, hy + (ty / tl) * k * 1.6 - (tx / tl) * k * 0.6); p.closePath();
      neon(g, p, hsl(125, 100, 52), w * 1.5, (0.7 + s.bassi * 0.6) * serpe);
      g.globalCompositeOperation = 'lighter'; luce(g, hx + (tx / tl) * k * 1.6, hy + (ty / tl) * k * 1.6, k * 0.5, 0, serpe); g.globalCompositeOperation = 'source-over';
    }
    // l'aquila che plana sopra la chioma
    const aq = tra(sv, 37.5, 39.5) * (1 - tra(sv, 48, 50));
    if (aq > 0.01) {
      const ex = Math.sin(ts * 0.45) * x0 * 0.85, ey = y0 - U * 0.03 + Math.cos(ts * 0.9) * U * 0.025, fl = Math.sin(ts * 4.5), k = U * 0.1, p = new Path2D();
      for (const sx of [-1, 1]) {
        p.moveTo(ex + sx * k * 0.08, ey - k * 0.05);
        p.quadraticCurveTo(ex + sx * k * 0.5, ey - k * (0.35 + 0.35 * fl), ex + sx * k * 1.05, ey - k * (0.15 + 0.6 * fl));
        p.quadraticCurveTo(ex + sx * k * 0.75, ey - k * 0.1 * fl, ex + sx * k * 0.7, ey + k * 0.1 - k * 0.1 * fl);
        p.quadraticCurveTo(ex + sx * k * 0.35, ey + k * 0.04, ex + sx * k * 0.08, ey + k * 0.12);
      }
      p.moveTo(ex + k * 0.09, ey + k * 0.05); p.ellipse(ex, ey + k * 0.05, k * 0.09, k * 0.22, 0, 0, TAU);
      cerchio(p, ex, ey - k * 0.25, k * 0.07); p.moveTo(ex, ey - k * 0.2); p.lineTo(ex + k * 0.03, ey - k * 0.12);
      p.moveTo(ex - k * 0.08, ey + k * 0.24); p.lineTo(ex, ey + k * 0.45); p.lineTo(ex + k * 0.08, ey + k * 0.24);
      g.globalCompositeOperation = 'lighter'; luce(g, ex, ey, k * 1.3, 40, 0.35 * aq); g.globalCompositeOperation = 'source-over';
      neon(g, p, hsl(40, 100, 72), w * 1.2, (1 + s.colpo * 0.6) * aq);
    }
    // lo scoiattolo di luce che corre su e giù per il tronco
    const sq = tra(sv, 37, 39) * (1 - tra(sv, 48, 50)), cat = o.catena;
    if (sq > 0.01 && cat.length >= 6) {
      let tot = 0; const lun = [];
      for (let i = 2; i < cat.length; i += 2) { const l = Math.hypot(cat[i] - cat[i - 2], cat[i + 1] - cat[i - 1]); lun.push(l); tot += l; }
      const f = ((ts - 37) / 3.2) % 2, sale = f < 1, u = liscio(sale ? f : 2 - f);
      let d = u * tot, i = 0;
      while (i < lun.length - 1 && d > lun[i]) { d -= lun[i]; i++; }
      const e = lun[i] ? d / lun[i] : 0, ax = cat[i * 2], ay = cat[i * 2 + 1], bx = cat[i * 2 + 2], by = cat[i * 2 + 3];
      const px = lerp(ax, bx, e), py = lerp(ay, by, e), dir = Math.atan2(by - ay, bx - ax) + (sale ? 0 : Math.PI);
      g.save(); g.translate(px, py); g.rotate(dir);
      const p = new Path2D(); scoiattolo(p, U * 0.05, Math.abs(Math.sin(ts * 14)));
      g.translate(0, -U * 0.018 * Math.abs(Math.sin(ts * 7)));
      neon(g, p, hsl(18, 100, 62), w * 1.2, (1.1 + s.alti * 0.6) * sq);
      g.restore();
      g.globalCompositeOperation = 'lighter'; luce(g, px, py, U * 0.07, 30, 0.55 * sq); g.globalCompositeOperation = 'source-over';
    }

    // ATTO VI · i nove fulmini: ognuno scende dal cielo su un mondo, che va in frantumi e resta una brace
    if (q6 > 0 && tv < 52) {
      const cima = -base / z - U * 0.02, braci = 1 - tra(sv, 48.5, 51);
      for (let i = 0; i < 9; i++) {
        const d = ts - tFulmine(i); if (d < 0) continue;
        const [mx, my, hh] = st.mondi[ALBERO_FULMINI[i]];
        if (d < 0.5) {   // il fulmine: guizza due volte e sparisce
          const p = new Path2D(), f = (1 - d / 0.5) * (Math.sin(d * 55) > -0.3 ? 1 : 0.35);
          saetta(p, mx * 0.45 + (hash(i * 9.7) - 0.5) * U * 0.5, cima, mx, my, i + 1, U * 0.05);
          neon(g, p, hsl(262, 100, 82), w * 2.4, 1.4 * f);
          g.globalCompositeOperation = 'lighter'; luce(g, mx, my, U * 0.3, 255, 0.9 * f); luce(g, mx, my, U * 0.1, 50, f); g.globalCompositeOperation = 'source-over';
        }
        if (d < 1.6) {   // il mondo in frantumi: un anello che si allarga e schegge di luce
          const e = d / 1.6, an = new Path2D(); cerchio(an, mx, my, U * (0.05 + 0.2 * e));
          neon(g, an, hsl(hh, 100, 68), w * 0.8, (1 - e) * 0.9, false);
          g.globalCompositeOperation = 'lighter';
          for (let j = 0; j < 14; j++) { const b = j * TAU / 14 + i, v = 0.5 + hash(i * 3.1 + j * 1.7); luce(g, mx + Math.cos(b) * U * 0.2 * e * v, my + Math.sin(b) * U * 0.2 * e * v + U * 0.05 * e * e, U * 0.011 * (1 - e * 0.5), hh + j * 4, 1 - e); }
          g.globalCompositeOperation = 'source-over';
        }
        g.globalCompositeOperation = 'lighter'; luce(g, mx, my, U * 0.022 * (1 + 0.3 * Math.sin(ts * 5 + i)), 14, 0.7 * braci * Math.min(1, d * 2)); g.globalCompositeOperation = 'source-over';
      }
    }
    g.globalCompositeOperation = 'lighter';
    if (tempesta > 0.01) for (let i = 0; i < 56; i++) {   // le faville portate dal vento, dal tramonto verso destra
      const u = (hash(i * 1.9 + 0.2) + ts * (0.16 + 0.2 * hash(i * 4.7))) % 1, x = (u * 2.6 - 1.3) * U / z;
      const y = -U * (0.04 + 0.72 * hash(i * 7.3)) - u * U * 0.1 + Math.sin(ts * (1.5 + hash(i * 2.2)) + i) * U * 0.02;
      luce(g, x, y, U * 0.006 * (1 + hash(i * 3.7) * 1.4), 14 + (i % 4) * 9, tempesta * Math.sin(Math.PI * u) * (0.45 + 0.55 * Math.abs(Math.sin(ts * 4 + i))));
    }
    // foglie di luce sulle punte (finché non cadono) e gemme che crescono; luci sulle punte delle radici
    for (let i = 0, n = 0; i < o.punte.length; i += 4, n++) {
      const x = o.punte[i], y = o.punte[i + 1];
      if (o.punte[i + 2] === 9) {
        if (tv >= 48.3 + hash(n * 3.17) * 3.9) continue;
        const b = s.v[n % 48]; luce(g, x, y, U * 0.008 * (0.7 + b * 2.2), lerp(h0 + 90 + (n % 7) * 18 + stag, 108 + (n % 7) * 5, 0.8 * rosso), 0.35 + b * 0.7);
      } else luce(g, x, y, U * 0.009 * (0.6 + o.punte[i + 3]), hT + 60, 0.75);
    }
    // le luci sulle punte delle radici sono tutte uguali: quattro dischi sovrapposti che rifanno la sfumatura di luce(),
    // quattro riempimenti in tutto invece di 128 immagini (erano la parte più pesante della scena)
    if (r.punte.length) {
      const rr = U * 0.006, al = Math.min(1, 0.4 + s.bassi * 0.4), hr = h0 - 90, dischi = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      for (let i = 0; i < r.punte.length; i += 4) { const x = r.punte[i], y = r.punte[i + 1]; [1, 0.7, 0.42, 0.16].forEach((k, j) => cerchio(dischi[j], x, y, rr * k)); }
      [[hsl(hr, 100, 50), 0.05], [hsl(hr, 100, 55), 0.12], [hsl(hr, 100, 72), 0.43], ['#fff', 0.37]].forEach(([c, a], j) => { g.fillStyle = c; g.globalAlpha = al * a; g.fill(dischi[j]); });
      g.globalAlpha = 1;
    }
    // il germoglio buca la terra: uno sbuffo di luce
    const sb = tv - 12.5;
    if (sb > 0 && sb < 1.6) for (let i = 0; i < 14; i++) {
      const a = -Math.PI * (0.1 + 0.8 * hash(i * 2.3)), d = U * (0.05 + 0.15 * hash(i * 4.1)) * liscio(sb / 1.6);
      luce(g, Math.cos(a) * d, Math.sin(a) * d * 0.7, U * 0.012, 100 + i * 5, 1 - sb / 1.6);
    }
    // le stelle grandi che la chioma tocca, con i fili di luce
    const astri = tra(sv, 24, 28) * (1 - tra(sv, 50, 54));
    if (astri > 0.01) {
      const filiS = new Path2D(), croci = new Path2D(), q = cr >= 1 ? o.punte : st.cima;
      st.astri.forEach(([sx, sy, j], i) => {
        const tf = tra(sv, 25 + i * 0.4, 26.5 + i * 0.4), tx = q[j] ?? st.cima[j], ty = q[j + 1] ?? st.cima[j + 1];
        filiS.moveTo(tx, ty); filiS.lineTo(lerp(tx, sx, tf), lerp(ty, sy, tf));
        const rr = U * 0.022 * (1 + s.alti) * astri; croci.moveTo(sx - rr, sy); croci.lineTo(sx + rr, sy); croci.moveTo(sx, sy - rr * 1.4); croci.lineTo(sx, sy + rr * 1.4);
        luce(g, sx, sy, U * 0.03 * (1 + s.colpo * 0.5 + tf * 0.4), 200 + i * 12, astri * (0.6 + 0.4 * Math.sin(ts * 2 + i)));
      });
      neon(g, filiS, hsl(190, 100, 70), w * 0.5, 0.6 * astri, false);
      neon(g, croci, hsl(210, 80, 85), w * 0.5, astri);
    }
    // le foglie cadono come stelle e si posano nella terra, dove diventano semi e si spengono
    if (tv > 48.3) {
      const scint = new Path2D();
      for (let n = 0; n < st.cima.length / 4; n++) {
        const a = tv - 48.3 - hash(n * 3.17) * 3.9; if (a < 0) continue;
        const fx = st.cima[n * 4], fy = st.cima[n * 4 + 1], fondo = U * (0.03 + 0.12 * hash(n * 5.3));
        const tocca = (-0.06 + Math.sqrt(0.0036 + 0.072 * (fondo - fy) / U)) / 0.036, aa = Math.min(a, tocca);
        const vita = 1 - clamp((a - tocca) / 2.5, 0, 1); if (vita <= 0) continue;
        const x = fx + Math.sin(aa * 1.7 + n) * U * 0.03 * Math.min(1, aa) + (hash(n * 1.9) - 0.5) * aa * U * 0.04, y = fy + (aa * 0.06 + aa * aa * 0.018) * U;
        const tw = 0.6 + 0.4 * Math.sin(ts * 6 + n);
        luce(g, x, y, U * 0.009 * (0.8 + tw * 0.5), 40 + (n % 6) * 14, vita * tw);
        if (n % 7 === 0) { const rr = U * 0.014 * tw * vita; scint.moveTo(x - rr, y); scint.lineTo(x + rr, y); scint.moveTo(x, y - rr); scint.lineTo(x, y + rr); }
      }
      neon(g, scint, hsl(50, 100, 80), w * 0.4, 0.8, false);
    }
    // polvere di luce che sale piano nella terra
    for (let i = 0; i < 26; i++) {
      const x = (hash(i * 1.3) * 2.4 - 1.2) * U, y = U * (0.78 - ((hash(i * 7.1) + ts * 0.015 * (0.5 + hash(i * 3.3))) % 1) * 0.72);
      luce(g, x, y, U * (0.006 + 0.004 * sotto), 170 + i * 4, (0.25 + 0.55 * sotto) * (0.6 + 0.4 * Math.sin(ts * 2 + i)));
    }
    g.globalCompositeOperation = 'source-over';
    g.restore();
  },
});
}
