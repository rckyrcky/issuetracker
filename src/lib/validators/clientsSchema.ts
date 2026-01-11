import { z } from "zod";
import { zodErrorMessages } from "../exceptions/zodErrorMessages";

/**
 * --------------------------------------------
 * Schema
 * --------------------------------------------
 */

export const ClientSignupSchema = z.object({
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

export const ClientEditProfileSchema = ClientSignupSchema.partial();

export const ClientLoginSchema = z.object({
  email: z.email(zodErrorMessages.type.email).toLowerCase(),
  password: z
    .string(zodErrorMessages.invalid)
    .nonempty(zodErrorMessages.required),
});

export const ClientAddOrEditProjectSchema = z.object({
  name: z
    .string(zodErrorMessages.invalid)
    .trim()
    .nonempty(zodErrorMessages.required)
    .max(100, zodErrorMessages.max(100, "name")),
});

export const ClientAddorEditIssueSchema = z.object({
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
});

export const ClientAddCommentSchema = z.object({
  content: z
    .string(zodErrorMessages.invalid)
    .trim()
    .nonempty(zodErrorMessages.required)
    .max(500, zodErrorMessages.max(500, "comment")),
});

export const ClientAddorDeleteCollaborationSchema = z.object({
  email: z.email(zodErrorMessages.type.email).toLowerCase(),
});

/**
 * --------------------------------------------
 * Type
 * --------------------------------------------
 */

export type ClientSignupSchema = z.infer<typeof ClientSignupSchema>;

export type ClientEditProfileSchema = z.infer<typeof ClientEditProfileSchema>;

export type ClientLoginSchema = z.infer<typeof ClientLoginSchema>;

export type ClientAddOrEditProjectSchema = z.infer<
  typeof ClientAddOrEditProjectSchema
>;

export type ClientAddorEditIssueSchema = z.infer<
  typeof ClientAddorEditIssueSchema
>;

export type ClientAddCommentSchema = z.infer<typeof ClientAddCommentSchema>;

export type ClientAddorDeleteCollaborationSchema = z.infer<
  typeof ClientAddorDeleteCollaborationSchema
>;
