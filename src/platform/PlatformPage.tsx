import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTA, PLATFORM_SEO_TITLE, PRIMARY_CTA } from '@/content/platform';
import { HeroChapter } from './chapters/HeroChapter';
import { WorkflowsChapter } from './chapters/WorkflowsChapter';
import { DataChapter } from './chapters/DataChapter';
import { SafetyChapter } from './chapters/SafetyChapter';
import { CompareChapter } from './chapters/CompareChapter';
import { OnPremChapter } from './chapters/OnPremChapter';
import './platform.css';

/*
 * /platform: one story in seven chapters. Every chapter except the last is a
 * tall section with a sticky stage, scrubbed by the shared loop in engine.ts.
 * Native scrolling only (no Lenis here): the loop's own easing is the
 * smoothing, and two smoothers stacked would feel sluggish.
 */
export function PlatformPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = PLATFORM_SEO_TITLE;
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="pf-page bg-[#F6F6F3] text-ink">
      <Navbar variant="page" />
      <main>
        <HeroChapter />
        <WorkflowsChapter />
        <DataChapter />
        <SafetyChapter />
        <CompareChapter />
        <OnPremChapter />

        <section id="cta" aria-labelledby="pf-cta" className="relative px-6 pb-36 pt-40 text-center">
          <h2 id="pf-cta" className="mx-auto max-w-[900px] text-[clamp(2.4rem,5.4vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.04em]">
            {CTA.heading}
          </h2>
          <p className="mx-auto mt-5 max-w-[620px] text-[clamp(1rem,1.3vw,1.12rem)] leading-relaxed text-ink/60">{CTA.body}</p>
          <a
            href="/contact"
            className="group mt-9 inline-flex items-center gap-2.5 rounded-full bg-ink px-7 py-3.5 text-[15px] font-medium text-white transition-colors duration-300 hover:bg-cobalt"
          >
            {PRIMARY_CTA}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </section>
      </main>
      <Footer />
    </div>
  );
}
