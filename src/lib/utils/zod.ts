import { z } from "zod";

export const emailSchema = z.string().email("Invalid email address");

export const nonEmptyStringSchema = z.string().min(1, "Cannot be empty");

export const personNameSchema = z
  .string()
  .regex(
    /^[a-zA-Z][a-zA-Z\s'-]*[a-zA-Z]$/,
    "Must be a valid person's full name",
  );

export const dateStringSchema = z.string().date();
export const dateTimeStringSchema = z.string().datetime({ local: true });
export const dateOrDateTimeStringSchema = z.union([
  dateStringSchema,
  dateTimeStringSchema,
]);

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color (e.g., #FF0000)");

export const mimeTypeSchema = z
  .string()
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9/+\-._]*$/, "Must be a valid MIME type");

export const base64Schema = z
  .string()
  .regex(/^[A-Za-z0-9+/]*={0,2}$/, "Must be valid base64 encoded data");

export const base64UrlSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]*$/, "Must be valid base64url encoded data");

export const nonNegativeIntegerSchema = z
  .number()
  .int("Must be an integer")
  .nonnegative("Must be non-negative");

export const positiveIntegerSchema = z
  .number()
  .int("Must be an integer")
  .positive("Must be positive");

export const timestampStringSchema = z
  .string()
  .regex(/^\d{13,}$/, "Must be a Unix timestamp in milliseconds");
