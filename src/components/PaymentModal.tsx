import React, { useState } from 'react';
import {
  BookingFormDetails,
  ConfirmedBookingRecord,
  PaymentMethod,
} from '../types/bus';
import { formatDisplayDate } from '../utils/dateUtils';
import {
  buildConfirmedBookingWhatsAppUrl,
  OFFICIAL_PHONE_DISPLAY,
  type WhatsAppAlertResult,
} from '../utils/whatsappNotification';
import {
  X,
  ShieldCheck,
  QrCode,
  CreditCard,
  Landmark,
  CheckCircle2,
  MessageSquare,
  Copy,
  Check,
  MapPin,
  Clock,
  Bus as BusIcon,
  Calendar,
  User,
  Armchair,
  AlertCircle,
} from 'lucide-react';

interface PaymentModalProps {
  pendingBooking: BookingFormDetails;
  confirmedBooking: ConfirmedBookingRecord | null;
  whatsappAlertResult?: WhatsAppAlertResult | null;
  onConfirmPayment: (paymentMethod: PaymentMethod) => void;
  onClose: () => void;
}

const NET_BANKING_BANKS = [
  'State Bank of India (SBI)',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Indian Bank',
  'Canara Bank',
  'Kotak Mahindra Bank',
];

export const PaymentModal: React.FC<PaymentModalProps> = ({
  pendingBooking,
  confirmedBooking,
  whatsappAlertResult,
  onConfirmPayment,
  onClose,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI / QR Code');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardHolder, setCardHolder] = useState(pendingBooking.passengerName || '');
  const [selectedBank, setSelectedBank] = useState(NET_BANKING_BANKS[0]);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const handleConfirmClick = () => {
    setPaymentError(null);

    if (paymentMethod === 'Debit / Credit Card') {
      const digitsOnly = cardNumber.replace(/\D/g, '');
      if (digitsOnly.length < 12) {
        setPaymentError('Please enter a valid 12–16 digit Debit/Credit card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setPaymentError('Please enter card expiry in MM/YY format.');
        return;
      }
      if (cardCvv.replace(/\D/g, '').length < 3) {
        setPaymentError('Please enter a valid 3-digit CVV.');
        return;
      }
      if (!cardHolder.trim()) {
        setPaymentError('Please enter the cardholder name.');
        return;
      }
    }

    onConfirmPayment(paymentMethod);
  };

  const handleCopyBookingId = async () => {
    if (!confirmedBooking) return;
    try {
      await navigator.clipboard.writeText(confirmedBooking.bookingId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      setCopiedId(false);
    }
  };

  const buildWhatsAppTicketUrl = (ticket: ConfirmedBookingRecord): string => {
    return whatsappAlertResult?.whatsappUrl || buildConfirmedBookingWhatsAppUrl(ticket);
  };

  const formatCardNumberInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="w-full max-w-2xl bg-[#090C0B] border border-[#D4AF37]/60 rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.9)] overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="bg-[#0B1712] border-b border-[#1E4A36] px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#112E22] border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] shrink-0">
              {confirmedBooking ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D4AF37]">
                {confirmedBooking ? 'Ticket Confirmed · Paid' : 'BB Travels Checkout'}
              </p>
              <h2
                id="payment-modal-title"
                className="text-lg sm:text-xl font-black text-[#F7F4EA] font-serif"
              >
                {confirmedBooking
                  ? 'Confirmed Digital Ticket'
                  : 'Complete Your Payment to Confirm Seat'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-xl bg-[#060908] border border-[#1E4A36] hover:border-[#D4AF37] text-[#A9A395] hover:text-[#F7F4EA] flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ============================================================
            STATE 1: PAYMENT STEP
           ============================================================ */}
        {!confirmedBooking ? (
          <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            {/* Trip & Payable Summary */}
            <div className="rounded-2xl bg-[#0B1712] border border-[#1C4532] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#183B2B]">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#A9A395]">
                    Route & Journey Date
                  </div>
                  <div className="text-base font-bold text-[#F7F4EA] font-serif mt-0.5">
                    {pendingBooking.fromCity} → {pendingBooking.toCity}
                  </div>
                  <div className="text-xs text-[#D4AF37] flex items-center gap-1.5 mt-0.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {formatDisplayDate(pendingBooking.journeyDate)} ({pendingBooking.journeyDate})
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[11px] uppercase tracking-wider text-[#A9A395]">
                    Total Payable Amount
                  </div>
                  <div className="text-2xl font-black text-[#E5C158] font-mono tabular-nums">
                    ₹{pendingBooking.totalAmount}
                  </div>
                  <div className="text-[10px] text-[#A9A395]">Incl. 5% GST</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-start gap-2">
                  <BusIcon className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                      Bus & Timing
                    </div>
                    <div className="font-semibold text-[#F7F4EA]">
                      {pendingBooking.busName || 'BB Travels Coach'}{' '}
                      {pendingBooking.busNumber ? `(${pendingBooking.busNumber})` : ''}
                    </div>
                    <div className="text-[#D6D0C0] tabular-nums">
                      {pendingBooking.departureTime || '09:30 PM'}
                      {pendingBooking.arrivalTime ? ` → ${pendingBooking.arrivalTime}` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                      Boarding & Dropping
                    </div>
                    <div className="font-semibold text-[#E5C158]">
                      {pendingBooking.boardingPoint}
                      {pendingBooking.boardingTime ? ` · ${pendingBooking.boardingTime}` : ''}
                    </div>
                    <div className="text-[#A9A395]">Drop: {pendingBooking.droppingPoint}</div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Armchair className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                      Selected Seats
                    </div>
                    <div className="font-bold text-[#EAD084] font-mono">
                      {pendingBooking.selectedSeats.join(', ')} ({pendingBooking.passengerCount}{' '}
                      {pendingBooking.passengerCount === 1 ? 'Seat' : 'Seats'})
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <User className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                      Passenger Details
                    </div>
                    <div className="font-semibold text-[#F7F4EA]">
                      {pendingBooking.passengerName} (
                      {pendingBooking.gender === 'male' ? 'Male' : 'Female'})
                    </div>
                    <div className="text-[#D6D0C0] tabular-nums">
                      {pendingBooking.mobileNumber}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#D6D0C0]">
                Select Payment Option
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    {
                      id: 'UPI / QR Code' as PaymentMethod,
                      label: 'UPI / QR Code',
                      sub: 'GPay · PhonePe · Paytm',
                      icon: QrCode,
                    },
                    {
                      id: 'Debit / Credit Card' as PaymentMethod,
                      label: 'Debit / Credit Card',
                      sub: 'Visa · Mastercard · RuPay',
                      icon: CreditCard,
                    },
                    {
                      id: 'Net Banking' as PaymentMethod,
                      label: 'Net Banking',
                      sub: 'All Major Indian Banks',
                      icon: Landmark,
                    },
                  ] as const
                ).map((method) => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(method.id);
                        setPaymentError(null);
                      }}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-[#102A1F] border-[#D4AF37] ring-1 ring-[#D4AF37]/50'
                          : 'bg-[#0B1712] border-[#1E4A36] hover:border-[#D4AF37]/50'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[#D4AF37] text-[#060908]'
                            : 'bg-[#060908] text-[#D4AF37] border border-[#1E4A36]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#F7F4EA] truncate">
                          {method.label}
                        </div>
                        <div className="text-[10px] text-[#A9A395] truncate">{method.sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {paymentError && (
                <div className="p-3 rounded-xl bg-red-950/75 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{paymentError}</span>
                </div>
              )}

              {/* Option 1: UPI / QR Code */}
              {paymentMethod === 'UPI / QR Code' && (
                <div className="rounded-2xl bg-[#0B1712] border border-[#1E4A36] p-4 flex flex-col sm:flex-row items-center gap-4">
                  <div className="bg-[#F7F4EA] p-2.5 rounded-xl border-2 border-[#D4AF37] shrink-0">
                    {/* Clean Vector UPI QR Code */}
                    <svg
                      width="108"
                      height="108"
                      viewBox="0 0 108 108"
                      role="img"
                      aria-label="BB Travels UPI QR Code"
                      className="block"
                    >
                      <rect width="108" height="108" fill="#F7F4EA" />
                      {/* Finder Squares */}
                      <rect x="6" y="6" width="28" height="28" fill="#060908" />
                      <rect x="11" y="11" width="18" height="18" fill="#F7F4EA" />
                      <rect x="15" y="15" width="10" height="10" fill="#060908" />

                      <rect x="74" y="6" width="28" height="28" fill="#060908" />
                      <rect x="79" y="11" width="18" height="18" fill="#F7F4EA" />
                      <rect x="83" y="15" width="10" height="10" fill="#060908" />

                      <rect x="6" y="74" width="28" height="28" fill="#060908" />
                      <rect x="11" y="79" width="18" height="18" fill="#F7F4EA" />
                      <rect x="15" y="83" width="10" height="10" fill="#060908" />

                      {/* Center & Matrix Pattern */}
                      <rect x="42" y="8" width="6" height="6" fill="#060908" />
                      <rect x="54" y="8" width="12" height="6" fill="#060908" />
                      <rect x="42" y="20" width="12" height="6" fill="#060908" />
                      <rect x="60" y="20" width="6" height="12" fill="#060908" />
                      <rect x="8" y="42" width="12" height="6" fill="#060908" />
                      <rect x="26" y="42" width="12" height="12" fill="#060908" />
                      <rect x="44" y="42" width="20" height="20" rx="3" fill="#0E3A28" />
                      <rect x="49" y="47" width="10" height="10" fill="#D4AF37" />
                      <rect x="70" y="42" width="10" height="6" fill="#060908" />
                      <rect x="86" y="42" width="14" height="12" fill="#060908" />
                      <rect x="14" y="56" width="8" height="10" fill="#060908" />
                      <rect x="72" y="56" width="10" height="10" fill="#060908" />
                      <rect x="90" y="60" width="10" height="10" fill="#060908" />
                      <rect x="42" y="70" width="8" height="10" fill="#060908" />
                      <rect x="56" y="70" width="14" height="6" fill="#060908" />
                      <rect x="76" y="74" width="12" height="12" fill="#060908" />
                      <rect x="42" y="86" width="14" height="12" fill="#060908" />
                      <rect x="64" y="84" width="8" height="14" fill="#060908" />
                      <rect x="84" y="92" width="16" height="8" fill="#060908" />
                    </svg>
                  </div>

                  <div className="flex-1 w-full space-y-2.5 text-xs">
                    <div className="font-bold text-[#F7F4EA]">
                      Scan QR with any UPI App or enter UPI ID
                    </div>
                    <div className="text-[#A9A395]">
                      Payable to <strong className="text-[#E5C158]">BB TRAVELS</strong> · UPI ID:{' '}
                      <span className="font-mono text-[#F7F4EA]">bbtravels@okaxis</span>
                    </div>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="Optional: yourname@okaxis / @ybl"
                      className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2 px-3 text-xs text-[#F7F4EA] placeholder-[#6B665A] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Option 2: Debit / Credit Card */}
              {paymentMethod === 'Debit / Credit Card' && (
                <div className="rounded-2xl bg-[#0B1712] border border-[#1E4A36] p-4 space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#D6D0C0] mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumberInput(e.target.value))}
                      placeholder="4532 8910 2345 6789"
                      className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 px-3 text-xs text-[#F7F4EA] placeholder-[#6B665A] focus:outline-none tabular-nums"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#D6D0C0] mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                        placeholder="08/29"
                        className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 px-3 text-xs text-[#F7F4EA] placeholder-[#6B665A] focus:outline-none tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#D6D0C0] mb-1">
                        CVV
                      </label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="***"
                        className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 px-3 text-xs text-[#F7F4EA] placeholder-[#6B665A] focus:outline-none tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#D6D0C0] mb-1">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Name on Card"
                        className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 px-3 text-xs text-[#F7F4EA] placeholder-[#6B665A] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Option 3: Net Banking */}
              {paymentMethod === 'Net Banking' && (
                <div className="rounded-2xl bg-[#0B1712] border border-[#1E4A36] p-4 space-y-2.5">
                  <label className="block text-[11px] font-semibold text-[#D6D0C0]">
                    Choose Your Bank
                  </label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="w-full bg-[#060908] border border-[#1E4A36] focus:border-[#D4AF37] rounded-xl py-2.5 px-3 text-xs text-[#F7F4EA] focus:outline-none"
                  >
                    {NET_BANKING_BANKS.map((bank) => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-[#A9A395]">
                    You will complete payment authorization for{' '}
                    <strong className="text-[#E5C158]">{selectedBank}</strong>.
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Payment Action Bar */}
            <div className="pt-3 border-t border-[#183B2B] flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-3 rounded-xl text-xs font-bold bg-[#0B1712] hover:bg-[#12261E] border border-[#1E4A36] text-[#D6D0C0] transition cursor-pointer"
              >
                Back to Edit Details
              </button>

              <button
                type="button"
                onClick={handleConfirmClick}
                className="w-full sm:w-auto flex-1 sm:flex-none px-7 py-3.5 rounded-xl text-xs sm:text-sm font-black bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58E24] hover:from-[#F0D06B] hover:to-[#C79E2F] text-[#060908] shadow-xl transition flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Confirm Payment · ₹{pendingBooking.totalAmount}</span>
              </button>
            </div>
          </div>
        ) : (
          /* ============================================================
             STATE 2: CONFIRMED DIGITAL TICKET SUMMARY
             ============================================================ */
          <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            {/* Digital Ticket Header Banner */}
            <div className="rounded-2xl bg-gradient-to-br from-[#0F2C20] via-[#0B1712] to-[#060908] border border-[#D4AF37]/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {confirmedBooking.bookingStatus} · {confirmedBooking.paymentStatus}
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-[#E5C158] font-mono tracking-wider mt-1 tabular-nums">
                  {confirmedBooking.bookingId}
                </div>
                <p className="text-[11px] text-[#A9A395] mt-1">
                  Save this Booking ID or use your mobile number to track your ticket anytime on the
                  Home page.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyBookingId}
                className="self-start sm:self-center px-3.5 py-2 rounded-xl text-xs font-bold bg-[#060908] border border-[#D4AF37]/50 text-[#E5C158] hover:bg-[#102A1F] transition flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {copiedId ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied ID</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Booking ID</span>
                  </>
                )}
              </button>
            </div>

            {/* Ticket Breakdown Grid */}
            <div className="rounded-2xl bg-[#0B1712] border border-[#1C4532] p-4 sm:p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                    Passenger & Contact
                  </div>
                  <div className="text-sm font-bold text-[#F7F4EA] mt-0.5">
                    {confirmedBooking.passengerName}
                  </div>
                  <div className="text-[#D6D0C0] tabular-nums">
                    {confirmedBooking.mobileNumber} ·{' '}
                    {confirmedBooking.gender === 'male' ? 'Male' : 'Female'}
                  </div>
                </div>

                <div className="sm:text-right">
                  <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                    Seats Locked
                  </div>
                  <div className="text-base font-black text-[#EAD084] font-mono mt-0.5">
                    {confirmedBooking.selectedSeats.join(', ')}
                  </div>
                  <div className="text-emerald-400 font-semibold">
                    ₹{confirmedBooking.totalAmount} Paid via {confirmedBooking.paymentMethod}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#183B2B] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                      Route, Coach & Timing
                    </div>
                    <div className="font-bold text-[#F7F4EA]">{confirmedBooking.routeLabel}</div>
                    <div className="text-[#D6D0C0]">
                      {confirmedBooking.busName}{' '}
                      {confirmedBooking.busNumber ? `(${confirmedBooking.busNumber})` : ''}
                    </div>
                    <div className="text-[#E5C158] font-semibold tabular-nums">
                      {formatDisplayDate(confirmedBooking.journeyDate)} ·{' '}
                      {confirmedBooking.departureTime}
                      {confirmedBooking.arrivalTime ? ` → ${confirmedBooking.arrivalTime}` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#A9A395]">
                      Boarding & Dropping
                    </div>
                    <div className="font-semibold text-[#E5C158]">
                      Boarding: {confirmedBooking.boardingPoint}
                      {confirmedBooking.boardingTime
                        ? ` (${confirmedBooking.boardingTime})`
                        : ''}
                    </div>
                    <div className="text-[#D6D0C0] mt-0.5">
                      Dropping: {confirmedBooking.droppingPoint}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Immediate WhatsApp Alert Status & One-Tap Action */}
            <div className="rounded-xl bg-[#0D281D]/70 border border-[#D4AF37]/40 px-4 py-3 text-xs text-[#D6D0C0] flex items-start gap-2.5">
              <MessageSquare className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#F7F4EA]">
                  {whatsappAlertResult?.popupOpened
                    ? `Booking alert sent to BB Travels WhatsApp (${OFFICIAL_PHONE_DISPLAY}).`
                    : `Booking alert ready for BB Travels WhatsApp (${OFFICIAL_PHONE_DISPLAY}).`}
                </div>
                <div className="text-[11px] text-[#A9A395] mt-0.5">
                  {whatsappAlertResult?.popupOpened
                    ? 'If you closed the WhatsApp tab or need to send it again, tap the button below.'
                    : 'If your browser blocked automatic pop-ups, tap the button below to open WhatsApp with your confirmed ticket details.'}
                </div>
              </div>
            </div>

            {/* One-Tap WhatsApp Alert & Done Actions */}
            <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-3">
              <a
                href={buildWhatsAppTicketUrl(confirmedBooking)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-3 rounded-xl text-xs font-bold bg-[#0F3D2A] hover:bg-[#155038] border border-[#D4AF37]/50 text-[#E5C158] transition flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
                <span>Send Booking Alert to WhatsApp ({OFFICIAL_PHONE_DISPLAY})</span>
              </a>

              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-7 py-3 rounded-xl text-xs sm:text-sm font-black bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58E24] hover:from-[#F0D06B] hover:to-[#C79E2F] text-[#060908] transition cursor-pointer"
              >
                Done · View Seat Layout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
