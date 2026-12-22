import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { AwakeningIntro } from './components/AwakeningIntro';
import { HeroSection } from './components/HeroSection';
import { TrustStripSection } from './components/TrustStripSection';
// ProblemSection is parked (not rendered) for now; restore the import and <ProblemSection /> to bring it back.
// import { ProblemSection } from './components/ProblemSection';
// GuideSection is parked (not rendered) for now; restore the import and <GuideSection /> to bring it back.
// import { GuideSection } from './components/GuideSection';
import { PillarsSection } from './components/PillarsSection';
import { PlanSection } from './components/PlanSection';
import { SuccessSection } from './components/SuccessSection';
// CaseStudyTeaserSection is parked (not rendered) for now; restore the import and the block below to bring it back.
// import { CaseStudyTeaserSection } from './components/CaseStudyTeaserSection';
// ResearchTeaserSection is parked (not rendered) for now; restore the import and its block below to bring it back.
// import { ResearchTeaserSection } from './components/ResearchTeaserSection';
// The team also has its own /team page (src/team/TeamPage.tsx); on the homepage it follows Success.
import { TeamSection } from './components/TeamSection';
import { ClosingCtaSection } from './components/ClosingCtaSection';
import { Footer } from './components/Footer';
import { useReducedMotion } from './hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const mainRef = useRef<HTMLElement>(null);
  const lightZoneRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // A touch calmer than the default, so long scroll scenes don't race past.
      wheelMultiplier: 0.85,
    });

    lenis.on('scroll', ScrollTrigger.update);

    // Smooth programmatic scrolling (intro chapter rail, chapter settle) goes through Lenis.
    const onScrollTo = (e: Event) => {
      const d = (
        e as CustomEvent<{ top: number; duration?: number; immediate?: boolean; handled: boolean }>
      ).detail;
      lenis.scrollTo(d.top, d.immediate ? { immediate: true, force: true } : { duration: d.duration ?? 1.4, force: true });
      d.handled = true;
    };
    window.addEventListener('vancel:scroll-to', onScrollTo);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Dark <-> light melt (like constantindan.com). The light sections arrive in a dark navy theme
    // that matches the section above them, melt to their light design once they settle in, and
    // melt back to dark as the dark closing section arrives. The colours live in CSS
    // (.light-zone / .zone-light in index.css); this only flips the class. Reverses on scroll up.
    const zone = lightZoneRef.current;
    const closing = document.getElementById('cta');
    let zoneTrigger: ScrollTrigger | null = null;
    if (zone && closing) {
      zone.classList.remove('zone-light');
      zoneTrigger = ScrollTrigger.create({
        trigger: zone,
        start: 'top 60%',
        endTrigger: closing,
        end: 'top 80%',
        toggleClass: { targets: zone, className: 'zone-light' },
      });
    }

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

      // Creative non-hiding section seam transitions (chamfered clip-path + depth settle on entry)
      gsap.utils.toArray<HTMLElement>('.seam-chamfer-entry').forEach((sec) => {
        gsap.fromTo(
          sec,
          {
            clipPath: 'polygon(0 44px, 100% 0, 100% 100%, 0 100%)',
          },
          {
            clipPath: 'polygon(0 0px, 100% 0, 100% 100%, 0 100%)',
            ease: 'none',
            scrollTrigger: {
              trigger: sec,
              start: 'top 95%',
              end: 'top 45%',
              scrub: 0.5,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.seam-iris-entry').forEach((sec) => {
        gsap.fromTo(
          sec,
          { clipPath: 'circle(16% at 50% 40%)', scale: 1.04 },
          {
            clipPath: 'circle(100% at 50% 50%)',
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sec,
              start: 'top 92%',
              end: 'top 35%',
              scrub: 0.6,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>('.seam-scale-entry').forEach((sec) => {
        gsap.fromTo(
          sec,
          { scale: 0.96, transformOrigin: 'center top' },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sec,
              start: 'top 95%',
              end: 'top 55%',
              scrub: 0.5,
            },
          }
        );
      });
    });

    return () => {
      mm.revert();
      zoneTrigger?.kill();
      zone?.classList.add('zone-light');
      gsap.ticker.remove(tick);
      window.removeEventListener('vancel:scroll-to', onScrollTo);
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
        <AwakeningIntro />
        <HeroSection />
        {/* On desktop with motion enabled, TrustStrip is pulled directly from the Hero 3D deck */}
        <div className={reducedMotion ? '' : 'lg:hidden'}>
          <TrustStripSection />
        </div>
        {/* <ProblemSection /> */}
        {/* <GuideSection /> */}
        <div ref={lightZoneRef} className="light-zone zone-light relative">
        <PillarsSection />
        <div className="seam-chamfer-entry">
          <PlanSection />
        </div>
        <div className="seam-iris-entry">
          <SuccessSection />
        </div>
        <TeamSection />
        </div>
        {/* <div className="seam-chamfer-entry">
          <CaseStudyTeaserSection />
        </div> */}
        {/* <div className="seam-scale-entry">
          <ResearchTeaserSection />
        </div> */}
        <ClosingCtaSection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
