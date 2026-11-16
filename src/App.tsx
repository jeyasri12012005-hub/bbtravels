/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Seat, BookingFormDetails, GalleryPhoto, SearchCriteria } from './types/bus';
import { INITIAL_SEATS, INITIAL_GALLERY_PHOTOS, COMPANY_DETAILS } from './data/initialBusData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { BookingPage } from './components/BookingPage';
import { GalleryPage } from './components/GalleryPage';
import { CheckCircle2, X } from 'lucide-react';

const LOCAL_STORAGE_SEATS_KEY = 'bb_travels_seats_v2';
const LOCAL_STORAGE_PHOTOS_KEY = 'bb_travels_gallery_supabase_v6';

export default function App() {
  // Three website pages matching existing sitemap
  const [activeTab, setActiveTab] = useState<'home' | 'booking' | 'gallery'>('home');

  // Search Bus / Popular Route Criteria passed into Booking Page
  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria>({
    fromCity: 'Madurai',
    toCity: 'Chennai',
    journeyDate: '2026-11-09',
  });

  // Seats State
  const [seats, setSeats] = useState<Seat[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_SEATS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading saved seats', e);
    }
    return INITIAL_SEATS;
  });

  // Multi-seat selection state
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);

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

  // Sync seats to persistent localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_SEATS_KEY, JSON.stringify(seats));
    } catch (e) {
      console.error(e);
    }
  }, [seats]);

  // Sync photos to persistent localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_PHOTOS_KEY, JSON.stringify(photos));
    } catch (e) {
      console.error(e);
    }
  }, [photos]);

  // Toggle seat selection
  const handleToggleSeat = (seatId: string) => {
    const targetSeat = seats.find((s) => s.id === seatId);
    if (!targetSeat || targetSeat.status === 'booked') {
      return;
    }

    if (selectedSeatIds.includes(seatId)) {
      setSelectedSeatIds((prev) => prev.filter((id) => id !== seatId));
      setSeats((prev) =>
        prev.map((s) => (s.id === seatId ? { ...s, status: 'available' } : s))
      );
    } else {
      setSelectedSeatIds((prev) => [...prev, seatId]);
      setSeats((prev) =>
        prev.map((s) => (s.id === seatId ? { ...s, status: 'selected' } : s))
      );
    }
  };

  // Handle WhatsApp Booking Dispatch
  const handleSubmitBooking = (bookingDetails: BookingFormDetails) => {
    setSeats((prev) =>
      prev.map((seat) => {
        if (bookingDetails.selectedSeats.includes(seat.id)) {
          return {
            ...seat,
            status: 'booked',
            passenger: {
              name: bookingDetails.passengerName,
              gender: bookingDetails.gender,
              phone: bookingDetails.mobileNumber,
              pnr: `BB-${Math.floor(10000 + Math.random() * 90000)}`,
              bookedAt: 'WhatsApp Inquiry Dispatched',
              route: `${bookingDetails.fromCity} to ${bookingDetails.toCity}`,
            },
          };
        }
        return seat;
      })
    );

    setSelectedSeatIds([]);
    setLastDispatchedBooking(bookingDetails);
  };

  // Gallery Uploads
  const handleUploadPhoto = (newPhoto: GalleryPhoto) => {
    setPhotos((prev) => [newPhoto, ...prev]);
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const navigateToTab = (tab: 'home' | 'booking' | 'gallery') => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchBus = (criteria: SearchCriteria) => {
    setSearchCriteria(criteria);
    navigateToTab('booking');
  };

  return (
    <div className="min-h-screen bg-[#060908] text-[#F7F4EA] flex flex-col font-sans selection:bg-[#D4AF37] selection:text-[#060908]">
      {/* Navigation Bar (Three Pages Only) */}
      <Navbar activeTab={activeTab} onNavigate={navigateToTab} />

      {/* WhatsApp Dispatch Banner Notice */}
      {lastDispatchedBooking && (
        <div className="bg-[#0D281D] border-b border-[#D4AF37]/40 py-2.5 px-4 text-xs text-[#F7F4EA] flex items-center justify-between z-30">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
            <span>
              Booking inquiry for <strong>{lastDispatchedBooking.passengerName}</strong> (
              {lastDispatchedBooking.selectedSeats.join(', ')}) opened on WhatsApp to{' '}
              <strong className="tabular-nums">{COMPANY_DETAILS.whatsapp}</strong>.
            </span>
            <span className="text-[#E5C158] font-medium">
              Seat(s) marked Red with{' '}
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
          />
        )}

        {activeTab === 'booking' && (
          <BookingPage
            seats={seats}
            selectedSeatIds={selectedSeatIds}
            initialSearch={searchCriteria}
            onToggleSeat={handleToggleSeat}
            onSubmitBooking={handleSubmitBooking}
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
      <Footer onNavigate={navigateToTab} />
    </div>
  );
}
