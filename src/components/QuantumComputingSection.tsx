import { motion } from "framer-motion";
import quantumComputer from "@/assets/quantum-computer.jpg";

const fadeInUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
};

const milestones = [
  { year: "1981", event: "Richard Feynman proposes quantum computing" },
  { year: "1994", event: "Peter Shor develops quantum factoring algorithm" },
  { year: "2019", event: "Google claims quantum supremacy with Sycamore" },
  { year: "2023", event: "IBM unveils 1,121-qubit Condor processor" },
  { year: "2025", event: "Race toward fault-tolerant quantum computers" },
];

const QuantumComputingSection = () => {
  return (
    <section className="py-32 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div {...fadeInUp} transition={{ duration: 0.8 }}>
            <p className="text-accent font-body tracking-[0.2em] uppercase text-xs mb-4">
              The Future
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
              Quantum <span className="text-accent text-glow-gold">Computing</span>
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8">
              Classical computers use bits — zeros and ones. Quantum computers
              use <span className="text-primary">qubits</span>, which can exist
              in superposition of both states simultaneously. This isn't just
              faster computing — it's a fundamentally different way of
              processing information.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              From breaking cryptography to simulating molecules for drug
              discovery, quantum computing promises to solve problems that would
              take classical computers longer than the age of the universe.
            </p>
          </motion.div>

          <motion.div
            {...fadeInUp}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="rounded-xl overflow-hidden glow-border">
              <img
                src={quantumComputer}
                alt="Quantum computer processor"
                className="w-full h-auto"
              />
            </div>
          </motion.div>
        </div>

        <motion.div
          {...fadeInUp}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-24"
        >
          <h3 className="font-display text-2xl font-bold text-center mb-12">
            Key Milestones
          </h3>
          <div className="relative">
            <div className="absolute left-1/2 -translate-x-px top-0 bottom-0 w-px bg-border hidden md:block" />
            <div className="space-y-8">
              {milestones.map((m, i) => (
                <motion.div
                  key={m.year}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className={`flex flex-col md:flex-row items-center gap-4 ${
                    i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                  }`}
                >
                  <div className={`md:w-5/12 ${i % 2 === 0 ? "md:text-right" : "md:text-left"}`}>
                    <span className="text-accent font-display text-xl font-bold">
                      {m.year}
                    </span>
                    <p className="text-muted-foreground text-sm mt-1">{m.event}</p>
                  </div>
                  <div className="w-3 h-3 rounded-full bg-primary animate-pulse-glow shrink-0" />
                  <div className="md:w-5/12" />
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default QuantumComputingSection;
