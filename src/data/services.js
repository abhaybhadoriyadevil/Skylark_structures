import { SERVICES as BASE_SERVICES } from './skylarkData.js';

/**
 * Centralized Service-to-Image mapping.
 * To swap any image later, update the `image` path here.
 * All paths below point to verified local WebP assets in `public/images/`.
 */
const SERVICE_IMAGES = {
  '01': {
    image: './images/projects/project-residential.webp',
    alt: 'Contemporary luxury villa exterior at golden hour',
  },
  '02': {
    image: './images/projects/project-commercial.webp',
    alt: 'Modern luxury commercial showroom exterior at dusk',
  },
  '03': {
    // Reusing existing editorial showroom asset; swap to /images/services/architecture.webp when added
    image: './images/showroom-banner.webp',
    alt: 'Architectural planning studio and curated material gallery',
  },
  '04': {
    image: './images/projects/project-interiors.webp',
    alt: 'Warm luxury contemporary living and dining interior',
  },
  '05': {
    image: './images/collections/10-exterior-products.webp',
    alt: 'Modern architectural facade with stone cladding and warm lighting',
  },
  '06': {
    image: './images/projects/project-renovation.webp',
    alt: 'Renovated modern penthouse living space',
  },
  '07': {
    image: './images/collections/09-interior-products.webp',
    alt: 'Integrated turnkey interior finishes and materials',
  },
  '08': {
    image: './images/collections/01-construction-materials.webp',
    alt: 'Structural construction materials in golden daylight',
  },
};

export const SERVICES_LIST = BASE_SERVICES.map((svc) => ({
  ...svc,
  image: SERVICE_IMAGES[svc.num]?.image || './images/projects/project-residential.webp',
  alt: SERVICE_IMAGES[svc.num]?.alt || svc.title,
}));

/**
 * Centralized Liquid Distortion & Cursor Animation Settings.
 * Tune these values to adjust feel without touching shader or component logic.
 */
export const LIQUID_CONFIG = {
  // Floating preview geometry & viewport sizing
  planeSegmentsX: 48,
  planeSegmentsY: 32,
  minWidth: 280,
  maxWidth: 420,
  vwRatio: 0.24, // fits cleanly inside open side lanes without covering centered titles
  aspectRatio: 16 / 9,
  maxHeightVh: 0.27, // 27vh
  tabletScale: 0.72,

  // Smooth inertial cursor following (60 FPS equivalent factors)
  positionSmoothing: 0.095,
  velocitySmoothing: 0.12,
  velocityDecay: 0.93,
  maxRotationDeg: 4.5, // subtle fluid tilt when sweeping
  maxMovementScale: 1.045,
  cursorOffsetX: 28,
  cursorOffsetY: 32,
  viewportPadding: 24,

  // Real-time GLSL liquid water distortion tuning
  restingStrength: 0.0,
  normalStrength: 0.045,
  maxStrength: 0.095,
  velocityFactor: 0.0028,
  entranceStrength: 0.072,
  exitStrength: 0.055,
  transitionStrength: 0.065,
  rippleIntensity: 0.022,
  rippleSpeed: 5.5,
  rippleDecay: 1.65,

  // Timings (seconds)
  entranceDuration: 0.7,
  exitDuration: 0.42,
  exitGraceMs: 80,
  transitionDuration: 0.55,
  rowDuration: 0.48,

  // Renderer
  maxDpr: 1.5,

  // Custom cursor follower
  cursorDiameter: 44,
  cursorDotSize: 5,
  cursorSmoothing: 0.16,
};
