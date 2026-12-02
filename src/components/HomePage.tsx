import React, { useState } from 'react';
import {
  COMPANY_DETAILS,
  POPULAR_ROUTES,
  SPECIAL_OFFERS,
  CUSTOMER_REVIEWS,
} from '../data/initialBusData';
import { SearchCriteria, PopularRoute, ConfirmedBookingRecord } from '../types/bus';
import type { PublicWebsiteBundle } from '../types/admin';
import { lookupPublicBookings } from '../services/adminService';
import { buildWhatsAppUrl, OFFICIAL_PHONE_DISPLAY } from '../utils/whatsappNotification';
import { JourneyDatePicker } from './JourneyDatePicker';
import {
  formatDisplayDate,
  getTodayIsoDate,
  isPastIsoDate,
  PAST_DATE_ERROR_MESSAGE,
} from '../utils/dateUtils';
import {
  Ticket,
  MessageSquare,
  ArrowRight,
  ArrowLeftRight,
  MapPin,
  Search,
  Armchair,
  Sparkles,
  Smartphone,
  Compass,
  Headphones,
  ShieldCheck,
  Tag,
  MessageCircleHeart,
  Star,
  AlertCircle,
  Megaphone,
  Clock,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

interface HomePageProps {
  initialSearch: SearchCriteria;
  onSearchBus: (criteria: SearchCriteria) => void;
  onNavigateToBooking: () => void;
  publicBundle?: PublicWebsiteBundle | null;
  confirmedBookings?: ConfirmedBookingRecord[];
}

const WHY_CHOOSE_FEATURES = [
  {
    id: 'seating',
    title: 'Comfortable Passenger Seating',
    description:
      'Spacious 2+1 luxury reclining seats engineered with supportive headrests and generous legroom.',
    icon: Armchair,
  },
  {
    id: 'interior',
    title: 'Premium Bus Interior',
    description:
      'Well-maintained, air-conditioned passenger cabins with refined ambient lighting and clean aisles.',
    icon: Sparkles,
  },
  {
    id: 'booking',
    title: 'Easy Online Booking',
    description:
      'Pick your exact window or aisle seat from our live seat layout and dispatch via WhatsApp.',
    icon: Smartphone,
  },
  {
    id: 'convenience',
    title: 'Customer Convenience',
    description:
      'Convenient boarding and dropping points across Madurai, Chennai, Bengaluru, Coimbatore, Trichy, and Salem.',
    icon: Compass,
  },
  {
    id: 'support',
    title: 'Reliable Customer Support',
    description:
      'Direct phone helpline and dedicated WhatsApp booking assistance from our Madurai office.',
    icon: Headphones,
  },
  {
    id: 'experience',
    title: 'Comfortable Travel Experience',
    description:
      'Smooth multi-axle highway ride quality paired with clean refreshment stops along major corridors.',
    icon: ShieldCheck,
  },
];

export const HomePage: React.FC<HomePageProps> = ({
  initialSearch,
  onSearchBus,
  onNavigateToBooking,
  publicBundle,
  confirmedBookings = [],
}) => {
  const [fromCity, setFromCity] = useState(initialSearch.fromCity);
  const [toCity, setToCity] = useState(initialSearch.toCity);
  const [journeyDate, setJourneyDate] = useState(() =>
    isPastIsoDate(initialSearch.journeyDate) ? getTodayIsoDate() : initialSearch.journeyDate
  );
  const [searchError, setSearchError] = useState<string | null>(null);

  // Quick Booking Search / Lookup State
  const [trackQuery, setTrackQuery] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackSearched, setTrackSearched] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackResults, setTrackResults] = useState<ConfirmedBookingRecord[]>([]);

  const homepageContent = publicBundle?.contentMap?.homepage;
  const aboutContent = publicBundle?.contentMap?.about;
  const packagesContent = publicBundle?.contentMap?.travel_packages;
  const announcementContent = publicBundle?.contentMap?.announcements;
  const contactMeta = (publicBundle?.contentMap?.contact?.metadata || {}) as Record<string, string>;

  const helplinePhone = OFFICIAL_PHONE_DISPLAY;
  const officeAddress = contactMeta.address || 'South Veli Street, Madurai - 1';

  const heroSubtitle = homepageContent?.subtitle || 'Luxury Intercity Coach Service · Madurai';
  const heroBody =
    homepageContent?.body ||
    `${COMPANY_DETAILS.tagline} Travel in comfort across Tamil Nadu and Bengaluru with our 2+1 luxury reclining coaches and simple seat reservation.`;
  const heroCtaLabel = homepageContent?.cta_label || 'BOOK YOUR TICKET';
  const heroImageUrl =
    homepageContent?.image_url ||
    'https://tqebrzljpjmzhguwrpof.supabase.co/storage/v1/object/public/bbtravels/bb%20travels%20hero%20section.jpeg';

  const displayRoutes: PopularRoute[] =
    publicBundle?.activeRoutes && publicBundle.activeRoutes.length > 0
      ? publicBundle.activeRoutes.slice(0, 4).map((r) => ({
          id: r.id,
          fromCity: r.from_location,
          toCity: r.to_location,
          routeLabel: `${r.from_location} ⇄ ${r.to_location}`,
          coachType: r.estimated_duration
            ? `Luxury AC · ${r.estimated_duration}`
            : 'Luxury AC Multi-Axle',
          boardingPoint: r.boarding_points[0] || `${r.from_location} Main Stand`,
          droppingPoint: r.dropping_points[0] || `${r.to_location} Main Stand`,
          fare: Number(r.base_fare || 850),
        }))
      : POPULAR_ROUTES;

  const activePackages = publicBundle?.activePackages || [];

  const whatsappUrl = buildWhatsAppUrl(
    'Hello BB Travels! I would like to inquire about ticket booking.'
  );

  const handleSwapCities = () => {
    setFromCity(toCity);
    setToCity(fromCity);
    setSearchError(null);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fromCity === toCity) {
      setSearchError('Please choose different departure and destination cities.');
      return;
    }
    if (isPastIsoDate(journeyDate)) {
      setSearchError(PAST_DATE_ERROR_MESSAGE);
      return;
    }
    setSearchError(null);
    onSearchBus({ fromCity, toCity, journeyDate });
  };

  const handleBookRoute = (route: PopularRoute) => {
    const validDate = isPastIsoDate(journeyDate) ? getTodayIsoDate() : journeyDate;
    onSearchBus({
      fromCity: route.fromCity,
      toCity: route.toCity,
      journeyDate: validDate,
    });
  };

  const runBookingLookup = async (rawQuery: string) => {
    const clean = rawQuery.trim();
    const digitsOnly = clean.replace(/\D/g, '');

    if (!clean) {
      setTrackError('Please enter your Booking ID (e.g. BBT-4829) or 10-digit Mobile Number.');
      setTrackResults([]);
      setTrackSearched(false);
      return;
    }

    if (clean.length < 3 || (/^\d+$/.test(clean) && digitsOnly.length < 10)) {
      setTrackError('Enter a valid Booking ID (e.g. BBT-4829) or full 10-digit Mobile Number.');
      setTrackResults([]);
      setTrackSearched(false);
      return;
    }

    setTrackError(null);
    setTrackLoading(true);
    setTrackSearched(true);

    const lowerClean = clean.toLowerCase();
    const last10Digits = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : '';

    const localMatches = confirmedBookings.filter((item) => {
      const matchesId = item.bookingId.toLowerCase() === lowerClean;
      const itemDigits = item.mobileNumber.replace(/\D/g, '').slice(-10);
      const matchesPhone = Boolean(last10Digits && itemDigits === last10Digits);
      return matchesId || matchesPhone;
    });

    const remoteMatches = await lookupPublicBookings(clean);

    const mergedMap = new Map<string, ConfirmedBookingRecord>();
    [...localMatches, ...remoteMatches].forEach((rec) => {
      if (!mergedMap.has(rec.bookingId)) {
        mergedMap.set(rec.bookingId, rec);
      }
    });

    setTrackResults(Array.from(mergedMap.values()));
    setTrackLoading(false);
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runBookingLookup(trackQuery);
  };

  return (
    <div className="w-full">
      {announcementContent?.is_active && announcementContent.body && (
        <div className="bg-[#0D281D] border-b border-[#D4AF37]/40 px-4 py-2 text-xs text-[#F7F4EA]">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
            <Megaphone className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span>
              {announcementContent.title && (
                <strong className="text-[#E5C158] mr-1.5">{announcementContent.title}:</strong>
              )}
              {announcementContent.body}
            </span>
          </div>
        </div>
      )}

      {/* ============================================================
          SECTION 1 – HERO / SEARCH BUS
         ============================================================ */}
      <section className="relative overflow-hidden border-b border-[#163B2B] bg-gradient-to-b from-[#060908] via-[#091510] to-[#060908]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          {/* Two-Column Hero Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* LEFT SIDE: Compact Booking Introduction & Primary CTA */}
            <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
                  {heroSubtitle}
                </p>

                <h1
                  className="font-black text-[#F7F4EA] font-serif tracking-tight leading-[1.08] text-balance"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
                >
                  Welcome to{' '}
                  <span className="bg-gradient-to-r from-[#F0D37A] via-[#D4AF37] to-[#B58E24] bg-clip-text text-transparent">
                    {COMPANY_DETAILS.name}
                  </span>
                </h1>

                <p className="text-sm sm:text-base text-[#D6D0C0] leading-relaxed max-w-md">
                  {heroBody}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={onNavigateToBooking}
                  className="px-7 py-3.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58E24] hover:from-[#F0D06B] hover:to-[#C79E2F] text-[#060908] shadow-lg shadow-black/50 transition flex items-center gap-2 group cursor-pointer tracking-wider whitespace-nowrap shrink-0"
                >
                  <Ticket className="w-4 h-4" />
                  <span>{heroCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 rounded-xl text-xs sm:text-sm font-bold bg-[#0F3D2A] hover:bg-[#155038] border border-[#D4AF37]/45 text-[#F7F4EA] hover:text-[#E5C158] transition flex items-center gap-2 cursor-pointer tracking-wider whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
                  <span>WhatsApp Booking</span>
                </a>
              </div>

              <div className="pt-2 text-xs text-[#A9A395] flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>{officeAddress}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Helpline: {helplinePhone}</span>
              </div>
            </div>

            {/* RIGHT SIDE: Existing BB TRAVELS Bus Photograph */}
            <div className="lg:col-span-7 flex">
              <div className="relative w-full rounded-2xl overflow-hidden border border-[#D8B45A]/45 shadow-[0_24px_60px_rgba(0,0,0,0.8)] bg-[#0B1410] group">
                <div className="relative aspect-16/10 min-h-[260px] sm:min-h-[340px] lg:h-full w-full overflow-hidden">
                  <img
                    src={heroImageUrl}
                    alt="BB Travels Luxury Passenger Bus"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.src.includes('bb_travels_bus.jpg')) {
                        target.src = '/images/bb_travels_bus.jpg';
                      }
                    }}
                    className="w-full h-full object-cover object-center transition duration-700 group-hover:scale-[1.02]"
                  />
                  {/* Measured Vignette Scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090C0B]/60 via-transparent to-[#090C0B]/15 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Search Bus Bar + Check / Track Booking (Side-by-side inside Section 1) */}
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Existing Search Bus & Reserve Your Seat Card */}
            <div className="lg:col-span-7 bg-[#0B1812] border border-[#1E4A36] rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col justify-between">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[#183B2B]">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#F7F4EA] font-serif">
                      Search Bus & Reserve Your Seat
                    </h2>
                    <p className="text-xs text-[#A9A395] mt-0.5">
                      Select your route and travel date to view available seats.
                    </p>
                  </div>
                  <span className="text-xs text-[#D4AF37] font-medium tabular-nums">
                    2+1 Luxury Recliner · ₹850 per seat
                  </span>
                </div>

                {searchError && (
                  <div className="mb-4 p-3 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{searchError}</span>
                  </div>
                )}
              </div>

              <form onSubmit={handleSearchSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
                  {/* From City */}
                  <div className="md:col-span-5">
                    <label
                      htmlFor="hero-from-city"
                      className="block text-xs font-semibold text-[#D4AF37] mb-1.5"
                    >
                      From Location
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-3 top-3 pointer-events-none" />
                      <select
                        id="hero-from-city"
                        value={fromCity}
                        onChange={(e) => {
                          setFromCity(e.target.value);
                          setSearchError(null);
                        }}
                        className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 pl-9 pr-3 text-sm text-[#F7F4EA] focus:outline-none transition"
                      >
                        {COMPANY_DETAILS.cities.map((city) => (
                          <option key={`search-from-${city}`} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Swap Button */}
                  <div className="md:col-span-2 flex justify-center">
                    <button
                      type="button"
                      onClick={handleSwapCities}
                      title="Swap Origin & Destination"
                      aria-label="Swap Origin and Destination"
                      className="w-full md:w-11 h-10 rounded-xl bg-[#0F271D] hover:bg-[#173B2C] border border-[#D4AF37]/40 text-[#D4AF37] flex items-center justify-center transition cursor-pointer"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* To City */}
                  <div className="md:col-span-5">
                    <label
                      htmlFor="hero-to-city"
                      className="block text-xs font-semibold text-[#D4AF37] mb-1.5"
                    >
                      Destination
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-3 top-3 pointer-events-none" />
                      <select
                        id="hero-to-city"
                        value={toCity}
                        onChange={(e) => {
                          setToCity(e.target.value);
                          setSearchError(null);
                        }}
                        className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 pl-9 pr-3 text-sm text-[#F7F4EA] focus:outline-none transition"
                      >
                        {COMPANY_DETAILS.cities.map((city) => (
                          <option key={`search-to-${city}`} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
                  {/* Quick-Touch Date Chips + Calendar Picker */}
                  <div className="md:col-span-8">
                    <JourneyDatePicker
                      id="hero-journey-date"
                      label="Journey Date (Tap a date or use calendar)"
                      value={journeyDate}
                      onChange={(nextDate) => {
                        setJourneyDate(nextDate);
                        setSearchError(null);
                      }}
                      onPastDateAttempt={(msg) => setSearchError(msg)}
                      compact
                    />
                  </div>

                  {/* Search CTA */}
                  <div className="md:col-span-4">
                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 h-[42px] rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58E24] hover:from-[#F0D06B] hover:to-[#C79E2F] text-[#060908] shadow-md transition flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Search className="w-4 h-4" />
                      <span>Search Bus</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Check / Track Booking Card */}
            <div className="lg:col-span-5 bg-[#0B1812] border border-[#1E4A36] rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[#183B2B]">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#F7F4EA] font-serif flex items-center gap-2">
                      <Ticket className="w-4 h-4 text-[#D4AF37]" />
                      <span>Check / Track Booking</span>
                    </h2>
                    <p className="text-xs text-[#A9A395] mt-0.5">
                      Look up your ticket using Booking ID or Mobile Number.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleTrackSubmit} className="space-y-3">
                  <div>
                    <label
                      htmlFor="track-booking-input"
                      className="block text-xs font-semibold text-[#D4AF37] mb-1.5"
                    >
                      Phone Number or Booking ID
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        id="track-booking-input"
                        type="text"
                        value={trackQuery}
                        onChange={(e) => {
                          setTrackQuery(e.target.value);
                          setTrackError(null);
                        }}
                        placeholder="e.g. BBT-4829 or 7598499066"
                        className="flex-1 bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 px-3.5 text-sm text-[#F7F4EA] placeholder-[#6B665A] focus:outline-none transition"
                      />
                      <button
                        type="submit"
                        disabled={trackLoading}
                        className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#123325] hover:bg-[#194734] border border-[#D4AF37]/50 text-[#E5C158] transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
                      >
                        {trackLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Search className="w-3.5 h-3.5" />
                        )}
                        <span>Track Ticket</span>
                      </button>
                    </div>
                  </div>
                </form>

                {/* Quick Fill Latest Booking if present in current device */}
                {confirmedBookings.length > 0 && !trackSearched && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#A9A395]">
                    <span>Latest on this device:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const latestId = confirmedBookings[0].bookingId;
                        setTrackQuery(latestId);
                        void runBookingLookup(latestId);
                      }}
                      className="px-2 py-0.5 rounded bg-[#060908] border border-[#D4AF37]/40 text-[#E5C158] font-mono font-bold hover:border-[#D4AF37] cursor-pointer"
                    >
                      {confirmedBookings[0].bookingId}
                    </button>
                  </div>
                )}

                {trackError && (
                  <div className="mt-3 p-2.5 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>{trackError}</span>
                  </div>
                )}

                {/* Lookup Results */}
                {trackSearched && !trackLoading && !trackError && (
                  <div className="mt-3 space-y-2.5 max-h-56 overflow-y-auto pr-0.5">
                    {trackResults.length === 0 ? (
                      <div className="p-3 rounded-xl bg-[#060908] border border-[#1E4A36] text-xs text-[#A9A395]">
                        No confirmed booking found for{' '}
                        <strong className="text-[#F7F4EA]">{trackQuery}</strong>. Please verify your
                        Booking ID or 10-digit mobile number.
                      </div>
                    ) : (
                      trackResults.map((item) => (
                        <div
                          key={item.bookingId}
                          className="p-3.5 rounded-xl bg-[#060908] border border-[#D4AF37]/50 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#163829]">
                            <div>
                              <span className="font-mono font-black text-[#E5C158] text-sm">
                                {item.bookingId}
                              </span>
                              <div className="text-[11px] text-[#D6D0C0] font-medium">
                                {item.passengerName}
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0E3A28] border border-emerald-500/40 text-emerald-300 text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              {item.bookingStatus} · {item.paymentStatus}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div>
                              <span className="text-[#8E897C] block">Route & Date</span>
                              <span className="text-[#F7F4EA] font-semibold">
                                {item.routeLabel}
                              </span>
                              {item.journeyDate && (
                                <span className="text-[#A9A395] block tabular-nums">
                                  {formatDisplayDate(item.journeyDate)}
                                </span>
                              )}
                            </div>

                            <div className="text-right">
                              <span className="text-[#8E897C] block">Seats</span>
                              <span className="text-[#EAD084] font-mono font-bold">
                                {item.selectedSeats.join(', ') || 'Assigned'}
                              </span>
                              <span className="text-[#D4AF37] block tabular-nums">
                                ₹{item.totalAmount}
                              </span>
                            </div>
                          </div>

                          <div className="pt-1.5 border-t border-[#163829] space-y-1 text-[11px]">
                            <div className="flex items-center gap-1.5 text-[#D6D0C0]">
                              <Clock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                              <span>
                                {item.busName} ·{' '}
                                <strong className="text-[#F7F4EA] tabular-nums">
                                  {item.departureTime}
                                  {item.arrivalTime ? ` → ${item.arrivalTime}` : ''}
                                </strong>
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[#E5C158]">
                              <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                              <span>
                                Boarding: {item.boardingPoint}
                                {item.boardingTime ? ` (${item.boardingTime})` : ''}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {!trackSearched && (
                <div className="p-3.5 rounded-xl bg-[#060908] border border-[#163829] text-[11px] text-[#A9A395] leading-relaxed">
                  Confirmed online bookings receive an instant{' '}
                  <strong className="text-[#E5C158] font-mono">BBT-XXXX</strong> ID. Track your
                  seat numbers, departure timing, and Madurai boarding point anytime here.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2 – POPULAR ROUTES
         ============================================================ */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37] mb-1.5">
              Daily Intercity Services
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-[#F7F4EA] font-serif text-balance">
              Popular Routes
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#A9A395] max-w-md">
            Direct coach connections from Madurai to major cities across Tamil Nadu and Karnataka.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayRoutes.map((route) => (
            <div
              key={route.id}
              className="bg-[#0B1712] border border-[#1C4532] hover:border-[#D4AF37]/65 rounded-2xl p-5 flex flex-col justify-between transition duration-200 shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-9 h-9 rounded-xl bg-[#112A1F] border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-bold text-[#E5C158] font-mono tabular-nums">
                    ₹{route.fare}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-[#F7F4EA] font-serif">
                  {route.routeLabel}
                </h3>
                <p className="text-xs text-[#D4AF37] font-medium mt-1">
                  {route.coachType}
                </p>

                <div className="mt-4 pt-3.5 border-t border-[#163829] space-y-1.5 text-xs text-[#A9A395]">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[#8E897C]">Boarding</span>
                    <span className="text-[#E6E0D0] text-right font-medium">
                      {route.boardingPoint}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[#8E897C]">Dropping</span>
                    <span className="text-[#E6E0D0] text-right font-medium">
                      {route.droppingPoint}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleBookRoute(route)}
                className="mt-5 w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-[#123325] hover:bg-gradient-to-r hover:from-[#E5C158] hover:to-[#B58E24] text-[#E5C158] hover:text-[#060908] border border-[#D4AF37]/40 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Book Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================
          SECTION 3 – WHY CHOOSE BB TRAVELS
         ============================================================ */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 border-y border-[#143325] bg-[#080F0C]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37] mb-1.5">
              {aboutContent?.subtitle || 'Our Standards'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-[#F7F4EA] font-serif text-balance">
              {aboutContent?.title || 'Why Choose BB Travels'}
            </h2>
            <p className="text-xs sm:text-sm text-[#A9A395] mt-2">
              {aboutContent?.body ||
                'Every journey is designed around passenger comfort, cleanliness, and dependable service from Madurai.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WHY_CHOOSE_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.id}
                  className="bg-[#0B1611] border border-[#1B4230] hover:border-[#D4AF37]/50 rounded-2xl p-6 transition"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#102A1F] border border-[#D4AF37]/35 flex items-center justify-center text-[#D4AF37] mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#F7F4EA] font-serif mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A9A395] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4 – SPECIAL OFFER
         ============================================================ */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37] mb-1.5">
            {packagesContent?.subtitle || 'Promotions & Seasonal Value'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#F7F4EA] font-serif">
            {packagesContent?.title || 'Special Offers'}
          </h2>
        </div>

        {activePackages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activePackages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-[#0B1712] border border-[#1C4532] hover:border-[#D4AF37]/60 rounded-2xl overflow-hidden flex flex-col justify-between transition shadow-lg"
              >
                <div>
                  {pkg.image_url && (
                    <img
                      src={pkg.image_url}
                      alt={pkg.package_name}
                      className="w-full h-44 object-cover border-b border-[#163829]"
                    />
                  )}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#D4AF37] font-medium mb-1">
                      <span>{pkg.destination}</span>
                      <span>{pkg.duration}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#F7F4EA] font-serif">
                      {pkg.package_name}
                    </h3>
                    {pkg.description && (
                      <p className="text-xs text-[#D6D0C0] mt-2 leading-relaxed">
                        {pkg.description}
                      </p>
                    )}
                    {pkg.inclusions.length > 0 && (
                      <p className="text-[11px] text-[#A9A395] mt-3">
                        Includes: {pkg.inclusions.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="px-5 pb-5 pt-3 border-t border-[#163829] flex items-center justify-between gap-3">
                  <span className="text-base font-bold text-[#E5C158] font-mono tabular-nums">
                    ₹{Number(pkg.price).toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={onNavigateToBooking}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-[#D4AF37] text-[#060908] hover:bg-[#E5C158] transition cursor-pointer"
                  >
                    Book Package
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : SPECIAL_OFFERS.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SPECIAL_OFFERS.map((offer) => (
              <div
                key={offer.id}
                className="bg-[#0D281D] border border-[#D4AF37]/50 rounded-2xl p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-[#F7F4EA] font-serif">{offer.title}</h3>
                  <p className="text-sm text-[#D6D0C0] mt-2">{offer.description}</p>
                </div>
                <button
                  type="button"
                  onClick={onNavigateToBooking}
                  className="self-start px-5 py-2.5 rounded-xl text-xs font-bold bg-[#D4AF37] text-[#060908] hover:bg-[#E5C158] transition cursor-pointer"
                >
                  Book Your Ticket
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0D281D] via-[#091812] to-[#060908] border border-[#D4AF37]/40 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className="w-12 h-12 rounded-2xl bg-[#133829] border border-[#D4AF37]/45 flex items-center justify-center text-[#D4AF37] shrink-0">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#F7F4EA] font-serif">
                  Special Offers Coming Soon
                </h3>
                <p className="text-xs sm:text-sm text-[#D6D0C0] mt-2 leading-relaxed">
                  {packagesContent?.body ||
                    'Seasonal fare privileges and travel packages from BB Travels will be announced here. Standard luxury recliner tickets are currently open for booking at ₹850 per seat.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onNavigateToBooking}
                className="px-6 py-3 rounded-xl text-xs font-bold bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58E24] text-[#060908] hover:from-[#F0D06B] hover:to-[#C79E2F] transition flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Ticket className="w-4 h-4" />
                <span>{packagesContent?.cta_label || 'Book Standard Ticket'}</span>
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl text-xs font-bold bg-[#0B1712] hover:bg-[#12291F] border border-[#D4AF37]/40 text-[#E5C158] transition flex items-center gap-2 whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Inquire on WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </section>

      {/* ============================================================
          SECTION 5 – CUSTOMER FEEDBACK
         ============================================================ */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 border-t border-[#143325] bg-[#080F0C]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37] mb-1.5">
                Passenger Voices
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-[#F7F4EA] font-serif">
                Customer Feedback
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#A9A395]">
              Verified experiences shared by BB Travels passengers.
            </p>
          </div>

          {CUSTOMER_REVIEWS.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {CUSTOMER_REVIEWS.map((review) => (
                <div
                  key={review.id}
                  className="bg-[#0B1712] border border-[#1C4532] rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#D4AF37] mb-3">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-[#D4AF37]" />
                      ))}
                    </div>
                    <p className="text-sm text-[#D6D0C0] leading-relaxed">"{review.comment}"</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#163829] text-xs">
                    <span className="font-bold text-[#F7F4EA]">{review.customerName}</span>
                    {review.route && (
                      <span className="text-[#A9A395] ml-2">· {review.route}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#0B1712] border border-[#1D4734] p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-2xl">
                <div className="w-12 h-12 rounded-2xl bg-[#112A1F] border border-[#D4AF37]/35 flex items-center justify-center text-[#D4AF37] shrink-0">
                  <MessageCircleHeart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#F7F4EA] font-serif">
                    Customer Reviews Coming Soon
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A9A395] mt-1.5 leading-relaxed">
                    Verified passenger reviews and journey ratings will appear here as travelers
                    complete their trips. Traveled with BB Travels recently? Share your feedback
                    with our team directly on WhatsApp.
                  </p>
                </div>
              </div>

              <a
                href={buildWhatsAppUrl(
                  'Hello BB Travels! I would like to share my travel feedback.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 rounded-xl text-xs font-bold bg-[#0F3D2A] hover:bg-[#155038] border border-[#D4AF37]/45 text-[#E5C158] transition flex items-center gap-2 shrink-0 whitespace-nowrap self-start sm:self-center"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Share Feedback on WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
