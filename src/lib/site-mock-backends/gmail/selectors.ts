import _ from "lodash";
import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";
import { gmailStoreOperationDefinitions } from "./operations";
import {
  GmailStoreData,
  Label,
  LabelId,
  Message,
  MessageId,
  Page,
  Thread,
  ThreadId,
  threadSchema,
  User,
} from "./types";
import { useGmailStore } from ".";
import {
  isMessageDraft,
  isMessageSpam,
  isMessageTrash,
} from "@/app/(gated)/sites/gmail/utils/message";
import {
  getThreadDate,
  isThreadDraft,
  isThreadImportant,
  isThreadInbox,
  isThreadLabel,
  isThreadScheduled,
  isThreadSent,
  isThreadSnoozed,
  isThreadStarred,
} from "@/app/(gated)/sites/gmail/utils/thread";
import { StripState } from "@/lib/site-utils/types";
import { memoizedObjectValues } from "@/lib/utils/memo";
import { isNotNullish } from "@/lib/utils/types";
import {
  getCurrentCategoryByPathname,
  getCurrentLabelSlugByPathname,
  getCurrentPageByPathname,
} from "@/app/(gated)/sites/gmail/utils/pages";
import {
  categoryToLabelId,
  getNestedLabelParent,
  slugToLabelId,
} from "@/app/(gated)/sites/gmail/utils/labels";

// ****************************************************************
// # Selectors
// ****************************************************************

// ================================================================
// ## Users
// ================================================================

export function useSelf(): User {
  return useGmailStore(getSelf);
}

export function useUsersRecord(): Record<string, User> {
  return useGmailStore((state) => state.users);
}

export function useUsers(): User[] {
  return memoizedObjectValues(useUsersRecord());
}

export function useUser(email: string): User | undefined {
  return useUsersRecord()[email];
}

export function useUsersByEmails(emails: string[]): User[] {
  const usersRecord = useUsersRecord();
  return useMemo(() => {
    return emails.map((email) => usersRecord[email] ?? { email });
  }, [usersRecord, emails]);
}

// ================================================================
// ## Threads
// ================================================================

export function useThreadsRecord(pathname: string): Record<ThreadId, Thread> {
  const messages = useMessages();
  const page = getCurrentPageByPathname(pathname);

  return useMemo(() => {
    const filteredMessages = messages.filter((m) => {
      if (page === `trash`) {
        return isMessageTrash(m);
      }
      if (page === `spam`) {
        return isMessageSpam(m);
      }
      return !isMessageTrash(m) && !isMessageSpam(m);
    });

    const messagesByThread = _.groupBy(filteredMessages, (m) => m.threadId);
    const threads: Thread[] = Object.entries(messagesByThread).map(
      ([threadId, threadMessages]) => {
        // Sort messages by date (oldest first)
        const sortedMessages = _.sortBy(threadMessages, (m) =>
          Number(m.internalDate),
        );
        return threadSchema.parse({
          id: threadId,
          messages: sortedMessages,
        });
      },
    );
    return Object.fromEntries(threads.map((t) => [t.id, t]));
  }, [page, messages]);
}

export function useThreads(pathname: string): Thread[] {
  const self = useSelf();
  const labels = useLabels();
  const threads = memoizedObjectValues(useThreadsRecord(pathname));
  const page = getCurrentPageByPathname(pathname);

  return useMemo(
    () =>
      // Because time is frozen in our clones, threads added later will have the same timestamp.
      // To ensure that threads added later appear at the top of the list, we add the `toReversed()`.
      _.sortBy(
        filterThreadsByPathname({ threads, pathname, labels }).toReversed(),
        (t) => {
          const { date } = getThreadDate(t, self, page === `scheduled`);
          return page === `snoozed` || page === `scheduled` ? date : -date;
        },
      ),
    [threads, pathname, page, self, labels],
  );
}

export function useThread(
  pathname: string,
  threadId: ThreadId,
): Thread | undefined {
  return useThreadsRecord(pathname)[threadId];
}

export function useThreadsByIds(
  pathname: string,
  threadIds: ThreadId[],
): Thread[] {
  const threadsRecord = useThreadsRecord(pathname);
  return useMemo(
    () => threadIds.map((id) => threadsRecord[id]).filter(isNotNullish),
    [threadsRecord, threadIds],
  );
}

// ================================================================
// ## Messages
// ================================================================

export function useMessagesRecord(): Record<MessageId, Message> {
  return useGmailStore((state) => state.messages);
}

export function useMessages(): Message[] {
  return memoizedObjectValues(useMessagesRecord());
}

export function useMessage(messageId: MessageId): Message {
  return useMessagesRecord()[messageId]!;
}

export function useReplyDraft(messageId: MessageId): Message | undefined {
  return useMessages().find(
    (m) => isMessageDraft(m) && m.inReplyToMessageId === messageId,
  );
}

// ================================================================
// ## Labels
// ================================================================

export function useLabelsRecord(): Record<LabelId, Label> {
  return useGmailStore((state) => state.labels);
}

export function useLabels(): Label[] {
  return memoizedObjectValues(useLabelsRecord());
}

export function useLabel(labelId: LabelId): Label {
  return useLabelsRecord()[labelId]!;
}

export function useLabelsByParentId(parentId: LabelId): Label[] {
  const labels = useLabels();
  return useMemo(
    () =>
      labels.filter((l) => getNestedLabelParent(labels, l)?.id === parentId),
    [labels, parentId],
  );
}

// ================================================================
// ## Operations
// ================================================================

export function useOperations(): StripState<
  typeof gmailStoreOperationDefinitions
> {
  return useGmailStore(
    useShallow((state) => ({
      createDraft: state.createDraft,
      updateDraft: state.updateDraft,
      deleteDraft: state.deleteDraft,
      deleteDraftsInThreads: state.deleteDraftsInThreads,

      sendMessage: state.sendMessage,
      scheduleMessage: state.scheduleMessage,
      unscheduleMessage: state.unscheduleMessage,
      unscheduleMessagesInThreads: state.unscheduleMessagesInThreads,

      markThreadsAsRead: state.markThreadsAsRead,
      markThreadsAsUnread: state.markThreadsAsUnread,

      archiveThreads: state.archiveThreads,

      trashThreads: state.trashThreads,
      untrashThreads: state.untrashThreads,
      trashMessage: state.trashMessage,
      untrashMessage: state.untrashMessage,

      deleteThreads: state.deleteThreads,
      deleteMessage: state.deleteMessage,
      emptyTrash: state.emptyTrash,

      markThreadsAsSpam: state.markThreadsAsSpam,
      unmarkThreadsAsSpam: state.unmarkThreadsAsSpam,
      emptySpam: state.emptySpam,

      starThreads: state.starThreads,
      unstarThreads: state.unstarThreads,
      toggleStarThread: state.toggleStarThread,
      starMessage: state.starMessage,
      unstarMessage: state.unstarMessage,
      toggleStarMessage: state.toggleStarMessage,

      snoozeThreads: state.snoozeThreads,
      unsnoozeThreads: state.unsnoozeThreads,

      createLabel: state.createLabel,
      removeLabels: state.removeLabels,
      updateLabel: state.updateLabel,
      moveThreadsToLabel: state.moveThreadsToLabel,
      toggleLabelForThreads: state.toggleLabelForThreads,
    })),
  );
}

// ****************************************************************
// # Helpers
// ****************************************************************

export function getSelf(state: GmailStoreData): User {
  return memoizedObjectValues(state.users)[0]!;
}

export function getThreadMessages(
  state: GmailStoreData,
  threadId: ThreadId,
): Message[] {
  return memoizedObjectValues(state.messages).filter(
    (m) => m.threadId === threadId,
  );
}

export function getLastNonDraftMessage(
  state: GmailStoreData,
  threadId: ThreadId,
): Message | undefined {
  return _.last(
    getThreadMessages(state, threadId).filter((m) => !isMessageDraft(m)),
  );
}

function filterThreadsByPathname({
  threads,
  pathname,
  labels,
}: {
  threads: Thread[];
  pathname: string;
  labels: Label[];
}): Thread[] {
  const page = getCurrentPageByPathname(pathname);

  if (page === "inbox") {
    return threads.filter(isThreadInbox);
  }

  if (page === "starred") {
    return threads.filter(isThreadStarred);
  }

  if (page === "snoozed") {
    return threads.filter(isThreadSnoozed);
  }

  if (page === "sent") {
    return threads.filter(isThreadSent);
  }

  if (page === "drafts") {
    return threads.filter(isThreadDraft);
  }

  if (page === "imp") {
    return threads.filter(isThreadImportant);
  }

  if (page === "scheduled") {
    return threads.filter(isThreadScheduled);
  }

  if (page === "category") {
    const category = getCurrentCategoryByPathname(pathname);
    return threads.filter((t) => isThreadLabel(t, categoryToLabelId(category)));
  }

  if (page === "label") {
    const labelSlug = getCurrentLabelSlugByPathname(pathname);
    const labelId = slugToLabelId(labels, labelSlug);
    if (labelId == null) {
      return [];
    }
    return threads.filter((t) => isThreadLabel(t, labelId));
  }

  return threads;
}
