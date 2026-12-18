import { StoreProvider } from "../context/StoreContext";
import Landing3DIntro from "../components/Landing3DIntro";
import NavbarAndHero, { TickerStrip } from "../components/NavbarAndHero";
import Section3DReveal from "../components/Section3DReveal";
import SixMoodsSection from "../components/SixMoodsSection";
import TryTheLookSection from "../components/TryTheLookSection";
import PickASilkSection from "../components/PickASilkSection";
import TheRackSection from "../components/TheRackSection";
import TheMuseSection from "../components/TheMuseSection";
import BridalCollectionSection from "../components/BridalCollectionSection";
import FooterAndModals from "../components/FooterAndModals";
import SilkSareeAssistant from "../components/SilkSareeAssistant";

export default function HomePage() {
  return (
    <StoreProvider>
      <Landing3DIntro />
      <main className="min-h-screen w-full bg-white">
        <NavbarAndHero />
        <Section3DReveal>
          <SixMoodsSection />
        </Section3DReveal>
        <Section3DReveal>
          <TryTheLookSection />
        </Section3DReveal>
        <TickerStrip />
        <Section3DReveal>
          <PickASilkSection />
        </Section3DReveal>
        <Section3DReveal>
          <TheRackSection />
        </Section3DReveal>
        <Section3DReveal>
          <TheMuseSection />
        </Section3DReveal>
        <TickerStrip />
        <Section3DReveal>
          <BridalCollectionSection />
        </Section3DReveal>
        <FooterAndModals />
        <SilkSareeAssistant />
      </main>
    </StoreProvider>
  );
}
