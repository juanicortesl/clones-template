import { FC } from "react";
import { cn } from "@/lib/utils/classname";

type IconCloseProps = {
  className?: string;
};

export const IconClose: FC<IconCloseProps> = ({ className }) => {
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
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
};
