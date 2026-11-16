import React from 'react';
import { Bus, Phone, MapPin, MessageSquare } from 'lucide-react';
import { COMPANY_DETAILS } from '../data/initialBusData';

interface FooterProps {
  onNavigate?: (tab: 'home' | 'booking' | 'gallery') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${COMPANY_DETAILS.whatsappNumberDigits}&text=Hello%20BB%20Travels!%20I%20would%20like%20to%20inquire%20about%20ticket%20booking.`;

  const handleLinkClick = (tab: 'home' | 'booking' | 'gallery') => {
    if (onNavigate) {
      onNavigate(tab);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="w-full bg-[#070D0A] border-t border-[#1A4332] text-[#D6D0C0] text-xs py-12 px-4 sm:px-6 lg:px-8 mt-16">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#163829]">
        {/* Brand Information with Exact Original Gold Bus Logo */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 flex items-center justify-center text-slate-950 shadow-md shadow-amber-950/40 shrink-0">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-black text-[#F7F4EA] tracking-wider font-serif block">
                {COMPANY_DETAILS.name}
              </span>
              <p className="text-[11px] text-[#D4AF37] font-medium tracking-wide">
                {COMPANY_DETAILS.tagline}
              </p>
            </div>
          </div>
          <p className="text-xs text-[#A9A395] leading-relaxed max-w-xs">
            Luxury multi-axle passenger coach service based in Madurai, providing safe,
            comfortable intercity travel across Tamil Nadu and Bengaluru.
          </p>
        </div>

        {/* Website Navigation */}
        <div>
          <h4 className="text-[#E5C158] font-bold text-sm mb-3 font-serif tracking-wide">
            Navigation
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <button
                type="button"
                onClick={() => handleLinkClick('home')}
                className="text-[#D6D0C0] hover:text-[#E5C158] transition cursor-pointer"
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleLinkClick('booking')}
                className="text-[#D6D0C0] hover:text-[#E5C158] transition cursor-pointer"
              >
                Our Ticket Booking
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleLinkClick('gallery')}
                className="text-[#D6D0C0] hover:text-[#E5C158] transition cursor-pointer"
              >
                Gallery
              </button>
            </li>
          </ul>
        </div>

        {/* Operating Routes */}
        <div>
          <h4 className="text-[#E5C158] font-bold text-sm mb-3 font-serif tracking-wide">
            Operating Routes
          </h4>
          <ul className="space-y-2 text-[#A9A395] text-xs">
            <li>Madurai ⇄ Chennai · Luxury AC Multi-Axle</li>
            <li>Madurai ⇄ Bengaluru · Overnight Express</li>
            <li>Madurai ⇄ Coimbatore · Semi-Sleeper Service</li>
            <li>Madurai ⇄ Trichy & Salem</li>
          </ul>
        </div>

        {/* Official Contact Details */}
        <div className="space-y-2.5 text-xs">
          <h4 className="text-[#E5C158] font-bold text-sm mb-3 font-serif tracking-wide">
            Official Contact Details
          </h4>
          <div className="flex items-start gap-2.5 text-[#D6D0C0]">
            <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#F7F4EA] block font-serif">{COMPANY_DETAILS.name}</strong>
              <span>South Veli Street,</span>
              <br />
              <span>Madurai - 1, Tamil Nadu, India.</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-[#D6D0C0]">
            <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <a
              href={`tel:${COMPANY_DETAILS.phone}`}
              className="hover:text-[#E5C158] transition tabular-nums"
            >
              Phone: <strong className="text-[#F7F4EA]">{COMPANY_DETAILS.phone}</strong>
            </a>
          </div>

          <div className="flex items-center gap-2.5 text-[#D6D0C0]">
            <MessageSquare className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#E5C158] transition tabular-nums"
            >
              WhatsApp: <strong className="text-[#E5C158]">{COMPANY_DETAILS.whatsapp}</strong>
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[#A9A395] text-[11px]">
        <div>
          © {new Date().getFullYear()} {COMPANY_DETAILS.name}. All Rights Reserved. South Veli Street, Madurai - 1.
        </div>
        <div>
          Madurai ⇄ Chennai · Bengaluru · Coimbatore · Trichy · Salem
        </div>
      </div>
    </footer>
  );
};

export default Footer;
