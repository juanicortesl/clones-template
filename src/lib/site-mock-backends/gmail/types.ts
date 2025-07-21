import { z } from "zod";
import {
  nonEmptyStringSchema,
  timestampStringSchema,
  nonNegativeIntegerSchema,
  positiveIntegerSchema,
  mimeTypeSchema,
  base64UrlSchema,
  emailSchema,
} from "@/lib/utils/zod";
import { dateSchema } from "@/lib/site-utils/types";

export type GmailStoreData = {
  users: Record<string, User>;
  messages: Record<MessageId, Message>;
  labels: Record<LabelId, Label>;
};

export const pageSchema = z.enum([
  "inbox",
  "starred",
  "snoozed",
  "sent",
  "drafts",
  "imp",
  "scheduled",
  "all",
  "spam",
  "trash",
  "category",
  "label",
]);
export type Page = z.infer<typeof pageSchema>;

export const categorySchema = z.enum([
  "social",
  "updates",
  "forums",
  "promotions",
]);
export type Category = z.infer<typeof categorySchema>;

export const messageIdSchema = nonEmptyStringSchema.brand<"messageId">();
export type MessageId = z.infer<typeof messageIdSchema>;

export const threadIdSchema = nonEmptyStringSchema.brand<"threadId">();
export type ThreadId = z.infer<typeof threadIdSchema>;

export const labelIdSchema = nonEmptyStringSchema.brand<"labelId">();
export type LabelId = z.infer<typeof labelIdSchema>;

// Mutually-exclusive system labels. Otherwise known as "location labels".
// "Snoozed" is not a label, but is also mutually exclusive with these.
export const INBOX = labelIdSchema.parse("INBOX");
export const SPAM = labelIdSchema.parse("SPAM");
export const TRASH = labelIdSchema.parse("TRASH");
export const locationLabelIds = [INBOX, SPAM, TRASH];
export const locationLabelIdSet = new Set(locationLabelIds);

// Non-mutually-exclusive system labels.
export const SENT = labelIdSchema.parse("SENT");
export const DRAFT = labelIdSchema.parse("DRAFT");
export const STARRED = labelIdSchema.parse("STARRED");
export const IMPORTANT = labelIdSchema.parse("IMPORTANT");
export const UNREAD = labelIdSchema.parse("UNREAD");

// Category labels
export const SOCIAL = labelIdSchema.parse("CATEGORY_SOCIAL");
export const UPDATES = labelIdSchema.parse("CATEGORY_UPDATES");
export const FORUMS = labelIdSchema.parse("CATEGORY_FORUMS");
export const PROMOTIONS = labelIdSchema.parse("CATEGORY_PROMOTIONS");
export const categoryLabelIds = [SOCIAL, UPDATES, FORUMS, PROMOTIONS];
export const categoryLabelIdSet = new Set(categoryLabelIds);
// PERSONAL is a special category label that is essentially the absence of all the other categories.
// TODO: Append this label ID to messages without any other category labels in the API response.
export const PERSONAL = labelIdSchema.parse("CATEGORY_PERSONAL");

export const attachmentIdSchema = nonEmptyStringSchema.brand<"attachmentId">();
export type AttachmentId = z.infer<typeof attachmentIdSchema>;

export const partIdSchema = nonEmptyStringSchema.brand<"partId">();
export type PartId = z.infer<typeof partIdSchema>;

export const historyIdSchema = z
  .string()
  .regex(/^\d+$/, "Must be a numeric string")
  .brand<"historyId">();
export type HistoryId = z.infer<typeof historyIdSchema>;

export const userSchema = z.object({
  email: emailSchema,
  historyId: historyIdSchema.optional(),

  // Added by Matrices
  name: nonEmptyStringSchema.optional(),
  avatar: nonEmptyStringSchema.optional(),
});
export type User = z.infer<typeof userSchema>;

export type MessageListVisibility = z.infer<typeof messageListVisibilitySchema>;
export const messageListVisibilitySchema = z.enum(["show", "hide"]);

export type LabelListVisibility = z.infer<typeof labelListVisibilitySchema>;
export const labelListVisibilitySchema = z.enum([
  "labelShow",
  "labelShowIfUnread",
  "labelHide",
]);

export type LabelType = z.infer<typeof labelTypeSchema>;
export const labelTypeSchema = z.enum(["system", "user"]);

export type MessageFormat = z.infer<typeof messageFormatSchema>;
export const messageFormatSchema = z.enum([
  "minimal",
  "full",
  "raw",
  "metadata",
]);

export type Header = z.infer<typeof headerSchema>;
export const headerSchema = z.object({
  name: nonEmptyStringSchema,
  value: z.string(),
});

export type MessagePartBody = z.infer<typeof messagePartBodySchema>;
export const messagePartBodySchema = z.object({
  attachmentId: attachmentIdSchema.optional(),
  size: nonNegativeIntegerSchema,
  data: base64UrlSchema.optional(),
});

// We have to define recursive types manually
// See https://v3.zod.dev/?id=recursive-types
export type MessagePart = {
  partId: PartId;
  mimeType: z.infer<typeof mimeTypeSchema>;
  filename?: string;
  headers: Header[];
  body: MessagePartBody;
  parts?: MessagePart[];
};
export const messagePartSchema = z.object({
  partId: partIdSchema,
  mimeType: mimeTypeSchema,
  filename: nonEmptyStringSchema.optional(),
  headers: z.array(headerSchema),
  body: messagePartBodySchema,
  parts: z.array(z.lazy(() => messagePartSchema)).optional(),
}) as unknown as z.ZodType<MessagePart>;

export type Message = z.infer<typeof messageSchema>;
export const messageSchema = z.object({
  id: messageIdSchema,
  threadId: threadIdSchema,
  labelIds: z.array(labelIdSchema),
  snippet: z.string().optional(),
  historyId: historyIdSchema.optional(),
  internalDate: timestampStringSchema,
  payload: messagePartSchema.optional(),
  sizeEstimate: positiveIntegerSchema,
  raw: base64UrlSchema.optional(),

  // Added by Matrices
  snoozedUntil: dateSchema.optional(),
  scheduled: z.boolean().default(false),
  inReplyToMessageId: messageIdSchema.optional(),
});

export type Thread = z.infer<typeof threadSchema>;
export const threadSchema = z.object({
  id: threadIdSchema,
  snippet: z.string().optional(),
  historyId: historyIdSchema.optional(),
  messages: z.array(messageSchema),
});

const gmailColorSchema = z.enum([
  "#000000",
  "#434343",
  "#666666",
  "#999999",
  "#cccccc",
  "#efefef",
  "#f3f3f3",
  "#ffffff",
  "#fb4c2f",
  "#ffad47",
  "#fad165",
  "#16a766",
  "#43d692",
  "#4a86e8",
  "#a479e2",
  "#f691b3",
  "#f6c5be",
  "#ffe6c7",
  "#fef1d1",
  "#b9e4d0",
  "#c6f3de",
  "#c9daf8",
  "#e4d7f5",
  "#fcdee8",
  "#efa093",
  "#ffd6a2",
  "#fce8b3",
  "#89d3b2",
  "#a0eac9",
  "#a4c2f4",
  "#d0bcf1",
  "#fbc8d9",
  "#e66550",
  "#ffbc6b",
  "#fcda83",
  "#44b984",
  "#68dfa9",
  "#6d9eeb",
  "#b694e8",
  "#f7a7c0",
  "#cc3a21",
  "#eaa041",
  "#f2c960",
  "#149e60",
  "#3dc789",
  "#3c78d8",
  "#8e63ce",
  "#e07798",
  "#ac2b16",
  "#cf8933",
  "#d5ae49",
  "#0b804b",
  "#2a9c68",
  "#285bac",
  "#653e9b",
  "#b65775",
  "#822111",
  "#a46a21",
  "#aa8831",
  "#076239",
  "#1a764d",
  "#1c4587",
  "#41236d",
  "#83334c",
  "#464646",
  "#e7e7e7",
  "#0d3472",
  "#b6cff5",
  "#0d3b44",
  "#98d7e4",
  "#3d188e",
  "#e3d7ff",
  "#711a36",
  "#fbd3e0",
  "#8a1c0a",
  "#f2b2a8",
  "#7a2e0b",
  "#ffc8af",
  "#7a4706",
  "#ffdeb5",
  "#594c05",
  "#fbe983",
  "#684e07",
  "#fdedc1",
  "#0b4f30",
  "#b3efd3",
  "#04502e",
  "#a2dcc1",
  "#c2c2c2",
  "#4986e7",
  "#2da2bb",
  "#b99aff",
  "#994a64",
  "#f691b2",
  "#ff7537",
  "#ffad46",
  "#662e37",
  "#ebdbde",
  "#cca6ac",
  "#094228",
  "#42d692",
  "#16a765",
]);

export const colorSchema = z.object({
  textColor: gmailColorSchema,
  backgroundColor: gmailColorSchema,
});
export type Color = z.infer<typeof colorSchema>;

export type Label = z.infer<typeof labelSchema>;
export const labelSchema = z.object({
  id: labelIdSchema,
  name: nonEmptyStringSchema,
  messageListVisibility: messageListVisibilitySchema.optional(),
  labelListVisibility: labelListVisibilitySchema.optional(),
  type: labelTypeSchema,
  messagesTotal: nonNegativeIntegerSchema.optional(),
  messagesUnread: nonNegativeIntegerSchema.optional(),
  threadsTotal: nonNegativeIntegerSchema.optional(),
  threadsUnread: nonNegativeIntegerSchema.optional(),
  color: colorSchema.optional(),
});
