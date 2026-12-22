import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ArrowRight, Mail, RotateCcw } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { CONTACT_COPY } from '@/content/contact';

gsap.registerPlugin(SplitText);

const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
const ENDPOINT = 'https://api.web3forms.com/submit';

type Stage = 'form' | 'sending' | 'sent';
type Fields = { company: string; email: string; role: string; interest: string; message: string };
type Errors = Partial<Record<keyof Fields | 'consent', string>>;

const EMPTY: Fields = { company: '', email: '', role: '', interest: '', message: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(f: Fields, consent: boolean): Errors {
  const e: Errors = {};
  if (f.company.trim().length < 2) e.company = 'Which organisation are you with?';
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Please enter a valid work email.';
  if (f.message.trim().length < 10) e.message = 'A sentence or two helps us prepare.';
  if (!consent) e.consent = 'Please confirm so we can reply.';
  return e;
}

async function send(f: Fields): Promise<boolean> {
  if (!ACCESS_KEY) return false;
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        subject: `New Vancel enquiry from ${f.company.trim()}`,
        from_name: 'Vancel website',
        company: f.company.trim(),
        email: f.email.trim(),
        role: f.role.trim() || '—',
        interest: f.interest || 'Not specified',
        message: f.message.trim(),
        botcheck: false,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: boolean };
    return res.ok && Boolean(data.success);
  } catch {
    return false;
  }
}

/** The Vancel mark, drawn so it can sit on the seal and the mailbox in any colour. */
function Mark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 92" className={className} aria-hidden="true">
      <path d="M22 24 L50 70 L78 24" fill="none" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22" cy="22" r="19" fill="currentColor" />
      <circle cx="78" cy="22" r="19" fill="currentColor" />
      <circle cx="50" cy="72" r="17" fill="currentColor" />
    </svg>
  );
}

/* /contact: write a note on Vancel stationery; on send it folds into an envelope, is sealed with
   the Vancel mark and flies into a secure mailbox. Sent through Web3Forms. */
export function ContactPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const letterInnerRef = useRef<HTMLFormElement>(null);
  const envRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const sealRingRef = useRef<HTMLSpanElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const doorRef = useRef<HTMLDivElement>(null);
  const ledRef = useRef<HTMLSpanElement>(null);
  const flagRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  const foldRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  const reducedMotion = useReducedMotion();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [stage, setStage] = useState<Stage>('form');
  const [failed, setFailed] = useState(false);
  const [sentTo, setSentTo] = useState('');
  const [toast, setToast] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Page entrance
  useLayoutEffect(() => {
    if (reducedMotion || !headingRef.current) return;
    const ctx = gsap.context(() => {
      const split = SplitText.create(headingRef.current!, { type: 'words', mask: 'words' });
      gsap
        .timeline({ delay: 0.1, defaults: { ease: 'expo.out' } })
        .from(split.words, { yPercent: 110, duration: 1.05, stagger: 0.06 })
        .from('.ct-fade', { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.3)
        .from(letterRef.current, { y: 50, rotateX: 8, autoAlpha: 0, duration: 1.2, transformPerspective: 1200 }, 0.2);
      return () => split.revert();
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  // Hide the toast after a while
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(false), 4800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const set = (k: keyof Fields) => (v: string) => {
    const next = { ...fields, [k]: v };
    setFields(next);
    if (touched) setErrors(validate(next, consent));
  };


  /* ---- the envelope animation -------------------------------------------------------------- */

  /**
   * Phase 1, a real letter fold. The card turns into a sheet of paper, the top third folds down,
   * the bottom third folds up, the folded letter glides to the envelope and slides into it, the
   * flap closes and the Vancel seal stamps it shut.
   */
  const foldIntoEnvelope = () => {
    const card = letterRef.current!;
    const fold = foldRef.current!;
    const [top, mid, bot] = panelRefs.current;
    const w = card.offsetWidth;
    const h = card.offsetHeight;

    // The envelope waits at its spot; the paper stand-in sits exactly over the card.
    gsap.set(envRef.current, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 0.94, rotate: 0, opacity: 0 });
    gsap.set(paperRef.current, { yPercent: -62, opacity: 0 });
    gsap.set(flapRef.current, { rotateX: 180 });
    gsap.set(sealRef.current, { scale: 0, opacity: 0 });
    gsap.set(sealRingRef.current, { scale: 0.6, opacity: 0 });
    gsap.set(fold, { display: 'block', width: w, height: h, x: 0, y: 0, scale: 1, rotate: 0, opacity: 0, transformOrigin: '50% 50%' });
    gsap.set(top, { rotateX: 0, z: 0, transformOrigin: '50% 100%' });
    gsap.set(mid, { z: 0 });
    gsap.set(bot, { rotateX: 0, z: 0, transformOrigin: '50% 0%' });

    // Where the folded letter has to land: the paper inside the envelope.
    const stage = stageRef.current!.getBoundingClientRect();
    gsap.set(envRef.current, { opacity: 1 });
    const target = paperRef.current!.getBoundingClientRect();
    gsap.set(envRef.current, { opacity: 0 });
    const foldedCentreX = w / 2;
    const foldedCentreY = h / 2; // the middle third stays put, so the folded sheet is centred
    const scale = (target.width / w) * 1.02;
    const dx = target.left - stage.left + target.width / 2 - foldedCentreX;
    const dy = target.top - stage.top + target.height / 2 - foldedCentreY;

    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    tl
      // the card becomes a sheet of paper
      .to(card, { opacity: 0, scale: 0.985, duration: 0.3, ease: 'power1.out' }, 0)
      .to(fold, { opacity: 1, duration: 0.3, ease: 'power1.out' }, 0.05)
      // top third folds down, then the bottom third folds up over it
      .to(top, { rotateX: -178, z: 2, duration: 0.6, ease: 'power2.inOut' }, 0.3)
      .to(bot, { rotateX: 178, z: 4, duration: 0.6, ease: 'power2.inOut' }, 0.72)
      // a small settle, as paper does
      .to(fold, { y: 6, duration: 0.18, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 1.3)
      // the envelope appears; the folded letter glides over and lines up with its opening
      .to(envRef.current, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.4)' }, 1.3)
      .to(fold, { x: dx, y: dy, scale, rotate: -2, duration: 0.7, ease: 'power3.inOut' }, 1.5)
      .to(fold, { rotate: 0, duration: 0.2 }, 2.1)
      // hand over to the paper inside the envelope, which slides down into the pocket
      .set(paperRef.current, { opacity: 1 }, 2.2)
      .to(fold, { opacity: 0, duration: 0.12 }, 2.2)
      .set(fold, { display: 'none' }, 2.32)
      .to(paperRef.current, { yPercent: 6, duration: 0.5, ease: 'power2.inOut' }, 2.3)
      // flap closes
      .to(flapRef.current, { rotateX: 0, duration: 0.5, ease: 'power2.inOut' }, 2.72)
      // the Vancel seal stamps it shut, with a pulse of light and a little bounce
      .to(sealRef.current, { scale: 1, opacity: 1, duration: 0.42, ease: 'back.out(2.4)' }, 3.12)
      .to(sealRingRef.current, { scale: 2.4, opacity: 0.9, duration: 0.01 }, 3.2)
      .to(sealRingRef.current, { scale: 3.4, opacity: 0, duration: 0.7, ease: 'power2.out' }, 3.21)
      .to(envRef.current, { y: -8, duration: 0.22, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 3.12);
    return tl;
  };

  /** Phase 2: the secure mailbox arrives, the envelope flies in, the door shuts, the light turns green. */
  const flyToMailbox = () => {
    const tl = gsap.timeline();
    gsap.set(boxRef.current, { x: 70, opacity: 0 });
    gsap.set(doorRef.current, { rotateX: 0 });
    gsap.set(flagRef.current, { rotate: -90 });
    tl.to(boxRef.current, { x: 0, opacity: 1, duration: 0.55, ease: 'power3.out' })
      .to(doorRef.current, { rotateX: -108, duration: 0.45, ease: 'power2.out' }, 0.25)
      .add(() => {
        const env = envRef.current!.getBoundingClientRect();
        const door = doorRef.current!.getBoundingClientRect();
        const dx = door.left + door.width / 2 - (env.left + env.width / 2);
        const dy = door.top + door.height * 0.7 - (env.top + env.height / 2);
        gsap.to(envRef.current, {
          keyframes: [
            { x: dx * 0.45, y: dy - 120, rotate: -10, scale: 0.72, duration: 0.42, ease: 'power2.out' },
            { x: dx, y: dy, rotate: 6, scale: 0.32, duration: 0.4, ease: 'power2.in' },
            { scale: 0.12, opacity: 0, duration: 0.2, ease: 'power1.in' },
          ],
        });
      }, 0.55)
      .to(doorRef.current, { rotateX: 0, duration: 0.4, ease: 'back.in(1.2)' }, 1.62)
      // lock "click": light turns green, flag pops up, the box gives a little nudge
      .to(ledRef.current, { backgroundColor: '#34D399', boxShadow: '0 0 14px 3px rgba(52,211,153,0.8)', duration: 0.2 }, 2.02)
      .to(flagRef.current, { rotate: 0, duration: 0.5, ease: 'back.out(2.2)' }, 2.05)
      .to(boxRef.current, { x: 4, duration: 0.06, yoyo: true, repeat: 3, ease: 'power1.inOut' }, 2.02);
    return tl;
  };

  const showSent = (email: string) => {
    setSentTo(email);
    setStage('sent');
    setToast(true);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (stage !== 'form') return;
    setTouched(true);
    const errs = validate(fields, consent);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`ct-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    if ((e.currentTarget.elements.namedItem('botcheck') as HTMLInputElement | null)?.checked) return;

    setFailed(false);
    const email = fields.email.trim();
    const sending = send(fields);

    if (reducedMotion) {
      setStage('sending');
      if (await sending) {
        setFields(EMPTY);
        setConsent(false);
        setTouched(false);
        showSent(email);
      } else {
        setStage('form');
        setFailed(true);
      }
      return;
    }

    // Bring the animation into view first (on phones you are at the bottom of a long form).
    const stageTop = stageRef.current!.getBoundingClientRect().top;
    if (stageTop < 60 || stageTop > window.innerHeight * 0.35) {
      window.scrollTo({ top: stageTop + window.scrollY - 96, behavior: 'smooth' });
      await new Promise((r) => setTimeout(r, 550));
    }
    setStage('sending');
    const fold = foldIntoEnvelope();
    // Wait for both the fold and the network; then fly in, or unfold back on failure.
    const [ok] = await Promise.all([sending, fold.then(() => undefined)]);
    if (!ok) {
      gsap.to(envRef.current, { opacity: 0, scale: 0.9, duration: 0.3 });
      await new Promise<void>((resolve) => {
        fold.eventCallback('onReverseComplete', () => resolve());
        fold.timeScale(1.6).reverse();
      });
      gsap.set(foldRef.current, { display: 'none' });
      gsap.set(letterRef.current, { clearProps: 'transform,opacity' });
      gsap.set(letterInnerRef.current, { clearProps: 'opacity' });
      setStage('form');
      setFailed(true);
      return;
    }
    await flyToMailbox();
    setFields(EMPTY);
    setConsent(false);
    setTouched(false);
    showSent(email);
  };

  // The confirmation card rises in once the stage switches to "sent"
  useLayoutEffect(() => {
    if (stage !== 'sent' || !sentRef.current) return;
    if (reducedMotion) return;
    gsap.fromTo(sentRef.current, { y: 30, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out' });
  }, [stage, reducedMotion]);

  /** Write another: the mailbox opens and a fresh sheet slides back out. */
  const writeAnother = () => {
    setToast(false);
    setStage('form');
    requestAnimationFrame(() => {
      gsap.set(letterInnerRef.current, { clearProps: 'opacity' });
      if (reducedMotion) {
        gsap.set(letterRef.current, { clearProps: 'transform,opacity' });
        return;
      }
      const tl = gsap.timeline();
      tl.to(doorRef.current, { rotateX: -108, duration: 0.35, ease: 'power2.out' })
        .fromTo(
          letterRef.current,
          { x: 140, y: 120, scale: 0.4, rotateX: 0, scaleX: 1, scaleY: 1, opacity: 0, rotate: 8 },
          { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, duration: 0.8, ease: 'expo.out', clearProps: 'transform' },
          0.2
        )
        .to(boxRef.current, { x: 70, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0.45)
        .set(ledRef.current, { clearProps: 'backgroundColor,boxShadow' });
    });
  };

  const sending = stage === 'sending';

  return (
    <div ref={rootRef} className="bg-[#05070B] text-white">
      <Navbar variant="page" />

      {/* Delivery notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed left-1/2 top-24 z-[60] w-[min(92vw,380px)] -translate-x-1/2 transition-all duration-500 ease-expo ${
          toast ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-4 opacity-0'
        }`}
      >
        <div className="flex items-center gap-3 rounded-2xl border border-white/12 bg-[#0B1120]/85 p-3 pr-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cobalt text-white">
            <Mail className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{CONTACT_COPY.toast.title}</p>
            <p className="truncate text-xs text-slate-400">{CONTACT_COPY.toast.body}</p>
          </div>
        </div>
      </div>

      <main className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_12%_0%,rgba(37,99,235,0.3),transparent_70%),radial-gradient(ellipse_45%_40%_at_85%_75%,rgba(37,99,235,0.16),transparent_70%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.07)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_70%_60%_at_30%_30%,#000,transparent)]" />

        <div className="relative mx-auto grid max-w-[1200px] items-start gap-14 px-6 pb-28 pt-36 md:pt-44 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          {/* Left: pitch + what happens next */}
          <div className="lg:sticky lg:top-32">
            <p className="ct-fade mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-cobalt-soft">{CONTACT_COPY.eyebrow}</p>
            <h1 ref={headingRef} className="text-balance text-[clamp(2.3rem,4.4vw,3.7rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
              {CONTACT_COPY.heading}
            </h1>
            <p className="ct-fade mt-6 max-w-[46ch] text-base leading-relaxed text-slate-300 md:text-lg">{CONTACT_COPY.intro}</p>
            <ol className="relative mt-12 space-y-8 before:absolute before:bottom-3 before:left-[17px] before:top-3 before:w-px before:bg-gradient-to-b before:from-cobalt/60 before:to-transparent">
              {CONTACT_COPY.next.map((step, i) => (
                <li key={step.title} className="ct-fade relative flex gap-5">
                  <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-[#0B1120] font-mono text-xs text-cobalt-soft">
                    0{i + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-white">{step.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Right: the stage (letter, envelope, mailbox) */}
          <div ref={stageRef} className="relative" style={{ perspective: 1400 }}>
            {/* The enquiry card */}
            <div
              ref={letterRef}
              className={`ct-card relative rounded-[28px] border border-white/10 bg-white/[0.035] p-6 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.8)] backdrop-blur-xl will-change-transform sm:p-9 ${
                stage === 'sent' ? 'invisible' : ''
              }`}
            >
              <form ref={letterInnerRef} noValidate onSubmit={onSubmit} className="space-y-5">
                {/* Honeypot: hidden from people, irresistible to bots */}
                <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="ct-company" label="Company" value={fields.company} onChange={set('company')} error={errors.company} autoComplete="organization" />
                  <Field id="ct-email" label="Work email" type="email" value={fields.email} onChange={set('email')} error={errors.email} autoComplete="email" />
                </div>
                <Field id="ct-role" label="Role" optional value={fields.role} onChange={set('role')} autoComplete="organization-title" />

                <fieldset>
                  <legend className="mb-2.5 text-sm font-medium text-slate-200">What do you need?</legend>
                  <div className="flex flex-wrap gap-2">
                    {CONTACT_COPY.interests.map((opt) => {
                      const on = fields.interest === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={on}
                          onClick={() => set('interest')(on ? '' : opt)}
                          className={`rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-soft ${
                            on
                              ? 'border-cobalt bg-cobalt text-white shadow-[0_8px_24px_-8px_rgba(37,99,235,0.7)]'
                              : 'border-white/15 bg-white/[0.04] text-slate-300 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <Field id="ct-message" label="How can we help?" multiline value={fields.message} onChange={set('message')} error={errors.message} />

                <div>
                  <label htmlFor="ct-consent" className="flex cursor-pointer items-start gap-3 text-sm text-slate-300">
                    <input
                      id="ct-consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => {
                        setConsent(e.target.checked);
                        if (touched) setErrors(validate(fields, e.target.checked));
                      }}
                      aria-invalid={Boolean(errors.consent)}
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-white/30 bg-transparent accent-[#2563EB]"
                    />
                    <span>{CONTACT_COPY.consent}</span>
                  </label>
                  {errors.consent && <p className="mt-1.5 text-xs text-rose-300">{errors.consent}</p>}
                </div>

                {failed && (
                  <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    <RotateCcw className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{CONTACT_COPY.error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="group relative inline-flex h-[52px] w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-white px-7 text-[15px] font-semibold text-[#0B1020] shadow-[0_10px_40px_-12px_rgba(96,165,250,0.65)] transition-[transform,box-shadow,opacity] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_50px_-12px_rgba(96,165,250,0.85)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-soft focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070B] disabled:cursor-wait disabled:opacity-80 sm:w-auto"
                >
                  {failed ? 'Try again' : 'Send enquiry'}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </button>
              </form>
            </div>

            {/* Paper stand-in for the fold: three panels that fold in thirds like a real letter */}
            <div
              ref={foldRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 hidden"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {(['top', 'mid', 'bot'] as const).map((part, i) => (
                <div
                  key={part}
                  ref={(el) => {
                    panelRefs.current[i] = el;
                  }}
                  className="absolute inset-x-0"
                  style={{ top: `${(i * 100) / 3}%`, height: `${100 / 3}%`, transformStyle: 'preserve-3d' }}
                >
                  {/* front of the sheet */}
                  <div
                    className={`absolute inset-0 border-x border-slate-200 bg-gradient-to-b from-white to-[#F1F5FA] [backface-visibility:hidden] ${
                      i === 0 ? 'rounded-t-[22px] border-t' : i === 2 ? 'rounded-b-[22px] border-b' : ''
                    }`}
                  >
                    <div className="space-y-3 px-[9%] pt-[9%]">
                      <span className="block h-2 w-2/5 rounded bg-slate-200" />
                      <span className="block h-2 w-4/5 rounded bg-slate-100" />
                      <span className="block h-2 w-3/5 rounded bg-slate-100" />
                    </div>
                    {i < 2 && <span className="absolute inset-x-0 bottom-0 h-px bg-slate-200/80" />}
                  </div>
                  {/* back of the sheet (seen while folding over) */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-b from-[#E3E9F2] to-[#D5DEEB] [backface-visibility:hidden] [transform:rotateX(180deg)] ${
                      i === 0 ? 'rounded-t-[22px]' : i === 2 ? 'rounded-b-[22px]' : ''
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Animation layer: envelope + secure mailbox */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div
                ref={envRef}
                className="absolute left-1/2 top-[28%] aspect-[300/190] w-[min(300px,74vw)] opacity-0 lg:left-[42%]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* back */}
                <div className="absolute inset-0 rounded-[14px] bg-gradient-to-b from-[#E4EAF4] to-[#D3DCEA] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]" />
                {/* the folded note */}
                <div ref={paperRef} className="absolute inset-x-[7%] top-0 h-[88%] rounded-md bg-white p-4 shadow-sm">
                  <div className="space-y-1.5">
                    <span className="block h-1 w-2/5 rounded bg-slate-200" />
                    <span className="block h-1 w-4/5 rounded bg-slate-200" />
                    <span className="block h-1 w-3/5 rounded bg-slate-200" />
                    <span className="block h-1 w-2/3 rounded bg-slate-200" />
                  </div>
                </div>
                {/* front pocket */}
                <div className="absolute inset-0 rounded-[14px] bg-gradient-to-b from-[#EDF1F8] to-[#DCE3EF] [clip-path:polygon(0_0,50%_58%,100%_0,100%_100%,0_100%)]" />
                {/* flap */}
                <div
                  ref={flapRef}
                  className="absolute inset-x-0 top-0 h-[62%] origin-top bg-gradient-to-b from-[#C9D4E6] to-[#DCE4F0] [clip-path:polygon(0_0,100%_0,50%_100%)]"
                  style={{ transform: 'rotateX(180deg)', backfaceVisibility: 'visible' }}
                />
                {/* Vancel seal */}
                <div ref={sealRef} className="absolute left-1/2 top-[50%] h-12 w-12 -translate-x-1/2 -translate-y-1/2 opacity-0">
                  <span ref={sealRingRef} className="absolute inset-0 rounded-full border-2 border-cobalt-soft opacity-0" />
                  <span className="absolute inset-0 grid place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#60A5FA,#1D4ED8_60%,#1E3A8A)] text-white shadow-[0_0_24px_4px_rgba(59,130,246,0.6)] ring-2 ring-white/40">
                    <Mark className="h-5 w-5" />
                  </span>
                </div>
              </div>

              {/* Secure mailbox */}
              <div ref={boxRef} className="absolute right-[2%] top-[53%] w-[180px] origin-top-right scale-[0.8] opacity-0 sm:scale-100">
                <div className="relative mx-auto h-[140px] w-[180px]" style={{ perspective: 700, transformStyle: 'preserve-3d' }}>
                  <div className="absolute inset-0 rounded-b-[14px] rounded-t-[90px] bg-gradient-to-b from-[#22304D] to-[#111A2E] ring-1 ring-white/10" />
                  <div className="absolute inset-[10px] rounded-b-[8px] rounded-t-[80px] bg-[#04060B] shadow-[inset_0_10px_30px_rgba(0,0,0,0.9)]" />
                  <div
                    ref={doorRef}
                    className="absolute inset-0 grid origin-bottom place-items-center rounded-b-[14px] rounded-t-[90px] bg-gradient-to-b from-[#3B5FC0] to-[#1E3A8A] shadow-[inset_0_2px_0_rgba(255,255,255,0.25)] ring-1 ring-white/15"
                  >
                    <Mark className="mt-4 h-10 w-10 text-white/85" />
                    <span ref={ledRef} className="absolute top-5 h-2 w-2 rounded-full bg-cobalt-soft shadow-[0_0_10px_2px_rgba(96,165,250,0.7)]" />
                    <span className="absolute bottom-4 h-1 w-10 rounded-full bg-black/25" />
                  </div>
                  <div ref={flagRef} className="absolute -right-3 top-8 h-[70px] w-1.5 origin-bottom rounded-full bg-slate-300">
                    <span className="absolute -right-0 top-0 h-5 w-7 rounded-r-md bg-emerald-400" />
                  </div>
                </div>
                <div className="mx-auto h-[90px] w-3.5 bg-gradient-to-b from-[#334155] to-[#0F172A]" />
                <div className="mx-auto h-3 w-24 rounded-[50%] bg-black/50 blur-[2px]" />
              </div>
            </div>

            {/* Confirmation */}
            {stage === 'sent' && (
              <div ref={sentRef} className="absolute inset-x-0 top-[4%] mx-auto max-w-[440px] rounded-[28px] border border-white/10 bg-white/[0.05] p-8 text-left shadow-[0_40px_100px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-cobalt/20 text-cobalt-soft ring-1 ring-cobalt/40">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-6 text-2xl font-semibold tracking-[-0.02em]">{CONTACT_COPY.success.heading}</h2>
                <p className="mt-3 leading-relaxed text-slate-300">
                  {CONTACT_COPY.success.body.split('{email}')[0]}
                  <span className="font-semibold text-white">{sentTo}</span>
                  {CONTACT_COPY.success.body.split('{email}')[1]}
                </p>
                <button
                  type="button"
                  onClick={writeAnother}
                  className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] text-sm font-semibold transition-colors hover:border-white/30 hover:bg-white/[0.12]"
                >
                  {CONTACT_COPY.success.again}
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  optional = false,
  multiline = false,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  optional?: boolean;
  multiline?: boolean;
  autoComplete?: string;
}) {
  const base = `w-full rounded-2xl border bg-white/[0.04] px-4 text-[15px] text-white placeholder:text-slate-500 transition-[border-color,background-color,box-shadow] duration-200 focus:bg-white/[0.07] focus:outline-none focus:ring-4 ${
    error
      ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-500/15'
      : 'border-white/12 hover:border-white/25 focus:border-cobalt-soft focus:ring-cobalt/20'
  }`;
  return (
    <div>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between text-sm font-medium text-slate-200">
        <span>{label}</span>
        {optional && <span className="text-xs font-normal text-slate-500">Optional</span>}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={5}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`${base} resize-y py-3.5 leading-relaxed`}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`${base} h-12`}
        />
      )}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}
