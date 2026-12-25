import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, CheckCircle2 } from 'lucide-react';
import { submitContact, trackEvent } from '../lib/api';

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ContactDrawer({ open, onClose }: ContactDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMsg('');

    try {
      await submitContact({ name, email, subject, message });
      trackEvent('contact_submit', 'drawer');
      setStatus('sent');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to reach API server. Start the backend or configure VITE_API_URL.'
      );
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[110] flex justify-end bg-black/75 backdrop-blur-md"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between border-l border-white/15 bg-[#08080a] p-6 md:p-10"
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#c8ff00]">
                    ENCRYPTED CHANNEL
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold uppercase text-white">
                    TRANSMIT
                  </h3>
                </div>
                <button
                  aria-label="Close contact drawer"
                  onClick={onClose}
                  className="flex h-9 w-9 items-center justify-center border border-white/15 text-white hover:border-[#c8ff00] hover:text-[#c8ff00]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {status === 'sent' ? (
                <div className="mt-14 flex flex-col items-center text-center">
                  <CheckCircle2 className="h-12 w-12 text-[#c8ff00]" />
                  <h4 className="mt-4 font-display text-xl font-bold uppercase text-white">
                    SIGNAL RECEIVED
                  </h4>
                  <p className="mt-2 font-mono text-xs text-[#8a8d93]">
                    Your transmission has been logged in the UNKNOWN® inbox.
                  </p>
                  <button
                    onClick={() => setStatus('idle')}
                    className="mt-8 border border-[#c8ff00] px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.25em] text-[#c8ff00]"
                  >
                    SEND ANOTHER
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8a8d93]">
                      Callsign / Name
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="NOVA-09"
                      className="w-full border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white outline-none focus:border-[#c8ff00]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8a8d93]">
                      Return Address (Email)
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white outline-none focus:border-[#c8ff00]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8a8d93]">
                      Subject
                    </label>
                    <input
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Commission / Signal"
                      className="w-full border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white outline-none focus:border-[#c8ff00]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.24em] text-[#8a8d93]">
                      Transmission
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message..."
                      className="w-full resize-none border border-white/15 bg-[#050505] px-4 py-3 text-sm text-white outline-none focus:border-[#c8ff00]"
                    />
                  </div>

                  {status === 'error' && (
                    <p className="font-mono text-[11px] text-red-400">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="lime-glow flex w-full items-center justify-center gap-2 bg-[#c8ff00] py-3.5 font-mono text-xs font-medium uppercase tracking-[0.28em] text-[#050505] disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {status === 'sending' ? 'TRANSMITTING...' : 'SEND SIGNAL'}
                  </button>
                </form>
              )}
            </div>

            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#5e6066]">
              UNKNOWN® RELAY // REST API
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
