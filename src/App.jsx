import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './components/Navbar.jsx';
import Preloader from './components/Preloader.jsx';
import HeroSection from './components/HeroSection.jsx';
import ProductCollectionsSection from './components/ProductCollectionsSection.jsx';
import Services from './components/Services/Services.jsx';
import ProjectsSection from './components/ProjectsSection.jsx';
import Panorama360Section from './components/Panorama360Section.jsx';
import ProcessSection from './components/ProcessSection.jsx';
import AboutSection from './components/AboutSection.jsx';
import ContactSection from './components/ContactSection.jsx';
import FooterParallax from './components/FooterParallax.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppIcon from './components/WhatsAppIcon.jsx';
import { CONTACT_INFO } from './data/skylarkData.js';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  useEffect(() => {
    // Ensure all ScrollTriggers across Hero, Collections, Projects, and FooterParallax
    // measure strictly in top-to-bottom order so pinned sections never collide.
    const sync = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    const raf = requestAnimationFrame(sync);
    window.addEventListener('load', sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('load', sync);
    };
  }, []);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-warm-ivory text-architectural-black">
      <Preloader />
      <Navbar />
      <main>
        <HeroSection />
        <ProductCollectionsSection />
        <ProjectsSection />
        <Panorama360Section />
        <Services />
        <ProcessSection />
        <AboutSection />
        <ContactSection />
      </main>
      <FooterParallax />
      <Footer />

      {/* Floating WhatsApp Official App Icon */}
      <a
        href={CONTACT_INFO.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Enquire on WhatsApp"
        className="fixed bottom-5 right-5 z-30 rounded-full shadow-[0_8px_24px_rgba(32,176,56,0.42)] flex items-center justify-center transition-transform duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-yellow"
      >
        <WhatsAppIcon badge={true} className="w-12 h-12 sm:w-14 sm:h-14" />
      </a>
    </div>
  );
}
