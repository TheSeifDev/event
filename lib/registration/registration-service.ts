import { randomBytes, randomUUID } from "node:crypto";

import type {
  RegistrationInput,
  Ticket,
} from "./types";

export interface RegistrationEvent {
  id: string;
  slug: string;
  capacity: number;
  sold: number;
  isOpen: boolean;
}

// Temporary in-memory storage until the database is connected.
const tickets: Ticket[] = [];

export function registerAttendee(
  event: RegistrationEvent,
  input: RegistrationInput,
): Ticket {
  const normalizedEmail = input.attendee.email.trim().toLowerCase();

  // Return the existing ticket before checking event capacity.
  const existingTicket = tickets.find(
    (ticket) =>
      ticket.eventId === event.id &&
      ticket.attendee.email === normalizedEmail,
  );

  if (existingTicket) {
    return existingTicket;
  }

  if (!event.isOpen) {
    throw new Error("Registration is closed.");
  }

  if (event.sold >= event.capacity) {
    throw new Error("This event is fully booked.");
  }

  const ticket: Ticket = {
    id: randomUUID(),
    eventId: event.id,
    attendee: {
      name: input.attendee.name.trim(),
      email: normalizedEmail,
      phone: input.attendee.phone.trim(),
    },
    answers: input.answers,
    token: randomBytes(32).toString("hex"),
    status: "valid",
    createdAt: new Date().toISOString(),
  };

  tickets.push(ticket);
  event.sold += 1;

  return ticket;
}

export function getTicketByToken(token: string): Ticket | undefined {
  return tickets.find((ticket) => ticket.token === token);
}

export function getTicketByEmail(eventId: string, email: string): Ticket | undefined {
  const normalizedEmail = email.trim().toLowerCase();
  return tickets.find((ticket) => ticket.eventId === eventId && ticket.attendee.email === normalizedEmail && ticket.status === "valid");
}
