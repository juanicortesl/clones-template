import _ from "lodash";
import Image from "next/image";
import { FC, memo, use, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { IconSearch } from "../icons/icon-search";
import { Dropdown } from "../ui/dropdown";
import { DropdownItem } from "../ui/dropdown-item";
import { DropdownOption } from "../ui/dropdown-option";
import { DropdownOptions } from "../ui/dropdown-options";
import { IconButton } from "../ui/icon-button";
import { Input } from "../ui/input";
import { isThreadLabel } from "../../utils/thread";
import { getLabelDisplayName, sortLabels } from "../../utils/labels";
import { DropdownSeparator } from "../ui/dropdown-separator";
import { CreateLabelModal } from "../ui/create-label-modal";
import { ModalContext } from "../ui/modal";
import {
  categoryLabelIdSet,
  ThreadId,
} from "@/lib/site-mock-backends/gmail/types";
import {
  useLabels,
  useOperations,
  useThreadsByIds,
} from "@/lib/site-mock-backends/gmail/selectors";
import iconLabel from "@/app/(gated)/sites/gmail/assets/images/icon-label.png";
import iconCheckbox from "@/app/(gated)/sites/gmail/assets/images/icon-checkbox.png";
import iconCheckboxPartial from "@/app/(gated)/sites/gmail/assets/images/icon-checkbox-partial.png";
import iconCheckboxChecked from "@/app/(gated)/sites/gmail/assets/images/icon-checkbox-checked.png";

type LabelAsDropdownProps = {
  selectedThreadIds: ThreadId[];
  clearSelection?: () => void;
};

export const LabelAsDropdown: FC<LabelAsDropdownProps> = memo(
  function LabelAsDropdown({ selectedThreadIds, clearSelection }) {
    const pathname = usePathname();
    const { openModal } = use(ModalContext);
    const { toggleLabelForThreads } = useOperations();
    const labels = useLabels();
    const selectedThreads = useThreadsByIds(pathname, selectedThreadIds);

    const searchInputRef = useRef<HTMLInputElement>(null);
    const [searchTerm, setSearchTerm] = useState("");

    const filteredLabels = useMemo(() => {
      const prefilteredLabels = labels
        .filter((l) => l.type === `user` || categoryLabelIdSet.has(l.id))
        .filter((l) => l.name.toLowerCase().includes(searchTerm.toLowerCase()));

      return [
        ...sortLabels(
          prefilteredLabels.filter((l) =>
            selectedThreads.every((t) => isThreadLabel(t, l.id)),
          ),
        ),
        ...sortLabels(
          prefilteredLabels.filter(
            (l) => !selectedThreads.every((t) => isThreadLabel(t, l.id)),
          ),
        ),
      ];
    }, [labels, searchTerm, selectedThreads]);

    return (
      <Dropdown
        onOpenChange={(isOpen) => {
          if (isOpen) {
            searchInputRef.current?.focus();
          }
        }}
        renderTrigger={({ onClick }) => (
          <IconButton onClick={onClick}>
            <Image src={iconLabel} alt="Label as" />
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
            Label as:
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

          {filteredLabels.map((label) => (
            <DropdownOption
              key={label.id}
              className="gap-2 pl-6"
              onClick={() => {
                toggleLabelForThreads({
                  threadIds: selectedThreadIds,
                  labelId: label.id,
                });
              }}
            >
              <Image
                className="h-5 w-5"
                src={
                  selectedThreads.every((t) => isThreadLabel(t, label.id))
                    ? iconCheckboxChecked
                    : iconCheckbox
                }
                alt="Checkbox"
              />
              {getLabelDisplayName(label)}
            </DropdownOption>
          ))}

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
