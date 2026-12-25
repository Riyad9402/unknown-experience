import { useEffect, useState } from 'react';
import {
  Activity,
  Image as ImageIcon,
  FileText,
  Mail,
  Trash2,
  Plus,
  Lock,
  LogOut,
  Check,
} from 'lucide-react';
import {
  fetchAnalytics,
  fetchContacts,
  deleteContact,
  createGalleryItem,
  deleteGalleryItem,
  updateContent,
} from '../lib/api';
import { isFirebaseConfigured, auth } from '../lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import type { AnalyticsSummary, ContactMessage, GalleryItem, SiteContent } from '../types';

interface AdminDashboardProps {
  gallery: GalleryItem[];
  setGallery: React.Dispatch<React.SetStateAction<GalleryItem[]>>;
  content: SiteContent;
  setContent: React.Dispatch<React.SetStateAction<SiteContent>>;
  onExit: () => void;
}

type Tab = 'analytics' | 'gallery' | 'cms' | 'inbox';

export function AdminDashboard({
  gallery,
  setGallery,
  content,
  setContent,
  onExit,
}: AdminDashboardProps) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('unknown_admin_token'));
  const [email, setEmail] = useState('');
  const [secret, setSecret] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState<Tab>('analytics');
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [draftContent, setDraftContent] = useState<SiteContent>(content);
  const [savedNotice, setSavedNotice] = useState('');

  // New gallery form
  const [newTitle, setNewTitle] = useState('');
  const [newCode, setNewCode] = useState('UNK-004');
  const [newCategory, setNewCategory] = useState('SPATIAL 3D');
  const [newImg, setNewImg] = useState('/images/void-monolith.jpg');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    setDraftContent(content);
  }, [content]);

  useEffect(() => {
    if (!token) return;
    fetchAnalytics()
      .then(setAnalytics)
      .catch(() => {
        setAnalytics({
          totalViews: 1,
          enterClicks: 0,
          chaosParticles: 0,
          galleryOpens: 0,
          contactSubmissions: 0,
          restarts: 0,
          recentEvents: [],
        });
      });
    fetchContacts()
      .then(setMessages)
      .catch(() => setMessages([]));
  }, [token, tab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    try {
      if (isFirebaseConfigured && auth && email) {
        const cred = await signInWithEmailAndPassword(auth, email, secret);
        const idToken = await cred.user.getIdToken();
        localStorage.setItem('unknown_admin_token', idToken);
        setToken(idToken);
      } else {
        const key = secret.trim() || 'unknown-dev-admin';
        localStorage.setItem('unknown_admin_token', key);
        setToken(key);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('unknown_admin_token');
    setToken(null);
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await createGalleryItem({
        title: newTitle.toUpperCase(),
        code: newCode.toUpperCase(),
        category: newCategory.toUpperCase(),
        year: '2026',
        imageUrl: newImg,
        description: newDesc,
        dimensions: '3840 × 2160 / DIGITAL',
        featured: false,
      });
      setGallery((prev) => [created, ...prev]);
      setNewTitle('');
      setNewDesc('');
      setSavedNotice('Artwork added to archive.');
      setTimeout(() => setSavedNotice(''), 2500);
    } catch {
      const localItem: GalleryItem = {
        id: `local-${Date.now()}`,
        title: newTitle.toUpperCase(),
        code: newCode.toUpperCase(),
        category: newCategory.toUpperCase(),
        year: '2026',
        imageUrl: newImg,
        description: newDesc,
        dimensions: '3840 × 2160 / LOCAL',
        featured: false,
      };
      setGallery((prev) => [localItem, ...prev]);
      setNewTitle('');
      setNewDesc('');
      setSavedNotice('Added locally (start API server to persist).');
      setTimeout(() => setSavedNotice(''), 3000);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    try {
      await deleteGalleryItem(id);
    } catch {
      // Fallback to local state removal
    }
    setGallery((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveContent = async () => {
    try {
      const updated = await updateContent(draftContent);
      setContent(updated);
      setSavedNotice('Live site copy updated via API.');
    } catch {
      setContent(draftContent);
      setSavedNotice('Updated live preview (start API server to persist).');
    }
    setTimeout(() => setSavedNotice(''), 2800);
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050505] px-6 pt-20">
        <div className="w-full max-w-md border border-white/15 bg-[#0a0a0c] p-8 md:p-10">
          <div className="mb-8">
            <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-[#c8ff00]">
              RESTRICTED CONSOLE
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold uppercase text-white">
              ADMIN ACCESS
            </h1>
            <p className="mt-2 font-mono text-[11px] text-[#7b7e85]">
              {isFirebaseConfigured
                ? 'Sign in with your Firebase Admin account.'
                : 'Dev mode active — enter ADMIN_API_KEY (default: unknown-dev-admin).'}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {isFirebaseConfigured && (
              <div>
                <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8a8d93]">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white outline-none focus:border-[#c8ff00]"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8a8d93]">
                {isFirebaseConfigured ? 'Password' : 'Admin Key'}
              </label>
              <input
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="unknown-dev-admin"
                className="w-full border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white outline-none focus:border-[#c8ff00]"
              />
            </div>

            {authError && <p className="font-mono text-[11px] text-red-400">{authError}</p>}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 bg-[#c8ff00] py-3.5 font-mono text-xs font-medium uppercase tracking-[0.26em] text-[#050505]"
            >
              <Lock className="h-3.5 w-3.5" />
              AUTHENTICATE
            </button>
          </form>

          <button
            onClick={onExit}
            className="mt-6 w-full font-mono text-[10px] uppercase tracking-[0.24em] text-[#7b7e85] hover:text-white"
          >
            ← RETURN TO EXPERIENCE
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] px-6 pb-20 pt-28 md:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-[#c8ff00]">
              UNKNOWN® CONTROL PLANE
            </span>
            <h1 className="mt-1 font-display text-4xl font-bold uppercase text-white">
              SYSTEM DASHBOARD
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#c8ff00]">
                <Check className="h-3.5 w-3.5" /> {savedNotice}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 border border-white/15 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#9b9ea5] hover:border-red-400 hover:text-red-400"
            >
              <LogOut className="h-3 w-3" /> SIGN OUT
            </button>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: 'analytics', label: 'Analytics', icon: Activity },
            { id: 'gallery', label: 'Gallery CMS', icon: ImageIcon },
            { id: 'cms', label: 'Site Copy', icon: FileText },
            { id: 'inbox', label: `Inbox (${messages.length})`, icon: Mail },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as Tab)}
                className={`flex items-center gap-2 border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                  active
                    ? 'border-[#c8ff00] bg-[#c8ff00] text-[#050505]'
                    : 'border-white/15 text-[#9b9ea5] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Analytics Tab */}
        {tab === 'analytics' && analytics && (
          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Views', value: analytics.totalViews },
                { label: 'Enter Clicks', value: analytics.enterClicks },
                { label: 'Chaos Bursts', value: analytics.chaosParticles },
                { label: 'Gallery Opens', value: analytics.galleryOpens },
                { label: 'Messages', value: analytics.contactSubmissions },
                { label: 'Restarts', value: analytics.restarts },
              ].map((stat) => (
                <div key={stat.label} className="border border-white/10 bg-[#0a0a0c] p-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7b7e85]">
                    {stat.label}
                  </div>
                  <div className="mt-2 font-display text-3xl font-bold text-[#c8ff00]">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="border border-white/10 bg-[#0a0a0c] p-6">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#8a8d93]">
                Recent Privacy-Conscious Events (No IPs / PII)
              </h3>
              {analytics.recentEvents.length === 0 ? (
                <p className="mt-4 font-mono text-xs text-[#5e6066]">
                  Interact with the main experience while the Express API is running to see live telemetry.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-white/5">
                  {analytics.recentEvents.map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between py-2.5 font-mono text-xs">
                      <span className="text-white">{ev.event}</span>
                      <span className="text-[#7b7e85]">{ev.section || '—'}</span>
                      <span className="text-[#c8ff00]">{ev.device}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Gallery Tab */}
        {tab === 'gallery' && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form onSubmit={handleAddGallery} className="space-y-4 border border-white/10 bg-[#0a0a0c] p-6 lg:col-span-5">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#c8ff00]">
                Add Artifact
              </h3>
              <input
                required
                placeholder="Artwork Title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full border border-white/15 bg-[#050505] px-4 py-2.5 text-sm text-white outline-none focus:border-[#c8ff00]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Code (UNK-004)"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="w-full border border-white/15 bg-[#050505] px-4 py-2.5 text-sm text-white outline-none focus:border-[#c8ff00]"
                />
                <input
                  placeholder="Category"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full border border-white/15 bg-[#050505] px-4 py-2.5 text-sm text-white outline-none focus:border-[#c8ff00]"
                />
              </div>
              <input
                placeholder="Image URL"
                value={newImg}
                onChange={(e) => setNewImg(e.target.value)}
                className="w-full border border-white/15 bg-[#050505] px-4 py-2.5 text-sm text-white outline-none focus:border-[#c8ff00]"
              />
              <textarea
                rows={3}
                placeholder="Short description..."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full border border-white/15 bg-[#050505] px-4 py-2.5 text-sm text-white outline-none focus:border-[#c8ff00]"
              />
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 bg-[#c8ff00] py-3 font-mono text-xs font-medium uppercase tracking-[0.24em] text-[#050505]"
              >
                <Plus className="h-4 w-4" /> PUBLISH
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 border border-white/10 bg-[#0a0a0c] p-4"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-14 w-20 object-cover border border-white/10"
                    />
                    <div>
                      <div className="font-mono text-[10px] text-[#c8ff00]">
                        {item.code} // {item.category}
                      </div>
                      <div className="font-display text-base font-bold uppercase text-white">
                        {item.title}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteGallery(item.id)}
                    aria-label="Delete artwork"
                    className="border border-white/15 p-2 text-[#8a8d93] hover:border-red-400 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Site Copy CMS Tab */}
        {tab === 'cms' && (
          <div className="mt-8 space-y-5 border border-white/10 bg-[#0a0a0c] p-6 md:p-8">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {(
                [
                  ['heroTitle', 'Hero Headline'],
                  ['heroSubtitle', 'Hero Subtitle'],
                  ['voidTitle', 'Section A Title'],
                  ['chaosTitle', 'Section C Title'],
                  ['galleryTitle', 'Section D Title'],
                  ['finalMessage', 'Final Message'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.22em] text-[#8a8d93]">
                    {label}
                  </label>
                  <input
                    value={String(draftContent[key])}
                    onChange={(e) =>
                      setDraftContent((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    className="w-full border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white outline-none focus:border-[#c8ff00]"
                  />
                </div>
              ))}
            </div>

            <button
              onClick={handleSaveContent}
              className="bg-[#c8ff00] px-8 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.26em] text-[#050505]"
            >
              SAVE & SYNC LIVE COPY
            </button>
          </div>
        )}

        {/* Inbox Tab */}
        {tab === 'inbox' && (
          <div className="mt-8 space-y-4">
            {messages.length === 0 ? (
              <div className="border border-white/10 bg-[#0a0a0c] p-10 text-center font-mono text-xs text-[#6d7076]">
                No transmissions yet. Messages sent from the TRANSMIT drawer appear here.
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="border border-white/10 bg-[#0a0a0c] p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#c8ff00]">
                        {msg.name} — {msg.email}
                      </span>
                      <h4 className="mt-1 font-display text-lg font-bold text-white">
                        {msg.subject}
                      </h4>
                      <p className="mt-2 text-sm text-[#b2b5bc]">{msg.message}</p>
                    </div>
                    <button
                      onClick={async () => {
                        await deleteContact(msg.id).catch(() => {});
                        setMessages((prev) => prev.filter((m) => m.id !== msg.id));
                      }}
                      className="border border-white/15 p-2 text-[#8a8d93] hover:border-red-400 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
