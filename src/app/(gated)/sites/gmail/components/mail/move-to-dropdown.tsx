import Image from "next/image";
import { FC, memo, use, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import _ from "lodash";
import { Dropdown } from "../ui/dropdown";
import { DropdownOptions } from "../ui/dropdown-options";
import { DropdownOption } from "../ui/dropdown-option";
import { IconButton } from "../ui/icon-button";
import { DropdownItem } from "../ui/dropdown-item";
import { getCurrentPageByPathname } from "../../utils/pages";
import { DropdownSeparator } from "../ui/dropdown-separator";
import { Input } from "../ui/input";
import { IconSearch } from "../icons/icon-search";
import { getLabelDisplayName, sortLabels } from "../../utils/labels";
import { CreateLabelModal } from "../ui/create-label-modal";
import { ModalContext } from "../ui/modal";
import {
  useLabels,
  useOperations,
} from "@/lib/site-mock-backends/gmail/selectors";
import {
  categoryLabelIdSet,
  INBOX,
  locationLabelIdSet,
  SPAM,
  ThreadId,
  TRASH,
} from "@/lib/site-mock-backends/gmail/types";
import iconMoveTo from "@/app/(gated)/sites/gmail/assets/images/icon-move-to.png";

type MoveToDropdownProps = {
  selectedThreadIds: ThreadId[];
  clearSelection?: () => void;
};

export const MoveToDropdown: FC<MoveToDropdownProps> = memo(
  function MoveToDropdown({ selectedThreadIds, clearSelection }) {
    const pathname = usePathname();
    const { openModal } = use(ModalContext);
    const currentPage = getCurrentPageByPathname(pathname);
    const { moveThreadsToLabel } = useOperations();
    const labels = useLabels();

    const searchInputRef = useRef<HTMLInputElement>(null);
    const [searchTerm, setSearchTerm] = useState("");

    const { userAndCategoryLabels, locationLabels } = useMemo(() => {
      const filteredLabels = labels
        .filter((label) =>
          label.name.toLowerCase().includes(searchTerm.toLowerCase()),
        )
        .filter((l) => {
          if (currentPage === `inbox`) {
            return l.id !== INBOX;
          }
          if (currentPage === `spam`) {
            return l.id !== SPAM;
          }
          if (currentPage === `trash`) {
            return l.id !== TRASH;
          }
          return true;
        });

      return {
        userAndCategoryLabels: sortLabels(
          filteredLabels.filter(
            (l) => l.type === `user` || categoryLabelIdSet.has(l.id),
          ),
        ),
        locationLabels: filteredLabels.filter((l) =>
          locationLabelIdSet.has(l.id),
        ),
      };
    }, [labels, searchTerm, currentPage]);

    return (
      <Dropdown
        onOpenChange={(isOpen) => {
          if (isOpen) {
            searchInputRef.current?.focus();
          }
        }}
        renderTrigger={({ onClick }) => (
          <IconButton onClick={onClick}>
            <Image src={iconMoveTo} alt="Move to" />
          </IconButton>
        )}
      >
        <DropdownOptions className="w-[200px]">
          <DropdownItem
            className="flex-col items-start text-sm"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            Move to:
            <div className="relative flex w-full items-center">
              <Input
                ref={searchInputRef}
                variant="underline"
                className="w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <IconSearch className="absolute right-0 h-5 w-5" />
            </div>
          </DropdownItem>

          {userAndCategoryLabels.map((label) => (
            <DropdownOption
              key={label.id}
              className="pl-12"
              onClick={() => {
                moveThreadsToLabel({
                  threadIds: selectedThreadIds,
                  pathname,
                  labelId: label.id,
                });
              }}
            >
              {getLabelDisplayName(label)}
            </DropdownOption>
          ))}

          {locationLabels.length > 0 && (
            <>
              <DropdownSeparator />

              {locationLabels.map((label) => (
                <DropdownOption
                  key={label.id}
                  className="pl-12"
                  onClick={() => {
                    moveThreadsToLabel({
                      threadIds: selectedThreadIds,
                      pathname,
                      labelId: label.id,
                    });
                  }}
                >
                  {getLabelDisplayName(label)}
                </DropdownOption>
              ))}
            </>
          )}

          <DropdownSeparator />

          <DropdownOption
            className="pl-12"
            onClick={() => openModal(<CreateLabelModal />)}
          >
            Create new
          </DropdownOption>
        </DropdownOptions>
      </Dropdown>
    );
  },
);
