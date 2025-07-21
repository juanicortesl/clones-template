import { z } from "zod";
import {
  categorySchema,
  colorSchema,
  labelIdSchema,
  labelListVisibilitySchema,
  messageIdSchema,
  messageListVisibilitySchema,
} from "../../types";
import {
  emailSchema,
  nonEmptyStringSchema,
  timestampStringSchema,
} from "@/lib/utils/zod";
import { dateSchema } from "@/lib/site-utils/types";

export const GmailUserParamsSchema = z.object({
  email: emailSchema,
  name: nonEmptyStringSchema,
});
export type GmailUserParams = z.infer<typeof GmailUserParamsSchema>;

export const GmailMessageParamsSchema = z.object({
  id: messageIdSchema,
  inReplyToMessageId: messageIdSchema.optional(),
  internalDate: timestampStringSchema,
  scheduled: z.boolean().default(false),
  isDraft: z.boolean().default(false),
});
export type GmailMessageParams = z.infer<typeof GmailMessageParamsSchema>;

export const threadLocationSchema = z.enum([
  "inbox",
  "trash",
  "spam",
  `snoozed`,
]);

export const GmailThreadParamsSchema = z.object({
  messages: z.array(GmailMessageParamsSchema).min(1),
  location: threadLocationSchema.optional(),
  categories: z.array(categorySchema).optional(),
  userLabels: z.array(labelIdSchema).optional(),
  snoozedUntil: dateSchema.optional(),
});
export type GmailThreadParams = z.infer<typeof GmailThreadParamsSchema>;

export const GmailLabelParamsSchema = z.object({
  id: labelIdSchema,
  name: nonEmptyStringSchema,
  messageListVisibility: messageListVisibilitySchema.optional(),
  labelListVisibility: labelListVisibilitySchema.optional(),
  color: colorSchema.optional(),
});
export type GmailLabelParams = z.infer<typeof GmailLabelParamsSchema>;

// All of the parameters needed for the initial dataset
export const GmailStoreDataParamsSchema = z.object({
  users: z.record(emailSchema, GmailUserParamsSchema),
  threads: z.record(messageIdSchema, GmailThreadParamsSchema),
  labels: z.record(labelIdSchema, GmailLabelParamsSchema),
});
export type GmailStoreDataParams = z.infer<typeof GmailStoreDataParamsSchema>;
