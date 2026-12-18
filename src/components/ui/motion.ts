import type { Variants } from 'motion/react';

export const screenVariants: Variants = {
  initial: { opacity: 0, y: 18, scale: 0.985 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.99,
    transition: { duration: 0.18, ease: 'easeIn' },
  },
};

export const springPop = {
  type: 'spring',
  stiffness: 420,
  damping: 30,
  mass: 0.8,
} as const;
