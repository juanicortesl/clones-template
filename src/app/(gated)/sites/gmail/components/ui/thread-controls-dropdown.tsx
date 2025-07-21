import Image from "next/image";
import { FC, memo, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { IconMarkUnread } from "../icons/icon-mark-unread";
import { isThreadStarred, isThreadUnread } from "../../utils/thread";
import { getThreadListHref } from "../../utils/href";
import { getCurrentPageByPathname } from "../../utils/pages";
import { IconButton } from "./icon-button";
import { Dropdown } from "./dropdown";
import { DropdownOptions } from "./dropdown-options";
import { DropdownOption } from "./dropdown-option";
import iconMore from "@/app/(gated)/sites/gmail/assets/images/icon-more.png";
import iconStar from "@/app/(gated)/sites/gmail/assets/images/icon-star.png";
import iconStarFilled from "@/app/(gated)/sites/gmail/assets/images/icon-star-filled.png";
import iconMarkRead from "@/app/(gated)/sites/gmail/assets/images/icon-mark-read.png";
import { ThreadId } from "@/lib/site-mock-backends/gmail/types";
import {
  useOperations,
  useThreadsByIds,
} from "@/lib/site-mock-backends/gmail/selectors";

type ThreadControlsDropdownProps = {
  selectedThreadIds: ThreadId[];
  navigateToThreadList?: boolean;
  clearSelection?: () => void;
};

export const ThreadControlsDropdown: FC<ThreadControlsDropdownProps> = memo(
  function ThreadControlsDropdown({
    selectedThreadIds,
    navigateToThreadList = false,
    clearSelection,
  }) {
    const router = useRouter();
    const pathname = usePathname();
    const {
      markThreadsAsRead,
      markThreadsAsUnread,
      starThreads,
      unstarThreads,
    } = useOperations();

    const selectedThreads = useThreadsByIds(pathname, selectedThreadIds);

    const someSelectedThreadsRead = useMemo(
      () => selectedThreads.some((t) => !isThreadUnread(t)),
      [selectedThreads],
    );
    const someSelectedThreadsUnread = useMemo(
      () => selectedThreads.some((t) => isThreadUnread(t)),
      [selectedThreads],
    );

    const someSelectedThreadsStarred = useMemo(
      () => selectedThreads.some(isThreadStarred),
      [selectedThreads],
    );
    const someSelectedThreadsUnstarred = useMemo(
      () => selectedThreads.some((t) => !isThreadStarred(t)),
      [selectedThreads],
    );
    return (
      <Dropdown
        renderTrigger={({ onClick }) => (
          <IconButton onClick={onClick}>
            <Image src={iconMore} alt="More" />
          </IconButton>
        )}
      >
        <DropdownOptions className="w-[256px]">
          {someSelectedThreadsUnread && (
            <DropdownOption
              onClick={() => {
                markThreadsAsRead({ threadIds: selectedThreadIds });
                if (navigateToThreadList) {
                  router.push(getThreadListHref(pathname));
                }
              }}
            >
              <Image src={iconMarkRead} alt="Mark as read" />
              Mark as read
            </DropdownOption>
          )}
          {someSelectedThreadsRead && (
            <DropdownOption
              onClick={() => {
                markThreadsAsUnread({ threadIds: selectedThreadIds });
                if (navigateToThreadList) {
                  router.push(getThreadListHref(pathname));
                }
              }}
            >
              <IconMarkUnread />
              Mark as unread
            </DropdownOption>
          )}
          {someSelectedThreadsUnstarred && (
            <DropdownOption
              onClick={() => {
                starThreads({ threadIds: selectedThreadIds });
              }}
            >
              <Image src={iconStar} alt="Add star" />
              Add star
            </DropdownOption>
          )}
          {someSelectedThreadsStarred && (
            <DropdownOption
              onClick={() => {
                unstarThreads({ threadIds: selectedThreadIds });
              }}
            >
              <Image
                src={iconStarFilled}
                alt="Remove star"
                className="h-5 w-5"
              />
              Remove star
            </DropdownOption>
          )}
        </DropdownOptions>
      </Dropdown>
    );
  },
);
