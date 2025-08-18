import { ComponentProps, FC, memo } from "react";
import { cn } from "@/lib/utils/classname";

export const DropdownSeparator: FC<ComponentProps<`div`>> = memo(
  function DropdownSeparator({ className }) {
    return <div className={cn("my-1.5 h-[1px] bg-gray-200", className)} />;
  },
);
