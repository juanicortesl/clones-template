"use client";

import { formatDistanceStrict } from "date-fns";
import Image from "next/image";
import { FC, Ref, useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RespondThread } from "../compose/respond-thread";
import { Avatar } from "../ui/avatar";
import { DetailsDropdown } from "../ui/details-dropdown";
import { IconButton } from "../ui/icon-button";
import { Checkbox } from "../ui/checkbox";
import { getThreadListHref } from "../../utils/href";
import { Button } from "../ui/button";
import { ThreadListHeader } from "./thread-list-header";
import { MessageId, ThreadId } from "@/lib/site-mock-backends/gmail/types";
import {
  useSelf,
  useUser,
  useUsersByEmails,
  useMessage,
  useReplyDraft,
  useOperations,
  useThread,
} from "@/lib/site-mock-backends/gmail/selectors";
import {
  isMessageDraft,
  isMessageStarred,
  getMessageHeaderData,
  getDefaultReplyTo,
  getMessageBodyDecoded,
  getMessageDate,
} from "@/app/(gated)/sites/gmail/utils/message";
import iconReply from "@/app/(gated)/sites/gmail/assets/images/icon-reply.png";
import iconForward from "@/app/(gated)/sites/gmail/assets/images/icon-forward.png";
import { cn } from "@/lib/utils/classname";
import { formatDate, mockNowDate } from "@/lib/site-utils/time";
import iconScheduled from "@/app/(gated)/sites/gmail/assets/images/icon-scheduled.png";
import { getUpdateSearchParamLink } from "@/lib/utils/url";
import { stripHtml } from "@/lib/utils/html";

type MessageProps = {
  threadId: ThreadId;
  messageId: MessageId;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

export const Message: FC<MessageProps> = ({
  threadId,
  messageId,
  ref,
  className,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const self = useSelf();
  const thread = useThread(pathname, threadId);
  const message = useMessage(messageId);
  const headerData = getMessageHeaderData(message);
  const { from = "", to = [], cc = [], subject = "" } = headerData;
  const body = getMessageBodyDecoded(message);
  const draftMessage = useReplyDraft(messageId);

  const { createDraft, unscheduleMessage, toggleStarMessage } = useOperations();

  const fromUser = useUser(from);
  const toUsers = useUsersByEmails([...to, ...cc]);

  const nonDraftMessages =
    thread?.messages.filter((m) => !isMessageDraft(m)) ?? [];
  const isLastMessage = nonDraftMessages.at(-1)?.id === messageId;

  const [collapsed, setCollapsed] = useState(
    !isMessageDraft(message) && !isLastMessage,
  );
  const toggleCollapsed = useCallback(() => {
    if (isLastMessage) {
      return;
    }
    setCollapsed((prev) => !prev);
  }, [isLastMessage]);

  const date = getMessageDate(message);

  return (
    <div ref={ref} className={cn("flex flex-col gap-2", className)}>
      <div
        className={cn(
          `flex items-center justify-between`,
          !isLastMessage && `cursor-pointer`,
        )}
        onClick={toggleCollapsed}
      >
        <div className="flex min-w-0 gap-4">
          <Avatar src={fromUser?.avatar} className="shrink-0" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex items-center gap-1">
              {fromUser?.name && (
                <span className="text-sm font-medium">{fromUser.name}</span>
              )}
              {!collapsed && (
                <span className="text-xs text-gray-500">&lt;{from}&gt;</span>
              )}
            </div>
            <div className="flex items-center gap-0.5 text-xs text-gray-500">
              {!collapsed ? (
                <>
                  to {toUsers.map((user) => user.name || user.email).join(`, `)}
                  <DetailsDropdown message={message} />
                </>
              ) : (
                <span className="truncate">
                  {stripHtml(getMessageBodyDecoded(message))}
                </span>
              )}
            </div>
          </div>
          {/* <div className="ml-2 rounded-xl text-[14px] font-medium leading-[20px] text-[rgb(26,115,232)]">
              Unsubscribe
            </div> */}
        </div>

        <div className="flex shrink-0 items-center">
          <div className="mr-4 text-xs text-gray-500">
            {formatDate(date, "h:mm a")} (
            {formatDistanceStrict(date, mockNowDate(), {
              addSuffix: true,
            })}
            )
          </div>
          <Checkbox
            style="star"
            active={isMessageStarred(message)}
            onClick={(e) => {
              e.stopPropagation();
              toggleStarMessage({ messageId: message.id });
            }}
          />
          {!collapsed && (
            <>
              {!isMessageDraft(message) && !message.scheduled && (
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    createDraft({
                      inReplyToMessageId: messageId,
                      to: [from],
                      subject: `Re: ${subject}`,
                    });
                  }}
                >
                  <Image src={iconReply} alt="Reply" />
                </IconButton>
              )}
              {/* <IconButton onClick={(e) => e.stopPropagation()}>
                <Image src={iconMore} alt="More" />
              </IconButton> */}
            </>
          )}
        </div>
      </div>

      {!collapsed && (
        <>
          {message.scheduled && (
            <ThreadListHeader className={cn("ml-14 h-10 justify-between")}>
              <div className="flex items-center gap-4 text-xs">
                <Image
                  src={iconScheduled}
                  alt="Scheduled"
                  className="h-6 w-6"
                />
                Send scheduled for{" "}
                {formatDate(getMessageDate(message), "EEE, h:mm a")}
              </div>
              <Button
                variant="ghost-primary"
                shape="rectangle"
                onClick={() => {
                  unscheduleMessage({ messageId: message.id });
                  if (
                    thread?.messages.filter(
                      (m) => m.id !== message.id && !isMessageDraft(m),
                    ).length === 0
                  ) {
                    router.push(
                      getThreadListHref(pathname) +
                        getUpdateSearchParamLink(
                          searchParams,
                          `compose`,
                          message.id,
                        ),
                    );
                  }
                }}
              >
                Cancel send
              </Button>
            </ThreadListHeader>
          )}
          <div
            className={cn(
              `pl-14 text-[13px] whitespace-pre-wrap`,
              `font-[arial,sans-serif]`, // Default font family
              `text-[13px]`, // Default font size
              `bg-[rgb(255,255,255)] text-[rgb(0,0,0)]`, // Default font colors
              `[&_a]:text-[rgb(11,87,208)] [&_a]:underline`, // Links
              `[&_blockquote]:ml-[0.8ex] [&_blockquote]:border-l [&_blockquote]:border-l-[rgb(204,204,204)] [&_blockquote]:pl-[1ex]`, // Blockquote
              `[&_ol]:list-decimal [&_ol,ul]:my-[1em] [&_ol,ul]:pl-[40px] [&_ul]:list-disc`, // Lists
            )}
            dangerouslySetInnerHTML={{ __html: body }}
          />

          {draftMessage ? (
            <RespondThread messageId={draftMessage.id} />
          ) : isLastMessage && !message.scheduled ? (
            <div className="mt-8 mr-4 ml-14 flex items-center gap-2">
              <Button
                variant="outline"
                className="h-9 pr-5 pl-4"
                onClick={() => {
                  createDraft({
                    inReplyToMessageId: messageId,
                    to: getDefaultReplyTo(message, self),
                    subject: `Re: ${subject}`,
                  });
                }}
              >
                <Image src={iconReply} alt="Reply" />
                Reply
              </Button>
              <Button
                variant="outline"
                className="h-9 pr-5 pl-4"
                onClick={() => {
                  createDraft({
                    inReplyToMessageId: messageId,
                    subject: `Fwd: ${subject}`,
                  });
                }}
              >
                <Image src={iconForward} alt="Forward" />
                Forward
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};
