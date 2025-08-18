import { FC, memo } from "react";
import { cn } from "@/lib/utils/classname";

type FormattingBarDividerProps = {
  className?: string;
};

export const FormattingBarDivider: FC<FormattingBarDividerProps> = memo(
  function FormattingBarDivider({ className }) {
    return (
      <div
        className={cn("h-[20px] w-px bg-[rgba(100,121,143,0.12)]", className)}
      />
    );
  },
);
