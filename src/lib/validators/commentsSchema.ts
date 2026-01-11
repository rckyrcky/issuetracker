import "server-only";

import z from "zod";
import { zodErrorMessages } from "../exceptions/zodErrorMessages";

export const AddCommentSchema = z.object({
  content: z
    .string(zodErrorMessages.invalid)
    .trim()
    .nonempty(zodErrorMessages.required)
    .max(500, zodErrorMessages.max(500, "comment")),
  issue_id: z.coerce
    .number(zodErrorMessages.invalid)
    .int(zodErrorMessages.invalid),
  user_id: z.coerce
    .number(zodErrorMessages.invalid)
    .int(zodErrorMessages.invalid),
});

export const CommentsParamsSchema = z.object({
  id: z.coerce.number(zodErrorMessages.invalid).int(zodErrorMessages.invalid),
});
