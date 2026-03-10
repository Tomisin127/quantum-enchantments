import { motion } from "framer-motion";
import diracPortrait from "@/assets/dirac-portrait.jpg";
import QuantumVisualizerCompact from "./QuantumVisualizerCompact";

const fadeInUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
};

const contributions = [
  {
    title: "The Dirac Equation",
    description:
      "Unified quantum mechanics with special relativity, describing the behavior of fermions. It naturally predicted the existence of antimatter before it was ever observed.",
  },
  {
    title: "Prediction of Antimatter",
    description:
      "The Dirac equation's solutions included negative energy states, leading Dirac to predict the positron — discovered by Carl Anderson in 1932.",
  },
  {
    title: "Quantum Field Theory",
    description:
      "Dirac laid the foundations for quantum electrodynamics (QED), the most precisely tested theory in all of science.",
  },
  {
    title: "Dirac Notation",
    description:
      "His bra-ket notation ⟨ψ|φ⟩ became the universal language of quantum mechanics, elegant in its simplicity and power.",
  },
];

const DiracSection = () => {
  return (
    <section className="section-gradient py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-5 gap-16 items-start">
          <motion.div
            {...fadeInUp}
            transition={{ duration: 0.8 }}
            className="lg:col-span-2"
          >
            <div className="sticky top-24">
              <div className="rounded-xl overflow-hidden glow-border mb-6">
                <img
                  src={diracPortrait}
                  alt="Paul Dirac portrait"
                  className="w-full h-auto"
                />
              </div>
              <p className="text-accent font-body tracking-[0.2em] uppercase text-xs mb-2">
                1902 — 1984
              </p>
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-4">
                Paul <span className="text-accent text-glow-gold italic">Dirac</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Nobel Prize in Physics, 1933. One of the most significant
                physicists of the 20th century, whose mathematical beauty
                reshaped our understanding of the universe.
              </p>
            </div>
          </motion.div>

          <div className="lg:col-span-3 space-y-6">
            {contributions.map((c, i) => (
              <motion.div
                key={c.title}
                {...fadeInUp}
                transition={{ duration: 0.7, delay: i * 0.12 }}
                className="bg-card border border-border rounded-xl p-8 hover:glow-border transition-shadow duration-500"
              >
                <h3 className="font-display text-xl font-bold mb-3 text-primary">
                  {c.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {c.description}
                </p>
              </motion.div>
            ))}

            <motion.div
              {...fadeInUp}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="bg-card border border-accent/20 rounded-xl p-10 text-center"
            >
              <p className="font-display text-2xl italic text-foreground leading-relaxed">
                "The laws of physics should have
                <br />
                <span className="text-accent">mathematical beauty.</span>"
              </p>
              <p className="text-accent mt-4 font-body text-sm tracking-wider">
                — Paul Dirac
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Quantum Visualizer Section - Compact Bounded */}
      <div className="max-w-7xl mx-auto px-6 mt-12">
        <QuantumVisualizerCompact />
      </div>
    </section>
  );
};

export default DiracSection;
