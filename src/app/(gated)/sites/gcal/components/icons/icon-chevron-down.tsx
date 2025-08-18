import { FC } from "react";
import { cn } from "@/lib/utils/classname";

type IconChevronDownProps = {
  className?: string;
};

export const IconChevronDown: FC<IconChevronDownProps> = ({ className }) => {
  return (
    <svg
      className={cn("h-4 w-4", className)} // Default size based on original className
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
};
