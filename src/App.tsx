/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Seat,
  BookingFormDetails,
  GalleryPhoto,
  SearchCriteria,
  AvailableBusOption,
  ConfirmedBookingRecord,
} from './types/bus';
import {
  INITIAL_GALLERY_PHOTOS,
  COMPANY_DETAILS,
  createSeatsForBus,
  getDefaultBusesForRoute,
} from './data/initialBusData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { BookingPage } from './components/BookingPage';
import { GalleryPage } from './components/GalleryPage';
import { AdminPortal } from './components/admin/AdminPortal';
import {
  fetchPublicWebsiteBundle,
  fetchPublicAvailableBuses,
  submitPublicBookingToSupabase,
} from './services/adminService';
import type { PublicWebsiteBundle } from './types/admin';
import { getTodayIsoDate, isPastIsoDate } from './utils/dateUtils';
import { CheckCircle2, X } from 'lucide-react';

const LOCAL_STORAGE_TRIP_SEATS_KEY = 'bb_travels_trip_seats_v3';
const LOCAL_STORAGE_CONFIRMED_BOOKINGS_KEY = 'bb_travels_confirmed_bookings_v1';
const LOCAL_STORAGE_PHOTOS_KEY = 'bb_travels_gallery_supabase_v6';

export default function App() {
  // Path routing for /admin/* without breaking existing public pages
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');
  const [publicBundle, setPublicBundle] = useState<PublicWebsiteBundle | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToUrl = useCallback((nextPath: string, replace = false) => {
    if (window.location.pathname !== nextPath) {
      if (replace) {
        window.history.replaceState(null, '', nextPath);
      } else {
        window.history.pushState(null, '', nextPath);
      }
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!pathname.startsWith('/admin')) {
      fetchPublicWebsiteBundle().then((bundle) => {
        if (bundle) setPublicBundle(bundle);
      });
    }
  }, [pathname]);

  // Three website pages matching existing sitemap
  const [activeTab, setActiveTab] = useState<'home' | 'booking' | 'gallery'>('home');

  // Search Bus / Popular Route Criteria passed into Booking Page (always defaults to today)
  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria>(() => ({
    fromCity: 'Madurai',
    toCity: 'Chennai',
    journeyDate: getTodayIsoDate(),
  }));

  // Available buses for active route + date
  const [availableBuses, setAvailableBuses] = useState<AvailableBusOption[]>(() =>
    getDefaultBusesForRoute('Madurai', 'Chennai')
  );
  const [selectedBusId, setSelectedBusId] = useState<string>(
    () => getDefaultBusesForRoute('Madurai', 'Chennai')[0]?.id || ''
  );
  const [loadingBuses, setLoadingBuses] = useState<boolean>(false);

  // Per-trip seats state keyed by `${bus.id}__${journeyDate}`
  const [seatsByTripKey, setSeatsByTripKey] = useState<Record<string, Seat[]>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_TRIP_SEATS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error loading saved trip seats', e);
    }
    return {};
  });

  // Multi-seat selection state for the currently selected bus
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);

  // Confirmed & Paid bookings store (for Check / Track Booking lookup & persistence)
  const [confirmedBookings, setConfirmedBookings] = useState<ConfirmedBookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CONFIRMED_BOOKINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error loading confirmed bookings', e);
    }
    return [];
  });

  // Gallery Photos (purges stale previous caches so user's Supabase photos load)
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() => {
    try {
      localStorage.removeItem('bb_travels_photos_3d_v1');
      localStorage.removeItem('bb_travels_photos_v1');
      localStorage.removeItem('bb_travels_photos_v2');
      localStorage.removeItem('bb_travels_gallery_verified_v5');

      const saved = localStorage.getItem(LOCAL_STORAGE_PHOTOS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= INITIAL_GALLERY_PHOTOS.length) {
          const hasExterior = parsed.some((p: GalleryPhoto) => p.category === 'exterior');
          const hasInterior = parsed.some((p: GalleryPhoto) => p.category === 'interior');
          const hasSeats = parsed.some((p: GalleryPhoto) => p.category === 'seats');
          if (hasExterior && hasInterior && hasSeats) {
            return parsed;
          }
        }
      }
    } catch (e) {
      console.error('Error loading saved photos', e);
    }
    return INITIAL_GALLERY_PHOTOS;
  });

  // WhatsApp Dispatch Notice
  const [lastDispatchedBooking, setLastDispatchedBooking] = useState<BookingFormDetails | null>(null);

  // Sync trip seats to persistent localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_TRIP_SEATS_KEY, JSON.stringify(seatsByTripKey));
    } catch (e) {
      console.error(e);
    }
  }, [seatsByTripKey]);

  // Sync confirmed bookings to persistent localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        LOCAL_STORAGE_CONFIRMED_BOOKINGS_KEY,
        JSON.stringify(confirmedBookings)
      );
    } catch (e) {
      console.error(e);
    }
  }, [confirmedBookings]);

  // Sync photos to persistent localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_PHOTOS_KEY, JSON.stringify(photos));
    } catch (e) {
      console.error(e);
    }
  }, [photos]);

  // Load live available buses whenever route or travel date changes
  useEffect(() => {
    let active = true;
    const validDate = isPastIsoDate(searchCriteria.journeyDate)
      ? getTodayIsoDate()
      : searchCriteria.journeyDate;

    setLoadingBuses(true);
    fetchPublicAvailableBuses(searchCriteria.fromCity, searchCriteria.toCity, validDate)
      .then((buses) => {
        if (!active) return;
        setAvailableBuses(buses);
        setSelectedBusId((prevId) => {
          if (prevId && buses.some((b) => b.id === prevId)) {
            return prevId;
          }
          return buses[0]?.id || '';
        });
        setSelectedSeatIds([]);
      })
      .finally(() => {
        if (active) setLoadingBuses(false);
      });

    return () => {
      active = false;
    };
  }, [searchCriteria.fromCity, searchCriteria.toCity, searchCriteria.journeyDate]);

  const selectedBus = useMemo<AvailableBusOption | null>(() => {
    if (availableBuses.length === 0) return null;
    return availableBuses.find((b) => b.id === selectedBusId) || availableBuses[0];
  }, [availableBuses, selectedBusId]);

  const activeTripKey = selectedBus
    ? `${selectedBus.id}__${searchCriteria.journeyDate}`
    : '';

  const buildBaseSeatsForBus = useCallback(
    (bus: AvailableBusOption, travelDate: string): Seat[] => {
      const tripKey = `${bus.id}__${travelDate}`;
      const routeLabel = `${searchCriteria.fromCity} to ${searchCriteria.toCity}`;
      const savedSeats = seatsByTripKey[tripKey];
      const baseSeats = savedSeats
        ? savedSeats.map((s) => ({
            ...s,
            fare: bus.fare,
            status: s.status === 'selected' ? 'available' : s.status,
          }))
        : createSeatsForBus(bus.fare, bus.bookedSeatIds, routeLabel);

      if (bus.bookedSeatIds.length === 0) {
        return baseSeats;
      }

      const liveBookedSet = new Set(bus.bookedSeatIds);
      return baseSeats.map((seat) => {
        if (liveBookedSet.has(seat.id) && seat.status !== 'booked') {
          return {
            ...seat,
            status: 'booked',
            passenger: seat.passenger || {
              name: 'Reserved Passenger',
              gender: seat.row % 2 === 1 ? 'male' : 'female',
              pnr: `BB-${1000 + seat.row}`,
              bookedAt: 'Confirmed Booking',
              route: routeLabel,
            },
          };
        }
        return seat;
      });
    },
    [seatsByTripKey, searchCriteria.fromCity, searchCriteria.toCity]
  );

  const currentSeats = useMemo<Seat[]>(() => {
    if (!selectedBus) {
      return createSeatsForBus(850, ['A3', 'B2'], `${searchCriteria.fromCity} to ${searchCriteria.toCity}`);
    }
    const baseSeats = buildBaseSeatsForBus(selectedBus, searchCriteria.journeyDate);
    const selectedSet = new Set(selectedSeatIds);
    return baseSeats.map((seat) =>
      seat.status !== 'booked' && selectedSet.has(seat.id)
        ? { ...seat, status: 'selected' }
        : seat
    );
  }, [
    selectedBus,
    buildBaseSeatsForBus,
    searchCriteria.journeyDate,
    searchCriteria.fromCity,
    searchCriteria.toCity,
    selectedSeatIds,
  ]);

  const getBusAvailableSeatsCount = useCallback(
    (bus: AvailableBusOption): number => {
      const tripSeats = buildBaseSeatsForBus(bus, searchCriteria.journeyDate);
      const baseAvailable = tripSeats.filter((s) => s.status === 'available').length;
      if (selectedBus && bus.id === selectedBus.id) {
        return Math.max(0, baseAvailable - selectedSeatIds.length);
      }
      return baseAvailable;
    },
    [buildBaseSeatsForBus, searchCriteria.journeyDate, selectedBus, selectedSeatIds.length]
  );

  // Switch active bus in Booking Page and reset temporary selection
  const handleSelectBus = (bus: AvailableBusOption) => {
    setSelectedBusId(bus.id);
    setSelectedSeatIds([]);
  };

  // Update route or date safely (never allows past dates)
  const handleUpdateSearch = (nextCriteria: SearchCriteria) => {
    const safeDate = isPastIsoDate(nextCriteria.journeyDate)
      ? getTodayIsoDate()
      : nextCriteria.journeyDate;
    setSearchCriteria({
      ...nextCriteria,
      journeyDate: safeDate,
    });
    setSelectedSeatIds([]);
  };

  // Toggle seat selection for the currently selected bus
  const handleToggleSeat = (seatId: string) => {
    const targetSeat = currentSeats.find((s) => s.id === seatId);
    if (!targetSeat || targetSeat.status === 'booked') {
      return;
    }

    setSelectedSeatIds((prev) =>
      prev.includes(seatId) ? prev.filter((id) => id !== seatId) : [...prev, seatId]
    );
  };

  // Handle Confirmed Payment + Lock Seats + Save Record & Sync Supabase
  const handleSubmitBooking = (bookingDetails: BookingFormDetails) => {
    const bookingCode =
      bookingDetails.bookingId || `BBT-${Math.floor(1000 + Math.random() * 9000)}`;

    if (selectedBus && activeTripKey) {
      const baseSeats = buildBaseSeatsForBus(selectedBus, searchCriteria.journeyDate);
      const updatedSeats: Seat[] = baseSeats.map((seat) => {
        if (bookingDetails.selectedSeats.includes(seat.id)) {
          return {
            ...seat,
            status: 'booked',
            passenger: {
              name: bookingDetails.passengerName,
              gender: bookingDetails.gender,
              phone: bookingDetails.mobileNumber,
              pnr: bookingCode,
              bookedAt: 'Confirmed · Paid',
              route: `${bookingDetails.fromCity} to ${bookingDetails.toCity}`,
            },
          };
        }
        return seat;
      });

      setSeatsByTripKey((prev) => ({
        ...prev,
        [activeTripKey]: updatedSeats,
      }));
    }

    const busLabel = bookingDetails.busName
      ? `${bookingDetails.busName}${bookingDetails.busNumber ? ` (${bookingDetails.busNumber})` : ''}`
      : 'BB Travels Coach';

    const newConfirmedRecord: ConfirmedBookingRecord = {
      bookingId: bookingCode,
      passengerName: bookingDetails.passengerName,
      mobileNumber: bookingDetails.mobileNumber,
      gender: bookingDetails.gender,
      fromCity: bookingDetails.fromCity,
      toCity: bookingDetails.toCity,
      routeLabel: `${bookingDetails.fromCity} → ${bookingDetails.toCity}`,
      journeyDate: bookingDetails.journeyDate,
      busName: bookingDetails.busName || 'BB Travels Coach',
      busNumber: bookingDetails.busNumber || 'BB-01',
      coachType: bookingDetails.coachType || '2+1 Luxury AC Recliner',
      departureTime: bookingDetails.departureTime || '09:30 PM',
      arrivalTime: bookingDetails.arrivalTime || '05:30 AM',
      boardingPoint: bookingDetails.boardingPoint,
      boardingTime: bookingDetails.boardingTime || '',
      droppingPoint: bookingDetails.droppingPoint,
      selectedSeats: bookingDetails.selectedSeats,
      totalAmount: bookingDetails.totalAmount,
      paymentMethod: bookingDetails.paymentMethod || 'UPI / QR Code',
      paymentStatus: 'Paid',
      bookingStatus: 'Confirmed',
      scheduleId: bookingDetails.scheduleId ?? selectedBus?.scheduleId ?? null,
      createdAt: new Date().toISOString(),
    };

    setConfirmedBookings((prev) => [
      newConfirmedRecord,
      ...prev.filter((b) => b.bookingId !== bookingCode),
    ]);

    setSelectedSeatIds([]);
    setLastDispatchedBooking({ ...bookingDetails, bookingId: bookingCode });

    const formattedBoarding = bookingDetails.boardingTime
      ? `${bookingDetails.boardingPoint} (${bookingDetails.boardingTime})`
      : bookingDetails.boardingPoint;

    const timingNote = bookingDetails.departureTime
      ? `Timing: ${bookingDetails.departureTime}${bookingDetails.arrivalTime ? ` → ${bookingDetails.arrivalTime}` : ''} | Payment: ${bookingDetails.paymentMethod || 'UPI / QR Code'}`
      : `Payment: ${bookingDetails.paymentMethod || 'UPI / QR Code'}`;

    // Sync paid booking & customer record into Supabase safely
    void submitPublicBookingToSupabase({
      customerName: bookingDetails.passengerName,
      phone: bookingDetails.mobileNumber,
      gender: bookingDetails.gender,
      routeLabel: `${bookingDetails.fromCity} to ${bookingDetails.toCity}`,
      boardingPoint: formattedBoarding,
      droppingPoint: bookingDetails.droppingPoint,
      travelDate: bookingDetails.journeyDate,
      seatNumbers: bookingDetails.selectedSeats,
      amount: bookingDetails.totalAmount,
      scheduleId: bookingDetails.scheduleId ?? selectedBus?.scheduleId ?? null,
      bookingCode,
      paymentStatus: 'Paid',
      bookingStatus: 'Confirmed',
      busLabel,
      notes: timingNote,
    });
  };

  // Gallery Uploads
  const handleUploadPhoto = (newPhoto: GalleryPhoto) => {
    setPhotos((prev) => [newPhoto, ...prev]);
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const navigateToTab = (tab: 'home' | 'booking' | 'gallery') => {
    if (pathname.startsWith('/admin')) {
      navigateToUrl('/');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchBus = (criteria: SearchCriteria) => {
    handleUpdateSearch(criteria);
    navigateToTab('booking');
  };

  // Dedicated Protected BB Travels Admin Panel Routes (/admin/*)
  if (pathname.startsWith('/admin')) {
    return <AdminPortal currentPathname={pathname} onNavigateUrl={navigateToUrl} />;
  }

  return (
    <div className="min-h-screen bg-[#060908] text-[#F7F4EA] flex flex-col font-sans selection:bg-[#D4AF37] selection:text-[#060908]">
      {/* Navigation Bar (Three Pages Only) */}
      <Navbar activeTab={activeTab} onNavigate={navigateToTab} />

      {/* Confirmed Booking Banner Notice */}
      {lastDispatchedBooking && (
        <div className="bg-[#0D281D] border-b border-[#D4AF37]/40 py-2.5 px-4 text-xs text-[#F7F4EA] flex items-center justify-between z-30">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <span>
              Ticket Confirmed ({lastDispatchedBooking.bookingId || 'Paid'}) for{' '}
              <strong>{lastDispatchedBooking.passengerName}</strong> · Seats{' '}
              <strong>{lastDispatchedBooking.selectedSeats.join(', ')}</strong>
              {lastDispatchedBooking.busName ? ` on ${lastDispatchedBooking.busName}` : ''}
              {lastDispatchedBooking.boardingTime
                ? ` · Pickup ${lastDispatchedBooking.boardingPoint} (${lastDispatchedBooking.boardingTime})`
                : ''}
              .
            </span>
            <span className="text-[#E5C158] font-medium">
              Seat(s) locked in Red with{' '}
              {lastDispatchedBooking.gender === 'male' ? 'Male' : 'Female'} passenger model.
            </span>
            <button
              type="button"
              onClick={() => navigateToTab('booking')}
              className="underline font-bold text-[#E5C158] hover:text-white ml-1 cursor-pointer"
            >
              View Seating Layout
            </button>
          </div>
          <button
            type="button"
            onClick={() => setLastDispatchedBooking(null)}
            aria-label="Dismiss notice"
            className="text-[#D6D0C0] hover:text-white p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Pages */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomePage
            initialSearch={searchCriteria}
            onSearchBus={handleSearchBus}
            onNavigateToBooking={() => navigateToTab('booking')}
            publicBundle={publicBundle}
            confirmedBookings={confirmedBookings}
          />
        )}

        {activeTab === 'booking' && (
          <BookingPage
            seats={currentSeats}
            selectedSeatIds={selectedSeatIds}
            initialSearch={searchCriteria}
            availableBuses={availableBuses}
            selectedBus={selectedBus}
            loadingBuses={loadingBuses}
            onSelectBus={handleSelectBus}
            onUpdateSearch={handleUpdateSearch}
            onToggleSeat={handleToggleSeat}
            onSubmitBooking={handleSubmitBooking}
            getBusAvailableSeatsCount={getBusAvailableSeatsCount}
          />
        )}

        {activeTab === 'gallery' && (
          <GalleryPage
            photos={photos}
            onUploadPhoto={handleUploadPhoto}
            onRemovePhoto={handleRemovePhoto}
          />
        )}
      </main>

      {/* Section 6 – Content / Footer */}
      <Footer
        onNavigate={navigateToTab}
        onOpenAdmin={() => navigateToUrl('/admin/login')}
        publicBundle={publicBundle}
      />
    </div>
  );
}
