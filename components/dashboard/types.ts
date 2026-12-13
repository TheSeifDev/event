export interface EventRecord {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  description: string | null;
  location: string | null;
  startsAt: string;
  endsAt: string | null;
  capacity: number;
  registrationOpen: boolean;
  trackExit: boolean;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StaffRecord {
  assignmentId: string;
  assignedAt: string;
  memberId: string;
  name: string;
  email: string;
  role: "admin" | "oc";
}

export interface AttendeeRecord {
  id: string;
  eventId: string;
  ticketTypeId: string | null;
  ticketTypeName: string | null;
  attendeeName: string;
  email: string;
  phone: string | null;
  status: "outside" | "inside" | "cancelled";
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EventStatsRecord {
  eventId: string;
  capacity: number;
  registered: number;
  inside: number;
  outside: number;
  cancelled: number;
  remaining: number;
  attendanceRate: number;
}
