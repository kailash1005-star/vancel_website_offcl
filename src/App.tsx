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
      duration: 1.15,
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
      // True Layered Sticky-Curtain Transition between sections on desktop:
      // Each layer pins when its bottom reaches the viewport bottom (pinSpacing: false)
      // while the next layer physically slides up over it and the outgoing layer recedes in depth.
      const layers = gsap.utils.toArray<HTMLElement>('.layered-section');
      layers.forEach((layer) => {
        const inner = layer.firstElementChild as HTMLElement | null;
        if (!inner) return;

        ScrollTrigger.create({
          trigger: layer,
          start: 'bottom bottom',
          end: '+=100%',
          pin: true,
          pinSpacing: false,
        });

        gsap.to(inner, {
          scale: 0.92,
          opacity: 0.28,
          ease: 'none',
          scrollTrigger: {
            trigger: layer,
            start: 'bottom bottom',
            end: '+=100%',
            scrub: true,
          },
        });
      });

      // Multi-speed parallax elements across the page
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
    <div className="min-h-screen bg-black text-[#F3F4F6]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-md focus:bg-cobalt focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" ref={mainRef} className="relative">
        <div className="layered-section relative z-[1] bg-black">
          <HeroSection />
        </div>
        <div className="layered-section relative z-[2] bg-[#0C0E14] shadow-[0_-24px_80px_rgba(0,0,0,0.7)]">
          <TrustStripSection />
        </div>
        <div className="layered-section relative z-[3] bg-[#06070A] shadow-[0_-24px_80px_rgba(0,0,0,0.7)]">
          <ProblemSection />
        </div>
        <div className="layered-section relative z-[4] bg-black shadow-[0_-24px_80px_rgba(0,0,0,0.7)]">
          <GuideSection />
        </div>
        <div className="relative z-[5] bg-black shadow-[0_-24px_80px_rgba(0,0,0,0.7)]">
          <PillarsSection />
        </div>
        <div className="layered-section relative z-[6] bg-[#0C0E14] shadow-[0_-24px_80px_rgba(0,0,0,0.7)]">
          <PlanSection />
        </div>
        <div className="relative z-[7]">
          <SuccessSection />
        </div>
        <div className="layered-section relative z-[8] bg-black">
          <CaseStudyTeaserSection />
        </div>
        <div className="layered-section relative z-[9]">
          <ResearchTeaserSection />
        </div>
        <div className="relative z-[10] bg-[#06070A] shadow-[0_-24px_80px_rgba(0,0,0,0.7)]">
          <ClosingCtaSection />
        </div>
      </main>

      <div className="relative z-[11] bg-[#06070A]">
        <Footer />
      </div>
    </div>
  );
}

export default App;
