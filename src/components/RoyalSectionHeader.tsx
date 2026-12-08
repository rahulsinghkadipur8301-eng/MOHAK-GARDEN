import type { ReactNode } from 'react';
import { useRevealOnce } from './LuxuryGlassScroll';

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
 * Architectural Editorial Section Header with lightweight CSS GPU reveal choreography.
 * Flanking champagne hairlines draw outward while eyebrow, headline, and subtitle
 * settle in smoothly with Apple-style easing.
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
  const { ref, visible } = useRevealOnce<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`reveal-header ${visible ? 'reveal-visible' : ''} ${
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
        <span
          aria-hidden="true"
          className={`h-[1px] w-5 sm:w-8 origin-right transition-transform duration-500 ease-out ${
            visible ? 'scale-x-100' : 'scale-x-0'
          } ${isDark ? 'bg-[#C9A96E]/80' : 'bg-[#8E6E42]/70'}`}
        />
        <p
          className={`font-sans text-[10px] sm:text-xs font-semibold tracking-[0.16em] sm:tracking-[0.18em] ${
            isDark ? 'text-[#E2C894]' : 'text-[#8E6E42]'
          }`}
        >
          {eyebrow}
        </p>
        {isCentered && (
          <span
            aria-hidden="true"
            className={`h-[1px] w-5 sm:w-8 origin-left transition-transform duration-500 ease-out ${
              visible ? 'scale-x-100' : 'scale-x-0'
            } ${isDark ? 'bg-[#C9A96E]/80' : 'bg-[#8E6E42]/70'}`}
          />
        )}
      </div>

      {/* Editorial Display Title */}
      <h2
        className={`max-w-3xl font-display text-[28px] sm:text-5xl lg:text-[54px] font-medium tracking-[-0.015em] leading-[1.15] sm:leading-[1.1] text-balance ${
          isDark ? 'text-[#FDFBF7]' : 'text-[#161412]'
        }`}
      >
        {title}
      </h2>

      {subtitle && (
        <p
          className={`hidden sm:block mt-4 font-sans text-sm sm:text-base leading-relaxed text-balance max-w-2xl ${
            isDark ? 'text-[#D8CFC2]' : 'text-[#524B43]'
          }`}
        >
          {subtitle}
        </p>
      )}

      {children && (
        <div
          className={`mt-4 sm:mt-7 flex flex-wrap items-center gap-2 sm:gap-3 w-full ${
            isCentered ? 'justify-center' : 'justify-start'
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
