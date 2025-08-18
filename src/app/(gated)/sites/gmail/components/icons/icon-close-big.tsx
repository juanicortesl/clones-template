import { FC, memo } from "react";
import { cn } from "@/lib/utils/classname";

type IconCloseBigProps = { className?: string };

export const IconCloseBig: FC<IconCloseBigProps> = memo(function IconCloseBig({
  className,
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      focusable="false"
      className={cn("h-6 w-6", className)}
    >
      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"></path>
    </svg>
  );
});
