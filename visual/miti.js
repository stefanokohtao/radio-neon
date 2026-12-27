// Radio Neon · visual di miti e creature: Kraken, Ouroboros, Occhio di Horus
// Dal 13/12/2026 ogni scena racconta una storia in atti (vedi «storia» e s.ts in motore.js); dal 16/12/2026 gli atti sono
// sette e le storie durano circa 100 secondi (vedi mitiTempo).
// Gli aiutanti di ogni scena stanno dentro un blocco { }, così i nomi non si scontrano con gli altri file.
'use strict';

// colori che cambiano piano piano lungo la storia: lista di tappe [[r,g,b], ...] e posizione f (0 = prima tappa)
function mitiMix(lista, f) {
  const i = clamp(Math.floor(f), 0, lista.length - 2), k = clamp(f - i, 0, 1);
  return lista[i].map((x, j) => lerp(x, lista[i + 1][j], k));
}
const mitiCol = (c, al = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${al})`;
// tratto luminoso leggero (due passate invece delle quattro di neon): per i dettagli fitti come le squame
function mitiTratto(g, p, col, w, forza) {
  if (forza <= 0.01) return;
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
  g.globalAlpha = Math.min(1, 0.25 * forza); g.lineWidth = w * 2.4; g.stroke(p);
  g.globalAlpha = Math.min(1, 0.85 * forza); g.lineWidth = w; g.stroke(p);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
// Le storie sono state allungate inserendo atti nuovi: le parti di prima ragionano ancora con i loro secondi «di una volta».
// tappe = [[secondo di oggi, secondo di una volta], …]; tra due tappe con lo stesso secondo di una volta il vecchio racconto
// aspetta (lì c'è un atto nuovo, che usa i secondi veri: s.ts e s.inizi).
function mitiTempo(tappe, ts) {
  for (let i = 1; i < tappe.length; i++) if (ts < tappe[i][0]) { const [a, x] = tappe[i - 1], [b, y] = tappe[i]; return x + (y - x) * clamp((ts - a) / (b - a), 0, 1); }
  const u = tappe[tappe.length - 1];
  return u[1] + ts - u[0];
}

// ---------- Kraken: il veliero, le luci sotto la chiglia, la tempesta, i tentacoli, l'occhio, il cimitero delle navi ----------
{
  // il veliero in un riquadro: da poppa (-1) a prua (1, bompresso fino a 1.45); linea d'acqua a y=0, l'alto è y negativo
  function veliero(ts, vento) {
    const scafo = new Path2D(), vele = new Path2D(), corde = new Path2D(), fregi = new Path2D(), bandiera = new Path2D();
    scafo.moveTo(-1.04, -0.5); scafo.lineTo(-0.64, -0.47); scafo.lineTo(-0.6, -0.3); scafo.lineTo(0.6, -0.27);
    scafo.lineTo(0.78, -0.38); scafo.lineTo(1.0, -0.36); scafo.quadraticCurveTo(0.88, 0.02, 0.55, 0.16);
    scafo.lineTo(-0.68, 0.16); scafo.quadraticCurveTo(-0.98, 0.04, -1.04, -0.5); scafo.closePath();
    fregi.moveTo(-0.96, -0.13); fregi.quadraticCurveTo(0, -0.06, 0.86, -0.13);
    for (let i = 0; i < 7; i++) fregi.rect(-0.52 + i * 0.17, -0.24, 0.06, 0.05);   // cannoniere
    fregi.moveTo(-0.97, -0.38); fregi.lineTo(-0.68, -0.38);
    // alberi, bompresso e sartie
    for (const [x, y0, y1] of [[0.42, -0.27, -1.45], [-0.05, -0.29, -1.78], [-0.62, -0.47, -1.38]]) { corde.moveTo(x, y0); corde.lineTo(x, y1); }
    corde.moveTo(0.97, -0.36); corde.lineTo(1.45, -0.62);
    corde.moveTo(0.42, -1.45); corde.lineTo(1.45, -0.62); corde.moveTo(-0.05, -1.78); corde.lineTo(0.42, -1.45);
    corde.moveTo(-0.05, -1.78); corde.lineTo(-0.62, -1.38); corde.lineTo(-1.04, -0.5);
    corde.moveTo(-0.05, -1.78); corde.lineTo(-0.36, -0.3); corde.moveTo(-0.05, -1.78); corde.lineTo(0.28, -0.28);
    // vele quadre gonfie di vento (tremano nella tempesta)
    const gonfia = 0.06 + vento * 0.12, tr = Math.sin(ts * 5) * 0.02 * vento;
    const vela = (x, yT, yB, wT, wB) => {
      vele.moveTo(x - wT, yT); vele.lineTo(x + wT, yT);
      vele.quadraticCurveTo(x + wB + gonfia, (yT + yB) / 2 + tr, x + wB, yB);
      vele.quadraticCurveTo(x + gonfia * 0.4, yB + 0.07, x - wB, yB);
      vele.quadraticCurveTo(x - wB + gonfia, (yT + yB) / 2 - tr, x - wT, yT);
      vele.closePath();
      corde.moveTo(x - wT - 0.05, yT); corde.lineTo(x + wT + 0.05, yT);   // pennone
    };
    vela(0.42, -1.4, -1.02, 0.18, 0.24); vela(0.42, -0.98, -0.52, 0.25, 0.31);
    vela(-0.05, -1.72, -1.3, 0.2, 0.27); vela(-0.05, -1.26, -0.66, 0.29, 0.36);
    vele.moveTo(-0.62, -1.32); vele.lineTo(-0.98, -0.62); vele.quadraticCurveTo(-0.6, -0.56, -0.3, -0.66); vele.closePath();   // vela latina
    vele.moveTo(0.47, -1.36); vele.lineTo(1.38, -0.64); vele.quadraticCurveTo(0.95, -0.5, 0.6, -0.45);                         // fiocco
    vele.quadraticCurveTo(0.6 + gonfia, -0.9, 0.47, -1.36); vele.closePath();
    const fb = Math.sin(ts * 6);
    bandiera.moveTo(-0.05, -1.78); bandiera.quadraticCurveTo(0.08, -1.86 + fb * 0.03, 0.24, -1.8 + fb * 0.04);
    bandiera.quadraticCurveTo(0.1, -1.74 - fb * 0.02, -0.05, -1.7); bandiera.closePath();
    return { scafo, vele, corde, fregi, bandiera };
  }
  function disegnaVeliero(g, x, y, rot, K, ts, vento, lanterne, s, w) {
    const v = veliero(ts, vento), lw = w / K;
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(K, K);
    g.fillStyle = 'rgba(22,40,66,.6)'; g.fill(v.vele);
    g.fillStyle = '#060a14'; g.fill(v.scafo);
    neon(g, v.corde, hsl(38, 70, 55), lw * 0.55, 0.45, false);
    neon(g, v.vele, hsl(192, 90, 70), lw * 0.85, 0.5 + s.medi * 0.5, false);
    g.fillStyle = hsl(350, 90, 55, 0.85); g.fill(v.bandiera);
    neon(g, v.scafo, hsl(32, 100, 58), lw, 0.65 + s.bassi * 0.5);
    neon(g, v.fregi, hsl(38, 100, 62), lw * 0.6, 0.4 + s.alti * 0.4, false);
    if (lanterne > 0.01) {   // lanterne di poppa e di prua, luci alle cannoniere
      g.globalCompositeOperation = 'lighter';
      const tr = lanterne * (0.8 + 0.2 * Math.sin(ts * 9));
      luce(g, -1.0, -0.56, 0.24, 38, tr); luce(g, -0.86, -0.38, 0.12, 40, lanterne * 0.8); luce(g, -0.76, -0.38, 0.12, 40, lanterne * 0.8);
      luce(g, 1.02, -0.42, 0.17, 45, tr);
      for (let i = 0; i < 7; i++) luce(g, -0.49 + i * 0.17, -0.215, 0.08, 35, lanterne * 0.55);
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }
  // un tentacolo che sale dal fondo verso un bersaglio: vicino al bersaglio si arrotola (così avvolge la nave)
  function braccio(bx, by, tx, ty, lun, n, j, s, verso, Rv, fuori) {   // fuori: quanto si apre verso l'esterno prima di piegare
    const pts = new Float32Array((n + 1) * 3);
    let x = bx, y = by, a = Math.atan2(ty - by, tx - bx) + fuori;
    for (let i = 0; i <= n; i++) {
      const u = i / n, q = 1.6 - 1.2 * u;   // passi lunghi alla base, corti verso la punta (punta morbida)
      pts[i * 3] = x; pts[i * 3 + 1] = y; pts[i * 3 + 2] = a;
      const dx = tx - x, dy = ty - y, vic = clamp(1 - Math.hypot(dx, dy) / Rv, 0, 1);
      let da = Math.atan2(dy, dx) - a; da -= TAU * Math.round(da / TAU);
      a += (da * (0.03 + 0.24 * u * u) * (1 - vic * 0.8) + verso * vic * 0.3
        + 0.05 * Math.sin(s.fase * 1.3 + j * 1.7 - u * 6) * (1 - vic) + s.colpo * 0.03 * Math.sin(j + u * 8)) * q;
      x += Math.cos(a) * lun / n * q; y += Math.sin(a) * lun / n * q;
    }
    return pts;
  }
  function disegnaBraccio(g, pts, n, U, h, s, w, verso, forza = 1) {
    const larg = i => U * 0.04 * Math.pow(1 - i / n, 0.85) + U * 0.002;
    const t = new Path2D(), ventose = new Path2D();
    for (let i = 0; i <= n; i++) { const x = pts[i * 3], y = pts[i * 3 + 1], a = pts[i * 3 + 2], k = larg(i); i ? t.lineTo(x - Math.sin(a) * k, y + Math.cos(a) * k) : t.moveTo(x - Math.sin(a) * k, y + Math.cos(a) * k); }
    for (let i = n; i >= 0; i--) { const x = pts[i * 3], y = pts[i * 3 + 1], a = pts[i * 3 + 2], k = larg(i); t.lineTo(x + Math.sin(a) * k, y - Math.cos(a) * k); }
    t.closePath();
    for (let i = 4; i < n - 3; i += 3) { const x = pts[i * 3], y = pts[i * 3 + 1], a = pts[i * 3 + 2], k = larg(i) * 0.55 * verso; cerchio(ventose, x - Math.sin(a) * k, y + Math.cos(a) * k, larg(i) * 0.3); }
    g.globalAlpha = Math.min(1, forza * 1.4); g.fillStyle = hsl(h, 55, 13); g.fill(t); g.globalAlpha = 1;
    mitiTratto(g, t, hsl(h + 4, 100, 58), w * 1.3, (0.6 + s.bassi * 0.7) * forza);
    mitiTratto(g, ventose, hsl(h + 60, 100, 75), w * 0.7, (0.5 + s.alti * 0.6) * forza);
  }
  // dove i tentacoli vogliono arrivare: punti della nave (nel riquadro del veliero) o, gli ultimi due, il cielo ai lati
  const PRESE = [[0.9, -0.32], [-0.05, -1.05], [-0.9, -0.35], [0.42, -1.3], [0.2, -0.12]];
  const BASI = [0.9, 0.3, 0.15, 0.8, 0.7, 0.03, 0.98];   // da dove salgono (frazione della larghezza): ai lati, così l'occhio resta libero
  const RITARDI = [0, 1.2, 2.4, 3.2, 4.0, 1.8, 2.8];       // chi esce prima dall'acqua
  const DIETRO = [false, true, false, false, true, true, true, true, false];   // passano dietro la nave (7 e 8: quelli degli atti II e VII)
  // i secondi di oggi e quelli di una volta (vedi mitiTempo): l'atto II è nuovo, dall'atto VI in poi il finale usa i secondi veri
  const TEMPO_K = [[0, 0], [13, 12], [27, 12], [41, 24], [55, 36], [70, 49]];

  // ---- atto II: le meduse (x, profondità sotto la superficie, grandezza, tinta) ----
  const MEDUSE = [[0.13, 0.33, 0.05, 300], [0.29, 0.5, 0.032, 185], [0.64, 0.43, 0.058, 265], [0.8, 0.29, 0.036, 320], [0.91, 0.5, 0.044, 190], [0.46, 0.57, 0.028, 210]];
  // una medusa: la campana che pulsa, i canali, l'orlo a festoni, i filamenti e le braccia
  function medusa(g, x, y, r, h, puls, ts, i, forza, w, s) {
    const rx = r * (1 - 0.13 * puls), ry = r * (0.78 + 0.14 * puls), camp = new Path2D(), dentro = new Path2D(), fili = new Path2D();
    camp.moveTo(x - rx, y); camp.bezierCurveTo(x - rx * 1.05, y - ry * 1.35, x + rx * 1.05, y - ry * 1.35, x + rx, y);
    for (let k = 5; k >= 0; k--) camp.quadraticCurveTo(x - rx + (k + 0.5) * rx / 3, y + r * 0.13, x - rx + k * rx / 3, y);
    for (let k = -2; k <= 2; k++) { dentro.moveTo(x + k * rx * 0.08, y - ry * 0.96); dentro.quadraticCurveTo(x + k * rx * 0.36, y - ry * 0.55, x + k * rx * 0.44, y); }
    dentro.moveTo(x - rx * 0.5, y - ry * 0.42); dentro.quadraticCurveTo(x, y - ry * 0.2, x + rx * 0.5, y - ry * 0.42);
    for (let k = 0; k < 9; k++) {
      const x0 = x + (k - 4) * rx * 0.23, lun = r * (2.2 + 1.8 * hash(i * 9 + k));
      fili.moveTo(x0, y + r * 0.05);
      for (let q = 1; q <= 7; q++) { const u = q / 7; fili.lineTo(x0 + Math.sin(ts * 1.3 + i * 2 + k * 0.9 - u * 4.5) * r * 0.2 * u - (k - 4) * rx * 0.06 * u * (1 + puls), y + r * 0.05 + lun * u); }
    }
    for (const l of [-1, 1]) {
      fili.moveTo(x + l * rx * 0.15, y);
      for (let q = 1; q <= 8; q++) { const u = q / 8; fili.lineTo(x + l * rx * 0.15 + Math.sin(ts * 1.1 + i + u * 7 + l) * r * 0.16 * u, y + r * 1.5 * u); }
    }
    g.globalAlpha = 0.2 * forza; g.fillStyle = hsl(h, 90, 50); g.fill(camp); g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter'; luce(g, x, y - ry * 0.5, r * 1.9, h, forza * (0.3 + 0.2 * puls + s.bassi * 0.3)); g.globalCompositeOperation = 'source-over';
    mitiTratto(g, fili, hsl(h + 20, 100, 72), w * 0.55, forza * (0.5 + s.alti * 0.6));
    mitiTratto(g, dentro, hsl(h - 20, 100, 75), w * 0.6, forza * 0.6);
    neon(g, camp, hsl(h, 100, 68), w * 0.9, forza * (0.7 + s.bassi * 0.5));
  }

  // ---- atto VI: il cimitero delle navi (disegni in un riquadro: la sabbia a y=0, l'alto è y negativo) ----
  const curvaQ = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]];
  const RELITTO_A = (() => {   // lo scheletro di un galeone: chiglia, costole dei due fianchi, l'albero spezzato con la coffa e le sartie
    const p = new Path2D(), alte = [1, 1, 0.5, 1, 0.8, 1, 0.35, 1, 1, 0.6, 1, 0.9];
    p.moveTo(-1.1, -0.04); p.quadraticCurveTo(0, 0.1, 1.0, -0.04); p.quadraticCurveTo(1.25, -0.2, 1.3, -0.7); p.quadraticCurveTo(1.34, -0.86, 1.52, -0.84);
    p.moveTo(-1.1, -0.04); p.lineTo(-1.2, -0.62);
    for (let k = 0; k < 12; k++) {
      const x = -0.98 + k * 0.17, h = (0.34 + 0.34 * Math.sin((k + 0.5) / 12 * Math.PI)) * alte[k];
      p.moveTo(x, 0.03); p.bezierCurveTo(x - 0.14, -h * 0.3, x - 0.1, -h * 0.8, x + 0.03, -h);
      p.moveTo(x + 0.08, 0); p.quadraticCurveTo(x + 0.02, -h * 0.4, x + 0.1, -h * 0.7);
    }
    p.moveTo(-1.16, -0.4); p.quadraticCurveTo(-0.5, -0.3, 0.1, -0.36); p.moveTo(0.45, -0.26); p.quadraticCurveTo(0.85, -0.24, 1.22, -0.4);
    p.moveTo(-0.2, 0.03); p.lineTo(-0.02, -1.4); p.lineTo(0.04, -1.3); p.lineTo(0.07, -1.36);
    p.moveTo(-0.22, -1.0); p.lineTo(0.12, -1.02); p.lineTo(0.15, -1.12); p.lineTo(-0.24, -1.1); p.closePath();
    p.moveTo(-0.56, -0.96); p.lineTo(0.44, -0.6);
    const s1 = [[-0.08, -1.02], [-0.52, -0.62], [-0.86, -0.3]], s2 = [[-0.06, -1.02], [-0.36, -0.56], [-0.6, -0.3]];   // le sartie con i loro pioli di corda
    for (const q of [s1, s2]) { p.moveTo(q[0][0], q[0][1]); p.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]); }
    for (let q = 1; q <= 7; q++) { const u = q / 8, [x1, y1] = curvaQ(s1[0], s1[1], s1[2], u), [x2, y2] = curvaQ(s2[0], s2[1], s2[2], u); p.moveTo(x1, y1); p.lineTo(x2, y2); }
    p.moveTo(0.62, 0.02); p.lineTo(0.68, -0.62); p.lineTo(0.73, -0.52); p.lineTo(0.76, -0.6);
    p.moveTo(-0.02, -1.4); p.quadraticCurveTo(0.5, -0.9, 0.68, -0.62);   // uno straglio rimasto tra i due alberi
    return p;
  })();
  const RELITTO_B = (() => {   // la prua di un vascello che esce di sbieco dalla sabbia: fasciame, parapetto, bompresso, catena
    const p = new Path2D();
    p.moveTo(-1.0, 0); p.quadraticCurveTo(-0.5, -0.62, 0.55, -1.15); p.quadraticCurveTo(0.72, -0.5, 0.34, 0);
    for (let k = 1; k <= 4; k++) { const u = k / 5; p.moveTo(-1.0 + u * 1.2, 0); p.quadraticCurveTo(-0.5 + u * 1.0, -0.62 + u * 0.3, 0.55 + (0.62 - 0.55) * u * 2 * (1 - u), -1.15 + u * 0.9); }
    for (let k = 0; k <= 8; k++) { const [x, y] = curvaQ([-1.0, 0], [-0.5, -0.62], [0.55, -1.15], 0.18 + k * 0.1); p.moveTo(x, y); p.lineTo(x - 0.07, y - 0.13); }
    p.moveTo(-0.79, -0.33); p.quadraticCurveTo(-0.42, -0.72, 0.5, -1.28);
    p.moveTo(0.52, -1.14); p.lineTo(1.32, -1.66); p.moveTo(0.9, -1.39); p.lineTo(0.98, -1.14);   // bompresso e pennaccino
    p.moveTo(-0.3, -0.72); p.lineTo(-0.16, -1.62); p.lineTo(-0.1, -1.54); p.lineTo(-0.06, -1.6);   // l'albero spezzato
    p.moveTo(-0.16, -1.6); p.quadraticCurveTo(0.5, -1.2, 1.3, -1.65); p.moveTo(-0.17, -1.4); p.quadraticCurveTo(0.4, -1.1, 0.95, -1.42);
    cerchio(p, 0.3, -0.78, 0.06);
    for (let k = 0; k < 9; k++) cerchio(p, 0.31 + Math.sin(k * 0.9) * 0.015, -0.68 + k * 0.085, 0.03);   // la catena dell'ancora, ancora appesa
    return p;
  })();
  const ANCORA = (() => {
    const p = new Path2D();
    cerchio(p, 0, -1, 0.1); p.moveTo(0, -0.9); p.lineTo(0, 0.58); p.moveTo(-0.4, -0.72); p.lineTo(0.4, -0.72);
    p.moveTo(-0.62, 0.1); p.quadraticCurveTo(-0.5, 0.6, 0, 0.6); p.quadraticCurveTo(0.5, 0.6, 0.62, 0.1);
    p.moveTo(-0.76, 0.3); p.lineTo(-0.62, 0.04); p.lineTo(-0.47, 0.25); p.moveTo(0.76, 0.3); p.lineTo(0.62, 0.04); p.lineTo(0.47, 0.25);
    return p;
  })();
  const ANFORA = (() => {
    const p = new Path2D();
    p.moveTo(-0.14, -1); p.lineTo(0.14, -1); p.moveTo(-0.09, -1); p.quadraticCurveTo(-0.08, -0.7, -0.36, -0.42); p.quadraticCurveTo(-0.52, 0.2, 0, 0.95);
    p.quadraticCurveTo(0.52, 0.2, 0.36, -0.42); p.quadraticCurveTo(0.08, -0.7, 0.09, -1);
    for (const l of [-1, 1]) { p.moveTo(l * 0.1, -0.9); p.quadraticCurveTo(l * 0.46, -0.86, l * 0.37, -0.42); }
    p.moveTo(-0.36, -0.3); p.lineTo(0.36, -0.3);
    return p;
  })();
  const LEVIATANO = (() => {   // le ossa di un serpente di mare: la spina con le vertebre, le costole, il teschio dal muso lungo
    const p = new Path2D(), spina = x => -0.55 + 0.26 * x * x - 0.05 * x;
    for (let i = 0; i <= 40; i++) { const x = -1.45 + i * 0.07; i ? p.lineTo(x, spina(x)) : p.moveTo(x, spina(x)); }
    for (let k = 0; k < 15; k++) {
      const x = -1.3 + k * 0.18, y = spina(x), h = Math.min(-y - 0.02, 0.62 * Math.pow(Math.sin((k + 1.5) / 17 * Math.PI), 0.8));
      p.moveTo(x, y); p.bezierCurveTo(x - 0.16, y + h * 0.25, x - 0.13, y + h * 0.8, x + 0.05, y + h);
      p.moveTo(x - 0.02, y - 0.05); p.lineTo(x + 0.02, y + 0.03);
    }
    const tx = 1.36, ty = spina(1.36);
    p.moveTo(tx, ty - 0.04); p.quadraticCurveTo(tx + 0.25, ty - 0.2, tx + 0.5, ty - 0.02); p.lineTo(tx + 0.95, ty + 0.2); p.lineTo(tx + 0.3, ty + 0.17); p.quadraticCurveTo(tx + 0.1, ty + 0.2, tx, ty + 0.06);
    p.moveTo(tx + 0.14, ty + 0.22); p.quadraticCurveTo(tx + 0.5, ty + 0.34, tx + 0.9, ty + 0.3); p.lineTo(tx + 0.3, ty + 0.42); p.closePath();
    cerchio(p, tx + 0.3, ty + 0.02, 0.07);
    for (let k = 0; k < 6; k++) { p.moveTo(tx + 0.38 + k * 0.09, ty + 0.175 + k * 0.004); p.lineTo(tx + 0.4 + k * 0.09, ty + 0.25); }
    return p;
  })();
  // le forme ferme del fondale (scogli, sabbia, le sue onde): dipendono solo dalla grandezza della tela, si preparano una volta
  let FONDO_FISSO = null;
  function fondoFisso(L, A, U, yF, suolo) {
    const chiave = L + 'x' + A;
    if (FONDO_FISSO && FONDO_FISSO.chiave === chiave) return FONDO_FISSO;
    const scogli = [];
    for (const [fondo, alt, seme, forza] of [['#020c13', 0.52, 31, 0.22], ['#02080d', 0.3, 7, 0.34]]) {
      const sc = new Path2D(); sc.moveTo(-U * 0.1, yF + U * 0.1);
      for (let i = 0; i <= 56; i++) { const x = -U * 0.1 + i * (L + U * 0.2) / 56, q = x / U; sc.lineTo(x, yF - U * (0.03 + alt * rumore(q * 2.3 + seme, 3) * rumore(q * 0.7 + seme, 9) + 0.05 * rumore(q * 9, seme))); }
      sc.lineTo(L + U * 0.1, yF + U * 0.1); sc.closePath();
      scogli.push([fondo, sc, forza]);
    }
    const sab = new Path2D(), orlo = new Path2D(), onde = new Path2D();
    for (let i = 0; i <= 40; i++) { const x = -U * 0.1 + i * (L + U * 0.2) / 40, y = suolo(x); if (i) { sab.lineTo(x, y); orlo.lineTo(x, y); } else { sab.moveTo(x, y); orlo.moveTo(x, y); } }
    sab.lineTo(L + U * 0.1, yF + A); sab.lineTo(-U * 0.1, yF + A); sab.closePath();
    for (let r = 1; r <= 3; r++) for (let i = 0; i <= 40; i++) { const x = -U * 0.1 + i * (L + U * 0.2) / 40, y = suolo(x + r * U * 0.3) + r * U * 0.03 * (1 + r * 0.25); i ? onde.lineTo(x, y) : onde.moveTo(x, y); }
    return (FONDO_FISSO = { chiave, scogli, sab, orlo, onde });
  }
  // il fondale: dietro (scogli, le ossa del leviatano, relitti, ancora, i pesci nastro) e davanti (sabbia, gorgonie, la nuvola di sabbia della nave che si posa)
  function fondale(g, L, A, U, yF, ts, s, w, acc, davanti, nx, posa) {
    const suolo = x => yF + U * (0.014 * Math.sin(x / U * 3.1 + 1) + 0.008 * Math.sin(x / U * 8.3));
    const verde = hsl(158, 90, 58), f = 0.32 + 0.5 * acc + s.bassi * 0.25;
    if (!davanti) {
      const fs = fondoFisso(L, A, U, yF, suolo);
      for (const [fondo, sc, forza] of fs.scogli) { g.fillStyle = fondo; g.fill(sc); mitiTratto(g, sc, hsl(195, 70, 42), w * 0.7, forza); }   // due file di scogli, la più lontana più alta e più chiara
      g.globalCompositeOperation = 'lighter';
      luce(g, L * 0.2, yF - U * 0.15, U * 0.5, 160, 0.1 + 0.14 * acc); luce(g, L * 0.86, yF - U * 0.12, U * 0.4, 160, 0.08 + 0.12 * acc);
      g.globalCompositeOperation = 'source-over';
      // la catena dell'ancora, caduta sulla sabbia
      const ax = L * 0.43, ay = suolo(ax) - U * 0.085, ak = U * 0.09, cat = new Path2D();
      cat.moveTo(ax + Math.sin(0.5) * ak, ay - Math.cos(0.5) * ak); cat.quadraticCurveTo(ax + U * 0.075, ay - U * 0.05, ax + U * 0.085, suolo(ax + U * 0.085) - U * 0.004);
      for (let q = 1; q <= 10; q++) { const x = ax + U * (0.085 + q * 0.02); cat.lineTo(x, suolo(x) - U * (0.004 + 0.006 * Math.sin(q * 1.9))); }
      g.setLineDash([U * 0.012, U * 0.009]); mitiTratto(g, cat, verde, w * 1.2, f * 0.7); g.setLineDash([]);
      for (const [p, x, su, k, rot, col, forza] of [[LEVIATANO, L * 0.44, 0.0, U * 0.33, -0.1, hsl(205, 55, 72), 0.55], [RELITTO_A, L * 0.2, 0.012, U * 0.27, -0.07, verde, 1], [RELITTO_B, L * 0.87, -0.004, U * 0.2, 0.06, verde, 1],
        [ANCORA, ax, 0.085, ak, 0.5, verde, 1], [ANFORA, L * 0.655, 0.012, U * 0.026, 1.25, verde, 1], [ANFORA, L * 0.68, 0.02, U * 0.03, -0.25, verde, 1], [ANFORA, L * 0.365, 0.01, U * 0.024, -1.1, verde, 1]]) {
        g.save(); g.translate(x, suolo(x) - su * U); g.rotate(rot); g.scale(k, k);
        if (p === RELITTO_A) {   // gli stracci della vela, ancora appesi al pennone
          const str = new Path2D();
          for (let q = 0; q < 8; q++) { const x0 = -0.5 + q * 0.12, y0 = -0.94 + q * 0.043, l = 0.22 + 0.24 * hash(q + 3); str.moveTo(x0, y0); for (let v = 1; v <= 5; v++) str.lineTo(x0 + Math.sin(ts * 0.9 + q + v * 0.9) * 0.03 * v, y0 + l * v / 5); }
          mitiTratto(g, str, hsl(185, 60, 70), w / k * 0.7, f * 0.8);
        }
        mitiTratto(g, p, col, w / k, f * forza * 1.15);   // (neon qui costava troppo: tante curve lunghe)
        g.restore();
      }
      // i pesci nastro, lunghi come serpenti, con la cresta rossa: passano lenti sopra i relitti
      for (let i = 0; i < 2; i++) {
        const d = i ? -1 : 1, lun = U * (0.42 - 0.1 * i), x0 = L * (i ? 0.92 : 0.1) + d * ((ts * 0.016 + i * 0.3) % 1) * L * 0.5, y0 = yF - U * (0.5 + 0.2 * i) + Math.sin(ts * 0.25 + i * 2) * U * 0.04;
        const co = new Path2D(), cr = new Path2D(), n = 26, P = u => [x0 - d * lun * u, y0 + Math.sin(u * 6.5 - ts * 1.5 + i * 2) * U * 0.022 * (0.25 + u)], h = u => U * 0.017 * (1 - 0.85 * u) * (u < 0.06 ? 0.5 + u * 8 : 1);
        for (let q = 0; q <= n; q++) { const [x, y] = P(q / n); q ? co.lineTo(x, y - h(q / n)) : co.moveTo(x, y - h(0)); }
        for (let q = n; q >= 0; q--) { const [x, y] = P(q / n); co.lineTo(x, y + h(q / n)); }
        co.closePath();
        for (let q = 1; q < n; q++) { const [x, y] = P(q / n), hh = h(q / n); cr.moveTo(x, y - hh); cr.lineTo(x - d * hh * 0.7, y - hh * 1.9); }   // la pinna lungo tutto il dorso
        for (let q = 0; q < 5; q++) { const [x, y] = P(0.01 + q * 0.012); cr.moveTo(x, y - h(0.05)); cr.quadraticCurveTo(x - d * lun * 0.05, y - U * (0.07 + 0.012 * q), x - d * lun * (0.16 + 0.03 * q), y - U * (0.035 + 0.01 * q) + Math.sin(ts * 1.2 + q) * U * 0.008); }   // la cresta
        g.fillStyle = 'rgba(6,14,24,.8)'; g.fill(co);
        mitiTratto(g, cr, hsl(352, 100, 62), w * 0.6, 0.5 + 0.2 * acc);
        mitiTratto(g, co, hsl(200, 70, 75), w * 0.8, 0.5 + 0.2 * acc + s.medi * 0.3);
        g.globalCompositeOperation = 'lighter'; const [ox, oy] = P(0.03); luce(g, ox, oy, U * 0.008, 190, 0.9); g.globalCompositeOperation = 'source-over';
      }
      return;
    }
    // davanti: la sabbia con le sue onde, le gorgonie che ondeggiano con le punte accese
    const { sab, orlo, onde } = fondoFisso(L, A, U, yF, suolo);
    g.fillStyle = '#03090d'; g.fill(sab);
    mitiTratto(g, onde, hsl(185, 70, 45), w * 0.6, 0.22);
    mitiTratto(g, orlo, hsl(180, 90, 55), w, 0.45 + s.bassi * 0.3);
    const rami = [new Path2D(), new Path2D()], punte = [];
    for (let c = 0; c < 15; c++) {
      const x = L * (0.02 + 0.96 * hash(c * 3 + 11)), y = suolo(x) + U * 0.005, h = U * (0.06 + 0.1 * hash(c + 40)), p = rami[c % 2];
      if (Math.abs(x - nx) < U * 0.13) continue;   // non davanti al veliero
      for (let q = 0; q < 6; q++) {
        const a = (q - 2.5) * 0.24 + Math.sin(ts * 0.8 + c + q * 0.5) * 0.12 + s.bassi * 0.06 * (q - 2.5), hh = h * (0.7 + 0.3 * hash(c * 7 + q));
        const tx = x + Math.sin(a) * hh, ty = y - Math.cos(a) * hh, mx = x + Math.sin(a * 0.4) * hh * 0.55, my = y - Math.cos(a * 0.4) * hh * 0.55;
        p.moveTo(x, y); p.quadraticCurveTo(mx, my, tx, ty);
        p.moveTo(lerp(mx, tx, 0.3), lerp(my, ty, 0.3)); p.lineTo(lerp(mx, tx, 0.3) + Math.sin(a + 0.8) * hh * 0.22, lerp(my, ty, 0.3) - Math.cos(a + 0.8) * hh * 0.22);
        p.moveTo(mx, my); p.lineTo(mx + Math.sin(a - 0.9) * hh * 0.2, my - Math.cos(a - 0.9) * hh * 0.2);
        punte.push([tx, ty, c % 2 ? 175 : 315, c + q]);
      }
    }
    mitiTratto(g, rami[0], hsl(320, 100, 60), w * 0.7, 0.4 + 0.3 * acc + s.medi * 0.3);
    mitiTratto(g, rami[1], hsl(170, 100, 55), w * 0.7, 0.4 + 0.3 * acc + s.medi * 0.3);
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, h, q] of punte) luce(g, x, y, U * 0.007 * (1 + s.colpo * 0.5), h, (0.35 + 0.5 * acc) * (0.5 + 0.5 * Math.sin(ts * 1.7 + q * 1.3)));
    if (posa > 0 && posa < 7) for (let q = 0; q < 10; q++) {   // la nuvola di sabbia
      const l = q % 2 ? 1 : -1, d = (0.3 + 0.7 * hash(q + 60)) * (1 - Math.exp(-posa * 0.7)) * U * 0.3;
      luce(g, nx + l * d, yF - U * (0.015 + 0.05 * hash(q + 20)) * (1 + posa * 0.5), U * (0.05 + 0.03 * hash(q)) * (1 + posa * 0.5), 42, 0.2 * Math.exp(-posa * 0.55) * Math.min(1, posa * 3));
    }
    g.globalCompositeOperation = 'source-over';
  }

  scena({
    id: 'kraken', nome: 'Kraken', tema: 'Miti e creature',
    storia: [['Il veliero nella notte', 13], ['Le luci sotto la chiglia', 14], ['Arriva la tempesta', 14], ['I tentacoli dal mare', 14],
      ["L'occhio degli abissi", 15], ['Il cimitero delle navi', 16], ['Il mare torna calmo', 14]],
    foto: 49,
    disegna(g, L, A, s, st) {
      const U = Math.min(L, A), ts = s.ts, w = Math.max(1, U * 0.0025);
      // gli atti di prima contano i secondi di una volta (T); gli atti nuovi e il finale i secondi veri (tra)
      const to = mitiTempo(TEMPO_K, ts), T = (a, b) => liscio((to - a) / (b - a));
      const t2 = s.inizi[1], t3 = s.inizi[2], t6 = s.inizi[5], t7 = s.inizi[6];
      // la storia: la camera sotto la chiglia (atto II), nuvole e tempesta, la camera che scende sott'acqua,
      // il veliero trascinato fino al fondale e la camera che lo segue (atto VI), il ritorno in superficie (atto VII)
      const sotto = tra(s, t2 + 0.3, t2 + 3.8) * (1 - tra(s, t3 - 3.4, t3 - 0.2));
      const risale = tra(s, t7 + 0.3, t7 + 5.5);
      const nuvole = T(12, 17) * (1 - tra(s, t6 + 6, t7 + 3));
      const tempesta = T(13, 19) * (1 - tra(s, t6 + 1, t6 + 9));
      const giu = Math.max(0.8 * sotto, T(36, 40.5) * (1 - risale));
      const affonda = tra(s, t6 + 0.5, t6 + 10.5);
      const fondoCam = tra(s, t6 + 1.5, t6 + 10.5) * (1 - risale);
      const z = 1 + 0.12 * T(0, 12) * (1 - T(21, 27));   // all'inizio ci si avvicina alla nave
      const sup = A * 0.62, PROF = A * 1.25, dy = giu * A * 0.48 + fondoCam * PROF, yF = sup + A * 1.93;   // yF: la sabbia del fondale
      if (!st.lampi) { st.lampi = []; st.bolle = []; st.lampo = 0; }
      // il mare: onde che crescono con la tempesta e respirano con i bassi
      const amp = U * (0.007 + 0.04 * tempesta) * (1 + s.bassi * 0.35);
      const mare = x => { const q = x / U; return sup + amp * (0.55 * Math.sin(q * 5 + ts * 1.3) + 0.3 * Math.sin(q * 11 - ts * 2.1 + 1) + 0.15 * Math.sin(q * 23 + ts * 3.3)); };
      // la nave: arriva, balla, viene stretta e poi trascinata negli abissi
      const nx = L * (0.4 + 0.1 * T(0, 14)) + U * 0.1 * affonda, K = U * 0.12;
      const pend = (mare(nx + U * 0.1) - mare(nx - U * 0.1)) / (U * 0.2), stretta = T(27, 33);
      const tocco = tra(s, t2 + 8.8, t2 + 9.8) * (1 - tra(s, t2 + 10.3, t2 + 12));   // atto II: qualcosa sfiora la chiglia
      const galla = 1 - tra(s, t6 + 0.5, t6 + 4), cala = (yF - sup - K * 0.3) * affonda;   // sott'acqua le onde non la muovono più
      const ny = sup + (mare(nx) - sup) * galla + U * 0.03 * stretta - U * 0.012 * tocco + cala;
      const rot = (Math.atan(pend) * 0.9 + tempesta * 0.09 * Math.sin(ts * 1.9)) * galla + stretta * 0.08 * Math.sin(ts * 1.1) * (1 - affonda)
        + 0.06 * Math.sin(ts * 2.6) * tocco + 0.6 * tra(s, t6 + 0.5, t6 + 4) - 0.34 * tra(s, t6 + 7.5, t6 + 10.8);
      const cs = Math.cos(rot), sn = Math.sin(rot);
      // la camera
      g.setTransform(z, 0, 0, z, L / 2 * (1 - z), sup * (1 - z) - dy);
      const wy0 = (dy - sup * (1 - z)) / z, wy1 = (A + dy - sup * (1 - z)) / z;   // la parte di mondo che si vede
      // cielo, stelle e luna
      const lunaV = 1 - 0.9 * nuvole, mx = L * 0.76, my = sup - A * 0.43, mr = U * 0.034;
      if (wy0 < sup + U * 0.1) {
        const cielo = g.createLinearGradient(0, sup - A * 0.65, 0, sup);
        cielo.addColorStop(0, mitiCol(mitiMix([[1, 3, 10], [3, 3, 8]], nuvole)));
        cielo.addColorStop(1, mitiCol(mitiMix([[18, 34, 62], [14, 18, 30]], nuvole)));
        g.globalAlpha = s.primo ? 1 : 0.85; g.fillStyle = cielo; g.fillRect(-10, wy0 - 10, L + 20, sup + U * 0.1 - wy0 + 10); g.globalAlpha = 1;
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 90; i++) {
          const y = sup - A * 0.05 - hash(i * 3 + 2) * A * 0.62;
          if (y < wy0) continue;
          luce(g, hash(i * 3 + 1) * L, y, U * 0.0035 * (0.5 + hash(i * 3)), 210, (0.25 + 0.45 * hash(i + 9)) * (0.6 + 0.4 * Math.sin(ts * 2 + i)) * (1 - nuvole * 0.85) * (0.7 + s.alti));
        }
        luce(g, mx, my, U * 0.25, 215, 0.3 * lunaV);
        g.globalCompositeOperation = 'source-over';
        const disco = new Path2D(), crateri = new Path2D();
        cerchio(disco, mx, my, mr); cerchio(crateri, mx - mr * 0.3, my - mr * 0.2, mr * 0.22); cerchio(crateri, mx + mr * 0.35, my + mr * 0.25, mr * 0.15); cerchio(crateri, mx + mr * 0.1, my - mr * 0.5, mr * 0.1);
        g.globalAlpha = lunaV; g.fillStyle = '#dbe6ff'; g.fill(disco); g.fillStyle = 'rgba(150,170,215,.6)'; g.fill(crateri); g.globalAlpha = 1;
        neon(g, disco, hsl(210, 80, 80), w, lunaV * 0.5, false);
        // una stella cadente nella notte calma
        for (const [sp, x0, x1] of [[(to - 5) / 1.1, L * 0.12, L * 0.42], [(ts - t7 - 10.5) / 1.1, L * 0.62, L * 0.3]]) if (sp > 0 && sp < 1) {
          const p = new Path2D(), y0 = sup - A * 0.52, y1 = sup - A * 0.36, c = Math.max(0, sp - 0.25);
          p.moveTo(lerp(x0, x1, c), lerp(y0, y1, c)); p.lineTo(lerp(x0, x1, sp), lerp(y0, y1, sp));
          neon(g, p, hsl(200, 80, 80), w * 0.8, Math.sin(sp * Math.PI));
        }
        // le nuvole della tempesta, illuminate dai lampi
        if (nuvole > 0.01 && wy0 < sup - A * 0.2) {
          const nv = new Path2D();
          for (let c = 0; c < 8; c++) {
            const lato = c % 2 ? 1 : -1, x = L * (0.04 + c * 0.13) + lato * L * 0.9 * (1 - nuvole) + Math.sin(ts * 0.07 + c) * U * 0.06, y = sup - A * (0.36 + 0.2 * hash(c + 5));
            for (let b = 0; b < 5; b++) { const r = U * (0.07 + 0.06 * hash(c * 7 + b)), bx = x + (b - 2) * U * 0.07, by = y + (hash(c * 5 + b) - 0.5) * U * 0.05; nv.moveTo(bx + r * 1.5, by); nv.ellipse(bx, by, r * 1.5, r, 0, 0, TAU); }
          }
          g.globalAlpha = 0.95 * nuvole; g.fillStyle = '#111629'; g.fill(nv); g.globalAlpha = 1;
          if (st.lampo > 0.02) {   // il lampo accende le nuvole da dentro
            g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(110,125,210,${(0.4 * st.lampo * nuvole).toFixed(3)})`; g.fill(nv); g.globalCompositeOperation = 'source-over';
          }
        }
      }
      // i fulmini: nascono sui battiti
      st.lampo *= Math.exp(-s.dt * 7);
      if (s.battito && tempesta > 0.35 && st.lampi.length < 3 && Math.random() < 0.8) {
        const pts = [], ramo = [], passi = 11; let x = L * (0.1 + 0.8 * Math.random()), y = sup - A * 0.42;
        const dyp = (sup - y) / passi;
        pts.push([x, y]);
        for (let k = 0; k < passi; k++) { x += (Math.random() - 0.5) * U * 0.07; y += dyp; pts.push([x, y]); }
        let [bx, by] = pts[3 + Math.floor(Math.random() * 4)]; const ver = Math.random() < 0.5 ? -1 : 1;
        ramo.push([bx, by]);
        for (let k = 0; k < 5; k++) { bx += ver * U * (0.02 + Math.random() * 0.03); by += dyp * 0.7; ramo.push([bx, by]); }
        st.lampi.push({ t0: ts, pts, ramo }); st.lampo = 1;
      }
      for (let i = st.lampi.length - 1; i >= 0; i--) {
        const f = st.lampi[i], eta = ts - f.t0;
        if (eta > 0.45 || eta < 0) { st.lampi.splice(i, 1); continue; }
        const p = new Path2D();
        f.pts.forEach(([x, y], k) => k ? p.lineTo(x, y) : p.moveTo(x, y));
        f.ramo.forEach(([x, y], k) => k ? p.lineTo(x, y) : p.moveTo(x, y));
        neon(g, p, hsl(220, 100, 85), w * 1.4, (1 - eta / 0.45) * (0.7 + 0.3 * Math.sin(eta * 60)));
      }
      // il mare, prima passata: lo sfondo di ciò che sta sott'acqua
      const marePath = new Path2D(), cresta = new Path2D(), x0 = -U * 0.1, x1 = L + U * 0.1, N = 90, dx = (x1 - x0) / N;
      for (let i = 0; i <= N; i++) { const x = x0 + i * dx, y = mare(x); if (i) { marePath.lineTo(x, y); cresta.lineTo(x, y); } else { marePath.moveTo(x, y); cresta.moveTo(x, y); } }
      marePath.lineTo(x1, sup + A * 3.4); marePath.lineTo(x0, sup + A * 3.4); marePath.closePath();
      const acqua = g.createLinearGradient(0, sup, 0, sup + A * 1.3);
      acqua.addColorStop(0, '#0a2a3a'); acqua.addColorStop(0.35, '#05141f'); acqua.addColorStop(1, '#010409');
      g.globalAlpha = s.primo ? 1 : 0.82; g.fillStyle = acqua; g.fill(marePath); g.globalAlpha = 1;
      // sott'acqua: raggi di luce dalla superficie
      if (giu > 0.05) {
        const rr = new Path2D();
        for (let k = 0; k < 5; k++) {
          const x = L * (0.1 + k * 0.2) + Math.sin(ts * 0.3 + k * 2) * U * 0.05, d = U * (0.03 + 0.03 * hash(k));
          rr.moveTo(x - d, sup); rr.lineTo(x + d, sup); rr.lineTo(x + d * 3 + U * 0.15, sup + A * 0.9); rr.lineTo(x - d * 2 + U * 0.1, sup + A * 0.9); rr.closePath();
        }
        const lr = g.createLinearGradient(0, sup, 0, sup + A * 0.9), ar = 0.04 * giu * (1 + st.lampo * 2);   // in fondo i raggi si perdono nel buio
        lr.addColorStop(0, `rgba(110,190,255,${ar.toFixed(3)})`); lr.addColorStop(0.6, `rgba(110,190,255,${(ar * 0.85).toFixed(3)})`); lr.addColorStop(1, 'rgba(110,190,255,0)');
        g.globalCompositeOperation = 'lighter'; g.fillStyle = lr; g.fill(rr); g.globalCompositeOperation = 'source-over';
      }
      // atto II · le luci sotto la chiglia: un banco di pesci di luce, le meduse, e nel buio qualcosa che si sveglia
      if (sotto > 0.01) {
        const e = ts - t2, sv = sotto * tra(s, t2 + 4.5, t2 + 7.5);
        g.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 16; k++) {   // le macchie del mostro, lontane
          const th = (k - 7.5) / 7.5;
          luce(g, L / 2 + th * U * 0.62, sup + A * 0.64 - (1 - th * th) * U * 0.08, U * 0.012, k % 2 ? 180 : 300, sv * (0.2 + 0.8 * Math.max(0, Math.sin(ts * 2.2 - k * 0.55))) * (0.5 + s.alti));
        }
        const banco = new Path2D(), fuga = 1 + 2.4 * tra(s, t2 + 7.4, t2 + 9.2), bcx = L * (1.2 - 0.125 * e), bcy = sup + A * 0.2 + Math.sin(e * 0.5) * A * 0.035;
        for (let i = 0; i < 80; i++) {
          const a = hash(i) * TAU + ts * (0.3 + hash(i + 7) * 0.6) * (i % 2 ? 1 : -1), ro = Math.sqrt(hash(i + 20));
          const x = bcx + Math.cos(a) * ro * U * 0.2 * fuga, y = bcy + Math.sin(a) * ro * U * 0.075 * fuga, d = U * 0.013, on = Math.sin(ts * 7 + i) * d * 0.18;
          banco.moveTo(x, y); banco.lineTo(x + d, y + on); banco.lineTo(x + d * 1.35, y + on - d * 0.22); banco.moveTo(x + d, y + on); banco.lineTo(x + d * 1.35, y + on + d * 0.22);
          luce(g, x, y, U * 0.006, 165, sotto * (0.5 + 0.5 * hash(i + 3)) * (0.7 + s.alti));
        }
        g.globalCompositeOperation = 'source-over';
        mitiTratto(g, banco, hsl(165, 100, 70), w * 0.6, sotto * (0.6 + s.medi * 0.5));
        MEDUSE.forEach(([fx, fy, fr, h], i) => {
          const puls = Math.sin(ts * 1.5 + i * 1.9 + s.bassi * 0.8), r = U * fr;
          medusa(g, L * fx + Math.sin(ts * 0.25 + i * 2) * U * 0.03, sup + A * (fy + 0.16 * (1 - tra(s, t2, t2 + 12))) - puls * r * 0.15, r, h, puls, ts, i, sotto, w, s);
        });
      }
      // il Kraken: la testa sale dal buio, le macchie si accendono, l'occhio si apre e segue la nave
      const ex = L / 2, E = U * 0.18, testaV = T(37.5, 42) * (1 - tra(s, t6 + 3, t6 + 7.5));
      if (testaV > 0.01) {
        const hy = sup + A * 0.43 + (1 - testaV) * U * 0.25, testa = new Path2D();
        testa.moveTo(ex - U * 0.55, hy + U * 0.7 + A * 1.7); testa.lineTo(ex - U * 0.55, hy + U * 0.7);   // il mantello continua nel buio (atto VI)
        testa.bezierCurveTo(ex - U * 0.55, hy - U * 0.05, ex - U * 0.4, hy - E * 1.9, ex, hy - E * 1.95);
        testa.bezierCurveTo(ex + U * 0.4, hy - E * 1.9, ex + U * 0.55, hy - U * 0.05, ex + U * 0.55, hy + U * 0.7);
        testa.lineTo(ex + U * 0.55, hy + U * 0.7 + A * 1.7);
        g.globalAlpha = testaV * 0.92; g.fillStyle = '#0c0618'; g.fill(testa); g.globalAlpha = 1;
        mitiTratto(g, testa, hsl(285, 90, 55), w * 1.4, testaV * (0.4 + s.bassi * 0.4));
        g.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 28; k++) {
          const th = -1.25 + (k % 14) / 13 * 2.5, rr = k < 14 ? 0.86 : 0.64;
          luce(g, ex + Math.sin(th) * U * 0.55 * rr, hy + U * 0.15 - Math.cos(th) * (E * 1.9 + U * 0.15) * rr, U * 0.012, k % 2 ? 180 : 300,
            testaV * (0.25 + 0.75 * Math.max(0, Math.sin(ts * 3 - k * 0.6))) * (0.5 + s.alti));
        }
        const mira = T(40.5, 43.5) * (1 - tra(s, t6 + 2.2, t6 + 4.8)) * clamp(0.55 + s.bassi * 0.6 + s.colpo * 0.35, 0, 1);
        if (st.occhio === undefined) st.occhio = mira;
        st.occhio += (mira - st.occhio) * Math.min(1, s.dt * 5);
        const o = st.occhio, ey = hy;
        luce(g, ex, ey, E * 1.9, 40, (0.3 + o * 0.4) * testaV);
        g.globalCompositeOperation = 'source-over';
        const mandorla = new Path2D();
        mandorla.moveTo(ex - E, ey); mandorla.quadraticCurveTo(ex, ey - E * 0.95 * o, ex + E, ey); mandorla.quadraticCurveTo(ex, ey + E * 0.75 * o, ex - E, ey); mandorla.closePath();
        if (o > 0.02) {
          g.save(); g.clip(mandorla);
          const gx = ex + clamp((nx - ex) / U, -1, 1) * E * 0.25 + Math.sin(ts * 0.3) * E * 0.06, gy = ey + clamp((ny - ey) / U, -1, 1) * E * 0.15;
          const iride = g.createRadialGradient(gx, gy, 0, gx, gy, E * 0.6);
          iride.addColorStop(0, '#ffe680'); iride.addColorStop(0.5, '#ff8a1f'); iride.addColorStop(0.85, '#7a1a00'); iride.addColorStop(1, '#1a0500');
          g.fillStyle = '#1a0800'; g.fillRect(ex - E, ey - E, 2 * E, 2 * E);
          g.fillStyle = iride; g.beginPath(); g.arc(gx, gy, E * 0.58, 0, TAU); g.fill();
          g.fillStyle = '#000'; g.beginPath(); g.ellipse(gx, gy, E * 0.06 * (1 + (1 - o) + s.colpo), E * 0.46, 0, 0, TAU); g.fill();
          g.restore();
        }
        neon(g, mandorla, hsl(30, 100, 55), Math.max(1, U * 0.003), testaV * (0.6 + o * 0.6));
      }
      // neve marina e plancton
      g.globalCompositeOperation = 'lighter';
      for (let q = 0; q < (fondoCam > 0.02 ? 2 : 1); q++) for (let i = 0; i < 80; i++) {   // la seconda fascia è quella del fondo
        const y = sup + U * 0.02 + (q + (hash(i + 300 + q * 91) + ts * 0.006 * (0.3 + hash(i + 600))) % 1) * A * 1.05;
        if (y < wy0 || y > wy1) continue;
        luce(g, (hash(i + q * 37) + Math.sin(ts * 0.2 + i) * 0.01) * L, y, U * 0.003 * (0.5 + hash(i + 600)), 180, (0.12 + 0.3 * giu) * (0.6 + s.alti));
      }
      g.globalCompositeOperation = 'source-over';
      // atto VI · il cimitero delle navi: ciò che sta dietro al veliero
      const cimitero = fondoCam > 0.15, acc = tra(s, t6 + 10.5, t6 + 13.5);   // acc: dopo che la nave si è posata i relitti si accendono
      if (cimitero) fondale(g, L, A, U, yF, ts, s, w, acc, false, nx, 0);
      // i tentacoli: salgono dagli abissi verso la nave; quando la trascinano giù scendono con lei e poi la lasciano
      const hk = 285 + 30 * Math.sin(s.fase * 0.1), bracci = [], schiuma = [], lista = [];
      for (let j = 0; j < 7; j++) {
        const em = (0.4 * T(19, 24) + 0.6 * T(24.5 + RITARDI[j], 29.5 + RITARDI[j])) * (1 - tra(s, t6 + 2, t6 + 6.5));
        let tx, ty;
        if (j < 5) { const [lx, ly] = PRESE[j]; tx = nx + (lx * cs - ly * sn) * K; ty = ny + (lx * sn + ly * cs) * K; }
        else { const l = j === 5 ? -1 : 1; tx = L / 2 + l * U * 0.55 + Math.sin(ts * 0.8 + j) * U * 0.05; ty = sup - U * 0.3 + Math.cos(ts * 0.6 + j) * U * 0.05 + cala; }
        lista.push([j, L * BASI[j], sup + A * 0.98 + fondoCam * PROF, tx, ty, em, 1]);
      }
      // atto II: un solo tentacolo sale dal buio fino a sfiorare la chiglia, come un'ombra; atto VII: l'ultimo saluto, lontano
      lista.push([7, L * 0.8, sup + A * 0.98, nx + K * 0.5, ny + K * 0.75, 0.62 * tra(s, t2 + 5.5, t2 + 9.3) * (1 - tra(s, t2 + 10.2, t3 - 0.8)), 0.6]);
      lista.push([8, L * 0.9, sup + A * 0.98, L * 0.82, sup - U * 0.2, tra(s, t7 + 6.3, t7 + 9) * (1 - tra(s, t7 + 9.8, t7 + 13)), 1]);
      for (const [j, bx, by, tx, ty, em, forza] of lista) {
        if (em < 0.02) continue;
        const verso = j % 2 ? -1 : 1, lun = (Math.hypot(tx - bx, ty - by) * 1.1 + U * 0.3) * em, n = 40;
        const pts = braccio(bx, by, tx, ty, lun, n, j, s, verso, U * 0.2, (bx < tx ? -1 : 1) * (0.3 + 0.35 * giu));
        bracci.push([j, pts, n, verso, forza]);
        if (giu < 0.9) for (let i = 1; i <= n; i++) { const x = pts[i * 3], y = pts[i * 3 + 1]; if (y < mare(x)) { schiuma.push([x, mare(x)]); break; } }
      }
      const lanterne = (1 - tra(s, t6 + 11.3, t6 + 14.8)) * (1 - 0.6 * tocco * (0.5 + 0.5 * Math.sin(ts * 23)));   // sul fondo si spengono piano
      for (const [j, pts, n, verso, forza] of bracci) if (DIETRO[j]) disegnaBraccio(g, pts, n, U, hk + j * 8, s, w, verso, forza);
      if (ny < wy1 + K * 2) disegnaVeliero(g, nx, ny, rot, K, ts, (0.3 + tempesta * 0.7) * (1 - 0.8 * affonda), lanterne, s, w);
      for (const [j, pts, n, verso, forza] of bracci) if (!DIETRO[j]) disegnaBraccio(g, pts, n, U, hk + j * 8, s, w, verso, forza);
      if (cimitero) fondale(g, L, A, U, yF, ts, s, w, acc, true, nx, ts - t6 - 9.9);
      // il mare, seconda passata: vista da sopra, copre ciò che sta sotto la superficie
      const copre = (1 - giu) * 0.86;
      if (copre > 0.01) { g.globalAlpha = copre; g.fillStyle = acqua; g.fill(marePath); g.globalAlpha = 1; }
      const righe = new Path2D();
      for (let r = 1; r <= 3; r++) {
        const off = r * U * 0.035 * (1 + r * 0.3);
        for (let i = 0; i <= N; i += 2) { const x = x0 + i * dx, y = sup + off + (mare(x + r * U * 0.2) - sup) * 0.6; i ? righe.lineTo(x, y) : righe.moveTo(x, y); }
      }
      neon(g, righe, hsl(195, 90, 60), w * 0.7, 0.25 * (1 - giu * 0.5), false);
      neon(g, cresta, hsl(190, 100, 62), w * 1.2, 0.55 + s.bassi * 0.6);
      g.globalCompositeOperation = 'lighter';
      // il riflesso della luna, la spuma delle onde e dei tentacoli
      if (lunaV > 0.05 && giu < 0.95) {
        const sp = bagliore(210);
        for (let k = 0; k < 16; k++) {
          const y = sup + U * 0.012 + k * U * 0.02, x = mx + Math.sin(ts * 1.7 + k * 1.3) * U * (0.008 + k * 0.003) * (1 + tempesta * 3), rw = U * (0.025 + k * 0.004), rh = U * 0.0045;
          g.globalAlpha = lunaV * (1 - giu) * 0.55 * (1 - k / 17); g.drawImage(sp, x - rw, y - rh, 2 * rw, 2 * rh);
        }
        g.globalAlpha = 1;
      }
      if (tempesta > 0.05) for (let i = 0; i <= N; i += 3) { const x = x0 + i * dx, y = mare(x); if (y < sup - amp * 0.55) luce(g, x, y, U * 0.014, 190, tempesta * 0.5 * (1 - giu)); }
      for (const [x, y] of schiuma) luce(g, x, y, U * 0.035 * (1 + s.colpo * 0.5), 185, 0.55 * (1 - giu));
      g.globalCompositeOperation = 'source-over';
      // dopo il naufragio: cerchi sull'acqua e qualche relitto
      const quiete = tra(s, t7 + 4.6, t7 + 6.2);
      if (quiete > 0) {
        const cxr = L * 0.5 + U * 0.1, rp = new Path2D(), rl = new Path2D();
        for (let k = 0; k < 4; k++) { const r = U * ((ts - t7 - 4.6) * 0.07 + k * 0.05); if (r > 0) { rp.moveTo(cxr + r, sup); rp.ellipse(cxr, sup, r, r * 0.13, 0, 0, TAU); } }
        neon(g, rp, hsl(195, 90, 70), w * 0.8, quiete * 0.5 * (1 - tra(s, t7 + 8, t7 + 11.5)), false);
        for (let k = 0; k < 3; k++) {
          const x = cxr + (k - 1) * U * 0.13 + Math.sin(ts * 0.4 + k) * U * 0.02, y = mare(x) - U * 0.004, b = Math.sin(ts * 1.3 + k) * U * 0.005;
          rl.moveTo(x - U * 0.03, y + b); rl.lineTo(x + U * 0.03, y - b);
        }
        neon(g, rl, hsl(32, 100, 58), w * 1.5, quiete * 0.6, false);
      }
      // bolle: dalla nave che affonda e, sott'acqua, dal fondo
      if (affonda > 0.01 && affonda < 0.97) {
        const nb = s.battito ? 8 : (Math.random() < 0.6 ? 1 : 0);
        for (let k = 0; k < nb; k++) st.bolle.push({ x: nx + (Math.random() - 0.5) * K * 1.6, y: ny - Math.random() * K * 1.2, r: U * (0.004 + Math.random() * 0.01), v: U * (0.12 + Math.random() * 0.15), t: ts });
      }
      if (giu > 0.5 && Math.random() < 0.15) st.bolle.push({ x: L * Math.random(), y: wy1, r: U * (0.003 + Math.random() * 0.006), v: U * (0.05 + Math.random() * 0.08), t: ts });
      if (st.bolle.length > 220) st.bolle.splice(0, st.bolle.length - 220);
      if (st.bolle.length) {
        const bp = new Path2D();
        for (let i = st.bolle.length - 1; i >= 0; i--) {
          const b = st.bolle[i]; b.y -= b.v * s.dt;
          if (b.y < sup || ts - b.t > 8 || ts < b.t) { st.bolle.splice(i, 1); continue; }
          cerchio(bp, b.x + Math.sin((ts - b.t) * 3 + i) * U * 0.006, b.y, b.r);
        }
        neon(g, bp, hsl(185, 90, 75), w * 0.6, 0.6, false);
      }
      // le lanterne dei marinai: quando sul fondo si spegne l'ultimo lume, dai relitti salgono piccole luci,
      // attraversano tutto il mare e (atto VII) escono dall'acqua verso le stelle
      if (ts > t6 + 11) {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 46; i++) {
          const via = t6 + 11.3 + hash(i + 70) * 3.6, eta = ts - via;
          if (eta <= 0) continue;
          const x0 = i < 14 ? nx + (hash(i) - 0.5) * K * 1.8 : L * (i % 2 ? 0.06 + 0.3 * hash(i) : 0.7 + 0.28 * hash(i)), y0 = yF - U * (0.02 + 0.16 * hash(i + 9));
          const arrivo = t7 + 5.8 + hash(i + 31) * 3.6 - via, u = eta / arrivo;   // arrivano a galla quando la camera è già tornata su
          const y = u < 1 ? lerp(y0, sup, Math.pow(u, 1.7)) : sup - (eta - arrivo) * U * (0.03 + 0.025 * hash(i + 5));
          if (y < wy0 - U * 0.05 || y > wy1 + U * 0.05) continue;
          const x = x0 + Math.sin(eta * 0.9 + i) * U * 0.02 + (u > 1 ? (hash(i + 2) - 0.5) * (eta - arrivo) * U * 0.03 : 0), a = Math.min(1, eta) * (0.6 + 0.4 * Math.sin(ts * 3 + i));
          luce(g, x, y, U * 0.022, u < 1 ? 165 : 45, a * 0.35); luce(g, x, y, U * 0.008, 50, a);
        }
        g.globalCompositeOperation = 'source-over';
      }
      // davanti a tutto: pioggia e lampo
      g.setTransform(1, 0, 0, 1, 0, 0);
      const pioggia = tempesta * (1 - giu);
      if (pioggia > 0.02) {
        const pr = new Path2D();
        for (let i = 0; i < 150; i++) {
          const v = 0.8 + hash(i + 70) * 0.5, x = ((hash(i) * 1.3 + ts * 0.3 * v) % 1.3) * L - 0.15 * L, y = ((hash(i + 50) + ts * 1.5 * v) % 1) * A * 1.1 - A * 0.05;
          pr.moveTo(x, y); pr.lineTo(x + U * 0.01, y + U * 0.05);
        }
        neon(g, pr, hsl(205, 50, 75), w * 0.5, pioggia * 0.55, false);
      }
      if (st.lampo > 0.02) {
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = `rgba(140,160,255,${(0.16 * st.lampo * (tempesta * (1 - giu) + giu * 0.4) * (1 - fondoCam)).toFixed(3)})`; g.fillRect(0, 0, L, A);
        g.globalCompositeOperation = 'source-over';
      }
    },
  });
}

// ---------- Ouroboros: l'uovo cosmico, il serpente, i quattro elementi, i sette pianeti, le fasi dell'opera, le nozze del Sole e della Luna ----------
{
  const PIANETI = [   // sole, luna, mercurio, venere, marte, giove, saturno (riquadro da -1 a 1)
    p => { cerchio(p, 0, 0, 0.8); cerchio(p, 0, 0, 0.15); },
    p => { p.moveTo(0, -0.8); p.arc(0, 0, 0.8, -Math.PI / 2, Math.PI / 2); p.arc(0.38, 0, 0.66, 1.8, -1.8, true); },
    p => { cerchio(p, 0, -0.05, 0.38); p.moveTo(-0.38, -0.85); p.arc(0, -0.85, 0.38, Math.PI, 0, true); p.moveTo(0, 0.33); p.lineTo(0, 0.98); p.moveTo(-0.3, 0.68); p.lineTo(0.3, 0.68); },
    p => { cerchio(p, 0, -0.35, 0.45); p.moveTo(0, 0.1); p.lineTo(0, 0.95); p.moveTo(-0.32, 0.55); p.lineTo(0.32, 0.55); },
    p => { cerchio(p, -0.2, 0.2, 0.45); p.moveTo(0.12, -0.12); p.lineTo(0.72, -0.72); p.lineTo(0.3, -0.72); p.moveTo(0.72, -0.72); p.lineTo(0.72, -0.3); },
    p => { p.moveTo(-0.55, -0.45); p.quadraticCurveTo(-0.15, -1.05, 0.05, -0.45); p.lineTo(-0.6, 0.3); p.lineTo(0.7, 0.3); p.moveTo(0.35, -0.8); p.lineTo(0.35, 0.95); },
    p => { p.moveTo(-0.2, -0.95); p.lineTo(-0.2, 0.45); p.moveTo(-0.5, -0.6); p.lineTo(0.1, -0.6); p.moveTo(-0.2, 0); p.quadraticCurveTo(0.55, -0.35, 0.35, 0.35); p.quadraticCurveTo(0.2, 0.7, 0.45, 0.95); },
  ].map(f => { const p = new Path2D(); f(p); return p; });
  // i simboli delle quattro fasi (riquadro da -1 a 1)
  const SIMBOLI = [
    p => {   // nigredo: il corvo nero ad ali aperte
      p.moveTo(-0.12, -0.22); p.quadraticCurveTo(-0.16, -0.48, 0, -0.56); p.quadraticCurveTo(0.14, -0.56, 0.16, -0.46);
      p.lineTo(0.42, -0.4); p.lineTo(0.15, -0.34); p.quadraticCurveTo(0.12, -0.28, 0.12, -0.22);
      p.lineTo(0.12, 0.12); p.quadraticCurveTo(0.1, 0.4, 0.04, 0.48); p.lineTo(0.22, 0.82); p.lineTo(0.08, 0.76); p.lineTo(0, 0.88);
      p.lineTo(-0.08, 0.76); p.lineTo(-0.22, 0.82); p.lineTo(-0.04, 0.48); p.quadraticCurveTo(-0.1, 0.4, -0.12, 0.12); p.closePath();
      for (const l of [-1, 1]) {
        p.moveTo(0.12 * l, -0.2); p.quadraticCurveTo(0.45 * l, -0.75, 0.95 * l, -0.78);
        for (const [x, y] of [[0.82, -0.6], [0.95, -0.5], [0.78, -0.36], [0.88, -0.24], [0.68, -0.12], [0.74, 0], [0.5, 0.04]]) p.lineTo(x * l, y);
        p.quadraticCurveTo(0.3 * l, 0.12, 0.12 * l, 0.1);
        p.moveTo(0.2 * l, -0.18); p.quadraticCurveTo(0.45 * l, -0.4, 0.7 * l, -0.45);   // penne
      }
      cerchio(p, 0.05, -0.45, 0.025);
    },
    p => {   // albedo: la luna bianca tra dodici stelle
      p.moveTo(0.62 * Math.cos(0.35 * Math.PI), 0.62 * Math.sin(0.35 * Math.PI));
      p.arc(0, 0, 0.62, 0.35 * Math.PI, 1.65 * Math.PI); p.arc(0.26, 0, 0.5, -1.48, 1.48, true); p.closePath();
      for (let k = 0; k < 12; k++) cerchio(p, Math.cos(k * TAU / 12) * 0.88, Math.sin(k * TAU / 12) * 0.88, 0.035);
    },
    p => {   // citrinitas: il sole d'oro con i raggi dritti e ondeggianti
      cerchio(p, 0, 0, 0.4); cerchio(p, 0, 0, 0.07);
      for (let k = 0; k < 16; k++) {
        const a = k * TAU / 16, c = Math.cos(a), s = Math.sin(a);
        if (k % 2) { p.moveTo(c * 0.52, s * 0.52); p.lineTo(c * 0.95, s * 0.95); }
        else { p.moveTo(c * 0.52, s * 0.52); for (let q = 1; q <= 4; q++) { const r = 0.52 + q * 0.085, d = (q % 2 ? 0.06 : -0.06); p.lineTo(c * r - s * d, s * r + c * d); } }
      }
    },
    p => {   // rubedo: la rosa rossa
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2, a2 = a + Math.PI / 5;
        const cx = Math.cos(a) * 0.42, cy = Math.sin(a) * 0.42;
        p.moveTo(cx + Math.cos(a - 1.7) * 0.4, cy + Math.sin(a - 1.7) * 0.4); p.arc(cx, cy, 0.4, a - 1.7, a + 1.7);
        const ix = Math.cos(a2) * 0.2, iy = Math.sin(a2) * 0.2;
        p.moveTo(ix + Math.cos(a2 - 1.6) * 0.22, iy + Math.sin(a2 - 1.6) * 0.22); p.arc(ix, iy, 0.22, a2 - 1.6, a2 + 1.6);
        p.moveTo(Math.cos(a2 - 0.13) * 0.66, Math.sin(a2 - 0.13) * 0.66); p.lineTo(Math.cos(a2) * 0.98, Math.sin(a2) * 0.98); p.lineTo(Math.cos(a2 + 0.13) * 0.66, Math.sin(a2 + 0.13) * 0.66);
        cerchio(p, Math.cos(a2) * 0.07, Math.sin(a2) * 0.07, 0.02);
      }
      cerchio(p, 0, 0, 0.13);
    },
  ].map(f => { const p = new Path2D(); f(p); return p; });
  const COLORI_SIMBOLI = [[275, 80, 62], [210, 40, 92], [46, 100, 62], [352, 100, 60]];
  // tappe dell'opera: 0 inizio, 1 nigredo, 2 albedo, 3 citrinitas, 4 rubedo, 5 nozze, 6 pietra, 7 di nuovo l'inizio
  const TAPPE = [35, 39, 43, 47];   // (secondi di una volta; le nozze, la pietra e il ritorno si aggiungono in «disegna»)
  const SERPE = [[150, 90, 14, 60], [275, 70, 4, 48], [410, 15, 30, 88], [408, 100, 16, 60], [360, 95, 15, 58], [232, 45, 13, 76], [400, 100, 18, 64], [510, 90, 14, 60]];   // tinta (oltre 360 per girare dalla parte giusta), saturazione, luce del corpo, luce del bordo
  const FONDO_C = [[18, 10, 34], [8, 3, 14], [28, 34, 48], [42, 28, 4], [44, 6, 10], [12, 16, 50], [34, 22, 10], [18, 10, 34]];
  const FONDO_B = [[3, 1, 8], [0, 0, 0], [4, 6, 12], [8, 4, 0], [8, 0, 2], [1, 2, 10], [6, 2, 8], [3, 1, 8]];
  // i secondi di oggi e quelli di una volta (vedi mitiTempo): atto III (elementi) e atto VI (nozze) sono nuovi
  const TEMPO_O = [[0, 0], [12, 11], [25, 23], [40, 23], [53, 35], [70, 51], [85, 51], [98, 61]];
  // i quattro elementi: tinta, lato (x, y), punta del triangolo (1 in su, -1 in giù), con la barra o senza
  const ELEMENTI = [[16, 1, -1, 1, false], [202, -1, 1, -1, false], [54, -1, -1, 1, true], [128, 1, 1, -1, true]];   // fuoco, acqua, aria, terra
  const FALCE = (() => { const p = new Path2D(); p.moveTo(Math.cos(0.35 * Math.PI), Math.sin(0.35 * Math.PI)); p.arc(0, 0, 1, 0.35 * Math.PI, 1.65 * Math.PI); p.arc(0.42, 0, 0.8, -1.48, 1.48, true); p.closePath(); return p; })();
  const EPTAGRAMMA = [0, 3, 6, 2, 5, 1, 4, 0];   // la stella dei sette pianeti {7/3}
  // la testa del serpente (unità = grandezza della testa): bordo, bordo chiuso da riempire, dettagli
  const TESTA_O = (() => {
    const bordo = new Path2D();
    bordo.moveTo(-0.7, -0.4); bordo.bezierCurveTo(-0.15, -0.78, 0.85, -0.62, 1.38, -0.2);
    bordo.quadraticCurveTo(1.0, -0.12, 0.42, -0.03); bordo.quadraticCurveTo(0.95, 0.1, 1.3, 0.24);
    bordo.bezierCurveTo(0.85, 0.62, -0.15, 0.68, -0.7, 0.4);
    const pieno = new Path2D(bordo); pieno.closePath();
    const dett = new Path2D();
    dett.moveTo(-0.25, -0.5); dett.quadraticCurveTo(0.35, -0.62, 0.75, -0.4);   // arcata sopra l'occhio
    dett.moveTo(1.12, -0.28); dett.lineTo(1.02, -0.06);                         // zanna
    cerchio(dett, 1.15, -0.34, 0.035);                                          // narice
    return [bordo, pieno, dett];
  })();

  scena({
    id: 'ouroboros', nome: 'Ouroboros', tema: 'Miti e creature',
    storia: [["L'uovo cosmico", 12], ['Nasce il serpente', 13], ['I quattro elementi', 15], ['I sette pianeti', 13], ['La grande opera', 17],
      ['Le nozze del Sole e della Luna', 15], ['La pietra filosofale', 13]],
    foto: 64,
    disegna(g, L, A, s, st) {
      const U = Math.min(L, A), ts = s.ts, cx = L / 2, cy = A / 2, R = U * 0.34, W = U * 0.055, w = Math.max(1, U * 0.0026);
      // gli atti di prima contano i secondi di una volta (T); i due atti nuovi i secondi veri, dal loro inizio (t3, t6)
      const to = mitiTempo(TEMPO_O, ts), T = (a, b) => liscio((to - a) / (b - a));
      const t3 = s.inizi[2], t6 = s.inizi[5], t7 = s.inizi[6], el = peso(s, 2, 2.5), nz = peso(s, 5, 2);
      const f = TAPPE.reduce((a, b) => a + T(b - 0.7, b + 0.7), 0) + tra(s, t6 - 0.3, t6 + 1.6) + T(51, 52.4) + T(57.8, 59.2), C = mitiMix(SERPE, f);
      const fondo = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(L, A) * 0.7);
      fondo.addColorStop(0, mitiCol(mitiMix(FONDO_C, f))); fondo.addColorStop(1, mitiCol(mitiMix(FONDO_B, f)));
      sfondo(g, L, A, s, fondo, 0.4);
      const fascia = (a, b) => T(a - 0.6, a + 0.6) * (1 - T(b - 0.6, b + 0.6));
      const opera = fascia(35, 51.7), pietra = T(51, 52.3) * (1 - T(58, 60.5));
      const arco = T(51, 53) * (1 - T(57.5, 59.5));   // la coda di pavone: il serpente con tutti i colori
      const fine = 1 - T(58, 60.8);                        // alla fine tutto torna luce, pronto a ricominciare
      // stelle che ruotano piano e nebbie colorate
      g.globalCompositeOperation = 'lighter';
      const D = Math.hypot(L, A) * 0.55;
      for (let i = 0; i < 110; i++) {
        const a = hash(i) * TAU + ts * 0.008, r = Math.sqrt(hash(i + 400)) * D, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (x < 0 || x > L || y < 0 || y > A) continue;
        luce(g, x, y, U * 0.003 * (0.5 + hash(i + 800)), C[0] + 60 * hash(i + 5), (0.2 + 0.4 * hash(i + 9)) * (0.6 + 0.4 * Math.sin(ts * 1.7 + i)) * (0.6 + s.alti));
      }
      for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + ts * 0.03; luce(g, cx + Math.cos(a) * U * 0.5, cy + Math.sin(a) * U * 0.34, U * 0.28, C[0] + 100 + k * 60, 0.07 + 0.04 * s.bassi); }
      g.globalCompositeOperation = 'source-over';
      // la camera: prima vicinissima all'uovo, poi si allontana; nella pietra si avvicina di nuovo
      const zc = lerp(1.45, 1, T(8.5, 15)) * (1 + 0.07 * T(51, 56) * fine) * (1 - 0.1 * el);   // per i quattro elementi ci si allontana ancora un po'
      g.save(); g.translate(cx, cy); g.scale(zc, zc);

      // ---- l'uovo cosmico: ruota, pulsa, si crepa e si apre (e alla fine ritorna) ----
      const primoGiro = to < 30, uovoV = primoGiro ? 1 - T(11.3, 14) : 0.85 * T(59, 61);
      if (uovoV > 0.01) {
        const Ey = R * 0.42 * (1 + s.bassi * 0.03 + s.colpo * 0.02), Ex = R * 0.31 * (1 + s.bassi * 0.03);
        const crepa = primoGiro ? T(7, 11) : 0, apre = primoGiro ? T(11, 14.5) : 0;
        const P = th => [Ex * Math.sin(th) * (1 - 0.13 * Math.cos(th)), -Ey * Math.cos(th)];
        const TH = 1.6208, zig = [];   // la crepa attraversa l'uovo poco sotto la metà
        for (let k = 0; k <= 9; k++) zig.push([lerp(P(-TH)[0], P(TH)[0], k / 9), Ey * 0.05 + (k === 0 || k === 9 ? 0 : (k % 2 ? -1 : 1) * Ey * 0.07 * (0.5 + hash(k)))]);
        g.globalCompositeOperation = 'lighter';
        luce(g, 0, 0, Ey * 1.8 * (1 + s.colpo * 0.2), 45, uovoV * (0.35 + crepa * 0.4));
        g.globalCompositeOperation = 'source-over';
        if (apre < 0.01) {
          const guscio = new Path2D();
          for (let k = 0; k <= 64; k++) { const [x, y] = P(k / 64 * TAU); k ? guscio.lineTo(x, y) : guscio.moveTo(x, y); }
          guscio.closePath();
          g.globalAlpha = uovoV * 0.9; g.fillStyle = '#0e0820'; g.fill(guscio); g.globalAlpha = 1;
          const emb = new Path2D(); spirale(emb, 0, Ey * 0.05, Ex * 0.08, Ex * 0.5 * (1 + s.bassi * 0.1), 1.5, ts * 0.7, 1);
          neon(g, emb, hsl(150, 90, 60), w * 1.2, uovoV * (0.35 + s.bassi * 0.6 + crepa * 0.3));
          const mer = new Path2D();   // meridiani che girano: l'uovo ruota su sé stesso
          for (let k = 0; k < 3; k++) { const rx = Ex * 0.95 * Math.abs(Math.sin(ts * 0.6 + k * 1.05)); mer.moveTo(rx, 0); mer.ellipse(0, 0, Math.max(0.1, rx), Ey * 0.98, 0, 0, TAU); }
          mer.moveTo(Ex * 0.82, -Ey * 0.4); mer.ellipse(0, -Ey * 0.4, Ex * 0.82, Ey * 0.07, 0, 0, TAU);
          mer.moveTo(Ex * 0.98, Ey * 0.2); mer.ellipse(0, Ey * 0.2, Ex * 0.98, Ey * 0.08, 0, 0, TAU);
          neon(g, mer, hsl(45, 90, 60), w * 0.6, uovoV * 0.3, false);
          neon(g, guscio, hsl(45, 100, 70), w * 1.4, uovoV * (0.7 + s.bassi * 0.5));
          if (crepa > 0) {
            const cr = new Path2D(), c = crepa * 9, k1 = Math.floor(c);
            cr.moveTo(zig[0][0], zig[0][1]);
            for (let k = 1; k <= Math.min(9, k1); k++) cr.lineTo(zig[k][0], zig[k][1]);
            if (k1 < 9) cr.lineTo(lerp(zig[k1][0], zig[k1 + 1][0], c - k1), lerp(zig[k1][1], zig[k1 + 1][1], c - k1));
            neon(g, cr, hsl(50, 100, 80), w * 1.5, uovoV);
            g.globalCompositeOperation = 'lighter';
            for (let k = 0; k <= Math.min(9, k1); k++) luce(g, zig[k][0], zig[k][1], Ey * 0.25, 48, crepa * 0.5 * (0.6 + s.alti));
            g.globalCompositeOperation = 'source-over';
          }
        } else {   // le due metà del guscio si separano
          const sopra = new Path2D(), sotto = new Path2D();
          for (let k = 0; k <= 32; k++) { const [x, y] = P(-TH + k / 32 * 2 * TH); k ? sopra.lineTo(x, y) : sopra.moveTo(x, y); }
          for (let k = 9; k >= 0; k--) sopra.lineTo(zig[k][0], zig[k][1]);
          sopra.closePath();
          for (let k = 0; k <= 32; k++) { const [x, y] = P(TH + k / 32 * (TAU - 2 * TH)); k ? sotto.lineTo(x, y) : sotto.moveTo(x, y); }
          for (let k = 0; k <= 9; k++) sotto.lineTo(zig[k][0], zig[k][1]);
          sotto.closePath();
          for (const [p, tx, ty, r] of [[sopra, -0.3 * Ex, -1.1 * Ey, -0.6], [sotto, 0.2 * Ex, 0.8 * Ey, 0.35]]) {
            g.save(); g.translate(tx * apre, ty * apre); g.rotate(r * apre);
            g.globalAlpha = uovoV * 0.9; g.fillStyle = '#0e0820'; g.fill(p); g.globalAlpha = 1;
            neon(g, p, hsl(45, 100, 70), w * 1.4, uovoV);
            g.restore();
          }
        }
        // lo scoppio di luce quando l'uovo si apre
        const lampo = primoGiro ? T(10.6, 11.2) * (1 - T(11.5, 14)) : 0;
        if (lampo > 0.01) {
          g.globalCompositeOperation = 'lighter'; luce(g, 0, 0, R * 1.3, 50, lampo); g.globalCompositeOperation = 'source-over';
          const anello = new Path2D(), raggi = new Path2D(), ra = lerp(Ey, R * 1.7, T(11, 13.5));
          cerchio(anello, 0, 0, ra);
          for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + 0.1; raggi.moveTo(Math.cos(a) * Ey * 1.1, Math.sin(a) * Ey * 1.1); raggi.lineTo(Math.cos(a) * (Ey * 1.1 + R * lampo), Math.sin(a) * (Ey * 1.1 + R * lampo)); }
          neon(g, anello, hsl(48, 100, 70), w * 1.5, lampo);
          neon(g, raggi, hsl(45, 100, 75), w, lampo * 0.7, false);
        }
      }

      // ---- la quadratura del cerchio (debole, poi nella pietra si disegna da sola) ----
      const r0 = R * 0.6 * (1 + s.bassi * 0.05), r1 = r0 / 2, r2 = r1 / Math.SQRT2, rg = s.fase * 0.1;
      const forme = [[p => cerchio(p, 0, 0, r0), TAU * r0], [p => poligono(p, 0, 0, r0, 3, rg - Math.PI / 2), 3 * Math.sqrt(3) * r0],
        [p => cerchio(p, 0, 0, r1), TAU * r1], [p => poligono(p, 0, 0, r1, 4, rg + Math.PI / 4), 4 * Math.SQRT2 * r1], [p => cerchio(p, 0, 0, r2), TAU * r2]];
      const geoF = 0.22 * T(25, 30) * (1 - 0.5 * opera) * (1 - T(51, 55.5)) * fine;   // quella debole lascia il posto a quella che splende
      if (geoF > 0.01) { const geo = new Path2D(); forme.forEach(([fn]) => fn(geo)); neon(g, geo, hsl(48, 100, 60), w, geoF * (0.6 + s.medi * 0.6)); }
      if (pietra > 0.01) forme.forEach(([fn, per], j) => {
        const pr = T(51 + j * 0.8, 52 + j * 0.8);
        if (pr <= 0) return;
        const p = new Path2D(); fn(p);
        g.setLineDash([per * pr, per * 2]); neon(g, p, hsl(48 - j * 6, 100, 62), w * 1.3, pietra * (0.7 + s.medi * 0.6), false); g.setLineDash([]);
      });

      // ---- atto III · i quattro elementi: fuoco, acqua, aria e terra si accendono ai quattro angoli, il serpente li beve,
      //      e nel centro le loro correnti si avvolgono nella quinta essenza (da lì usciranno i pianeti) ----
      const bevuti = el * tra(s, t3 + 4.5, t3 + 8.5);
      if (el > 0.01) {
        const px = Math.min(L / 2 - U * 0.21, U * 0.66) / zc, py = (A / 2 - U * 0.2) / zc, re = U * 0.07;
        const quinta = el * tra(s, t3 + 5.8, t3 + 10) * (1 - 0.75 * tra(s, t3 + 13, t3 + 15));
        ELEMENTI.forEach(([h, lx, ly, su, barra], j) => {
          const x = lx * px, y = ly * py, nasce = tra(s, t3 + 0.4 + j * 1.1, t3 + 2.4 + j * 1.1), fj = el * nasce, cyT = y + su * re * 0.12;
          if (fj < 0.01) return;
          const tri = new Path2D(), giro = new Path2D(), vita = new Path2D(), col = hsl(h, 100, 62);
          poligono(tri, x, cyT, re, 3, su > 0 ? -Math.PI / 2 : Math.PI / 2);
          if (barra) { tri.moveTo(x - re * 0.62, cyT - su * re * 0.2); tri.lineTo(x + re * 0.62, cyT - su * re * 0.2); }
          cerchio(giro, x, y, re * 1.5); cerchio(giro, x, y, re * 1.62);
          for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + ts * 0.25 * su; giro.moveTo(x + Math.cos(a) * re * 1.62, y + Math.sin(a) * re * 1.62); giro.lineTo(x + Math.cos(a) * re * (k % 4 ? 1.7 : 1.82), y + Math.sin(a) * re * (k % 4 ? 1.7 : 1.82)); }
          g.globalCompositeOperation = 'lighter';
          luce(g, x, y, re * 3.2 * (1 + s.colpo * 0.15), h, fj * (0.28 + s.bassi * 0.25));
          if (j === 0) {   // fuoco: lingue di fiamma sopra il cerchio, e faville
            for (let k = 0; k < 9; k++) {
              const a = -Math.PI / 2 + (k - 4) * 0.2, bx = x + Math.cos(a) * re * 1.62, by = y + Math.sin(a) * re * 1.62;
              const hh = re * (0.35 + 0.5 * hash(k) + 0.3 * Math.sin(ts * 5 + k * 2) + s.bassi * 0.7) * (1 - Math.abs(k - 4) / 7) * nasce;
              vita.moveTo(bx, by); for (let q = 1; q <= 5; q++) vita.lineTo(bx + Math.sin(ts * 6 + k + q * 1.2) * re * 0.05 * q, by - hh * q / 5);
            }
            for (let k = 0; k < 8; k++) { const u = (ts * 0.5 + hash(k + 5)) % 1; luce(g, x + (hash(k) - 0.5) * re * 2.4 + Math.sin(ts * 2 + k) * re * 0.2, y - re * (1.4 + u * 1.6), re * 0.11, 30, fj * (1 - u)); }
          } else if (j === 1) {   // acqua: gocce che cadono e cerchi che si allargano
            for (let k = 0; k < 3; k++) { const u = (ts * 0.35 + k / 3) % 1, rx = re * (0.3 + u * 1.5); vita.moveTo(x + rx, y + re * 2.05); vita.ellipse(x, y + re * 2.05, rx, rx * 0.22, 0, 0, TAU); }
            for (let k = 0; k < 6; k++) { const u = (ts * 0.8 + hash(k + 2)) % 1, dx = x + (k - 2.5) * re * 0.34, dy = y + re * (1.62 + u * 0.42); vita.moveTo(dx, dy - re * 0.16); vita.lineTo(dx, dy); luce(g, dx, dy, re * 0.1, 200, fj * (1 - u * 0.6)); }
          } else if (j === 2) {   // aria: tre mulinelli che girano intorno, e fili di vento
            for (let k = 0; k < 3; k++) { const a = ts * 0.55 + k * TAU / 3; spirale(vita, x + Math.cos(a) * re * 2.15, y + Math.sin(a) * re * 2.15, re * 0.04, re * 0.42, 1.4, -ts * 2.2 + k * 2, 1); }
            for (let k = 0; k < 4; k++) { const a = -ts * 0.4 + k * TAU / 4; vita.moveTo(x + Math.cos(a) * re * 1.95, y + Math.sin(a) * re * 1.95); vita.arc(x, y, re * 1.95, a, a + 0.7); }
          } else {   // terra: cristalli che crescono sotto il cerchio
            for (let k = 0; k < 7; k++) {
              const a = Math.PI / 2 + (k - 3) * 0.36, l = re * (0.4 + 0.6 * hash(k + 12)) * nasce * (1 + s.bassi * 0.25), d = l * 0.17, c0 = Math.cos(a), s0 = Math.sin(a);
              const bx = x + c0 * re * 1.6, by = y + s0 * re * 1.6;
              vita.moveTo(bx - s0 * d, by + c0 * d); vita.lineTo(bx + c0 * l * 0.75 - s0 * d, by + s0 * l * 0.75 + c0 * d); vita.lineTo(bx + c0 * l, by + s0 * l);
              vita.lineTo(bx + c0 * l * 0.75 + s0 * d, by + s0 * l * 0.75 - c0 * d); vita.lineTo(bx + s0 * d, by - c0 * d); vita.closePath();
              vita.moveTo(bx, by); vita.lineTo(bx + c0 * l, by + s0 * l);
              luce(g, bx + c0 * l, by + s0 * l, re * 0.12, 140, fj * (0.4 + 0.6 * Math.abs(Math.sin(ts * 2 + k * 1.7))));
            }
          }
          // la corrente dall'elemento al serpente, e dal serpente al centro
          const scorre = el * tra(s, t3 + 3.5 + j * 0.6, t3 + 5.5 + j * 0.6), d = Math.hypot(x, y), ux = x / d, uy = y / d, rr = R + W * 1.3;
          const P0 = [x - ux * re * 1.7, y - uy * re * 1.7], P2 = [Math.cos(Math.atan2(y, x) + 0.55 * lx * ly) * rr, Math.sin(Math.atan2(y, x) + 0.55 * lx * ly) * rr], P1 = [(P0[0] + P2[0]) / 2 + uy * U * 0.05 * lx * ly, (P0[1] + P2[1]) / 2 - ux * U * 0.05 * lx * ly];
          const pq = u => [(1 - u) * (1 - u) * P0[0] + 2 * u * (1 - u) * P1[0] + u * u * P2[0], (1 - u) * (1 - u) * P0[1] + 2 * u * (1 - u) * P1[1] + u * u * P2[1]];
          if (scorre > 0.01) for (let q = 0; q < 9; q++) { const u = (ts * 0.32 + q / 9) % 1, [qx, qy] = pq(u); luce(g, qx, qy, re * (0.16 + 0.1 * s.bassi), h, scorre * Math.sin(u * Math.PI)); }
          if (quinta > 0.01) for (let q = 0; q < 7; q++) {   // un braccio della spirale della quinta essenza
            const u = 1 - (ts * 0.22 + q / 7) % 1, r = lerp(R * 0.05, R * 0.66, u) * (0.25 + 0.75 * quinta), a = ts * 1.1 + j * TAU / 4 + u * 1.3 * TAU;
            luce(g, Math.cos(a) * r, Math.sin(a) * r, re * (0.2 + 0.25 * u), h, quinta * (1 - u * 0.5));
          }
          g.globalCompositeOperation = 'source-over';
          if (scorre > 0.01) { const via = new Path2D(); via.moveTo(P0[0], P0[1]); via.quadraticCurveTo(P1[0], P1[1], P2[0], P2[1]); mitiTratto(g, via, col, w * 0.6, scorre * 0.35); }
          if (quinta > 0.01) { const br = new Path2D(); spirale(br, 0, 0, R * 0.05, R * 0.66 * (0.25 + 0.75 * quinta), 1.3, ts * 1.1 + j * TAU / 4, 1); mitiTratto(g, br, col, w * 1.1, quinta * (0.6 + s.medi * 0.6)); }
          mitiTratto(g, giro, col, w * 0.6, fj * 0.5);
          mitiTratto(g, vita, hsl(h + 12, 100, 68), w * 0.8, fj * (0.6 + s.alti * 0.6));
          const per = 3 * Math.sqrt(3) * re + (barra ? re * 1.24 : 0);
          g.setLineDash([per * nasce, per * 2]); neon(g, tri, col, w * 1.5, fj * (0.8 + s.bassi * 0.5)); g.setLineDash([]);
        });
        if (quinta > 0.01) {   // la quinta essenza: una stella a cinque punte di luce bianca nel cuore della spirale
          const stella = new Path2D(), rq = R * 0.17 * quinta * (1 + s.colpo * 0.12);
          for (let k = 0; k <= 5; k++) { const a = -Math.PI / 2 - ts * 0.35 + k * 2 * TAU / 5; k ? stella.lineTo(Math.cos(a) * rq, Math.sin(a) * rq) : stella.moveTo(Math.cos(a) * rq, Math.sin(a) * rq); }
          cerchio(stella, 0, 0, rq * 1.08);
          g.globalCompositeOperation = 'lighter'; luce(g, 0, 0, R * 0.42 * (1 + s.bassi * 0.3), 50, quinta * 0.55); g.globalCompositeOperation = 'source-over';
          neon(g, stella, hsl(50, 60, 85), w * 1.1, quinta * (0.7 + s.bassi * 0.5));
        }
        const scoppio = tra(s, t3 + 14.2, t3 + 15) * el;   // alla fine tutto precipita nel centro: da lì nascono i pianeti
        if (scoppio > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, 0, 0, R * 0.9, 50, scoppio * 0.8); g.globalCompositeOperation = 'source-over'; }
      }

      // ---- i sette pianeti: escono dal centro a spirale, poi la loro stella ----
      const hl = [fascia(43, 47) + nz, fascia(39, 43) + nz, 0, 0, fascia(47, 50.3), 0, fascia(35, 39)].map(x => x + pietra * 0.5);   // il pianeta della fase si accende
      const Rp = R * 0.78, pos = [], scie = new Path2D();
      let ci = 0;
      for (let i = 0; i < 7; i++) {
        const pk = T(23.2 + i * 1.25, 24.9 + i * 1.25) * fine, a = -s.fase * 0.06 + i * TAU / 7 - Math.PI / 2;
        const aa = a - (1 - pk) * 2.6;
        pos.push([Math.cos(aa) * Rp * pk, Math.sin(aa) * Rp * pk, pk]);
        if (pk > 0.01 && pk < 0.99) { for (let q = 0; q <= 20; q++) { const u = q / 20 * pk, ra = a - (1 - u) * 2.6; q ? scie.lineTo(Math.cos(ra) * Rp * u, Math.sin(ra) * Rp * u) : scie.moveTo(0, 0); } ci++; }
      }
      if (ci) neon(g, scie, hsl(50, 100, 70), w * 0.8, 0.6, false);
      const orbV = 0.22 * T(23, 26) * fine;
      if (orbV > 0.01) { const orb = new Path2D(); cerchio(orb, 0, 0, Rp); neon(g, orb, hsl(C[0] + 40, 80, 60), w * 0.6, orbV, false); }
      const ept = T(30, 34) * fine;
      if (ept > 0.01) {
        const p = new Path2D(), c = ept * 7, k1 = Math.floor(c);
        p.moveTo(pos[0][0], pos[0][1]);
        for (let k = 1; k <= Math.min(7, k1); k++) p.lineTo(pos[EPTAGRAMMA[k]][0], pos[EPTAGRAMMA[k]][1]);
        if (k1 < 7) { const [ax, ay] = pos[EPTAGRAMMA[k1]], [bx, by] = pos[EPTAGRAMMA[k1 + 1]]; p.lineTo(lerp(ax, bx, c - k1), lerp(ay, by, c - k1)); }
        neon(g, p, hsl(opera > 0.5 ? C[0] : 50, Math.max(25, C[1]), 62), w * 0.9, 0.45 * (0.6 + s.medi * 0.6) * (1 + pietra), false);
      }
      PIANETI.forEach((p, i) => {
        const [x, y, pk] = pos[i];
        if (pk < 0.01) return;
        const h = lerp(180 + i * 25, C[0] + (i - 3) * 12, opera), kk = R * 0.075 * (0.4 + 0.6 * pk) * (1 + 0.7 * hl[i]);
        if (hl[i] > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, x, y, kk * 2.8, C[1] < 40 ? 210 : h, hl[i] * 0.6); g.globalCompositeOperation = 'source-over'; }
        g.save(); g.translate(x, y); g.scale(kk, kk);
        neon(g, p, hsl(h, lerp(100, Math.max(30, C[1]), opera), 65 + hl[i] * 15), w / kk, pk * (0.5 + s.v[i * 6 + 3] * 1.1 + hl[i] * 0.8), false);
        g.restore();
      });

      // ---- la grande opera: nel centro il corvo, la luna, il sole, la rosa ----
      for (let j = 0; j < 4; j++) {
        const a = 35 + j * 4, wj = fascia(a, j === 3 ? 50.3 : a + 4);   // la rosa sfuma prima delle nozze
        if (wj < 0.01) continue;
        const e = T(a - 0.6, a + 1.4), kk = R * 0.42 * (0.7 + 0.3 * e) * (1 + s.colpo * 0.04), [h, sa, l] = COLORI_SIMBOLI[j];
        g.globalCompositeOperation = 'lighter'; luce(g, 0, 0, kk * 1.5, h, wj * (j === 0 ? 0.15 : 0.35)); g.globalCompositeOperation = 'source-over';
        g.save();
        g.rotate((1 - e) * 0.5 + (j === 2 ? ts * 0.15 : j === 3 ? ts * 0.05 : 0));
        g.scale(kk * (j === 0 ? 1 + 0.05 * Math.sin(ts * 3) : 1), kk);
        const riemp = ['rgba(0,0,0,.95)', 'rgba(230,240,255,.14)', 'rgba(255,200,60,.12)', 'rgba(150,0,25,.4)'][j];
        g.globalAlpha = wj; g.fillStyle = riemp; g.fill(SIMBOLI[j]); g.globalAlpha = 1;
        neon(g, SIMBOLI[j], hsl(h, sa, l), w / kk * 1.3, wj * (0.7 + s.bassi * 0.5));
        g.restore();
      }

      // ---- atto VI · le nozze del Sole e della Luna: lasciano le loro orbite, scendono a spirale uno di fronte all'altra,
      //      si uniscono nel centro in un'eclissi con la corona, dentro il sigillo dei due triangoli ----
      if (nz > 0.01) {
        const a0 = Math.atan2(pos[0][1], pos[0][0]), rS = R * 0.085;
        const dove = (k, ee) => { const q = clamp(ee - 1, 0, 9.5), r = Rp * (1 - liscio(q / 9.5)), a = a0 + (k ? TAU / 7 + (Math.PI - TAU / 7) * liscio(q / 3.5) : 0) - 0.8 * q - 0.14 * q * q; return [Math.cos(a) * r, Math.sin(a) * r]; };
        const e = ts - t6, due = nz * tra(s, t6 + 0.5, t6 + 1.5) * (1 - tra(s, t6 + 10.1, t6 + 10.7)), ecl = nz * tra(s, t6 + 10.1, t6 + 11.1);
        if (due > 0.01) {
          for (let k = 0; k < 2; k++) {
            const scia = new Path2D(), h = k ? 215 : 45;
            g.globalCompositeOperation = 'lighter';
            for (let m = 0; m <= 64; m++) { const [x, y] = dove(k, e - m * 0.05); m ? scia.lineTo(x, y) : scia.moveTo(x, y); if (m % 2 === 0) luce(g, x, y, rS * (0.9 - m / 90), h, due * 0.5 * (1 - m / 66)); }
            g.globalCompositeOperation = 'source-over';
            mitiTratto(g, scia, k ? hsl(215, 40, 85) : hsl(45, 100, 62), w * 1.1, due * (0.5 + s.medi * 0.5));
          }
          const [sx, sy] = dove(0, e), [lx, ly] = dove(1, e), sole = new Path2D();
          g.globalCompositeOperation = 'lighter'; luce(g, sx, sy, rS * 3.4 * (1 + s.bassi * 0.3), 45, due * 0.9); luce(g, lx, ly, rS * 3 * (1 + s.bassi * 0.3), 215, due * 0.7); g.globalCompositeOperation = 'source-over';
          cerchio(sole, sx, sy, rS); cerchio(sole, sx, sy, rS * 0.2);
          for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + ts * 0.8; sole.moveTo(sx + Math.cos(a) * rS * 1.3, sy + Math.sin(a) * rS * 1.3); sole.lineTo(sx + Math.cos(a) * rS * (k % 2 ? 1.75 : 2.1), sy + Math.sin(a) * rS * (k % 2 ? 1.75 : 2.1)); }
          g.globalAlpha = due; g.fillStyle = 'rgba(255,190,50,.3)'; g.beginPath(); g.arc(sx, sy, rS, 0, TAU); g.fill(); g.globalAlpha = 1;
          neon(g, sole, hsl(45, 100, 62), w * 1.2, due);
          g.save(); g.translate(lx, ly); g.rotate(Math.atan2(sy - ly, sx - lx) + Math.PI); g.scale(rS * 1.25, rS * 1.25);   // la falce guarda il Sole
          g.globalAlpha = due; g.fillStyle = 'rgba(225,235,255,.3)'; g.fill(FALCE); g.globalAlpha = 1;
          neon(g, FALCE, hsl(215, 40, 90), w / (rS * 1.25) * 1.2, due);
          g.restore();
        }
        if (ecl > 0.01) {
          const rD = R * 0.2 * (0.6 + 0.4 * ecl) * (1 + s.colpo * 0.04), corona = new Path2D(), disco = new Path2D(), su = new Path2D(), giu = new Path2D();
          const cresce = tra(s, t6 + 10.6, t6 + 14.5);
          for (let k = 0; k < 72; k++) {
            const a = k * TAU / 72 + Math.sin(ts * 0.4 + k) * 0.02, l = rD * (1.25 + (0.5 + 2.6 * hash(k + 3) * hash(k + 40)) * (0.45 + 0.55 * cresce) * (0.75 + 0.25 * Math.sin(ts * 2.4 + k * 2.1)) + s.bassi * 0.5);
            corona.moveTo(Math.cos(a) * rD * 1.07, Math.sin(a) * rD * 1.07); corona.lineTo(Math.cos(a) * l, Math.sin(a) * l);
          }
          g.globalCompositeOperation = 'lighter'; luce(g, 0, 0, rD * 3.6, 45, ecl * 0.6); luce(g, 0, 0, rD * 6, 215, ecl * 0.25); g.globalCompositeOperation = 'source-over';
          mitiTratto(g, corona, hsl(48, 70, 80), w * 0.8, ecl * (0.55 + s.alti * 0.6));
          cerchio(disco, 0, 0, rD);
          g.globalAlpha = ecl; g.fillStyle = '#02030a'; g.fill(disco); g.globalAlpha = 1;
          neon(g, disco, hsl(46, 100, 78), w * 1.5, ecl);
          const ad = -0.9 + ts * 0.12;   // l'anello di diamante
          g.globalCompositeOperation = 'lighter'; luce(g, Math.cos(ad) * rD, Math.sin(ad) * rD, rD * (0.55 + s.colpo * 0.3), 50, ecl); g.globalCompositeOperation = 'source-over';
          // il sigillo: il triangolo d'oro del fuoco e quello d'argento dell'acqua, intrecciati
          const rT = R * 0.64, per = 3 * Math.sqrt(3) * rT, t1 = tra(s, t6 + 11.2, t6 + 13), t2 = tra(s, t6 + 12, t6 + 13.8);
          poligono(su, 0, 0, rT, 3, -Math.PI / 2 + s.fase * 0.04); poligono(giu, 0, 0, rT, 3, Math.PI / 2 + s.fase * 0.04);
          if (t1 > 0) { g.setLineDash([per * t1, per * 2]); neon(g, su, hsl(45, 100, 62), w * 1.3, ecl * (0.7 + s.medi * 0.5), false); g.setLineDash([]); }
          if (t2 > 0) { g.setLineDash([per * t2, per * 2]); neon(g, giu, hsl(215, 45, 88), w * 1.3, ecl * (0.7 + s.medi * 0.5), false); g.setLineDash([]); }
        }
      }

      // ---- la pietra filosofale: luce rossa e d'oro nel centro, corona di raggi ----
      if (pietra > 0.01) {
        g.globalCompositeOperation = 'lighter';
        luce(g, 0, 0, r2 * (1.6 + s.bassi * 0.8), 15, pietra); luce(g, 0, 0, R * 1.05, 40, pietra * 0.25);
        g.globalCompositeOperation = 'source-over';
        const raggi = new Path2D(), scossa = new Path2D();
        for (let k = 0; k < 36; k++) {
          const a = k * TAU / 36 + ts * 0.08, l = R * (1.3 + 0.25 * hash(k) + s.bassi * 0.3 + (k % 2) * 0.12);
          raggi.moveTo(Math.cos(a) * R * 1.17, Math.sin(a) * R * 1.17); raggi.lineTo(Math.cos(a) * l, Math.sin(a) * l);
        }
        mitiTratto(g, raggi, hsl(45, 100, 65), w * 1.2, pietra * (0.45 + s.bassi * 0.5));
        cerchio(scossa, 0, 0, R * (1.12 + (1 - s.colpo) * 0.7));
        neon(g, scossa, hsl(30, 100, 65), w, pietra * s.colpo * 0.8, false);
      }

      // ---- il serpente: nasce piccolo, cresce a spirale e si morde la coda ----
      const vis = T(11.3, 12.6) * fine;
      if (vis > 0.01) {
        const k = T(12, 21.5), Rt = R * lerp(0.22, 1, k), Wt = W * lerp(0.4, 1, k), giro = TAU * lerp(0.1, 0.94, k), n = Math.round(lerp(36, 100, k));
        const aH = -s.fase * 0.18 + TAU * 0.94 - giro;
        const rv = v => Rt * (1 - (1 - k) * 0.5 * v);
        const larg = v => Wt * (v < 0.05 ? 0.85 + v * 3 : Math.max(0.08, 1 - 0.85 * Math.pow((v - 0.05) / 0.95, 1.5)));
        const nzS = nz * (1 - tra(s, t7 - 1.6, t7 - 0.1));   // nelle nozze il serpente è metà d'oro e metà d'argento
        const nG = arco > 0.01 ? 6 : nzS > 0.01 ? 2 : bevuti > 0.01 ? 4 : 0;   // in quanti tratti di colore è diviso il corpo
        const corpo = new Path2D(), squame = new Path2D(), iridi = nG ? Array.from({ length: nG }, () => new Path2D()) : null;
        for (let i = 0; i <= n; i++) { const v = i / n, a = aH + v * giro, r = rv(v) + larg(v); i ? corpo.lineTo(Math.cos(a) * r, Math.sin(a) * r) : corpo.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
        for (let i = n; i >= 0; i--) { const v = i / n, a = aH + v * giro, r = rv(v) - larg(v); corpo.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        corpo.closePath();
        for (let i = 2; i < n - 2; i++) {
          const v = i / n, a = aH + v * giro, wv = larg(v), rr = rv(v);
          for (const fila of [-0.42, 0.42]) {   // due file di squame sfalsate
            const aa = a + (fila > 0 ? 0.5 / n * giro : 0), x = Math.cos(aa) * (rr + fila * wv), y = Math.sin(aa) * (rr + fila * wv);
            const q = iridi ? iridi[Math.min(nG - 1, Math.floor(v * nG))] : squame;   // nella coda di pavone (e con gli elementi, e nelle nozze) ogni tratto del corpo ha il suo colore
            q.moveTo(x + Math.cos(aa) * wv * 0.5, y + Math.sin(aa) * wv * 0.5); q.arc(x, y, wv * 0.5, aa, aa + Math.PI);
          }
        }
        const [hC, sC, lB, lE] = C;
        g.globalAlpha = vis; g.fillStyle = hsl(hC, sC, lB); g.fill(corpo); g.globalAlpha = 1;
        const fs = vis * (0.55 + s.medi * 0.7);
        if (iridi) iridi.forEach((q, j) => mitiTratto(g, q, nG === 6 ? hsl(lerp(hC + 20, 100 + j * 60 + ts * 40, arco), 95, lerp(lE - 4, 62, arco))
          : nG === 2 ? (j ? hsl(hC - 15, lerp(sC, 35, nzS), lerp(lE - 4, 90, nzS)) : hsl(lerp(hC + 20, 406, nzS), lerp(sC, 100, nzS), lerp(lE - 4, 62, nzS)))
          : hsl(lerp(hC + 20, ELEMENTI[j][0] + (ELEMENTI[j][0] < 60 ? 360 : 0), bevuti), lerp(sC, 100, bevuti), lerp(lE - 4, 62, bevuti)), w * 0.9, fs * 1.1));
        else mitiTratto(g, squame, hsl(hC + 20, sC, lE - 4), w * 0.9, fs);
        neon(g, corpo, hsl(hC, Math.min(100, sC + 10), lE), w * 1.2, vis * (0.8 + s.bassi * 0.6));
        // la testa: muso lungo, bocca aperta sulla coda
        const hx = Math.cos(aH) * rv(0), hy = Math.sin(aH) * rv(0), dir = Math.atan2(-Math.cos(aH), Math.sin(aH)), Hs = Wt * 1.8;
        g.save(); g.translate(hx, hy); g.rotate(dir); g.scale(Hs, Hs);
        const [bordo, pieno, dett] = TESTA_O;   // (preparati una volta sola: non cambiano mai)
        g.globalAlpha = vis; g.fillStyle = hsl(hC + 20, sC * 0.8, Math.max(5, lB * 0.8)); g.fill(pieno); g.globalAlpha = 1;
        neon(g, bordo, hsl(hC + 30, 100, Math.min(80, lE + 4)), w / Hs * 1.3, vis);
        neon(g, dett, hsl(hC + 50, 100, 72), w / Hs * 0.8, vis * 0.8, false);
        g.globalAlpha = vis;
        g.fillStyle = '#ffe14d'; g.beginPath(); g.ellipse(0.35, -0.3, 0.13, 0.1, 0, 0, TAU); g.fill();
        g.fillStyle = '#000'; g.beginPath(); g.ellipse(0.35, -0.3, 0.025, 0.09, 0, 0, TAU); g.fill();
        g.globalCompositeOperation = 'lighter'; luce(g, 0.35, -0.3, 0.2, 50, (0.6 + s.colpo * 0.4) * vis); g.restore();
        // il morso: lampo e onda di luce, una pioggia di scintille
        const morso = T(21, 21.6) * (1 - T(21.8, 23));
        if (morso > 0.01) {
          g.globalCompositeOperation = 'lighter'; luce(g, hx, hy, W * 6, 50, morso); g.globalCompositeOperation = 'source-over';
          const an = new Path2D(); cerchio(an, 0, 0, lerp(R, R * 1.7, T(21.3, 23))); neon(g, an, hsl(hC + 30, 100, 70), w * 1.4, morso * 0.8);
        }
        if (to > 21.4 && to < 23 && !st.morso) {
          st.morso = 1; st.scintille = st.scintille || [];
          for (let q = 0; q < 40; q++) { const a = Math.random() * TAU, v = U * (0.05 + Math.random() * 0.25); st.scintille.push({ x: hx, y: hy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v: 1, h: 40 + Math.random() * 40 }); }
        }
        // scintille sui battiti, lungo il corpo
        if (!st.scintille) st.scintille = [];
        if (s.battito) for (let q = 0; q < 18; q++) { const v = Math.random(), a = aH + v * giro, r = rv(v); st.scintille.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, vx: Math.cos(a) * U * (0.05 + Math.random() * 0.15), vy: Math.sin(a) * U * (0.05 + Math.random() * 0.15), v: 1, h: arco > 0.5 ? Math.random() * 360 : hC + Math.random() * 60 - 30 }); }
      }
      if (st.scintille && st.scintille.length) {
        g.globalCompositeOperation = 'lighter';
        for (let i = st.scintille.length - 1; i >= 0; i--) {
          const p = st.scintille[i]; p.x += p.vx * s.dt; p.y += p.vy * s.dt; p.v -= s.dt * 0.8;
          if (p.v <= 0) { st.scintille.splice(i, 1); continue; }
          luce(g, p.x, p.y, U * 0.008 * p.v, p.h, p.v);
        }
        g.globalCompositeOperation = 'source-over';
      }
      g.restore();
    },
  });
}

// ---------- Occhio di Horus: la notte sul Nilo, la barca del sole, la Duat e il serpente Apophis, l'alba, i loti, l'occhio, Orione ----------
{
  // i geroglifici, disegnati direttamente nel punto (x, y) con grandezza k: niente Path2D.addPath con DOMMatrix, lentissimo su WebKit
  const GLIFI_F = [
    (p, x, y, k) => { p.moveTo(x, y - 0.2 * k); p.ellipse(x, y - 0.55 * k, 0.25 * k, 0.35 * k, 0, Math.PI / 2, Math.PI / 2 + TAU); p.moveTo(x, y - 0.2 * k); p.lineTo(x, y + 0.95 * k); p.moveTo(x - 0.5 * k, y - 0.1 * k); p.lineTo(x + 0.5 * k, y - 0.1 * k); },   // ankh
    (p, x, y, k) => { p.moveTo(x, y + 0.95 * k); p.quadraticCurveTo(x - 0.45 * k, y, x + 0.1 * k, y - 0.95 * k); p.quadraticCurveTo(x + 0.35 * k, y, x, y + 0.95 * k); p.moveTo(x, y + 0.95 * k); p.lineTo(x + 0.05 * k, y - 0.7 * k); },   // piuma
    (p, x, y, k) => { p.moveTo(x - 0.8 * k, y); for (let i = 1; i <= 8; i++) p.lineTo(x + (-0.8 + i * 0.2) * k, y + (i % 2 ? -0.25 : 0.05) * k); },   // acqua
    (p, x, y, k) => { p.moveTo(x - 0.3 * k, y - 0.95 * k); p.lineTo(x - 0.3 * k, y + 0.95 * k); p.lineTo(x + 0.3 * k, y + 0.95 * k); p.lineTo(x + 0.3 * k, y - 0.95 * k); for (let i = 0; i < 4; i++) { p.moveTo(x - 0.6 * k, y + (-0.8 + i * 0.18) * k); p.lineTo(x + 0.6 * k, y + (-0.8 + i * 0.18) * k); } },   // djed
    (p, x, y, k) => { cerchio(p, x, y - 0.45 * k, 0.4 * k); p.moveTo(x - 0.5 * k, y + 0.95 * k); p.lineTo(x - 0.5 * k, y + 0.15 * k); p.quadraticCurveTo(x, y - 0.1 * k, x + 0.5 * k, y + 0.15 * k); p.lineTo(x + 0.5 * k, y + 0.95 * k); },   // sole sull'orizzonte
  ];
  const GLIFI = GLIFI_F.map(f => { const p = new Path2D(); f(p, 0, 0, 1); return p; });   // (servono alla porta della Duat, preparata una volta sola)
  // i segni dell'occhio (senza la mandorla): coda, goccia e spirale
  function segniHorus(p, k) {
    p.moveTo(0.8 * k, -0.1 * k); p.lineTo(1.35 * k, -0.1 * k);
    p.moveTo(-0.12 * k, 0.24 * k); p.quadraticCurveTo(-0.15 * k, 0.6 * k, -0.3 * k, 0.95 * k);
    p.moveTo(0.18 * k, 0.24 * k); p.quadraticCurveTo(0.35 * k, 0.78 * k, 0.75 * k, 0.8 * k);
    spirale(p, 0.75 * k, 0.62 * k, 0.18 * k, 0.04 * k, 1.1, Math.PI / 2, -1, true);
  }
  // la mandorla dell'occhio, aperta quanto dice «ap» (0 chiusa, 1 aperta)
  function mandorlaHorus(p, E, ap) {
    p.moveTo(-0.85 * E, -0.02 * E); p.quadraticCurveTo(0, (-0.02 - 0.64 * ap) * E, 0.8 * E, -0.1 * E);
    p.quadraticCurveTo(-0.05 * E, (-0.06 + 0.48 * ap) * E, -0.85 * E, -0.02 * E); p.closePath();
  }
  // la barca del sole (riquadro da -1.1 a 1.1): scafo a falce con le punte di papiro, tempietto, remo del timone
  function barca(p) {
    p.moveTo(-1.1, -0.45); p.quadraticCurveTo(-0.85, 0.2, 0, 0.2); p.quadraticCurveTo(0.85, 0.2, 1.1, -0.5);
    p.quadraticCurveTo(0.85, -0.12, 0.6, -0.05); p.lineTo(-0.6, -0.05); p.quadraticCurveTo(-0.85, -0.1, -1.1, -0.45); p.closePath();
    for (const [x, y, d] of [[1.1, -0.5, 1], [-1.1, -0.45, -1]]) for (let k = -1; k <= 1; k++) { p.moveTo(x, y); p.lineTo(x + d * 0.12 + k * 0.06, y - 0.15 + Math.abs(k) * 0.05); }
    p.moveTo(-0.28, -0.05); p.lineTo(-0.28, -0.42); p.lineTo(0.28, -0.42); p.lineTo(0.28, -0.05);
    p.moveTo(-0.34, -0.42); p.lineTo(0.34, -0.42); p.moveTo(-0.31, -0.48); p.lineTo(0.31, -0.48);
    p.moveTo(-0.62, -0.32); p.lineTo(-0.95, 0.38); p.lineTo(-0.88, 0.52);
  }
  // una palma da datteri: tronco curvo e foglie che ricadono
  function palma(p, x, y, h, piega, t) {
    const tx = x + piega * h * 0.18, ty = y - h;
    p.moveTo(x, y); p.quadraticCurveTo(x + piega * h * 0.32, y - h * 0.55, tx, ty);
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.48 + Math.sin(t * 0.8 + x * 0.01 + k) * 0.04, l = h * (0.42 + 0.08 * (k % 2));
      p.moveTo(tx, ty); p.quadraticCurveTo(tx + Math.cos(a) * l * 0.7, ty + Math.sin(a) * l * 0.7 - h * 0.08, tx + Math.cos(a) * l, ty + Math.sin(a) * l + h * 0.16);
    }
  }
  // papiri in primo piano, che ondeggiano con la musica
  function papiri(p, x0, y0, verso, U, t, b) {
    for (let k = 0; k < 7; k++) {
      const x = x0 + verso * k * U * 0.028, h = U * (0.14 + 0.12 * hash(k + 3)), a = -verso * (0.28 - k * 0.07) + Math.sin(t * 0.9 + k * 0.7) * 0.05 + b * 0.04 * verso;
      const tx = x + Math.sin(a) * h, ty = y0 - Math.cos(a) * h;
      p.moveTo(x, y0); p.quadraticCurveTo(x + Math.sin(a) * h * 0.3, y0 - h * 0.55, tx, ty);
      for (let q = -3; q <= 3; q++) { const aa = a + q * 0.24; p.moveTo(tx, ty); p.lineTo(tx + Math.sin(aa) * U * 0.032, ty - Math.cos(aa) * U * 0.032); }
    }
  }
  // la feluca: piccola barca del Nilo con la vela latina (riquadro da -1 a 1, acqua a y=0)
  function feluca(p) {
    p.moveTo(-1, -0.12); p.quadraticCurveTo(-0.5, 0.22, 0.3, 0.16); p.quadraticCurveTo(0.8, 0.1, 1.05, -0.22); p.lineTo(0.85, -0.08); p.lineTo(-0.9, -0.08); p.closePath();
    p.moveTo(0.1, -0.08); p.lineTo(0.1, -1.15);
    p.moveTo(-0.72, -0.2); p.lineTo(0.62, -1.8); p.quadraticCurveTo(0.95, -0.9, 0.72, -0.16); p.closePath();
  }
  // un ibis in volo: corpo, collo, becco ricurvo, zampe e due ali che battono
  function ibis(p, x, y, k, ala) {
    p.moveTo(x - 0.42 * k, y + 0.02 * k); p.quadraticCurveTo(x - 0.1 * k, y - 0.09 * k, x + 0.2 * k, y - 0.02 * k);   // corpo
    p.quadraticCurveTo(x - 0.1 * k, y + 0.08 * k, x - 0.42 * k, y + 0.02 * k); p.closePath();
    p.moveTo(x + 0.2 * k, y - 0.02 * k); p.quadraticCurveTo(x + 0.36 * k, y - 0.08 * k, x + 0.48 * k, y - 0.05 * k);  // collo
    p.quadraticCurveTo(x + 0.72 * k, y - 0.02 * k, x + 0.84 * k, y + 0.14 * k);                                        // becco ricurvo
    p.moveTo(x - 0.42 * k, y + 0.02 * k); p.lineTo(x - 0.82 * k, y + 0.08 * k);                                         // zampe
    for (const [d, m] of [[0, 1], [0.1, 0.65]]) {   // le due ali larghe, quella lontana più piccola
      const tx = x - (0.38 + d) * k, ty = y - ala * 0.8 * m * k;
      p.moveTo(x + (0.06 - d) * k, y - 0.03 * k); p.quadraticCurveTo(x + (0.02 - d) * k, y - ala * 0.6 * m * k, tx, ty);
      p.quadraticCurveTo(x - (0.34 + d) * k, y - ala * 0.25 * m * k, x - (0.3 + d) * k, y); p.closePath();
    }
  }
  // il sole alato: le ali si aprono con «ap»
  function soleAlato(g, x, y, rs, U, ap, batti, w, s, forza, tinta) {
    const ali = new Path2D();
    for (const l of [1, -1]) for (let fila = 0; fila < 3; fila++) {
      const lun = U * (0.34 - fila * 0.06) * ap, nf = 9 - fila, cade = (1 - ap) * U * 0.08, y1 = y - U * 0.012 + fila * U * 0.024;
      for (let i = 0; i < nf; i++) {
        const u = (i + 0.5) / nf, x0 = x + l * (rs * 1.3 + u * lun), y0 = y1 + u * u * U * 0.03 - batti * u * U * 0.2 + u * cade;
        ali.moveTo(x0, y0); ali.lineTo(x0 + l * U * 0.01 * ap, y0 + U * (0.03 + u * 0.03) * (0.4 + 0.6 * ap));
      }
      ali.moveTo(x + l * rs * 1.2, y1);
      ali.quadraticCurveTo(x + l * (rs + lun * 0.6), y1 + U * 0.002 - batti * U * 0.1 + cade * 0.5, x + l * (rs + lun), y1 + U * 0.032 - batti * U * 0.2 + cade);
    }
    if (ap > 0.02) neon(g, ali, hsl(175, 100, 55), w * 0.9, forza * (0.55 + s.medi * 0.6) * Math.min(1, ap * 3), false);
    g.globalCompositeOperation = 'lighter'; luce(g, x, y, rs * 2.8 * (1 + s.bassi * 0.4), tinta, 0.9 * forza); g.globalCompositeOperation = 'source-over';
    const disco = new Path2D(); cerchio(disco, x, y, rs);
    g.fillStyle = hsl(tinta, 100, 55, 0.6 * forza); g.fill(disco);
    neon(g, disco, hsl(tinta - 5, 100, 60), w * 1.4, forza);
  }
  // Orione: [x, y, grandezza, tinta] con il centro della cintura in (0,0); le linee della figura
  const ORIONE = [[0.05, -1.25, 0.6, 210], [-0.55, -0.75, 1.25, 15], [0.5, -0.65, 0.9, 215], [-0.22, 0.08, 1, 205], [0, 0, 1.05, 205], [0.2, -0.08, 0.85, 205], [-0.45, 0.75, 0.85, 215], [0.6, 0.65, 1.2, 210]];
  const ORIONE_LINEE = [[0, 1], [0, 2], [1, 3], [2, 5], [3, 4], [4, 5], [3, 6], [5, 7]];
  const PIR = [[0.3, 0.17, 0.2], [0.72, 0.13, 0.15], [0.5, 0.22, 0.27]];   // x, mezza base, altezza; l'ultima (la grande) sta davanti
  const CINTURA = [3, 5, 4];   // Alnitak, Mintaka, Alnilam: una stella della cintura per ogni piramide
  const PALME = [[0.025, 0.14, -0.4], [0.075, 0.2, 0.2], [0.125, 0.12, 0.5], [0.875, 0.16, -0.5], [0.925, 0.21, -0.1], [0.97, 0.13, 0.4]];
  // il cielo: 0 notte, 1 alba, 2 crepuscolo d'oro (l'occhio), 3 notte fonda (Orione)
  const CIELO_ALTO = [[4, 3, 22], [24, 18, 72], [5, 3, 26], [2, 2, 12]];
  const CIELO_MEZZO = [[20, 10, 50], [150, 50, 110], [28, 11, 61], [10, 8, 38]];
  const CIELO_BASSO = [[42, 14, 60], [255, 150, 70], [74, 16, 64], [28, 10, 50]];
  const FACCIA_L = [[16, 10, 34], [70, 30, 40], [30, 14, 36], [12, 8, 28]];
  const FACCIA_R = [[9, 5, 22], [34, 14, 30], [16, 7, 26], [7, 4, 18]];
  // i secondi di oggi e quelli di una volta (vedi mitiTempo): atto III (la Duat) e atto V (i loti) sono nuovi
  const TEMPO_H = [[0, 0], [13, 12], [26, 24.8], [42, 24.8], [55, 34.5], [70, 34.5], [84, 48], [98, 61]];

  // ---- atto V: i loti blu del Nilo (x, lontananza da 0 a 1, dopo quanti secondi comincia ad aprirsi), dal più lontano al più vicino ----
  const LOTI = [[0.24, 0.1, 5.5], [0.44, 0.07, 6.6], [0.61, 0.12, 4.6], [0.79, 0.09, 7.2], [0.14, 0.34, 3.6], [0.36, 0.38, 2.6], [0.57, 0.32, 4.1], [0.75, 0.4, 3],
    [0.9, 0.3, 5], [0.27, 0.74, 1.4], [0.5, 0.84, 0.6], [0.72, 0.7, 2]];
  // un loto visto di fianco: le foglie sull'acqua, due giri di petali a punta che si aprono con «ap», gli stami d'oro, il riflesso.
  // Non si disegna da solo: aggiunge i suoi pezzi ai tracciati comuni P (dodici fiori disegnati uno per uno costavano quattro volte tanto)
  function loto(P, x, y, k, ap, ts, i) {
    const dond = Math.sin(ts * 0.8 + i * 1.7) * 0.035;   // il fiore dondola appena
    const petalo = (p, a, l, lg, sy) => {   // sy = 1 il petalo, sy < 0 il suo riflesso schiacciato
      const cs = Math.cos(a), sn = Math.sin(a), mx = sn * l * 0.45, my = -cs * l * 0.45;
      p.moveTo(x, y); p.quadraticCurveTo(x + (mx - cs * lg) * k, y + (my - sn * lg) * k * sy, x + sn * l * k, y - cs * l * k * sy); p.quadraticCurveTo(x + (mx + cs * lg) * k, y + (my + sn * lg) * k * sy, x, y);
    };
    for (const [dx, r, a0] of [[-1.0, 0.85, 0.4], [0.95, 1.0, 2.5], [0.1, 0.62, 4.4]]) {
      const fx = x + dx * k, fy = y + (dx === 0.1 ? 0.26 : 0.1) * k, rx = r * k, ry = rx * 0.23;
      P.foglie.moveTo(fx, fy); P.foglie.ellipse(fx, fy, rx, ry, 0, a0 + 0.2, a0 + TAU - 0.2); P.foglie.closePath();
      for (let q = 1; q < 7; q++) { const a = a0 + 0.2 + q * (TAU - 0.4) / 7; P.vene.moveTo(fx, fy); P.vene.lineTo(fx + Math.cos(a) * rx * 0.92, fy + Math.sin(a) * ry * 0.92); }
    }
    const larga = 0.15 + 0.05 * (1 - ap);
    for (let j = 0; j < 4; j++) for (const l of [-1, 1]) petalo(P.dietro, dond + l * (j + 0.5) * 0.37 * ap, 0.93 - 0.07 * j, larga * 0.9, 1);
    for (const l of [-1, 1]) { petalo(P.davanti, dond + l * 1.42 * ap, 0.78, larga * 0.8, 1); petalo(P.rifl, l * 1.42 * ap, 0.78, larga * 0.8, -0.42); }
    for (let j = 3; j >= 1; j--) for (const l of [-1, 1]) { petalo(P.davanti, dond + l * j * 0.37 * ap, 1.02 - 0.09 * j, larga, 1); if (j !== 2) petalo(P.rifl, l * j * 0.37 * ap, 1.02 - 0.09 * j, larga, -0.42); }
    petalo(P.davanti, dond, 1.04, larga * 1.1, 1); petalo(P.rifl, 0, 1.04, larga * 1.1, -0.42);
    if (ap > 0.25) for (let q = -4; q <= 4; q++) { const a = dond + q * 0.17 * ap; P.stami.moveTo(x + Math.sin(a) * 0.06 * k, y - 0.06 * k); P.stami.lineTo(x + Math.sin(a) * 0.36 * k, y - Math.cos(a) * 0.36 * ap * k); }
  }

  // ---- atto III: la Duat, il mondo di sotto. La barca del sole passa le porte della notte e vince il serpente Apophis ----
  const PORTA = (() => {   // una porta della notte (riquadro: la soglia a y=0, mezza larghezza 1): due torri, architrave, gola egizia, disco alato, geroglifici
    const p = new Path2D();
    for (const l of [-1, 1]) {
      p.moveTo(l * 1.0, 0); p.lineTo(l * 0.9, -1.6); p.lineTo(l * 0.4, -1.6); p.lineTo(l * 0.36, 0);
      p.moveTo(l * 0.9, -1.6); p.lineTo(l * 0.98, -1.73); p.lineTo(l * 0.34, -1.73); p.lineTo(l * 0.4, -1.6);
      p.moveTo(l * 0.925, -1.2); p.lineTo(l * 0.39, -1.2); p.moveTo(l * 0.97, -0.42); p.lineTo(l * 0.37, -0.42);
      p.moveTo(l * 0.06, -1.045); p.quadraticCurveTo(l * 0.2, -1.1, l * 0.33, -1.04); p.moveTo(l * 0.06, -1.02); p.quadraticCurveTo(l * 0.2, -1.05, l * 0.3, -1.0);
      for (let q = 0; q < 3; q++) p.addPath(GLIFI[(q * 2 + (l > 0 ? 1 : 0)) % GLIFI.length], new DOMMatrix([0.1, 0, 0, 0.1, l * 0.655, -0.56 - q * 0.2 - (q ? 0.02 : 0)]));
      p.addPath(GLIFI[l > 0 ? 3 : 4], new DOMMatrix([0.12, 0, 0, 0.12, l * 0.66, -1.4]));
    }
    p.moveTo(-0.37, -0.95); p.lineTo(0.37, -0.95); p.moveTo(-0.39, -1.12); p.lineTo(0.39, -1.12);
    p.moveTo(-0.39, -1.12); p.lineTo(-0.45, -1.22); p.lineTo(0.45, -1.22); p.lineTo(0.39, -1.12);
    cerchio(p, 0, -1.035, 0.055);
    return p;
  })();
  const TESTA_A = (() => {   // la testa di Apophis (guarda verso destra): bocca spalancata, zanne, arcata dell'occhio
    const p = new Path2D();
    p.moveTo(-0.7, -0.4); p.bezierCurveTo(-0.15, -0.8, 0.85, -0.66, 1.4, -0.32); p.quadraticCurveTo(1.0, -0.16, 0.36, -0.02); p.quadraticCurveTo(0.9, 0.2, 1.25, 0.42);
    p.bezierCurveTo(0.8, 0.72, -0.15, 0.7, -0.7, 0.4);
    p.moveTo(1.2, -0.27); p.lineTo(1.1, 0.02); p.lineTo(1.04, -0.21); p.moveTo(0.84, -0.14); p.lineTo(0.79, 0.04); p.lineTo(0.74, -0.11);
    p.moveTo(1.08, 0.33); p.lineTo(1.0, 0.1); p.lineTo(0.94, 0.27);
    p.moveTo(-0.25, -0.52); p.quadraticCurveTo(0.35, -0.66, 0.78, -0.44); cerchio(p, 1.2, -0.42, 0.035);
    return p;
  })();
  function apophis(g, L, U, yR, ts, s, w, emer, colpito, via) {
    const n = 50, lun = U * 1.62 * emer, pts = [], vivo = 1 - via;   // sale da sotto il bordo: la coda resta nel fiume
    let x = L * 0.965, y = yR + U * 0.42, a;
    const larg = u => U * 0.052 * (1 - 0.42 * u) * (0.6 + 0.4 * Math.min(1, emer * 1.5));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      a = -Math.PI / 2 - 0.12 - 2.05 * liscio((u - 0.36) / 0.56) + 0.3 * Math.sin(u * 8 - ts * 1.6) * (1 - 0.6 * u) + colpito * 0.5 * u * u + s.colpo * 0.04 * Math.sin(u * 9);
      pts.push([x, y, a]);
      x += Math.cos(a) * lun / n; y += Math.sin(a) * lun / n;
    }
    const corpo = new Path2D(), rombi = new Path2D(), ventre = new Path2D();
    pts.forEach(([px, py, pa], i) => { const k = larg(i / n); i ? corpo.lineTo(px - Math.sin(pa) * k, py + Math.cos(pa) * k) : corpo.moveTo(px - Math.sin(pa) * k, py + Math.cos(pa) * k); });
    for (let i = n; i >= 0; i--) { const [px, py, pa] = pts[i], k = larg(i / n); corpo.lineTo(px + Math.sin(pa) * k, py - Math.cos(pa) * k); }
    corpo.closePath();
    for (const lato of [-1, 1]) pts.forEach(([px, py, pa], i) => { const k = larg(i / n) * 0.5 * (i % 2 ? lato : -lato * 0.12); i ? rombi.lineTo(px - Math.sin(pa) * k, py + Math.cos(pa) * k) : rombi.moveTo(px - Math.sin(pa) * k, py + Math.cos(pa) * k); });
    pts.forEach(([px, py, pa], i) => {   // le piastre del ventre (sul fianco di sotto) e una fila di squame sul dorso
      const k = larg(i / n), sx = -Math.sin(pa), sy = Math.cos(pa);
      ventre.moveTo(px + sx * k, py + sy * k); ventre.lineTo(px + sx * k * 0.62 + Math.cos(pa) * k * 0.25, py + sy * k * 0.62 + Math.sin(pa) * k * 0.25);
      ventre.moveTo(px - sx * k * 0.98 + Math.cos(pa) * k * 0.3, py - sy * k * 0.98 + Math.sin(pa) * k * 0.3); ventre.arc(px - sx * k * 0.98, py - sy * k * 0.98, k * 0.3, pa, pa + Math.PI * (sx > 0 ? -1 : 1), sx > 0);
    });
    const tinta = lerp(98, 60, colpito);
    g.globalAlpha = vivo; g.fillStyle = '#06130a'; g.fill(corpo); g.globalAlpha = 1;
    mitiTratto(g, ventre, hsl(tinta + 50, 90, 50), w * 0.6, vivo * (0.45 + s.alti * 0.4));
    mitiTratto(g, rombi, hsl(tinta + 30, 100, 58), w * 0.8, vivo * (0.55 + s.medi * 0.6));
    neon(g, corpo, hsl(tinta, 100, 55), w * 1.1, vivo * (0.75 + s.bassi * 0.5));
    // la testa, con la lingua biforcuta che guizza
    const [hx, hy, ha] = pts[n], Hs = larg(1) * 3.3, lingua = new Path2D(), gz = Math.sin(ts * 9) * 0.1;
    lingua.moveTo(0.45, 0.06); lingua.quadraticCurveTo(1.1, 0.16 + gz, 1.62, 0.08 + gz); lingua.lineTo(1.95, -0.08 + gz * 2); lingua.moveTo(1.62, 0.08 + gz); lingua.lineTo(1.96, 0.24 + gz * 2);
    g.save(); g.translate(hx + Math.cos(ha) * Hs * 0.3, hy + Math.sin(ha) * Hs * 0.3); g.rotate(ha); g.scale(Hs, Math.cos(ha) < 0 ? -Hs : Hs);
    const piena = new Path2D(TESTA_A);
    g.globalAlpha = vivo; g.fillStyle = '#07160b'; g.fill(piena); g.globalAlpha = 1;
    mitiTratto(g, lingua, hsl(350, 100, 62), w / Hs, vivo * (1 - colpito));
    neon(g, TESTA_A, hsl(tinta, 100, 58), w / Hs * 1.3, vivo);
    g.globalAlpha = vivo; g.fillStyle = '#ff3b2a'; g.beginPath(); g.ellipse(0.32, -0.3, 0.13, 0.09, 0.2, 0, TAU); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(0.33, -0.3, 0.025, 0.085, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter'; luce(g, 0.32, -0.3, 0.3, 5, vivo * (0.6 + s.colpo * 0.4)); g.globalCompositeOperation = 'source-over';
    g.restore();
    g.globalCompositeOperation = 'lighter';
    for (let q = -2; q <= 2; q++) luce(g, L * 0.955 + q * U * 0.035, yR + U * 0.006, U * (0.035 + 0.012 * Math.sin(ts * 5 + q)), 185, 0.4 * emer * vivo);   // la spuma dove esce dall'acqua
    if (via > 0.01) pts.forEach(([px, py, pa], i) => {   // vinto, il serpente si disfa in scintille
      for (const lato of [-1, 1]) { const d = via * U * (0.05 + 0.22 * hash(i * 2 + lato + 5)); luce(g, px - Math.sin(pa) * lato * d + Math.cos(pa) * d * 0.4, py + Math.cos(pa) * lato * d - via * via * U * 0.08 * hash(i + 9), U * 0.011, i % 3 ? 95 : 50, 4 * via * vivo * (0.5 + 0.5 * hash(i + lato))); }
    });
    g.globalCompositeOperation = 'source-over';
    return [hx, hy];
  }
  // la Duat: e = secondi dall'inizio dell'atto
  function duat(g, L, A, s, e) {
    const U = Math.min(L, A), ts = s.ts, w = Math.max(1, U * 0.0026), yR = A * 0.73, tr = (a, b) => liscio((e - a) / (b - a));
    const emer = tr(3.2, 6.6), carica = tr(6.4, 9.3), colpito = tr(9.5, 10.2), via = tr(10.3, 12.5), alba = tr(11.5, 15);
    const fondo = g.createLinearGradient(0, 0, 0, yR);
    fondo.addColorStop(0, '#02030f'); fondo.addColorStop(0.55, mitiCol(mitiMix([[10, 6, 34], [22, 12, 44]], alba))); fondo.addColorStop(1, mitiCol(mitiMix([[22, 8, 44], [70, 30, 50]], alba)));
    g.fillStyle = fondo; g.fillRect(0, 0, L, A);
    // il soffitto delle tombe: stelle a cinque braccia d'oro su una fascia blu
    const stelle = new Path2D(), ys = A * 0.165, passo = U * 0.085;
    g.fillStyle = 'rgba(12,18,74,.75)'; g.fillRect(0, 0, L, ys);
    for (let r = 0; r < 2; r++) for (let i = -1; i * passo < L + passo; i++) {
      const x = i * passo + (r ? passo / 2 : 0) - (e * U * 0.025) % passo, y = A * (0.05 + r * 0.068), k = U * 0.019;
      for (let q = 0; q < 5; q++) { const b = -Math.PI / 2 + q * TAU / 5; stelle.moveTo(x, y); stelle.lineTo(x + Math.cos(b) * k, y + Math.sin(b) * k); }
    }
    stelle.moveTo(0, ys); stelle.lineTo(L, ys); stelle.moveTo(0, ys + U * 0.012); stelle.lineTo(L, ys + U * 0.012);
    mitiTratto(g, stelle, hsl(45, 100, 62), w * 0.8, 0.45 + s.alti * 0.6 + alba * 0.2);
    // la sala delle colonne, lontana
    const colonne = new Path2D();
    for (let i = 0; i < 9; i++) {
      const x = ((i * 0.31 * U - e * U * 0.05) % (L + U * 0.5) + L + U * 0.5) % (L + U * 0.5) - U * 0.25, d = U * 0.022, y0 = ys + U * 0.012, y1 = yR - U * 0.01;
      colonne.moveTo(x - d, y1); colonne.lineTo(x - d * 0.8, y0 + U * 0.07); colonne.lineTo(x - d * 1.9, y0 + U * 0.02); colonne.lineTo(x - d * 1.9, y0);
      colonne.moveTo(x + d, y1); colonne.lineTo(x + d * 0.8, y0 + U * 0.07); colonne.lineTo(x + d * 1.9, y0 + U * 0.02); colonne.lineTo(x + d * 1.9, y0);
      colonne.moveTo(x - d * 0.8, y0 + U * 0.085); colonne.lineTo(x + d * 0.8, y0 + U * 0.085); colonne.moveTo(x - d * 1.3, y1); colonne.lineTo(x + d * 1.3, y1);
      for (let q = -1; q <= 1; q++) { colonne.moveTo(x + q * d * 0.5, y0 + U * 0.07); colonne.lineTo(x + q * d * 1.2, y0 + U * 0.02); }
    }
    mitiTratto(g, colonne, hsl(265, 70, 50), w * 0.7, 0.3 + alba * 0.2);
    // le porte della notte passano una dopo l'altra: viola, blu, verde acqua, e l'ultima d'oro è la porta dell'alba
    const kp = U * 0.19, porte = [[280, 0], [228, 1], [176, 2], [42, 3]].map(([h, i]) => [h, i, L * 0.72 + ((i - 3) * 0.82 + (14 - e) * 0.15) * U]);
    g.globalCompositeOperation = 'lighter';
    for (const [h, i, x] of porte) {
      if (x < -kp * 1.5 || x > L + kp * 1.5) continue;
      const f = i === 3 ? 0.5 + alba * 1.2 : 0.5;
      luce(g, x, yR - kp * 0.55, kp * 1.5, h, 0.28 * f * (0.8 + s.bassi * 0.5));
      if (i === 3 && alba > 0.01) {   // dalla porta dell'alba esce la luce del giorno
        const rg = new Path2D();
        for (let q = 0; q < 9; q++) { const b = Math.PI + (q - 4) * 0.2 + Math.sin(ts * 0.3) * 0.03; rg.moveTo(x, yR - kp * 0.5); rg.lineTo(x + Math.cos(b - 0.04) * U * 1.6, yR - kp * 0.5 + Math.sin(b - 0.04) * U * 1.6); rg.lineTo(x + Math.cos(b + 0.04) * U * 1.6, yR - kp * 0.5 + Math.sin(b + 0.04) * U * 1.6); rg.closePath(); }
        g.fillStyle = `rgba(255,190,100,${(0.07 * alba * (0.7 + s.bassi)).toFixed(3)})`; g.fill(rg);
      }
    }
    for (let i = 0; i < 5; i++) {   // i bracieri sulla riva, tra una porta e l'altra
      const x = L * 0.72 + ((i - 3.5) * 0.82 + (14 - e) * 0.15) * U;
      luce(g, x, yR - U * 0.075, U * 0.04 * (0.8 + 0.3 * Math.sin(ts * 11 + i * 3)), 28, 0.8); luce(g, x, yR - U * 0.1, U * 0.016, 45, 0.9);
    }
    g.globalCompositeOperation = 'source-over';
    const bracieri = new Path2D();
    for (let i = 0; i < 5; i++) { const x = L * 0.72 + ((i - 3.5) * 0.82 + (14 - e) * 0.15) * U, d = U * 0.014; bracieri.moveTo(x - d * 1.3, yR - U * 0.065); bracieri.lineTo(x + d * 1.3, yR - U * 0.065); bracieri.lineTo(x + d * 0.5, yR - U * 0.045); bracieri.lineTo(x + d, yR); bracieri.moveTo(x - d * 0.5, yR - U * 0.045); bracieri.lineTo(x - d, yR); bracieri.moveTo(x - d * 0.5, yR - U * 0.045); bracieri.lineTo(x + d * 0.5, yR - U * 0.045); }
    mitiTratto(g, bracieri, hsl(38, 100, 55), w * 0.8, 0.6);
    for (const [h, i, x] of porte) {
      if (x < -kp * 1.5 || x > L + kp * 1.5) continue;
      const f = i === 3 ? 0.55 + alba * 0.6 : 0.55;
      g.save(); g.translate(x, yR); g.scale(kp, kp);
      g.fillStyle = 'rgba(3,2,12,.82)'; g.beginPath(); g.moveTo(-1, 0); g.lineTo(-0.9, -1.6); g.lineTo(-0.4, -1.6); g.lineTo(-0.37, -1.12); g.lineTo(0.37, -1.12); g.lineTo(0.4, -1.6); g.lineTo(0.9, -1.6); g.lineTo(1, 0); g.lineTo(0.36, 0); g.lineTo(0.37, -0.95); g.lineTo(-0.37, -0.95); g.lineTo(-0.36, 0); g.closePath(); g.fill();
      g.fillStyle = hsl(h, 100, 60, 0.1 * f * (1 + s.bassi)); g.fillRect(-0.36, -0.95, 0.72, 0.95);
      neon(g, PORTA, hsl(h, 95, 62), w / kp, f + s.medi * 0.3, false);
      g.scale(1, -0.4); mitiTratto(g, PORTA, hsl(h, 95, 62), w / kp, 0.14);   // il riflesso nel fiume
      g.restore();
    }
    // il fiume di sotto
    const fiume = g.createLinearGradient(0, yR, 0, A);
    fiume.addColorStop(0, mitiCol(mitiMix([[8, 18, 36], [50, 26, 44]], alba), 0.86)); fiume.addColorStop(1, 'rgba(1,2,8,.96)');
    g.fillStyle = fiume; g.fillRect(0, yR, L, A - yR + 1);
    const riva = new Path2D(), onde = new Path2D();
    riva.moveTo(0, yR); riva.lineTo(L, yR);
    for (let i = 0; i < 56; i++) { const u = hash(i + 500), y = yR + (A - yR) * (0.05 + 0.92 * u * u), x = (((hash(i + 600) - e * 0.03 * (0.5 + u * 2)) % 1.1) + 1.1) % 1.1 * L - 0.05 * L, l = U * (0.015 + 0.06 * u); onde.moveTo(x, y); onde.lineTo(x + l, y); }
    mitiTratto(g, onde, hsl(lerp(190, 35, alba), 90, 60), w * 0.6, 0.4 + s.alti * 0.5);
    neon(g, riva, hsl(lerp(190, 35, alba), 100, 58), w, 0.5 + s.bassi * 0.3);
    // le anime: piccole luci che salgono dall'acqua
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) { const u = (hash(i + 90) + ts * 0.02 * (0.5 + hash(i + 3))) % 1; luce(g, (hash(i) + Math.sin(ts * 0.3 + i) * 0.012) * L, yR + U * 0.05 - u * A * 0.5, U * 0.005 * (0.6 + hash(i + 7)), 170, Math.sin(u * Math.PI) * 0.6 * (0.6 + s.alti)); }
    g.globalCompositeOperation = 'source-over';
    // la barca del sole, con i remi; il sole si gonfia di luce prima del colpo
    const bk = U * 0.115, bx = L * 0.33, by = yR - bk * 0.1 + Math.sin(ts * 1.3) * U * 0.004, sxx = bx, syy = by - bk * 0.78, forte = 1 + 0.5 * carica + 0.5 * alba;
    // Apophis sbarra la strada
    let testa = null;
    if (emer > 0.01 && via < 0.995) testa = apophis(g, L, U, yR, ts, s, w, emer, colpito, via);
    g.globalCompositeOperation = 'lighter';
    luce(g, sxx, syy, bk * 2.1 * forte * (1 + s.bassi * 0.3), 28, 0.85); luce(g, sxx, syy, bk * 4.5 * forte, 40, 0.18 * forte);
    const sp = bagliore(35);
    for (let k = 0; k < 12; k++) { const y = yR + U * 0.012 + k * (A - yR) / 13, rw = U * (0.03 + k * 0.006) * forte, rh = U * 0.005; g.globalAlpha = 0.55 * (1 - k / 13); g.drawImage(sp, sxx + Math.sin(ts * 1.8 + k * 1.3) * U * 0.008 - rw, y - rh, 2 * rw, 2 * rh); }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    const raggi = new Path2D();   // la raggiera del sole, che gira piano e cresce
    for (let k = 0; k < 20; k++) { const b = k * TAU / 20 + ts * 0.15, r0 = bk * 0.36, r1 = bk * (0.5 + (k % 2 ? 0.28 : 0.5) * forte + s.bassi * 0.3); raggi.moveTo(sxx + Math.cos(b) * r0, syy + Math.sin(b) * r0); raggi.lineTo(sxx + Math.cos(b) * r1, syy + Math.sin(b) * r1); }
    mitiTratto(g, raggi, hsl(40, 100, 65), w * 0.9, 0.5 + 0.4 * carica);
    // il colpo: le lance di luce dal disco alla testa del serpente
    const lancia = tr(9.3, 9.6) * (1 - tr(10.2, 11.4));
    if (lancia > 0.01 && testa) {
      const [hx, hy] = testa, fasci = new Path2D(), cuneo = new Path2D(), dxx = hx - sxx, dyy = hy - syy, dl = Math.hypot(dxx, dyy), nx = -dyy / dl, ny = dxx / dl;
      for (let q = -2; q <= 2; q++) { fasci.moveTo(sxx, syy); fasci.lineTo(hx + nx * q * U * 0.03, hy + ny * q * U * 0.03); }
      cuneo.moveTo(sxx, syy); cuneo.lineTo(hx + nx * U * 0.1, hy + ny * U * 0.1); cuneo.lineTo(hx - nx * U * 0.1, hy - ny * U * 0.1); cuneo.closePath();
      g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,215,130,${(0.22 * lancia).toFixed(3)})`; g.fill(cuneo);
      luce(g, hx, hy, U * 0.22 * (0.6 + 0.4 * Math.sin(ts * 40)), 45, lancia); g.globalCompositeOperation = 'source-over';
      neon(g, fasci, hsl(46, 100, 75), w * 1.2, lancia);
    }
    const scia = new Path2D(), remi = new Path2D();
    for (let q = 1; q <= 5; q++) { scia.moveTo(bx - bk * (0.9 + q * 0.45), by + bk * (0.12 + 0.05 * q)); scia.lineTo(bx - bk * (1.5 + q * 0.5), by + bk * (0.12 + 0.05 * q)); }
    mitiTratto(g, scia, hsl(190, 80, 70), w * 0.6, 0.4);
    g.save(); g.translate(bx, by); g.rotate(Math.sin(ts * 1.2) * 0.03); g.scale(bk, bk);
    const b = new Path2D(); barca(b);
    for (let q = 0; q < 5; q++) { const x0 = -0.5 + q * 0.2, v = Math.sin(ts * 2.2 + q * 0.3); remi.moveTo(x0, -0.03); remi.lineTo(x0 - 0.12 + v * 0.14, 0.42); }
    mitiTratto(g, remi, hsl(38, 100, 60), w / bk * 0.7, 0.6);
    g.globalAlpha = 0.92; g.fillStyle = '#0c0614'; g.fill(b); g.globalAlpha = 1;
    neon(g, b, hsl(38, 100, 60), w / bk, 0.8 + s.bassi * 0.5);
    const d = new Path2D(); cerchio(d, 0, -0.78, 0.26); cerchio(d, 0, -0.78, 0.33);
    g.fillStyle = hsl(lerp(14, 40, alba), 100, 55, 0.85); g.beginPath(); g.arc(0, -0.78, 0.26, 0, TAU); g.fill();
    neon(g, d, hsl(lerp(24, 44, alba), 100, 62), w / bk * 1.2, 1);
    g.restore();
    if (alba > 0.01) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,170,90,${(0.1 * alba).toFixed(3)})`; g.fillRect(0, 0, L, A); g.globalCompositeOperation = 'source-over'; }
  }

  const horus = {
    id: 'horus', nome: 'Occhio di Horus', tema: 'Miti e creature',
    storia: [['Notte sul Nilo', 13], ['La barca del sole', 13], ['La Duat e il serpente Apophis', 16], ["L'alba del sole alato", 13], ['I loti del Nilo', 15],
      ["L'occhio di Horus", 14], ['Orione sulle piramidi', 14]],
    foto: 78,
    // atto III: la camera scende sotto la sabbia, nel mondo di sotto, e alla fine risale per l'alba
    disegna(g, L, A, s, st) {
      const t3 = s.inizi[2], t4 = s.inizi[3], giu = tra(s, t3 + 0.2, t3 + 2.6) * (1 - tra(s, t4 - 2.5, t4 - 0.1));
      if (giu < 0.999) {
        g.save();
        if (giu > 0.001) { g.fillStyle = '#020108'; g.fillRect(0, 0, L, A); g.translate(0, -giu * A); g.beginPath(); g.rect(0, 0, L, A); g.clip(); }
        horus.nilo(g, L, A, s, st);
        g.restore();
      }
      if (giu > 0.001) { g.save(); g.translate(0, (1 - giu) * A); g.beginPath(); g.rect(0, 0, L, A); g.clip(); duat(g, L, A, s, s.ts - t3); g.restore(); }
      if (giu > 0.001 && giu < 0.999) {   // tra i due mondi: lo strato di terra, con il fregio dell'acqua
        const U = Math.min(L, A), y = (1 - giu) * A, d = U * 0.022, fr = new Path2D(), bordi = new Path2D();
        g.fillStyle = '#07040e'; g.fillRect(0, y - d, L, d * 2);
        bordi.moveTo(0, y - d); bordi.lineTo(L, y - d); bordi.moveTo(0, y + d); bordi.lineTo(L, y + d);
        for (let x = 0, k = 0; x <= L + d; x += d * 0.8, k++) k ? fr.lineTo(x, y + (k % 2 ? -1 : 1) * d * 0.45) : fr.moveTo(x, y + d * 0.45);
        mitiTratto(g, fr, hsl(190, 90, 60), Math.max(1, U * 0.002), 0.6);
        neon(g, bordi, hsl(40, 100, 58), Math.max(1, U * 0.0026), 0.7, false);
      }
    },
    nilo(g, L, A, s, st) {
      const U = Math.min(L, A), ts = s.ts, cx = L / 2, w = Math.max(1, U * 0.0026);
      // gli atti di prima contano i secondi di una volta (T); l'atto dei loti i secondi veri, dal suo inizio (t5)
      const to = mitiTempo(TEMPO_H, ts), T = (a, b) => liscio((to - a) / (b - a)), t5 = s.inizi[4], loti = peso(s, 4, 3);
      const pan = T(36, 39.5) * (1 - T(48, 51.5));   // per l'occhio la camera guarda più in alto
      const AP = Math.min(A, L * 0.62) * 0.85;                // altezza di riferimento delle piramidi (anche su finestre strette)
      const oriz = A * (0.7 + 0.12 * pan - 0.2 * loti), H = A - oriz;   // per i loti invece scende sull'acqua
      const f = T(22.5, 29) + T(34.5, 39) + T(47.5, 53);
      const alba = clamp(1 - Math.abs(f - 1), 0, 1), oro = clamp(1 - Math.abs(f - 2), 0, 1), basso = mitiMix(CIELO_BASSO, f);
      const cielo = g.createLinearGradient(0, 0, 0, oriz);
      cielo.addColorStop(0, mitiCol(mitiMix(CIELO_ALTO, f))); cielo.addColorStop(0.6, mitiCol(mitiMix(CIELO_MEZZO, f))); cielo.addColorStop(1, mitiCol(basso));
      sfondo(g, L, A, s, cielo, 0.55);
      const offX = U * 0.05 * Math.sin(ts / 98 * TAU);   // la camera scivola piano lungo il fiume
      const stelleV = clamp(1 - alba * 1.4, 0, 1) * (1 - 0.45 * oro);
      // via lattea, stelle, Orione
      g.globalCompositeOperation = 'lighter';
      const OP = [];
      if (stelleV > 0.01) {
        for (let i = 0; i < 32; i++) { const u = hash(i + 900); luce(g, lerp(-0.1, 1.1, u) * L, lerp(0.05, 0.75, u) * oriz + (hash(i + 950) - 0.5) * U * 0.16, U * (0.025 + 0.03 * hash(i + 990)), 250, 0.06 * stelleV); }
        for (let i = 0; i < 110; i++) luce(g, hash(i) * L, hash(i + 200) * oriz * 0.92, U * 0.003 * (0.5 + hash(i + 400)), i % 3 ? 45 : 220, stelleV * (0.25 + 0.45 * Math.sin(ts * 1.3 + i * 4) ** 2) * (0.7 + s.alti));
      }
      // Orione: c'è sempre, debole; nell'ultimo atto si accende e va a mettersi sopra le piramidi
      const al = T(50.5, 55.5), oK = U * 0.17 * lerp(0.75, 1, al), oa = lerp(-0.5, 0, al);
      const ocx = lerp(L * 0.72, cx + offX * 0.3, al), ocy = lerp(A * 0.22, A * 0.3, al);
      for (const [x, y, m, h] of ORIONE) OP.push([ocx + (x * Math.cos(oa) - y * Math.sin(oa)) * oK, ocy + (x * Math.sin(oa) + y * Math.cos(oa)) * oK, m, h]);
      const oriV = stelleV * (0.3 + 0.7 * T(48.5, 52) * (1 - T(59, 61)));
      if (oriV > 0.01) {
        OP.forEach(([x, y, m, h], i) => luce(g, x, y, U * 0.012 * m * (1 + (i >= 3 && i <= 5 ? s.colpo * 0.4 : 0)), h, oriV * (0.6 + 0.4 * m)));
        luce(g, OP[4][0] + (OP[6][0] - OP[4][0]) * 0.1, OP[4][1] + oK * 0.42, U * 0.025, 330, oriV * 0.35);   // la nebulosa nella spada
        const lv = oriV * T(51, 54);
        if (lv > 0.01) { const p = new Path2D(); for (const [a, b] of ORIONE_LINEE) { p.moveTo(OP[a][0], OP[a][1]); p.lineTo(OP[b][0], OP[b][1]); } g.globalCompositeOperation = 'source-over'; neon(g, p, hsl(210, 80, 70), w * 0.7, lv * 0.6, false); }
      }
      g.globalCompositeOperation = 'source-over';
      // la luna: tramonta all'alba, ritorna alla fine
      const lunaV = Math.max(1 - T(27, 31), T(56, 60.5)), mr = U * 0.04, mx = L * 0.82, my = A * 0.17 + (to < 40 ? T(19, 31) * (oriz - A * 0.17 + mr * 1.5) : 0);
      if (lunaV > 0.01) {
        g.globalCompositeOperation = 'lighter'; luce(g, mx, my, mr * 5, 50, 0.25 * lunaV); g.globalCompositeOperation = 'source-over';
        const p = new Path2D();
        p.moveTo(mx + mr * Math.cos(0.35 * Math.PI), my + mr * Math.sin(0.35 * Math.PI));
        p.arc(mx, my, mr, 0.35 * Math.PI, 1.65 * Math.PI); p.arc(mx + mr * 0.38, my, mr * 0.8, -1.48, 1.48, true); p.closePath();
        g.fillStyle = `rgba(255,240,205,${(0.9 * lunaV).toFixed(3)})`; g.fill(p);
        neon(g, p, hsl(45, 90, 75), w, 0.6 * lunaV, false);
      }
      // la barca del sole attraversa il cielo e scende dietro la grande piramide
      const bp = clamp((to - 12.3) / 11.6, 0, 1), barV = T(12, 13.5) * (1 - T(23.8, 24.8));
      const bx0 = L * 0.06, bx1 = cx + offX * 0.3, by0 = A * 0.2, by1 = oriz - A * 0.03;
      const bx = lerp(bx0, bx1, bp), by = lerp(by0, by1, bp * bp), bk = U * 0.085;
      if (barV > 0.01) {
        g.globalCompositeOperation = 'lighter';
        for (let q = 1; q <= 16; q++) { const u = Math.max(0, bp - q * 0.011); luce(g, lerp(bx0, bx1, u), lerp(by0, by1, u * u) + bk * 0.1, U * 0.012 * (1 - q / 18), 40, barV * 0.5 * (1 - q / 17)); }
        luce(g, bx, by - bk * 0.78, bk * 1.6 * (1 + s.bassi * 0.3), 28, barV * 0.8);
        g.globalCompositeOperation = 'source-over';
        g.save(); g.translate(bx, by); g.rotate(Math.sin(ts * 1.2) * 0.05 + 0.12 * bp); g.scale(bk, bk);
        const p = new Path2D(); barca(p);
        g.globalAlpha = barV * 0.9; g.fillStyle = '#0c0614'; g.fill(p); g.globalAlpha = 1;
        neon(g, p, hsl(38, 100, 60), w / bk, barV * (0.7 + s.bassi * 0.5));
        const d = new Path2D(); cerchio(d, 0, -0.78, 0.26);
        g.fillStyle = hsl(20, 100, 55, 0.8 * barV); g.fill(d); neon(g, d, hsl(30, 100, 62), w / bk * 1.2, barV);
        g.restore();
      }
      // il sole alato: sorge dietro la piramide, apre le ali, sale sopra l'occhio e poi tramonta
      const solV = T(24, 26) * (1 - T(49.5, 53.5)), sx = cx + offX * 0.3;
      let sy = lerp(oriz + U * 0.06, A * 0.22, T(24.5, 31.5));
      sy = lerp(sy, A * 0.11, T(35, 39)) - loti * A * 0.095; sy = lerp(sy, oriz + U * 0.1, T(48.5, 53.5));
      if (solV > 0.01) {
        const raggiV = solV * (alba * 0.8 + oro * 0.5);
        if (raggiV > 0.01) {
          const rp = new Path2D();
          for (let k = 0; k < 11; k++) { const a = -Math.PI / 2 + (k - 5) * 0.25 + Math.sin(ts * 0.2) * 0.05; rp.moveTo(sx, sy); rp.lineTo(sx + Math.cos(a - 0.035) * U * 1.3, sy + Math.sin(a - 0.035) * U * 1.3); rp.lineTo(sx + Math.cos(a + 0.035) * U * 1.3, sy + Math.sin(a + 0.035) * U * 1.3); rp.closePath(); }
          g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,170,90,${(0.05 * raggiV * (0.7 + s.bassi)).toFixed(3)})`; g.fill(rp); g.globalCompositeOperation = 'source-over';
        }
        const ap = T(28, 32.5) * (1 - T(48, 51));
        soleAlato(g, sx, sy, U * 0.045, U, ap, (Math.sin(ts * 1.2) * 0.05 + s.colpo * 0.08) * ap, w, s, solV, lerp(22, 40, T(26, 33)));
      }
      // le piramidi: due facce, illuminate dall'alba; sul battito un raggio dalla punta
      const apici = [], raggio = T(54.5, 57) * (1 - T(59, 61));
      const fL = mitiCol(mitiMix(FACCIA_L, f)), fR = mitiCol(mitiMix(FACCIA_R, f));
      // le due piramidi di dietro sono lontane tra loro (non si toccano): facce di tutte e due, poi un solo neon; la grande sta davanti
      const pirCol = hsl(40, 100, 58), pirForza = 0.35 + s.bassi * 0.5 + alba * 0.4;
      let fl = new Path2D(), fr = new Path2D(), bo = new Path2D();
      PIR.forEach(([px, b, h], i) => {
        const x = px * L + offX * 0.3, bb = b * L, ay = oriz - h * AP, sp = x + bb * 0.22;
        fl.moveTo(x - bb, oriz); fl.lineTo(x, ay); fl.lineTo(sp, oriz); fl.closePath();
        fr.moveTo(sp, oriz); fr.lineTo(x, ay); fr.lineTo(x + bb, oriz); fr.closePath();
        bo.moveTo(x - bb, oriz); bo.lineTo(x, ay); bo.lineTo(x + bb, oriz); bo.moveTo(x, ay); bo.lineTo(sp, oriz);
        apici.push([x, ay]);
        if (i === 0) return;
        g.fillStyle = fL; g.fill(fl); g.fillStyle = fR; g.fill(fr);
        neon(g, bo, pirCol, w, pirForza);
        fl = new Path2D(); fr = new Path2D(); bo = new Path2D();
      });
      g.globalCompositeOperation = 'lighter';   // sul battito le punte scintillano
      for (const [x, y] of apici) luce(g, x, y, U * 0.03 * (0.5 + s.colpo), 42, s.colpo * 0.7);
      g.globalCompositeOperation = 'source-over';
      // le palme sulla riva lontana e la riva
      const palme = new Path2D();
      for (const [px, hh, pg] of PALME) palma(palme, px * L + offX * 0.6, oriz + U * 0.004, U * hh, pg, ts);
      g.strokeStyle = '#05030a'; g.lineWidth = U * 0.007; g.stroke(palme);
      neon(g, palme, hsl(160, 60, 45), w * 0.6, 0.2 + alba * 0.25, false);
      // i raggi da Orione alle piramidi
      if (raggio > 0.01) {
        const fasci = new Path2D(), cunei = new Path2D();
        apici.forEach(([ax, ay], k) => {
          const [ox, oy] = OP[CINTURA[k]], d = U * 0.018;
          fasci.moveTo(ax, ay); fasci.lineTo(ox, oy);
          cunei.moveTo(ax - d, ay + d * 0.3); cunei.lineTo(ax + d, ay + d * 0.3); cunei.lineTo(ox, oy); cunei.closePath();
        });
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = `rgba(255,215,140,${(0.12 * raggio * (0.6 + s.bassi)).toFixed(3)})`; g.fill(cunei);
        apici.forEach(([ax, ay], k) => {
          const [ox, oy] = OP[CINTURA[k]];
          for (let q = 0; q < 3; q++) { const u = (ts * 0.6 + q / 3 + k * 0.17) % 1; luce(g, lerp(ax, ox, u), lerp(ay, oy, u), U * 0.014, 45, raggio * Math.sin(u * Math.PI)); }
          luce(g, ox, oy, U * 0.05 * (1 + s.colpo * 0.6), 45, raggio * 0.8);
          luce(g, ax, ay, U * 0.03, 40, raggio * 0.7);
        });
        g.globalCompositeOperation = 'source-over';
        neon(g, fasci, hsl(45, 100, 70), w * 1.5, raggio * (0.6 + s.bassi * 0.8));
      }
      const linea = new Path2D(); linea.moveTo(0, oriz); linea.lineTo(L, oriz);
      // il Nilo: specchia il cielo, le stelle, la luna, il sole, la barca e le piramidi
      const fiume = g.createLinearGradient(0, oriz, 0, A);
      fiume.addColorStop(0, mitiCol(basso.map(x => x * 0.5))); fiume.addColorStop(1, '#020108');
      g.fillStyle = fiume; g.fillRect(0, oriz, L, H + 1);
      neon(g, linea, hsl(30, 100, 55), w, 0.4 + alba * 0.4);
      const rifl = y => oriz + (oriz - y) / oriz * H * 0.9;
      g.globalCompositeOperation = 'lighter';
      const sp45 = bagliore(45), sp35 = bagliore(35);
      if (stelleV > 0.01) for (let i = 0; i < 60; i++) {
        const x = hash(i) * L + Math.sin(ts * 2 + i) * U * 0.004, y = rifl(hash(i + 200) * oriz * 0.92), rw = U * 0.01, rh = U * 0.0025;
        g.globalAlpha = stelleV * 0.35 * (0.4 + 0.6 * hash(i + 400)); g.drawImage(sp45, x - rw, y - rh, 2 * rw, 2 * rh);
      }
      const colonna = (x, y0, a, n, larga) => {   // una scia di riflessi che tremano sull'acqua
        for (let k = 0; k < n; k++) {
          const y = y0 + k * H / n * 0.9, rw = U * (0.015 + k * 0.003) * larga * (1 + s.bassi * 0.4), rh = U * 0.004;
          g.globalAlpha = Math.min(1, a * (1 - k / (n + 1))); g.drawImage(sp35, x + Math.sin(ts * 1.8 + k * 1.3) * U * 0.008 - rw, y - rh, 2 * rw, 2 * rh);
        }
      };
      if (lunaV > 0.01 && my < oriz) colonna(mx, oriz + H * 0.03, 0.4 * lunaV, 10, 0.8);
      if (solV > 0.01 && sy < oriz + U * 0.04) colonna(sx, oriz + H * 0.02, 0.6 * solV * (alba + oro * 0.6 + 0.2), 18, 1.3);
      if (barV > 0.01) colonna(bx, oriz + H * 0.03, 0.45 * barV, 8, 0.9);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      const pr = new Path2D();
      for (const [px, b, h] of PIR) { const x = px * L + offX * 0.3, bb = b * L, hh = h * AP * 0.55, o = Math.sin(ts * 1.6 + px * 9) * U * 0.004; pr.moveTo(x - bb + o, oriz); pr.lineTo(x - o, oriz + hh); pr.lineTo(x + bb + o, oriz); }
      neon(g, pr, hsl(40, 100, 58), w * 0.8, 0.15 + 0.15 * alba + raggio * 0.2, false);
      const inc = new Path2D();
      for (let i = 0; i < 60; i++) {
        const u = hash(i + 500), y = oriz + H * (0.04 + 0.92 * u * u), x = ((hash(i + 600) + ts * 0.012 * (0.5 + u)) % 1.1 - 0.05) * L, l = U * (0.015 + 0.05 * u);
        inc.moveTo(x, y); inc.lineTo(x + l, y);
      }
      neon(g, inc, mitiCol(basso), w * 0.6, 0.35 + s.alti * 0.5, false);
      // una feluca scivola sul fiume nella notte, con la sua lanterna
      const fv = (to + 0.5) / 13;
      if (fv > 0 && fv < 1) {
        const fk = U * 0.07, fx = lerp(1.1, -0.1, fv) * L + offX, fy = oriz + H * 0.42 + Math.sin(ts * 1.4) * U * 0.003, p = new Path2D();
        feluca(p);
        const sc = new Path2D();   // la scia
        for (let q = 1; q <= 4; q++) { sc.moveTo(fx + fk * (0.9 + q * 0.5), fy + fk * 0.05 * q); sc.lineTo(fx + fk * (1.4 + q * 0.5), fy + fk * 0.05 * q); }
        neon(g, sc, hsl(200, 80, 70), w * 0.6, 0.35, false);
        g.save(); g.translate(fx, fy); g.scale(-fk, fk);   // va verso sinistra
        g.fillStyle = 'rgba(6,4,12,.92)'; g.fill(p);
        neon(g, p, hsl(35, 100, 62), w / fk, 0.55 + s.medi * 0.4);
        g.scale(1, -0.6); neon(g, p, hsl(35, 100, 62), w / fk, 0.15, false);   // il riflesso
        g.restore();
        g.globalCompositeOperation = 'lighter';
        luce(g, fx + fk * 0.85, fy - fk * 0.25, fk * 0.5, 38, 0.8 + 0.2 * Math.sin(ts * 8));
        g.globalAlpha = 0.35; g.drawImage(sp35, fx + fk * 0.55, fy + fk * 0.24, fk * 0.6, fk * 0.12); g.globalAlpha = 1;   // il suo riflesso
        g.globalCompositeOperation = 'source-over';
      }
      // atto V · i loti del Nilo: la camera è scesa sull'acqua e i fiori blu si aprono al sole, uno dopo l'altro; polline d'oro, libellule
      if (loti > 0.01) {
        const aperti = [], P = { foglie: new Path2D(), vene: new Path2D(), dietro: new Path2D(), davanti: new Path2D(), stami: new Path2D(), rifl: new Path2D() };
        LOTI.forEach(([fx, prof, rit], i) => {
          const k = U * (0.032 + 0.088 * prof), x = fx * L + offX * (0.6 + prof), y = oriz + H * (0.11 + 0.8 * prof) + Math.sin(ts * 1.1 + i * 2) * U * 0.003;
          const ap = clamp(tra(s, t5 + rit, t5 + rit + 4.6) * (1 + 0.05 * Math.sin(ts * 1.3 + i)) + s.bassi * 0.05, 0.02, 1.08);
          loto(P, x, y, k, ap, ts, i);
          aperti.push([x, y, k, ap]);
        });
        g.globalAlpha = 0.85 * loti; g.fillStyle = '#062a22'; g.fill(P.foglie); g.globalAlpha = 1;
        mitiTratto(g, P.vene, hsl(150, 80, 40), w * 0.5, loti * 0.35);
        mitiTratto(g, P.foglie, hsl(150, 90, 50), w * 0.8, loti * (0.5 + s.medi * 0.3));
        mitiTratto(g, P.rifl, hsl(215, 100, 65), w * 0.7, loti * 0.22);
        g.globalAlpha = 0.5 * loti; g.fillStyle = '#1a1670'; g.fill(P.dietro); g.globalAlpha = 1;
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, loti * (0.5 + s.medi * 0.35)); g.strokeStyle = hsl(262, 95, 68); g.lineWidth = w * 0.75; g.stroke(P.dietro);
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 0.55 * loti; g.fillStyle = '#0c2f9a'; g.fill(P.davanti); g.globalAlpha = 1;
        g.globalCompositeOperation = 'lighter';
        for (const [x, y, k, ap] of aperti) luce(g, x, y - k * 0.28, k * 0.6 * ap * (1 + s.colpo * 0.25), 48, loti * ap * (0.34 + s.bassi * 0.3));
        g.globalCompositeOperation = 'source-over';
        mitiTratto(g, P.stami, hsl(48, 100, 65), w * 0.7, loti);
        mitiTratto(g, P.davanti, hsl(205, 100, 70), w * 0.95, loti * (0.9 + s.bassi * 0.4));   // (niente passate larghe: i petali sono tanti)
        g.globalCompositeOperation = 'lighter';
        aperti.forEach(([x, y, k, ap], i) => {
          if (ap > 0.5) for (let q = 0; q < 5; q++) { const u = (ts * 0.11 + hash(i * 5 + q)) % 1; luce(g, x + Math.sin(ts * 0.9 + i + q * 2) * k * 0.5 * (0.4 + u * 2), y - k * 0.5 - u * U * 0.3, U * 0.006 * (1 + s.alti), 48, loti * (ap - 0.5) * 2 * Math.sin(u * Math.PI)); }
        });
        g.globalCompositeOperation = 'source-over';
        const lib = new Path2D();
        for (let q = 0; q < 3; q++) {
          const tt = ts * 0.55 + q * 2.1, x = L * (0.5 + 0.36 * Math.sin(tt * 0.9 + q * 2)), y = oriz + H * (0.42 + 0.22 * Math.sin(tt * 1.4 + q * 2.4)) - U * 0.07, d = Math.cos(tt * 0.9 + q * 2) > 0 ? 1 : -1, k = U * 0.034, bt = 0.5 + 0.5 * Math.sin(ts * 41 + q);
          lib.moveTo(x - d * k * 1.5, y + k * 0.1); lib.quadraticCurveTo(x - d * k * 0.5, y + k * 0.02, x + d * k * 0.3, y); cerchio(lib, x + d * k * 0.42, y - k * 0.02, k * 0.11);
          for (const [l, inc] of [[0.18, -0.35], [0.02, 0.3]]) for (const su of [-1, 1]) {
            const an = (-Math.PI / 2 + inc * d) * su + su * (bt - 0.5) * 0.5, c0 = Math.cos(an), s0 = Math.sin(an), wx = x + d * k * l, wy = y - k * 0.03;
            lib.moveTo(wx, wy); lib.ellipse(wx + c0 * k * 0.55, wy + s0 * k * 0.55 * (su > 0 ? 0.45 : 1), k * 0.55, k * 0.1, Math.atan2(s0 * (su > 0 ? 0.45 : 1), c0), Math.PI, Math.PI + TAU);
          }
        }
        mitiTratto(g, lib, hsl(172, 100, 70), w * 0.7, loti * 0.8);
      }
      // gli ibis che volano nell'alba
      const iv = (to - 26) / 8;
      if (iv > 0 && iv < 1) {
        const pp = new Path2D(), kk = U * 0.065;
        for (let i = 0; i < 6; i++) { const d = Math.abs(i - 2.5); ibis(pp, lerp(-0.15, 1.15, iv) * L - d * U * 0.09, A * 0.37 + d * U * 0.025 + (i % 2) * U * 0.01 + Math.sin(ts * 0.7 + i) * U * 0.01, kk, Math.sin(ts * 7 + i * 1.3)); }
        g.fillStyle = 'rgba(10,4,14,.9)'; g.fill(pp); g.strokeStyle = 'rgba(10,4,14,.9)'; g.lineWidth = U * 0.004; g.stroke(pp);
        neon(g, pp, hsl(38, 100, 70), w * 0.6, 0.6 + alba * 0.3, false);
      }
      // l'occhio di Horus si apre nel cielo, guarda intorno, manda raggi sulle piramidi
      const occhioV = T(36.5, 38.5) * (1 - T(48.5, 51));
      if (occhioV > 0.01) {
        const E = Math.min(L * 0.24, U * 0.33), ex = cx - E * 0.2 + offX * 0.2, ey = A * 0.46;
        const bt = (to - 41) % 7, chiuso = to > 41 && bt < 0.25 ? 1 - Math.abs(bt - 0.125) / 0.125 : 0;
        const ap = Math.max(0.03, T(37.5, 40.5) * (1 - T(48, 50.5)) * (1 - chiuso * 0.95));
        const rd = new Path2D();
        for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + (k - 4.5) * 0.17; rd.moveTo(ex, ey); rd.lineTo(ex + Math.cos(a - 0.03) * U * 1.2, ey + Math.sin(a - 0.03) * U * 1.2); rd.lineTo(ex + Math.cos(a + 0.03) * U * 1.2, ey + Math.sin(a + 0.03) * U * 1.2); rd.closePath(); }
        g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,210,120,${(0.05 * occhioV * ap * (0.6 + s.bassi)).toFixed(3)})`; g.fill(rd); g.globalCompositeOperation = 'source-over';
        g.save(); g.translate(ex, ey);
        const mandorla = new Path2D(); mandorlaHorus(mandorla, E, ap);
        g.save(); g.clip(mandorla);
        g.fillStyle = '#0a0620'; g.fillRect(-E, -E, 2.4 * E, 2 * E);
        const gx = -0.02 * E + Math.sin(ts * 0.45) * 0.12 * E, gy = -0.12 * E * ap + Math.sin(ts * 0.31) * 0.025 * E;
        const ri = E * 0.27 * (1 + s.bassi * 0.12), ir = g.createRadialGradient(gx, gy, 0, gx, gy, ri);
        ir.addColorStop(0, '#000'); ir.addColorStop(0.32 + s.colpo * 0.15, '#000'); ir.addColorStop(0.36 + s.colpo * 0.15, '#1fd5ff'); ir.addColorStop(0.75, '#1036a8'); ir.addColorStop(1, '#ffd34d');
        g.fillStyle = ir; g.beginPath(); g.arc(gx, gy, ri, 0, TAU); g.fill();
        g.restore();
        const segni = new Path2D(); segniHorus(segni, E);
        const sopracciglio = new Path2D();
        sopracciglio.moveTo(-0.95 * E, -0.55 * E); sopracciglio.quadraticCurveTo(0, -0.88 * E, 1.05 * E, -0.55 * E); sopracciglio.lineTo(1.05 * E, -0.45 * E); sopracciglio.quadraticCurveTo(0, -0.74 * E, -0.95 * E, -0.45 * E); sopracciglio.closePath();
        g.globalAlpha = occhioV; g.fillStyle = 'rgba(255,190,60,.25)'; g.fill(sopracciglio); g.globalAlpha = 1;
        neon(g, sopracciglio, hsl(42, 100, 58), w * 1.5, occhioV * (0.8 + s.medi * 0.5));
        neon(g, segni, hsl(42, 100, 60), w * 2.2, occhioV * (0.85 + s.bassi * 0.6));
        neon(g, mandorla, hsl(42, 100, 60), w * 2.2, occhioV * (0.85 + s.bassi * 0.6));
        g.restore();
      }
      // la pioggia di geroglifici ai lati
      const pioggiaV = T(36.5, 39.5) * (1 - 0.7 * T(49, 53)) * (1 - T(58.5, 61));
      if (pioggiaV > 0.01) {
        const gp = new Path2D(), k = U * 0.028;
        for (let i = 0; i < 26; i++) {
          const x = (i % 2 ? 0.03 + hash(i) * 0.15 : 0.82 + hash(i) * 0.15) * L, c = hash(i + 50) + ts * (0.02 + hash(i + 80) * 0.03);
          GLIFI_F[(i + Math.floor(c / 1.1)) % GLIFI_F.length](gp, x, (c % 1.1 - 0.05) * A, k);
        }
        neon(g, gp, hsl(45, 100, 60), w, pioggiaV * (0.35 + s.alti * 0.5), false);
      }
      // papiri in primo piano
      const rd = new Path2D();
      papiri(rd, -U * 0.02 + offX * 1.5, A + U * 0.01, 1, U, ts, s.bassi);
      papiri(rd, L + U * 0.02 + offX * 1.5, A + U * 0.01, -1, U, ts, s.bassi);
      g.strokeStyle = '#04030a'; g.lineWidth = U * 0.005; g.stroke(rd);
      neon(g, rd, hsl(150, 80, 50), w * 0.6, 0.25 + s.medi * 0.3, false);
    },
  };
  scena(horus);
}
