import { motion } from "framer-motion";
import { Atom, Waves, Zap } from "lucide-react";

const concepts = [
  {
    icon: Waves,
    title: "Wave-Particle Duality",
    description:
      "Matter exhibits both wave and particle properties. An electron isn't simply a tiny ball — it's a probability wave that collapses upon observation.",
  },
  {
    icon: Atom,
    title: "Superposition",
    description:
      "Quantum systems exist in multiple states simultaneously until measured. Schrödinger's cat is both alive and dead — until you open the box.",
  },
  {
    icon: Zap,
    title: "Entanglement",
    description:
      "Two particles become correlated so that the quantum state of one instantly influences the other, regardless of distance. Einstein called it 'spooky action.'",
  },
];

const fadeInUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
};

const QuantumMechanicsSection = () => {
  return (
    <section id="quantum-mechanics" className="section-gradient py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div {...fadeInUp} transition={{ duration: 0.8 }} className="text-center mb-20">
          <p className="text-primary font-body tracking-[0.2em] uppercase text-xs mb-4">
            The Foundation
          </p>
          <h2 className="font-display text-4xl md:text-6xl font-bold mb-6">
            Quantum Mechanics
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg leading-relaxed">
            The most successful theory in physics, governing the behavior of
            matter and energy at the smallest scales. It defies intuition — and
            yet, it works with breathtaking precision.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {concepts.map((concept, i) => (
            <motion.div
              key={concept.title}
              {...fadeInUp}
              transition={{ duration: 0.7, delay: i * 0.15 }}
              className="bg-card border border-border rounded-xl p-8 hover:glow-border transition-shadow duration-500"
            >
              <concept.icon className="w-8 h-8 text-primary mb-6" />
              <h3 className="font-display text-xl font-bold mb-3">
                {concept.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                {concept.description}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          {...fadeInUp}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-20 bg-card border border-border rounded-xl p-10 text-center"
        >
          <p className="font-display text-2xl md:text-3xl italic text-foreground leading-relaxed">
            "If you think you understand quantum mechanics,
            <br />
            you don't understand quantum mechanics."
          </p>
          <p className="text-primary mt-4 font-body text-sm tracking-wider">
            — Richard Feynman
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default QuantumMechanicsSection;
