import { motion } from "framer-motion";
import heroImage from "@/assets/hero-quantum.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Quantum wave functions visualized"
          className="w-full h-full object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-primary font-body tracking-[0.3em] uppercase text-sm mb-6"
        >
          Exploring the Subatomic Frontier
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="font-display text-5xl md:text-7xl lg:text-8xl font-bold leading-tight mb-8 text-glow"
        >
          The Quantum
          <br />
          <span className="italic text-primary">Universe</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto leading-relaxed"
        >
          From the elegant mathematics of Paul Dirac to the revolutionary promise
          of quantum computing — a journey into the fabric of reality itself.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="mt-12"
        >
          <a
            href="#quantum-mechanics"
            className="inline-block border border-primary/30 px-8 py-3 rounded-full text-primary font-body text-sm tracking-wider uppercase hover:bg-primary/10 transition-colors glow-border"
          >
            Begin the Journey
          </a>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2"
      >
        <div className="w-5 h-8 border-2 border-primary/40 rounded-full flex justify-center">
          <div className="w-1 h-2 bg-primary rounded-full mt-1 animate-pulse-glow" />
        </div>
      </motion.div>
    </section>
  );
};

export default HeroSection;
