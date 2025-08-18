import { FC } from "react";
import { cn } from "@/lib/utils/classname";

type IconCameraProps = {
  className?: string;
};

export const IconCamera: FC<IconCameraProps> = ({ className }) => {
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
      <polygon points="23 7 16 12 23 17 23 7" />
      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
    </svg>
  );
};
