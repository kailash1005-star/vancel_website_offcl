import { useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TeamSection } from '@/components/TeamSection';

/* /team: the team as its own page (ID cards on lanyards, values, careers hook). */
export function TeamPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Our team | Vancel';
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      <Navbar variant="page" />
      <main>
        <TeamSection standalone />
      </main>
      <Footer />
    </div>
  );
}
