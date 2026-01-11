import "server-only";

import z from "zod";
import { zodErrorMessages } from "../exceptions/zodErrorMessages";

export const AddProjectSchema = z.object({
  name: z
    .string(zodErrorMessages.invalid)
    .trim()
    .nonempty(zodErrorMessages.required)
    .max(100, zodErrorMessages.max(100, "name")),
  user_id: z.coerce
    .number(zodErrorMessages.invalid)
    .int(zodErrorMessages.invalid),
});

export const EditProjectSchema = AddProjectSchema.pick({ name: true });

export const ProjectsParamsSchema = z.object({
  id: z.coerce.number(zodErrorMessages.invalid).int(zodErrorMessages.invalid),
});
