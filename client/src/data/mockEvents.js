import techSummitImg from '../assets/images/tech-summit.jpg';
import musicFestivalImg from '../assets/images/music-festival.jpg';
import designWorkshopImg from '../assets/images/design-workshop.jpg';
import heroEventImg from '../assets/images/hero-event.jpg';

// Supported event categories normalized to lowercase to match backend Event model
export const EVENT_CATEGORIES = [
  'technology',
  'music',
  'workshop',
  'business',
  'arts',
  'sports',
];

// Category-to-image fallback map so newly created events also render a cover image
export const CATEGORY_COVER_IMAGES = {
  technology: {
    image: techSummitImg,
    imageAlt: 'Speaker presenting on stage in front of a conference audience',
  },
  music: {
    image: musicFestivalImg,
    imageAlt: 'Live band performing under stage lights for an evening crowd',
  },
  workshop: {
    image: designWorkshopImg,
    imageAlt: 'Participants collaborating around a studio table with sketchbooks and laptops',
  },
  business: {
    image: techSummitImg,
    imageAlt: 'Professionals attending a keynote session at a business conference',
  },
  arts: {
    image: heroEventImg,
    imageAlt: 'Illuminated arts venue prepared for a live cultural showcase',
  },
  sports: {
    image: heroEventImg,
    imageAlt: 'Outdoor event arena lit up for a community sporting event',
  },
};

export const DEFAULT_COVER_IMAGE = {
  image: heroEventImg,
  imageAlt: 'Illuminated event venue with warm stage lighting',
};

// Initial mock events matching the exact backend Event model schema:
// { _id, eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable }
export const initialMockEvents = [
  {
    _id: 'evt-tech-innovators-2027',
    eventCode: 'EVT-TECH-2027',
    name: 'Tech Innovators Summit',
    venue: 'Mahatma Mandir Convention Centre, Gandhinagar, Gujarat',
    category: 'technology',
    dateTime: '2027-01-16T10:00:00+05:30',
    ticketPrice: 499,
    seatsAvailable: 140,
  },
  {
    _id: 'evt-live-music-fest-2027',
    eventCode: 'EVT-MUSIC-2027',
    name: 'Live Music Festival',
    venue: 'Jio World Garden, Bandra Kurla Complex, Mumbai',
    category: 'music',
    dateTime: '2027-01-23T18:00:00+05:30',
    ticketPrice: 999,
    seatsAvailable: 85,
  },
  {
    _id: 'evt-creative-design-2027',
    eventCode: 'EVT-DES-2027',
    name: 'Creative Design Workshop',
    venue: 'Indiranagar Design Hub, Bengaluru, Karnataka',
    category: 'workshop',
    dateTime: '2027-02-06T11:00:00+05:30',
    ticketPrice: 299,
    seatsAvailable: 12,
  },
  {
    _id: 'evt-startup-founders-2027',
    eventCode: 'EVT-BIZ-2027',
    name: 'Startup Founders Conclave',
    venue: 'T-Hub Phase 2, Madhapur, Hyderabad',
    category: 'business',
    dateTime: '2027-02-20T09:30:00+05:30',
    ticketPrice: 1499,
    seatsAvailable: 0,
  },
  {
    _id: 'evt-open-source-day-2027',
    eventCode: 'EVT-OSS-2027',
    name: 'Open Source Community Day',
    venue: 'IIT Madras Research Park, Chennai, Tamil Nadu',
    category: 'technology',
    dateTime: '2027-03-08T10:00:00+05:30',
    ticketPrice: 0,
    seatsAvailable: 200,
  },
  {
    _id: 'evt-classical-arts-2027',
    eventCode: 'EVT-ART-2027',
    name: 'Contemporary Arts & Theatre Night',
    venue: 'Kamani Auditorium, Mandi House, New Delhi',
    category: 'arts',
    dateTime: '2027-03-21T19:00:00+05:30',
    ticketPrice: 650,
    seatsAvailable: 48,
  },
  {
    _id: 'evt-sunrise-marathon-2027',
    eventCode: 'EVT-RUN-2027',
    name: 'City Sunrise Half Marathon',
    venue: 'Sabarmati Riverfront Event Ground, Ahmedabad, Gujarat',
    category: 'sports',
    dateTime: '2027-04-04T06:00:00+05:30',
    ticketPrice: 350,
    seatsAvailable: 310,
  },
  {
    _id: 'evt-autumn-code-camp-2026',
    eventCode: 'EVT-CAMP-2026',
    name: 'Autumn Full-Stack Code Camp',
    venue: 'Hinjawadi IT Park Auditorium, Pune, Maharashtra',
    category: 'workshop',
    dateTime: '2026-10-18T10:00:00+05:30',
    ticketPrice: 799,
    seatsAvailable: 25,
  },
];

// Simulates backend Booking references so admin delete respects the 409 restriction:
// "Cannot delete event because it is referenced by existing bookings"
export const MOCK_EVENT_IDS_WITH_BOOKINGS = [
  'evt-tech-innovators-2027',
  'evt-startup-founders-2027',
];

// Preserved static mock list for the Phase 1 landing page showcase
export const featuredEvents = [
  {
    id: 'evt-tech-innovators-2027',
    title: 'Tech Innovators Summit',
    category: 'Technology',
    date: 'January 16, 2027',
    time: '10:00 AM',
    location: 'Ahmedabad, Gujarat',
    price: 499,
    seatsAvailable: 140,
    image: techSummitImg,
    imageAlt:
      'Keynote speaker presenting on an illuminated stage in front of a seated audience at the Tech Innovators Summit',
  },
  {
    id: 'evt-live-music-fest-2027',
    title: 'Live Music Festival',
    category: 'Music',
    date: 'January 23, 2027',
    time: '6:00 PM',
    location: 'Mumbai, Maharashtra',
    price: 999,
    seatsAvailable: 85,
    image: musicFestivalImg,
    imageAlt:
      'Live band performing under purple and indigo stage spotlights in front of an evening festival crowd',
  },
  {
    id: 'evt-creative-design-2027',
    title: 'Creative Design Workshop',
    category: 'Workshop',
    date: 'February 6, 2027',
    time: '11:00 AM',
    location: 'Bengaluru, Karnataka',
    price: 299,
    seatsAvailable: 12,
    image: designWorkshopImg,
    imageAlt:
      'Designers collaborating around a studio table with sketchbooks, color palettes, and laptops',
  },
];
