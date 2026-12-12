import techSummitImg from '../assets/images/tech-summit.jpg';
import musicFestivalImg from '../assets/images/music-festival.jpg';
import designWorkshopImg from '../assets/images/design-workshop.jpg';

// Static mock events used exclusively for the Phase 1 landing page showcase
export const featuredEvents = [
  {
    id: 'tech-innovators-summit',
    title: 'Tech Innovators Summit',
    category: 'Technology',
    date: 'January 16, 2027',
    time: '10:00 AM',
    location: 'Ahmedabad, Gujarat',
    price: 499,
    image: techSummitImg,
    imageAlt:
      'Keynote speaker presenting on an illuminated stage in front of a seated audience at the Tech Innovators Summit',
  },
  {
    id: 'live-music-festival',
    title: 'Live Music Festival',
    category: 'Music',
    date: 'January 23, 2027',
    time: '6:00 PM',
    location: 'Mumbai, Maharashtra',
    price: 999,
    image: musicFestivalImg,
    imageAlt:
      'Live band performing under purple and indigo stage spotlights in front of an evening festival crowd',
  },
  {
    id: 'creative-design-workshop',
    title: 'Creative Design Workshop',
    category: 'Workshop',
    date: 'February 6, 2027',
    time: '11:00 AM',
    location: 'Bengaluru, Karnataka',
    price: 299,
    image: designWorkshopImg,
    imageAlt:
      'Designers collaborating around a studio table with sketchbooks, color palettes, and laptops',
  },
];
