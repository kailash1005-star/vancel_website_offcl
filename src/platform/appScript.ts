import { $, $$, clamp, ease, eo, lerp, seg } from './engine';

/*
 * Plays one app window like a screen recording, driven by its local progress
 * L (0…1). Windows describe their script with data attributes:
 *
 *   data-in="s"              fade + rise in from L = s
 *   data-in-collapse         …and take no space before that
 *   data-out="s"             fade out from L = s
 *   data-dots="a,b"          shown only while a < L < b (typing dots)
 *   data-on="s" data-cls="c" class c toggles on after L = s ("on" by default)
 *   data-type="text" data-ta data-tb [data-tc]
 *                            types text between ta and tb; before ta (and after
 *                            tc) the element shows its own text as placeholder
 *   data-clock="a,b,s0,s1"   mm:ss counting from s0 to s1 seconds over a…b
 *   data-t="name"            a cursor target
 *
 * On the window itself: data-cur="L:x:y,L:@name,…" is the pointer path (x, y in
 * window pixels, or the centre of a data-t target) and data-click="L,…" are the
 * moments the pointer presses.
 */

interface Typer {
  e: HTMLElement;
  ph: string;
  t: string;
  a: number;
  b: number;
  c: number;
  last: number;
}

const offsetIn = (el: HTMLElement, root: HTMLElement) => {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== root) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2 };
};

const mmss = (s: number) => {
  const v = Math.max(0, Math.round(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`;
};

export function bindApp(w: HTMLElement) {
  const ins = $$('[data-in]', w);
  const outs = $$('[data-out]', w);
  const dots = $$('[data-dots]', w);
  const ons = $$('[data-on]', w);
  const clocks = $$('[data-clock]', w);
  const types: Typer[] = $$('[data-type]', w).map((e) => ({
    e,
    ph: e.textContent ?? '',
    t: e.dataset.type ?? '',
    a: Number(e.dataset.ta),
    b: Number(e.dataset.tb),
    c: e.dataset.tc ? Number(e.dataset.tc) : 2,
    last: -2,
  }));
  const cur = $('.pf-cur', w) as HTMLElement | null;
  const keys = (w.dataset.cur ?? '')
    .split(',')
    .filter(Boolean)
    .map((s) => s.split(':'));
  const clicks = (w.dataset.click ?? '').split(',').filter(Boolean).map(Number);
  const pair = (s: string | undefined) => (s ?? '0,0').split(',').map(Number);

  const points = (): [number, number, number][] =>
    keys.map(([l, x, y]) => {
      if (x.startsWith('@')) {
        const t = $(`[data-t="${x.slice(1)}"]`, w) as HTMLElement | null;
        if (t && t.offsetParent) {
          const o = offsetIn(t, w);
          return [Number(l), o.x, o.y];
        }
        return [Number(l), w.offsetWidth / 2, w.offsetHeight / 2];
      }
      return [Number(l), Number(x), Number(y)];
    });

  return function play(L: number) {
    ins.forEach((e) => {
      const s = Number(e.dataset.in);
      const v = eo(seg(L, s, s + 0.08));
      e.style.opacity = String(v);
      if (e.hasAttribute('data-in-collapse')) e.style.display = L > s ? '' : 'none';
      e.style.transform = v < 1 ? `translateY(${(1 - v) * 10}px)` : '';
    });
    outs.forEach((e) => {
      const s = Number(e.dataset.out);
      const v = seg(L, s, s + 0.04);
      e.style.opacity = String(1 - v);
      e.style.visibility = v >= 1 ? 'hidden' : '';
    });
    dots.forEach((e) => {
      const [a, b] = pair(e.dataset.dots);
      e.style.display = L > a && L < b ? '' : 'none';
    });
    ons.forEach((e) => e.classList.toggle(e.dataset.cls || 'on', L > Number(e.dataset.on)));
    clocks.forEach((e) => {
      const [a, b, s0, s1] = pair(e.dataset.clock);
      e.textContent = mmss(lerp(s0, s1, seg(L, a, b)));
    });
    types.forEach((o) => {
      const n = L < o.a || L >= o.c ? -1 : Math.round(o.t.length * seg(L, o.a, o.b));
      if (n === o.last) return;
      o.last = n;
      if (n < 0) {
        o.e.textContent = o.ph;
        o.e.classList.add('pf-ph');
      } else {
        o.e.textContent = o.t.slice(0, n);
        if (n < o.t.length) o.e.insertAdjacentHTML('beforeend', '<span class="pf-caret"></span>');
        o.e.classList.remove('pf-ph');
      }
    });
    if (cur && keys.length) {
      const pts = points();
      let x = pts[0][1];
      let y = pts[0][2];
      for (let j = 0; j < pts.length - 1; j++) {
        const [l0, x0, y0] = pts[j];
        const [l1, x1, y1] = pts[j + 1];
        if (L >= l1) {
          x = x1;
          y = y1;
          continue;
        }
        if (L >= l0) {
          const u = ease(seg(L, l0, l1));
          x = lerp(x0, x1, u);
          y = lerp(y0, y1, u);
        }
        break;
      }
      cur.style.transform = `translate(${x - 2}px,${y - 2}px)`;
      cur.classList.toggle('down', clicks.some((c) => L >= c && L < c + 0.03));
      cur.style.opacity = String(clamp(seg(L, 0.06, 0.12)));
    }
  };
}
