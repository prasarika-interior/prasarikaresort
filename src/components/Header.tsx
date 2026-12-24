import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  ArrowRight,
  Menu,
  X,
  Phone,
  MapPin,
  Lock,
} from 'lucide-react';
import type { TopBarContent } from '../types/resort';
import { ResortLogoMark } from './ResortMedia';

interface HeaderProps {
  topBar: TopBarContent;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
  isAdminUnlocked: boolean;
}

interface DropdownGroup {
  id: string;
  label: string;
  target: string;
  items: { label: string; target: string }[];
}

const DROPDOWN_MENUS: Record<string, DropdownGroup> = {
  retreat: {
    id: 'retreat',
    label: 'THE RETREAT',
    target: 'retreat',
    items: [
      { label: 'About Our Sanctuary', target: 'retreat' },
      { label: 'Watch Our Resort', target: 'video' },
      { label: 'Guest Stories', target: 'reviews' },
    ],
  },
  stay: {
    id: 'stay',
    label: 'STAY',
    target: 'stay',
    items: [
      { label: 'Deluxe Room', target: 'stay' },
      { label: 'Family Room', target: 'stay' },
      { label: 'Premium Villa', target: 'stay' },
    ],
  },
  experiences: {
    id: 'experiences',
    label: 'EXPERIENCES',
    target: 'experiences',
    items: [
      { label: 'Swimming Pool & Garden', target: 'experiences' },
      { label: 'Kids Play & Indoor Games', target: 'experiences' },
      { label: 'Spa & Nature View', target: 'experiences' },
    ],
  },
};

export const Header: React.FC<HeaderProps> = ({
  topBar,
  onNavigate,
  onOpenAdmin,
  isAdminUnlocked,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  const phoneDigits = topBar.phoneNumber.replace(/\D/g, '');
  const telHref = `tel:+${phoneDigits.length === 10 ? '91' + phoneDigits : phoneDigits}`;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLinkClick = (target: string) => {
    setOpenDropdown(null);
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Dark Green Top Bar */}
      <div className="bg-[#091710] text-[#E9E1D0] border-b border-[#D4AF5A]/20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-[11px] sm:text-xs tracking-wide">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#D4AF5A] shrink-0" />
            <span className="truncate">{topBar.locationText}</span>
          </div>
          <a
            href={telHref}
            className="flex items-center gap-1.5 text-[#E5C982] hover:text-white transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <Phone className="w-3 h-3 shrink-0" />
            <span>
              {topBar.callLabel} {topBar.phoneNumber}
            </span>
          </a>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        ref={navRef}
        className={`w-full transition-colors duration-200 border-b ${
          scrolled
            ? 'bg-[#FDFBF7]/98 backdrop-blur-md border-[#E5DBCA] shadow-sm'
            : 'bg-[#FDFBF7] border-[#E5DBCA]/80'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[76px] flex items-center justify-between gap-4">
          {/* Brand Logo + Wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-3 text-left shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C0953E] rounded-sm"
            aria-label="Prasarika Resort Home"
          >
            <ResortLogoMark size="md" className="hidden sm:block ring-[#C0953E]/75" />
            <ResortLogoMark size="sm" className="sm:hidden ring-[#C0953E]/75" />
            <span className="font-serif text-lg sm:text-xl xl:text-[22px] font-semibold tracking-[0.06em] text-[#0F2418] whitespace-nowrap shrink-0">
              PRASARIKA RESORT
            </span>
          </button>

          {/* Center Navigation — Desktop */}
          <nav
            aria-label="Primary Navigation"
            className="hidden xl:flex items-center gap-4 2xl:gap-5 text-[11px] font-medium tracking-[0.11em] text-[#1E3527]"
          >
            <button
              type="button"
              onClick={() => handleLinkClick('home')}
              className="py-2 hover:text-[#9E772C] transition-colors whitespace-nowrap shrink-0 cursor-pointer relative group"
            >
              HOME
              <span className="absolute left-0 right-0 bottom-1 h-px bg-[#C0953E] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </button>

            {(['retreat', 'stay', 'experiences'] as const).map((key) => {
              const group = DROPDOWN_MENUS[key];
              const isOpen = openDropdown === key;
              return (
                <div
                  key={key}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(key)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => handleLinkClick(group.target)}
                    aria-expanded={isOpen}
                    className="py-2 flex items-center gap-1 hover:text-[#9E772C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#9E772C]' : 'text-[#5A6C61]'
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="absolute left-0 top-full pt-1 w-52 z-50">
                      <div className="bg-[#FDFBF7] border border-[#E5DBCA] shadow-lg py-1.5">
                        {group.items.map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => handleLinkClick(item.target)}
                            className="w-full text-left px-4 py-2 text-[12px] tracking-normal font-normal text-[#1E3527] hover:bg-[#F2ECE0] hover:text-[#0F2418] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => handleLinkClick('dining')}
              className="py-2 hover:text-[#9E772C] transition-colors whitespace-nowrap shrink-0 cursor-pointer relative group"
            >
              DINING
              <span className="absolute left-0 right-0 bottom-1 h-px bg-[#C0953E] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('celebrations')}
              className="py-2 hover:text-[#9E772C] transition-colors whitespace-nowrap shrink-0 cursor-pointer relative group"
            >
              CELEBRATIONS
              <span className="absolute left-0 right-0 bottom-1 h-px bg-[#C0953E] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('gallery')}
              className="py-2 hover:text-[#9E772C] transition-colors whitespace-nowrap shrink-0 cursor-pointer relative group"
            >
              GALLERY
              <span className="absolute left-0 right-0 bottom-1 h-px bg-[#C0953E] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="py-2 hover:text-[#9E772C] transition-colors whitespace-nowrap shrink-0 cursor-pointer relative group"
            >
              CONTACT
              <span className="absolute left-0 right-0 bottom-1 h-px bg-[#C0953E] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenDropdown(null);
                onOpenAdmin();
              }}
              className={`py-2 flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isAdminUnlocked
                  ? 'text-[#9E772C] font-semibold'
                  : 'hover:text-[#9E772C]'
              }`}
            >
              <Lock className="w-3 h-3" />
              <span>ADMIN</span>
            </button>
          </nav>

          {/* Right Action Button + Mobile Menu Button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="hidden sm:inline-flex items-center gap-2 px-4 lg:px-5 py-2.5 bg-[#C0953E] hover:bg-[#A67F2E] text-[#091710] text-[11px] font-semibold tracking-[0.1em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2418]"
            >
              <span>RESERVE YOUR STAY</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="xl:hidden w-10 h-10 flex items-center justify-center text-[#0F2418] hover:bg-[#F2ECE0] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileOpen && (
          <div className="xl:hidden bg-[#FDFBF7] border-t border-[#E5DBCA] max-h-[75vh] overflow-y-auto luxury-scroll">
            <div className="px-5 py-4 space-y-1">
              <button
                type="button"
                onClick={() => handleLinkClick('home')}
                className="w-full text-left py-3 text-xs font-medium tracking-[0.12em] text-[#0F2418] border-b border-[#E5DBCA]/60 cursor-pointer"
              >
                HOME
              </button>

              {(['retreat', 'stay', 'experiences'] as const).map((key) => {
                const group = DROPDOWN_MENUS[key];
                const expanded = mobileExpanded === key;
                return (
                  <div key={key} className="border-b border-[#E5DBCA]/60">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleLinkClick(group.target)}
                        className="flex-1 text-left py-3 text-xs font-medium tracking-[0.12em] text-[#0F2418] cursor-pointer"
                      >
                        {group.label}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMobileExpanded(expanded ? null : key)}
                        aria-label={`Toggle ${group.label} submenu`}
                        className="p-2 text-[#5A6C61] cursor-pointer"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            expanded ? 'rotate-180 text-[#9E772C]' : ''
                          }`}
                        />
                      </button>
                    </div>
                    {expanded && (
                      <div className="pb-2 pl-4 space-y-1">
                        {group.items.map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => handleLinkClick(item.target)}
                            className="block w-full text-left py-2 text-sm text-[#3B4C41] hover:text-[#0F2418] cursor-pointer"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {[
                { label: 'DINING', target: 'dining' },
                { label: 'CELEBRATIONS', target: 'celebrations' },
                { label: 'GALLERY', target: 'gallery' },
                { label: 'CONTACT', target: 'contact' },
              ].map((link) => (
                <button
                  key={link.target}
                  type="button"
                  onClick={() => handleLinkClick(link.target)}
                  className="w-full text-left py-3 text-xs font-medium tracking-[0.12em] text-[#0F2418] border-b border-[#E5DBCA]/60 cursor-pointer"
                >
                  {link.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAdmin();
                }}
                className="w-full flex items-center gap-2 py-3 text-xs font-medium tracking-[0.12em] text-[#9E772C] border-b border-[#E5DBCA]/60 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>ADMIN</span>
              </button>

              <div className="pt-3 pb-1">
                <button
                  type="button"
                  onClick={() => handleLinkClick('contact')}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-[#C0953E] text-[#091710] text-xs font-semibold tracking-[0.12em] cursor-pointer"
                >
                  <span>RESERVE YOUR STAY</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
