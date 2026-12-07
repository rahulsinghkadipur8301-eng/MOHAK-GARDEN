import { motion, useScroll, useSpring } from 'motion/react';

/**
 * Refined architectural scroll-progress indicator.
 * Keeps the viewport completely free of random 3D objects or unrelated graphics,
 * letting Mohak Garden City's actual architectural imagery remain the hero.
 */
export function ArchitecturalBackdrop() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
      className="fixed top-0 inset-x-0 z-50 h-[2px] bg-gradient-to-r from-[#8E6E42] via-[#C9A96E] to-[#E6CFA3] pointer-events-none"
    />
  );
}
