import React from 'react';
import { Seat, BookingFormDetails, SearchCriteria } from '../types/bus';
import { SeatLayoutMap } from './SeatLayoutMap';
import { BookingForm } from './BookingForm';
import { COMPANY_DETAILS } from '../data/initialBusData';

interface BookingPageProps {
  seats: Seat[];
  selectedSeatIds: string[];
  initialSearch?: SearchCriteria;
  onToggleSeat: (seatId: string) => void;
  onSubmitBooking: (bookingDetails: BookingFormDetails) => void;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  seats,
  selectedSeatIds,
  initialSearch,
  onToggleSeat,
  onSubmitBooking,
}) => {
  const availableSeats = seats.filter((s) => s.status === 'available');

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Page Title (Black, Gold & Dark Green) */}
      <div className="text-center max-w-3xl mx-auto mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D4AF37] mb-2">
          BB Travels · Official Reservation
        </p>
        <h1 className="text-3xl sm:text-4xl font-black text-[#F7F4EA] tracking-tight font-serif">
          Our Ticket Booking
        </h1>
        <p className="text-[#A9A395] text-xs sm:text-sm mt-2 font-medium">
          Select your seats from the bus layout below, complete passenger details, and send your
          booking inquiry directly via WhatsApp ({COMPANY_DETAILS.whatsapp}).
        </p>
      </div>

      {/* Main Grid: Seat Selection Layout + Customer Booking Form */}
      <div className="space-y-8">
        <SeatLayoutMap
          seats={seats}
          selectedSeatIds={selectedSeatIds}
          onToggleSeat={onToggleSeat}
        />

        <div className="max-w-3xl mx-auto">
          <BookingForm
            availableSeats={availableSeats}
            selectedSeatIds={selectedSeatIds}
            initialSearch={initialSearch}
            onToggleSeat={onToggleSeat}
            onSubmitBooking={onSubmitBooking}
          />
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
