import type { ConfirmedBookingRecord } from '../types/bus';
import { formatDisplayDate } from './dateUtils';

export const OFFICIAL_PHONE_DISPLAY = '7598499066';
export const OFFICIAL_WHATSAPP_DIGITS = '917598499066';
export const OFFICIAL_WHATSAPP_BASE_URL = 'https://wa.me/917598499066';

export interface WhatsAppAlertPayload {
  targetWhatsApp: string;
  bookingId: string;
  paymentStatus: ConfirmedBookingRecord['paymentStatus'];
  bookingStatus: ConfirmedBookingRecord['bookingStatus'];
  paymentMethod: string;
  passengerName: string;
  mobileNumber: string;
  route: string;
  travelDate: string;
  busName: string;
  busNumber: string;
  coachType: string;
  busTiming: string;
  boardingPoint: string;
  droppingPoint: string;
  selectedSeats: string[];
  totalAmountPaid: number;
  message: string;
  whatsappUrl: string;
  triggeredAt: string;
}

export interface WhatsAppAlertResult {
  whatsappUrl: string;
  message: string;
  popupOpened: boolean;
  webhookDispatched: boolean;
}

export function buildWhatsAppUrl(message?: string): string {
  if (!message || !message.trim()) {
    return OFFICIAL_WHATSAPP_BASE_URL;
  }
  return `${OFFICIAL_WHATSAPP_BASE_URL}?text=${encodeURIComponent(message)}`;
}

export function buildConfirmedBookingWhatsAppMessage(ticket: ConfirmedBookingRecord): string {
  const busTiming = `${ticket.departureTime}${ticket.arrivalTime ? ` → ${ticket.arrivalTime}` : ''}`;
  const coachDisplay = [
    ticket.busName,
    ticket.busNumber ? `(${ticket.busNumber})` : '',
    ticket.coachType ? `· ${ticket.coachType}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const boardingDisplay = ticket.boardingTime
    ? `${ticket.boardingPoint} (Pickup: ${ticket.boardingTime})`
    : ticket.boardingPoint;

  return `*BB TRAVELS - CONFIRMED BOOKING ALERT*
*Booking ID:* ${ticket.bookingId}
*Payment Status:* ${ticket.paymentStatus} (${ticket.paymentMethod})
*Booking Status:* ${ticket.bookingStatus}

*Passenger Name:* ${ticket.passengerName}
*Phone Number:* ${ticket.mobileNumber}
*Route:* ${ticket.fromCity} → ${ticket.toCity}
*Travel Date:* ${ticket.journeyDate} (${formatDisplayDate(ticket.journeyDate)})
*Bus Timing:* ${busTiming}
*Coach Type:* ${coachDisplay}
*Boarding Point:* ${boardingDisplay}
*Dropping Point:* ${ticket.droppingPoint}
*Selected Seat Numbers:* ${ticket.selectedSeats.join(', ')}
*Total Amount Paid:* ₹${ticket.totalAmount}

Confirmed seat reservation alert sent to BB Travels (${OFFICIAL_PHONE_DISPLAY}).`;
}

export function buildConfirmedBookingWhatsAppUrl(ticket: ConfirmedBookingRecord): string {
  return buildWhatsAppUrl(buildConfirmedBookingWhatsAppMessage(ticket));
}

export function buildWhatsAppAlertPayload(ticket: ConfirmedBookingRecord): WhatsAppAlertPayload {
  const message = buildConfirmedBookingWhatsAppMessage(ticket);
  return {
    targetWhatsApp: OFFICIAL_WHATSAPP_DIGITS,
    bookingId: ticket.bookingId,
    paymentStatus: ticket.paymentStatus,
    bookingStatus: ticket.bookingStatus,
    paymentMethod: String(ticket.paymentMethod),
    passengerName: ticket.passengerName,
    mobileNumber: ticket.mobileNumber,
    route: `${ticket.fromCity} → ${ticket.toCity}`,
    travelDate: ticket.journeyDate,
    busName: ticket.busName,
    busNumber: ticket.busNumber,
    coachType: ticket.coachType,
    busTiming: `${ticket.departureTime}${ticket.arrivalTime ? ` → ${ticket.arrivalTime}` : ''}`,
    boardingPoint: ticket.boardingTime
      ? `${ticket.boardingPoint} (${ticket.boardingTime})`
      : ticket.boardingPoint,
    droppingPoint: ticket.droppingPoint,
    selectedSeats: ticket.selectedSeats,
    totalAmountPaid: ticket.totalAmount,
    message,
    whatsappUrl: buildWhatsAppUrl(message),
    triggeredAt: new Date().toISOString(),
  };
}

/**
 * Trigger immediate WhatsApp booking notification to 917598499066 right after payment
 * confirmation, plus optional backend WhatsApp webhook dispatch when configured.
 */
export function onPaymentConfirmedSendWhatsAppAlert(
  ticket: ConfirmedBookingRecord,
  options?: { webhookUrl?: string; skipPopup?: boolean }
): WhatsAppAlertResult {
  const payload = buildWhatsAppAlertPayload(ticket);
  let popupOpened = false;

  if (!options?.skipPopup && typeof window !== 'undefined') {
    try {
      const opened = window.open(payload.whatsappUrl, '_blank', 'noopener,noreferrer');
      popupOpened = Boolean(opened);
    } catch {
      popupOpened = false;
    }
  }

  const configuredWebhook =
    options?.webhookUrl ||
    (import.meta.env.VITE_WHATSAPP_WEBHOOK_URL as string | undefined) ||
    '';

  let webhookDispatched = false;
  if (configuredWebhook.trim()) {
    webhookDispatched = true;
    void fetch(configuredWebhook.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch((err) => {
      console.warn('WhatsApp webhook dispatch failed:', err);
    });
  }

  return {
    whatsappUrl: payload.whatsappUrl,
    message: payload.message,
    popupOpened,
    webhookDispatched,
  };
}
