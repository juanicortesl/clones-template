"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FC, useEffect, memo, useMemo } from "react";
import _ from "lodash";
import {
  getThreadListHref,
  getThreadHref,
  getPageHrefForLabel,
} from "../../utils/href";
import { IconButton } from "../ui/icon-button";
import { ThreadControls } from "../ui/thread-controls";
import { Pagination } from "../ui/pagination";
import { getLabelDisplayName } from "../../utils/labels";
import iconClose from "../../assets/images/icon-close.png";
import { Message } from "./message";
import {
  locationLabelIdSet,
  ThreadId,
} from "@/lib/site-mock-backends/gmail/types";
import {
  useLabelsRecord,
  useOperations,
  useThread,
  useThreads,
} from "@/lib/site-mock-backends/gmail/selectors";
import {
  isMessageDraft,
  getMessageHeaderData,
  getMessageDate,
} from "@/app/(gated)/sites/gmail/utils/message";
import iconArrowLeft from "@/app/(gated)/sites/gmail/assets/images/icon-arrow-left.png";
import { cn } from "@/lib/utils/classname";
import { nn } from "@/lib/utils/types";

type ThreadProps = {
  threadId: ThreadId;
};

export const Thread: FC<ThreadProps> = memo(function Thread({ threadId }) {
  const pathname = usePathname();
  const router = useRouter();
  const { markThreadsAsRead, toggleLabelForThreads } = useOperations();

  useEffect(() => {
    markThreadsAsRead({ threadIds: [threadId] });
  }, [threadId, markThreadsAsRead]);

  const thread = useThread(pathname, threadId);
  const threadsOnPage = useThreads(pathname);
  const threadIndex = useMemo(
    () => threadsOnPage.findIndex((t) => t.id === threadId),
    [threadsOnPage, threadId],
  );

  const goToPreviousThread = useMemo(() => {
    if (threadIndex <= 0) {
      return undefined;
    }
    return () => {
      router.push(getThreadHref(pathname, threadsOnPage[threadIndex - 1]!.id));
    };
  }, [pathname, router, threadIndex, threadsOnPage]);
  const goToNextThread = useMemo(() => {
    if (threadIndex >= threadsOnPage.length - 1) {
      return undefined;
    }
    return () => {
      router.push(getThreadHref(pathname, threadsOnPage[threadIndex + 1]!.id));
    };
  }, [pathname, router, threadIndex, threadsOnPage]);

  const messages = useMemo(
    () =>
      _.sortBy(thread?.messages.filter((m) => !isMessageDraft(m)) ?? [], (m) =>
        getMessageDate(m).valueOf(),
      ),
    [thread],
  );

  const threadLabelIds = useMemo(
    () => _.uniq(thread?.messages.flatMap((m) => m.labelIds) ?? []),
    [thread],
  );
  const labelsRecord = useLabelsRecord();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between py-1 pr-4 pl-2">
        <div className="flex items-center gap-2">
          <Link href={getThreadListHref(pathname)}>
            <IconButton className="mr-2">
              <Image src={iconArrowLeft} alt="Back" />
            </IconButton>
          </Link>

          <ThreadControls selectedThreadIds={[threadId]} navigateToThreadList />
        </div>

        <Pagination
          text={`${threadIndex + 1} of ${threadsOnPage.length}`}
          onPrev={goToPreviousThread}
          onNext={goToNextThread}
        />
      </div>

      <div className="flex flex-col gap-6 px-4">
        <div className="flex items-center justify-between pl-14">
          <div className="flex items-center gap-3 text-[22px]">
            {messages[0] != null
              ? getMessageHeaderData(messages[0]).subject
              : ""}
            <div className="flex items-center gap-1.5">
              {threadLabelIds.map((labelId) => {
                const label = nn(labelsRecord[labelId]);
                if (!locationLabelIdSet.has(labelId) && label.type !== "user") {
                  return null;
                }

                return (
                  <div
                    key={labelId}
                    className="flex rounded bg-gray-200 text-xs"
                  >
                    <Link
                      href={getPageHrefForLabel(label)}
                      className="flex items-center rounded-l py-[1px] pr-0.5 pl-1 hover:bg-gray-600 hover:text-white"
                    >
                      {getLabelDisplayName(label)}
                    </Link>
                    <div
                      onClick={() => {
                        toggleLabelForThreads({
                          threadIds: [threadId],
                          labelId,
                        });
                      }}
                      className="flex cursor-pointer items-center rounded-r py-[1px] pr-1 pl-0.5 hover:bg-gray-600 hover:text-white"
                    >
                      <Image
                        className="h-2.5 w-2.5"
                        src={iconClose}
                        alt="Remove label"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex items-center">
            {/* <IconButton>
              <IconPrint />
            </IconButton>
            <IconButton>
              <IconNewWindow />
            </IconButton> */}
          </div>
        </div>

        {messages.map((message, i) => (
          <Message
            key={message.id}
            className={cn(i > 0 && `border-t border-gray-200 pt-6`)}
            threadId={threadId}
            messageId={message.id}
          />
        ))}
      </div>
    </div>
  );
});
