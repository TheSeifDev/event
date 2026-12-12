// Represents a JSON value that can be stored in custom answers.
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

// Basic information about the attendee.
export interface AttendeeInput {
  name: string;
  email: string;
  phone: string;
}

// Answers provided by the attendee to event-specific questions.
export type RegistrationAnswers = Record<string, JsonValue>;

// Registration information received from the form.
export interface RegistrationInput {
  attendee: AttendeeInput;
  answers: RegistrationAnswers;
}

// Information needed to identify a ticket.
export interface Ticket {
  id: string;
  eventId: string;
  attendee: AttendeeInput;
  answers: RegistrationAnswers;
  token: string;
  status: "valid" | "cancelled";
  createdAt: string;
}