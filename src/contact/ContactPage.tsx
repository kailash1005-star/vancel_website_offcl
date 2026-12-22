import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { ArrowRight, Check, Loader2, RotateCcw } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { CONTACT_COPY } from '@/content/contact';

gsap.registerPlugin(SplitText);

const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;
const ENDPOINT = 'https://api.web3forms.com/submit';

type Status = 'idle' | 'sending' | 'sent' | 'error';
type Fields = { name: string; email: string; company: string; role: string; interest: string; message: string };
type Errors = Partial<Record<keyof Fields | 'consent', string>>;

const EMPTY: Fields = { name: '', email: '', company: '', role: '', interest: '', message: '' };

function validate(f: Fields, consent: boolean): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = 'Please tell us your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Please enter a valid work email.';
  if (f.company.trim().length < 2) e.company = 'Which organisation are you with?';
  if (f.message.trim().length < 10) e.message = 'A sentence or two helps us prepare.';
  if (!consent) e.consent = 'Please confirm so we can reply.';
  return e;
}

/* /contact: enquiry form (Web3Forms) beside a short "what happens next". */
export function ContactPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reducedMotion = useReducedMotion();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>('idle');

  useEffect(() => {
    const previous = document.title;
    document.title = 'Contact | Vancel';
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion || !headingRef.current) return;
    const ctx = gsap.context(() => {
      const split = SplitText.create(headingRef.current!, { type: 'words', mask: 'words' });
      gsap
        .timeline({ delay: 0.1, defaults: { ease: 'expo.out' } })
        .from(split.words, { yPercent: 110, duration: 1.05, stagger: 0.06 })
        .from('.ct-fade', { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.3)
        .from('.ct-card', { y: 36, autoAlpha: 0, duration: 1.1 }, 0.25);
      return () => split.revert();
    }, rootRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const set = (k: keyof Fields) => (v: string) => {
    const next = { ...fields, [k]: v };
    setFields(next);
    if (touched) setErrors(validate(next, consent));
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched(true);
    const errs = validate(fields, consent);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(`ct-${first}`)?.focus();
      return;
    }
    const honeypot = (e.currentTarget.elements.namedItem('botcheck') as HTMLInputElement | null)?.checked;
    if (honeypot) return; // bots tick hidden boxes; people never see it

    if (!ACCESS_KEY) {
      setStatus('error');
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: `New Vancel enquiry from ${fields.name.trim()}`,
          from_name: 'Vancel website',
          name: fields.name.trim(),
          email: fields.email.trim(),
          company: fields.company.trim(),
          role: fields.role.trim() || '—',
          interest: fields.interest || 'Not specified',
          message: fields.message.trim(),
          botcheck: false,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (res.ok && data.success) {
        setStatus('sent');
        setFields(EMPTY);
        setConsent(false);
        setTouched(false);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <div ref={rootRef} className="bg-[#05070B] text-white">
      <Navbar variant="page" />
      <main className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_15%_0%,rgba(37,99,235,0.28),transparent_70%),radial-gradient(ellipse_50%_40%_at_100%_100%,rgba(37,99,235,0.14),transparent_70%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(148,163,184,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.07)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_70%_60%_at_30%_30%,#000,transparent)]" />

        <div className="relative mx-auto grid max-w-[1200px] gap-14 px-6 pb-28 pt-36 md:pt-44 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
          {/* Left: pitch + what happens next */}
          <div>
            <p className="ct-fade mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-cobalt-soft">
              {CONTACT_COPY.eyebrow}
            </p>
            <h1 ref={headingRef} className="text-balance text-[clamp(2.3rem,4.6vw,3.9rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
              {CONTACT_COPY.heading}
            </h1>
            <p className="ct-fade mt-6 max-w-[48ch] text-base leading-relaxed text-slate-300 md:text-lg">
              {CONTACT_COPY.intro}
            </p>

            <ol className="mt-12 space-y-7">
              {CONTACT_COPY.next.map((step, i) => (
                <li key={step.title} className="ct-fade flex gap-5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.04] font-mono text-xs text-cobalt-soft">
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

          {/* Right: the form */}
          <div className="ct-card relative rounded-[28px] border border-white/10 bg-white/[0.035] p-6 shadow-[0_40px_100px_-40px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-9">
            {status === 'sent' ? (
              <div role="status" className="ct-success flex min-h-[520px] flex-col items-center justify-center text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-cobalt text-white shadow-[0_0_0_10px_rgba(37,99,235,0.15)]">
                  <Check className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2 className="mt-7 text-2xl font-semibold tracking-[-0.02em]">{CONTACT_COPY.success.heading}</h2>
                <p className="mt-3 max-w-[38ch] text-slate-300">{CONTACT_COPY.success.body}</p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="mt-8 text-sm font-medium text-cobalt-soft transition-colors hover:text-white"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form noValidate onSubmit={onSubmit} className="space-y-5">
                {/* Honeypot: hidden from people, irresistible to bots */}
                <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="ct-name" label="Name" value={fields.name} onChange={set('name')} error={errors.name} autoComplete="name" />
                  <Field id="ct-email" label="Work email" type="email" value={fields.email} onChange={set('email')} error={errors.email} autoComplete="email" />
                  <Field id="ct-company" label="Company" value={fields.company} onChange={set('company')} error={errors.company} autoComplete="organization" />
                  <Field id="ct-role" label="Role" optional value={fields.role} onChange={set('role')} autoComplete="organization-title" />
                </div>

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

                {status === 'error' && (
                  <div role="alert" className="flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    <RotateCcw className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{CONTACT_COPY.error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="group relative inline-flex h-[52px] w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-white px-7 text-[15px] font-semibold text-[#0B1020] shadow-[0_10px_40px_-12px_rgba(96,165,250,0.65)] transition-[transform,box-shadow,opacity] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_50px_-12px_rgba(96,165,250,0.85)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-soft focus-visible:ring-offset-2 focus-visible:ring-offset-[#05070B] disabled:cursor-wait disabled:opacity-80 sm:w-auto"
                >
                  {status === 'sending' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Sending…
                    </>
                  ) : (
                    <>
                      {status === 'error' ? 'Try again' : 'Send enquiry'}
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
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
