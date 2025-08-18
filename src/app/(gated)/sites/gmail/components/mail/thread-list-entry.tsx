import _ from "lodash";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FC, useMemo } from "react";
import { getThreadHref } from "../../utils/href";
import { Checkbox } from "../ui/checkbox";
import {
  getThreadDateDisplay,
  getThreadParticipantsDisplay,
  isThreadUnread,
  isThreadStarred,
} from "../../utils/thread";
import {
  getCurrentLabelSlugByPathname,
  getCurrentPageByPathname,
} from "../../utils/pages";
import {
  getLabelDisplayName,
  isLabelVisibleInMessageList,
  slugToLabelId,
} from "../../utils/labels";
import { useUpdateSearchParamLink } from "@/lib/client/utils/url";
import { cn } from "@/lib/utils/classname";
import {
  INBOX,
  locationLabelIdSet,
  SPAM,
  Thread,
  ThreadId,
  TRASH,
} from "@/lib/site-mock-backends/gmail/types";
import {
  useSelf,
  useUsersByEmails,
  useOperations,
  useLabelsRecord,
  useLabels,
} from "@/lib/site-mock-backends/gmail/selectors";
import {
  isMessageDraft,
  getMessageHeaderData,
  getMessageBodyDecoded,
} from "@/app/(gated)/sites/gmail/utils/message";
import { stripHtml } from "@/lib/utils/html";
import { nn } from "@/lib/utils/types";

type ThreadListEntryProps = {
  thread: Thread;
  selected: boolean;
  toggleSelect: (id: ThreadId) => void;
};

export const ThreadListEntry: FC<ThreadListEntryProps> = ({
  thread,
  selected,
  toggleSelect,
}) => {
  const { id, messages } = thread;
  const { toggleStarThread } = useOperations();
  const pathname = usePathname();
  const page = getCurrentPageByPathname(pathname);

  const self = useSelf();
  const nonDraftMessages = messages.filter((m) => !isMessageDraft(m));
  const draftMessages = messages.filter(isMessageDraft);

  const users = useUsersByEmails(
    nonDraftMessages.map((m) => getMessageHeaderData(m).from || ""),
  );
  const sentUsers = useUsersByEmails(
    _.uniq(
      nonDraftMessages
        .filter((m) => getMessageHeaderData(m).from === self.email)
        .map((m) => getMessageHeaderData(m).to || [])
        .flat(),
    ),
  );
  const scheduledUsers = useUsersByEmails(
    _.uniq(
      nonDraftMessages
        .filter((m) => m.scheduled)
        .map((m) => getMessageHeaderData(m).to || [])
        .flat(),
    ),
  );
  const participants = useMemo(() => {
    if (page === `sent`) {
      return `To: ${getThreadParticipantsDisplay(sentUsers, self)}`;
    }
    if (page === `scheduled`) {
      return `To: ${getThreadParticipantsDisplay(scheduledUsers, self)}`;
    }
    return getThreadParticipantsDisplay(users, self);
  }, [page, users, sentUsers, scheduledUsers, self]);

  const firstMessage = _.first(nonDraftMessages) || _.first(draftMessages)!;
  const lastMessage = _.last(nonDraftMessages) || _.last(draftMessages)!;

  const subject = getMessageHeaderData(firstMessage).subject || `(no subject)`;

  const lastMessageBody = getMessageBodyDecoded(lastMessage);

  const { text: dateText, snoozedOrScheduled } = getThreadDateDisplay(
    thread,
    self,
    page === `scheduled`,
  );

  const isNewThread =
    nonDraftMessages.length === 0 && draftMessages.length === 1;
  const composeLink = useUpdateSearchParamLink(
    `compose`,
    draftMessages[0]?.id ?? ``,
  );
  const link = isNewThread ? composeLink : getThreadHref(pathname, id);

  const read = !isThreadUnread(thread);

  const messageCount = nonDraftMessages.length;

  const labelsRecord = useLabelsRecord();
  const labels = useLabels();
  const threadLabelIds = useMemo(
    () =>
      _.uniq(thread?.messages.flatMap((m) => m.labelIds) ?? []).filter(
        (labelId) => {
          const label = nn(labelsRecord[labelId]);
          if (!isLabelVisibleInMessageList(label)) {
            return false;
          }
          if (!locationLabelIdSet.has(labelId) && label.type !== "user") {
            return false;
          }

          if (page === "inbox" && labelId === INBOX) {
            return false;
          }
          if (page === `spam` && labelId === SPAM) {
            return false;
          }
          if (page === `trash` && labelId === TRASH) {
            return false;
          }
          if (page === "label") {
            const labelSlug = getCurrentLabelSlugByPathname(pathname);
            if (labelId === slugToLabelId(labels, labelSlug)) {
              return false;
            }
          }

          return true;
        },
      ),
    [thread, labels, labelsRecord, page, pathname],
  );

  return (
    <Link
      href={link}
      className={cn(
        "flex h-[40px] shrink-0 cursor-pointer items-center border-b pr-4 pl-2 text-sm hover:shadow-md",
        read && "bg-[rgb(242,246,252)]",
        selected && "bg-[#c2dbff]",
      )}
    >
      <Checkbox
        active={selected}
        onClick={(e) => {
          e.preventDefault();
          toggleSelect(id);
        }}
      />
      <Checkbox
        style="star"
        active={isThreadStarred(thread)}
        onClick={(e) => {
          e.preventDefault();
          toggleStarThread({ threadId: id });
        }}
      />
      <div className={cn("mx-4 w-44 shrink-0 truncate", !read && "font-bold")}>
        {participants}{" "}
        {messageCount > 1 && (
          <span className="text-xs font-normal">{messageCount}</span>
        )}
      </div>
      <div className="grow truncate">
        {threadLabelIds.length > 0 && (
          <div className="relative top-[-1px] mr-1.5 inline-flex items-center gap-1.5">
            {threadLabelIds.map((labelId) => (
              <div
                key={labelId}
                className="flex rounded bg-gray-200 px-1 py-[1px] text-xs"
              >
                {getLabelDisplayName(nn(labelsRecord[labelId]))}
              </div>
            ))}
          </div>
        )}
        <span className={cn(!read && "font-bold")}>{subject}</span>
        {lastMessageBody && (
          <span className="text-gray-500">
            {` - ${stripHtml(lastMessageBody)}`}
          </span>
        )}
      </div>
      <div
        className={cn(
          "ml-4 shrink-0 text-xs",
          (!read || snoozedOrScheduled) && "font-bold",
          snoozedOrScheduled && "text-orange-500",
        )}
      >
        {dateText}
      </div>
    </Link>
  );
};
