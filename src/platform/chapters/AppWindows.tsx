import type { ReactNode } from 'react';
import {
  Archive,
  ArrowUp,
  AtSign,
  BatteryFull,
  ChevronLeft,
  Database,
  FileText,
  Hash,
  Inbox,
  Mail,
  Mic,
  MicOff,
  Paperclip,
  Pencil,
  PhoneOff,
  Reply,
  Search,
  Send,
  ShieldCheck,
  Signal,
  Star,
  Trash2,
  Volume2,
  Wifi,
} from 'lucide-react';

/*
 * The five app windows of the "works where your team works" chapter. Each one
 * is a script for bindApp() (see appScript.ts). All conversations are example
 * data, labelled on the page.
 */

const Avatar = ({ t, c = 'bg-ink' }: { t: string; c?: string }) => (
  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[11px] font-semibold text-white ${c}`}>{t}</span>
);

const VancelMark = ({ s = 'h-8 w-8', r = 'rounded-lg' }: { s?: string; r?: string }) => (
  <span className={`grid shrink-0 place-items-center bg-white ring-1 ring-black/10 ${s} ${r}`}>
    <img src="/assets/vancel-mark-exact.png" alt="" className="h-[58%] w-[58%] object-contain" />
  </span>
);

const Dots = ({ at, dark }: { at: string; dark?: boolean }) => (
  <span data-dots={at} className={`pf-dots inline-flex gap-1 rounded-full px-3 py-2 ${dark ? 'bg-white/10' : 'bg-black/[0.05]'}`} style={{ display: 'none' }}>
    <i /> <i /> <i />
  </span>
);

const Cursor = ({ touch }: { touch?: boolean }) =>
  touch ? (
    <span className="pf-cur pf-touch" aria-hidden="true" />
  ) : (
    <span className="pf-cur" aria-hidden="true">
      <svg width="20" height="22" viewBox="0 0 20 22">
        <path d="M2 1.5 17 11l-6.6 1.4L7 19.6z" fill="#0b0d12" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </span>
  );

function Desktop({ app, title, cur, click, children, bar }: { app: string; title: string; cur: string; click: string; children: ReactNode; bar: ReactNode }) {
  return (
    <div
      data-app={app}
      data-cur={cur}
      data-click={click}
      aria-label={title}
      className="absolute left-[60px] top-[14px] flex h-[690px] w-[1180px] flex-col overflow-hidden rounded-[14px] bg-white text-ink shadow-[0_50px_100px_-40px_rgba(9,11,16,0.45),0_0_0_1px_rgba(9,11,16,0.08)] will-change-transform"
    >
      {bar}
      <div className="relative flex min-h-0 flex-1">{children}</div>
      <Cursor />
    </div>
  );
}

function PhoneFrame({ app, title, cur, click, children, dark }: { app: string; title: string; cur?: string; click?: string; children: ReactNode; dark?: boolean }) {
  return (
    <div
      data-app={app}
      data-cur={cur}
      data-click={click}
      aria-label={title}
      className="absolute left-[475px] top-[4px] h-[712px] w-[350px] rounded-[54px] bg-[#0b0d12] p-[11px] shadow-[0_50px_100px_-40px_rgba(9,11,16,0.55)] will-change-transform"
    >
      <div className={`relative flex h-full flex-col overflow-hidden rounded-[44px] ${dark ? 'bg-[#0f1116] text-white' : 'bg-white text-ink'}`}>
        <div className={`flex items-center justify-between px-7 pb-1 pt-3.5 text-[12px] font-semibold ${dark ? 'text-white' : 'text-ink'}`}>
          <span>9:41</span>
          <span className="absolute left-1/2 top-2.5 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
          <span className="flex items-center gap-1">
            <Signal className="h-3 w-3" aria-hidden="true" />
            <Wifi className="h-3 w-3" aria-hidden="true" />
            <BatteryFull className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        {children}
        {cur && <Cursor touch />}
      </div>
    </div>
  );
}

/* 1. Chat ----------------------------------------------------------------- */

export function ChatWindow() {
  return (
    <Desktop
      app="chat"
      title="Chat"
      cur="0:900:600,0.14:@compose,0.36:@compose,0.38:@send,0.62:@send,0.78:@thread,0.9:@thread"
      click="0.2,0.38"
      bar={
        <div className="flex h-10 shrink-0 items-center gap-3 bg-[#2b2350] px-4 text-white/80">
          <span className="flex gap-1.5" aria-hidden="true">
            <i className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <i className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <i className="h-3 w-3 rounded-full bg-[#28c840]" />
          </span>
          <span className="mx-auto flex w-[420px] items-center gap-2 rounded-md bg-white/10 px-3 py-1 text-[12px]">
            <Search className="h-3.5 w-3.5" aria-hidden="true" /> Search your organisation
          </span>
        </div>
      }
    >
      <aside className="w-[230px] shrink-0 bg-[#3a3068] px-3 py-4 text-[13px] text-white/70">
        <p className="px-2 pb-3 text-[15px] font-semibold text-white">Your organisation</p>
        <p className="px-2 pb-1 text-[11px] uppercase tracking-wider text-white/40">Channels</p>
        {['general', 'risk-review', 'branch-ops', 'finance'].map((c) => (
          <p key={c} className={`flex items-center gap-1.5 rounded-md px-2 py-1 ${c === 'risk-review' ? 'bg-white/15 font-semibold text-white' : ''}`}>
            <Hash className="h-3.5 w-3.5" aria-hidden="true" /> {c}
          </p>
        ))}
        <p className="px-2 pb-1 pt-4 text-[11px] uppercase tracking-wider text-white/40">Apps</p>
        <p className="flex items-center gap-2 rounded-md px-2 py-1">
          <VancelMark s="h-4 w-4" r="rounded" /> Vancel
        </p>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-black/[0.07] px-6 py-3 text-[15px] font-semibold">
          <Hash className="h-4 w-4" aria-hidden="true" /> risk-review
        </div>
        <div className="flex flex-1 flex-col justify-end gap-4 overflow-hidden px-6 py-4 text-[14px]">
          <div className="flex gap-3">
            <Avatar t="RI" c="bg-[#b5487b]" />
            <div>
              <p className="text-[13px]"><b>Ritu Iyer</b> <span className="text-ink/40">9:12 AM</span></p>
              <p>Audit wants the list of loan files that need a second look before Friday.</p>
            </div>
          </div>
          <div data-in="0.39" data-in-collapse className="flex gap-3" style={{ display: 'none' }}>
            <Avatar t="You" c="bg-[#1f6f5c]" />
            <div>
              <p className="text-[13px]"><b>You</b> <span className="text-ink/40">9:14 AM</span></p>
              <p><span className="rounded bg-[#2b2350]/10 px-1 font-medium text-[#3a3068]">@Vancel</span> which loan files need a second review, and why?</p>
            </div>
          </div>
          <Dots at="0.42,0.5" />
          <div data-in="0.5" data-in-collapse className="flex gap-3" style={{ display: 'none' }}>
            <VancelMark />
            <div className="min-w-0 flex-1">
              <p className="text-[13px]"><b>Vancel</b> <span className="rounded bg-black/[0.06] px-1 text-[10px] font-semibold text-ink/50">APP</span> <span className="text-ink/40">9:14 AM</span></p>
              <p data-type="Nine files need a second review. Five of them have income papers that do not match the bank statements." data-ta="0.5" data-tb="0.6" className="min-h-[21px]" />
              <div data-in="0.62" className="mt-2 w-[560px] overflow-hidden rounded-lg border border-black/[0.1]">
                <div className="flex items-center justify-between bg-black/[0.03] px-3 py-2 text-[12px] font-semibold">
                  Loan files for a second review <span className="font-normal text-ink/45">Today, 9:14 AM</span>
                </div>
                {[
                  ['Income papers do not match', '5', 'R. Iyer'],
                  ['Signed page missing', '2', 'S. Khan'],
                  ['Large transfer before applying', '1', 'A. Menon'],
                  ['Address does not match KYC', '1', 'P. Das'],
                ].map((r, i) => (
                  <div key={r[0]} data-in={String(0.64 + i * 0.02)} className="grid grid-cols-[1fr_60px_100px] border-t border-black/[0.06] px-3 py-1.5 text-[12.5px]">
                    <span>{r[0]}</span>
                    <span className="tabular-nums">{r[1]}</span>
                    <span className="text-ink/55">{r[2]}</span>
                  </div>
                ))}
              </div>
              <div data-in="0.74" className="mt-2 flex gap-2 text-[12px]">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-black/[0.1] px-2 py-1"><FileText className="h-3.5 w-3.5 text-cobalt" aria-hidden="true" />Document store</span>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-black/[0.1] px-2 py-1"><ShieldCheck className="h-3.5 w-3.5 text-emerald-verified" aria-hidden="true" />Access checked</span>
              </div>
              <p data-in="0.8" data-t="thread" className="mt-2 w-fit text-[12.5px] font-medium text-[#3a3068]">1 reply · Ritu Iyer: Thanks, sending these to audit.</p>
            </div>
          </div>
        </div>
        <div className="mx-6 mb-5 flex items-center gap-3 rounded-lg border border-black/[0.15] px-4 py-3 text-[14px]">
          <span data-t="compose" data-type="@Vancel which loan files need a second review, and why?" data-ta="0.2" data-tb="0.35" data-tc="0.39" className="pf-ph min-w-0 flex-1 truncate">
            Message #risk-review
          </span>
          <AtSign className="h-4 w-4 text-ink/40" aria-hidden="true" />
          <span data-t="send" className="grid h-7 w-7 place-items-center rounded-md bg-[#1f6f5c] text-white">
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Desktop>
  );
}

/* 2. Outlook -------------------------------------------------------------- */

const MAILS = [
  ['Vancel', 'Re: Can we share the patient summary with the insurer?', 'Not as it stands. Here is what I found…', '4:43 PM'],
  ['Clinical operations', 'Ward rota for next week', 'Two night shifts still need cover…', '3:10 PM'],
  ['Finance', 'Month-end to-do list', 'Four items are still open. Can you…', '1:52 PM'],
  ['Compliance', 'Data handling policy, version 6', 'The updated policy is attached…', '11:05 AM'],
  ['IT helpdesk', 'Your password expires in 5 days', 'Change it from the self-service page…', '9:30 AM'],
];

export function OutlookWindow() {
  return (
    <Desktop
      app="outlook"
      title="Outlook"
      cur="0:820:560,0.14:@row1,0.66:@row1,0.72:@reply,0.92:@reply"
      click="0.22,0.74"
      bar={
        <>
          <div className="flex h-11 shrink-0 items-center gap-4 bg-[#0f6cbd] px-4 text-white">
            <span className="flex gap-1.5" aria-hidden="true">
              <i className="h-3 w-3 rounded-full bg-white/40" />
              <i className="h-3 w-3 rounded-full bg-white/40" />
              <i className="h-3 w-3 rounded-full bg-white/40" />
            </span>
            <span className="text-[14px] font-semibold">Outlook</span>
            <span className="mx-auto flex w-[380px] items-center gap-2 rounded-md bg-white/90 px-3 py-1 text-[12px] text-ink/50">
              <Search className="h-3.5 w-3.5" aria-hidden="true" /> Search
            </span>
          </div>
          <div className="flex h-10 shrink-0 items-center gap-5 border-b border-black/[0.07] bg-[#f5f7fa] px-4 text-[12.5px] text-ink/70">
            <span className="rounded-md bg-[#0f6cbd] px-3 py-1 font-medium text-white">New mail</span>
            <span className="flex items-center gap-1"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" />Delete</span>
            <span className="flex items-center gap-1"><Archive className="h-3.5 w-3.5" aria-hidden="true" />Archive</span>
            <span className="flex items-center gap-1"><Reply className="h-3.5 w-3.5" aria-hidden="true" />Reply</span>
          </div>
        </>
      }
    >
      <aside className="w-[190px] shrink-0 border-r border-black/[0.06] bg-[#f5f7fa] px-3 py-3 text-[13px] text-ink/70">
        {['Inbox', 'Sent items', 'Drafts', 'Archive', 'Deleted items'].map((f, i) => (
          <p key={f} className={`rounded-md px-2 py-1.5 ${i === 0 ? 'bg-[#0f6cbd]/10 font-semibold text-[#0f6cbd]' : ''}`}>{f}</p>
        ))}
      </aside>
      <div className="w-[360px] shrink-0 border-r border-black/[0.06]">
        <p className="border-b border-black/[0.06] px-4 py-2.5 text-[13px] font-semibold">Focused <span className="ml-3 font-normal text-ink/40">Other</span></p>
        {MAILS.map((m, i) => (
          <div
            key={m[1]}
            data-t={i === 0 ? 'row1' : undefined}
            data-on={i === 0 ? '0.22' : undefined}
            data-cls="pf-sel"
            className="relative border-b border-black/[0.05] px-4 py-2.5 text-[12.5px]"
          >
            {i === 0 && <span data-out="0.22" className="absolute left-1.5 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#0f6cbd]" />}
            <p className="flex justify-between"><span className={i === 0 ? 'font-semibold' : ''}>{m[0]}</span><span className="text-ink/40">{m[3]}</span></p>
            <p className={`truncate ${i === 0 ? 'font-semibold text-[#0f6cbd]' : ''}`}>{m[1]}</p>
            <p className="truncate text-ink/45">{m[2]}</p>
          </div>
        ))}
      </div>
      <div className="relative min-w-0 flex-1">
        <p data-out="0.22" className="absolute inset-0 grid place-items-center text-[13px] text-ink/35">Select an item to read</p>
        <div data-in="0.24" className="absolute inset-0 px-7 py-5 text-[13.5px] opacity-0">
          <p className="text-[18px] font-semibold leading-snug">Re: Can we share the patient summary with the insurer?</p>
          <div className="mt-3 flex items-center gap-3">
            <VancelMark />
            <div className="text-[12px]"><b className="text-[13px]">Vancel</b><br /><span className="text-ink/45">To: You · Today 4:43 PM</span></div>
          </div>
          <p className="mt-4">Not as it stands. Here is what I found:</p>
          <ul className="mt-2 space-y-1.5 pl-1">
            {[
              ['The summary includes two patient identifiers your data policy keeps internal.', '1'],
              ['The insurer’s contract allows diagnosis codes, not names.', '2'],
              ['A redacted version is ready in the shared drive.', '3'],
            ].map(([t, n], i) => (
              <li key={n} data-in={String(0.3 + i * 0.06)} className="flex gap-2">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-ink/40" />
                <span>{t} <sup className="rounded bg-[#0f6cbd]/10 px-1 text-[10px] font-semibold text-[#0f6cbd]">{n}</sup></span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1.5 border-t border-black/[0.07] pt-3 text-[12px] text-ink/65">
            {['Data handling policy · page 6', 'Insurer contract · clause 4.2', 'Redacted summary · shared drive'].map((s, i) => (
              <p key={s} data-in={String(0.5 + i * 0.04)} className="flex items-center gap-2">
                <span className="w-3 text-ink/40">{i + 1}</span><FileText className="h-3.5 w-3.5 text-[#0f6cbd]" aria-hidden="true" />{s}
              </p>
            ))}
          </div>
          <div className="mt-4 flex gap-2 text-[12.5px]">
            <span data-t="reply" data-on="0.74" data-cls="pf-press" className="rounded-md border border-black/[0.12] px-3 py-1">Reply</span>
            <span className="rounded-md border border-black/[0.12] px-3 py-1">Forward</span>
          </div>
          <div data-in="0.75" data-in-collapse className="mt-3 rounded-md border border-[#0f6cbd]/40 px-3 py-2.5" style={{ display: 'none' }}>
            <p data-type="Thanks. Please send the redacted version to the insurer." data-ta="0.77" data-tb="0.88" className="min-h-[20px]" />
          </div>
        </div>
      </div>
    </Desktop>
  );
}

/* 3. WhatsApp ------------------------------------------------------------- */

export function WhatsAppWindow() {
  return (
    <PhoneFrame app="whatsapp" title="WhatsApp" cur="0:170:560,0.64:170:560,0.7:@quick1,0.9:@quick1" click="0.72">
      <div className="flex items-center gap-2.5 bg-[#f6f6f6] px-3 py-2 text-ink">
        <ChevronLeft className="h-5 w-5 text-[#1f9e5a]" aria-hidden="true" />
        <VancelMark s="h-8 w-8" r="rounded-full" />
        <div className="leading-tight">
          <p className="text-[13.5px] font-semibold">Vancel</p>
          <p className="text-[10.5px] text-ink/45">Business account</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-end gap-2 overflow-hidden bg-[#efe7dc] px-3 py-3 text-[12.5px]">
        <p className="mx-auto mb-1 rounded-md bg-[#fff7d6] px-2.5 py-1 text-center text-[10.5px] text-ink/60">Messages to this account stay inside your organisation.</p>
        <div data-in="0.31" data-in-collapse className="ml-auto max-w-[78%] rounded-lg rounded-tr-sm bg-[#d9fdd3] px-2.5 py-1.5" style={{ display: 'none' }}>
          Is line 3 due for maintenance this week? <span className="ml-1 text-[9.5px] text-ink/40">8:06</span>
        </div>
        <div className="w-fit"><Dots at="0.34,0.43" /></div>
        <div data-in="0.43" data-in-collapse className="max-w-[82%] rounded-lg rounded-tl-sm bg-white px-2.5 py-1.5" style={{ display: 'none' }}>
          <p data-type="Yes. Vibration on line 3 passed its service limit on Tuesday. The next free slot is Thursday night." data-ta="0.43" data-tb="0.55" className="min-h-[18px]" />
        </div>
        <div data-in="0.58" className="flex flex-col gap-1.5">
          <span data-t="quick1" data-on="0.72" data-cls="pf-press" className="w-fit rounded-full border border-[#1f9e5a]/40 bg-white px-3 py-1 text-[12px] font-medium text-[#1f9e5a]">Open a maintenance ticket</span>
          <span className="w-fit rounded-full border border-[#1f9e5a]/40 bg-white px-3 py-1 text-[12px] font-medium text-[#1f9e5a]">Show the readings</span>
        </div>
        <div data-in="0.74" data-in-collapse className="ml-auto max-w-[78%] rounded-lg rounded-tr-sm bg-[#d9fdd3] px-2.5 py-1.5" style={{ display: 'none' }}>
          Open a maintenance ticket <span className="ml-1 text-[9.5px] text-ink/40">8:07</span>
        </div>
        <div className="w-fit"><Dots at="0.76,0.82" /></div>
        <div data-in="0.82" data-in-collapse className="max-w-[82%] rounded-lg rounded-tl-sm bg-white px-2.5 py-1.5" style={{ display: 'none' }}>
          Done. Ticket MT-2291 is open and the line 3 team has been told. <span className="ml-1 text-[9.5px] text-ink/40">8:07</span>
        </div>
      </div>
      <div className="flex items-center gap-2 bg-[#f6f6f6] px-3 pb-6 pt-2">
        <span data-type="Is line 3 due for maintenance this week?" data-ta="0.14" data-tb="0.28" data-tc="0.31" className="pf-ph min-w-0 flex-1 truncate rounded-full bg-white px-3 py-1.5 text-[12.5px]">
          Message
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#1f9e5a] text-white">
          <Mic className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </PhoneFrame>
  );
}

/* 4. Phone call ----------------------------------------------------------- */

export function PhoneCallWindow() {
  return (
    <PhoneFrame app="phone" title="Phone" dark>
      <div className="flex flex-col items-center px-6 pt-6 text-center">
        <span className="relative grid h-20 w-20 place-items-center">
          <span className="pf-ring absolute inset-0 rounded-full border border-emerald-verified/50" />
          <VancelMark s="h-16 w-16" r="rounded-full" />
        </span>
        <p className="mt-3 text-[19px] font-semibold">Vancel</p>
        <p className="text-[11.5px] text-white/50">Private line · on your network</p>
        <p data-clock="0.1,0.92,3,74" className="mt-1 font-mono text-[12px] tabular-nums text-emerald-verified">0:03</p>
        <span className="pf-wave mt-3 flex h-6 items-end gap-[3px]" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${(i % 7) * -0.13}s` }} />
          ))}
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-end gap-2.5 overflow-hidden px-4 pb-3 text-[12px]">
        <div data-in="0.16" className="rounded-xl bg-white/[0.07] px-3 py-2 opacity-0">
          <p className="mb-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">You</p>
          <p data-type="What changed in our credit policy this quarter?" data-ta="0.18" data-tb="0.3" className="min-h-[17px]" />
        </div>
        <div data-in="0.34" className="rounded-xl bg-emerald-verified/[0.12] px-3 py-2 opacity-0">
          <p className="mb-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-emerald-verified">Vancel</p>
          <p data-type="Two things. Income checks now need six months of bank statements, and loans above fifty lakh need a second approver." data-ta="0.36" data-tb="0.6" className="min-h-[17px]" />
        </div>
        <div data-in="0.66" className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 opacity-0">
          <FileText className="h-4 w-4 text-emerald-verified" aria-hidden="true" />
          <span>Credit policy v4.2 · sections 3 and 7</span>
        </div>
        <p data-in="0.76" className="flex items-center justify-center gap-1.5 text-[11px] text-white/55 opacity-0">
          <Mail className="h-3.5 w-3.5" aria-hidden="true" /> A summary is in your inbox
        </p>
      </div>
      <div className="flex items-center justify-around px-8 pb-8 pt-2">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white/10"><MicOff className="h-5 w-5" aria-hidden="true" /></span>
        <span className="grid h-14 w-14 place-items-center rounded-full bg-[#e5484d]"><PhoneOff className="h-6 w-6" aria-hidden="true" /></span>
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white/10"><Volume2 className="h-5 w-5" aria-hidden="true" /></span>
      </div>
    </PhoneFrame>
  );
}

/* 5. Email ---------------------------------------------------------------- */

const INBOX = [
  ['Vancel', 'Your morning update', 'Good morning. Three things need you today…', '8:30 AM'],
  ['Finance', 'Risk report, draft 2', 'One figure changed after a late correction…', '8:12 AM'],
  ['Branch operations', 'Pune branch audit', 'The checklist is attached…', 'Nov 10'],
  ['HR team', 'Holiday list', 'Please find the list attached…', 'Nov 10'],
  ['IT helpdesk', 'Laptop refresh', 'Your new laptop is ready to collect…', 'Nov 9'],
];

export function EmailWindow() {
  return (
    <Desktop
      app="email"
      title="Email"
      cur="0:700:520,0.14:@mrow,0.6:@mrow,0.68:@open,0.92:@open"
      click="0.2,0.74"
      bar={
        <div className="flex h-12 shrink-0 items-center gap-4 border-b border-black/[0.06] px-4">
          <span className="flex gap-1.5" aria-hidden="true">
            <i className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <i className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <i className="h-3 w-3 rounded-full bg-[#28c840]" />
          </span>
          <span className="flex items-center gap-2 text-[15px] font-semibold"><Inbox className="h-4 w-4 text-[#d93025]" aria-hidden="true" />Mail</span>
          <span className="mx-auto flex w-[460px] items-center gap-2 rounded-full bg-black/[0.05] px-4 py-1.5 text-[12.5px] text-ink/45">
            <Search className="h-3.5 w-3.5" aria-hidden="true" /> Search mail
          </span>
        </div>
      }
    >
      <aside className="w-[200px] shrink-0 px-3 py-3 text-[13px] text-ink/70">
        <p className="mb-3 flex w-fit items-center gap-2 rounded-2xl bg-[#c2e7ff] px-4 py-3 font-medium text-ink"><Pencil className="h-4 w-4" aria-hidden="true" />Compose</p>
        {[
          ['Inbox', Inbox],
          ['Starred', Star],
          ['Sent', Send],
          ['Attachments', Paperclip],
        ].map(([f, Icon], i) => {
          const I = Icon as typeof Inbox;
          return (
            <p key={f as string} className={`flex items-center gap-3 rounded-r-full px-3 py-1.5 ${i === 0 ? 'bg-[#d3e3fd] font-semibold text-ink' : ''}`}>
              <I className="h-4 w-4" aria-hidden="true" />{f as string}
            </p>
          );
        })}
      </aside>
      <div className="relative min-w-0 flex-1">
        <div data-out="0.22" className="absolute inset-0 pr-4">
          {INBOX.map((m, i) => (
            <div key={m[1]} data-t={i === 0 ? 'mrow' : undefined} className={`grid grid-cols-[170px_1fr_70px] gap-3 border-b border-black/[0.05] px-3 py-2.5 text-[13px] ${i === 0 ? 'bg-white font-semibold' : 'bg-[#f6f8fc] text-ink/70'}`}>
              <span className="truncate">{m[0]}</span>
              <span className="truncate">{m[1]} <span className="font-normal text-ink/45">· {m[2]}</span></span>
              <span className="text-right text-[12px]">{m[3]}</span>
            </div>
          ))}
        </div>
        <div data-in="0.24" className="absolute inset-0 overflow-hidden px-6 py-4 text-[14px] opacity-0">
          <p className="text-[20px]">Your morning update <span className="ml-2 rounded bg-black/[0.06] px-1.5 py-0.5 align-middle text-[11px] text-ink/55">Inbox</span></p>
          <div className="mt-3 flex items-center gap-3">
            <VancelMark s="h-9 w-9" r="rounded-full" />
            <p className="text-[12.5px]"><b>Vancel</b> <span className="text-ink/45">to me · 8:30 AM</span></p>
          </div>
          <p className="mt-4 text-[16px] font-semibold">Good morning. Three things need you today.</p>
          <ol className="mt-3 space-y-2.5">
            {[
              ['Two loan files above ₹50 L are waiting for a second approver.', 'Loan system', Database],
              ['One figure in the monthly risk report changed after a late correction.', 'Email from Finance · yesterday', Mail],
              ['An access request to customer data is waiting for your approval.', 'Access log', ShieldCheck],
            ].map(([t, src, Icon], i) => {
              const I = Icon as typeof Mail;
              return (
                <li key={t as string} data-in={String(0.32 + i * 0.1)} className="flex gap-3 rounded-lg border border-black/[0.08] px-3.5 py-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-semibold text-white">{i + 1}</span>
                  <span>
                    {t as string}
                    <span className="mt-1 flex items-center gap-1.5 text-[11.5px] text-ink/50"><I className="h-3.5 w-3.5" aria-hidden="true" />{src as string}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <span data-t="open" data-in="0.62" data-on="0.74" data-cls="pf-press" className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-white">
            Open in Vancel <ArrowUp className="h-3.5 w-3.5 rotate-45" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Desktop>
  );
}
