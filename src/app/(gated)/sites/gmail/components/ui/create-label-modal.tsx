import { FC, use, useCallback, useEffect, useMemo, useState } from "react";
import {
  getNestedLabelDepth,
  getNestedLabelDisplayName,
  getParentPrefix,
  sortLabels,
} from "../../utils/labels";
import { IconDropdown } from "../icons/icon-dropdown";
import { Input } from "./input";
import { Checkbox } from "./checkbox";
import { Dropdown } from "./dropdown";
import { DropdownOptions } from "./dropdown-options";
import { DropdownOption } from "./dropdown-option";
import {
  ModalContainer,
  ModalContext,
  ModalDescription,
  ModalTitle,
  ModalActions,
} from "./modal";
import { Button } from "./button";
import { DropdownItem } from "./dropdown-item";
import { LabelId } from "@/lib/site-mock-backends/gmail/types";
import {
  useLabels,
  useLabelsRecord,
  useOperations,
} from "@/lib/site-mock-backends/gmail/selectors";
import { cn } from "@/lib/utils/classname";
import { nn } from "@/lib/utils/types";

export const CreateLabelModal: FC = () => {
  const { closeModal } = use(ModalContext);
  const { createLabel } = useOperations();
  const labelsRecord = useLabelsRecord();
  const labels = useLabels();
  const userLabels = useMemo(
    () => sortLabels(labels.filter((l) => l.type === "user")),
    [labels],
  );

  const [labelName, setLabelName] = useState("");

  const [nested, setNested] = useState(false);
  const [parentId, setParentId] = useState<LabelId | undefined>(undefined);
  const toggleNested = useCallback(() => {
    setNested((prev) => !prev);
    setParentId(undefined);
  }, []);
  const setNestedParentId = useCallback((parentId: LabelId) => {
    setNested(true);
    setParentId(parentId);
  }, []);

  const [error, setError] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  useEffect(() => {
    setError(false);
  }, [labelName]);

  return (
    <ModalContainer className="w-[540px]">
      <ModalTitle>New label</ModalTitle>

      <div className="flex flex-col gap-2">
        <ModalDescription>
          {errMsg ?? `Please enter a new label name`}:
        </ModalDescription>
        <Input
          value={labelName}
          onChange={(e) => setLabelName(e.target.value)}
          className={cn(
            "h-12",
            error && "outline-red-600 focus-visible:outline-red-600",
          )}
        />
      </div>

      <div className="flex flex-col">
        <ModalDescription className="-ml-3 flex items-center">
          <Checkbox active={nested} onClick={toggleNested} />
          Nest label under:
        </ModalDescription>
        <Dropdown
          contentClassName={cn("max-h-[300px] w-full overflow-y-auto")}
          renderTrigger={({ onClick, isOpen }) => (
            <div
              tabIndex={0}
              className={cn(
                "relative flex h-12 cursor-pointer items-center rounded px-3 outline outline-gray-400 focus:outline-2 focus:outline-blue-600",
                isOpen && "outline-2 outline-blue-600",
              )}
              onClick={onClick}
            >
              {nested &&
                (parentId != null
                  ? getNestedLabelDisplayName(
                      labels,
                      nn(labelsRecord[parentId]),
                    )
                  : `Please select a parent...`)}
              <IconDropdown
                className="absolute right-3 text-blue-600"
                isOpen={isOpen}
              />
            </div>
          )}
        >
          <DropdownOptions>
            <DropdownItem
              className="h-12 text-base text-gray-500"
              onClick={(e) => e.stopPropagation()}
            >
              Please select a parent...
            </DropdownItem>
            {userLabels.map((label) => (
              <DropdownOption
                className="h-12 text-base"
                key={label.id}
                onClick={() => setNestedParentId(label.id)}
              >
                <span
                  style={{
                    paddingLeft: getNestedLabelDepth(labels, label) * 16,
                  }}
                >
                  {getNestedLabelDisplayName(labels, label)}
                </span>
              </DropdownOption>
            ))}
          </DropdownOptions>
        </Dropdown>
      </div>

      <ModalActions>
        <Button variant="ghost-primary" className="px-4" onClick={closeModal}>
          Cancel
        </Button>
        <Button
          variant="solid"
          disabled={!labelName || (nested && parentId == null)}
          onClick={() => {
            const fullLabelName = (() => {
              if (!nested || parentId == null) {
                return labelName;
              }
              const parentName = nn(labelsRecord[parentId]).name;
              return getParentPrefix(parentName, labelName) + labelName;
            })();
            const success = createLabel({ labelName: fullLabelName });
            if (!success) {
              setError(true);
              setErrMsg(
                `The label name you have chosen already exists. Please try another name`,
              );
            } else {
              closeModal();
            }
          }}
        >
          Create
        </Button>
      </ModalActions>
    </ModalContainer>
  );
};
