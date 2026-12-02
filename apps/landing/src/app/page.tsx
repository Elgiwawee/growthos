import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { FourPanelFanSection } from '@/components/FourPanelFanSection';
import { CategoryStrip } from '@/components/CategoryStrip';
import { HowItWorks } from '@/components/HowItWorks';
import { AudienceSection } from '@/components/AudienceSection';
import { FaqSection } from '@/components/FaqSection';
import { FinalCta } from '@/components/FinalCta';
import { Footer } from '@/components/Footer';

export default function LandingPage() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <FourPanelFanSection />
        <CategoryStrip />
        <HowItWorks />
        <AudienceSection />
        <FaqSection />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
