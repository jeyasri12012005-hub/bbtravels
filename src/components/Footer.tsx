import React, { useState } from 'react';
import { Bus, Phone, MapPin, MessageSquare, Send, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { COMPANY_DETAILS } from '../data/initialBusData';
import { submitPublicEnquiryToSupabase } from '../services/adminService';
import { buildWhatsAppUrl, OFFICIAL_PHONE_DISPLAY } from '../utils/whatsappNotification';
import type { PublicWebsiteBundle } from '../types/admin';

interface FooterProps {
  onNavigate?: (tab: 'home' | 'booking' | 'gallery') => void;
  onOpenAdmin?: () => void;
  publicBundle?: PublicWebsiteBundle | null;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenAdmin, publicBundle }) => {
  void publicBundle;
  const displayPhone = OFFICIAL_PHONE_DISPLAY;
  const displayWhatsapp = OFFICIAL_PHONE_DISPLAY;

  const whatsappUrl = buildWhatsAppUrl(
    'Hello BB Travels! I would like to inquire about ticket booking.'
  );

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitDone, setSubmitDone] = useState(false);

  const handleLinkClick = (tab: 'home' | 'booking' | 'gallery') => {
    if (onNavigate) {
      onNavigate(tab);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setSubmitError('Please fill in your Name, Phone, and Message.');
      return;
    }

    setSubmitting(true);
    try {
      const sentToSupabase = await submitPublicEnquiryToSupabase({
        name,
        phone,
        email,
        subject: 'BB Travels Website Enquiry',
        message,
      });

      if (!sentToSupabase) {
        // Fallback smoothly to WhatsApp if Supabase is not configured yet
        const text = `Hello BB Travels! Enquiry from ${name} (${phone}): ${message}`;
        window.open(buildWhatsAppUrl(text), '_blank', 'noopener,noreferrer');
      }

      setSubmitDone(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to send enquiry. Please try WhatsApp or phone.'
      );
    } finally {
      setSubmitting(false);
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
            <li>
              <button
                type="button"
                onClick={() => {
                  setSubmitDone(false);
                  setSubmitError(null);
                  setEnquiryOpen(true);
                }}
                className="text-[#D6D0C0] hover:text-[#E5C158] transition cursor-pointer"
              >
                Send Travel Enquiry
              </button>
            </li>
            {onOpenAdmin && (
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="text-[#8E897C] hover:text-[#E5C158] transition cursor-pointer"
                >
                  Admin Panel
                </button>
              </li>
            )}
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
              href={`tel:${displayPhone}`}
              className="hover:text-[#E5C158] transition tabular-nums"
            >
              Phone: <strong className="text-[#F7F4EA]">{displayPhone}</strong>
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
              WhatsApp: <strong className="text-[#E5C158]">{displayWhatsapp}</strong>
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

      {/* Customer Travel Enquiry Modal */}
      {enquiryOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0B1712] border border-[#D4AF37]/45 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#1A4332]">
              <div>
                <h3 className="text-base font-bold text-[#F7F4EA] font-serif">
                  Send Travel Enquiry
                </h3>
                <p className="text-[11px] text-[#A9A395] mt-0.5">
                  Our Madurai team will contact you shortly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEnquiryOpen(false)}
                className="p-1 text-[#A9A395] hover:text-white cursor-pointer"
                aria-label="Close enquiry modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitDone ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#D4AF37] mx-auto" />
                <h4 className="text-sm font-bold text-[#F7F4EA]">Enquiry Received</h4>
                <p className="text-xs text-[#D6D0C0]">
                  Thank you for contacting BB Travels. Our team will reach out to you soon.
                </p>
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(false)}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#D4AF37] text-[#060908] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-3.5">
                {submitError && (
                  <div className="p-2.5 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#D6D0C0] mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-xl bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] px-3 py-2 text-xs text-[#F7F4EA] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D6D0C0] mb-1">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full rounded-xl bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] px-3 py-2 text-xs text-[#F7F4EA] tabular-nums focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D6D0C0] mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] px-3 py-2 text-xs text-[#F7F4EA] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D6D0C0] mb-1">
                    Message / Route Enquiry *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Travel date, route, group booking or package enquiry..."
                    className="w-full rounded-xl bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] px-3 py-2 text-xs text-[#F7F4EA] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium bg-[#0F271D] text-[#D6D0C0] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-[#D4AF37] hover:bg-[#E5C158] text-[#060908] flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Sending...' : 'Submit Enquiry'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};

export default Footer;

