import artsImg from '../assets/images/arts-image.jpg';
import businessImg from '../assets/images/business-image.jpg';
import designWorkshopImg from '../assets/images/design-workshop.jpg';
import musicFestivalImg from '../assets/images/music-festival.jpg';
import sportsImg from '../assets/images/sports-image.jpg';
import techSummitImg from '../assets/images/tech-summit.jpg';

// Fallback image used when an event category is missing or unrecognized
export const DEFAULT_EVENT_IMAGE = techSummitImg;

// Map normalized event categories to their dedicated local cover images
const CATEGORY_IMAGE_MAP = {
  technology: techSummitImg,
  music: musicFestivalImg,
  workshop: designWorkshopImg,
  business: businessImg,
  arts: artsImg,
  sports: sportsImg,
};

/**
 * Resolve a consistent cover image for an event based on its category.
 * Normalizes capitalization and whitespace before lookup, falling back to tech-summit.jpg.
 */
export function getEventImage(category) {
  if (typeof category !== 'string') {
    return DEFAULT_EVENT_IMAGE;
  }

  const normalizedCategory = category.trim().toLowerCase();
  return CATEGORY_IMAGE_MAP[normalizedCategory] || DEFAULT_EVENT_IMAGE;
}

export default getEventImage;
