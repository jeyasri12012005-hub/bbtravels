import React, { useState } from 'react';
import {
  Seat,
  BookingFormDetails,
  SearchCriteria,
  AvailableBusOption,
  ConfirmedBookingRecord,
} from '../types/bus';
import type { WhatsAppAlertResult } from '../utils/whatsappNotification';
import { SeatLayoutMap } from './SeatLayoutMap';
import { BookingForm } from './BookingForm';
import { COMPANY_DETAILS } from '../data/initialBusData';
import { JourneyDatePicker } from './JourneyDatePicker';
import { formatDisplayDate, isPastIsoDate } from '../utils/dateUtils';
import {
  Bus as BusIcon,
  Clock,
  MapPin,
  ArrowLeftRight,
  CheckCircle2,
  Armchair,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface BookingPageProps {
  seats: Seat[];
  selectedSeatIds: string[];
  initialSearch: SearchCriteria;
  availableBuses: AvailableBusOption[];
  selectedBus: AvailableBusOption | null;
  loadingBuses?: boolean;
  onSelectBus: (bus: AvailableBusOption) => void;
  onUpdateSearch: (criteria: SearchCriteria) => void;
  onToggleSeat: (seatId: string) => void;
  onSubmitBooking: (bookingDetails: BookingFormDetails) => void;
  onPaymentConfirmedSendWhatsAppAlert?: (
    ticket: ConfirmedBookingRecord
  ) => WhatsAppAlertResult | void;
  getBusAvailableSeatsCount: (bus: AvailableBusOption) => number;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  seats,
  selectedSeatIds,
  initialSearch,
  availableBuses,
  selectedBus,
  loadingBuses = false,
  onSelectBus,
  onUpdateSearch,
  onToggleSeat,
  onSubmitBooking,
  onPaymentConfirmedSendWhatsAppAlert,
  getBusAvailableSeatsCount,
}) => {
  const availableSeats = seats.filter((s) => s.status === 'available');
  const [routeError, setRouteError] = useState<string | null>(null);
  const [pastDateError, setPastDateError] = useState<string | null>(null);

  const handleFromChange = (nextFrom: string) => {
    if (nextFrom === initialSearch.toCity) {
      setRouteError('Origin and destination cities cannot be identical.');
      return;
    }
    setRouteError(null);
    onUpdateSearch({ ...initialSearch, fromCity: nextFrom });
  };

  const handleToChange = (nextTo: string) => {
    if (nextTo === initialSearch.fromCity) {
      setRouteError('Origin and destination cities cannot be identical.');
      return;
    }
    setRouteError(null);
    onUpdateSearch({ ...initialSearch, toCity: nextTo });
  };

  const handleSwapCities = () => {
    setRouteError(null);
    onUpdateSearch({
      ...initialSearch,
      fromCity: initialSearch.toCity,
      toCity: initialSearch.fromCity,
    });
  };

  const handleDateChange = (nextDate: string) => {
    if (isPastIsoDate(nextDate)) return;
    setPastDateError(null);
    setRouteError(null);
    onUpdateSearch({ ...initialSearch, journeyDate: nextDate });
  };

  const routeLabel = `${initialSearch.fromCity} → ${initialSearch.toCity}`;

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Page Title (Black, Gold & Dark Green) */}
      <div className="text-center max-w-3xl mx-auto mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37] mb-2">
          BB Travels · Official Reservation
        </p>
        <h1 className="text-3xl sm:text-4xl font-black text-[#F7F4EA] tracking-tight font-serif">
          Our Ticket Booking
        </h1>
        <p className="text-[#A9A395] text-xs sm:text-sm mt-2 font-medium">
          Choose your route and date, tap an available bus service, select your seats, complete
          payment, and dispatch your booking alert to WhatsApp ({COMPANY_DETAILS.whatsapp}).
        </p>
      </div>

      {/* Route & Quick-Touch Date Selector Bar */}
      <div className="bg-[#0B1712] border border-[#1C4532] rounded-2xl p-5 sm:p-6 shadow-2xl mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[#183B2B]">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#F7F4EA] font-serif">
              Route & Travel Date
            </h2>
            <p className="text-xs text-[#A9A395] mt-0.5">
              Showing buses for <strong className="text-[#E5C158]">{routeLabel}</strong> on{' '}
              <strong className="text-[#F7F4EA] tabular-nums">
                {formatDisplayDate(initialSearch.journeyDate)}
              </strong>
            </p>
          </div>
          <span className="text-xs text-[#D4AF37] font-medium tabular-nums">
            {availableBuses.length} Coach{availableBuses.length === 1 ? '' : 'es'} Available
          </span>
        </div>

        {routeError && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/75 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{routeError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-3">
            <label
              htmlFor="booking-page-from"
              className="block text-xs font-semibold text-[#D4AF37] mb-1.5"
            >
              From City
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-3 top-3 pointer-events-none" />
              <select
                id="booking-page-from"
                value={initialSearch.fromCity}
                onChange={(e) => handleFromChange(e.target.value)}
                className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 pl-9 pr-3 text-sm text-[#F7F4EA] focus:outline-none transition"
              >
                {COMPANY_DETAILS.cities.map((city) => (
                  <option key={`bp-from-${city}`} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwapCities}
              title="Swap Cities"
              aria-label="Swap Origin and Destination"
              className="w-full lg:w-10 h-10 rounded-xl bg-[#0F271D] hover:bg-[#173B2C] border border-[#D4AF37]/40 text-[#D4AF37] flex items-center justify-center transition cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="booking-page-to"
              className="block text-xs font-semibold text-[#D4AF37] mb-1.5"
            >
              To City
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-3 top-3 pointer-events-none" />
              <select
                id="booking-page-to"
                value={initialSearch.toCity}
                onChange={(e) => handleToChange(e.target.value)}
                className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 pl-9 pr-3 text-sm text-[#F7F4EA] focus:outline-none transition"
              >
                {COMPANY_DETAILS.cities.map((city) => (
                  <option key={`bp-to-${city}`} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-5">
            <JourneyDatePicker
              id="booking-page-date"
              label="Journey Date (Tap date or pick calendar)"
              value={initialSearch.journeyDate}
              onChange={handleDateChange}
              onPastDateAttempt={(msg) => setPastDateError(msg)}
              pastDateError={pastDateError}
              compact
            />
          </div>
        </div>
      </div>

      {/* Live Available Buses & Timings Selector */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37] mb-1">
              Step 1 · Select Coach & Timing
            </p>
            <h2 className="text-xl sm:text-2xl font-black text-[#F7F4EA] font-serif">
              Available Buses for {routeLabel}
            </h2>
          </div>
          <p className="text-xs text-[#A9A395]">
            Tap any coach card below to load its Cabin Seating Layout and pickup timings.
          </p>
        </div>

        {loadingBuses ? (
          <div className="bg-[#0B1712] border border-[#1C4532] rounded-2xl p-8 flex items-center justify-center gap-2.5 text-xs text-[#D6D0C0]">
            <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
            <span>Loading available buses and seat counts...</span>
          </div>
        ) : availableBuses.length === 0 ? (
          <div className="bg-[#0B1712] border border-[#1C4532] rounded-2xl p-8 text-center text-xs text-[#A9A395]">
            No buses scheduled for {routeLabel} on {formatDisplayDate(initialSearch.journeyDate)}.
            Please choose another city pair or upcoming date.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {availableBuses.map((bus) => {
              const isSelected = selectedBus?.id === bus.id;
              const liveAvailableCount = getBusAvailableSeatsCount(bus);

              return (
                <button
                  key={bus.id}
                  type="button"
                  onClick={() => onSelectBus(bus)}
                  className={`text-left rounded-2xl p-5 border transition duration-200 flex flex-col justify-between gap-4 cursor-pointer shadow-lg ${
                    isSelected
                      ? 'bg-[#102A1F] border-[#D4AF37] ring-1 ring-[#D4AF37]/50'
                      : 'bg-[#0B1712] border-[#1C4532] hover:border-[#D4AF37]/60'
                  }`}
                >
                  <div className="space-y-3 w-full">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37]">
                          <BusIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{bus.busNumber}</span>
                          {bus.source === 'supabase' && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#0E3A28] border border-[#D4AF37]/30 text-[#E5C158]">
                              Live Schedule
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-[#F7F4EA] font-serif mt-1">
                          {bus.busName}
                        </h3>
                        <p className="text-xs text-[#A9A395] mt-0.5">{bus.coachType}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                          Fare
                        </div>
                        <div className="text-lg font-black text-[#E5C158] font-mono tabular-nums">
                          ₹{bus.fare}
                        </div>
                      </div>
                    </div>

                    {/* Departure -> Arrival Timing Box */}
                    <div className="rounded-xl bg-[#060908] border border-[#183B2B] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                          Departure
                        </div>
                        <div className="font-bold text-[#F7F4EA] tabular-nums">
                          {bus.departureTimeLabel}
                        </div>
                      </div>

                      <div className="text-center px-2">
                        <Clock className="w-3.5 h-3.5 text-[#D4AF37] mx-auto mb-0.5" />
                        <div className="text-[10px] text-[#A9A395] tabular-nums">
                          {bus.durationLabel}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                          Arrival
                        </div>
                        <div className="font-bold text-[#F7F4EA] tabular-nums">
                          {bus.arrivalTimeLabel}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#183B2B] flex items-center justify-between gap-2 w-full">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 tabular-nums">
                      <Armchair className="w-3.5 h-3.5" />
                      {liveAvailableCount} Seats Left
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold ${
                        isSelected
                          ? 'bg-[#D4AF37] text-[#060908]'
                          : 'bg-[#123325] text-[#E5C158] border border-[#D4AF37]/35'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>{isSelected ? 'Selected Bus' : 'Select Bus'}</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Grid: Seat Selection Layout + Customer Booking Form */}
      <div className="space-y-8">
        <SeatLayoutMap
          seats={seats}
          selectedSeatIds={selectedSeatIds}
          onToggleSeat={onToggleSeat}
          selectedBus={selectedBus}
          routeLabel={routeLabel}
          journeyDate={initialSearch.journeyDate}
        />

        <div className="max-w-3xl mx-auto">
          <BookingForm
            availableSeats={availableSeats}
            selectedSeatIds={selectedSeatIds}
            initialSearch={initialSearch}
            selectedBus={selectedBus}
            onUpdateSearch={onUpdateSearch}
            onToggleSeat={onToggleSeat}
            onSubmitBooking={onSubmitBooking}
            onPaymentConfirmedSendWhatsAppAlert={onPaymentConfirmedSendWhatsAppAlert}
          />
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
