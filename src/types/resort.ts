export type SectionKey =
  | 'topbar'
  | 'hero'
  | 'retreat'
  | 'rooms'
  | 'experiences'
  | 'dining'
  | 'celebrations'
  | 'gallery'
  | 'video'
  | 'reviews'
  | 'contact'
  | 'legal';

export interface TopBarContent {
  locationText: string;
  callLabel: string;
  phoneNumber: string;
}

export interface HeroContent {
  welcomeText: string;
  heading: string;
  subtext: string;
  imageUrl: string;
  ctaText: string;
}

export interface RetreatContent {
  kicker: string;
  heading: string;
  description: string;
  secondaryDescription: string;
  highlightOneTitle: string;
  highlightOneText: string;
  highlightTwoTitle: string;
  highlightTwoText: string;
  imageUrl: string;
}

export interface RoomItem {
  id: string;
  name: string;
  pricePerNight: string;
  size: string;
  guests: string;
  facilities: string;
  description: string;
  imageUrl: string;
}

export interface RoomsContent {
  heading: string;
  subtext: string;
  items: RoomItem[];
}

export interface ExperienceItem {
  id: string;
  title: string;
  description: string;
  timing: string;
  imageUrl: string;
}

export interface ExperiencesContent {
  heading: string;
  subtext: string;
  items: ExperienceItem[];
}

export interface FoodItem {
  id: string;
  name: string;
  price: string;
  description: string;
  imageUrl: string;
}

export interface DiningContent {
  heading: string;
  description: string;
  restaurantImageUrl: string;
  timing: string;
  dishes: FoodItem[];
}

export interface CelebrationsContent {
  heading: string;
  subtext: string;
  description: string;
  occasions: string;
  capacityText: string;
  imageUrl: string;
  buttonText: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
}

export interface GalleryContent {
  heading: string;
  subtext: string;
  items: GalleryItem[];
}

export interface VideoContent {
  heading: string;
  subtext: string;
  youtubeUrl: string;
}

export interface ReviewItem {
  id: string;
  customerName: string;
  location: string;
  rating: number;
  reviewText: string;
  stayDate: string;
}

export interface ReviewsContent {
  heading: string;
  subtext: string;
  items: ReviewItem[];
}

export interface ContactContent {
  heading: string;
  subtext: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  checkInOutText: string;
}

export interface LegalContent {
  termsTitle: string;
  termsText: string;
  privacyTitle: string;
  privacyText: string;
}

export interface ResortContent {
  topbar: TopBarContent;
  hero: HeroContent;
  retreat: RetreatContent;
  rooms: RoomsContent;
  experiences: ExperiencesContent;
  dining: DiningContent;
  celebrations: CelebrationsContent;
  gallery: GalleryContent;
  video: VideoContent;
  reviews: ReviewsContent;
  contact: ContactContent;
  legal: LegalContent;
}
