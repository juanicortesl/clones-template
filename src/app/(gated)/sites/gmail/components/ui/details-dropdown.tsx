import Image from "next/image";
import { FC } from "react";
import { formatUser } from "../../utils/user";
import { DetailRow } from "./detail-row";
import { Dropdown } from "./dropdown";
import { getDomainFromEmail } from "@/lib/utils/email";
import { Message } from "@/lib/site-mock-backends/gmail/types";
import iconImportant from "@/app/(gated)/sites/gmail/assets/images/icon-important.png";
import { useGmailStore } from "@/lib/site-mock-backends/gmail";
import {
  isMessageDraft,
  isMessageImportant,
  getMessageHeaderData,
  getMessageDate,
} from "@/app/(gated)/sites/gmail/utils/message";
import { formatDate } from "@/lib/site-utils/time";

type DetailsDropdownProps = {
  message: Message;
};

export const DetailsDropdown: FC<DetailsDropdownProps> = ({ message }) => {
  const headerData = getMessageHeaderData(message);
  const { from = "", to = [], cc = [], bcc = [], subject = "" } = headerData;
  const usersRecord = useGmailStore((state) => state.users);

  const date = getMessageDate(message);

  return (
    <Dropdown closeOnContentClick={false} stopPropagationOnClick>
      <div className="flex flex-col gap-1 border p-4 text-sm text-[rgb(10,10,10)] shadow-md">
        <DetailRow label="from:">
          {usersRecord[from]?.name && (
            <span className="font-medium">{usersRecord[from].name}</span>
          )}
          <span className="text-gray-500">&lt;{from}&gt;</span>
        </DetailRow>
        <DetailRow label="to:">
          {to
            .map((a) => (usersRecord[a] ? formatUser(usersRecord[a]) : a))
            .join(",\n")}
        </DetailRow>
        {cc && cc.length > 0 && (
          <DetailRow label="cc:">
            {cc
              .map((a) => (usersRecord[a] ? formatUser(usersRecord[a]) : a))
              .join(",\n")}
          </DetailRow>
        )}
        {bcc && bcc.length > 0 && (
          <DetailRow label="bcc:">
            {bcc
              .map((a) => (usersRecord[a] ? formatUser(usersRecord[a]) : a))
              .join(",\n")}
          </DetailRow>
        )}
        <DetailRow label="date:">
          {formatDate(date, "MMM d, yyyy, h:mm a")}
        </DetailRow>
        <DetailRow label="subject:">{subject}</DetailRow>
        {!isMessageDraft(message) && (
          <DetailRow label="mailed-by:">{getDomainFromEmail(from)}</DetailRow>
        )}
        {!isMessageDraft(message) && (
          <DetailRow label="signed-by:">{getDomainFromEmail(from)}</DetailRow>
        )}
        <DetailRow label="security:">Standard encryption (TLS)</DetailRow>
        {!isMessageDraft(message) && isMessageImportant(message) && (
          <DetailRow
            label={
              <>
                <Image src={iconImportant} alt="Important" />:
              </>
            }
          >
            Important according to Google magic.
          </DetailRow>
        )}
      </div>
    </Dropdown>
  );
};
