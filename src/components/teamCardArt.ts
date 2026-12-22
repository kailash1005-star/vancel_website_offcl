// Draws the printed faces of each team member's ID card (and the lanyard strap) to canvas
// and returns data URLs for the React Bits <Lanyard /> component.

const W = 1024;
const H = 1440; // matches the portrait card ratio (1.6 : 2.25)
const NAVY = '#0B1220';
const COBALT = '#2563EB';
const FONT = "Figtree, 'Plus Jakarta Sans', system-ui, sans-serif";

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draw the (dark-blue) Vancel logo as solid white, centred at (cx, cy) with the given width. */
function drawWhiteLogo(ctx: CanvasRenderingContext2D, logo: HTMLImageElement, cx: number, cy: number, width: number) {
  const height = (logo.height / logo.width) * width;
  const tmp = document.createElement('canvas');
  tmp.width = Math.ceil(width);
  tmp.height = Math.ceil(height);
  const t = tmp.getContext('2d');
  if (!t) return;
  t.drawImage(logo, 0, 0, tmp.width, tmp.height);
  t.globalCompositeOperation = 'source-in';
  t.fillStyle = '#ffffff';
  t.fillRect(0, 0, tmp.width, tmp.height);
  ctx.drawImage(tmp, cx - width / 2, cy - height / 2, width, height);
}

function fitText(ctx: CanvasRenderingContext2D, text: string, weight: number, maxPx: number, maxWidth: number) {
  let size = maxPx;
  ctx.font = `${weight} ${size}px ${FONT}`;
  while (ctx.measureText(text).width > maxWidth && size > 28) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${FONT}`;
  }
  return size;
}

export interface CardArtInput {
  name: string;
  role: string;
  photo?: string;
}

// The back face and strap are identical for everyone: build them once.
let sharedFaces: { back: string; strap: string } | null = null;

export async function buildCardArt(member: CardArtInput) {
  await Promise.all([
    document.fonts?.load(`700 64px Figtree`),
    document.fonts?.load(`500 40px Figtree`),
  ]).catch(() => undefined);

  const [logo, photo] = await Promise.all([
    loadImage('/assets/vancel-logo.png'),
    member.photo ? loadImage(member.photo) : Promise.resolve(null),
  ]);

  // ---------- FRONT ----------
  const front = document.createElement('canvas');
  front.width = W;
  front.height = H;
  const f = front.getContext('2d')!;
  f.fillStyle = '#ffffff';
  f.fillRect(0, 0, W, H);

  // Navy header with soft cobalt glow
  const head = f.createLinearGradient(0, 0, W, 520);
  head.addColorStop(0, '#0F1B33');
  head.addColorStop(1, NAVY);
  f.fillStyle = head;
  f.fillRect(0, 0, W, 520);
  const glow = f.createRadialGradient(W * 0.8, 40, 10, W * 0.8, 40, 520);
  glow.addColorStop(0, 'rgba(59,130,246,0.55)');
  glow.addColorStop(1, 'rgba(59,130,246,0)');
  f.fillStyle = glow;
  f.fillRect(0, 0, W, 520);
  if (logo) drawWhiteLogo(f, logo, W / 2, 235, 400);

  // Portrait frame
  const px = W / 2 - 230;
  const py = 360;
  const ps = 460;
  f.save();
  f.shadowColor = 'rgba(15,23,42,0.35)';
  f.shadowBlur = 40;
  f.shadowOffsetY = 18;
  roundRect(f, px, py, ps, ps, 56);
  f.fillStyle = '#1E293B';
  f.fill();
  f.restore();
  f.save();
  roundRect(f, px, py, ps, ps, 56);
  f.clip();
  if (photo) {
    const s = Math.max(ps / photo.width, ps / photo.height);
    f.drawImage(photo, px + (ps - photo.width * s) / 2, py + (ps - photo.height * s) / 2, photo.width * s, photo.height * s);
  } else {
    const g = f.createLinearGradient(px, py, px + ps, py + ps);
    g.addColorStop(0, '#1E293B');
    g.addColorStop(1, '#0B1220');
    f.fillStyle = g;
    f.fillRect(px, py, ps, ps);
    const rg = f.createRadialGradient(px + ps / 2, py + ps * 0.3, 10, px + ps / 2, py + ps * 0.3, ps * 0.8);
    rg.addColorStop(0, 'rgba(37,99,235,0.55)');
    rg.addColorStop(1, 'rgba(37,99,235,0)');
    f.fillStyle = rg;
    f.fillRect(px, py, ps, ps);
    // Silhouette
    f.fillStyle = 'rgba(255,255,255,0.14)';
    f.beginPath();
    f.arc(px + ps / 2, py + ps * 0.42, ps * 0.17, 0, Math.PI * 2);
    f.fill();
    f.beginPath();
    f.ellipse(px + ps / 2, py + ps * 1.02, ps * 0.36, ps * 0.42, 0, Math.PI, 0);
    f.fill();
    // Initials
    f.fillStyle = '#ffffff';
    f.textAlign = 'center';
    f.textBaseline = 'middle';
    f.font = `700 120px ${FONT}`;
    f.fillText(initials(member.name), px + ps / 2, py + ps / 2 + 8);
  }
  f.restore();

  // Name + role
  f.textAlign = 'center';
  f.textBaseline = 'alphabetic';
  f.fillStyle = '#0F172A';
  fitText(f, member.name, 700, 104, W - 110);
  f.fillText(member.name, W / 2, 968);
  f.fillStyle = COBALT;
  fitText(f, member.role, 600, 60, W - 130);
  f.fillText(member.role, W / 2, 1048);

  // Divider + footer
  f.fillStyle = 'rgba(15,23,42,0.12)';
  f.fillRect(120, 1095, W - 240, 3);
  f.fillStyle = COBALT;
  f.fillRect(120, 1095, 120, 3);

  f.fillStyle = '#64748B';
  f.font = `600 30px ${FONT}`;
  f.textAlign = 'left';
  f.fillText('VANCEL', 120, 1180);
  // Barcode-style ticks
  let bx = W - 120;
  const rnd = (n: number) => ((Math.sin(n * 91.7) + 1) * 43758.5453) % 1;
  f.fillStyle = '#0F172A';
  for (let i = 0; i < 38 && bx > 520; i++) {
    const w = 3 + Math.floor(rnd(i + member.name.length) * 8);
    bx -= w + 5;
    f.fillRect(bx, 1135, w, 72);
  }
  f.fillStyle = COBALT;
  f.fillRect(0, H - 46, W, 46);

  if (!sharedFaces) {
  // ---------- BACK ----------
  const back = document.createElement('canvas');
  back.width = W;
  back.height = H;
  const b = back.getContext('2d')!;
  const bg = b.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#13213F');
  bg.addColorStop(1, NAVY);
  b.fillStyle = bg;
  b.fillRect(0, 0, W, H);
  const bglow = b.createRadialGradient(W / 2, H * 0.5, 20, W / 2, H * 0.5, 620);
  bglow.addColorStop(0, 'rgba(59,130,246,0.4)');
  bglow.addColorStop(1, 'rgba(59,130,246,0)');
  b.fillStyle = bglow;
  b.fillRect(0, 0, W, H);
  b.strokeStyle = 'rgba(255,255,255,0.07)';
  b.lineWidth = 2;
  for (let r = 160; r < 900; r += 120) {
    b.beginPath();
    b.arc(W / 2, H * 0.5, r, 0, Math.PI * 2);
    b.stroke();
  }
  if (logo) drawWhiteLogo(b, logo, W / 2, H * 0.5, 560);
  b.fillStyle = COBALT;
  b.fillRect(0, H - 46, W, 46);

  // ---------- STRAP ----------
  const strap = document.createElement('canvas');
  strap.width = 1400;
  strap.height = 160;
  const s = strap.getContext('2d')!;
  s.fillStyle = NAVY;
  s.fillRect(0, 0, strap.width, strap.height);
  s.fillStyle = 'rgba(255,255,255,0.92)';
  s.font = `700 64px ${FONT}`;
  s.textBaseline = 'middle';
  s.textAlign = 'left';
  s.fillText('VANCEL', 30, 84);
  s.fillStyle = '#60A5FA';
  s.fillText('•', 380, 80);
  s.fillStyle = 'rgba(255,255,255,0.6)';
  s.font = `600 44px ${FONT}`;
  s.fillText('OWN YOUR INTELLIGENCE', 450, 84);
  s.fillStyle = '#60A5FA';
  s.font = `700 64px ${FONT}`;
  s.fillText('•', 1010, 80);
  s.fillStyle = COBALT;
  s.fillRect(0, 0, strap.width, 8);
  s.fillRect(0, strap.height - 8, strap.width, 8);

  sharedFaces = { back: back.toDataURL('image/jpeg', 0.94), strap: strap.toDataURL('image/jpeg', 0.94) };
  }

  return { front: front.toDataURL('image/jpeg', 0.94), ...sharedFaces };
}
