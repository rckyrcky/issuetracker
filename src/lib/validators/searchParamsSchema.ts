import "server-only";

import { z } from "zod";
import { zodErrorMessages } from "../exceptions/zodErrorMessages";

export const SearchParamsSchema = z.object({
  page: z.coerce
    .number(zodErrorMessages.invalid)
    .int(zodErrorMessages.invalid)
    .optional(),
  status: z
    .enum(["open", "in progress", "closed"], zodErrorMessages.invalid)
    .optional(),
  priority: z
    .enum(["low", "medium", "high"], zodErrorMessages.invalid)
    .optional(),
  orderByDate: z
    .enum(["ascending", "descending"], zodErrorMessages.invalid)
    .optional(),
  cursor: z.coerce
    .number(zodErrorMessages.invalid)
    .int(zodErrorMessages.invalid)
    .optional(),
  search: z
    .string(zodErrorMessages.invalid)
    .trim()
    .max(20, zodErrorMessages.max(20, "keyword"))
    .optional(),
});
