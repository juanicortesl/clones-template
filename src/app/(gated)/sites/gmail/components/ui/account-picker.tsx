import { FC, memo } from "react";
import Image from "next/image";
import { Avatar } from "./avatar";
import logoGoogle from "@/app/(gated)/sites/gmail/assets/images/logo-google.png";
import { cn } from "@/lib/utils/classname";
import { useSelf } from "@/lib/site-mock-backends/gmail/selectors";

type AccountPickerProps = {
  className?: string;
};

export const AccountPicker: FC<AccountPickerProps> = memo(
  function AccountPicker({ className }) {
    const self = useSelf();
    return (
      <div
        className={cn(
          "flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 bg-[rgba(255,255,255,.88)] px-2 py-1.5 hover:bg-transparent",
          className,
        )}
      >
        <Image className="w-[78px]" src={logoGoogle} alt="Google" />
        <Avatar src={self.avatar} className="h-9 w-9" />
      </div>
    );
  },
);
