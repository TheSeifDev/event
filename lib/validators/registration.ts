import { z } from "zod";

export const registerAttendeeSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z
    .string()
    .trim()
    .email("Invalid email address")
    .max(254, "Email address is too long")
    .transform((value) => value.toLowerCase()),
  phone: z.string().trim().min(6, "Invalid phone number").max(24),
  ticketTypeId: z.string().uuid("Invalid ticket type").optional(),
});

export const ticketTokenSchema = z
  .string()
  .regex(/^[a-f0-9]{64}$/i, "Invalid ticket token");

export type RegisterAttendeeInput = z.output<typeof registerAttendeeSchema>;
