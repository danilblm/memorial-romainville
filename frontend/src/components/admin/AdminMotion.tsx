import { motion } from "framer-motion";
import { ReactNode } from "react";

// Animations de l'administration : courtes et discrètes, pour ne pas ralentir le travail.
// Avec « réduire les animations » (MotionConfig dans App.tsx), seuls les fondus restent.

// Délai d'apparition d'un élément de liste : léger décalage, plafonné pour les longues listes
export const staggerDelay = (index: number, start = 0) => start + Math.min(index * 0.03, 0.3);

// Bloc qui apparaît en fondu en montant légèrement
export const AdminAppear = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);
