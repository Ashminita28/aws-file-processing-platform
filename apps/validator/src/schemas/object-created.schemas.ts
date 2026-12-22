import { z } from "zod";

export const objectCreatedDetailSchema = z.object({
  bucket: z.object({ name: z.string().min(1) }),
  object: z.object({ key: z.string().min(1), size: z.number().int().nonnegative() }),
});
