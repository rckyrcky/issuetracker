import "server-only";

import { z } from "zod";
import { zodErrorMessages } from "../exceptions/zodErrorMessages";

export const UserSignupSchema = z.object({
  name: z
    .string(zodErrorMessages.invalid)
    .trim()
    .nonempty(zodErrorMessages.required)
    .max(30, zodErrorMessages.max(30, "name")),
  email: z.email(zodErrorMessages.type.email).toLowerCase(),
  password: z
    .string(zodErrorMessages.invalid)
    .nonempty(zodErrorMessages.required)
    .min(8, zodErrorMessages.min(8, "password"))
    .max(30, zodErrorMessages.max(30, "password")),
});

export const UserEditSchema = UserSignupSchema.partial();

export const UserLoginSchema = z.object({
  email: z.email(zodErrorMessages.type.email).toLowerCase(),
  password: z
    .string(zodErrorMessages.invalid)
    .nonempty(zodErrorMessages.required),
});

export const UsersParamSchema = z.object({
  user_id: z.coerce
    .number(zodErrorMessages.invalid)
    .int(zodErrorMessages.invalid),
});

export const UserEmailSchema = UserLoginSchema.pick({ email: true });
