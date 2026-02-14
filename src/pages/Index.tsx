import HeroSection from "@/components/HeroSection";
import QuantumMechanicsSection from "@/components/QuantumMechanicsSection";
import QuantumComputingSection from "@/components/QuantumComputingSection";
import DiracSection from "@/components/DiracSection";
import FooterSection from "@/components/FooterSection";

const Index = () => {
  return (
    <main className="bg-background min-h-screen">
      <HeroSection />
      <QuantumMechanicsSection />
      <QuantumComputingSection />
      <DiracSection />
      <FooterSection />
    </main>
  );
};

export default Index;
