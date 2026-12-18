import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TrustStripSection } from './components/TrustStripSection';
import { ProblemSection } from './components/ProblemSection';
import { GuideSection } from './components/GuideSection';
import { PillarsSection } from './components/PillarsSection';
import { PlanSection } from './components/PlanSection';
import { SuccessSection } from './components/SuccessSection';
import { CaseStudyTeaserSection } from './components/CaseStudyTeaserSection';
import { ResearchTeaserSection } from './components/ResearchTeaserSection';
import { ClosingCtaSection } from './components/ClosingCtaSection';
import { Footer } from './components/Footer';
import { useReducedMotion } from './hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const mainRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      // Multi-speed parallax elements across the page (no overlapping pins so every section displays 100%)
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const speed = Number(el.dataset.parallax ?? 0);
        if (!speed) return;
        gsap.fromTo(
          el,
          { y: -speed },
          {
            y: speed,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      });
    });

    return () => {
      mm.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return (
    <div className="min-h-screen bg-[#070B14] text-[#F3F4F6]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-md focus:bg-cobalt focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" ref={mainRef} className="relative">
        <HeroSection />
        <TrustStripSection />
        <ProblemSection />
        <GuideSection />
        <PillarsSection />
        <PlanSection />
        <SuccessSection />
        <CaseStudyTeaserSection />
        <ResearchTeaserSection />
        <ClosingCtaSection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
