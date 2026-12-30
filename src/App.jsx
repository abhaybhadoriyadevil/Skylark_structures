import { lazy, Suspense, useEffect, useState } from 'react';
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
import HomePackagesSection from './components/construction/HomePackagesSection.jsx';
import ContactSection from './components/ContactSection.jsx';
import FooterParallax from './components/FooterParallax.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppIcon from './components/WhatsAppIcon.jsx';
import { CONTACT_INFO } from './data/skylarkData.js';
import { getRouteState } from './utils/navigation.js';

const ConstructionPackages = lazy(() => import('./pages/ConstructionPackages.jsx'));

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [route, setRoute] = useState(() => getRouteState());

  useEffect(() => {
    const onPopState = () => setRoute(getRouteState());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (route.page !== 'home') return;
    // Ensure all ScrollTriggers across Hero, Collections, Projects, and FooterParallax
    // measure strictly in top-to-bottom order so pinned sections never collide.
    const sync = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    const raf = requestAnimationFrame(sync);
    window.addEventListener('load', sync);
    if (route.hash) {
      const targetId = route.hash.replace(/^#/, '');
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('load', sync);
    };
  }, [route.page, route.hash]);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-warm-ivory text-architectural-black">
      {route.page === 'home' && <Preloader />}
      <Navbar activePage={route.page} />
      <main>
        {route.page === 'packages' ? (
          <Suspense
            fallback={
              <div className="min-h-[70vh] bg-architectural-black text-pure-white flex items-center justify-center pt-20">
                <span className="font-label text-label-sm uppercase tracking-[0.2em] text-[#F5D77A]">
                  Loading Construction Packages…
                </span>
              </div>
            }
          >
            <ConstructionPackages
              initialPackageId={route.packageId}
              initialSection={route.section}
            />
          </Suspense>
        ) : (
          <>
            <HeroSection />
            <ProductCollectionsSection />
            <ProjectsSection />
            <Panorama360Section />
            <Services />
            <ProcessSection />
            <AboutSection />
            <HomePackagesSection />
            <ContactSection />
          </>
        )}
      </main>
      {route.page === 'home' && <FooterParallax />}
      <Footer />

      {/* Floating WhatsApp Official App Icon */}
      <a
        href={CONTACT_INFO.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Enquire on WhatsApp"
        className={`fixed right-5 z-30 rounded-full shadow-[0_8px_24px_rgba(32,176,56,0.42)] flex items-center justify-center transition-transform duration-200 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-yellow ${
          route.page === 'packages' ? 'bottom-20 lg:bottom-5' : 'bottom-5'
        }`}
      >
        <WhatsAppIcon badge={true} className="w-12 h-12 sm:w-14 sm:h-14" />
      </a>
    </div>
  );
}
