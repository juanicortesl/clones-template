import { FC } from "react";
import { cn } from "@/lib/utils/classname";

type IconChevronUpProps = {
  className?: string;
};

export const IconChevronUp: FC<IconChevronUpProps> = ({ className }) => {
  return (
    <svg
      className={cn("h-4 w-4", className)}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
};
