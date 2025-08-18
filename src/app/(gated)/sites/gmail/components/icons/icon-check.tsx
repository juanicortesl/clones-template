import { FC, memo } from "react";
import { cn } from "@/lib/utils/classname";

type IconCheckProps = {
  className?: string;
};

export const IconCheck: FC<IconCheckProps> = memo(function IconCheck({
  className,
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      height="18px"
      viewBox="0 0 24 24"
      width="18px"
      className={cn("h-4.5 w-4.5 fill-current", className)}
    >
      <path d="M0 0h24v24H0V0z" fill="none"></path>
      <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z"></path>
    </svg>
  );
});
