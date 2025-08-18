import { FC, memo, use, useCallback, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import _ from "lodash";
import { SecondarySidebarButton } from "../ui/secondary-sidebar-button";
import { getPageHref } from "../../utils/href";
import {
  getNestedLabelDisplayName,
  getNestedLabelParent,
  sortLabels,
} from "../../utils/labels";
import { Dropdown } from "../ui/dropdown";
import { DropdownOptions } from "../ui/dropdown-options";
import { DropdownOption } from "../ui/dropdown-option";
import { IconButton } from "../ui/icon-button";
import { ModalContext } from "../ui/modal";
import { RemoveLabelModal } from "../ui/remove-label-modal";
import { DropdownSeparator } from "../ui/dropdown-separator";
import { DropdownItem } from "../ui/dropdown-item";
import { isThreadUnread } from "../../utils/thread";
import {
  Label,
  LabelListVisibility,
  MessageListVisibility,
} from "@/lib/site-mock-backends/gmail/types";
import {
  useLabels,
  useLabelsByParentId,
  useOperations,
  useThreads,
} from "@/lib/site-mock-backends/gmail/selectors";
import iconMore from "@/app/(gated)/sites/gmail/assets/images/icon-more.png";
import { cn } from "@/lib/utils/classname";

type NestedLabelProps = { label: Label };

export const NestedLabel: FC<NestedLabelProps> = memo(function NestedLabel({
  label,
}) {
  const threads = useThreads(getPageHref(`label`, { labelSlug: label.name }));
  const labels = useLabels();
  const childLabels = useLabelsByParentId(label.id);
  const childLabelsSorted = useMemo(
    () => sortLabels(childLabels),
    [childLabels],
  );

  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const { openModal } = use(ModalContext);
  const { updateLabel } = useOperations();

  const isTopLevel = useMemo(
    () => getNestedLabelParent(labels, label) == null,
    [labels, label],
  );

  const updateLabelListVisibility = useCallback(
    (labelListVisibility: LabelListVisibility) => {
      updateLabel({
        labelId: label.id,
        updates: { labelListVisibility },
      });
    },
    [label.id, updateLabel],
  );
  const updateMessageListVisibility = useCallback(
    (messageListVisibility: MessageListVisibility) => {
      updateLabel({
        labelId: label.id,
        updates: { messageListVisibility },
      });
    },
    [label.id, updateLabel],
  );
  return (
    <>
      <Link
        className="group relative"
        href={getPageHref(`label`, {
          labelSlug: encodeURIComponent(label.name),
        })}
      >
        <SecondarySidebarButton
          icon="label-filled"
          label={getNestedLabelDisplayName(labels, label)}
          dropdownState={
            childLabelsSorted.length === 0
              ? undefined
              : isOpen
                ? "open"
                : "closed"
          }
          onDropdownClick={() => setIsOpen((prev) => !prev)}
          count={threads.filter(isThreadUnread).length}
          countClassName={cn(`group-hover:hidden`, isDropdownOpen && `hidden`)}
        />
        <Dropdown
          className={cn(
            "absolute top-0 right-0 hidden group-hover:block",
            isDropdownOpen && `block`,
          )}
          onOpenChange={setIsDropdownOpen}
          renderTrigger={({ onClick, isOpen }) => (
            <IconButton
              className="p-1.5"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onClick();
              }}
            >
              <Image src={iconMore} alt="More" />
            </IconButton>
          )}
        >
          <DropdownOptions className="w-[200px]">
            {isTopLevel && (
              <>
                <DropdownItem
                  className="font-semibold text-gray-500"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                  }}
                >
                  In label list
                </DropdownItem>
                <DropdownOption
                  checked={
                    label.labelListVisibility == null ||
                    label.labelListVisibility === `labelShow`
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    updateLabelListVisibility(`labelShow`);
                  }}
                >
                  Show
                </DropdownOption>
                <DropdownOption
                  checked={label.labelListVisibility === `labelShowIfUnread`}
                  onClick={(e) => {
                    e.preventDefault();
                    updateLabelListVisibility(`labelShowIfUnread`);
                  }}
                >
                  Show if unread
                </DropdownOption>
                <DropdownOption
                  checked={label.labelListVisibility === `labelHide`}
                  onClick={(e) => {
                    e.preventDefault();
                    updateLabelListVisibility(`labelHide`);
                  }}
                >
                  Hide
                </DropdownOption>

                <DropdownSeparator
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                  }}
                />
              </>
            )}

            <DropdownItem
              className="font-semibold text-gray-500"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
            >
              In message list
            </DropdownItem>
            <DropdownOption
              checked={
                label.messageListVisibility == null ||
                label.messageListVisibility === `show`
              }
              onClick={(e) => {
                e.preventDefault();
                updateMessageListVisibility(`show`);
              }}
            >
              Show
            </DropdownOption>
            <DropdownOption
              checked={label.messageListVisibility === `hide`}
              onClick={(e) => {
                e.preventDefault();
                updateMessageListVisibility(`hide`);
              }}
            >
              Hide
            </DropdownOption>

            <DropdownSeparator
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
              }}
            />

            <DropdownOption
              className="pl-[46px]"
              onClick={(e) => {
                e.preventDefault();
                openModal(<RemoveLabelModal labelId={label.id} />);
              }}
            >
              Remove label
            </DropdownOption>
          </DropdownOptions>
        </Dropdown>
      </Link>
      {isOpen && (
        <div className="pl-2">
          {childLabelsSorted.map((label) => (
            <NestedLabel key={label.id} label={label} />
          ))}
        </div>
      )}
    </>
  );
});
