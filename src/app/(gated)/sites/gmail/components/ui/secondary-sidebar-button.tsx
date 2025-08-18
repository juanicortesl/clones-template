import { FC, memo } from "react";
import Image, { StaticImageData } from "next/image";
import _ from "lodash";
import iconInbox from "@/app/(gated)/sites/gmail/assets/images/icon-inbox.png";
import iconStar from "@/app/(gated)/sites/gmail/assets/images/icon-star.png";
import iconClock from "@/app/(gated)/sites/gmail/assets/images/icon-clock.png";
import iconPlane from "@/app/(gated)/sites/gmail/assets/images/icon-plane.png";
import iconDocument from "@/app/(gated)/sites/gmail/assets/images/icon-document.png";
import iconChevronDown from "@/app/(gated)/sites/gmail/assets/images/icon-chevron-down.png";
import iconChevronUp from "@/app/(gated)/sites/gmail/assets/images/icon-chevron-up.png";
import iconImportant from "@/app/(gated)/sites/gmail/assets/images/icon-important.png";
import iconScheduled from "@/app/(gated)/sites/gmail/assets/images/icon-scheduled.png";
import iconAllMail from "@/app/(gated)/sites/gmail/assets/images/icon-all-mail.png";
import iconSpam from "@/app/(gated)/sites/gmail/assets/images/icon-spam.png";
import iconTrash from "@/app/(gated)/sites/gmail/assets/images/icon-trash.png";
import iconSocial from "@/app/(gated)/sites/gmail/assets/images/icon-social.png";
import iconUpdates from "@/app/(gated)/sites/gmail/assets/images/icon-updates.png";
import iconForums from "@/app/(gated)/sites/gmail/assets/images/icon-forums.png";
import iconPromotions from "@/app/(gated)/sites/gmail/assets/images/icon-promotions.png";
import iconLabel from "@/app/(gated)/sites/gmail/assets/images/icon-label.png";
import iconLabelFilled from "@/app/(gated)/sites/gmail/assets/images/icon-label-filled.png";
import iconGear from "@/app/(gated)/sites/gmail/assets/images/icon-gear.png";
import iconPlus from "@/app/(gated)/sites/gmail/assets/images/icon-plus.png";
import iconDropdown from "@/app/(gated)/sites/gmail/assets/images/icon-dropdown.png";
import iconDropdownRight from "@/app/(gated)/sites/gmail/assets/images/icon-dropdown-right.png";
import { cn } from "@/lib/utils/classname";

type SecondarySidebarButtonProps = {
  icon: Icon;
  label: string;
  count?: number;
  active?: boolean;
  onClick?: () => void;
  onDropdownClick?: () => void;
  dropdownState?: `open` | `closed`;
  countClassName?: string;
};

export const SecondarySidebarButton: FC<SecondarySidebarButtonProps> = memo(
  function SecondarySidebarButton({
    icon,
    label,
    count,
    active,
    onClick,
    onDropdownClick,
    dropdownState,
    countClassName,
  }) {
    return (
      <div
        className={cn(
          "relative flex cursor-pointer items-center justify-between rounded-2xl py-1.5 pr-3 pl-4 hover:bg-gray-200",
          active && "bg-[#d3e3fd] font-bold",
        )}
        onClick={onClick}
      >
        {dropdownState && (
          <button
            className="absolute left-0 cursor-pointer"
            onClick={
              onDropdownClick != null
                ? (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDropdownClick();
                  }
                : undefined
            }
          >
            <Image
              src={dropdownState === "open" ? iconDropdown : iconDropdownRight}
              className="h-5 w-5"
              alt={
                dropdownState === "open" ? "Dropdown open" : "Dropdown closed"
              }
            />
          </button>
        )}
        <div className="flex items-center gap-4 text-sm">
          <Image src={getIconSrc(icon)} className="h-5 w-5" alt={label} />
          {label}
        </div>

        {!!count && (
          <div className={cn("text-xs", countClassName)}>{count}</div>
        )}
      </div>
    );
  },
);

type Icon =
  | `inbox`
  | `star`
  | `clock`
  | `plane`
  | `document`
  | `chevron-down`
  | `chevron-up`
  | `important`
  | `scheduled`
  | `all-mail`
  | `spam`
  | `trash`
  | `social`
  | `updates`
  | `forums`
  | `promotions`
  | `label`
  | `label-filled`
  | `gear`
  | `plus`;

function getIconSrc(icon: Icon): StaticImageData {
  switch (icon) {
    case "inbox":
      return iconInbox;
    case "star":
      return iconStar;
    case "clock":
      return iconClock;
    case "plane":
      return iconPlane;
    case "document":
      return iconDocument;
    case "chevron-down":
      return iconChevronDown;
    case "chevron-up":
      return iconChevronUp;
    case "important":
      return iconImportant;
    case "scheduled":
      return iconScheduled;
    case "all-mail":
      return iconAllMail;
    case "spam":
      return iconSpam;
    case "trash":
      return iconTrash;
    case "social":
      return iconSocial;
    case "updates":
      return iconUpdates;
    case "forums":
      return iconForums;
    case "promotions":
      return iconPromotions;
    case "label":
      return iconLabel;
    case "label-filled":
      return iconLabelFilled;
    case "gear":
      return iconGear;
    case "plus":
      return iconPlus;
    default:
      throw new Error(`Unknown icon: ${icon}`);
  }
}
