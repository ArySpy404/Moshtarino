import { z } from "zod";

export const reportQuerySchema = z.object({
  range: z.enum(["7", "30", "90", "all"]).default("30"),
});
