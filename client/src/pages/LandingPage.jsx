import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroSection from '../components/landing/HeroSection';
import FeaturedEvents from '../components/landing/FeaturedEvents';
import HowItWorks from '../components/landing/HowItWorks';
import { LANDING_SECTIONS, scrollToSection } from '../utils/scrollHelpers';

// Composes the Evently landing page and handles hash-based section scrolling
function LandingPage() {
  const location = useLocation();

  useEffect(() => {
    const hashId = location.hash ? location.hash.slice(1) : '';
    const targetId = location.state?.scrollTo || hashId;

    if (!targetId) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return undefined;
    }

    if (!LANDING_SECTIONS.includes(targetId)) {
      return undefined;
    }

    const frameId = window.requestAnimationFrame(() => {
      scrollToSection(targetId);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [location.hash, location.state]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-text">
      <Navbar />

      <main className="flex-1">
        <HeroSection />
        <FeaturedEvents />
        <HowItWorks />
      </main>

      <Footer />
    </div>
  );
}

export default LandingPage;
