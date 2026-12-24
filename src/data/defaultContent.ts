import { ResortContent } from '../types/resort';

export const RESORT_LOGO_URL = '/assets/aistudio/image_9ca03ce4.png';

export const RESORT_IMAGES = {
  heroPool: '/src/assets/images/hero_resort_pool_1798104203017.jpg',
  courtyard: '/src/assets/images/retreat_courtyard_1798104205034.jpg',
  deluxeRoom: '/src/assets/images/room_deluxe_1798104205304.jpg',
  villaSuite: '/src/assets/images/room_villa_1798104206097.jpg',
  dining: '/src/assets/images/dining_restaurant_1798104207788.jpg',
  celebrations: '/src/assets/images/celebrations_banquet_1798104208404.jpg',
};

export const DEFAULT_RESORT_CONTENT: ResortContent = {
  topbar: {
    locationText: 'Barmasia, Dhanbad, Jharkhand',
    callLabel: 'CALL US',
    phoneNumber: '+91 7209308551',
  },
  hero: {
    welcomeText: 'WELCOME TO PRASARIKA RESORT',
    heading: 'Escape the Ordinary. Embrace the Extraordinary.',
    subtext:
      'Discover a peaceful destination where nature, comfort and unforgettable experiences come together.',
    imageUrl: RESORT_IMAGES.heroPool,
    ctaText: 'RESERVE YOUR STAY',
  },
  retreat: {
    kicker: 'THE RETREAT',
    heading: 'A Serene Sanctuary Rooted in Nature & Warmth',
    description:
      'Nestled amidst swaying palms and tranquil lawns in Barmasia, Dhanbad, Prasarika Resort is crafted for travellers seeking stillness without leaving luxury behind. Founded by Prasarika, every pavilion, veranda, and shaded garden walkway invites you to slow down and savour timeless hospitality.',
    secondaryDescription:
      'Whether you arrive for a restful weekend escape, a joyful family gathering, or a grand milestone celebration, our attentive team ensures every detail feels effortless, personal, and deeply welcoming.',
    highlightOneTitle: 'Lush Private Grounds',
    highlightOneText: 'Manicured tropical gardens, stone walkways, and quiet courtyard lounges.',
    highlightTwoTitle: 'Curated Hospitality',
    highlightTwoText: 'Warm personal service tailored for couples, families, and grand events.',
    imageUrl: RESORT_IMAGES.courtyard,
  },
  rooms: {
    heading: 'Refined Accommodations for Restful Stays',
    subtext:
      'Thoughtfully designed suites and private villas bathed in natural light, dark teak craftsmanship, and calm garden views.',
    items: [
      {
        id: 'room-deluxe',
        name: 'Deluxe Room',
        pricePerNight: '₹4,500',
        size: '380 sq. ft.',
        guests: '2 Guests',
        facilities: 'King Bed, Private Balcony, Air Conditioning, Free Wi-Fi, Breakfast Included, Rain Shower',
        description:
          'Sunlit ivory interiors framed in warm teak and emerald accents with a serene balcony overlooking the garden.',
        imageUrl: RESORT_IMAGES.deluxeRoom,
      },
      {
        id: 'room-family',
        name: 'Family Room',
        pricePerNight: '₹6,800',
        size: '560 sq. ft.',
        guests: '4 Guests',
        facilities: 'Two Queen Beds, Garden Terrace, Air Conditioning, Free Wi-Fi, Complimentary Breakfast, Smart TV',
        description:
          'Generous living quarters crafted for effortless family comfort, opening directly onto shaded courtyard pathways.',
        imageUrl: RESORT_IMAGES.courtyard,
      },
      {
        id: 'room-villa',
        name: 'Premium Villa',
        pricePerNight: '₹10,500',
        size: '920 sq. ft.',
        guests: '3 Guests',
        facilities: 'Four-Poster King Bed, Private Plunge Pool, Veranda Lounge, Butler Service, Breakfast Included, Bathtub',
        description:
          'Our signature standalone retreat featuring an arched sandstone colonnade and tranquil private plunge pool.',
        imageUrl: RESORT_IMAGES.villaSuite,
      },
    ],
  },
  experiences: {
    heading: 'Unforgettable Moments Across the Grounds',
    subtext:
      'Spend sun-drenched afternoons by the water, stroll beneath frangipani trees, or unwind in quiet comfort.',
    items: [
      {
        id: 'exp-pool',
        title: 'Swimming Pool',
        description:
          'Glide across our emerald-green infinity pool framed by tall swaying palms and sunlit sandstone loungers.',
        timing: '7:00 AM – 8:00 PM',
        imageUrl: RESORT_IMAGES.heroPool,
      },
      {
        id: 'exp-garden',
        title: 'Garden Walk',
        description:
          'Wander along winding stone pathways bordered by lush tropical palms, blooming frangipani, and manicured lawns.',
        timing: 'Open All Day',
        imageUrl: RESORT_IMAGES.courtyard,
      },
      {
        id: 'exp-kids',
        title: 'Kids Play Area',
        description:
          'A joyful, safe outdoor lawn space where younger guests can explore, play, and make lasting holiday memories.',
        timing: '8:00 AM – 7:00 PM',
        imageUrl: RESORT_IMAGES.celebrations,
      },
      {
        id: 'exp-indoor',
        title: 'Indoor Games',
        description:
          'Gather with family and friends for leisurely afternoons of carrom, chess, table tennis, and classic board games.',
        timing: '10:00 AM – 9:30 PM',
        imageUrl: RESORT_IMAGES.deluxeRoom,
      },
      {
        id: 'exp-spa',
        title: 'Spa / Relax Area',
        description:
          'Restore calm in our peaceful veranda lounge with soothing herbal teas, quiet seating, and restorative wellness rituals.',
        timing: '9:00 AM – 8:00 PM',
        imageUrl: RESORT_IMAGES.villaSuite,
      },
      {
        id: 'exp-nature',
        title: 'Nature View',
        description:
          'Wake to birdsong, golden sunrise reflections, and uninterrupted views of Dhanbad’s lush surrounding greenery.',
        timing: 'Sunrise to Dusk',
        imageUrl: RESORT_IMAGES.dining,
      },
    ],
  },
  dining: {
    heading: 'Regional Flavours & Fine Dining',
    description:
      'Set beneath arched verandas overlooking the softly lit swimming pool, our kitchen celebrates aromatic Indian classics, seasonal local produce, and freshly baked breads served on hammered brass tableware.',
    restaurantImageUrl: RESORT_IMAGES.dining,
    timing: 'Breakfast 7:30 AM – 10:30 AM · Lunch & Dinner 12:30 PM – 10:30 PM',
    dishes: [
      {
        id: 'dish-1',
        name: 'Royal Paneer Handi',
        price: '₹480',
        description:
          'Slow-simmered cottage cheese finished in a rich saffron-cashew gravy with roasted whole spices and butter naan.',
        imageUrl: RESORT_IMAGES.dining,
      },
      {
        id: 'dish-2',
        name: 'Awadhi Dum Biryani',
        price: '₹540',
        description:
          'Fragrant aged basmati rice layered with caramelized onions, mint, and delicate heirloom spices served in a brass pot.',
        imageUrl: RESORT_IMAGES.courtyard,
      },
      {
        id: 'dish-3',
        name: 'Charcoal Tandoor Platter',
        price: '₹690',
        description:
          'An assortment of smoky chef-selected kebabs paired with house mint chutney, pickled shallots, and warm kulcha.',
        imageUrl: RESORT_IMAGES.heroPool,
      },
    ],
  },
  celebrations: {
    heading: 'Weddings, Anniversaries & Grand Gatherings',
    subtext: 'CELEBRATIONS & BANQUET HALL',
    description:
      'From fairy-lit destination weddings and sacred mandap ceremonies to milestone birthdays, anniversaries, and corporate retreats, our sprawling banquet lawn and indoor banquet hall transform every occasion into a cherished heirloom memory.',
    occasions: 'Wedding · Birthday · Anniversary · Banquet Hall',
    capacityText: 'Up to 600 Guests on Lawn · 220 Guests in Banquet Hall',
    imageUrl: RESORT_IMAGES.celebrations,
    buttonText: 'Enquiry on WhatsApp',
  },
  gallery: {
    heading: 'Glimpses of Prasarika',
    subtext: 'Moments of quiet architecture, glowing twilight reflections, and warm hospitality across the retreat.',
    items: [
      {
        id: 'gal-1',
        title: 'Emerald Infinity Pool at Golden Hour',
        category: 'Pool',
        imageUrl: RESORT_IMAGES.heroPool,
      },
      {
        id: 'gal-2',
        title: 'Lush Sandstone Courtyard Walk',
        category: 'Gardens',
        imageUrl: RESORT_IMAGES.courtyard,
      },
      {
        id: 'gal-3',
        title: 'Deluxe Garden Balcony Room',
        category: 'Rooms',
        imageUrl: RESORT_IMAGES.deluxeRoom,
      },
      {
        id: 'gal-4',
        title: 'Premium Private Pool Villa',
        category: 'Villas',
        imageUrl: RESORT_IMAGES.villaSuite,
      },
      {
        id: 'gal-5',
        title: 'Poolside Dining Veranda',
        category: 'Dining',
        imageUrl: RESORT_IMAGES.dining,
      },
      {
        id: 'gal-6',
        title: 'Twilight Wedding Lawn & Banquet',
        category: 'Celebrations',
        imageUrl: RESORT_IMAGES.celebrations,
      },
    ],
  },
  video: {
    heading: 'Watch Our Resort',
    subtext: 'Take a serene visual journey through the pools, courtyards, suites, and evening lights of Prasarika Resort.',
    youtubeUrl: 'https://www.youtube.com/watch?v=ysz5S6PUM-U',
  },
  reviews: {
    heading: 'Stories From Our Guests',
    subtext: 'Warm reflections shared by families, couples, and hosts who celebrated with us.',
    items: [
      {
        id: 'rev-1',
        customerName: 'Ananya & Rohit Sharma',
        location: 'Ranchi',
        rating: 5,
        reviewText:
          'We spent our anniversary in the Premium Villa and felt transported to another world. The evening lights by the pool, attentive staff, and freshly prepared dinner made it truly unforgettable.',
        stayDate: 'November 2026',
      },
      {
        id: 'rev-2',
        customerName: 'Vikramaditya Singh',
        location: 'Dhanbad',
        rating: 5,
        reviewText:
          'We hosted my sister’s wedding reception on the banquet lawn at Prasarika Resort. Every guest praised the serene ambiance, spotless hospitality, and delicious traditional menu.',
        stayDate: 'October 2026',
      },
      {
        id: 'rev-3',
        customerName: 'Priya Chatterjee',
        location: 'Kolkata',
        rating: 5,
        reviewText:
          'A wonderful peaceful escape in Barmasia. Our children loved the open gardens and swimming pool while we enjoyed quiet mornings on the veranda with hot tea and birdsong.',
        stayDate: 'December 2026',
      },
    ],
  },
  contact: {
    heading: 'Plan Your Escape to Prasarika',
    subtext:
      'Reach out directly by phone, WhatsApp, or share your preferred dates below and our hospitality desk will confirm promptly.',
    address: 'Barmasia, Dhanbad, Jharkhand',
    phone: '+91 7209308551',
    whatsappNumber: '7209308551',
    email: 'reservations@prasarikaresort.com',
    checkInOutText: 'Check-in: 12:00 PM · Check-out: 11:00 AM',
  },
  legal: {
    termsTitle: 'Terms & Conditions',
    termsText: `Welcome to Prasarika Resort, Barmasia, Dhanbad, Jharkhand. By confirming a reservation or visiting our premises, you agree to the following guest terms:

1. Check-in & Check-out: Standard check-in time is 12:00 PM and check-out time is 11:00 AM. Early check-in or late check-out is subject to room availability and may incur additional charges.

2. Identification: All adult guests are required to present a valid government-issued photo ID (Aadhaar Card, Passport, Voter ID, or Driving Licence) at the time of check-in.

3. Reservation & Cancellation: Reservations are confirmed upon advance booking approval via our reservations desk. Cancellations made at least 72 hours prior to arrival are eligible for full refund or date rescheduling.

4. Pool & Grounds Safety: Guests are requested to follow posted swimming pool timings (7:00 AM – 8:00 PM) and supervise children in the pool and garden play areas.

5. Events & Celebrations: Banquet and lawn reservations require prior written confirmation regarding guest count, decor guidelines, and music timings in accordance with local regulations.

6. Damages: Guests are kindly responsible for maintaining the peaceful ambience and integrity of resort property and furnishings during their stay.`,
    privacyTitle: 'Privacy Policy',
    privacyText: `At Prasarika Resort, owned by Prasarika, we respect your privacy and handle all guest information with care and transparency.

1. Information We Collect: When you submit a booking enquiry or speak with our team via phone or WhatsApp, we collect only the details necessary to coordinate your stay—such as your name, phone number, travel dates, guest count, and preferences.

2. How We Use Information: Your information is used strictly to confirm room availability, arrange celebrations or dining requests, and provide attentive hospitality before, during, and after your visit.

3. Data Sharing: We never sell, rent, or trade guest contact information with third-party marketers. Details are shared only when legally required for hospitality compliance.

4. Local & Cloud Content Storage: Administrative updates saved by the resort owner are securely persisted so guests always view accurate rates, amenities, and contact information.

5. Contact for Privacy Enquiries: For any questions regarding your personal information, please call or message us at +91 7209308551 or visit us at Barmasia, Dhanbad, Jharkhand.`,
  },
};
