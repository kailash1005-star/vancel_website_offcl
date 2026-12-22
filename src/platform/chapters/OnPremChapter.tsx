import { useRef, useState } from 'react';
import { Cloud, Hash, Inbox, Mail, Phone, Send, Wifi, WifiOff } from 'lucide-react';
import SmoothTab from '@/components/kokonutui/smooth-tab';
import { ONPREM } from '@/content/platform';
import { Head, Stage } from '../Stage';
import { $, $$, clamp, ease, makeFit, placeWithPan, prefersReducedMotion, seg, useScene } from '../engine';

/*
 * A question travels from your team to the servers inside your building and
 * the answer comes back. Nothing crosses the firewall. The switch takes the
 * internet away (air-gapped) and everything inside keeps working.
 */

const FLOW = 'M 392 452 C 470 452, 520 372, 612 372';

const UNITS = [
  { on: 0.1, title: 'Private models', sub: 'Run here, not in a public cloud' },
  { on: 0.16, title: 'Orchestration and pipelines', sub: 'Inside your infrastructure' },
  { on: 0.22, title: 'Governed warehouse', sub: 'Your data, cleaned and labelled' },
];

export function OnPremChapter() {
  const ref = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<'on' | 'off'>('on');

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const flow = $<SVGPathElement>('[data-flow]', el);
    const q = $('[data-bq]', el);
    const a = $('[data-ba]', el);
    const calls = $$('[data-c]', el);
    const units = $$('[data-unit]', el);
    const zero = $('[data-zero]', el);
    const dots = $$('[data-bdot]', el);
    let len = 1;
    const at = (f: number) => flow.getPointAtLength(len * clamp(f));

    return {
      always: true,
      layout() {
        fit.measure();
        len = flow.getTotalLength();
      },
      render(p, now) {
        placeWithPan(fit, fit.collapse(p), p, 1300);
        units.forEach((u) => u.classList.toggle('on', p > Number(u.dataset.unit)));
        const pq = at(ease(seg(p, 0.2, 0.38)));
        q.style.transform = `translate(${pq.x - q.offsetWidth / 2}px,${pq.y - q.offsetHeight - 12}px)`;
        q.style.opacity = String(seg(p, 0.16, 0.2) * (1 - seg(p, 0.38, 0.42)));
        const pa = at(1 - ease(seg(p, 0.46, 0.64)));
        a.style.transform = `translate(${pa.x - a.offsetWidth / 2}px,${pa.y - a.offsetHeight - 12}px)`;
        a.style.opacity = String(seg(p, 0.44, 0.48) * (1 - seg(p, 0.7, 0.74)));
        calls.forEach((c) => (c.style.opacity = String(seg(p, Number(c.dataset.c), Number(c.dataset.c) + 0.06))));
        zero.style.opacity = String(seg(p, 0.7, 0.78));

        const t = prefersReducedMotion() ? 0 : now / 1000;
        const live = p > 0.72;
        dots.forEach((d, i) => {
          const run = t * 0.3 + i / 3;
          const f = run % 1;
          const back = Math.floor(run) % 2 === 1;
          const pt = at(back ? 1 - f : f);
          d.style.transform = `translate(${pt.x - 4}px,${pt.y - 4}px)`;
          d.style.opacity = live ? String(Math.min(1, f * 6, (1 - f) * 6)) : '0';
          d.classList.toggle('back', back);
        });
      },
    };
  });

  const off = mode === 'off';

  return (
    <Stage
      ref={ref}
      id="on-premise"
      label="On-premise AI"
      len="340vh"
      w={1300}
      h={760}
      bottom={84}
      example
      head={<Head {...ONPREM} />}
      overlay={
        <div className="absolute bottom-6 left-1/2 z-[5] w-[300px] -translate-x-1/2">
          <SmoothTab
            hidePanels
            label="Internet connection"
            value={mode}
            onChange={(id) => setMode(id === 'off' ? 'off' : 'on')}
            items={[
              { id: 'on', title: 'Internet on', icon: Wifi },
              { id: 'off', title: 'Internet off', icon: WifiOff },
            ]}
            activeColor="bg-ink"
            activeTextColor="text-white"
            className="max-w-none"
          />
        </div>
      }
    >
      <div className={`pf-bd absolute inset-0 ${off ? 'off' : ''}`}>
        <svg className="absolute inset-0" width="1300" height="760" viewBox="0 0 1300 760" aria-hidden="true">
          {/* Building */}
          <rect x="40" y="40" width="900" height="660" rx="18" fill="rgba(255,255,255,0.7)" stroke="rgba(9,11,16,0.14)" />
          <path d="M40 690 H940" stroke="rgba(9,11,16,0.14)" />
          {/* Firewall */}
          <line x1="940" y1="70" x2="940" y2="680" stroke="rgba(9,11,16,0.55)" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
          {/* Link to the internet */}
          <path className="pf-bd-link" d="M 860 330 H 1074" stroke="rgba(9,11,16,0.55)" strokeWidth="2" fill="none" />
          <circle className="pf-bd-gate" cx="998" cy="330" r="9" fill="#fff" stroke="rgba(9,11,16,0.55)" strokeWidth="2" />
          <path className="pf-bd-x" d="M 993 325 L 1003 335 M 1003 325 L 993 335" stroke="#e5484d" strokeWidth="2" strokeLinecap="round" />
          {/* Flow inside the building */}
          <path data-flow d={FLOW} stroke="rgba(37,99,235,0.55)" strokeWidth="2" strokeDasharray="4 6" fill="none" />
        </svg>

        <p className="absolute left-[70px] top-[62px] font-mono text-[12px] uppercase tracking-[0.2em] text-ink/45">Your organisation</p>
        <p className="absolute left-[952px] top-[600px] font-mono text-[11px] uppercase tracking-[0.18em] text-ink/45">Firewall</p>

        {/* Team devices */}
        <div className="absolute left-[92px] top-[350px] w-[300px]">
          <div className="flex items-end gap-4">
            <div className="h-[132px] w-[210px] rounded-[10px] border-[5px] border-ink bg-white p-3">
              <span className="mb-2 block h-2 w-24 rounded bg-ink/80" />
              <span className="mb-1.5 block h-1.5 w-36 rounded bg-ink/15" />
              <span className="mb-1.5 block h-1.5 w-28 rounded bg-ink/15" />
              <span className="block h-1.5 w-32 rounded bg-ink/15" />
            </div>
            <div className="h-[120px] w-[62px] rounded-[12px] border-[4px] border-ink bg-white p-1.5">
              <span className="mb-1 block h-1.5 w-full rounded bg-emerald-verified/50" />
              <span className="mb-1 block h-1.5 w-3/4 rounded bg-ink/15" />
            </div>
          </div>
          <div className="mx-[-14px] mt-0 h-2 w-[238px] rounded-b-lg bg-ink/80" />
          <p className="mt-4 text-[14px] leading-snug text-ink/60">Your team asks from the tools they already use</p>
          <div className="mt-2 flex gap-1.5">
            {[Hash, Mail, Send, Phone, Inbox].map((I, i) => (
              <span key={i} className="grid h-7 w-7 place-items-center rounded-lg bg-ink/[0.06] text-ink/60"><I className="h-3.5 w-3.5" aria-hidden="true" /></span>
            ))}
          </div>
        </div>

        {/* Server rack */}
        <div className="absolute left-[612px] top-[120px] w-[248px] rounded-2xl bg-[#0d0f14] p-3.5 text-white shadow-[0_40px_70px_-40px_rgba(9,11,16,0.8)]" style={{ height: 520 }}>
          <p className="mb-3 px-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">Server room</p>
          {UNITS.map((u) => (
            <div key={u.title} data-unit={u.on} className="pf-unit mb-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
              <p className="flex items-center gap-2 text-[14px] font-semibold">
                <span className="pf-led h-2 w-2 rounded-full bg-white/20" />
                {u.title}
              </p>
              <p className="mt-1 pl-4 text-[12px] text-white/55">{u.sub}</p>
              <div className="mt-2.5 flex gap-1 pl-4">
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} className="pf-blink h-1 w-3 rounded-sm bg-white/10" style={{ animationDelay: `${i * 0.17}s` }} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Internet */}
        <div className="pf-bd-cloud absolute left-[1076px] top-[282px] flex w-[200px] flex-col items-center text-center">
          <Cloud className="h-20 w-20 text-ink/35" strokeWidth={1.2} aria-hidden="true" />
          <p className="text-[13px] font-semibold text-ink/70">Internet</p>
          <p className="mt-6 text-[13px] font-medium text-ink/70">Public AI services</p>
          <p className="text-[12.5px] text-ink/45">{off ? 'Not connected' : 'Get nothing from you'}</p>
        </div>

        {/* Callouts */}
        <p data-c="0.14" className="absolute left-[92px] top-[290px] flex items-center gap-2 text-[14px] font-medium" style={{ opacity: 0 }}>
          <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-[11px] text-white">1</span> You ask a question
        </p>
        <p data-c="0.4" className="absolute left-[430px] top-[150px] flex w-[170px] items-start gap-2 text-[14px] font-medium leading-snug" style={{ opacity: 0 }}>
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-[11px] text-white">2</span> The model in your building finds the answer
        </p>
        <p data-c="0.62" className="absolute left-[880px] top-[372px] flex w-[200px] items-start gap-2 pl-[70px] text-[13.5px] font-medium leading-snug" style={{ opacity: 0 }}>
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-[11px] text-white">3</span>
          {off ? 'Internet unplugged. Everything inside still works.' : 'Nothing is sent outside'}
        </p>
        <div data-zero className="absolute left-[970px] top-[470px] w-[300px]" style={{ opacity: 0 }}>
          <p className="text-[44px] font-semibold leading-none tracking-[-0.03em]">Nothing</p>
          <p className="mt-2 text-[14px] leading-snug text-ink/60">leaves your infrastructure: no files, emails or records go to an outside AI service.</p>
        </div>

        {[0, 1, 2].map((i) => (
          <i key={i} data-bdot className="pf-bdot" style={{ opacity: 0 }} aria-hidden="true" />
        ))}

        {/* Travelling question and answer */}
        <span data-bq className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-[13px] text-white shadow-lg" style={{ opacity: 0 }}>
          Which loan files need a second review?
        </span>
        <span data-ba className="absolute left-0 top-0 whitespace-nowrap rounded-full border border-cobalt/30 bg-white px-3.5 py-1.5 text-[13px] text-ink shadow-lg" style={{ opacity: 0 }}>
          Nine. Most have income papers that do not match.
        </span>
      </div>
    </Stage>
  );
}
