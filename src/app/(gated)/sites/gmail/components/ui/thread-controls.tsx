import Image from "next/image";
import { FC, memo, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { IconMarkUnread } from "../icons/icon-mark-unread";
import { getThreadListHref } from "../../utils/href";
import { isThreadUnread } from "../../utils/thread";
import { SnoozeDropdown } from "../mail/snooze-dropdown";
import { getCurrentPageByPathname } from "../../utils/pages";
import { MoveToDropdown } from "../mail/move-to-dropdown";
import { LabelAsDropdown } from "../mail/label-as-dropdown";
import { IconButton } from "./icon-button";
import { ThreadControlsDropdown } from "./thread-controls-dropdown";
import { ThreadControlsDivider } from "./thread-controls-divider";
import { Button } from "./button";
import iconArchive from "@/app/(gated)/sites/gmail/assets/images/icon-archive.png";
import iconSpam from "@/app/(gated)/sites/gmail/assets/images/icon-spam.png";
import iconTrash from "@/app/(gated)/sites/gmail/assets/images/icon-trash.png";
import { ThreadId } from "@/lib/site-mock-backends/gmail/types";
import {
  useOperations,
  useThreadsByIds,
} from "@/lib/site-mock-backends/gmail/selectors";
import iconMarkRead from "@/app/(gated)/sites/gmail/assets/images/icon-mark-read.png";

type ThreadControlsProps = {
  selectedThreadIds: ThreadId[];
  navigateToThreadList?: boolean;
  clearSelection?: () => void;
};

export const ThreadControls: FC<ThreadControlsProps> = memo(
  function ThreadControls({
    selectedThreadIds,
    navigateToThreadList = false,
    clearSelection,
  }) {
    const {
      archiveThreads,
      trashThreads,
      markThreadsAsSpam,
      markThreadsAsRead,
      markThreadsAsUnread,
      deleteDraftsInThreads,
      unscheduleMessagesInThreads,
      deleteThreads,
      unmarkThreadsAsSpam,
    } = useOperations();
    const pathname = usePathname();
    const currentPage = getCurrentPageByPathname(pathname);
    const router = useRouter();

    const selectedThreads = useThreadsByIds(pathname, selectedThreadIds);

    const allSelectedThreadsRead = useMemo(
      () => selectedThreads.every((t) => !isThreadUnread(t)),
      [selectedThreads],
    );

    return (
      <>
        {currentPage === `drafts` ? (
          <Button
            variant="ghost"
            shape="rectangle"
            className="text-[15px] text-gray-600 hover:bg-gray-100"
            onClick={() => {
              deleteDraftsInThreads({ threadIds: selectedThreadIds });
              clearSelection?.();
              if (navigateToThreadList) {
                router.push(getThreadListHref(pathname));
              }
            }}
          >
            Discard drafts
          </Button>
        ) : currentPage === `scheduled` ? (
          <Button
            variant="ghost"
            shape="rectangle"
            className="text-[15px] text-gray-600 hover:bg-gray-100"
            onClick={() => {
              unscheduleMessagesInThreads({ threadIds: selectedThreadIds });
              clearSelection?.();
              if (navigateToThreadList) {
                router.push(getThreadListHref(pathname));
              }
            }}
          >
            Cancel send
          </Button>
        ) : currentPage === `spam` ? (
          <>
            <Button
              variant="ghost"
              shape="rectangle"
              className="text-[15px] text-gray-600 hover:bg-gray-100"
              onClick={() => {
                deleteThreads({ threadIds: selectedThreadIds });
                clearSelection?.();
                if (navigateToThreadList) {
                  router.push(getThreadListHref(pathname));
                }
              }}
            >
              Delete forever
            </Button>

            <ThreadControlsDivider />

            <Button
              variant="ghost"
              shape="rectangle"
              className="text-[15px] text-gray-600 hover:bg-gray-100"
              onClick={() => {
                unmarkThreadsAsSpam({ threadIds: selectedThreadIds });
                clearSelection?.();
                if (navigateToThreadList) {
                  router.push(getThreadListHref(pathname));
                }
              }}
            >
              Not spam
            </Button>
          </>
        ) : currentPage === `trash` ? (
          <>
            <Button
              variant="ghost"
              shape="rectangle"
              className="text-[15px] text-gray-600 hover:bg-gray-100"
              onClick={() => {
                deleteThreads({ threadIds: selectedThreadIds });
                clearSelection?.();
                if (navigateToThreadList) {
                  router.push(getThreadListHref(pathname));
                }
              }}
            >
              Delete forever
            </Button>

            <ThreadControlsDivider />

            <IconButton
              onClick={() => {
                markThreadsAsSpam({ threadIds: selectedThreadIds });
                clearSelection?.();
                if (navigateToThreadList) {
                  router.push(getThreadListHref(pathname));
                }
              }}
            >
              <Image src={iconSpam} alt="Spam" />
            </IconButton>
          </>
        ) : (
          <>
            <IconButton
              onClick={() => {
                archiveThreads({ threadIds: selectedThreadIds });
                clearSelection?.();
                if (navigateToThreadList) {
                  router.push(getThreadListHref(pathname));
                }
              }}
            >
              <Image src={iconArchive} alt="Archive" />
            </IconButton>
            <IconButton
              onClick={() => {
                markThreadsAsSpam({ threadIds: selectedThreadIds });
                clearSelection?.();
                if (navigateToThreadList) {
                  router.push(getThreadListHref(pathname));
                }
              }}
            >
              <Image src={iconSpam} alt="Spam" />
            </IconButton>
            <IconButton
              onClick={() => {
                trashThreads({ threadIds: selectedThreadIds });
                clearSelection?.();
                if (navigateToThreadList) {
                  router.push(getThreadListHref(pathname));
                }
              }}
            >
              <Image src={iconTrash} alt="Trash" />
            </IconButton>
          </>
        )}

        <ThreadControlsDivider />

        <IconButton
          onClick={() => {
            if (allSelectedThreadsRead) {
              markThreadsAsUnread({ threadIds: selectedThreadIds });
            } else {
              markThreadsAsRead({ threadIds: selectedThreadIds });
            }
            if (navigateToThreadList) {
              router.push(getThreadListHref(pathname));
            }
          }}
        >
          {allSelectedThreadsRead ? (
            <IconMarkUnread />
          ) : (
            <Image src={iconMarkRead} alt="Mark as read" />
          )}
        </IconButton>
        <SnoozeDropdown
          selectedThreadIds={selectedThreadIds}
          clearSelection={clearSelection}
        />
        {/* <IconButton>
          <Image src={iconAddTask} alt="Add task" />
        </IconButton> */}

        <ThreadControlsDivider />

        <MoveToDropdown
          selectedThreadIds={selectedThreadIds}
          clearSelection={clearSelection}
        />
        <LabelAsDropdown
          selectedThreadIds={selectedThreadIds}
          clearSelection={clearSelection}
        />

        <ThreadControlsDropdown
          selectedThreadIds={selectedThreadIds}
          navigateToThreadList={navigateToThreadList}
          clearSelection={clearSelection}
        />
      </>
    );
  },
);
