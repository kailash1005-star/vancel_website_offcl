import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { FOCUS, FEATURED, RESEARCH_CTA, RESEARCH_HERO, RESEARCH_SEO_TITLE } from '@/content/research';
import { OpeningChapter } from './OpeningChapter';
import { PaperChapter } from './PaperChapter';
import { FocusChapter } from './FocusChapter';
import { Publications } from './Publications';
import { ChapterRail } from './ChapterRail';
import '@/platform/platform.css';
import './research.css';

/*
 * /research, told as one story: open the model (why, not only what), the
 * featured paper, what we study, the publications, then the call to action.
 * Uses the platform page's scroll engine so both pages move the same way.
 */

const CHAPTERS = [
  { id: 'top', label: RESEARCH_HERO.eyebrow },
  { id: 'featured', label: FEATURED.label },
  { id: 'focus', label: FOCUS.heading.replace(/\.$/, '') },
  { id: 'publications', label: 'Publications' },
];

export function ResearchPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = RESEARCH_SEO_TITLE;
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="pf-page bg-[#F6F6F3] text-ink">
      <Navbar variant="page" />
      <ChapterRail chapters={CHAPTERS} />
      <main>
        <OpeningChapter />
        <PaperChapter />
        <FocusChapter />
        <Publications />

        <section id="cta" aria-labelledby="rs-cta" className="px-6 pb-36 pt-32 text-center">
          <h2 id="rs-cta" className="mx-auto max-w-[900px] text-[clamp(2.4rem,5.4vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            {RESEARCH_CTA.heading}
          </h2>
          <p className="mx-auto mt-5 max-w-[620px] text-[clamp(1rem,1.3vw,1.12rem)] leading-relaxed text-ink/60">{RESEARCH_CTA.body}</p>
          <a
            href="/contact"
            className="group mt-9 inline-flex items-center gap-2.5 rounded-full bg-ink px-7 py-3.5 text-[15px] font-medium text-white transition-colors duration-300 hover:bg-cobalt"
          >
            {RESEARCH_CTA.button}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </section>
      </main>
      <Footer />
    </div>
  );
}
