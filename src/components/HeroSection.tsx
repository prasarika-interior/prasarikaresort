import React from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { HeroContent } from '../types/resort';
import { ResortImage } from './ResortMedia';

interface HeroSectionProps {
  hero: HeroContent;
  onReserveClick: () => void;
  onExploreClick: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  hero,
  onReserveClick,
  onExploreClick,
}) => {
  return (
    <section
      id="home"
      className="relative w-full min-h-[82vh] sm:min-h-[88vh] flex items-center justify-center overflow-hidden bg-[#091710]"
    >
      {/* Background Resort Photo */}
      <div className="absolute inset-0">
        <ResortImage
          src={hero.imageUrl}
          alt="Prasarika Resort swimming pool and palm gardens"
          className="w-full h-full object-cover object-center"
          fallbackTitle="Prasarika Resort"
          loading="eager"
        />
        {/* Measured dark-emerald scrim for WCAG AA contrast across sunlit highlights */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(9,23,16,0.62) 0%, rgba(9,23,16,0.46) 45%, rgba(9,23,16,0.78) 100%)',
          }}
        />
      </div>

      {/* Centered Editorial Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 py-20 text-center flex flex-col items-center">
        <p className="text-[11px] sm:text-xs font-medium tracking-[0.26em] text-[#E5C982] mb-5">
          {hero.welcomeText}
        </p>

        <h1 className="font-serif text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[1.08] font-medium text-[#FDFBF7] max-w-3xl mb-6 drop-shadow-sm">
          {hero.heading}
        </h1>

        <div className="w-16 h-px bg-[#D4AF5A]/80 mb-6" aria-hidden="true" />

        <p className="text-base sm:text-lg text-[#F2ECE0]/92 max-w-xl leading-relaxed font-normal mb-9">
          {hero.subtext}
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button
            type="button"
            onClick={onReserveClick}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#C0953E] hover:bg-[#D4AF5A] text-[#091710] text-xs font-semibold tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shadow-md"
          >
            <span>{hero.ctaText || 'RESERVE YOUR STAY'}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#E5C982]/70 text-[#FDFBF7] hover:bg-[#FDFBF7]/10 text-xs font-medium tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>EXPLORE THE RETREAT</span>
          </button>
        </div>
      </div>

      {/* Scroll Indicator */}
      <button
        type="button"
        onClick={onExploreClick}
        aria-label="Scroll to The Retreat section"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-[#E5C982]/85 hover:text-[#FDFBF7] transition-colors cursor-pointer"
      >
        <span className="text-[10px] tracking-[0.22em]">SCROLL</span>
        <ChevronDown className="w-4 h-4" />
      </button>
    </section>
  );
};
