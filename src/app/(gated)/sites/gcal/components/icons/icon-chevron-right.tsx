import { FC, memo } from "react";
import { cn } from "@/lib/utils/classname";

type IconChevronRightProps = {
  className?: string;
};

export const IconChevronRight: FC<IconChevronRightProps> = memo(
  function IconChevronRight({ className }) {
    return (
      <svg
        className={cn("h-4 w-4", className)} // Default size based on original width/height="16"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="9 18 15 12 9 6" />
      </svg>
    );
  },
);
