import { FC, memo } from "react";
import { cn } from "@/lib/utils/classname";

type IconMenuProps = { className?: string };

export const IconMenu: FC<IconMenuProps> = memo(function IconMenu({
  className,
}) {
  return (
    <svg
      focusable="false"
      viewBox="0 0 24 24"
      className={cn("h-6 w-6", className)}
    >
      <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"></path>
    </svg>
  );
});
