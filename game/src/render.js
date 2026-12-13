// All canvas drawing: volcanic backdrop, hero & enemy vector art, cards, map, HUD and screens.
// render() also registers clickable hit regions into S.hits for input.js / main.js.
import { CARDS, cardName, cardText, cardFx, RARITY_COLOR, TYPE_LABEL } from './cards.js';
import { intentLabel, intentColor } from './enemies.js';
import { ROOM, reachableNodes, FLOORS } from './map.js';
import { RELICS, POTIONS } from './run.js';

export const W = 1280, H = 720;
const FONT = '"Segoe UI", "Noto Sans", system-ui, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color = '#f3e9dc', align = 'center', weight = 600, font = FONT) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}
function wrap(ctx, s, x, y, maxW, size, color, lh = size * 1.25) {
  ctx.font = `500 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  const words = s.split(' '); const lines = []; let line = '';
  for (const w of words) {
    if (ctx.measureText(line ? line + ' ' + w : w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return lines.length;
}
function panel(ctx, x, y, w, h, fill = 'rgba(24,16,30,0.88)', stroke = 'rgba(242,177,60,0.35)') {
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke();
}
export function button(ctx, S, x, y, w, h, label, act, data = null, opts = {}) {
  const hover = S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
  const disabled = opts.disabled;
  rr(ctx, x, y, w, h, 12);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (disabled) { grad.addColorStop(0, '#3a3342'); grad.addColorStop(1, '#2b2533'); }
  else if (opts.primary) { grad.addColorStop(0, hover ? '#ffb84d' : '#f28c28'); grad.addColorStop(1, hover ? '#e56a1a' : '#c75112'); }
  else { grad.addColorStop(0, hover ? '#4a3a5c' : '#382a48'); grad.addColorStop(1, hover ? '#382a48' : '#2a1f38'); }
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = disabled ? '#554c63' : 'rgba(255,205,130,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 19, disabled ? '#8d8499' : '#fff6e8', 'center', 700);
  if (!disabled) S.hits.push({ x, y, w, h, act, data });
  return hover;
}

// ---------- backdrop ----------
function background(ctx, t, variant = 'combat') {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#191024'); sky.addColorStop(0.45, '#33162a'); sky.addColorStop(0.78, '#57220f'); sky.addColorStop(1, '#2a1208');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // ember moon
  const moon = ctx.createRadialGradient(1050, 118, 8, 1050, 118, 130);
  moon.addColorStop(0, 'rgba(255,190,90,0.95)'); moon.addColorStop(0.32, 'rgba(255,130,50,0.55)'); moon.addColorStop(1, 'rgba(255,110,40,0)');
  ctx.fillStyle = moon; ctx.beginPath(); ctx.arc(1050, 118, 130, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd9a0'; ctx.beginPath(); ctx.arc(1050, 118, 42, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(230,140,70,0.5)';
  [[1032, 104, 9], [1066, 132, 7], [1048, 140, 5]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
  // mountain layers
  const ridge = (base, amp, color, seed) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 64) {
      const y = base - Math.abs(Math.sin(x * 0.011 + seed)) * amp - Math.sin(x * 0.004 + seed * 2) * amp * 0.4;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  };
  ridge(430, 150, '#2b1836', 1.7);
  ridge(500, 110, '#201128', 4.2);
  // ruined pillars
  ctx.fillStyle = '#170d20';
  [[70, 210, 46], [150, 280, 34], [1130, 240, 40], [1206, 310, 30]].forEach(([x, top, w]) => {
    ctx.fillRect(x, top, w, 470 - top);
    ctx.fillRect(x - 7, top - 14, w + 14, 16);
    ctx.fillRect(x - 7, 456, w + 14, 14);
  });
  // ground + lava cracks
  const gnd = ctx.createLinearGradient(0, 440, 0, H);
  gnd.addColorStop(0, '#3a1c12'); gnd.addColorStop(0.25, '#2c150d'); gnd.addColorStop(1, '#180b07');
  ctx.fillStyle = gnd; ctx.fillRect(0, 440, W, H - 440);
  ctx.strokeStyle = 'rgba(255,120,40,0.55)'; ctx.lineWidth = 2; ctx.shadowColor = '#ff7a26'; ctx.shadowBlur = 8;
  const cracks = [[60, 500, 260, 528, 420, 516], [760, 492, 940, 522, 1160, 505], [300, 600, 520, 632, 700, 614], [900, 640, 1080, 618, 1240, 648]];
  for (const [x1, y1, x2, y2, x3, y3] of cracks) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
  }
  ctx.shadowBlur = 0;
  // drifting embers (deterministic from t)
  for (let i = 0; i < 42; i++) {
    const seed = i * 137.5;
    const x = ((seed * 7.3) % W + Math.sin(t * 0.4 + i) * 22 + W) % W;
    const y = H - ((t * (14 + (i % 5) * 6) + seed) % (H + 40));
    const r = 1 + (i % 3);
    ctx.fillStyle = `rgba(255,${150 + (i % 4) * 22},60,${0.35 + 0.3 * Math.sin(t * 2 + i)})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  if (variant === 'map') { ctx.fillStyle = 'rgba(12,8,20,0.45)'; ctx.fillRect(0, 0, W, H); }
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}

// ---------- character art ----------
function flameIcon(ctx, x, y, s, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.bezierCurveTo(x + s * 0.75, y - s * 0.25, x + s * 0.55, y + s * 0.55, x, y + s * 0.8);
  ctx.bezierCurveTo(x - s * 0.55, y + s * 0.55, x - s * 0.75, y - s * 0.25, x, y - s);
  ctx.fill();
}
function swordIcon(ctx, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.7);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.18, -s * 0.2); ctx.lineTo(s * 0.13, s * 0.45);
  ctx.lineTo(-s * 0.13, s * 0.45); ctx.lineTo(-s * 0.18, -s * 0.2); ctx.closePath(); ctx.fill();
  ctx.fillRect(-s * 0.42, s * 0.45, s * 0.84, s * 0.16);
  ctx.fillRect(-s * 0.09, s * 0.61, s * 0.18, s * 0.34);
  ctx.restore();
}
function shieldIcon(ctx, x, y, s, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.8, y - s * 0.62); ctx.lineTo(x + s * 0.8, y + s * 0.15);
  ctx.quadraticCurveTo(x + s * 0.8, y + s * 0.72, x, y + s);
  ctx.quadraticCurveTo(x - s * 0.8, y + s * 0.72, x - s * 0.8, y + s * 0.15);
  ctx.lineTo(x - s * 0.8, y - s * 0.62); ctx.closePath(); ctx.fill();
}
function shadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.18, 0, 0, 7); ctx.fill();
}
export function drawHero(ctx, x, baseY, s, t, hurtFlash = 0) {
  const bob = Math.sin(t * 2.2) * 3 * s;
  shadow(ctx, x, baseY + 6, 52 * s);
  ctx.save(); ctx.translate(x, baseY + bob); ctx.scale(s, s);
  // cloak
  const cloak = ctx.createLinearGradient(0, -190, 0, 0);
  cloak.addColorStop(0, hurtFlash > 0 ? '#a33' : '#5b2a6e'); cloak.addColorStop(1, '#2c1538');
  ctx.fillStyle = cloak; ctx.beginPath();
  ctx.moveTo(-16, -178); ctx.quadraticCurveTo(-58, -120, -52, -6); ctx.quadraticCurveTo(-26, -22, 0, -8);
  ctx.quadraticCurveTo(28, -24, 50, -4); ctx.quadraticCurveTo(56, -118, 18, -178);
  ctx.quadraticCurveTo(0, -192, -16, -178); ctx.fill();
  // ember trim
  ctx.strokeStyle = '#ff9a3c'; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(-52, -6); ctx.quadraticCurveTo(-26, -22, 0, -8); ctx.quadraticCurveTo(28, -24, 50, -4); ctx.stroke();
  // torso armour
  ctx.fillStyle = '#3d3a52'; rr(ctx, -24, -150, 48, 74, 12); ctx.fill();
  ctx.fillStyle = '#565270'; rr(ctx, -24, -150, 48, 20, 10); ctx.fill();
  flameIcon(ctx, 0, -112, 15, '#ffb84d');
  // hood + face
  ctx.fillStyle = '#43204f'; ctx.beginPath(); ctx.arc(0, -168, 30, 0, 7); ctx.fill();
  ctx.fillStyle = '#1c1026'; ctx.beginPath(); ctx.ellipse(2, -164, 19, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath(); ctx.arc(-6, -168, 3.2, 0, 7); ctx.arc(11, -168, 3.2, 0, 7); ctx.fill();
  // scarf
  ctx.fillStyle = '#e56a1a'; rr(ctx, -20, -146, 42, 12, 6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, -140); ctx.quadraticCurveTo(-52, -118 + Math.sin(t * 3) * 5, -60, -88);
  ctx.quadraticCurveTo(-38, -96, -22, -124); ctx.closePath(); ctx.fill();
  // sword arm
  ctx.strokeStyle = '#3d3a52'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(22, -138); ctx.lineTo(48, -104); ctx.stroke();
  ctx.save(); ctx.translate(52, -100); ctx.rotate(0.85);
  ctx.fillStyle = '#dfe6ee'; ctx.beginPath();
  ctx.moveTo(0, -86); ctx.lineTo(6, -14); ctx.lineTo(4, 8); ctx.lineTo(-4, 8); ctx.lineTo(-6, -14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2b13c'; ctx.fillRect(-16, 8, 32, 6); ctx.fillStyle = '#5a3a22'; ctx.fillRect(-4, 14, 8, 20);
  ctx.restore();
  flameIcon(ctx, 52 + Math.sin(t * 5) * 3, -176, 9, 'rgba(255,150,60,0.9)');
  // lantern arm
  ctx.strokeStyle = '#3d3a52'; ctx.beginPath(); ctx.moveTo(-22, -138); ctx.lineTo(-44, -108); ctx.stroke();
  ctx.fillStyle = '#2a2438'; rr(ctx, -58, -112, 26, 34, 5); ctx.fill();
  ctx.strokeStyle = '#f2b13c'; ctx.lineWidth = 2; rr(ctx, -58, -112, 26, 34, 5); ctx.stroke();
  flameIcon(ctx, -45, -96, 10 + Math.sin(t * 6) * 1.5, '#ffcf7a');
  ctx.restore();
}

function drawEnemy(ctx, enemy, x, baseY, t, targeted) {
  const def = enemy.def, s = def.scale;
  const bob = Math.sin(t * 1.9 + x * 0.01) * 4;
  const hue = def.hue;
  shadow(ctx, x, baseY + 8, 62 * s);
  if (targeted) {
    ctx.strokeStyle = 'rgba(255,210,90,0.95)'; ctx.lineWidth = 3;
    ctx.setLineDash([8, 7]); ctx.lineDashOffset = -t * 30;
    ctx.beginPath(); ctx.ellipse(x, baseY - 86 * s, 78 * s, 102 * s, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.save(); ctx.translate(x, baseY + bob); ctx.scale(s, s);
  const body = enemy.flash > 0.4 ? '#ffffff' : `hsl(${hue},42%,30%)`;
  const dark = `hsl(${hue},48%,18%)`;
  const lite = `hsl(${hue},65%,52%)`;
  const eyes = (ex, ey, gap, r = 4) => {
    ctx.fillStyle = '#ffd76a'; ctx.shadowColor = '#ff9a3c'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(ex - gap, ey, r, 0, 7); ctx.arc(ex + gap, ey, r, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
  };
  const art = def.art;
  if (art === 'imp' || art === 'wisp') {
    if (art === 'imp') { // wings
      ctx.fillStyle = dark;
      for (const dir of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(dir * 22, -104);
        ctx.quadraticCurveTo(dir * 86, -150 + Math.sin(t * 6) * 10, dir * 92, -92);
        ctx.quadraticCurveTo(dir * 56, -104, dir * 58, -70); ctx.quadraticCurveTo(dir * 34, -84, dir * 24, -72);
        ctx.closePath(); ctx.fill();
      }
    }
    const grad = ctx.createRadialGradient(0, -96, 8, 0, -84, 66);
    grad.addColorStop(0, lite); grad.addColorStop(1, body);
    ctx.fillStyle = grad; ctx.beginPath();
    ctx.moveTo(0, -168);
    ctx.bezierCurveTo(46, -120, 52, -70, 30, -34);
    ctx.quadraticCurveTo(16, -14, 8, -30); ctx.quadraticCurveTo(0, -8, -8, -30);
    ctx.quadraticCurveTo(-16, -14, -30, -34);
    ctx.bezierCurveTo(-52, -70, -46, -120, 0, -168);
    ctx.fill();
    if (art === 'imp') { // horns + grin
      ctx.fillStyle = '#e8dcc4';
      for (const dir of [-1, 1]) { ctx.beginPath(); ctx.moveTo(dir * 18, -148); ctx.quadraticCurveTo(dir * 44, -176, dir * 30, -196); ctx.quadraticCurveTo(dir * 26, -168, dir * 8, -156); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -84, 16, 0.25, Math.PI - 0.25); ctx.stroke();
    }
    flameIcon(ctx, 0, -52, 16, 'rgba(255,190,90,0.85)');
    eyes(0, -112, 15, 5);
  } else if (art === 'hound') {
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, -72, 66, 38, 0, 0, 7); ctx.fill(); // torso
    ctx.fillRect(-52, -62, 15, 58); ctx.fillRect(34, -62, 15, 58); ctx.fillRect(-30, -58, 13, 54); ctx.fillRect(12, -58, 13, 54);
    ctx.beginPath(); ctx.moveTo(-58, -96); ctx.quadraticCurveTo(-104, -140, -92, -84); ctx.quadraticCurveTo(-76, -104, -52, -78); ctx.closePath(); ctx.fill(); // tail
    ctx.beginPath(); ctx.ellipse(62, -112, 34, 27, -0.25, 0, 7); ctx.fill(); // head
    ctx.beginPath(); ctx.moveTo(84, -104); ctx.lineTo(122, -90); ctx.lineTo(86, -78); ctx.closePath(); ctx.fill(); // snout
    ctx.fillStyle = '#f3e9dc';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(92 + i * 8, -92); ctx.lineTo(96 + i * 8, -80); ctx.lineTo(100 + i * 8, -92); ctx.fill(); }
    ctx.fillStyle = dark; // ears + back spikes
    ctx.beginPath(); ctx.moveTo(38, -132); ctx.lineTo(30, -172); ctx.lineTo(58, -140); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) { ctx.beginPath(); const sx = -44 + i * 22; ctx.moveTo(sx, -104); ctx.lineTo(sx + 10, -140); ctx.lineTo(sx + 20, -102); ctx.fill(); }
    flameIcon(ctx, -8, -78, 17, 'rgba(255,150,60,0.8)');
    eyes(66, -120, 0, 5);
  } else if (art === 'serpent') {
    ctx.strokeStyle = body; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-70, -12); ctx.quadraticCurveTo(30, -6, 44, -52);
    ctx.quadraticCurveTo(56, -96, 6, -116); ctx.quadraticCurveTo(-40, -134, -16, -178); ctx.stroke();
    ctx.strokeStyle = lite; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-70, -22); ctx.quadraticCurveTo(24, -16, 36, -56); ctx.stroke();
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(-8, -186, 36, 25, -0.35, 0, 7); ctx.fill();
    ctx.fillStyle = dark;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-38 + i * 16, -202); ctx.lineTo(-30 + i * 16, -236); ctx.lineTo(-20 + i * 16, -200); ctx.fill(); }
    ctx.strokeStyle = '#ff6a5e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(24, -178); ctx.lineTo(52, -170); ctx.moveTo(52, -170); ctx.lineTo(64, -180); ctx.moveTo(52, -170); ctx.lineTo(66, -162); ctx.stroke();
    ctx.fillStyle = '#f3e9dc';
    ctx.beginPath(); ctx.moveTo(14, -170); ctx.lineTo(20, -152); ctx.lineTo(26, -172); ctx.fill();
    eyes(-14, -194, 13, 5);
  } else if (art === 'boss') {
    // The Hollow Furnace: a walking kiln with a burning maw
    ctx.fillStyle = dark; ctx.fillRect(-64, -58, 30, 56); ctx.fillRect(36, -58, 30, 56); // legs
    const grad = ctx.createLinearGradient(0, -300, 0, -40);
    grad.addColorStop(0, enemy.flash > 0.4 ? '#fff' : '#6e3a26'); grad.addColorStop(1, '#38200f');
    ctx.fillStyle = grad; ctx.beginPath();
    ctx.moveTo(-92, -44); ctx.lineTo(-102, -196); ctx.quadraticCurveTo(-100, -286, 0, -292);
    ctx.quadraticCurveTo(100, -286, 102, -196); ctx.lineTo(92, -44); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,150,60,0.5)'; ctx.lineWidth = 3;
    for (const yy of [-96, -150, -206]) { ctx.beginPath(); ctx.moveTo(-96, yy); ctx.quadraticCurveTo(0, yy + 16, 96, yy); ctx.stroke(); }
    // chimney horns
    ctx.fillStyle = '#2c1a10';
    for (const dir of [-1, 1]) { ctx.save(); ctx.translate(dir * 62, -272); ctx.rotate(dir * 0.35); ctx.fillRect(-15, -72, 30, 76); ctx.fillRect(-21, -84, 42, 16); ctx.restore(); }
    flameIcon(ctx, -78, -368 + Math.sin(t * 4) * 5, 17, 'rgba(255,150,60,0.9)');
    flameIcon(ctx, 80, -362 + Math.cos(t * 5) * 5, 14, 'rgba(255,170,70,0.9)');
    // burning maw
    const maw = ctx.createRadialGradient(0, -150, 6, 0, -150, 66);
    maw.addColorStop(0, '#fff3c4'); maw.addColorStop(0.45, '#ff9a3c'); maw.addColorStop(1, '#a83208');
    ctx.fillStyle = maw; ctx.beginPath(); ctx.ellipse(0, -148, 58, 46, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#241108';
    for (let i = 0; i < 6; i++) { const tx = -46 + i * 18; ctx.beginPath(); ctx.moveTo(tx, -188); ctx.lineTo(tx + 8, -158); ctx.lineTo(tx + 16, -188); ctx.fill(); }
    for (let i = 0; i < 5; i++) { const tx = -38 + i * 18; ctx.beginPath(); ctx.moveTo(tx, -110); ctx.lineTo(tx + 8, -136); ctx.lineTo(tx + 16, -110); ctx.fill(); }
    flameIcon(ctx, 0, -146 + Math.sin(t * 7) * 4, 30, 'rgba(255,220,140,0.95)');
    eyes(0, -238, 34, 7);
    // arms
    ctx.strokeStyle = '#4a2817'; ctx.lineWidth = 30; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-96, -196); ctx.quadraticCurveTo(-142, -140, -128, -76); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(96, -196); ctx.quadraticCurveTo(142, -140, 128, -76); ctx.stroke();
    ctx.fillStyle = '#38200f';
    ctx.beginPath(); ctx.arc(-128, -70, 24, 0, 7); ctx.arc(128, -70, 24, 0, 7); ctx.fill();
  } else {
    // humanoid family: golem / acolyte / revenant / brute / knight
    const robe = art === 'acolyte' || art === 'revenant';
    ctx.fillStyle = body; ctx.beginPath();
    if (robe) {
      ctx.moveTo(-20, -182); ctx.quadraticCurveTo(-56, -110, -50, -4); ctx.quadraticCurveTo(0, -18, 50, -4);
      ctx.quadraticCurveTo(56, -110, 20, -182); ctx.quadraticCurveTo(0, -194, -20, -182);
    } else {
      ctx.moveTo(-44, -158); ctx.lineTo(44, -158); ctx.lineTo(38, -52); ctx.lineTo(20, -52); ctx.lineTo(16, -2);
      ctx.lineTo(-14, -2); ctx.lineTo(-18, -52); ctx.lineTo(-38, -52); ctx.closePath();
    }
    ctx.fill();
    ctx.fillStyle = dark; rr(ctx, -46, -166, 92, 26, 10); ctx.fill(); // shoulders
    ctx.fillStyle = lite; ctx.globalAlpha = 0.55; rr(ctx, -30, -140, 60, 66, 10); ctx.fill(); ctx.globalAlpha = 1;
    flameIcon(ctx, 0, -104, art === 'brute' ? 24 : 16, 'rgba(255,170,70,0.9)');
    // arms
    ctx.strokeStyle = body; ctx.lineWidth = art === 'brute' || art === 'golem' ? 26 : 16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-42, -148); ctx.quadraticCurveTo(-72, -100, -62, -52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(42, -148); ctx.quadraticCurveTo(72, -100, 62, -52); ctx.stroke();
    // head per kind
    if (art === 'knight') {
      ctx.fillStyle = '#454b63'; rr(ctx, -24, -222, 48, 58, 14); ctx.fill();
      ctx.fillStyle = '#2c3049'; rr(ctx, -24, -198, 48, 12, 5); ctx.fill();
      ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.moveTo(0, -224); ctx.quadraticCurveTo(34, -252, 52, -228); ctx.quadraticCurveTo(26, -228, 6, -212); ctx.fill();
      shieldIcon(ctx, -66, -96, 34, '#5a6285'); shieldIcon(ctx, -66, -96, 22, '#39405e');
      ctx.save(); ctx.translate(66, -60); ctx.rotate(0.7);
      ctx.fillStyle = '#dfe6ee'; ctx.beginPath(); ctx.moveTo(0, -92); ctx.lineTo(7, -10); ctx.lineTo(-7, -10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2b13c'; ctx.fillRect(-18, -10, 36, 7); ctx.restore();
      eyes(0, -192, 11, 4);
    } else if (art === 'golem' || art === 'brute') {
      ctx.fillStyle = dark; rr(ctx, -27, -214, 54, 50, 10); ctx.fill();
      ctx.fillStyle = '#e8dcc4';
      for (const dir of [-1, 1]) { ctx.beginPath(); ctx.moveTo(dir * 24, -206); ctx.quadraticCurveTo(dir * 58, -232, dir * 52, -268); ctx.quadraticCurveTo(dir * 34, -234, dir * 12, -220); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#f3e9dc';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-18 + i * 11, -172); ctx.lineTo(-13 + i * 11, -158); ctx.lineTo(-8 + i * 11, -172); ctx.fill(); }
      eyes(0, -196, 13, 5);
    } else { // acolyte / revenant hood
      ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(0, -188, 31, 0, 7); ctx.fill();
      ctx.fillStyle = '#140b1e'; ctx.beginPath(); ctx.ellipse(0, -184, 20, 23, 0, 0, 7); ctx.fill();
      if (art === 'revenant') {
        ctx.strokeStyle = '#d8c9a8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (const dir of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(dir * 14, -210); ctx.quadraticCurveTo(dir * 44, -248, dir * 40, -282); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(dir * 30, -234); ctx.lineTo(dir * 56, -252); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(dir * 38, -260); ctx.lineTo(dir * 62, -268); ctx.stroke();
        }
      } else {
        ctx.fillStyle = lite; ctx.beginPath(); ctx.moveTo(0, -246); ctx.lineTo(16, -206); ctx.lineTo(-16, -206); ctx.closePath(); ctx.fill();
      }
      eyes(0, -188, 9, 4);
    }
  }
  ctx.restore();
}

// ---------- cards ----------
function cardIcon(ctx, entry, x, y, s) {
  const fx = cardFx(entry);
  if (fx.dmg) swordIcon(ctx, x, y, s, '#ffe2b0');
  else if (fx.block) shieldIcon(ctx, x, y, s * 0.9, '#bfe3ff');
  else if (fx.might) flameIcon(ctx, x, y, s, '#ffd76a');
  else if (fx.heal) { ctx.fillStyle = '#a8e8b0'; ctx.fillRect(x - s * 0.28, y - s * 0.85, s * 0.56, s * 1.7); ctx.fillRect(x - s * 0.85, y - s * 0.28, s * 1.7, s * 0.56); }
  else if (fx.burn) flameIcon(ctx, x, y, s, '#ffb84d');
  else { ctx.strokeStyle = '#ffe2b0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, s * 0.62, 0.4, 5.4); ctx.stroke(); flameIcon(ctx, x, y, s * 0.55, '#ffb84d'); }
}
export function drawCard(ctx, entry, x, y, w, h, opts = {}) {
  const def = CARDS[entry.id];
  const { dim = false, glow = false, angle = 0, keyLabel = null } = opts;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(angle); ctx.translate(-w / 2, -h / 2);
  if (glow) { ctx.shadowColor = '#ffb84d'; ctx.shadowBlur = 26; }
  rr(ctx, 0, 0, w, h, 13);
  const bodyGrad = ctx.createLinearGradient(0, 0, 0, h);
  bodyGrad.addColorStop(0, dim ? '#37303f' : '#463a56'); bodyGrad.addColorStop(1, dim ? '#27212f' : '#2b2138');
  ctx.fillStyle = bodyGrad; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = RARITY_COLOR[def.rarity]; ctx.lineWidth = glow ? 3.5 : 2.2; ctx.stroke();
  // art window
  const artH = h * 0.42;
  rr(ctx, 8, 30, w - 16, artH, 9);
  const artGrad = ctx.createLinearGradient(0, 30, 0, 30 + artH);
  artGrad.addColorStop(0, `hsl(${def.hue},72%,${dim ? 26 : 42}%)`);
  artGrad.addColorStop(1, `hsl(${(def.hue + 40) % 360},78%,${dim ? 14 : 22}%)`);
  ctx.fillStyle = artGrad; ctx.fill();
  ctx.save(); rr(ctx, 8, 30, w - 16, artH, 9); ctx.clip();
  ctx.fillStyle = 'rgba(20,10,26,0.55)';
  ctx.beginPath(); ctx.moveTo(8, 30 + artH); ctx.lineTo(w * 0.34, 30 + artH * 0.42); ctx.lineTo(w * 0.58, 30 + artH);
  ctx.lineTo(w * 0.78, 30 + artH * 0.55); ctx.lineTo(w - 8, 30 + artH); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,140,0.85)'; ctx.beginPath(); ctx.arc(w - 30, 52, 11, 0, 7); ctx.fill();
  cardIcon(ctx, entry, w / 2, 30 + artH / 2, Math.min(w, h) * 0.17);
  ctx.restore();
  // name + cost orb
  let nameSize = Math.min(17, w * 0.115);
  ctx.font = `700 ${nameSize}px ${SERIF}`;
  while (ctx.measureText(cardName(entry)).width > w - 48 && nameSize > 10) { nameSize -= 0.5; ctx.font = `700 ${nameSize}px ${SERIF}`; }
  text(ctx, cardName(entry), w / 2 + 10, 17, nameSize, '#fff6e8', 'center', 700, SERIF);
  const orb = ctx.createRadialGradient(16, 12, 2, 18, 16, 19);
  orb.addColorStop(0, '#ffe9b0'); orb.addColorStop(0.55, '#f28c28'); orb.addColorStop(1, '#b34a08');
  ctx.fillStyle = orb; ctx.beginPath(); ctx.arc(18, 16, 16, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ffe2b0'; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, String(def.cost), 18, 17, 19, '#3a1c05', 'center', 800);
  // type ribbon + rules text
  const ty = 36 + artH;
  text(ctx, `${TYPE_LABEL[def.type]} · ${def.rarity.toUpperCase()}`, w / 2, ty + 8, 10.5, RARITY_COLOR[def.rarity], 'center', 700);
  wrap(ctx, cardText(entry), w / 2, ty + 28, w - 22, Math.min(14.5, w * 0.098), dim ? '#9d94ab' : '#f0e4d2', 17);
  if (keyLabel) {
    ctx.fillStyle = 'rgba(16,10,24,0.85)'; ctx.beginPath(); ctx.arc(w - 15, h - 15, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,210,140,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
    text(ctx, keyLabel, w - 15, h - 14, 12, '#ffd9a0', 'center', 700);
  }
  ctx.restore();
}
function hpBar(ctx, x, y, w, hp, maxHp, h = 15) {
  rr(ctx, x, y, w, h, h / 2); ctx.fillStyle = 'rgba(10,6,16,0.82)'; ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    rr(ctx, x + 2, y + 2, (w - 4) * frac, h - 4, (h - 4) / 2);
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, frac < 0.3 ? '#e5484d' : '#c75112'); g.addColorStop(1, frac < 0.3 ? '#ff7a5e' : '#f28c28');
    ctx.fillStyle = g; ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,220,170,0.5)'; ctx.lineWidth = 1.2; rr(ctx, x, y, w, h, h / 2); ctx.stroke();
  text(ctx, `${hp} / ${maxHp}`, x + w / 2, y + h / 2 + 0.5, h - 3, '#fff6e8', 'center', 800);
}
function statusChips(ctx, status, block, cx, y) {
  const chips = [];
  if (block > 0) chips.push([`BLOCK ${block}`, '#57b6e8']);
  if (status.might) chips.push([`MIGHT +${status.might}`, '#f2b13c']);
  if (status.burn) chips.push([`SCORCHED ${status.burn}`, '#ff8a3c']);
  if (status.weak) chips.push([`WEAKENED ${status.weak}`, '#b07fe8']);
  if (status.exposed) chips.push([`EXPOSED ${status.exposed}`, '#e5484d']);
  if (!chips.length) return;
  ctx.font = `700 12px ${FONT}`;
  const widths = chips.map(([s]) => ctx.measureText(s).width + 18);
  let x = cx - widths.reduce((a, b) => a + b + 6, -6) / 2;
  chips.forEach(([s, color], i) => {
    rr(ctx, x, y, widths[i], 22, 11);
    ctx.fillStyle = 'rgba(14,9,22,0.88)'; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, s, x + widths[i] / 2, y + 12, 12, color, 'center', 700);
    x += widths[i] + 6;
  });
}
function intentPill(ctx, enemy, cx, y) {
  const move = enemy.intent; if (!move) return;
  const label = intentLabel(move, enemy.status.might);
  ctx.font = `800 16px ${FONT}`;
  const w = ctx.measureText(label).width + 52;
  rr(ctx, cx - w / 2, y, w, 32, 16);
  ctx.fillStyle = 'rgba(16,9,20,0.92)'; ctx.fill();
  ctx.strokeStyle = intentColor(move); ctx.lineWidth = 2; ctx.stroke();
  const ix = cx - w / 2 + 20;
  if (move.kind === 'attack') swordIcon(ctx, ix, y + 16, 11, intentColor(move));
  else if (move.kind === 'defend') shieldIcon(ctx, ix, y + 16, 10, intentColor(move));
  else flameIcon(ctx, ix, y + 16, 11, intentColor(move));
  text(ctx, label, cx + 12, y + 17, 16, '#fff6e8', 'center', 800);
}

// ---------- HUD ----------
function hud(ctx, S) {
  const run = S.run;
  ctx.fillStyle = 'rgba(14,9,22,0.88)'; ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = 'rgba(242,177,60,0.5)'; ctx.fillRect(0, 54, W, 1.5);
  flameIcon(ctx, 30, 27, 13, '#ffb84d');
  text(ctx, 'EMBERBOUND', 52, 28, 19, '#ffd9a0', 'left', 800, SERIF);
  // HP
  text(ctx, '♥', 252, 28, 20, '#e5484d', 'center', 800);
  hpBar(ctx, 272, 18, 168, run.hp, run.maxHp, 19);
  text(ctx, `◉ ${run.gold} gold`, 466, 28, 17, '#f2b13c', 'left', 700);
  text(ctx, `Floor ${Math.min(run.floor + 1, FLOORS + 1)} / ${FLOORS + 1}`, 588, 28, 16, '#cdbfd8', 'left', 600);
  // relics
  run.relics.forEach((id, i) => {
    const x = 742 + i * 36;
    ctx.fillStyle = 'rgba(56,42,72,0.95)'; ctx.beginPath(); ctx.arc(x, 27, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = '#f2b13c'; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, RELICS[id].icon, x, 28, 15, '#ffd9a0', 'center', 700);
    S.hits.push({ x: x - 15, y: 12, w: 30, h: 30, act: 'relicInfo', data: id });
  });
  // potions (clickable in combat)
  for (let i = 0; i < 3; i++) {
    const x = 1032 + i * 38, id = run.potions[i];
    rr(ctx, x - 15, 11, 30, 32, 8);
    ctx.fillStyle = id ? 'rgba(56,42,72,0.95)' : 'rgba(30,24,40,0.7)'; ctx.fill();
    ctx.strokeStyle = id ? POTIONS[id].color : '#4a4058'; ctx.lineWidth = 1.4; ctx.stroke();
    if (id) {
      ctx.fillStyle = POTIONS[id].color;
      ctx.beginPath(); ctx.moveTo(x - 4, 17); ctx.lineTo(x + 4, 17); ctx.lineTo(x + 8, 30);
      ctx.quadraticCurveTo(x + 8, 39, x, 39); ctx.quadraticCurveTo(x - 8, 39, x - 8, 30); ctx.closePath(); ctx.fill();
      if (S.screen === 'combat') S.hits.push({ x: x - 15, y: 11, w: 30, h: 32, act: 'potion', data: i });
    }
  }
  button(ctx, S, 1152, 10, 54, 34, `Deck ${run.deck.length}`, 'deckView', null, { size: 14 });
  button(ctx, S, 1214, 10, 54, 34, S.muted ? 'Muted' : 'Help ?', 'help', null, { size: 14 });
}

// ---------- screens ----------
function titleScreen(ctx, S, t) {
  drawHero(ctx, 330, 512, 1.25, t);
  drawEnemy(ctx, { def: { art: 'imp', hue: 24, scale: 1.0 }, flash: 0 }, 905, 500, t, false);
  drawEnemy(ctx, { def: { art: 'knight', hue: 230, scale: 1.05 }, flash: 0 }, 1065, 512, t, false);
  text(ctx, 'EMBERBOUND', 640, 138, 92, '#ffd9a0', 'center', 800, SERIF);
  ctx.strokeStyle = 'rgba(242,177,60,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(340, 196); ctx.lineTo(590, 196); ctx.moveTo(690, 196); ctx.lineTo(940, 196); ctx.stroke();
  flameIcon(ctx, 640, 196, 15, '#ffb84d');
  text(ctx, 'A roguelike deckbuilder — climb the Ashen Ascent, forge your deck,', 640, 232, 21, '#f0e4d2', 'center', 500);
  text(ctx, 'read every enemy intent, and snuff out The Hollow Furnace.', 640, 262, 21, '#f0e4d2', 'center', 500);
  button(ctx, S, 500, 316, 280, 62, '▶  Start Run', 'start', null, { primary: true, size: 26 });
  button(ctx, S, 500, 394, 280, 50, 'How to Play', 'help', null, { size: 20 });
  text(ctx, '32 cards · 10 foes · branching map of battles, elites, shops, rests & events', 640, 492, 16, '#cdbfd8', 'center', 500);
  text(ctx, `Seed ${S.seed} · Mouse + keyboard · M mute · fully offline`, 640, 522, 15, '#9d8fb0', 'center', 500);
  // fanned sample cards
  const samples = ['meteor_brand', 'phoenix_step', 'eruption'];
  samples.forEach((id, i) => drawCard(ctx, { id, up: false }, 64 + i * 126, 556, 122, 170, { angle: (i - 1) * 0.07 }));
  samples.forEach((id, i) => drawCard(ctx, { id: ['heart_of_coals', 'flurry', 'wall_of_cinders'][i], up: false }, 838 + i * 126, 556, 122, 170, { angle: (i - 1) * 0.07 }));
}
function mapScreen(ctx, S, t) {
  const run = S.run;
  text(ctx, 'THE ASHEN ASCENT', 640, 92, 34, '#ffd9a0', 'center', 800, SERIF);
  text(ctx, 'Choose your path — every road ends at the boss. The run ends there, one way or another.', 640, 122, 16, '#e8dcc8', 'center', 500);
  const nodeXY = (node) => ({ x: 300 + node.col * 136, y: 636 - node.floor * 56 });
  const reach = reachableNodes(run.map, run.pos);
  const reachSet = new Set(reach.map((r) => `${r.floor}:${r.idx}`));
  // edges
  for (let f = 0; f < run.map.length - 1; f++) {
    run.map[f].forEach((node, i) => {
      const a = nodeXY(node);
      for (const j of node.next) {
        const b = nodeXY(run.map[f + 1][j]);
        const hot = run.pos && run.pos.floor === f && run.pos.idx === i;
        const open = !run.pos && f === 0;
        ctx.strokeStyle = hot || open ? 'rgba(255,184,77,0.85)' : 'rgba(190,170,210,0.30)';
        ctx.lineWidth = hot || open ? 3 : 2;
        ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
      }
    });
  }
  run.map.forEach((row, f) => row.forEach((node, i) => {
    const { x, y } = nodeXY(node);
    const room = ROOM[node.type];
    const isReach = reachSet.has(`${f}:${i}`);
    const isCurrent = run.pos && run.pos.floor === f && run.pos.idx === i;
    const r = node.type === 'boss' ? 34 : 23;
    if (isReach) {
      ctx.strokeStyle = `rgba(255,200,100,${0.65 + 0.35 * Math.sin(t * 4)})`; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(x, y, r + 8 + Math.sin(t * 4) * 2, 0, 7); ctx.stroke();
    }
    const grad = ctx.createRadialGradient(x - 8, y - 10, 4, x, y, r + 4);
    grad.addColorStop(0, node.done ? '#4a4258' : room.color);
    grad.addColorStop(1, node.done ? '#2c2536' : '#241631');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = isCurrent ? '#ffd9a0' : room.color; ctx.lineWidth = isCurrent ? 3.5 : 2; ctx.stroke();
    text(ctx, node.done ? '✓' : room.icon, x, y + 1, node.type === 'boss' ? 30 : 22, '#fff6e8', 'center', 800);
    text(ctx, node.type === 'boss' ? 'BOSS · The Hollow Furnace' : room.label, x, y + r + 11, node.type === 'boss' ? 16 : 12,
      isReach ? '#ffd9a0' : '#cdbfd8', 'center', 700);
    if (isReach) S.hits.push({ x: x - r - 6, y: y - r - 6, w: (r + 6) * 2, h: (r + 6) * 2, act: 'enterRoom', data: { floor: f, idx: i } });
    if (isCurrent) { flameIcon(ctx, x, y - r - 20, 12, '#ffb84d'); text(ctx, 'YOU', x, y - r - 38, 12, '#ffd9a0', 'center', 800); }
  }));
  // legend
  panel(ctx, 36, 150, 196, 252);
  text(ctx, 'ROOMS', 134, 176, 16, '#ffd9a0', 'center', 800);
  Object.entries(ROOM).forEach(([key, room], i) => {
    const y = 208 + i * 32;
    ctx.fillStyle = room.color; ctx.beginPath(); ctx.arc(66, y, 13, 0, 7); ctx.fill();
    text(ctx, room.icon, 66, y + 1, 13, '#fff6e8', 'center', 800);
    text(ctx, key === 'boss' ? 'Boss — run ends' : room.label, 90, y, 15, '#f0e4d2', 'left', 600);
  });
  panel(ctx, 1048, 150, 196, 196);
  text(ctx, 'YOUR DECK', 1146, 176, 16, '#ffd9a0', 'center', 800);
  text(ctx, `${run.deck.length} cards`, 1146, 208, 22, '#fff6e8', 'center', 700);
  text(ctx, `${run.relics.length} relics · ${run.potions.length} potions`, 1146, 240, 14, '#cdbfd8', 'center', 500);
  text(ctx, `Rooms cleared: ${run.stats.rooms}`, 1146, 268, 14, '#cdbfd8', 'center', 500);
  button(ctx, S, 1078, 288, 136, 40, 'View Deck', 'deckView', null, { size: 15 });
  text(ctx, 'Click a glowing room to enter it.', 640, 700, 16, '#ffd9a0', 'center', 600);
}
function pileIcon(ctx, S, x, y, count, label, color, act) {
  for (let i = 2; i >= 0; i--) {
    rr(ctx, x + i * 3, y - i * 3, 62, 86, 8);
    ctx.fillStyle = i === 0 ? '#463a56' : '#332847'; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.stroke();
  }
  flameIcon(ctx, x + 34, y + 38, 16, color);
  text(ctx, String(count), x + 34, y + 66, 20, '#fff6e8', 'center', 800);
  text(ctx, label, x + 34, y + 102, 12, '#cdbfd8', 'center', 700);
  if (act) S.hits.push({ x, y: y - 8, w: 72, h: 104, act });
}
function combatScreen(ctx, S, t) {
  const run = S.run, c = S.combat;
  // hero
  drawHero(ctx, 228, 452, 1.08, t, S.heroFlash);
  text(ctx, 'You — Ember Knight', 228, 468, 16, '#ffd9a0', 'center', 700);
  hpBar(ctx, 138, 478, 180, run.hp, run.maxHp, 18);
  statusChips(ctx, c.playerStatus, c.playerBlock, 228, 500);
  // enemies
  const alive = c.enemies.filter((e) => !e.dead);
  const centers = alive.length === 1 ? [920] : alive.length === 2 ? [800, 1050] : [680, 905, 1130];
  alive.forEach((enemy, i) => {
    const x = centers[i], baseY = 452;
    const targeted = S.selected !== null && S.needsTarget;
    drawEnemy(ctx, enemy, x, baseY, t, targeted);
    const topY = baseY - (enemy.def.art === 'boss' ? 392 : 252) * enemy.def.scale;
    intentPill(ctx, enemy, x, Math.max(112, topY));
    text(ctx, enemy.def.name + (enemy.def.elite ? ' · ELITE' : enemy.def.boss ? ' · BOSS' : ''), x, 468, 16, '#ffd9a0', 'center', 700);
    hpBar(ctx, x - 82, 478, 164, Math.max(0, enemy.hp), enemy.maxHp, 18);
    statusChips(ctx, enemy.status, enemy.block, x, 500);
    S.hits.push({ x: x - 86, y: 120, w: 172, h: 340, act: 'enemy', data: c.enemies.indexOf(enemy) });
  });
  if (S.selected !== null && S.needsTarget) {
    text(ctx, 'Choose a target — click an enemy (right-click / Esc to cancel)', 640, 150, 18, '#ffd76a', 'center', 700);
    ctx.strokeStyle = 'rgba(255,200,100,0.8)'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(640, 540); ctx.quadraticCurveTo((640 + S.mouse.x) / 2, 380, S.mouse.x, S.mouse.y); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (S.message) {
    panel(ctx, 340, 66, 600, 38, 'rgba(20,12,30,0.85)');
    text(ctx, S.message, 640, 86, 17, '#ffe2b0', 'center', 600);
  }
  text(ctx, `TURN ${c.turn}`, 640, 122, 15, '#9d8fb0', 'center', 800);
  // piles
  pileIcon(ctx, S, 28, 356, c.drawPile.length, 'DRAW PILE', '#f2b13c', 'deckView');
  pileIcon(ctx, S, 1178, 356, c.discard.length, 'DISCARD', '#9d8fb0', null);
  text(ctx, `Exhausted: ${c.exhaust.length}`, 1214, 478, 13, '#9d8fb0', 'center', 600);
  // energy orbs
  text(ctx, 'ENERGY', 92, 566, 14, '#ffd9a0', 'center', 800);
  for (let i = 0; i < Math.max(c.maxEnergy, c.energy); i++) {
    const x = 52 + i * 44, y = 606, lit = i < c.energy;
    const grad = ctx.createRadialGradient(x - 5, y - 6, 3, x, y, 21);
    grad.addColorStop(0, lit ? '#fff0c0' : '#4a4258');
    grad.addColorStop(0.55, lit ? '#f28c28' : '#332b40');
    grad.addColorStop(1, lit ? '#a83e06' : '#241d30');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, y, 20, 0, 7); ctx.fill();
    ctx.strokeStyle = lit ? '#ffe2b0' : '#554c63'; ctx.lineWidth = 1.8; ctx.stroke();
    if (lit) flameIcon(ctx, x, y + 1, 10, '#fff3d0');
  }
  text(ctx, `${c.energy} / ${c.maxEnergy}`, 92, 648, 20, '#fff6e8', 'center', 800);
  // hand of cards
  const n = c.hand.length;
  const spacing = n <= 1 ? 0 : Math.min(158, 860 / (n - 1));
  const startX = 640 - (spacing * (n - 1)) / 2 - 78;
  c.hand.forEach((entry, i) => {
    const x = startX + i * spacing;
    const hover = S.mouse.x >= x && S.mouse.x <= x + 156 && S.mouse.y >= 512 && S.mouse.y <= 720;
    const raised = S.selected === i ? 58 : hover ? 34 : 0;
    const y = 530 - raised;
    const angle = (i - (n - 1) / 2) * 0.035;
    const affordable = CARDS[entry.id].cost <= c.energy;
    drawCard(ctx, entry, x, y, 156, 206, { dim: !affordable, glow: S.selected === i || hover, angle, keyLabel: String(i + 1) });
    S.hits.push({ x, y, w: 156, h: 206, act: 'card', data: i, card: true });
  });
  button(ctx, S, 1096, 548, 158, 58, 'End Turn ▸', 'endTurn', null, { primary: true, size: 21 });
  text(ctx, 'E / Space', 1175, 624, 13, '#9d8fb0', 'center', 600);
}
function rewardScreen(ctx, S, t) {
  const r = S.reward;
  text(ctx, r.title || 'VICTORY!', 640, 116, 52, '#ffd9a0', 'center', 800, SERIF);
  const lines = [];
  if (r.gold) lines.push(`◉ +${r.gold} gold`);
  if (r.relic) lines.push(`${RELICS[r.relic].icon} Relic: ${RELICS[r.relic].name} — ${RELICS[r.relic].text}`);
  if (r.potion) lines.push(`Potion: ${POTIONS[r.potion].name} — ${POTIONS[r.potion].text}`);
  lines.forEach((l, i) => text(ctx, l, 640, 162 + i * 28, 19, '#ffe2b0', 'center', 600));
  text(ctx, 'Choose a card to add to your deck:', 640, 162 + lines.length * 28 + 26, 21, '#f0e4d2', 'center', 600);
  r.choices.forEach((id, i) => {
    const x = 640 + (i - 1) * 252 - 98, y = 292;
    const hover = S.mouse.x >= x && S.mouse.x <= x + 196 && S.mouse.y >= y && S.mouse.y <= y + 272;
    drawCard(ctx, { id, up: false }, x, y - (hover ? 12 : 0), 196, 272, { glow: hover, keyLabel: String(i + 1) });
    S.hits.push({ x, y: y - 12, w: 196, h: 284, act: 'rewardCard', data: i, card: true });
  });
  button(ctx, S, 550, 604, 180, 48, 'Skip card', 'rewardSkip', null, { size: 18 });
}
function shopScreen(ctx, S, t) {
  const shop = S.shop, run = S.run;
  text(ctx, 'THE COAL MARKET', 640, 102, 40, '#ffd9a0', 'center', 800, SERIF);
  text(ctx, `You have ◉ ${run.gold} gold. Spend it before the Furnace spends you.`, 640, 138, 17, '#e8dcc8', 'center', 500);
  shop.cards.forEach((item, i) => {
    const x = 108 + i * 196, y = 176;
    if (item.sold) {
      panel(ctx, x, y, 172, 238); text(ctx, 'SOLD', x + 86, y + 119, 26, '#8d8499', 'center', 800);
    } else {
      const afford = run.gold >= item.price;
      const hover = S.mouse.x >= x && S.mouse.x <= x + 172 && S.mouse.y >= y && S.mouse.y <= y + 238;
      drawCard(ctx, { id: item.id, up: false }, x, y - (hover && afford ? 8 : 0), 172, 238, { dim: !afford, glow: hover && afford });
      if (afford) S.hits.push({ x, y: y - 8, w: 172, h: 246, act: 'buyCard', data: i, card: true });
    }
    text(ctx, item.sold ? '—' : `◉ ${item.price}`, x + 86, y + 262, 19, run.gold >= item.price ? '#f2b13c' : '#e5484d', 'center', 800);
  });
  // side offers
  const offers = [];
  if (shop.relic) offers.push({ title: shop.relic.sold ? 'Relic — SOLD' : `Relic: ${RELICS[shop.relic.id].name}`, sub: RELICS[shop.relic.id].text, price: shop.relic.price, act: 'buyRelic', sold: shop.relic.sold });
  offers.push({ title: shop.potion.sold ? 'Potion — SOLD' : `Potion: ${POTIONS[shop.potion.id].name}`, sub: POTIONS[shop.potion.id].text, price: shop.potion.price, act: 'buyPotion', sold: shop.potion.sold });
  offers.push({ title: shop.removed ? 'Card removal — used' : 'Remove a card from your deck', sub: 'Thin the deck, sharpen the draw.', price: shop.removePrice, act: 'buyRemove', sold: shop.removed });
  offers.forEach((o, i) => {
    const x = 916, y = 176 + i * 104;
    panel(ctx, x, y, 300, 92);
    text(ctx, o.title, x + 18, y + 26, 17, '#ffd9a0', 'left', 700);
    wrap(ctx, o.sub, x + 150, y + 52, 272, 13.5, '#cdbfd8', 16);
    if (!o.sold) button(ctx, S, x + 188, y + 56, 96, 30, `◉ ${o.price}`, o.act, null, { size: 15, disabled: run.gold < o.price });
  });
  button(ctx, S, 540, 622, 200, 52, 'Leave shop ▸', 'leaveRoom', null, { primary: true, size: 19 });
}
function restScreen(ctx, S, t) {
  drawHero(ctx, 640, 420, 1.15, t);
  text(ctx, 'REST SITE', 640, 110, 44, '#ffd9a0', 'center', 800, SERIF);
  text(ctx, 'A quiet hollow, warm with banked coals. Choose one:', 640, 150, 18, '#e8dcc8', 'center', 500);
  const healAmt = Math.round(S.run.maxHp * 0.3);
  panel(ctx, 250, 478, 340, 150);
  text(ctx, '✚  Rest', 420, 516, 26, '#a8e8b0', 'center', 800);
  text(ctx, `Heal ${healAmt} HP (30% of max)`, 420, 552, 17, '#f0e4d2', 'center', 500);
  button(ctx, S, 330, 576, 180, 40, `Heal ${healAmt}`, 'restHeal', null, { primary: true, size: 17 });
  panel(ctx, 690, 478, 340, 150);
  text(ctx, '⚒  Smith', 860, 516, 26, '#ffd76a', 'center', 800);
  text(ctx, 'Upgrade a card in your deck', 860, 552, 17, '#f0e4d2', 'center', 500);
  button(ctx, S, 770, 576, 180, 40, 'Upgrade card', 'restUpgrade', null, { primary: true, size: 17 });
}
function eventScreen(ctx, S, t) {
  const ev = S.event;
  panel(ctx, 290, 120, 700, 470);
  text(ctx, '?', 640, 176, 54, '#b07fe8', 'center', 800, SERIF);
  text(ctx, ev.def.title, 640, 238, 36, '#ffd9a0', 'center', 800, SERIF);
  wrap(ctx, ev.def.body, 640, 292, 600, 19, '#f0e4d2', 26);
  if (ev.result) {
    wrap(ctx, ev.result, 640, 392, 600, 20, '#ffe2b0', 27);
    button(ctx, S, 540, 492, 200, 52, 'Continue ▸', 'leaveRoom', null, { primary: true, size: 19 });
  } else {
    ev.def.choices.forEach((choice, i) => {
      const disabled = choice.needsGold && S.run.gold < choice.needsGold;
      button(ctx, S, 390, 368 + i * 66, 500, 52, choice.label, 'eventChoice', i, { size: 18, disabled });
    });
  }
}
function pickScreen(ctx, S, t) {
  text(ctx, S.pick.mode === 'upgrade' ? 'CHOOSE A CARD TO UPGRADE' : 'CHOOSE A CARD TO REMOVE', 640, 96, 32, '#ffd9a0', 'center', 800, SERIF);
  text(ctx, S.pick.mode === 'upgrade' ? 'Upgraded cards hit harder, block more and burn hotter.' : 'The card leaves your deck for good.', 640, 128, 16, '#e8dcc8', 'center', 500);
  const deck = S.run.deck;
  const cols = Math.min(6, deck.length);
  const w = 152, h = 210, gap = 14;
  const totalW = cols * w + (cols - 1) * gap;
  deck.forEach((entry, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = 640 - totalW / 2 + col * (w + gap), y = 156 + row * (h + 16);
    if (y + h > 660) return;
    const disabled = S.pick.mode === 'upgrade' && entry.up;
    const hover = S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
    drawCard(ctx, entry, x, y, w, h, { dim: disabled, glow: hover && !disabled });
    if (!disabled) S.hits.push({ x, y, w, h, act: 'pickCard', data: i, card: true });
  });
  button(ctx, S, 570, 656, 140, 44, 'Cancel', 'pickCancel', null, { size: 17 });
}
function endScreen(ctx, S, t) {
  const run = S.run;
  if (run.won) {
    drawHero(ctx, 640, 430, 1.35, t);
    text(ctx, 'THE FURNACE IS SNUFFED OUT', 640, 128, 48, '#ffd9a0', 'center', 800, SERIF);
    text(ctx, 'Victory! You climbed the Ashen Ascent and ended the run at the boss.', 640, 172, 19, '#f0e4d2', 'center', 500);
  } else {
    ctx.fillStyle = 'rgba(10,5,14,0.55)'; ctx.fillRect(0, 0, W, H);
    text(ctx, 'THE EMBERS CLAIM YOU', 640, 150, 52, '#e5484d', 'center', 800, SERIF);
    text(ctx, `Defeat on floor ${Math.min(run.floor + 1, FLOORS + 1)}. The ascent keeps your ashes.`, 640, 196, 19, '#f0e4d2', 'center', 500);
  }
  const st = run.stats;
  const rows = [
    ['Rooms cleared', st.rooms], ['Combats won', st.combats], ['Elites slain', st.elites],
    ['Cards played', st.cardsPlayed], ['Damage dealt', st.damageDealt],
    ['Gold earned', st.goldEarned], ['Deck size', run.deck.length], ['Relics', run.relics.length],
    ['HP remaining', `${run.hp} / ${run.maxHp}`],
  ];
  panel(ctx, 440, 452, 400, 196);
  rows.forEach(([k, v], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 500 + col * 132, y = 492 + row * 56;
    text(ctx, String(v), x, y, 24, '#ffd9a0', 'center', 800);
    text(ctx, k, x, y + 24, 12, '#cdbfd8', 'center', 600);
  });
  button(ctx, S, 500, 664, 280, 50, '↻  New Run', 'start', null, { primary: true, size: 21 });
}
function helpOverlay(ctx, S) {
  ctx.fillStyle = 'rgba(8,5,14,0.78)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 240, 66, 800, 588);
  text(ctx, 'HOW TO PLAY — EMBERBOUND', 640, 108, 30, '#ffd9a0', 'center', 800, SERIF);
  const lines = [
    ['The run', 'Climb the branching map of rooms. Battles, elites, shops, rest sites and unknown events all lead to the boss on the top floor — the run ends there, in victory or ashes.'],
    ['Combat', 'Each turn you draw 5 cards and gain 3 Energy (the glowing orbs). Click a card to play it; attacks ask you to click a target enemy. Press End Turn (E) when done.'],
    ['Intents', 'The pill above each enemy shows its next move: ATK damage, DEF block, BUFF, HEX or SCORCH. Plan your Block around it — Block absorbs damage, then fades next turn.'],
    ['Statuses', 'Scorched burns through Block each turn. Weakened deals 25% less damage. Exposed takes 50% more. Might adds damage to every attack hit.'],
    ['Deckbuilding', 'Win fights to draft 1 of 3 cards, buy cards and relics at shops, upgrade at rest sites, and remove weak cards to sharpen your draw. Potions (top right) are free to use in combat.'],
    ['Controls', 'Mouse click cards / enemies / rooms · 1–9 select card · Enter play on first enemy · E or Space end turn · D deck · P / Esc pause & help · M mute · R new run on end screens.'],
  ];
  let y = 152;
  for (const [head, body] of lines) {
    text(ctx, head, 292, y, 18, '#ffb84d', 'left', 800);
    const n = wrap(ctx, body, 640, y + 26, 700, 15.5, '#f0e4d2', 21);
    y += 30 + n * 21 + 12;
  }
  button(ctx, S, 560, 592, 160, 46, 'Close', 'closeOverlay', null, { primary: true, size: 18 });
}
function deckOverlay(ctx, S) {
  ctx.fillStyle = 'rgba(8,5,14,0.82)'; ctx.fillRect(0, 0, W, H);
  text(ctx, `YOUR DECK — ${S.run.deck.length} CARDS`, 640, 84, 30, '#ffd9a0', 'center', 800, SERIF);
  const sorted = S.run.deck.slice().sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost || cardName(a).localeCompare(cardName(b)));
  const cols = 7, w = 142, h = 196, gap = 12;
  const totalW = cols * w + (cols - 1) * gap;
  sorted.forEach((entry, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    const x = 640 - totalW / 2 + col * (w + gap), y = 118 + row * (h + 14);
    if (y + h < 700) drawCard(ctx, entry, x, y, w, h, {});
  });
  button(ctx, S, 1120, 72, 110, 42, 'Close', 'closeOverlay', null, { size: 16 });
}

export function render(ctx, S, t) {
  S.hits = [];
  ctx.save();
  if (S.shake > 0) ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  background(ctx, t, S.screen === 'map' ? 'map' : 'combat');
  if (S.screen === 'title') titleScreen(ctx, S, t);
  else {
    hud(ctx, S);
    if (S.screen === 'map') mapScreen(ctx, S, t);
    else if (S.screen === 'combat') combatScreen(ctx, S, t);
    else if (S.screen === 'reward') rewardScreen(ctx, S, t);
    else if (S.screen === 'shop') shopScreen(ctx, S, t);
    else if (S.screen === 'rest') restScreen(ctx, S, t);
    else if (S.screen === 'event') eventScreen(ctx, S, t);
    else if (S.screen === 'pick') pickScreen(ctx, S, t);
    else if (S.screen === 'end') endScreen(ctx, S, t);
  }
  // floating combat numbers
  for (const f of S.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.15);
    text(ctx, f.text, f.x, f.y - f.age * 56, f.size || 26, f.color, 'center', 800);
    ctx.globalAlpha = 1;
  }
  if (S.overlay === 'help') helpOverlay(ctx, S);
  else if (S.overlay === 'deck') deckOverlay(ctx, S);
  else if (S.overlay === 'info' && S.infoText) {
    panel(ctx, 390, 300, 500, 120);
    wrap(ctx, S.infoText, 640, 348, 450, 19, '#ffe2b0', 26);
    button(ctx, S, 580, 376, 120, 36, 'OK', 'closeOverlay', null, { size: 15 });
  }
  ctx.restore();
}
