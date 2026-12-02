import React from 'react';
import { Seat, AvailableBusOption } from '../types/bus';
import { Check, Clock, Bus as BusIcon } from 'lucide-react';
import { MalePassengerModel, FemalePassengerModel } from './PassengerModel';
import { formatDisplayDate } from '../utils/dateUtils';

interface SeatLayoutMapProps {
  seats: Seat[];
  selectedSeatIds: string[];
  onToggleSeat: (seatId: string) => void;
  selectedBus?: AvailableBusOption | null;
  routeLabel?: string;
  journeyDate?: string;
}

export const SeatLayoutMap: React.FC<SeatLayoutMapProps> = ({
  seats,
  selectedSeatIds,
  onToggleSeat,
  selectedBus,
  routeLabel,
  journeyDate,
}) => {
  const rowASeats = seats.filter((s) => s.id.startsWith('A')).sort((a, b) => a.row - b.row);
  const rowBSeats = seats.filter((s) => s.id.startsWith('B')).sort((a, b) => a.row - b.row);
  const seatFare = selectedBus?.fare ?? seats[0]?.fare ?? 850;
  const availableCount = seats.filter((s) => s.status === 'available').length;

  return (
    <div className="bg-[#0B1712] border border-[#1C4532] rounded-2xl p-5 sm:p-6 shadow-2xl">
      {/* Header and Seat Status Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 border-b border-[#183B2B] gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#F7F4EA] font-serif flex flex-wrap items-center gap-2.5">
            <span>Cabin Seating Layout</span>
            <span className="text-xs font-sans font-medium text-[#D4AF37]">
              · {selectedBus ? `${selectedBus.coachType} (${selectedBus.busNumber})` : '2+1 Luxury Recliner'}
            </span>
          </h3>
          {selectedBus ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#D6D0C0]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#E5C158]">
                <BusIcon className="w-3.5 h-3.5" />
                {selectedBus.busName}
              </span>
              {routeLabel && <span className="text-[#A9A395]">· {routeLabel}</span>}
              {journeyDate && (
                <span className="text-[#A9A395] tabular-nums">
                  · {formatDisplayDate(journeyDate)}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[#F7F4EA] tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                {selectedBus.departureTimeLabel} → {selectedBus.arrivalTimeLabel}
              </span>
              <span className="text-emerald-400 font-semibold tabular-nums">
                · {availableCount} Seats Available
              </span>
            </div>
          ) : (
            <p className="text-xs text-[#A9A395] mt-0.5">
              Select one or more seats. Window seats are indicated along the sides.
            </p>
          )}
        </div>

        {/* Clear Seat Legend (Green = Available, Red = Booked, Blue = Selected) */}
        <div className="flex items-center gap-4 text-xs shrink-0">
          <div className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <span className="w-3.5 h-3.5 rounded bg-emerald-600 border border-emerald-400" />
            <span>Available</span>
          </div>
          <div className="flex items-center gap-1.5 text-red-400 font-medium">
            <span className="w-3.5 h-3.5 rounded bg-red-600 border border-red-400" />
            <span>Booked</span>
          </div>
          <div className="flex items-center gap-1.5 text-blue-400 font-medium">
            <span className="w-3.5 h-3.5 rounded bg-blue-600 border border-blue-400" />
            <span>Selected</span>
          </div>
        </div>
      </div>

      {/* Bus Frame Interior */}
      <div className="border border-[#1E4A36] bg-[#060908] rounded-2xl p-4 sm:p-5 max-w-3xl mx-auto shadow-inner relative">
        {/* Cockpit Bar with Driver Position and Entrance Door */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#163829] text-xs">
          <div className="text-[#A9A395] font-semibold uppercase tracking-wider">
            Rear Emergency Exit
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[#D6D0C0] font-medium bg-[#0B1712] px-2.5 py-1 rounded-lg border border-[#1C4532]">
              Passenger Entry Gate
            </span>
            <span className="text-[#E5C158] font-bold bg-[#112A1F] px-3 py-1 rounded-lg border border-[#D4AF37]/40">
              Driver Seat
            </span>
          </div>
        </div>

        {/* Rows Grid */}
        <div className="space-y-4">
          {/* ROW A - LEFT WINDOW */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#D6D0C0] mb-2">
              <span>ROW A · Left Window Line</span>
              <span className="text-[#D4AF37] font-mono tabular-nums text-[11px]">
                ₹{seatFare} / Seat
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {rowASeats.map((seat) => {
                const isSelected = selectedSeatIds.includes(seat.id) || seat.status === 'selected';
                const isBooked = seat.status === 'booked';

                let bgClass =
                  'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white cursor-pointer';
                if (isBooked) {
                  bgClass = 'bg-red-600/90 border-red-500/80 text-white cursor-not-allowed opacity-90';
                } else if (isSelected) {
                  bgClass =
                    'bg-blue-600 ring-2 ring-blue-400 border-blue-300 text-white scale-105';
                }

                return (
                  <button
                    key={seat.id}
                    type="button"
                    disabled={isBooked}
                    onClick={() => onToggleSeat(seat.id)}
                    className={`relative flex flex-col items-center justify-between p-1.5 h-16 rounded-xl border text-xs font-bold transition shadow-md ${bgClass}`}
                    title={
                      isBooked
                        ? `Seat ${seat.id} is booked by ${seat.passenger?.name || 'Passenger'} (${seat.passenger?.gender})`
                        : `Seat ${seat.id} is available · ₹${seat.fare || seatFare}`
                    }
                  >
                    <span className="font-mono text-xs tabular-nums">{seat.id}</span>

                    {isBooked && seat.passenger ? (
                      <div className="w-6 h-8">
                        {seat.passenger.gender === 'male' ? (
                          <MalePassengerModel />
                        ) : (
                          <FemalePassengerModel />
                        )}
                      </div>
                    ) : isSelected ? (
                      <Check className="w-4 h-4 text-white" />
                    ) : (
                      <span className="text-[10px] text-emerald-100 font-normal tabular-nums">
                        ₹{seat.fare || seatFare}
                      </span>
                    )}

                    <span className="text-[8px] font-mono uppercase tracking-wider text-white/90">
                      {isBooked ? (seat.passenger?.gender === 'male' ? 'MALE' : 'FEMALE') : 'WIN'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Central Walkway Aisle */}
          <div className="py-1.5 flex items-center justify-center border-y border-dashed border-[#1E4A36] my-2">
            <span className="text-[10px] font-mono tracking-widest text-[#A9A395] uppercase">
              Central Cabin Walkway Aisle
            </span>
          </div>

          {/* ROW B - RIGHT WINDOW */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#D6D0C0] mb-2">
              <span>ROW B · Right Window Line</span>
              <span className="text-[#D4AF37] font-mono tabular-nums text-[11px]">
                ₹{seatFare} / Seat
              </span>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {rowBSeats.map((seat) => {
                const isSelected = selectedSeatIds.includes(seat.id) || seat.status === 'selected';
                const isBooked = seat.status === 'booked';

                let bgClass =
                  'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white cursor-pointer';
                if (isBooked) {
                  bgClass = 'bg-red-600/90 border-red-500/80 text-white cursor-not-allowed opacity-90';
                } else if (isSelected) {
                  bgClass =
                    'bg-blue-600 ring-2 ring-blue-400 border-blue-300 text-white scale-105';
                }

                return (
                  <button
                    key={seat.id}
                    type="button"
                    disabled={isBooked}
                    onClick={() => onToggleSeat(seat.id)}
                    className={`relative flex flex-col items-center justify-between p-1.5 h-16 rounded-xl border text-xs font-bold transition shadow-md ${bgClass}`}
                    title={
                      isBooked
                        ? `Seat ${seat.id} is booked by ${seat.passenger?.name || 'Passenger'} (${seat.passenger?.gender})`
                        : `Seat ${seat.id} is available · ₹${seat.fare || seatFare}`
                    }
                  >
                    <span className="font-mono text-xs tabular-nums">{seat.id}</span>

                    {isBooked && seat.passenger ? (
                      <div className="w-6 h-8">
                        {seat.passenger.gender === 'male' ? (
                          <MalePassengerModel />
                        ) : (
                          <FemalePassengerModel />
                        )}
                      </div>
                    ) : isSelected ? (
                      <Check className="w-4 h-4 text-white" />
                    ) : (
                      <span className="text-[10px] text-emerald-100 font-normal tabular-nums">
                        ₹{seat.fare || seatFare}
                      </span>
                    )}

                    <span className="text-[8px] font-mono uppercase tracking-wider text-white/90">
                      {isBooked ? (seat.passenger?.gender === 'male' ? 'MALE' : 'FEMALE') : 'WIN'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer info note */}
        <div className="mt-4 pt-3 border-t border-[#163829] text-[11px] text-[#A9A395] flex flex-wrap items-center justify-between gap-2">
          <span>
            {selectedBus
              ? `Showing live seating for ${selectedBus.busName} (${selectedBus.departureTimeLabel}).`
              : '* Seats A3 (Male) and B2 (Female) are initial sample passenger seats.'}
          </span>
          <span className="text-[#D4AF37] font-medium">
            Selected seats update with your chosen Male/Female model upon booking.
          </span>
        </div>
      </div>
    </div>
  );
};

export default SeatLayoutMap;

