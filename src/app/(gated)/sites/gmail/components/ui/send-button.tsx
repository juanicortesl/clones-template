import Image from "next/image";
import { FC, memo } from "react";
import { Dropdown } from "./dropdown";
import { DropdownOptions } from "./dropdown-options";
import { DropdownOption } from "./dropdown-option";
import { cn } from "@/lib/utils/classname";
import iconDropdownWhite from "@/app/(gated)/sites/gmail/assets/images/icon-dropdown-white.png";
import iconScheduledBlue from "@/app/(gated)/sites/gmail/assets/images/icon-scheduled-blue.png";

type SendButtonProps = {
  onSend: () => void;
  onScheduleSend: () => void;
  className?: string;
};

export const SendButton: FC<SendButtonProps> = memo(function SendButton({
  onSend,
  onScheduleSend,
  className,
}) {
  return (
    <div
      className={cn(
        "flex h-[36px] items-center rounded-3xl bg-[rgb(11,87,208)] text-sm text-white",
        className,
      )}
    >
      <button className="h-full px-[20px]" onClick={onSend}>
        Send
      </button>
      <Dropdown
        className={cn(`h-full`)}
        preferredPosition="top"
        renderTrigger={({ onClick }) => (
          <button
            className="h-full border-l border-[#062e6f] px-1.5"
            onClick={onClick}
          >
            <Image src={iconDropdownWhite} alt="" />
          </button>
        )}
      >
        <DropdownOptions>
          <DropdownOption
            className="whitespace-nowrap"
            onClick={onScheduleSend}
          >
            <Image
              src={iconScheduledBlue}
              alt="Schedule send"
              className="max-w-none"
            />
            Schedule send
          </DropdownOption>
        </DropdownOptions>
      </Dropdown>
    </div>
  );
});
