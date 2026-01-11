import "server-only";

import z from "zod";
import { zodErrorMessages } from "../exceptions/zodErrorMessages";

export const AddCollaborationSchema = z.object({
  project_id: z.coerce
    .number(zodErrorMessages.invalid)
    .int(zodErrorMessages.invalid),
  email: z.email(zodErrorMessages.type.email).toLowerCase(),
});
