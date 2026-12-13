export type ScanDirection = "in" | "out";

export type TicketStatus = "outside" | "inside" | "cancelled";

export const TICKET_TOKEN_PATTERN = /^[0-9a-f]{64}$/;

export interface ScanResponseTicket {
  id: string;
  attendeeName: string;
  email: string;
  status: TicketStatus;
  ticketTypeName: string | null;
}

export interface ScanResponseEvent {
  id: string;
  name: string;
  slug: string;
}

export interface ScanResponseCheckIn {
  id: string;
  scannedAt: string;
}

export interface ScanResponse {
  ticket: ScanResponseTicket;
  event: ScanResponseEvent;
  direction: ScanDirection;
  checkIn: ScanResponseCheckIn;
}

export interface ApiErrorBody {
  error: string;
  code: string;
}

export interface EventStats {
  eventId: string;
  capacity: number;
  registered: number;
  inside: number;
  outside: number;
  cancelled: number;
  remaining: number;
  attendanceRate: number;
}

export interface AttendeeItem {
  id: string;
  eventId: string;
  ticketTypeId: string;
  attendeeName: string;
  email: string;
  phone: string | null;
  status: TicketStatus;
  createdAt: string;
}

export interface AttendeesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AttendeesResponse {
  items: AttendeeItem[];
  pagination: AttendeesPagination;
}

export type ScanResultState =
  | {
      kind: "success";
      attendeeName: string;
      status: TicketStatus;
      ticketTypeName: string | null;
    }
  | { kind: "warning"; message: string }
  | { kind: "rejection"; message: string };

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as Partial<ApiErrorBody>;
    if (typeof body.error === "string" && body.error.length > 0) {
      return body.error;
    }
  } catch {
    // Non-JSON error body: fall through to the generic message.
  }
  return `Request failed (HTTP ${response.status}).`;
}

export type ScanTarget = { token: string } | { ticketId: string };

export async function postScan(
  eventId: string,
  direction: ScanDirection,
  target: ScanTarget
): Promise<ScanResultState> {
  try {
    const response = await fetch(`/api/events/${eventId}/scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ direction, ...target }),
    });

    if (response.ok) {
      const body = (await response.json()) as ScanResponse;
      return {
        kind: "success",
        attendeeName: body.ticket.attendeeName,
        status: body.ticket.status,
        ticketTypeName: body.ticket.ticketTypeName ?? null,
      };
    }

    const message = await readErrorMessage(response);
    return {
      kind: response.status === 409 ? "warning" : "rejection",
      message,
    };
  } catch {
    return {
      kind: "rejection",
      message: "Network error. Check the connection and try again.",
    };
  }
}
