import { FC } from "react";
import { cn } from "@/lib/utils/classname";

type IconChevronDownProps = {
  className?: string;
};

export const IconChevronDown: FC<IconChevronDownProps> = ({ className }) => {
  return (
    <svg
      className={cn("h-4 w-4", className)}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="m12 15.375-6-6 1.4-1.4 4.6 4.6 4.6-4.6 1.4 1.4Z"></path>
    </svg>
  );
};
