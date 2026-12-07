import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { APPLE_LUXURY_EASE } from './LuxuryGlassScroll';

interface RoyalSectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  theme?: 'light' | 'dark';
  align?: 'center' | 'left';
  children?: ReactNode;
  className?: string;
}

/**
 * Architectural Editorial Section Header with Apple-Level Scroll Choreography.
 * Flanking champagne hairlines draw outward while eyebrow, headline, and subtitle
 * settle in smoothly with GPU-composited easing.
 */
export function RoyalSectionHeader({
  eyebrow,
  title,
  subtitle,
  theme = 'light',
  align = 'center',
  children,
  className = 'mb-7 sm:mb-14',
}: RoyalSectionHeaderProps) {
  const isDark = theme === 'dark';
  const isCentered = align === 'center';

  return (
    <motion.div
      initial={{ opacity: 0.25, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.02 }}
      transition={{ duration: 0.58, ease: APPLE_LUXURY_EASE }}
      className={`${
        isCentered
          ? 'mx-auto max-w-4xl text-center flex flex-col items-center'
          : 'max-w-2xl text-left flex flex-col items-start'
      } ${className}`}
    >
      {/* Quiet Architectural Eyebrow with Drawing Hairline Rules */}
      <div
        className={`flex items-center gap-2.5 sm:gap-3 mb-2 sm:mb-3 ${
          isCentered ? 'justify-center' : 'justify-start'
        }`}
      >
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.02 }}
          transition={{ duration: 0.56, delay: 0.05, ease: APPLE_LUXURY_EASE }}
          className={`h-[1px] w-5 sm:w-8 origin-right ${
            isDark ? 'bg-[#C9A96E]/80' : 'bg-[#8E6E42]/70'
          }`}
        />
        <p
          className={`font-sans text-[10px] sm:text-xs font-semibold tracking-[0.16em] sm:tracking-[0.18em] ${
            isDark ? 'text-[#E2C894]' : 'text-[#8E6E42]'
          }`}
        >
          {eyebrow}
        </p>
        {isCentered && (
          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.02 }}
            transition={{ duration: 0.56, delay: 0.05, ease: APPLE_LUXURY_EASE }}
            className={`h-[1px] w-5 sm:w-8 origin-left ${
              isDark ? 'bg-[#C9A96E]/80' : 'bg-[#8E6E42]/70'
            }`}
          />
        )}
      </div>

      {/* Editorial Display Title */}
      <motion.h2
        initial={{ opacity: 0.25, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.02 }}
        transition={{ duration: 0.6, delay: 0.04, ease: APPLE_LUXURY_EASE }}
        className={`max-w-3xl font-display text-[28px] sm:text-5xl lg:text-[54px] font-medium tracking-[-0.015em] leading-[1.15] sm:leading-[1.1] text-balance ${
          isDark ? 'text-[#FDFBF7]' : 'text-[#161412]'
        }`}
      >
        {title}
      </motion.h2>

      {subtitle && (
        <motion.p
          initial={{ opacity: 0.2, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.02 }}
          transition={{ duration: 0.58, delay: 0.09, ease: APPLE_LUXURY_EASE }}
          className={`hidden sm:block mt-4 font-sans text-sm sm:text-base leading-relaxed text-balance max-w-2xl ${
            isDark ? 'text-[#D8CFC2]' : 'text-[#524B43]'
          }`}
        >
          {subtitle}
        </motion.p>
      )}

      {children && (
        <motion.div
          initial={{ opacity: 0.25, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.02 }}
          transition={{ duration: 0.56, delay: 0.13, ease: APPLE_LUXURY_EASE }}
          className={`mt-4 sm:mt-7 flex flex-wrap items-center gap-2 sm:gap-3 w-full ${
            isCentered ? 'justify-center' : 'justify-start'
          }`}
        >
          {children}
        </motion.div>
      )}
    </motion.div>
  );
}
