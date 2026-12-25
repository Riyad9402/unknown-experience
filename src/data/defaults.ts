import type { GalleryItem, SiteContent } from '../types';

export const DEFAULT_CONTENT: SiteContent = {
  heroTitle: 'YOU ARE NOT SUPPOSED TO BE HERE.',
  heroSubtitle: 'Welcome to the unknown side of the internet.',
  heroCta: 'ENTER',
  voidTitle: 'THE VOID',
  voidSubtitle:
    'A weightless spatial chamber. Move your cursor or drag across glass to bend the floating monoliths.',
  scrollWords: ['BREAK', 'THE', 'SCROLL', 'SIGNAL', 'VOID'],
  chaosTitle: 'INTERACTIVE CHAOS',
  chaosSubtitle:
    'Click anywhere to detonate particles. Sweep across the field to fracture gravity and bend typography.',
  galleryTitle: 'THE IMPOSSIBLE GALLERY',
  finalMessage: 'REALITY IS JUST AN INTERFACE.',
  finalCta: 'RESTART TRANSMISSION',
};

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'art-01',
    title: 'OBSIDIAN MONOLITH 01',
    code: 'UNK-001',
    category: 'SPATIAL 3D',
    year: '2026',
    imageUrl: '/images/void-monolith.jpg',
    description:
      'Suspended volcanic glass geometry carved by procedural erosion and hairline electric lime refraction.',
    dimensions: '3840 × 2160 / REALTIME WEBGL',
    featured: true,
  },
  {
    id: 'art-02',
    title: 'CHROME SINGULARITY',
    code: 'UNK-002',
    category: 'FLUID SCULPTURE',
    year: '2026',
    imageUrl: '/images/chrome-singularity.jpg',
    description:
      'Toroidal mercury mass captured at the exact frame before gravitational collapse inside a pitch-black chamber.',
    dimensions: '4096 × 2304 / PATH-TRACED',
    featured: true,
  },
  {
    id: 'art-03',
    title: 'SIGNAL ARCHITECTURE',
    code: 'UNK-003',
    category: 'INSTALLATION',
    year: '2026',
    imageUrl: '/images/signal-architecture.jpg',
    description:
      'Brutalist concrete corridor dissolving into laser scan telemetry and suspended silver glass fragments.',
    dimensions: '3840 × 2160 / LIDAR CAPTURE',
    featured: true,
  },
];
