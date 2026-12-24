import React from 'react';
import { Phone, MapPin, Mail, MessageCircle } from 'lucide-react';
import type { ContactContent } from '../types/resort';
import { ResortLogoMark } from './ResortMedia';
import { buildWhatsAppUrl } from '../lib/firebase';

interface FooterProps {
  contact: ContactContent;
  onNavigate: (sectionId: string) => void;
  onOpenLegal: (type: 'terms' | 'privacy') => void;
}

export const Footer: React.FC<FooterProps> = ({
  contact,
  onNavigate,
  onOpenLegal,
}) => {
  const phoneDigits = contact.phone.replace(/\D/g, '');
  const telHref = `tel:+${phoneDigits.length === 10 ? '91' + phoneDigits : phoneDigits}`;
  const waHref = buildWhatsAppUrl(
    contact.whatsappNumber,
    'Hello Prasarika Resort, I would like to know more about booking a stay.'
  );

  return (
    <footer className="bg-[#091710] text-[#E9E1D0] border-t border-[#D4AF5A]/25">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4 mb-5">
              <ResortLogoMark size="lg" />
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl tracking-[0.06em] text-[#FDFBF7]">
                  PRASARIKA RESORT
                </h2>
                <p className="text-xs tracking-[0.16em] text-[#D4AF5A] mt-0.5">
                  BARMASIA · DHANBAD
                </p>
              </div>
            </div>
            <p className="text-sm text-[#CFC7B6] leading-relaxed max-w-sm">
              A peaceful luxury retreat destination where nature, warm hospitality,
              fine dining, and timeless celebrations come together.
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] text-[#D4AF5A] mb-5">
              QUICK LINKS
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', target: 'home' },
                { label: 'The Retreat', target: 'retreat' },
                { label: 'Stay & Rooms', target: 'stay' },
                { label: 'Experiences', target: 'experiences' },
                { label: 'Dining', target: 'dining' },
                { label: 'Celebrations', target: 'celebrations' },
                { label: 'Gallery', target: 'gallery' },
                { label: 'Contact', target: 'contact' },
              ].map((item) => (
                <li key={item.target}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.target)}
                    className="text-[#D8D1C2] hover:text-[#E5C982] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-4">
            <h3 className="text-[11px] font-semibold tracking-[0.2em] text-[#D4AF5A] mb-5">
              CONTACT DETAILS
            </h3>
            <div className="space-y-3.5 text-sm text-[#D8D1C2]">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF5A] shrink-0 mt-0.5" />
                <span>{contact.address}</span>
              </p>
              <a
                href={telHref}
                className="flex items-center gap-2.5 hover:text-[#E5C982] transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#D4AF5A] shrink-0" />
                <span>{contact.phone}</span>
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-[#E5C982] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#D4AF5A] shrink-0" />
                <span>WhatsApp Enquiries</span>
              </a>
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-2.5 hover:text-[#E5C982] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#D4AF5A] shrink-0" />
                  <span>{contact.email}</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-14 pt-6 border-t border-[#D4AF5A]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#BFB6A4]">
          <p>© {new Date().getFullYear()} Prasarika Resort. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-[#E5C982] transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[#E5C982] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
