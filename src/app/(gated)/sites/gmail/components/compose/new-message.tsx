import Image from "next/image";
import {
  FC,
  ReactNode,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  memo,
} from "react";
import _ from "lodash";
import { IconButton } from "../ui/icon-button";
import { ConfirmModal } from "../ui/confirm-modal";
import { ModalContext } from "../ui/modal";
import { ScheduleModal } from "../ui/schedule-modal";
import { ComposeMessage, ComposeMessageHandle } from "./compose-message";
import { EmailFields, EmailFieldsHandle } from "./email-fields";
import iconCloseFullscreen from "@/app/(gated)/sites/gmail/assets/images/icon-close-fullscreen.png";
import iconClose from "@/app/(gated)/sites/gmail/assets/images/icon-close.png";
import iconFullscreen from "@/app/(gated)/sites/gmail/assets/images/icon-fullscreen.png";
import iconMaximize from "@/app/(gated)/sites/gmail/assets/images/icon-maximize.png";
import iconMinimize from "@/app/(gated)/sites/gmail/assets/images/icon-minimize.png";
import {
  useMessage,
  useOperations,
} from "@/lib/site-mock-backends/gmail/selectors";
import { MessageId } from "@/lib/site-mock-backends/gmail/types";
import {
  getMessageBodyDecoded,
  getMessageHeaderData,
} from "@/app/(gated)/sites/gmail/utils/message";
import { cn } from "@/lib/utils/classname";

type NewMessageProps = {
  messageId: MessageId;
  onNewMessageClose: (messageId: MessageId) => void;
};

export const NewMessage: FC<NewMessageProps> = memo(function NewMessage({
  messageId,
  onNewMessageClose,
}) {
  const message = useMessage(messageId);
  const headerData = getMessageHeaderData(message);
  const { updateDraft, deleteDraft, sendMessage } = useOperations();
  const { openModal, closeModal } = use(ModalContext);

  const [maximized, setMaximized] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const emailFieldsRef = useRef<EmailFieldsHandle>(null);
  const subjectInputRef = useRef<HTMLInputElement>(null);
  const composeMessageRef = useRef<ComposeMessageHandle>(null);

  const setFullscreenAndMaximize = useCallback((fullscreen: boolean) => {
    setFullscreen(fullscreen);
    setMaximized(true);
  }, []);

  useEffect(() => {
    if (_.isEmpty(headerData.to) && _.isEmpty(headerData.cc)) {
      emailFieldsRef.current?.focus();
    } else if (!headerData.subject) {
      subjectInputRef.current?.focus();
    } else {
      composeMessageRef.current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // REF: Delete draft on close
  const sendOnCloseRef = useRef(false);
  const deleteOnCloseRef = useRef(false);
  useEffect(() => {
    return () => {
      if (sendOnCloseRef.current) {
        sendMessage({ messageId: messageId });
      } else if (deleteOnCloseRef.current) {
        deleteDraft({ messageId: messageId });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const wrapInModal = (children: ReactNode) => {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center bg-black/50"
        onClick={() => setMaximized(false)}
      >
        {children}
      </div>
    );
  };

  const openSpecifyRecipientModal = useCallback(() => {
    openModal(
      <ConfirmModal
        title="Error"
        description="Please specify at least one recipient."
      />,
    );
  }, [openModal]);

  const content = (
    <div
      className={cn(
        "flex flex-col rounded-t-lg bg-white shadow-[0_8px_10px_1px_rgba(0,0,0,.14),0_3px_14px_2px_rgba(0,0,0,.12),0_5px_5px_-3px_rgba(0,0,0,.2)]",
        maximized && `h-[616px] w-[600px]`,
        !maximized && "h-auto w-[328px]",
        maximized &&
          fullscreen &&
          "absolute top-[40px] right-[150px] bottom-[40px] left-[150px] h-auto w-auto",
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        onClick={() => setMaximized((prev) => !prev)}
        className="flex h-10 cursor-pointer items-center justify-between rounded-t-lg bg-[rgb(242,246,252)] px-4 text-sm font-medium"
      >
        New Message
        <div className="flex items-center gap-1">
          <IconButton
            variant="smol"
            onClick={(e) => {
              e.stopPropagation();
              setMaximized((prev) => !prev);
            }}
          >
            <Image
              src={maximized ? iconMinimize : iconMaximize}
              alt={maximized ? "Minimize" : "Maximize"}
            />
          </IconButton>
          <IconButton
            variant="smol"
            onClick={(e) => {
              e.stopPropagation();
              setFullscreenAndMaximize(!fullscreen);
            }}
          >
            <Image
              src={fullscreen ? iconCloseFullscreen : iconFullscreen}
              alt={fullscreen ? "Close fullscreen" : "Fullscreen"}
            />
          </IconButton>
          <IconButton
            variant="smol"
            onClick={(e) => {
              e.stopPropagation();
              onNewMessageClose(messageId);
            }}
          >
            <Image src={iconClose} alt="Close" />
          </IconButton>
        </div>
      </div>

      {maximized && (
        <>
          <div className="flex shrink-0 flex-col px-4">
            <div className="flex items-center border-b py-2 text-sm">
              <EmailFields ref={emailFieldsRef} messageId={messageId} />
            </div>
            <div className="flex items-center border-b py-2 text-sm">
              <input
                ref={subjectInputRef}
                type="text"
                className="w-full outline-hidden"
                placeholder="Subject"
                value={headerData.subject ?? ``}
                onChange={(e) => {
                  updateDraft({
                    messageId: messageId,
                    subject: e.target.value,
                  });
                }}
              />
            </div>
          </div>

          <ComposeMessage
            ref={composeMessageRef}
            className="pt-4"
            value={getMessageBodyDecoded(message)}
            onChange={(value) => {
              updateDraft({ messageId: messageId, body: value });
            }}
            onSend={() => {
              if (headerData.to == null || headerData.to.length === 0) {
                openSpecifyRecipientModal();
                return;
              }

              // REF: Delete draft on close
              sendOnCloseRef.current = true;
              onNewMessageClose(messageId);
            }}
            onScheduleSend={() => {
              if (headerData.to == null || headerData.to.length === 0) {
                openSpecifyRecipientModal();
                return;
              }

              openModal(
                <ScheduleModal
                  messageId={messageId}
                  onScheduleSend={() => onNewMessageClose(messageId)}
                />,
              );
            }}
            onTrash={() => {
              // REF: Delete draft on close
              // Closing the new message view is delayed because we're doing it through
              // Next.js `router.push`, which has an uncontrollable delay.
              // Deleting the draft immediately here causes an error as the new message view
              // is still open and depends on the draft.
              // Instead, we wait until the new message view is closed to delete the draft.
              deleteOnCloseRef.current = true;
              onNewMessageClose(messageId);
            }}
          />
        </>
      )}
    </div>
  );

  return maximized && fullscreen ? wrapInModal(content) : content;
});
