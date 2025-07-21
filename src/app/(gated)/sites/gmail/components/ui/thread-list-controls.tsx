import { FC, memo } from "react";
import Image from "next/image";
import { IconButton } from "./icon-button";
import { DropdownOptions } from "./dropdown-options";
import { Dropdown } from "./dropdown";
import { DropdownOption } from "./dropdown-option";
import { DropdownSeparator } from "./dropdown-separator";
import { DropdownItem } from "./dropdown-item";
import iconMarkRead from "@/app/(gated)/sites/gmail/assets/images/icon-mark-read.png";
import iconMore from "@/app/(gated)/sites/gmail/assets/images/icon-more.png";
import iconRefresh from "@/app/(gated)/sites/gmail/assets/images/icon-refresh.png";
import { useOperations } from "@/lib/site-mock-backends/gmail/selectors";
import { Thread } from "@/lib/site-mock-backends/gmail/types";

type ThreadListControlsProps = {
  threadsOnPage: Thread[];
};

export const ThreadListControls: FC<ThreadListControlsProps> = memo(
  function ThreadListControls({ threadsOnPage }) {
    const { markThreadsAsRead } = useOperations();
    return (
      <>
        <IconButton>
          <Image src={iconRefresh} alt="Refresh" />
        </IconButton>

        <Dropdown
          renderTrigger={({ onClick }) => (
            <IconButton onClick={onClick}>
              <Image src={iconMore} alt="More" />
            </IconButton>
          )}
        >
          <DropdownOptions className="w-[256px]">
            <DropdownOption
              onClick={() => {
                markThreadsAsRead({
                  threadIds: threadsOnPage.map((t) => t.id),
                });
              }}
            >
              <Image src={iconMarkRead} alt="Mark as read" />
              Mark all as read
            </DropdownOption>
            <DropdownSeparator />
            <DropdownItem className="text-gray-500 italic">
              <div className="h-[18px] w-[18px]" />
              Select messages to see more actions
            </DropdownItem>
          </DropdownOptions>
        </Dropdown>
      </>
    );
  },
);
