import "server-only";

import z from "zod";
import { zodErrorMessages } from "../exceptions/zodErrorMessages";

export const AddIssueSchema = z.object({
  title: z
    .string(zodErrorMessages.invalid)
    .trim()
    .nonempty(zodErrorMessages.required)
    .max(100, zodErrorMessages.max(100, "title")),
  description: z
    .string(zodErrorMessages.invalid)
    .trim()
    .nonempty(zodErrorMessages.required)
    .max(500, zodErrorMessages.max(500, "description")),
  status: z.enum(["open", "in progress", "closed"], zodErrorMessages.invalid),
  priority: z.enum(["low", "medium", "high"], zodErrorMessages.invalid),
  project_id: z.coerce
    .number(zodErrorMessages.invalid)
    .int(zodErrorMessages.invalid),
  user_id: z.coerce
    .number(zodErrorMessages.invalid)
    .int(zodErrorMessages.invalid),
});

export const EditIssueSchema = AddIssueSchema.omit({
  project_id: true,
  user_id: true,
});

export const IssuesParamsSchema = z.object({
  id: z.coerce.number(zodErrorMessages.invalid).int(zodErrorMessages.invalid),
});
