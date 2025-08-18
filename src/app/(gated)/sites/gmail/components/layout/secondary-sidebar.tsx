import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FC, use, useState } from "react";
import {
  getCurrentCategoryByPathname,
  getPageDisplayName,
} from "../../utils/pages";
import { getPageHref } from "../../utils/href";
import { getCurrentPageByPathname } from "../../utils/pages";
import { ComposeButton } from "../ui/compose-button";
import { IconButton } from "../ui/icon-button";
import { SecondarySidebarButton } from "../ui/secondary-sidebar-button";
import { isThreadUnread } from "../../utils/thread";
import { ModalContext } from "../ui/modal";
import { CreateLabelModal } from "../ui/create-label-modal";
import { NestedLabels } from "./nested-labels";
import { cn } from "@/lib/utils/classname";
import { useThreads } from "@/lib/site-mock-backends/gmail/selectors";
import iconPlus from "@/app/(gated)/sites/gmail/assets/images/icon-plus.png";
import { safeExec } from "@/lib/utils/error";

type SecondarySidebarProps = {
  open: boolean;
  onNewMessage: () => void;
};

export const SecondarySidebar: FC<SecondarySidebarProps> = ({
  open,
  onNewMessage,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [categoriesDropdownOpen, setCategoriesDropdownOpen] = useState(false);

  const inboxCount = useThreads(getPageHref("inbox")).filter(
    isThreadUnread,
  ).length;
  const draftsCount = useThreads(getPageHref("drafts")).length;
  const scheduledCount = useThreads(getPageHref("scheduled")).length;
  const spamCount = useThreads(getPageHref("spam")).filter(
    isThreadUnread,
  ).length;
  const socialCount = useThreads(
    getPageHref("category", { labelSlug: "social" }),
  ).filter(isThreadUnread).length;
  const updatesCount = useThreads(
    getPageHref("category", { labelSlug: "updates" }),
  ).filter(isThreadUnread).length;
  const forumsCount = useThreads(
    getPageHref("category", { labelSlug: "forums" }),
  ).filter(isThreadUnread).length;
  const promotionsCount = useThreads(
    getPageHref("category", { labelSlug: "promotions" }),
  ).filter(isThreadUnread).length;

  const pathname = usePathname();
  const page = safeExec(() => getCurrentPageByPathname(pathname));
  const category = safeExec(() => getCurrentCategoryByPathname(pathname));

  const { openModal } = use(ModalContext);

  if (page instanceof Error) {
    return null;
  }

  const scheduledLink = (
    <Link href={getPageHref("scheduled")}>
      <SecondarySidebarButton
        icon="scheduled"
        label={getPageDisplayName("scheduled")}
        count={scheduledCount}
        active={page === "scheduled"}
      />
    </Link>
  );

  return (
    <div
      className={cn(
        "flex w-[256px] shrink-0 flex-col gap-4 px-4 transition-all",
        !open && `w-0 overflow-hidden p-0 opacity-0`,
      )}
    >
      <ComposeButton onClick={onNewMessage} />

      <div className="flex flex-col">
        <Link href={getPageHref("inbox")}>
          <SecondarySidebarButton
            icon="inbox"
            label={getPageDisplayName("inbox")}
            count={inboxCount}
            active={page === "inbox"}
          />
        </Link>
        <Link href={getPageHref("starred")}>
          <SecondarySidebarButton
            icon="star"
            label={getPageDisplayName("starred")}
            active={page === "starred"}
          />
        </Link>
        <Link href={getPageHref("snoozed")}>
          <SecondarySidebarButton
            icon="clock"
            label={getPageDisplayName("snoozed")}
            active={page === "snoozed"}
          />
        </Link>
        <Link href={getPageHref("sent")}>
          <SecondarySidebarButton
            icon="plane"
            label={getPageDisplayName("sent")}
            active={page === "sent"}
          />
        </Link>
        {scheduledCount > 0 && scheduledLink}
        <Link href={getPageHref("drafts")}>
          <SecondarySidebarButton
            icon="document"
            label={getPageDisplayName("drafts")}
            count={draftsCount}
            active={page === "drafts"}
          />
        </Link>
        <SecondarySidebarButton
          icon={isExpanded ? "chevron-up" : "chevron-down"}
          label={isExpanded ? "Less" : "More"}
          onClick={() => setIsExpanded((prev) => !prev)}
        />
        {isExpanded && (
          <>
            <Link href={getPageHref("imp")}>
              <SecondarySidebarButton
                icon="important"
                label={getPageDisplayName("imp")}
                active={page === "imp"}
              />
            </Link>
            {scheduledCount === 0 && scheduledLink}
            <Link href={getPageHref("all")}>
              <SecondarySidebarButton
                icon="all-mail"
                label={getPageDisplayName("all")}
                active={page === "all"}
              />
            </Link>
            <Link href={getPageHref("spam")}>
              <SecondarySidebarButton
                icon="spam"
                label={getPageDisplayName("spam")}
                count={spamCount}
                active={page === "spam"}
              />
            </Link>
            <Link href={getPageHref("trash")}>
              <SecondarySidebarButton
                icon="trash"
                label={getPageDisplayName("trash")}
                active={page === "trash"}
              />
            </Link>
            <SecondarySidebarButton
              icon="label"
              label="Categories"
              dropdownState={categoriesDropdownOpen ? "open" : "closed"}
              onClick={() => setCategoriesDropdownOpen((prev) => !prev)}
            />
            {categoriesDropdownOpen && (
              <div className="pl-2">
                <Link href={getPageHref("category", { labelSlug: "social" })}>
                  <SecondarySidebarButton
                    icon="social"
                    label="Social"
                    count={socialCount}
                    active={page === "category" && category === "social"}
                  />
                </Link>
                <Link href={getPageHref("category", { labelSlug: "updates" })}>
                  <SecondarySidebarButton
                    icon="updates"
                    label="Updates"
                    count={updatesCount}
                    active={page === "category" && category === "updates"}
                  />
                </Link>
                <Link href={getPageHref("category", { labelSlug: "forums" })}>
                  <SecondarySidebarButton
                    icon="forums"
                    label="Forums"
                    count={forumsCount}
                    active={page === "category" && category === "forums"}
                  />
                </Link>
                <Link
                  href={getPageHref("category", { labelSlug: "promotions" })}
                >
                  <SecondarySidebarButton
                    icon="promotions"
                    label="Promotions"
                    count={promotionsCount}
                    active={page === "category" && category === "promotions"}
                  />
                </Link>
              </div>
            )}
            {/* <SecondarySidebarButton icon="gear" label="Manage labels" /> */}
            <SecondarySidebarButton
              icon="plus"
              label="Create new label"
              onClick={() => openModal(<CreateLabelModal />)}
            />
          </>
        )}
      </div>

      <div className="flex flex-col">
        <div className="flex items-center justify-between pl-2 text-lg">
          Labels
          <IconButton onClick={() => openModal(<CreateLabelModal />)}>
            <Image className="h-[18px] w-[18px]" src={iconPlus} alt="Plus" />
          </IconButton>
        </div>

        <NestedLabels />
      </div>
    </div>
  );
};
