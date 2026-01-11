import "server-only";

import z from "zod";
import { zodErrorMessages } from "../exceptions/zodErrorMessages";

export const NotificationsParamSchema = z.object({
  id: z.coerce.number(zodErrorMessages.invalid).int(zodErrorMessages.invalid),
});
