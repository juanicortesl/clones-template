import Image from "next/image";
import { FC, use, useEffect, useRef, memo, useCallback } from "react";
import { Avatar } from "../ui/avatar";
import { Dropdown } from "../ui/dropdown";
import { DropdownOption } from "../ui/dropdown-option";
import { DropdownOptions } from "../ui/dropdown-options";
import { IconButton } from "../ui/icon-button";
import { ConfirmModal } from "../ui/confirm-modal";
import { ModalContext } from "../ui/modal";
import { ScheduleModal } from "../ui/schedule-modal";
import { ComposeMessage, ComposeMessageHandle } from "./compose-message";
import { EmailFields } from "./email-fields";
import { MessageId } from "@/lib/site-mock-backends/gmail/types";
import {
  useSelf,
  useMessage,
  useOperations,
} from "@/lib/site-mock-backends/gmail/selectors";
import {
  getMessageBodyDecoded,
  getMessageHeaderData,
} from "@/app/(gated)/sites/gmail/utils/message";
import iconReply from "@/app/(gated)/sites/gmail/assets/images/icon-reply.png";
import iconForward from "@/app/(gated)/sites/gmail/assets/images/icon-forward.png";
import iconDropdown from "@/app/(gated)/sites/gmail/assets/images/icon-dropdown.png";

type RespondThreadProps = {
  messageId: MessageId;
};

export const RespondThread: FC<RespondThreadProps> = memo(
  function RespondThread({ messageId }) {
    const message = useMessage(messageId);
    const headerData = getMessageHeaderData(message);
    const { updateDraft, deleteDraft, sendMessage } = useOperations();
    const { openModal, closeModal } = use(ModalContext);
    const composeMessageRef = useRef<ComposeMessageHandle>(null);
    const self = useSelf();

    useEffect(() => {
      composeMessageRef.current?.focus();
    }, []);

    const openSpecifyRecipientModal = useCallback(() => {
      openModal(
        <ConfirmModal
          title="Error"
          description="Please specify at least one recipient."
        />,
      );
    }, [openModal]);

    return (
      <div className="mt-8 flex gap-2">
        <Avatar src={self.avatar} className="shrink-0" />
        <div className="flex min-h-[255px] min-w-0 grow flex-col rounded-2xl border">
          <div className="flex shrink-0 items-end justify-between pr-4 pl-2">
            <div className="flex min-w-0 grow gap-2 py-2 text-sm">
              <Dropdown
                renderTrigger={({ onClick }) => (
                  <IconButton onClick={onClick} variant="medium">
                    <Image src={iconReply} alt="Reply" className="max-w-none" />
                    <Image
                      className="h-5 w-5 max-w-none"
                      src={iconDropdown}
                      alt="Type of response"
                    />
                  </IconButton>
                )}
              >
                <DropdownOptions>
                  <DropdownOption>
                    <Image src={iconReply} alt="Reply" className="max-w-none" />
                    Reply
                  </DropdownOption>
                  <DropdownOption>
                    <Image
                      src={iconForward}
                      alt="Forward"
                      className="max-w-none"
                    />
                    Forward
                  </DropdownOption>
                </DropdownOptions>
              </Dropdown>
              <EmailFields messageId={messageId} />
            </div>
            {/* <IconButton>
            <Image src={iconPopout} alt="Popout" />
          </IconButton> */}
          </div>

          <ComposeMessage
            ref={composeMessageRef}
            value={getMessageBodyDecoded(message)}
            onChange={(value) => {
              updateDraft({ messageId: messageId, body: value });
            }}
            onSend={() => {
              if (headerData.to == null || headerData.to.length === 0) {
                openSpecifyRecipientModal();
                return;
              }
              sendMessage({ messageId: messageId });
            }}
            onScheduleSend={() => {
              if (headerData.to == null || headerData.to.length === 0) {
                openSpecifyRecipientModal();
                return;
              }

              openModal(<ScheduleModal messageId={messageId} />);
            }}
            onTrash={() => {
              deleteDraft({ messageId: messageId });
            }}
          />
        </div>
      </div>
    );
  },
);
