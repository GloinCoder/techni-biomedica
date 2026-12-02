import { ContactSection } from "@/components/landing/ContactSection";
import { Coverage } from "@/components/landing/Coverage";
import { Footer } from "@/components/landing/Footer";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Hero } from "@/components/landing/Hero";
import { Services } from "@/components/landing/Services";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Services />
        <Coverage />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
