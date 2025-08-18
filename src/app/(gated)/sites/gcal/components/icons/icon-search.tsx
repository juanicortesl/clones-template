import { FC } from "react";
import { cn } from "@/lib/utils/classname";

type IconSearchProps = {
  className?: string;
};

export const IconSearch: FC<IconSearchProps> = ({ className }) => {
  return (
    <svg
      className={cn(`h-5 w-5`, className)}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
};
