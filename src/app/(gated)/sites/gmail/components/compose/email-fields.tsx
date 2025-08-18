import {
  FC,
  Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  memo,
} from "react";
import { TruncatedList } from "../ui/truncated-list";
import { EmailField } from "./email-field";
import { getDomainFromEmail } from "@/lib/utils/email";
import { useGmailStore } from "@/lib/site-mock-backends/gmail";
import {
  useMessage,
  useUsersRecord,
} from "@/lib/site-mock-backends/gmail/selectors";
import { MessageId } from "@/lib/site-mock-backends/gmail/types";
import { getMessageHeaderData } from "@/app/(gated)/sites/gmail/utils/message";
import { cn } from "@/lib/utils/classname";

export type EmailFieldsHandle = {
  focus: () => void;
};

type EmailFieldsProps = {
  messageId: MessageId;
  ref?: Ref<EmailFieldsHandle>;
};

export const EmailFields: FC<EmailFieldsProps> = memo(function EmailFields({
  messageId,
  ref,
}) {
  const usersRecord = useUsersRecord();
  const message = useMessage(messageId);
  const headerData = getMessageHeaderData(message);
  const { to = [], cc = [], bcc = [] } = headerData;
  const updateDraft = useGmailStore((state) => state.updateDraft);

  const [showCc, setShowCc] = useState(cc.length > 0);
  const [showBcc, setShowBcc] = useState(bcc.length > 0);

  const onChangeTo = useCallback(
    (emails: string[]) => {
      updateDraft({ messageId: messageId, to: emails });
    },
    [messageId, updateDraft],
  );
  const onChangeCc = useCallback(
    (emails: string[]) => {
      updateDraft({ messageId: messageId, cc: emails });
    },
    [messageId, updateDraft],
  );
  const onChangeBcc = useCallback(
    (emails: string[]) => {
      updateDraft({ messageId: messageId, bcc: emails });
    },
    [messageId, updateDraft],
  );

  const toInputRef = useRef<HTMLInputElement>(null);
  const ccInputRef = useRef<HTMLInputElement>(null);
  const bccInputRef = useRef<HTMLInputElement>(null);

  const [focused, setFocused] = useState(false);

  const focusInput = useCallback(() => {
    if (bccInputRef.current) {
      bccInputRef.current.focus();
    } else if (ccInputRef.current) {
      ccInputRef.current.focus();
    } else if (toInputRef.current) {
      toInputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    if (!focused) {
      return;
    }
    focusInput();
  }, [focused, focusInput]);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => setFocused(true),
    }),
    [],
  );

  const onBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setFocused(false);
    }
  };

  const simpleEmails = useMemo(
    () =>
      [...(to ?? []), ...(cc ?? []), ...(bcc ?? [])]
        .map((email) => usersRecord[email] ?? { email })
        .map((c) => {
          if (!c.name) {
            return c.email;
          }
          return `${c.name} (${getDomainFromEmail(c.email)})`;
        }),
    [to, cc, bcc, usersRecord],
  );

  if (!focused) {
    return (
      <div
        tabIndex={0}
        className={cn(
          `flex h-6 min-w-0 grow cursor-text items-center pt-1`,
          simpleEmails.length === 0 && `text-gray-500`,
        )}
        onFocus={() => setFocused(true)}
      >
        {simpleEmails.length > 0 ? (
          <TruncatedList items={simpleEmails} />
        ) : (
          `Recipients`
        )}
      </div>
    );
  }

  const sameLineToggles =
    to.length === 0 && cc.length === 0 && bcc.length === 0;

  const toggles = (!showCc || !showBcc) && (
    <div className="flex h-6 shrink-0 items-center justify-end gap-1.5">
      {!showCc && (
        <div
          onClick={() => setShowCc(true)}
          className="cursor-pointer hover:underline"
        >
          Cc
        </div>
      )}
      {!showBcc && (
        <div
          onClick={() => setShowBcc(true)}
          className="cursor-pointer hover:underline"
        >
          Bcc
        </div>
      )}
    </div>
  );

  return (
    <div
      tabIndex={-1}
      className="flex w-full items-end pt-1 outline-hidden"
      onBlur={onBlur}
    >
      <div className="flex w-full flex-col gap-2">
        <EmailField
          label="To"
          initialEmails={to}
          onChange={onChangeTo}
          inputRef={toInputRef}
        />
        {showCc && (
          <EmailField
            label="Cc"
            initialEmails={cc}
            onChange={onChangeCc}
            inputRef={ccInputRef}
          />
        )}
        {showBcc && (
          <EmailField
            label="Bcc"
            initialEmails={bcc}
            onChange={onChangeBcc}
            inputRef={bccInputRef}
          />
        )}
        {!sameLineToggles && toggles}
      </div>
      {sameLineToggles && toggles}
    </div>
  );
});
