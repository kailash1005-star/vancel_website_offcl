import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/platform/engine';

/*
 * A slim chapter rail on the right edge: one tick per chapter, the current one
 * filling as you read it. Click a tick to jump to that chapter.
 */
export function ChapterRail({ chapters }: { chapters: { id: string; label: string }[] }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-tick]'));
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      chapters.forEach((c, i) => {
        const el = document.getElementById(c.id);
        const item = items[i];
        if (!el || !item) return;
        const r = el.getBoundingClientRect();
        const t = Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height)));
        const current = r.top <= mid && r.bottom > mid;
        item.dataset.state = current ? 'current' : t >= 1 ? 'passed' : 'ahead';
        item.style.setProperty('--t', String(t));
        if (current) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
      });
      // Hide while the closing section and footer are on screen.
      const last = document.getElementById(chapters[chapters.length - 1].id);
      root.style.opacity = last && last.getBoundingClientRect().bottom < window.innerHeight * 0.4 ? '0' : '';
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [chapters]);

  return (
    <nav ref={ref} aria-label="Chapters" className="rs-rail fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 transition-opacity duration-300 lg:flex">
      {chapters.map((c) => (
        <a
          key={c.id}
          data-tick
          href={`#${c.id}`}
          onClick={(e) => {
            e.preventDefault();
            const el = document.getElementById(c.id);
            if (!el) return;
            window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
          }}
          className="rs-tick group flex items-center justify-end gap-3"
        >
          <span className="rs-tick-label font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink/0 transition-colors duration-300 group-hover:text-ink/55">{c.label}</span>
          <span className="relative block h-8 w-[3px] overflow-hidden rounded-full bg-ink/[0.12]">
            <span className="rs-tick-fill absolute inset-x-0 top-0 h-full origin-top bg-cobalt" />
          </span>
        </a>
      ))}
    </nav>
  );
}
