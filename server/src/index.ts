import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initFirebase, getDb } from './firebase';
import { requireAdmin } from './middleware/auth';

dotenv.config();
initFirebase();

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '1mb' }));

// In-memory seed store (used automatically when Firebase env vars are not set)
let galleryStore = [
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

let contentStore = {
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

let contactStore: Array<{
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  read: boolean;
}> = [];

const analyticsEvents: Array<{
  id: string;
  event: string;
  section?: string;
  timestamp: string;
  device: string;
}> = [];

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'UNKNOWN® API',
    firebase: Boolean(getDb()),
    timestamp: new Date().toISOString(),
  });
});

// ---- GALLERY ----
app.get('/api/gallery', async (_req, res) => {
  const db = getDb();
  if (db) {
    const snap = await db.collection('gallery').orderBy('code', 'asc').get();
    if (!snap.empty) {
      res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      return;
    }
  }
  res.json(galleryStore);
});

app.post('/api/gallery', requireAdmin, async (req, res) => {
  const item = {
    id: `art-${Date.now()}`,
    title: String(req.body.title || 'UNTITLED'),
    code: String(req.body.code || `UNK-${Math.floor(Math.random() * 900 + 100)}`),
    category: String(req.body.category || 'EXPERIMENTAL'),
    year: String(req.body.year || '2026'),
    imageUrl: String(req.body.imageUrl || '/images/void-monolith.jpg'),
    description: String(req.body.description || ''),
    dimensions: String(req.body.dimensions || '3840 × 2160'),
    featured: Boolean(req.body.featured),
  };

  const db = getDb();
  if (db) {
    await db.collection('gallery').doc(item.id).set(item);
  } else {
    galleryStore = [item, ...galleryStore];
  }
  res.status(201).json(item);
});

app.delete('/api/gallery/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const db = getDb();
  if (db) {
    await db.collection('gallery').doc(id).delete();
  } else {
    galleryStore = galleryStore.filter((item) => item.id !== id);
  }
  res.json({ ok: true });
});

// ---- CMS CONTENT ----
app.get('/api/content', async (_req, res) => {
  const db = getDb();
  if (db) {
    const doc = await db.collection('config').doc('site').get();
    if (doc.exists) {
      res.json({ ...contentStore, ...doc.data() });
      return;
    }
  }
  res.json(contentStore);
});

app.put('/api/content', requireAdmin, async (req, res) => {
  contentStore = { ...contentStore, ...req.body };
  const db = getDb();
  if (db) {
    await db.collection('config').doc('site').set(contentStore, { merge: true });
  }
  res.json(contentStore);
});

// ---- ANALYTICS (Privacy-conscious: zero PII / no IPs stored) ----
app.post('/api/analytics/event', async (req, res) => {
  const entry = {
    id: `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    event: String(req.body.event || 'unknown'),
    section: req.body.section ? String(req.body.section) : undefined,
    device: req.body.device === 'mobile' ? 'mobile' : 'desktop',
    timestamp: new Date().toISOString(),
  };

  const db = getDb();
  if (db) {
    await db.collection('analytics').doc(entry.id).set(entry);
  } else {
    analyticsEvents.unshift(entry);
    if (analyticsEvents.length > 500) analyticsEvents.pop();
  }

  res.status(201).json({ ok: true });
});

app.get('/api/analytics/summary', requireAdmin, async (_req, res) => {
  let events = analyticsEvents;
  const db = getDb();
  if (db) {
    const snap = await db.collection('analytics').orderBy('timestamp', 'desc').limit(300).get();
    events = snap.docs.map((d) => d.data() as (typeof analyticsEvents)[number]);
  }

  const count = (name: string) => events.filter((e) => e.event === name).length;

  res.json({
    totalViews: count('page_view') + 1,
    enterClicks: count('enter_click'),
    chaosParticles: count('chaos_burst'),
    galleryOpens: count('gallery_open'),
    contactSubmissions: count('contact_submit'),
    restarts: count('restart_click'),
    recentEvents: events.slice(0, 20),
  });
});

// ---- CONTACT MESSAGES ----
app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !message) {
    res.status(400).json({ error: 'Name, email, and message are required.' });
    return;
  }

  const entry = {
    id: `msg-${Date.now()}`,
    name: String(name),
    email: String(email),
    subject: String(subject || 'General Signal'),
    message: String(message),
    createdAt: new Date().toISOString(),
    read: false,
  };

  const db = getDb();
  if (db) {
    await db.collection('contacts').doc(entry.id).set(entry);
  } else {
    contactStore.unshift(entry);
  }

  res.status(201).json(entry);
});

app.get('/api/contact', requireAdmin, async (_req, res) => {
  const db = getDb();
  if (db) {
    const snap = await db.collection('contacts').orderBy('createdAt', 'desc').get();
    res.json(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    return;
  }
  res.json(contactStore);
});

app.delete('/api/contact/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const db = getDb();
  if (db) {
    await db.collection('contacts').doc(id).delete();
  } else {
    contactStore = contactStore.filter((m) => m.id !== id);
  }
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`[UNKNOWN API] Listening on http://localhost:${PORT}`);
});
