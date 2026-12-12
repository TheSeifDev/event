import { z } from "zod";

export const scanSchema = z
  .object({
    direction: z.enum(["in", "out"]),
    token: z
      .string()
      .regex(/^[a-f0-9]{64}$/i, "Invalid ticket token")
      .transform((value) => value.toLowerCase())
      .optional(),
    ticketId: z.string().uuid("Invalid ticket ID").optional(),
  })
  .refine((data) => Boolean(data.token) !== Boolean(data.ticketId), {
    message: "Provide exactly one of token or ticketId",
  });

export type ScanInput = z.output<typeof scanSchema>;
