import { useRef } from 'react';
import { ArrowUp, Check, Database, FileText, Lock, Plus, ShieldCheck } from 'lucide-react';
import { HERO } from '@/content/platform';
import { Head, Stage } from '../Stage';
import { $, $$, ease, eo, isPortrait, lerp, makeFit, seg, useScene } from '../engine';

const QUESTION = 'Which loan applications need a second review this week, and why?';
const ANSWER =
  'Nine applications need a second review. Most of them, five, have income papers that do not match the bank statements.';

const ROWS = [
  ['Income papers do not match', '5', 'Mumbai', 'R. Iyer'],
  ['Signed page missing', '2', 'Pune', 'S. Khan'],
  ['Large transfer before applying', '1', 'Delhi', 'A. Menon'],
  ['Address does not match KYC', '1', 'Chennai', 'P. Das'],
];

const STEPS = [
  { k: 0.5, text: 'Reading loan files in your document store' },
  { k: 0.54, text: 'Checking who is allowed to see them' },
  { k: 0.58, text: 'Writing the explanation log' },
];

const RECENT = ['Loan reviews this week', 'Branch audit checklist', 'Credit policy changes', 'Board pack numbers', 'KYC exceptions'];

export function HeroChapter() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, (el) => {
    const fit = makeFit(el);
    const lid = $('[data-lid]', el);
    const copy = $('[data-head]', el);
    const input = $('[data-input]', el);
    const q = $('[data-q]', el);
    const ans = $('[data-a]', el);
    const steps = $$('[data-step]', el);
    const stepsBox = $('[data-steps]', el);
    const typed = $('[data-typed]', el);
    const rows = $$('[data-row]', el);
    const bars = $$('[data-bar]', el);
    const chips = $('[data-chips]', el);
    const meta = $('[data-meta]', el);
    let lastIn = -2;
    let lastA = -1;

    return {
      layout: () => fit.measure(),
      render(p) {
        // The laptop opens and grows from under the headline to fill the stage.
        // On portrait screens it also zooms onto the conversation.
        const k = ease(seg(p, 0, 0.3));
        if (isPortrait()) fit.place(k, lerp(490, 610, k), lerp(980, 700, k));
        else fit.place(k);
        lid.style.transform = `rotateX(${lerp(16, 0, k)}deg)`;
        copy.style.opacity = String(1 - seg(p, 0.02, 0.12));
        copy.style.transform = `translateY(${-seg(p, 0, 0.25) * 80}px)`;
        copy.style.visibility = p > 0.13 ? 'hidden' : '';

        // The question types into the composer, then sends.
        const n = Math.round(QUESTION.length * seg(p, 0.3, 0.44));
        const sent = p > 0.46;
        const state = sent || n === 0 ? -1 : n;
        if (state !== lastIn) {
          lastIn = state;
          if (state < 0) {
            input.textContent = 'Ask anything about your organisation';
            input.className = 'pf-ph';
          } else {
            input.innerHTML = `${QUESTION.slice(0, n)}<span class="pf-caret"></span>`;
            input.className = '';
          }
        }
        const qa = seg(p, 0.46, 0.5);
        q.style.opacity = String(qa);
        q.style.transform = `translateY(${(1 - eo(qa)) * 14}px)`;
        ans.style.opacity = String(seg(p, 0.48, 0.52));

        steps.forEach((s, i) => {
          const at = STEPS[i].k;
          s.style.display = p > at ? '' : 'none';
          s.classList.toggle('ok', p > at + 0.05);
        });
        stepsBox.style.display = p > 0.64 ? 'none' : '';

        const a = Math.round(ANSWER.length * seg(p, 0.63, 0.72));
        if (a !== lastA) {
          lastA = a;
          typed.textContent = ANSWER.slice(0, a);
        }
        rows.forEach((r, i) => (r.style.opacity = String(seg(p, 0.7 + i * 0.025, 0.74 + i * 0.025))));
        bars.forEach((b, i) => (b.style.transform = `scaleX(${ease(seg(p, 0.74 + i * 0.025, 0.82 + i * 0.025))})`));
        chips.style.opacity = String(seg(p, 0.85, 0.89));
        meta.style.opacity = String(seg(p, 0.88, 0.92));
      },
    };
  });

  return (
    <Stage ref={ref} id="top" label="Platform overview" len="300vh" w={980} h={600} example head={<Head {...HERO} as="h1" size="lg" />}>
      {/* Laptop */}
      <div className="absolute left-[40px] top-0 w-[900px]" style={{ perspective: 2400 }}>
        <div data-lid className="relative origin-bottom rounded-t-[22px] bg-[#0d0f14] p-[10px] pb-[12px] shadow-[0_40px_80px_-40px_rgba(9,11,16,0.55)] will-change-transform">
          <div className="absolute left-1/2 top-[3px] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-white/20" aria-hidden="true" />
          <Screen />
        </div>
        <div className="relative mx-[-40px] h-[18px] rounded-b-[14px] bg-gradient-to-b from-[#d9dbe0] to-[#b4b8c0] shadow-[0_18px_30px_-18px_rgba(9,11,16,0.6)]">
          <div className="mx-auto h-[6px] w-[150px] rounded-b-[8px] bg-[#a4a8b1]" />
        </div>
      </div>
    </Stage>
  );
}

function Screen() {
  return (
    <div className="flex h-[560px] overflow-hidden rounded-[12px] bg-[#fbfbfa] text-[12px] text-ink">
      {/* Sidebar */}
      <aside className="flex w-[196px] shrink-0 flex-col border-r border-black/[0.06] bg-[#f3f3f1] p-3">
        <div className="flex items-center gap-2 px-1 pb-3">
          <img src="/assets/vancel-mark-exact.png" alt="" className="h-4 w-4 object-contain" />
          <span className="text-[12.5px] font-semibold tracking-[-0.01em]">Vancel Private AI</span>
        </div>
        <div className="mb-4 flex items-center gap-1.5 rounded-md border border-black/[0.08] bg-white px-2 py-1.5 text-[11.5px] font-medium">
          <Plus className="h-3 w-3" aria-hidden="true" /> New question
        </div>
        <p className="px-1 pb-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/40">Recent</p>
        {RECENT.map((r, i) => (
          <div key={r} className={`truncate rounded-md px-2 py-1.5 text-[11.5px] ${i === 0 ? 'bg-black/[0.06] font-medium' : 'text-ink/60'}`}>
            {r}
          </div>
        ))}
        <div className="mt-auto flex items-center gap-2 rounded-md px-1 pt-3">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-[9px] font-semibold text-white">RI</span>
          <span className="leading-tight">
            <span className="block text-[11px] font-medium">Ritu Iyer</span>
            <span className="block text-[10px] text-ink/45">Risk team</span>
          </span>
        </div>
      </aside>

      {/* Conversation */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-black/[0.06] px-5 py-2.5">
          <span className="text-[12.5px] font-semibold">Loan reviews this week</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-verified/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700">
            <Lock className="h-3 w-3" aria-hidden="true" /> Runs inside your network
          </span>
        </header>

        <div className="flex-1 space-y-3 overflow-hidden px-6 py-4">
          <div data-q className="ml-auto w-fit max-w-[70%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-[12px] text-white opacity-0">
            {QUESTION}
          </div>

          <div data-a className="opacity-0">
            <div className="mb-2 flex items-center gap-2">
              <img src="/assets/vancel-mark-exact.png" alt="" className="h-4 w-4 object-contain" />
              <span className="text-[11px] font-semibold">Vancel</span>
            </div>
            <div data-steps className="space-y-1.5 pl-6">
              {STEPS.map((s) => (
                <div key={s.text} data-step className="pf-step flex items-center gap-2 text-[11.5px] text-ink/55" style={{ display: 'none' }}>
                  <span className="pf-step-ic relative grid h-3.5 w-3.5 place-items-center">
                    <span className="pf-spin absolute inset-0 rounded-full border-[1.5px] border-cobalt/25 border-t-cobalt" />
                    <Check className="pf-tick h-3.5 w-3.5 text-emerald-verified" aria-hidden="true" />
                  </span>
                  {s.text}
                </div>
              ))}
            </div>
            <p data-typed className="min-h-[18px] pl-6 text-[13px] leading-[1.55]" />

            <div className="mt-3 pl-6">
              <table className="w-full max-w-[560px] border-collapse text-left text-[11px]">
                <thead>
                  <tr data-row className="border-b border-black/[0.08] text-ink/45 opacity-0">
                    <th className="py-1.5 pr-3 font-medium">Reason</th>
                    <th className="py-1.5 pr-3 font-medium">Files</th>
                    <th className="w-[120px] py-1.5 pr-3 font-medium" aria-label="Share" />
                    <th className="py-1.5 pr-3 font-medium">Branch</th>
                    <th className="py-1.5 font-medium">Reviewer</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((r) => (
                    <tr key={r[0]} data-row className="border-b border-black/[0.05] opacity-0">
                      <td className="py-1.5 pr-3">{r[0]}</td>
                      <td className="py-1.5 pr-3 tabular-nums">{r[1]}</td>
                      <td className="py-1.5 pr-3">
                        <span data-bar className="block h-[5px] origin-left rounded-full bg-cobalt" style={{ width: `${(Number(r[1]) / 5) * 100}%`, transform: 'scaleX(0)' }} />
                      </td>
                      <td className="py-1.5 pr-3 text-ink/65">{r[2]}</td>
                      <td className="py-1.5 text-ink/65">{r[3]}</td>
                    </tr>
                  ))}
                  <tr data-row className="font-semibold opacity-0">
                    <td className="py-1.5 pr-3">Total</td>
                    <td className="py-1.5 pr-3 tabular-nums">9</td>
                    <td colSpan={3} />
                  </tr>
                </tbody>
              </table>
              <div data-chips className="mt-3 flex gap-2 opacity-0">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-black/[0.08] bg-white px-2 py-1 text-[10.5px] text-ink/70">
                  <FileText className="h-3 w-3 text-cobalt" aria-hidden="true" /> Loan files · document store
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-black/[0.08] bg-white px-2 py-1 text-[10.5px] text-ink/70">
                  <Database className="h-3 w-3 text-cobalt" aria-hidden="true" /> Core banking · read only
                </span>
              </div>
              <p data-meta className="mt-2.5 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink/40 opacity-0">
                <ShieldCheck className="h-3 w-3 text-emerald-verified" aria-hidden="true" />
                Answered in your data centre · nothing left the building
              </p>
            </div>
          </div>
        </div>

        {/* Composer */}
        <div className="mx-5 mb-4 flex items-center gap-2 rounded-xl border border-black/[0.1] bg-white px-3.5 py-2.5 shadow-[0_6px_20px_-12px_rgba(9,11,16,0.25)]">
          <span data-input className="pf-ph min-w-0 flex-1 truncate text-[12px]">
            Ask anything about your organisation
          </span>
          <span className="grid h-6 w-6 place-items-center rounded-md bg-ink text-white">
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  );
}
