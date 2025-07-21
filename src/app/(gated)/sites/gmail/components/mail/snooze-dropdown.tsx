import Image from "next/image";
import { FC, memo, useMemo } from "react";
import { DateTime } from "luxon";
import { Dropdown } from "../ui/dropdown";
import { DropdownOptions } from "../ui/dropdown-options";
import { DropdownOption } from "../ui/dropdown-option";
import { IconButton } from "../ui/icon-button";
import { DropdownItem } from "../ui/dropdown-item";
import iconClock from "@/app/(gated)/sites/gmail/assets/images/icon-clock.png";
import { ThreadId } from "@/lib/site-mock-backends/gmail/types";
import { useOperations } from "@/lib/site-mock-backends/gmail/selectors";
import { getUpcomingDayOfWeek, mockNow } from "@/lib/site-utils/time";

const now = mockNow();
const snoozeOptions: Array<{ label: string; dateTime: DateTime }> = [
  {
    label: "Later today",
    dateTime: now.set({ hour: 18, minute: 0 }),
  },
  {
    label: "Tomorrow",
    dateTime: now.plus({ days: 1 }).set({ hour: 8, minute: 0 }),
  },
  {
    label: "This weekend",
    dateTime: getUpcomingDayOfWeek(now, 6).set({ hour: 8, minute: 0 }),
  },
  {
    label: "Next week",
    dateTime: getUpcomingDayOfWeek(now, 1).set({ hour: 8, minute: 0 }),
  },
];

type SnoozeDropdownProps = {
  selectedThreadIds: ThreadId[];
  clearSelection?: () => void;
};

export const SnoozeDropdown: FC<SnoozeDropdownProps> = memo(
  function SnoozeDropdown({ selectedThreadIds, clearSelection }) {
    const { snoozeThreads } = useOperations();

    return (
      <Dropdown
        renderTrigger={({ onClick }) => (
          <IconButton onClick={onClick}>
            <Image src={iconClock} alt="Snooze" />
          </IconButton>
        )}
      >
        <DropdownOptions className="w-[256px]">
          <DropdownItem className="font-medium text-gray-500">
            Snooze until...
          </DropdownItem>
          {snoozeOptions.map((option) => (
            <DropdownOption
              key={option.label}
              className="justify-between"
              onClick={() => {
                snoozeThreads({
                  threadIds: selectedThreadIds,
                  snoozedUntil: option.dateTime.toJSDate(),
                });
                clearSelection?.();
              }}
            >
              {option.label}
              <span className="text-gray-500">
                {option.dateTime.toFormat("EEE, h:mm a")}
              </span>
            </DropdownOption>
          ))}
        </DropdownOptions>
      </Dropdown>
    );
  },
);
