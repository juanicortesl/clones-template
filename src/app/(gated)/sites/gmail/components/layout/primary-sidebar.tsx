import { FC, memo } from "react";
import { IconMenu } from "../icons/icon-menu";
import { PrimarySidebarButton } from "../ui/primary-sidebar-button";
import { IconButton } from "../ui/icon-button";
import { isThreadUnread } from "../../utils/thread";
import { getPageHref } from "../../utils/href";
import { useThreads } from "@/lib/site-mock-backends/gmail/selectors";

type PrimarySidebarProps = {
  onToggleSecondarySidebar: () => void;
};

export const PrimarySidebar: FC<PrimarySidebarProps> = memo(
  function PrimarySidebar({ onToggleSecondarySidebar }) {
    const inboxCount = useThreads(getPageHref(`inbox`)).filter(
      isThreadUnread,
    ).length;

    const badgeText =
      inboxCount === 0
        ? undefined
        : inboxCount > 99
          ? "99+"
          : inboxCount.toString();

    return (
      <div className="flex w-[68px] shrink-0 flex-col items-center gap-6 bg-[rgb(233,238,246)] py-2">
        <IconButton onClick={onToggleSecondarySidebar}>
          <IconMenu />
        </IconButton>

        <div className="flex flex-col gap-4">
          <PrimarySidebarButton
            icon="mail"
            label="Mail"
            active
            badge={badgeText}
          />
          <PrimarySidebarButton icon="chat" label="Chat" />
          <PrimarySidebarButton icon="camera" label="Meet" />
        </div>
      </div>
    );
  },
);
