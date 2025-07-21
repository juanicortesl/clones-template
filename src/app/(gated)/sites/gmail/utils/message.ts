import base64url from "base64url";
import { generateId } from "./id";
import {
  IMPORTANT,
  SENT,
  Message,
  STARRED,
  User,
  MessageId,
  messageIdSchema,
  UNREAD,
  INBOX,
  DRAFT,
  SPAM,
  TRASH,
  Header,
  LabelId,
} from "@/lib/site-mock-backends/gmail/types";

// ****************************************************************
// # Predicates
// ****************************************************************

export function isMessageLabel(
  m: Pick<Message, "labelIds">,
  labelId: LabelId,
): boolean {
  return m.labelIds.includes(labelId);
}

export function isMessageInbox(m: Pick<Message, "labelIds">): boolean {
  return m.labelIds.includes(INBOX);
}

export function isMessageSent(m: Pick<Message, "labelIds">): boolean {
  return m.labelIds.includes(SENT);
}

export function isMessageDraft(m: Pick<Message, "labelIds">): boolean {
  return m.labelIds.includes(DRAFT);
}

export function isMessageSpam(m: Pick<Message, "labelIds">): boolean {
  return m.labelIds.includes(SPAM);
}

export function isMessageTrash(m: Pick<Message, "labelIds">): boolean {
  return m.labelIds.includes(TRASH);
}

export function isMessageStarred(m: Pick<Message, "labelIds">): boolean {
  return m.labelIds.includes(STARRED);
}

export function isMessageImportant(m: Pick<Message, "labelIds">): boolean {
  return m.labelIds.includes(IMPORTANT);
}

export function isMessageUnread(m: Pick<Message, "labelIds">): boolean {
  return m.labelIds.includes(UNREAD);
}

export function isMessageSnoozed(m: Pick<Message, "snoozedUntil">): boolean {
  return m.snoozedUntil != null;
}

export function isMessageSentToUser(
  m: Pick<Message, "payload">,
  user: Pick<User, `email`>,
): boolean {
  const headers = m.payload?.headers ?? [];
  const to = headers.find((h) => h.name === "To")?.value ?? "";
  const cc = headers.find((h) => h.name === "Cc")?.value ?? "";
  const bcc = headers.find((h) => h.name === "Bcc")?.value ?? "";

  return (
    to.includes(user.email) ||
    cc.includes(user.email) ||
    bcc.includes(user.email)
  );
}

// ****************************************************************
// # Getters
// ****************************************************************

export function getMessageBodyDecoded(m: Pick<Message, "payload">): string {
  const body = m.payload?.body?.data;
  if (!body) return "";
  return base64url.decode(body);
}

export function getMessageHeaderData(m: Pick<Message, "payload">): {
  from?: string;
  to?: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
} {
  const headers = m.payload?.headers ?? [];
  const from = getHeaderValue(headers, "From");
  const to = getHeaderValue(headers, "To");
  const cc = getHeaderValue(headers, "Cc");
  const bcc = getHeaderValue(headers, "Bcc");
  const subject = getHeaderValue(headers, "Subject");

  return {
    from,
    to: to
      ?.split(",")
      .map((email) => email.trim())
      .filter(Boolean),
    cc: cc
      ?.split(",")
      .map((email) => email.trim())
      .filter(Boolean),
    bcc: bcc
      ?.split(",")
      .map((email) => email.trim())
      .filter(Boolean),
    subject,
  };
}

export function getHeaderValue(
  headers: Header[],
  name: string,
): string | undefined {
  return headers.find((h) => h.name.toLowerCase() === name.toLowerCase())
    ?.value;
}

export function getDefaultReplyTo(
  m: Pick<Message, "payload">,
  self: Pick<User, `email`>,
): string[] {
  const { from, to } = getMessageHeaderData(m);
  if (from === self.email) {
    return to ?? [];
  }
  return from ? [from] : [];
}

export function getMessageDate(m: Pick<Message, "internalDate">): Date {
  return new Date(Number(m.internalDate));
}

// ****************************************************************
// # Helpers
// ****************************************************************

export function generateMessageId(): MessageId {
  return messageIdSchema.parse(generateId());
}
