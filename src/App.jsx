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
    <div className="min-h-screen bg-warm-ivory text-architectural-black">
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

      {/* Floating WhatsApp Enquiry Button */}
      <a
        href="#contact"
        aria-label="Enquire on WhatsApp"
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-gutter-sm bg-brand-yellow text-architectural-black px-gutter-md py-gutter-sm border border-architectural-black font-label text-label-sm uppercase tracking-widest hover:bg-secondary-gold transition-colors"
      >
        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
          chat
        </span>
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  );
}
