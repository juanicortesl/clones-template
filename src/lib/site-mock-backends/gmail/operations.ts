import base64url from "base64url";
import _ from "lodash";
import {
  getSelf,
  getLastNonDraftMessage,
  getThreadMessages,
} from "./selectors";
import {
  categoryLabelIds,
  categoryLabelIdSet,
  DRAFT,
  GmailStoreData,
  Header,
  IMPORTANT,
  INBOX,
  Label,
  LabelId,
  locationLabelIds,
  locationLabelIdSet,
  Message,
  MessageId,
  MessagePart,
  partIdSchema,
  SENT,
  SPAM,
  STARRED,
  ThreadId,
  TRASH,
  UNREAD,
} from "./types";
import {
  generateMessageId,
  getMessageHeaderData,
  isMessageDraft,
  isMessageSpam,
  isMessageStarred,
  isMessageTrash,
} from "@/app/(gated)/sites/gmail/utils/message";
import {
  isThreadStarred,
  generateThreadId,
} from "@/app/(gated)/sites/gmail/utils/thread";
import { mockNowMillis } from "@/lib/site-utils/time";
import { OperationDefinitions } from "@/lib/site-utils/types";
import { memoizedObjectValues } from "@/lib/utils/memo";
import { isNotNullish } from "@/lib/utils/types";
import {
  getCurrentLabelSlugByPathname,
  getCurrentPageByPathname,
} from "@/app/(gated)/sites/gmail/utils/pages";
import {
  generateLabelId,
  slugToLabelId,
} from "@/app/(gated)/sites/gmail/utils/labels";

export const gmailStoreOperationDefinitions = {
  createDraft,
  updateDraft,
  deleteDraft,
  deleteDraftsInThreads,

  sendMessage,
  scheduleMessage,
  unscheduleMessage,
  unscheduleMessagesInThreads,

  markThreadsAsRead,
  markThreadsAsUnread,

  archiveThreads,

  trashThreads,
  untrashThreads,
  trashMessage,
  untrashMessage,

  deleteThreads,
  deleteMessage,
  emptyTrash,

  markThreadsAsSpam,
  unmarkThreadsAsSpam,
  emptySpam,

  starThreads,
  unstarThreads,
  toggleStarThread,
  starMessage,
  unstarMessage,
  toggleStarMessage,

  snoozeThreads,
  unsnoozeThreads,

  createLabel,
  removeLabels,
  updateLabel,
  moveThreadsToLabel,
  toggleLabelForThreads,
} satisfies OperationDefinitions<GmailStoreData>;

// ****************************************************************
// # Operations
// ****************************************************************

// ================================================================
// ## Drafts
// ================================================================

type DraftParams = {
  to?: string[];
  cc?: string[];
  bcc?: string[];
  subject?: string;
  body?: string;
};

function createDraft(
  state: GmailStoreData,
  params: DraftParams & Partial<Pick<Message, `inReplyToMessageId`>> = {},
): MessageId {
  const { to, cc, bcc, subject, body, inReplyToMessageId } = params;
  const self = getSelf(state);
  const inReplyToMessage =
    inReplyToMessageId != null ? state.messages[inReplyToMessageId] : undefined;

  const messageId = generateMessageId();

  const transferrableLabelIds = new Set([TRASH, SPAM]);
  const replyLabelIds =
    inReplyToMessage?.labelIds.filter((id) => transferrableLabelIds.has(id)) ??
    [];

  state.messages[messageId] = {
    id: messageId,
    threadId: inReplyToMessage?.threadId ?? generateThreadId(messageId),
    labelIds: [DRAFT, ...replyLabelIds],
    internalDate: String(mockNowMillis()),
    payload: createMessagePart({
      headers: { from: self.email, to, cc, bcc, subject },
      body,
    }),
    sizeEstimate: 100,

    snoozedUntil: inReplyToMessage?.snoozedUntil,
    scheduled: false,
    inReplyToMessageId,
  };

  return messageId;
}

function updateDraft(
  state: GmailStoreData,
  params: {
    messageId: MessageId;
  } & DraftParams,
): void {
  const { messageId, to, cc, bcc, subject, body } = params;
  const message = state.messages[messageId]!;

  if (to != null) {
    setHeader(message, "To", to.join(", "));
  }
  if (cc != null) {
    setHeader(message, "Cc", cc.join(", "));
  }
  if (bcc != null) {
    setHeader(message, "Bcc", bcc.join(", "));
  }
  if (subject != null) {
    setHeader(message, "Subject", subject);
  }
  if (body != null) {
    setBody(message, body);
  }
}

function deleteDraft(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  delete state.messages[messageId];
}

function deleteDraftsInThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId)
      .filter(isMessageDraft)
      .forEach((message) => {
        deleteDraft(state, { messageId: message.id });
      });
  });
}

function sendMessage(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  const self = getSelf(state);
  const message = state.messages[messageId]!;
  const { to } = getMessageHeaderData(message);

  if (to == null || to.length === 0) {
    throw new Error(`Sending message with no recipients`);
  }

  message.scheduled = false;
  removeMessageLabels(message, DRAFT);
  addMessageLabels(message, SENT);
  if (to.includes(self.email)) {
    addMessageLabels(message, INBOX, UNREAD);
  }

  message.internalDate = String(mockNowMillis());
}

// ================================================================
// ## Scheduled Messages
// ================================================================

function scheduleMessage(
  state: GmailStoreData,
  params: { messageId: MessageId; scheduledFor: Date },
): void {
  const { messageId, scheduledFor } = params;
  const message = state.messages[messageId]!;

  unsetLocationLabels(message);
  removeMessageLabels(message, DRAFT);
  message.scheduled = true;
  message.internalDate = String(scheduledFor.valueOf());
}

function unscheduleMessage(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  const message = state.messages[messageId]!;

  message.scheduled = false;
  addMessageLabels(message, DRAFT);
}

function unscheduleMessagesInThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId)
      .filter((m) => m.scheduled)
      .forEach((message) => {
        unscheduleMessage(state, { messageId: message.id });
      });
  });
}

// ================================================================
// ## Read/Unread
// ================================================================

function markThreadsAsRead(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      removeMessageLabels(message, UNREAD);
    });
  });
}

function markThreadsAsUnread(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      addMessageLabels(message, UNREAD);
    });
  });
}

// ================================================================
// ## Archive
// ================================================================

function archiveThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      unsetLocationLabels(message);
    });
  });
}

// ================================================================
// ## Trash/Untrash
// ================================================================

function trashThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      trashMessage(state, { messageId: message.id });
    });
  });
}

function untrashThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      untrashMessage(state, { messageId: message.id });
    });
  });
}

function trashMessage(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  const message = state.messages[messageId]!;

  unsetLocationLabels(message);

  if (message.scheduled) {
    message.scheduled = false;
    addMessageLabels(message, DRAFT);
  }

  addMessageLabels(message, TRASH);
}

function untrashMessage(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  const message = state.messages[messageId]!;

  removeMessageLabels(message, TRASH);
  addMessageLabels(message, INBOX);
}

function deleteThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      deleteMessage(state, { messageId: message.id });
    });
  });
}

function deleteMessage(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  delete state.messages[messageId];
}

function emptyTrash(state: GmailStoreData): void {
  const trashMessages = memoizedObjectValues(state.messages).filter(
    isMessageTrash,
  );
  trashMessages.forEach((message) => {
    deleteMessage(state, { messageId: message.id });
  });
}

// ================================================================
// ## Spam
// ================================================================

function markThreadsAsSpam(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      markMessageAsSpam(state, { messageId: message.id });
    });
  });
}

function unmarkThreadsAsSpam(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      unmarkMessageAsSpam(state, { messageId: message.id });
    });
  });
}

function markMessageAsSpam(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  const message = state.messages[messageId]!;

  unsetLocationLabels(message);
  removeMessageLabels(message, IMPORTANT);
  addMessageLabels(message, SPAM);
}

function unmarkMessageAsSpam(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  const message = state.messages[messageId]!;

  removeMessageLabels(message, SPAM);
  addMessageLabels(message, INBOX);
}

function emptySpam(state: GmailStoreData): void {
  const spamMessages = memoizedObjectValues(state.messages).filter(
    isMessageSpam,
  );
  spamMessages.forEach((message) => {
    deleteMessage(state, { messageId: message.id });
  });
}

// ================================================================
// ## Star/Unstar
// ================================================================

function starThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    const message = getLastNonDraftMessage(state, threadId);
    if (message != null) {
      starMessage(state, { messageId: message.id });
    }
  });
}

function unstarThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      unstarMessage(state, { messageId: message.id });
    });
  });
}

function toggleStarThread(
  state: GmailStoreData,
  params: { threadId: ThreadId },
): void {
  const { threadId } = params;
  const messages = getThreadMessages(state, threadId);
  const isStarred = isThreadStarred({ messages });

  if (isStarred) {
    unstarThreads(state, { threadIds: [threadId] });
  } else {
    starThreads(state, { threadIds: [threadId] });
  }
}

function starMessage(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  const message = state.messages[messageId]!;

  addMessageLabels(message, STARRED);
}

function unstarMessage(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  const message = state.messages[messageId]!;

  removeMessageLabels(message, STARRED);
}

function toggleStarMessage(
  state: GmailStoreData,
  params: { messageId: MessageId },
): void {
  const { messageId } = params;
  const message = state.messages[messageId]!;
  const isStarred = isMessageStarred(message);

  if (isStarred) {
    unstarMessage(state, { messageId });
  } else {
    starMessage(state, { messageId });
  }
}

// ================================================================
// ## Snooze/Unsnooze
// ================================================================

function snoozeThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[]; snoozedUntil: Date },
): void {
  const { threadIds, snoozedUntil } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      unsetLocationLabels(message);
      message.snoozedUntil = snoozedUntil;
    });
  });
}

function unsnoozeThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[] },
): void {
  const { threadIds } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      delete message.snoozedUntil;
      addMessageLabels(message, INBOX);
    });
  });
}

// ================================================================
// ## Labels
// ================================================================

function createLabel(
  state: GmailStoreData,
  params: { labelName: string },
): boolean {
  const { labelName } = params;
  if (memoizedObjectValues(state.labels).some((l) => l.name === labelName)) {
    return false;
  }

  const labelId = generateLabelId();
  state.labels[labelId] = {
    id: labelId,
    name: labelName,
    type: `user`,
  };
  return true;
}

function removeLabels(
  state: GmailStoreData,
  params: { labelIds: LabelId[] },
): void {
  const { labelIds } = params;
  const messages = memoizedObjectValues(state.messages);
  messages.forEach((message) => {
    removeMessageLabels(message, ...labelIds);
  });
  labelIds.forEach((labelId) => {
    delete state.labels[labelId];
  });
}

function updateLabel(
  state: GmailStoreData,
  params: {
    labelId: LabelId;
    updates: Partial<Label>;
  },
) {
  const { labelId, updates } = params;
  state.labels[labelId] = {
    ...state.labels[labelId]!,
    ...updates,
  };
}

function moveThreadsToLabel(
  state: GmailStoreData,
  params: { threadIds: ThreadId[]; pathname: string; labelId: LabelId },
): void {
  const { threadIds, pathname, labelId: labelId } = params;
  const currentPage = getCurrentPageByPathname(pathname);
  const currentLabelId =
    currentPage === `label`
      ? slugToLabelId(
          memoizedObjectValues(state.labels),
          getCurrentLabelSlugByPathname(pathname),
        )
      : null;

  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      if (
        ![`category`, `label`].includes(currentPage) ||
        locationLabelIdSet.has(labelId)
      ) {
        unsetLocationLabels(message);
      }
      if (currentPage === `category` || categoryLabelIdSet.has(labelId)) {
        unsetCategoryLabels(message);
      }
      if (currentLabelId != null && !locationLabelIdSet.has(labelId)) {
        removeMessageLabels(message, currentLabelId);
      }
      addMessageLabels(message, labelId);
    });
  });
}

// TODO: We may need to make this more robust.
// This is technically incorrect because we should add or remove
// the label for every message as a single atomic operation.
// Currently, we're toggling every message individually.
// This means that if some messages are labeled and others are not,
// they won't all be labeled/unlabeled.
function toggleLabelForThreads(
  state: GmailStoreData,
  params: { threadIds: ThreadId[]; labelId: LabelId },
): void {
  const { threadIds, labelId } = params;
  threadIds.forEach((threadId) => {
    getThreadMessages(state, threadId).forEach((message) => {
      toggleLabel(message, labelId);
    });
  });
}

// ****************************************************************
// # Helpers
// ****************************************************************

function createMessagePart(
  params: {
    headers?: Record<string, string | string[] | undefined>;
    body?: string;
  } = {},
): MessagePart {
  const { headers = {}, body = `` } = params;
  return {
    partId: partIdSchema.parse(`0`),
    mimeType: "text/html",
    headers: createHeaders(headers),
    body: {
      size: body.length,
      data: base64url(body),
    },
  };
}

function createHeaders(
  params: Record<string, string | string[] | undefined>,
): Header[] {
  return Object.entries(params)
    .map(([name, value]) =>
      value != null
        ? {
            name,
            value: Array.isArray(value) ? value.join(", ") : value,
          }
        : null,
    )
    .filter(isNotNullish);
}

function messageHasLabel(message: Message, labelId: LabelId): boolean {
  return message.labelIds.includes(labelId);
}

function addMessageLabels(message: Message, ...labelIds: LabelId[]): void {
  message.labelIds = _.union(message.labelIds, labelIds);
}

function removeMessageLabels(message: Message, ...labelIds: LabelId[]): void {
  _.pull(message.labelIds, ...labelIds);
}

function toggleLabel(message: Message, labelId: LabelId): void {
  if (messageHasLabel(message, labelId)) {
    removeMessageLabels(message, labelId);
  } else {
    addMessageLabels(message, labelId);
  }
}

function unsetLocationLabels(message: Message): void {
  removeMessageLabels(message, ...locationLabelIds);
  delete message.snoozedUntil;
}

function unsetCategoryLabels(message: Message): void {
  removeMessageLabels(message, ...categoryLabelIds);
}

function setHeader(message: Message, name: string, value: string): void {
  message.payload = message.payload ?? createMessagePart();
  const headers = message.payload.headers;
  const header = headers.find((h) => h.name === name);

  if (header != null) {
    header.value = value;
  } else {
    headers.push({ name, value });
  }
}

function setBody(message: Message, body: string): void {
  message.payload = message.payload ?? createMessagePart();
  message.payload.body.size = body.length;
  message.payload.body.data = base64url(body);
}
