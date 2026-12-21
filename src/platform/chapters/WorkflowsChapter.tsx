import { useRef } from 'react';
import { WORKFLOWS } from '@/content/platform';
import { Head, Stage } from '../Stage';
import { bindApp } from '../appScript';
import { $$, clamp, ease, isPortrait, lerp, makeFit, prefersReducedMotion, seg, useScene } from '../engine';
import { ChatWindow, EmailWindow, OutlookWindow, PhoneCallWindow, WhatsAppWindow } from './AppWindows';
import { DOCK } from './dock';

/** On portrait screens the stage zooms onto where each app's action happens: [x, width]. */
const FOCUS: [number, number][] = [
  [790, 860],
  [860, 760],
  [650, 400],
  [650, 400],
  [760, 900],
];

export function WorkflowsChapter() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const wins = $$('[data-app]', el);
    const players = wins.map(bindApp);
    const dock = $$<HTMLButtonElement>('[data-dock] button', el);
    const N = wins.length;
    let cur = -1;

    const go = (e: Event) => {
      const i = Number((e.currentTarget as HTMLButtonElement).dataset.go);
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      // Land in the middle of that app's recording.
      window.scrollTo({
        top: window.scrollY + r.top + span * (0.06 + (0.94 * (i + 0.6)) / N),
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    };
    dock.forEach((b) => b.addEventListener('click', go));

    return {
      dispose: () => dock.forEach((b) => b.removeEventListener('click', go)),
      layout: () => fit.measure(),
      render(p) {
        const k = fit.collapse(p);
        const f = seg(p, 0.06, 1) * N;
        const idx = Math.min(N - 1, Math.floor(f));
        if (isPortrait()) {
          const q = clamp(f - 0.5, 0, N - 1);
          const i0 = Math.floor(q);
          const i1 = Math.min(N - 1, i0 + 1);
          const u = ease(q - i0);
          fit.place(k, lerp(FOCUS[i0][0], FOCUS[i1][0], u), lerp(FOCUS[i0][1], FOCUS[i1][1], u));
        } else fit.place(k);

        wins.forEach((w, i) => {
          const d = f - (i + 0.5);
          const ad = Math.abs(d);
          const vis = i === 0 && d < 0 ? 1 : i === N - 1 && d > 0 ? 1 : 1 - seg(ad, 0.38, 0.5);
          w.style.opacity = String(vis);
          w.style.transform = `translateY(${(1 - vis) * (d > 0 ? -40 : 60)}px) scale(${lerp(0.94, 1, vis)})`;
          w.style.visibility = vis < 0.01 ? 'hidden' : '';
          if (vis >= 0.01) players[i](clamp(f - i));
        });

        if (idx !== cur) {
          cur = idx;
          dock.forEach((b, i) => {
            b.classList.toggle('on', i === idx);
            b.setAttribute('aria-selected', i === idx ? 'true' : 'false');
          });
        }
      },
    };
  });

  return (
    <Stage
      ref={ref}
      id="workflows"
      label="Works where your team works"
      len="680vh"
      w={1300}
      h={740}
      bottom={112}
      example
      head={<Head {...WORKFLOWS} />}
      overlay={
        <div data-dock role="tablist" aria-label="Apps" className="absolute bottom-6 left-1/2 z-[5] flex -translate-x-1/2 gap-3 rounded-2xl border border-black/[0.06] bg-white/80 p-2.5 shadow-[0_20px_40px_-24px_rgba(9,11,16,0.4)] backdrop-blur-md">
          {DOCK.map(({ id, label, tint, Icon }, i) => (
            <button key={id} type="button" role="tab" data-go={i} aria-selected={i === 0} className="pf-dock group flex w-[62px] flex-col items-center gap-1">
              <span className={`grid h-11 w-11 place-items-center rounded-xl text-white ${tint}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-[10.5px] font-medium text-ink/55">{label}</span>
            </button>
          ))}
        </div>
      }
    >
      <ChatWindow />
      <OutlookWindow />
      <WhatsAppWindow />
      <PhoneCallWindow />
      <EmailWindow />
    </Stage>
  );
}
