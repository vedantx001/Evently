export const LANDING_SECTIONS = ['home', 'discover', 'how-it-works'];

// Smoothly scroll to a landing page section while accounting for the sticky navbar height
export function scrollToSection(sectionId) {
  if (typeof window === 'undefined' || !sectionId) return false;

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = prefersReducedMotion ? 'auto' : 'smooth';

  if (sectionId === 'home') {
    window.scrollTo({ top: 0, behavior });
    return true;
  }

  const target = document.getElementById(sectionId);
  if (!target) return false;

  const navbar = document.querySelector('header');
  const navbarOffset = navbar ? navbar.offsetHeight : 64;
  const targetTop = Math.max(
    0,
    target.getBoundingClientRect().top + window.scrollY - navbarOffset,
  );

  window.scrollTo({ top: targetTop, behavior });
  return true;
}
