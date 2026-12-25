import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Shield, Mail } from 'lucide-react';

interface NavigationProps {
  entered: boolean;
  onNavigate: (sectionId: string) => void;
  onOpenContact: () => void;
  onOpenAdmin: () => void;
  isAdmin: boolean;
}

const NAV_ITEMS = [
  { id: 'void', label: '01 VOID' },
  { id: 'scroll', label: '02 SIGNAL' },
  { id: 'chaos', label: '03 CHAOS' },
  { id: 'gallery', label: '04 GALLERY' },
];

export function Navigation({
  entered,
  onNavigate,
  onOpenContact,
  onOpenAdmin,
  isAdmin,
}: NavigationProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-5 md:px-10 md:py-6">
        <button
          onClick={() => (isAdmin ? onOpenAdmin() : onNavigate('hero'))}
          data-cursor="ROOT"
          className="group flex items-center gap-2.5 text-left"
        >
          <span className="h-2 w-2 rounded-full bg-[#c8ff00] transition-transform duration-300 group-hover:scale-150" />
          <span className="font-display text-sm font-bold tracking-[0.22em] text-white md:text-base">
            UNKNOWN<span className="text-[#c8ff00]">®</span>
          </span>
        </button>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-7 md:flex">
          {entered &&
            !isAdmin &&
            NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                data-cursor="GO"
                className="font-mono text-[11px] tracking-[0.22em] text-[#9b9ea5] transition-colors hover:text-[#c8ff00]"
              >
                {item.label}
              </button>
            ))}

          <button
            onClick={onOpenContact}
            data-cursor="TX"
            className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.22em] text-white/80 transition-colors hover:text-[#c8ff00]"
          >
            <Mail className="h-3.5 w-3.5" />
            TRANSMIT
          </button>

          <button
            onClick={onOpenAdmin}
            data-cursor={isAdmin ? 'EXIT' : 'SYS'}
            className="flex items-center gap-1.5 border border-white/15 px-3 py-1.5 font-mono text-[10px] tracking-[0.24em] text-[#d8dbe0] transition-all hover:border-[#c8ff00] hover:text-[#c8ff00]"
          >
            <Shield className="h-3 w-3" />
            {isAdmin ? 'EXIT ADMIN' : 'ADMIN'}
          </button>
        </nav>

        {/* Mobile menu button */}
        <button
          aria-label="Toggle Menu"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center border border-white/15 text-white md:hidden"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {/* Mobile full-screen overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#050505]/98 px-6 pb-10 pt-28 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-5">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate(item.id);
                  }}
                  className="border-b border-white/10 pb-4 text-left font-display text-3xl font-bold tracking-tight text-white transition-colors hover:text-[#c8ff00]"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onOpenContact();
                }}
                className="w-full border border-white/20 py-3.5 font-mono text-xs tracking-[0.25em] text-white"
              >
                TRANSMIT MESSAGE
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAdmin();
                }}
                className="w-full bg-[#c8ff00] py-3.5 font-mono text-xs font-medium tracking-[0.25em] text-[#050505]"
              >
                {isAdmin ? 'EXIT ADMIN' : 'ADMIN CONSOLE'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
