import { FC, memo, ReactNode } from "react";
import { cn } from "@/lib/utils/classname";

type DropdownOptionsProps = {
  children?: ReactNode;
  className?: string;
};

export const DropdownOptions: FC<DropdownOptionsProps> = memo(
  function DropdownOptions({ children, className }) {
    return (
      <div
        className={cn(
          "flex flex-col overflow-hidden rounded py-1.5",
          className,
        )}
      >
        {children}
      </div>
    );
  },
);
