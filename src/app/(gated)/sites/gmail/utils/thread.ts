import _ from "lodash";
import { DateTime } from "luxon";
import {
  getMessageDate,
  isMessageDraft,
  isMessageImportant,
  isMessageInbox,
  isMessageLabel,
  isMessageSent,
  isMessageSentToUser,
  isMessageSnoozed,
  isMessageSpam,
  isMessageStarred,
  isMessageTrash,
  isMessageUnread,
} from "./message";
import {
  LabelId,
  MessageId,
  Thread,
  ThreadId,
  threadIdSchema,
  User,
} from "@/lib/site-mock-backends/gmail/types";
import { isToday, mockNowDate } from "@/lib/site-utils/time";

// ****************************************************************
// # Predicates
// ****************************************************************

export function isThreadLabel(
  t: Pick<Thread, "messages">,
  labelId: LabelId,
): boolean {
  return t.messages.some((m) => isMessageLabel(m, labelId));
}

export function isThreadInbox(t: Pick<Thread, "messages">): boolean {
  return t.messages.some(isMessageInbox);
}

export function isThreadSent(t: Pick<Thread, "messages">): boolean {
  return t.messages.some(isMessageSent);
}

export function isThreadDraft(t: Pick<Thread, "messages">): boolean {
  return t.messages.some(isMessageDraft);
}

export function isThreadSpam(t: Pick<Thread, "messages">): boolean {
  return t.messages.some(isMessageSpam);
}

export function isThreadTrash(t: Pick<Thread, "messages">): boolean {
  return t.messages.some(isMessageTrash);
}

export function isThreadStarred(t: Pick<Thread, "messages">): boolean {
  return t.messages.some(isMessageStarred);
}

export function isThreadImportant(t: Pick<Thread, "messages">): boolean {
  return t.messages.some(isMessageImportant);
}

export function isThreadUnread(t: Pick<Thread, "messages">): boolean {
  return t.messages.some(isMessageUnread);
}

export function isThreadSnoozed(t: Pick<Thread, `messages`>): boolean {
  return t.messages.some(isMessageSnoozed);
}

export function isThreadScheduled(t: Pick<Thread, `messages`>): boolean {
  return t.messages.some((m) => m.scheduled);
}

// ****************************************************************
// # Getters
// ****************************************************************

export function getThreadSnoozeDate(t: Pick<Thread, `messages`>): Date | null {
  const now = mockNowDate();
  const latestSnoozedUntil = t.messages.reduce(
    (acc, m) => {
      if (m.snoozedUntil != null && m.snoozedUntil > (acc ?? now)) {
        return m.snoozedUntil;
      }
      return acc;
    },
    null as Date | null,
  );
  return latestSnoozedUntil;
}

export function getThreadScheduledDate(
  t: Pick<Thread, `messages`>,
): Date | null {
  // Return earliest scheduled date
  return t.messages.reduce(
    (acc, m) => {
      if (m.scheduled && (acc == null || getMessageDate(m) < acc)) {
        return getMessageDate(m);
      }
      return acc;
    },
    null as Date | null,
  );
}

export function getThreadLastMessageDate(
  { messages }: Pick<Thread, `messages`>,
  self: Pick<User, `email`>,
): Date {
  const messagesSentToSelf = messages.filter((m) =>
    isMessageSentToUser(m, self),
  );
  const relevantMessages =
    messagesSentToSelf.length > 0 ? messagesSentToSelf : messages;
  return getMessageDate(_.last(relevantMessages)!);
}

export function getThreadDate(
  t: Pick<Thread, `messages`>,
  self: Pick<User, `email`>,
  useScheduledDate = false,
): { date: Date; snoozedOrScheduled: boolean } {
  const snoozeOrScheduledDate = useScheduledDate
    ? getThreadScheduledDate(t)
    : getThreadSnoozeDate(t);
  return {
    date: snoozeOrScheduledDate ?? getThreadLastMessageDate(t, self),
    snoozedOrScheduled: snoozeOrScheduledDate != null,
  };
}

export function getThreadDateDisplay(
  t: Pick<Thread, `messages`>,
  self: Pick<User, `email`>,
  useScheduledDate = false,
): { text: string; snoozedOrScheduled: boolean } {
  const { date, snoozedOrScheduled } = getThreadDate(t, self, useScheduledDate);

  const dateTime = DateTime.fromJSDate(date);
  const format = isToday(dateTime) ? "h:mm a" : "MMM d";

  return {
    text: dateTime.toFormat(format),
    snoozedOrScheduled,
  };
}

export function getThreadParticipantsDisplay(
  users: User[],
  self: Pick<User, `email`>,
): string {
  if (users.length === 0) {
    return `Draft`;
  }
  if (users.length === 1) {
    return getThreadParticipantDisplayName(users[0]!, self, true);
  }
  return _.uniq(
    users.map((c) => getThreadParticipantDisplayName(c, self)),
  ).join(`, `);
}

export function getThreadParticipantDisplayName(
  c: User,
  self: Pick<User, `email`>,
  useFullName = false,
): string {
  if (c.email === self.email) {
    return `me`;
  }
  const name = useFullName ? c.name : c.name?.split(` `)[0];
  return name || c.email;
}

// ****************************************************************
// # Helpers
// ****************************************************************

// Thread IDs are the same as the first message ID.
export function generateThreadId(firstMessageId: MessageId): ThreadId {
  return threadIdSchema.parse(firstMessageId);
}
