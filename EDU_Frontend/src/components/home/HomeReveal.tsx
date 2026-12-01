import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface HomeRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export default function HomeReveal({ children, className, delay = 0 }: HomeRevealProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some', margin: '0px 0px -24px 0px' }}
      transition={{ duration: reducedMotion ? 0 : 0.6, delay: reducedMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
