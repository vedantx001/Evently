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

// Category-to-image fallback map for backend events (backend Event schema has no image field)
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

// Format an ISO/Date string into a readable local date (e.g., "January 16, 2027")
export function formatEventDate(dateTime) {
  const parsed = new Date(dateTime);
  if (Number.isNaN(parsed.getTime())) return 'Date TBD';

  return parsed.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Format an ISO/Date string into a readable local time (e.g., "10:00 AM")
export function formatEventTime(dateTime) {
  const parsed = new Date(dateTime);
  if (Number.isNaN(parsed.getTime())) return 'Time TBD';

  return parsed.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

// Format ticket price in INR
export function formatPriceINR(price) {
  const numericPrice = Number(price);
  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    return '₹0';
  }
  if (numericPrice === 0) {
    return 'Free';
  }
  return `₹${numericPrice.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

// Format numeric currency amount strictly with ₹ symbol (useful for price breakdowns)
export function formatCurrencyINR(amount) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 0) {
    return '₹0';
  }
  return `₹${numericAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

// Title-case a normalized lowercase category string for display
export function formatCategoryLabel(category) {
  if (typeof category !== 'string' || !category.trim()) return 'General';
  return category
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function isEventPast(dateTime) {
  const parsed = new Date(dateTime);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() <= Date.now();
}

export function isEventSoldOut(seatsAvailable) {
  return Number(seatsAvailable) <= 0;
}

export function getEventStatus(event) {
  if (isEventPast(event?.dateTime)) {
    return { key: 'past', label: 'Past Event' };
  }
  if (isEventSoldOut(event?.seatsAvailable)) {
    return { key: 'sold-out', label: 'Sold Out' };
  }
  return { key: 'upcoming', label: 'Available' };
}

export function getEventCoverImage(event) {
  if (event?.image) {
    return {
      image: event.image,
      imageAlt: event.imageAlt || event.name || event.title || 'Event cover',
    };
  }

  const normalizedCategory =
    typeof event?.category === 'string' ? event.category.trim().toLowerCase() : '';

  return CATEGORY_COVER_IMAGES[normalizedCategory] || DEFAULT_COVER_IMAGE;
}

// Convert ISO date string into YYYY-MM-DDTHH:mm for <input type="datetime-local">
export function toDateTimeLocalValue(dateTime) {
  if (!dateTime) return '';
  const parsed = new Date(dateTime);
  if (Number.isNaN(parsed.getTime())) return '';

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  const hours = String(parsed.getHours()).padStart(2, '0');
  const minutes = String(parsed.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
