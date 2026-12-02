import React, { useState, useEffect, useMemo } from 'react';
import {
  Seat,
  Gender,
  BookingFormDetails,
  SearchCriteria,
  AvailableBusOption,
  ConfirmedBookingRecord,
  PaymentMethod,
} from '../types/bus';
import { MalePassengerModel, FemalePassengerModel } from './PassengerModel';
import { COMPANY_DETAILS, BOARDING_STOPS_BY_CITY } from '../data/initialBusData';
import { JourneyDatePicker } from './JourneyDatePicker';
import { PaymentModal } from './PaymentModal';
import {
  onPaymentConfirmedSendWhatsAppAlert as defaultSendWhatsAppAlert,
  type WhatsAppAlertResult,
} from '../utils/whatsappNotification';
import {
  addMinutesFormatted12h,
  getTodayIsoDate,
  isPastIsoDate,
  PAST_DATE_ERROR_MESSAGE,
} from '../utils/dateUtils';
import {
  User,
  MapPin,
  Phone,
  Ticket,
  CheckCircle2,
  AlertCircle,
  Clock,
  Bus as BusIcon,
  ShieldCheck,
} from 'lucide-react';

interface BookingFormProps {
  availableSeats: Seat[];
  selectedSeatIds: string[];
  initialSearch?: SearchCriteria;
  selectedBus?: AvailableBusOption | null;
  onUpdateSearch?: (criteria: SearchCriteria) => void;
  onToggleSeat: (seatId: string) => void;
  onSubmitBooking: (bookingDetails: BookingFormDetails) => void;
  onPaymentConfirmedSendWhatsAppAlert?: (
    ticket: ConfirmedBookingRecord
  ) => WhatsAppAlertResult | void;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  selectedSeatIds,
  initialSearch,
  selectedBus,
  onUpdateSearch,
  onSubmitBooking,
  onPaymentConfirmedSendWhatsAppAlert,
}) => {
  const [passengerName, setPassengerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('7598499066');
  const [gender, setGender] = useState<Gender>('male');
  const [fromCity, setFromCity] = useState(initialSearch?.fromCity || 'Madurai');
  const [toCity, setToCity] = useState(initialSearch?.toCity || 'Chennai');
  const [journeyDate, setJourneyDate] = useState(() =>
    initialSearch?.journeyDate && !isPastIsoDate(initialSearch.journeyDate)
      ? initialSearch.journeyDate
      : getTodayIsoDate()
  );
  const [boardingPoint, setBoardingPoint] = useState('Mattuthavani Bus Stand');
  const [droppingPoint, setDroppingPoint] = useState('Koyambedu CMBT');
  const [error, setError] = useState<string | null>(null);
  const [pastDateError, setPastDateError] = useState<string | null>(null);
  const [pendingBooking, setPendingBooking] = useState<BookingFormDetails | null>(null);
  const [confirmedTicket, setConfirmedTicket] = useState<ConfirmedBookingRecord | null>(null);
  const [whatsappAlertResult, setWhatsappAlertResult] = useState<WhatsAppAlertResult | null>(null);

  // Sync form route & date if user triggers Search Bus, Popular Route Book Now, or BookingPage search bar
  useEffect(() => {
    if (initialSearch) {
      setFromCity(initialSearch.fromCity);
      setToCity(initialSearch.toCity);
      setJourneyDate(
        isPastIsoDate(initialSearch.journeyDate) ? getTodayIsoDate() : initialSearch.journeyDate
      );
      setPastDateError(null);
    }
  }, [initialSearch]);

  // Distinct sequential boarding stops anchored to selected bus departure timing
  const originStops = useMemo(() => {
    const baseDep = selectedBus?.departureTime24 || '21:30';
    const rawStops =
      BOARDING_STOPS_BY_CITY[fromCity] ||
      (
        COMPANY_DETAILS.boardingPoints[
          fromCity as keyof typeof COMPANY_DETAILS.boardingPoints
        ] || [`${fromCity} Main Stand`]
      ).map((name, idx) => ({
        name,
        offsetMinutes: idx * 20,
        landmark: undefined,
      }));

    return rawStops.map((stop) => ({
      ...stop,
      pickupTime: addMinutesFormatted12h(baseDep, stop.offsetMinutes),
    }));
  }, [fromCity, selectedBus]);

  const destinationStops = useMemo(() => {
    return (
      COMPANY_DETAILS.boardingPoints[toCity as keyof typeof COMPANY_DETAILS.boardingPoints] || [
        `${toCity} Main Stand`,
      ]
    );
  }, [toCity]);

  // Update default boarding point when origin city changes
  useEffect(() => {
    if (originStops.length > 0 && !originStops.some((s) => s.name === boardingPoint)) {
      setBoardingPoint(originStops[0].name);
    }
  }, [originStops, boardingPoint]);

  // Update default dropping point when destination city changes
  useEffect(() => {
    if (destinationStops.length > 0 && !destinationStops.includes(droppingPoint)) {
      setDroppingPoint(destinationStops[0]);
    }
  }, [destinationStops, droppingPoint]);

  const selectedBoardingStop =
    originStops.find((s) => s.name === boardingPoint) || originStops[0];
  const selectedPickupTime = selectedBoardingStop?.pickupTime || '09:30 PM';

  // Fare Calculation using selected bus fare
  const seatPrice = selectedBus?.fare ?? 850;
  const count = selectedSeatIds.length || 1;
  const baseTotal = count * seatPrice;
  const gst = Math.round(baseTotal * 0.05);
  const totalAmount = baseTotal + gst;

  const handleCityOrDateChange = (next: {
    fromCity?: string;
    toCity?: string;
    journeyDate?: string;
  }) => {
    const nextFrom = next.fromCity ?? fromCity;
    const nextTo = next.toCity ?? toCity;
    const nextDate = next.journeyDate ?? journeyDate;

    setFromCity(nextFrom);
    setToCity(nextTo);
    setJourneyDate(nextDate);
    setPastDateError(null);
    setError(null);

    if (nextFrom !== nextTo && !isPastIsoDate(nextDate)) {
      onUpdateSearch?.({
        fromCity: nextFrom,
        toCity: nextTo,
        journeyDate: nextDate,
      });
    }
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (selectedSeatIds.length === 0) {
      setError('Please select at least one seat from the bus seat layout above.');
      return;
    }

    if (!passengerName.trim()) {
      setError('Please enter the passenger name.');
      return;
    }

    if (!mobileNumber.trim()) {
      setError('Please enter a valid mobile number.');
      return;
    }

    if (fromCity === toCity) {
      setError('Origin and destination cities cannot be identical.');
      return;
    }

    if (isPastIsoDate(journeyDate)) {
      setPastDateError(PAST_DATE_ERROR_MESSAGE);
      setError(PAST_DATE_ERROR_MESSAGE);
      return;
    }

    const draftBooking: BookingFormDetails = {
      passengerName: passengerName.trim(),
      mobileNumber: mobileNumber.trim(),
      gender,
      fromCity,
      toCity,
      journeyDate,
      passengerCount: count,
      boardingPoint,
      boardingTime: selectedPickupTime,
      droppingPoint,
      busName: selectedBus?.busName || 'BB Travels Coach',
      busNumber: selectedBus?.busNumber || 'BB-01',
      coachType: selectedBus?.coachType || '2+1 Luxury AC Recliner',
      departureTime: selectedBus?.departureTimeLabel || '09:30 PM',
      arrivalTime: selectedBus?.arrivalTimeLabel || '05:30 AM',
      scheduleId: selectedBus?.scheduleId ?? null,
      selectedSeats: [...selectedSeatIds],
      totalAmount,
    };

    setConfirmedTicket(null);
    setWhatsappAlertResult(null);
    setPendingBooking(draftBooking);
  };

  const handleConfirmPayment = (paymentMethod: PaymentMethod) => {
    if (!pendingBooking) return;

    const uniqueNum = Math.floor(1000 + Math.random() * 9000);
    const bookingId = `BBT-${uniqueNum}`;

    const confirmedDetails: BookingFormDetails = {
      ...pendingBooking,
      bookingId,
      paymentMethod,
      paymentStatus: 'Paid',
      bookingStatus: 'Confirmed',
    };

    const ticketRecord: ConfirmedBookingRecord = {
      bookingId,
      passengerName: confirmedDetails.passengerName,
      mobileNumber: confirmedDetails.mobileNumber,
      gender: confirmedDetails.gender,
      fromCity: confirmedDetails.fromCity,
      toCity: confirmedDetails.toCity,
      routeLabel: `${confirmedDetails.fromCity} → ${confirmedDetails.toCity}`,
      journeyDate: confirmedDetails.journeyDate,
      busName: confirmedDetails.busName || 'BB Travels Coach',
      busNumber: confirmedDetails.busNumber || 'BB-01',
      coachType: confirmedDetails.coachType || '2+1 Luxury AC Recliner',
      departureTime: confirmedDetails.departureTime || '09:30 PM',
      arrivalTime: confirmedDetails.arrivalTime || '05:30 AM',
      boardingPoint: confirmedDetails.boardingPoint,
      boardingTime: confirmedDetails.boardingTime || selectedPickupTime,
      droppingPoint: confirmedDetails.droppingPoint,
      selectedSeats: confirmedDetails.selectedSeats,
      totalAmount: confirmedDetails.totalAmount,
      paymentMethod,
      paymentStatus: 'Paid',
      bookingStatus: 'Confirmed',
      scheduleId: confirmedDetails.scheduleId ?? null,
      createdAt: new Date().toISOString(),
    };

    setConfirmedTicket(ticketRecord);
    onSubmitBooking(confirmedDetails);

    // Immediately trigger WhatsApp notification to 917598499066 & backend webhook hook if configured
    const defaultResult = defaultSendWhatsAppAlert(ticketRecord);
    const hookOverride = onPaymentConfirmedSendWhatsAppAlert?.(ticketRecord);
    setWhatsappAlertResult(hookOverride || defaultResult);
  };

  const handleClosePaymentModal = () => {
    setPendingBooking(null);
    setConfirmedTicket(null);
    setWhatsappAlertResult(null);
  };

  return (
    <div className="bg-[#0B1712] border border-[#1C4532] rounded-2xl p-5 sm:p-7 shadow-2xl">
      <div className="border-b border-[#183B2B] pb-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-xl font-bold text-[#F7F4EA] font-serif flex flex-wrap items-center gap-2">
            <span>Customer Booking Form</span>
            <span className="text-xs font-sans font-medium text-[#D4AF37]">
              · {fromCity} ⇄ {toCity}
            </span>
          </h3>
          <p className="text-xs text-[#A9A395] mt-1">
            Enter passenger details and complete payment to lock your seat and receive your instant
            BBT Booking ID.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-500/60 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleProceedToPayment} className="space-y-5">
        {/* Step 1: Booking & Selected Seats Summary */}
        <div className="p-4 rounded-2xl bg-[#090C0B] border border-[#194A35] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#0E3A28] border border-[#D8B45A]/60 flex items-center justify-center font-bold text-[#EAD084] text-base tabular-nums">
                {selectedSeatIds.length}
              </div>
              <div>
                <div className="text-[11px] font-bold text-[#A9A395] uppercase tracking-wider">
                  Selected Seats
                </div>
                <div className="text-sm font-bold text-[#F7F3E8] font-mono">
                  {selectedSeatIds.length > 0 ? (
                    <span className="text-[#EAD084]">{selectedSeatIds.join(', ')}</span>
                  ) : (
                    <span className="text-[#D8B45A] text-xs font-sans">
                      Please tap green seat(s) on the layout above
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[11px] font-bold text-[#A9A395] uppercase tracking-wider">
                Estimated Total (incl. 5% GST)
              </div>
              <div className="text-lg font-black text-[#E5C158] font-mono tabular-nums">
                ₹{totalAmount}
              </div>
            </div>
          </div>

          {/* Live Chosen Bus & Pickup Summary Bar */}
          <div className="pt-3 border-t border-[#163829] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="flex items-start gap-2">
              <BusIcon className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                  Selected Coach
                </div>
                <div className="font-semibold text-[#F7F4EA]">
                  {selectedBus ? `${selectedBus.busName} (${selectedBus.busNumber})` : 'Standard Coach'}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                  Bus Timing
                </div>
                <div className="font-semibold text-[#F7F4EA] tabular-nums">
                  {selectedBus
                    ? `${selectedBus.departureTimeLabel} → ${selectedBus.arrivalTimeLabel}`
                    : '09:30 PM → 05:30 AM'}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                  Boarding & Pickup
                </div>
                <div className="font-semibold text-[#E5C158]">
                  {boardingPoint} · <span className="tabular-nums">{selectedPickupTime}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Step 2: Passenger Gender */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#D6D0C0] mb-2">
            Passenger Gender <span className="text-[#D4AF37]">* (Assigns Passenger Model)</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label
              className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition ${
                gender === 'male'
                  ? 'bg-[#102A1F] border-[#D4AF37] ring-1 ring-[#D4AF37]/40'
                  : 'bg-[#060908] border-[#1A4332] hover:border-[#D4AF37]/40 opacity-80'
              }`}
            >
              <input
                type="radio"
                name="gender"
                value="male"
                checked={gender === 'male'}
                onChange={() => setGender('male')}
                className="hidden"
              />
              <div className="w-12 h-14 bg-[#0B1712] rounded-xl p-1 border border-[#1C4532] shrink-0">
                <MalePassengerModel />
              </div>
              <div>
                <div className="text-sm font-bold text-[#F7F4EA] flex items-center gap-1.5">
                  <span>Adult Male</span>
                  {gender === 'male' && <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />}
                </div>
                <div className="text-[11px] text-[#A9A395]">Male passenger seat model</div>
              </div>
            </label>

            <label
              className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition ${
                gender === 'female'
                  ? 'bg-[#102A1F] border-[#D4AF37] ring-1 ring-[#D4AF37]/40'
                  : 'bg-[#060908] border-[#1A4332] hover:border-[#D4AF37]/40 opacity-80'
              }`}
            >
              <input
                type="radio"
                name="gender"
                value="female"
                checked={gender === 'female'}
                onChange={() => setGender('female')}
                className="hidden"
              />
              <div className="w-12 h-14 bg-[#0B1712] rounded-xl p-1 border border-[#1C4532] shrink-0">
                <FemalePassengerModel />
              </div>
              <div>
                <div className="text-sm font-bold text-[#F7F4EA] flex items-center gap-1.5">
                  <span>Adult Female</span>
                  {gender === 'female' && <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />}
                </div>
                <div className="text-[11px] text-[#A9A395]">Female passenger seat model</div>
              </div>
            </label>
          </div>
        </div>

        {/* Step 3: Passenger Name and Mobile Number */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#D6D0C0] mb-1">
              Passenger Name <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#D4AF37] absolute left-3 top-3" />
              <input
                type="text"
                required
                placeholder="e.g. Senthil Kumar"
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                className="w-full bg-[#060908] border border-[#1E4A36] rounded-xl py-2.5 pl-9 pr-3 text-sm text-[#F7F4EA] placeholder-[#6B665A] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#D6D0C0] mb-1">
              Mobile Number <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#D4AF37] absolute left-3 top-3" />
              <input
                type="tel"
                required
                placeholder="7598499066"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="w-full bg-[#060908] border border-[#1E4A36] rounded-xl py-2.5 pl-9 pr-3 text-sm text-[#F7F4EA] placeholder-[#6B665A] focus:outline-none focus:border-[#D4AF37] tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Step 4: Cities & Interactive Journey Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#D6D0C0] mb-1">From City</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-3 top-3" />
              <select
                value={fromCity}
                onChange={(e) => handleCityOrDateChange({ fromCity: e.target.value })}
                className="w-full bg-[#060908] border border-[#1E4A36] rounded-xl py-2.5 pl-9 pr-3 text-xs text-[#F7F4EA] focus:outline-none focus:border-[#D4AF37]"
              >
                {COMPANY_DETAILS.cities.map((city) => (
                  <option key={`from-${city}`} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#D6D0C0] mb-1">To City</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#D4AF37] absolute left-3 top-3" />
              <select
                value={toCity}
                onChange={(e) => handleCityOrDateChange({ toCity: e.target.value })}
                className="w-full bg-[#060908] border border-[#1E4A36] rounded-xl py-2.5 pl-9 pr-3 text-xs text-[#F7F4EA] focus:outline-none focus:border-[#D4AF37]"
              >
                {COMPANY_DETAILS.cities.map((city) => (
                  <option key={`to-${city}`} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <JourneyDatePicker
          id="booking-form-journey-date"
          label="Journey Date (Past dates disabled)"
          value={journeyDate}
          onChange={(nextDate) => handleCityOrDateChange({ journeyDate: nextDate })}
          onPastDateAttempt={(msg) => setPastDateError(msg)}
          pastDateError={pastDateError}
        />

        {/* Step 5: Distinct Boarding Stops with Sequential Pickup Timings & Dropping Point */}
        <div className="space-y-3">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="block text-xs font-semibold text-[#D6D0C0]">
                Boarding Point & Sequential Pickup Timing ({fromCity})
              </label>
              <span className="text-[11px] text-[#D4AF37] tabular-nums">
                Selected: {boardingPoint} · {selectedPickupTime}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {originStops.map((stop, idx) => {
                const isSelected = boardingPoint === stop.name;
                return (
                  <button
                    key={stop.name}
                    type="button"
                    onClick={() => setBoardingPoint(stop.name)}
                    className={`text-left p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#102A1F] border-[#D4AF37] ring-1 ring-[#D4AF37]/40'
                        : 'bg-[#060908] border-[#1E4A36] hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#F7F4EA] flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-[#D4AF37] tabular-nums">
                          #{idx + 1}
                        </span>
                        <span className="truncate">{stop.name}</span>
                      </div>
                      {stop.landmark && (
                        <div className="text-[11px] text-[#A9A395] mt-0.5 truncate">
                          {stop.landmark}
                        </div>
                      )}
                    </div>
                    <span
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold tabular-nums shrink-0 ${
                        isSelected
                          ? 'bg-[#D4AF37] text-[#060908]'
                          : 'bg-[#0D2118] text-[#E5C158] border border-[#1E4A36]'
                      }`}
                    >
                      {stop.pickupTime}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#D6D0C0] mb-1">
              Dropping Point ({toCity})
            </label>
            <select
              value={droppingPoint}
              onChange={(e) => setDroppingPoint(e.target.value)}
              className="w-full bg-[#060908] border border-[#1E4A36] rounded-xl py-2.5 px-3 text-xs text-[#F7F4EA] focus:outline-none focus:border-[#D4AF37]"
            >
              {destinationStops.map((pt) => (
                <option key={`dp-${pt}`} value={pt}>
                  {pt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Step 6: Proceed to Payment Confirmation */}
        <div className="pt-3 border-t border-[#183B2B]">
          <button
            type="submit"
            className="w-full py-4 px-6 rounded-xl text-sm sm:text-base font-black text-[#060908] bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58E24] hover:from-[#F0D06B] hover:to-[#C79E2F] transition shadow-xl flex items-center justify-center gap-2.5 cursor-pointer uppercase tracking-wider"
          >
            <Ticket className="w-5 h-5" />
            <span>BOOK NOW</span>
          </button>

          <div className="mt-3 text-center text-[11px] text-[#A9A395] leading-relaxed flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span>
              Next: Review trip summary & complete payment via UPI, Card, or Net Banking to lock
              your seats. Support helpline:{' '}
              <strong className="text-[#F7F4EA] tabular-nums">{COMPANY_DETAILS.whatsapp}</strong>
            </span>
          </div>
        </div>
      </form>

      {pendingBooking && (
        <PaymentModal
          pendingBooking={pendingBooking}
          confirmedBooking={confirmedTicket}
          whatsappAlertResult={whatsappAlertResult}
          onConfirmPayment={handleConfirmPayment}
          onClose={handleClosePaymentModal}
        />
      )}
    </div>
  );
};

export default BookingForm;
