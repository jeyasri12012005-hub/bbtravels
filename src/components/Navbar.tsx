import React from 'react';
import { Bus, MessageSquare, Ticket, Image as ImageIcon, Home, Phone } from 'lucide-react';
import { COMPANY_DETAILS } from '../data/initialBusData';

interface NavbarProps {
  activeTab: 'home' | 'booking' | 'gallery';
  onNavigate: (tab: 'home' | 'booking' | 'gallery') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onNavigate }) => {
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${COMPANY_DETAILS.whatsappNumberDigits}&text=Hello%20BB%20Travels!%20I%20would%20like%20to%20inquire%20about%20ticket%20booking.`;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#090C0B]/95 backdrop-blur-md border-b border-[#D8B45A]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 lg:gap-8 h-20">
          {/* Zone 1: Original Gold Bus Logo & Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 cursor-pointer group text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8B45A] rounded-xl"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-950/40 group-hover:scale-105 transition">
              <Bus className="w-6 h-6" />
            </div>
            <span className="text-xl md:text-2xl font-black text-[#F7F4EA] tracking-wider font-serif">
              {COMPANY_DETAILS.name}
            </span>
          </button>

          {/* Zone 2: Navigation Menu (Three Pages Only) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-2 bg-[#0D1A14] px-2 py-1.5 rounded-xl border border-[#194A35]"
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'home'
                  ? 'bg-gradient-to-r from-[#EAD084] via-[#D8B45A] to-[#B18B34] text-[#090C0B] shadow-sm'
                  : 'text-[#E3DEC9] hover:text-[#EAD084] hover:bg-[#0E3A28]'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'booking'
                  ? 'bg-gradient-to-r from-[#EAD084] via-[#D8B45A] to-[#B18B34] text-[#090C0B] shadow-sm'
                  : 'text-[#E3DEC9] hover:text-[#EAD084] hover:bg-[#0E3A28]'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>Our Ticket Booking</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'gallery'
                  ? 'bg-gradient-to-r from-[#EAD084] via-[#D8B45A] to-[#B18B34] text-[#090C0B] shadow-sm'
                  : 'text-[#E3DEC9] hover:text-[#EAD084] hover:bg-[#0E3A28]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Gallery</span>
            </button>
          </nav>

          {/* Zone 3: Quick Actions (Phone Unchanged + WhatsApp Booking) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={`tel:${COMPANY_DETAILS.phone}`}
              className="hidden lg:flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#0D1A14] border border-[#194A35] text-[#F7F3E8] hover:border-[#D8B45A]/60 hover:text-[#EAD084] text-xs font-semibold transition whitespace-nowrap shrink-0 tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#D8B45A]" />
              <span>{COMPANY_DETAILS.phone}</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0E3A28] hover:bg-[#155239] border border-[#D8B45A]/55 text-[#F7F3E8] hover:text-[#EAD084] text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#D8B45A]" />
              <span className="hidden sm:inline">WhatsApp Booking</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Mobile Navigation bar (Three Pages Only) */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-[#1A4332] text-xs">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`flex items-center gap-1.5 py-1.5 px-3 font-bold rounded-lg whitespace-nowrap ${
              activeTab === 'home' ? 'text-[#E5C158]' : 'text-[#A9A395]'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('booking')}
            className={`flex items-center gap-1.5 py-1.5 px-3 font-bold rounded-lg whitespace-nowrap ${
              activeTab === 'booking' ? 'text-[#E5C158]' : 'text-[#A9A395]'
            }`}
          >
            <Ticket className="w-4 h-4" />
            <span>Ticket Booking</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className={`flex items-center gap-1.5 py-1.5 px-3 font-bold rounded-lg whitespace-nowrap ${
              activeTab === 'gallery' ? 'text-[#E5C158]' : 'text-[#A9A395]'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Gallery</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
