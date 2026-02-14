import { motion } from "framer-motion";

const FooterSection = () => {
  return (
    <footer className="py-20 px-6 border-t border-border">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="max-w-4xl mx-auto text-center"
      >
        <p className="font-display text-3xl md:text-4xl font-bold mb-4 text-glow">
          The quantum world awaits.
        </p>
        <p className="text-muted-foreground text-sm">
          A tribute to the beauty of physics and the minds that unveiled it.
        </p>
        <div className="mt-8 flex justify-center gap-1">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="w-1 h-1 rounded-full bg-primary/40"
              style={{ animationDelay: `${i * 0.3}s` }}
            />
          ))}
        </div>
      </motion.div>
    </footer>
  );
};

export default FooterSection;
