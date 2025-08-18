import { FC, memo } from "react";
import { cn } from "@/lib/utils/classname";

type IconDropdownProps = { className?: string; isOpen?: boolean };

export const IconDropdown: FC<IconDropdownProps> = memo(function IconDropdown({
  className,
  isOpen,
}) {
  return (
    <div
      className={cn(
        `border-r-[5px] border-l-[5px] border-r-transparent border-l-transparent`,
        !isOpen && `border-t-[5px] border-t-blue-600`,
        isOpen && `border-b-[5px] border-b-blue-600`,
        className,
      )}
    />
  );
});
