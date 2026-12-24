import React, { useState } from 'react';
import {
  ArrowRight,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Star,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Mail,
} from 'lucide-react';
import type { ResortContent, GalleryItem } from '../types/resort';
import { ResortImage } from './ResortMedia';
import { buildWhatsAppUrl, getYoutubeEmbedUrl } from '../lib/firebase';

interface ResortSectionsProps {
  content: ResortContent;
  onReserveRoom: (roomName: string) => void;
  selectedRoomHint: string;
  onClearRoomHint: () => void;
}

export const ResortSections: React.FC<ResortSectionsProps> = ({
  content,
  onReserveRoom,
  selectedRoomHint,
  onClearRoomHint,
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [formState, setFormState] = useState({
    name: '',
    phone: '',
    checkIn: '',
    checkOut: '',
    guests: '2',
    message: '',
  });
  const [formError, setFormError] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  const phoneDigits = content.contact.phone.replace(/\D/g, '');
  const telHref = `tel:+${phoneDigits.length === 10 ? '91' + phoneDigits : phoneDigits}`;
  const whatsappDirectUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    'Hello Prasarika Resort, I would like to enquire about room availability and stays.'
  );
  const celebrationsWhatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    'Hello Prasarika Resort, I would like to enquire about hosting a Wedding / Celebration / Banquet event at your resort.'
  );

  const embedUrl = getYoutubeEmbedUrl(content.video.youtubeUrl);

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const showPrevImage = () => {
    if (lightboxIndex === null || content.gallery.items.length === 0) return;
    setLightboxIndex(
      (lightboxIndex - 1 + content.gallery.items.length) % content.gallery.items.length
    );
  };

  const showNextImage = () => {
    if (lightboxIndex === null || content.gallery.items.length === 0) return;
    setLightboxIndex((lightboxIndex + 1) % content.gallery.items.length);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!formState.name.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!formState.phone.trim() || formState.phone.replace(/\D/g, '').length < 8) {
      setFormError('Please enter a valid phone number.');
      return;
    }

    const lines = [
      'Hello Prasarika Resort — New Booking Enquiry',
      '',
      `Name: ${formState.name.trim()}`,
      `Phone: ${formState.phone.trim()}`,
      selectedRoomHint ? `Preferred Room: ${selectedRoomHint}` : null,
      formState.checkIn ? `Check-in Date: ${formState.checkIn}` : null,
      formState.checkOut ? `Check-out Date: ${formState.checkOut}` : null,
      `Number of Guests: ${formState.guests}`,
      formState.message.trim() ? `Message: ${formState.message.trim()}` : null,
    ].filter(Boolean);

    const waUrl = buildWhatsAppUrl(content.contact.whatsappNumber, lines.join('\n'));
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    setFormSubmitted(true);
  };

  const currentLightboxItem: GalleryItem | null =
    lightboxIndex !== null ? content.gallery.items[lightboxIndex] || null : null;

  return (
    <>
      {/* 2. THE RETREAT SECTION — About Us */}
      <section id="retreat" className="bg-[#FAF7F0] py-20 lg:py-28 scroll-mt-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 relative">
              <div className="aspect-[4/3] lg:aspect-auto lg:h-full min-h-[340px] w-full overflow-hidden border border-[#E5DBCA] bg-[#EAE2D3]">
                <ResortImage
                  src={content.retreat.imageUrl}
                  alt={content.retreat.heading}
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                  fallbackTitle="The Retreat"
                />
              </div>
              <div className="hidden sm:block absolute -bottom-4 -right-4 w-28 h-28 border border-[#C0953E]/45 -z-0 pointer-events-none" />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#9E772C] mb-4">
                {content.retreat.kicker}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] leading-[1.14] text-[#0F2418] mb-6">
                {content.retreat.heading}
              </h2>
              <div className="w-12 h-px bg-[#C0953E] mb-6" aria-hidden="true" />
              <p className="text-[15px] sm:text-base text-[#34463B] leading-[1.75] mb-4 max-w-[62ch]">
                {content.retreat.description}
              </p>
              <p className="text-[15px] sm:text-base text-[#4A5C51] leading-[1.75] mb-8 max-w-[62ch]">
                {content.retreat.secondaryDescription}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#E5DBCA]">
                <div>
                  <h3 className="font-serif text-xl font-medium text-[#0F2418] mb-1.5">
                    {content.retreat.highlightOneTitle}
                  </h3>
                  <p className="text-sm text-[#4A5C51] leading-relaxed">
                    {content.retreat.highlightOneText}
                  </p>
                </div>
                <div>
                  <h3 className="font-serif text-xl font-medium text-[#0F2418] mb-1.5">
                    {content.retreat.highlightTwoTitle}
                  </h3>
                  <p className="text-sm text-[#4A5C51] leading-relaxed">
                    {content.retreat.highlightTwoText}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. STAY SECTION — Rooms */}
      <section id="stay" className="bg-white py-20 lg:py-28 border-t border-[#E5DBCA]/70 scroll-mt-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14 lg:mb-16">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#9E772C] mb-3">
              STAY WITH US
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] leading-[1.14] text-[#0F2418] mb-4">
              {content.rooms.heading}
            </h2>
            <p className="text-[15px] text-[#4A5C51] leading-relaxed">
              {content.rooms.subtext}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {content.rooms.items.map((room) => {
              const facilityList = room.facilities
                .split(',')
                .map((f) => f.trim())
                .filter(Boolean);
              return (
                <article
                  key={room.id}
                  className="flex flex-col bg-[#FDFBF7] border border-[#E5DBCA] group"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#EAE2D3]">
                    <ResortImage
                      src={room.imageUrl}
                      alt={room.name}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                      fallbackTitle={room.name}
                    />
                  </div>
                  <div className="p-6 sm:p-7 flex flex-col flex-1">
                    <div className="flex items-baseline justify-between gap-3 mb-2">
                      <h3 className="font-serif text-[26px] leading-tight text-[#0F2418]">
                        {room.name}
                      </h3>
                      <div className="text-right shrink-0">
                        <span className="font-serif text-2xl font-semibold text-[#9E772C] tabular-nums">
                          {room.pricePerNight}
                        </span>
                        <span className="block text-[11px] text-[#5E6E64]">per night</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#5E6E64] mb-4">
                      <span>{room.size}</span>
                      <span aria-hidden="true">·</span>
                      <span>{room.guests}</span>
                    </div>

                    <p className="text-sm text-[#3F5146] leading-relaxed mb-5">
                      {room.description}
                    </p>

                    <div className="pt-4 border-t border-[#E5DBCA]/80 mb-6 flex-1">
                      <p className="text-[11px] tracking-[0.14em] text-[#7D6633] font-medium mb-2.5">
                        FACILITIES
                      </p>
                      <p className="text-xs text-[#46574C] leading-relaxed">
                        {facilityList.join(' · ')}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onReserveRoom(room.name)}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 bg-[#0F2418] hover:bg-[#1E442E] text-[#FAF7F0] text-xs font-medium tracking-[0.14em] transition-colors cursor-pointer"
                    >
                      <span>RESERVE {room.name.toUpperCase()}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. EXPERIENCES SECTION */}
      <section id="experiences" className="bg-[#0F2418] text-[#FAF7F0] py-20 lg:py-28 scroll-mt-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-xl">
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#D4AF5A] mb-3">
                CURATED EXPERIENCES
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] leading-[1.14] text-[#FDFBF7]">
                {content.experiences.heading}
              </h2>
            </div>
            <p className="text-sm sm:text-[15px] text-[#D8D1C2] max-w-md leading-relaxed">
              {content.experiences.subtext}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {content.experiences.items.map((exp, idx) => (
              <article
                key={exp.id}
                className="bg-[#163322] border border-[#D4AF5A]/20 flex flex-col overflow-hidden group"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#091710]">
                  <ResortImage
                    src={exp.imageUrl}
                    alt={exp.title}
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    fallbackTitle={exp.title}
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#E5C982] mb-2">
                    <span className="tabular-nums">0{idx + 1}</span>
                    <span>{exp.timing}</span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#FDFBF7] mb-2.5">
                    {exp.title}
                  </h3>
                  <p className="text-sm text-[#D8D1C2]/90 leading-relaxed">
                    {exp.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. DINING SECTION */}
      <section id="dining" className="bg-[#FAF7F0] py-20 lg:py-28 scroll-mt-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch mb-14">
            <div className="lg:col-span-7">
              <div className="aspect-[16/10] lg:h-full min-h-[300px] overflow-hidden border border-[#E5DBCA] bg-[#EAE2D3]">
                <ResortImage
                  src={content.dining.restaurantImageUrl}
                  alt={content.dining.heading}
                  className="w-full h-full object-cover"
                  fallbackTitle="Fine Dining"
                />
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-col justify-center">
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#9E772C] mb-3">
                DINING AT PRASARIKA
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] text-[#0F2418] mb-5">
                {content.dining.heading}
              </h2>
              <div className="w-12 h-px bg-[#C0953E] mb-5" aria-hidden="true" />
              <p className="text-[15px] text-[#3B4C41] leading-[1.75] mb-6">
                {content.dining.description}
              </p>
              <div className="flex items-start gap-2.5 text-xs text-[#4A5C51] pt-4 border-t border-[#E5DBCA]">
                <Clock className="w-4 h-4 text-[#9E772C] shrink-0 mt-0.5" />
                <span>{content.dining.timing}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {content.dining.dishes.map((dish) => (
              <article
                key={dish.id}
                className="bg-white border border-[#E5DBCA] flex flex-col overflow-hidden group"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EAE2D3]">
                  <ResortImage
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                    fallbackTitle={dish.name}
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-baseline justify-between gap-3 mb-2">
                    <h3 className="font-serif text-2xl text-[#0F2418]">
                      {dish.name}
                    </h3>
                    <span className="font-serif text-xl font-semibold text-[#9E772C] tabular-nums shrink-0">
                      {dish.price}
                    </span>
                  </div>
                  <p className="text-sm text-[#4A5C51] leading-relaxed">
                    {dish.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. CELEBRATIONS SECTION */}
      <section id="celebrations" className="bg-white py-20 lg:py-28 border-t border-[#E5DBCA]/70 scroll-mt-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="relative overflow-hidden border border-[#E5DBCA] bg-[#091710]">
            <div className="aspect-[16/10] sm:aspect-[16/8] w-full">
              <ResortImage
                src={content.celebrations.imageUrl}
                alt={content.celebrations.heading}
                className="w-full h-full object-cover"
                fallbackTitle="Celebrations & Banquet Hall"
              />
            </div>
            <div
              className="absolute inset-0 flex items-end"
              style={{
                background:
                  'linear-gradient(180deg, rgba(9,23,16,0.18) 0%, rgba(9,23,16,0.55) 45%, rgba(9,23,16,0.9) 100%)',
              }}
            >
              <div className="p-6 sm:p-10 lg:p-14 max-w-3xl">
                <p className="text-[11px] font-medium tracking-[0.22em] text-[#E5C982] mb-2.5">
                  {content.celebrations.subtext}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.12] text-[#FDFBF7] mb-4">
                  {content.celebrations.heading}
                </h2>
                <p className="text-xs sm:text-sm text-[#E5C982]/95 mb-4 tracking-wide">
                  {content.celebrations.occasions}
                </p>
                <p className="text-sm sm:text-[15px] text-[#F2ECE0]/90 leading-relaxed mb-6 max-w-2xl hidden sm:block">
                  {content.celebrations.description}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={celebrationsWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#C0953E] hover:bg-[#D4AF5A] text-[#091710] text-xs font-semibold tracking-[0.12em] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{content.celebrations.buttonText || 'Enquiry on WhatsApp'}</span>
                  </a>
                  <span className="text-xs text-[#E9E1D0]">
                    {content.celebrations.capacityText}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <p className="sm:hidden text-sm text-[#3B4C41] leading-relaxed mt-5">
            {content.celebrations.description}
          </p>
        </div>
      </section>

      {/* 7. GALLERY SECTION */}
      <section id="gallery" className="bg-[#FAF7F0] py-20 lg:py-28 border-t border-[#E5DBCA]/70 scroll-mt-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#9E772C] mb-3">
              PHOTO GALLERY
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] leading-[1.14] text-[#0F2418] mb-3">
              {content.gallery.heading}
            </h2>
            <p className="text-[15px] text-[#4A5C51] leading-relaxed">
              {content.gallery.subtext}
            </p>
          </div>

          {content.gallery.items.length === 0 ? (
            <p className="text-center text-sm text-[#5E6E64] py-12 border border-dashed border-[#D8CEBC]">
              Gallery photos can be added from the Admin Panel.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {content.gallery.items.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openLightbox(idx)}
                  className="group relative aspect-[4/3] overflow-hidden border border-[#E5DBCA] bg-[#EAE2D3] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C0953E]"
                  aria-label={`View photo: ${item.title}`}
                >
                  <ResortImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                    fallbackTitle={item.title}
                  />
                  <div className="absolute inset-0 bg-[#091710]/0 group-hover:bg-[#091710]/55 transition-colors duration-300 flex flex-col justify-between p-4">
                    <div className="flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="w-8 h-8 bg-[#FAF7F0]/90 text-[#0F2418] flex items-center justify-center">
                        <Maximize2 className="w-4 h-4" />
                      </span>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-[11px] tracking-[0.14em] text-[#E5C982]">
                        {item.category}
                      </p>
                      <p className="font-serif text-lg text-[#FDFBF7] leading-snug">
                        {item.title}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 8. VIDEO SECTION */}
      <section id="video" className="bg-[#0F2418] text-[#FAF7F0] py-20 lg:py-28 scroll-mt-24">
        <div className="max-w-[1040px] mx-auto px-5 sm:px-8 text-center">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#D4AF5A] mb-3">
            RESORT FILM
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] leading-[1.14] text-[#FDFBF7] mb-4">
            {content.video.heading}
          </h2>
          <p className="text-[15px] text-[#D8D1C2] max-w-xl mx-auto leading-relaxed mb-10">
            {content.video.subtext}
          </p>

          <div className="relative aspect-video w-full border border-[#D4AF5A]/30 bg-[#091710] overflow-hidden shadow-2xl">
            {embedUrl ? (
              <iframe
                src={embedUrl}
                title={content.video.heading}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-[#D8D1C2]">
                <Play className="w-10 h-10 text-[#D4AF5A] mb-3" />
                <p className="text-sm">
                  Add a valid YouTube link in Admin Panel → Video Settings to play your resort tour.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 9. CUSTOMER REVIEWS SECTION */}
      <section id="reviews" className="bg-white py-20 lg:py-28 border-t border-[#E5DBCA]/70 scroll-mt-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#9E772C] mb-3">
              GUEST REFLECTIONS
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] leading-[1.14] text-[#0F2418] mb-3">
              {content.reviews.heading}
            </h2>
            <p className="text-[15px] text-[#4A5C51] leading-relaxed">
              {content.reviews.subtext}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {content.reviews.items.map((review) => {
              const starCount = Math.min(5, Math.max(1, Number(review.rating) || 5));
              return (
                <article
                  key={review.id}
                  className="bg-[#FDFBF7] border border-[#E5DBCA] p-7 sm:p-8 flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="flex items-center gap-1 mb-5"
                      aria-label={`${starCount} out of 5 stars`}
                    >
                      {Array.from({ length: starCount }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-[#C0953E] text-[#C0953E]"
                        />
                      ))}
                    </div>
                    <p className="font-serif text-xl sm:text-[21px] leading-[1.5] text-[#14231A] mb-6 italic">
                      “{review.reviewText}”
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#E5DBCA]">
                    <p className="text-sm font-semibold text-[#0F2418]">
                      {review.customerName}
                    </p>
                    <p className="text-xs text-[#5E6E64] mt-0.5">
                      {review.location}
                      {review.stayDate ? ` · ${review.stayDate}` : ''}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. CONTACT SECTION */}
      <section id="contact" className="bg-[#FAF7F0] py-20 lg:py-28 border-t border-[#E5DBCA] scroll-mt-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Contact Info Column */}
            <div className="lg:col-span-5">
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#9E772C] mb-3">
                RESERVATIONS & ENQUIRIES
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.15] text-[#0F2418] mb-4">
                {content.contact.heading}
              </h2>
              <p className="text-[15px] text-[#3B4C41] leading-relaxed mb-8">
                {content.contact.subtext}
              </p>

              <div className="space-y-5 pb-8 border-b border-[#E5DBCA]">
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#9E772C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs tracking-[0.12em] text-[#6B5A34] font-medium mb-1">
                      ADDRESS
                    </p>
                    <p className="text-[15px] text-[#0F2418]">
                      {content.contact.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#9E772C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs tracking-[0.12em] text-[#6B5A34] font-medium mb-1">
                      PHONE
                    </p>
                    <a
                      href={telHref}
                      className="text-[15px] text-[#0F2418] hover:text-[#9E772C] transition-colors tabular-nums"
                    >
                      {content.contact.phone}
                    </a>
                  </div>
                </div>

                {content.contact.email && (
                  <div className="flex items-start gap-3.5">
                    <Mail className="w-5 h-5 text-[#9E772C] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs tracking-[0.12em] text-[#6B5A34] font-medium mb-1">
                        EMAIL
                      </p>
                      <a
                        href={`mailto:${content.contact.email}`}
                        className="text-[15px] text-[#0F2418] hover:text-[#9E772C] transition-colors"
                      >
                        {content.contact.email}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#9E772C] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs tracking-[0.12em] text-[#6B5A34] font-medium mb-1">
                      TIMINGS
                    </p>
                    <p className="text-sm text-[#3B4C41]">
                      {content.contact.checkInOutText}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-7">
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0F2418] hover:bg-[#1E442E] text-[#FAF7F0] text-xs font-medium tracking-[0.12em] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>CALL NOW</span>
                </a>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-[#0F2418] text-[#0F2418] hover:bg-[#0F2418] hover:text-[#FAF7F0] text-xs font-medium tracking-[0.12em] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WHATSAPP</span>
                </a>
              </div>
            </div>

            {/* Booking Enquiry Form */}
            <div className="lg:col-span-7 bg-white border border-[#E5DBCA] p-6 sm:p-9 lg:p-10">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
                <h3 className="font-serif text-2xl sm:text-3xl text-[#0F2418]">
                  Booking Enquiry Form
                </h3>
                {selectedRoomHint && (
                  <button
                    type="button"
                    onClick={onClearRoomHint}
                    className="inline-flex items-center gap-1.5 text-xs text-[#9E772C] hover:text-[#0F2418] cursor-pointer"
                  >
                    <span>Selected: {selectedRoomHint}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <form onSubmit={handleBookingSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="enq-name"
                      className="block text-xs font-medium tracking-[0.08em] text-[#3B4C41] mb-1.5"
                    >
                      Name *
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#D8CEBC] text-sm text-[#0F2418] placeholder:text-[#7E8C83] focus:outline-none focus:border-[#0F2418]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enq-phone"
                      className="block text-xs font-medium tracking-[0.08em] text-[#3B4C41] mb-1.5"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="enq-phone"
                      type="tel"
                      required
                      value={formState.phone}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#D8CEBC] text-sm text-[#0F2418] placeholder:text-[#7E8C83] focus:outline-none focus:border-[#0F2418] tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label
                      htmlFor="enq-checkin"
                      className="block text-xs font-medium tracking-[0.08em] text-[#3B4C41] mb-1.5"
                    >
                      Check-in Date
                    </label>
                    <input
                      id="enq-checkin"
                      type="date"
                      value={formState.checkIn}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, checkIn: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#D8CEBC] text-sm text-[#0F2418] focus:outline-none focus:border-[#0F2418] tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enq-checkout"
                      className="block text-xs font-medium tracking-[0.08em] text-[#3B4C41] mb-1.5"
                    >
                      Check-out Date
                    </label>
                    <input
                      id="enq-checkout"
                      type="date"
                      value={formState.checkOut}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, checkOut: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#D8CEBC] text-sm text-[#0F2418] focus:outline-none focus:border-[#0F2418] tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enq-guests"
                      className="block text-xs font-medium tracking-[0.08em] text-[#3B4C41] mb-1.5"
                    >
                      Number of Guests
                    </label>
                    <input
                      id="enq-guests"
                      type="number"
                      min="1"
                      max="500"
                      value={formState.guests}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, guests: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#D8CEBC] text-sm text-[#0F2418] focus:outline-none focus:border-[#0F2418] tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enq-message"
                    className="block text-xs font-medium tracking-[0.08em] text-[#3B4C41] mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="enq-message"
                    rows={4}
                    value={formState.message}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Share room preferences, dining requests, or celebration details..."
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F0] border border-[#D8CEBC] text-sm text-[#0F2418] placeholder:text-[#7E8C83] focus:outline-none focus:border-[#0F2418] resize-y"
                  />
                </div>

                {formError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3.5 py-2">
                    {formError}
                  </p>
                )}

                {formSubmitted && (
                  <p className="text-xs text-[#1E442E] bg-[#EEF5F0] border border-[#BBD4C3] px-3.5 py-2">
                    Opening WhatsApp with your enquiry details. Our team will respond promptly.
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 bg-[#C0953E] hover:bg-[#A67F2E] text-[#091710] text-xs font-semibold tracking-[0.14em] transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>SEND ENQUIRY ON WHATSAPP</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Lightbox Modal */}
      {currentLightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-[#050C08]/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={currentLightboxItem.title}
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close photo preview"
            className="absolute top-4 right-4 w-11 h-11 bg-[#163322] hover:bg-[#1E442E] text-[#FAF7F0] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {content.gallery.items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrevImage();
                }}
                aria-label="Previous photo"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 bg-[#163322]/90 hover:bg-[#1E442E] text-[#FAF7F0] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNextImage();
                }}
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 bg-[#163322]/90 hover:bg-[#1E442E] text-[#FAF7F0] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full max-h-[76vh] flex items-center justify-center overflow-hidden bg-black/40 border border-[#D4AF5A]/25">
              <ResortImage
                src={currentLightboxItem.imageUrl}
                alt={currentLightboxItem.title}
                className="max-h-[76vh] w-auto max-w-full object-contain"
                fallbackTitle={currentLightboxItem.title}
              />
            </div>
            <div className="mt-4 text-center">
              <p className="text-[11px] tracking-[0.18em] text-[#E5C982]">
                {currentLightboxItem.category}
              </p>
              <p className="font-serif text-xl sm:text-2xl text-[#FDFBF7] mt-0.5">
                {currentLightboxItem.title}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
