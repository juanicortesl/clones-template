import { FC, memo } from "react";
import { NewMessage } from "./new-message";
import { MessageId } from "@/lib/site-mock-backends/gmail/types";

type NewMessagesProps = {
  messageIds: MessageId[];
  onNewMessageClose: (messageId: MessageId) => void;
};

export const NewMessages: FC<NewMessagesProps> = memo(function NewMessages({
  messageIds,
  onNewMessageClose,
}) {
  return (
    <div className="absolute right-[72px] bottom-0 flex items-end justify-end gap-1">
      {messageIds.map((messageId) => (
        <NewMessage
          key={messageId}
          messageId={messageId}
          onNewMessageClose={onNewMessageClose}
        />
      ))}
    </div>
  );
});
