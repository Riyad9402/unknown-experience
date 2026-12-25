export interface GalleryItem {
  id: string;
  title: string;
  code: string;
  category: string;
  year: string;
  imageUrl: string;
  description: string;
  dimensions: string;
  featured: boolean;
}

export interface SiteContent {
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  voidTitle: string;
  voidSubtitle: string;
  scrollWords: string[];
  chaosTitle: string;
  chaosSubtitle: string;
  galleryTitle: string;
  finalMessage: string;
  finalCta: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface AnalyticsSummary {
  totalViews: number;
  enterClicks: number;
  chaosParticles: number;
  galleryOpens: number;
  contactSubmissions: number;
  restarts: number;
  recentEvents: Array<{
    id: string;
    event: string;
    section?: string;
    timestamp: string;
    device: string;
  }>;
}
