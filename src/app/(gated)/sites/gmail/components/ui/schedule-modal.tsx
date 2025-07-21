import { FC, use } from "react";
import { DateTime } from "luxon";
import { IconCloseBig } from "../icons/icon-close-big";
import { ModalContainer, ModalContext } from "./modal";
import { IconButton } from "./icon-button";
import { DropdownOption } from "./dropdown-option";
import { MessageId } from "@/lib/site-mock-backends/gmail/types";
import { getUpcomingDayOfWeek, mockNow } from "@/lib/site-utils/time";
import { useOperations } from "@/lib/site-mock-backends/gmail/selectors";

const now = mockNow();
const scheduleOptions: Array<{ label: string; dateTime: DateTime }> = [
  {
    label: "Tomorrow morning",
    dateTime: now.plus({ days: 1 }).set({ hour: 8, minute: 0 }),
  },
  {
    label: "Tomorrow afternoon",
    dateTime: now.plus({ days: 1 }).set({ hour: 13, minute: 0 }),
  },
  {
    label: "Monday morning",
    dateTime: getUpcomingDayOfWeek(now, 1).set({ hour: 8, minute: 0 }),
  },
];

type ScheduleModalProps = {
  messageId: MessageId;
  onScheduleSend?: () => void;
};

export const ScheduleModal: FC<ScheduleModalProps> = ({
  messageId,
  onScheduleSend,
}) => {
  const { closeModal } = use(ModalContext);
  const { scheduleMessage } = useOperations();

  return (
    <ModalContainer className="w-[320px] px-0">
      <IconButton className="absolute top-4 right-4" onClick={closeModal}>
        <IconCloseBig />
      </IconButton>

      <div className="flex flex-col px-6">
        <div className="text-2xl font-medium">Schedule send</div>
        <div className="text-sm font-medium text-[rgb(68,71,70)]">
          Central Daylight Time
        </div>
      </div>

      <div className="flex flex-col">
        {scheduleOptions.map((option) => (
          <DropdownOption
            key={option.label}
            className="justify-between px-6"
            onClick={() => {
              scheduleMessage({
                messageId: messageId,
                scheduledFor: option.dateTime.toJSDate(),
              });
              onScheduleSend?.();
              closeModal();
            }}
          >
            {option.label}
            <span className="text-gray-500">
              {option.dateTime.toFormat("EEE, h:mm a")}
            </span>
          </DropdownOption>
        ))}
      </div>
    </ModalContainer>
  );
};
