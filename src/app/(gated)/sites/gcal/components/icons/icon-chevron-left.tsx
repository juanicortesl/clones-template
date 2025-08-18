import React from "react";
import { memo, FC } from "react";
import { cn } from "@/lib/utils/classname";

type IconChevronLeftProps = {
  className?: string;
};

export const IconChevronLeft: FC<IconChevronLeftProps> = memo(
  function IconChevronLeft({ className }) {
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
        <polyline points="15 18 9 12 15 6" />
      </svg>
    );
  },
);
