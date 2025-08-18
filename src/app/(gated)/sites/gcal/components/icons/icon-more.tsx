import { FC } from "react";
import { cn } from "@/lib/utils/classname";

type IconMoreProps = {
  className?: string;
};

export const IconMore: FC<IconMoreProps> = ({ className }) => {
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
      <circle cx="12" cy="12" r="1"></circle>
      <circle cx="12" cy="5" r="1"></circle>
      <circle cx="12" cy="19" r="1"></circle>
    </svg>
  );
};
