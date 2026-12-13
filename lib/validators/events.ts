import { z } from "zod";

export const ticketTypeInputSchema = z.object({
  name: z.string().trim().min(1, "Ticket type name is required").max(80),
  quota: z.coerce.number().int().min(1, "Quota must be at least 1").max(1_000_000),
});

export const createEventSchema = z
  .object({
    name: z.string().trim().min(2, "Event name is required").max(160),
    description: z.string().trim().max(2000).optional().nullable(),
    location: z.string().trim().max(240).optional().nullable(),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date().optional().nullable(),
    capacity: z.coerce.number().int().min(1, "Capacity must be at least 1").max(1_000_000),
    registrationOpen: z.boolean().optional(),
    trackExit: z.boolean().optional(),
    isPublic: z.boolean().optional(),
    ticketTypes: z.array(ticketTypeInputSchema).max(20).optional(),
  })
  .refine((data) => !data.endsAt || data.endsAt >= data.startsAt, {
    message: "End date must be on or after start date",
    path: ["endsAt"],
  })
  .refine(
    (data) => {
      if (!data.ticketTypes?.length) return true;
      const totalQuota = data.ticketTypes.reduce((sum, t) => sum + t.quota, 0);
      return totalQuota <= data.capacity;
    },
    {
      message: "Total ticket type quotas cannot exceed event capacity",
      path: ["ticketTypes"],
    },
  );

export const updateEventSchema = z
  .object({
    name: z.string().trim().min(2).max(160).optional(),
    description: z.string().trim().max(2000).optional().nullable(),
    location: z.string().trim().max(240).optional().nullable(),
    startsAt: z.coerce.date().optional(),
    endsAt: z.coerce.date().optional().nullable(),
    capacity: z.coerce.number().int().min(1).max(1_000_000).optional(),
    registrationOpen: z.boolean().optional(),
    trackExit: z.boolean().optional(),
    isPublic: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  })
  .refine(
    (data) => !data.startsAt || !data.endsAt || data.endsAt >= data.startsAt,
    {
      message: "End date must be on or after start date",
      path: ["endsAt"],
    },
  );

export const assignStaffSchema = z.union([
  z
    .object({
      memberId: z.string().uuid("Invalid memberId"),
    })
    .strict(),
  z
    .object({
      email: z.string().trim().email("Invalid email").transform((v) => v.toLowerCase()),
      name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
    })
    .strict(),
]);

export const attendeesQuerySchema = z.object({
  q: z.string().trim().max(100, "Search query is too long").optional().default(""),
  page: z.coerce.number().int().min(1).max(10_000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export const eventFormSchema = z
  .object({
    name: z.string().trim().min(2, "Event name must be at least 2 characters").max(160),
    description: z.string().trim().max(2000).optional(),
    location: z.string().trim().max(240).optional(),
    startsAt: z.string().min(1, "Start date is required"),
    endsAt: z.string().optional(),
    capacity: z.number().int("Capacity must be an integer").min(1, "Capacity must be at least 1").max(1_000_000),
    registrationOpen: z.boolean(),
    trackExit: z.boolean(),
    isPublic: z.boolean(),
  })
  .refine(
    (data) => !data.endsAt || new Date(data.endsAt) >= new Date(data.startsAt),
    {
      message: "End date must be on or after start date",
      path: ["endsAt"],
    },
  );

export type EventFormValues = z.infer<typeof eventFormSchema>;
export type TicketTypeInput = z.infer<typeof ticketTypeInputSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type AssignStaffInput = z.infer<typeof assignStaffSchema>;
export type AttendeesQueryInput = z.infer<typeof attendeesQuerySchema>;
