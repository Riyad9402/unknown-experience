import type { AnalyticsSummary, ContactMessage, GalleryItem, SiteContent } from '../types';
import { DEFAULT_CONTENT, DEFAULT_GALLERY } from '../data/defaults';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('unknown_admin_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    const errText = await res.text().catch(() => 'Request failed');
    throw new Error(errText || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/**
 * Privacy-conscious analytics event tracker.
 * Stores no IP addresses or personal identifiers.
 */
export function trackEvent(event: string, section?: string): void {
  const device = window.innerWidth < 768 ? 'mobile' : 'desktop';
  const payload = JSON.stringify({ event, section, device });

  if (navigator.sendBeacon) {
    try {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon(`${API_BASE}/analytics/event`, blob);
      return;
    } catch {
      // Fall through to fetch
    }
  }

  fetch(`${API_BASE}/analytics/event`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: payload,
    keepalive: true,
  }).catch(() => {
    // Silent fail when backend is offline in pure static preview
  });
}

export async function fetchGallery(): Promise<GalleryItem[]> {
  try {
    return await request<GalleryItem[]>('/gallery');
  } catch {
    return DEFAULT_GALLERY;
  }
}

export async function createGalleryItem(item: Omit<GalleryItem, 'id'>): Promise<GalleryItem> {
  return request<GalleryItem>('/gallery', {
    method: 'POST',
    body: JSON.stringify(item),
  });
}

export async function deleteGalleryItem(id: string): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/gallery/${id}`, { method: 'DELETE' });
}

export async function fetchContent(): Promise<SiteContent> {
  try {
    return await request<SiteContent>('/content');
  } catch {
    return DEFAULT_CONTENT;
  }
}

export async function updateContent(content: Partial<SiteContent>): Promise<SiteContent> {
  return request<SiteContent>('/content', {
    method: 'PUT',
    body: JSON.stringify(content),
  });
}

export async function submitContact(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactMessage> {
  return request<ContactMessage>('/contact', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function fetchContacts(): Promise<ContactMessage[]> {
  return request<ContactMessage[]>('/contact');
}

export async function deleteContact(id: string): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/contact/${id}`, { method: 'DELETE' });
}

export async function fetchAnalytics(): Promise<AnalyticsSummary> {
  return request<AnalyticsSummary>('/analytics/summary');
}
