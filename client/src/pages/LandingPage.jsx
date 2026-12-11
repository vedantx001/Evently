import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroSection from '../components/landing/HeroSection';
import FeaturedEvents from '../components/landing/FeaturedEvents';
import HowItWorks from '../components/landing/HowItWorks';

// Composes the five sections of the Evently landing page
function LandingPage() {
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
