import { FC } from "react";
import { IconChevronDown } from "./icon-chevron-down";
import { cn } from "@/lib/utils/classname";

type StatusPickerProps = {
  className?: string;
};

export const StatusPicker: FC<StatusPickerProps> = ({ className }) => {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-3xl bg-gray-200 px-3 py-3 text-sm font-medium",
        className,
      )}
    >
      <div className="h-3 w-3 rounded-full bg-green-700" />
      Active
      <IconChevronDown />
    </div>
  );
};
