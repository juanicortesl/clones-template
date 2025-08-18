import { FC, ReactNode, MouseEvent, CSSProperties, memo } from "react";
import { cn } from "@/lib/utils/classname";

type DropdownItemProps = {
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
  className?: string;
  children?: ReactNode;
  style?: CSSProperties;
};

export const DropdownItem: FC<DropdownItemProps> = memo(function DropdownItem({
  children,
  className,
  style,
  onClick,
}) {
  return (
    <div
      className={cn("flex items-center gap-3 px-4 py-2 text-sm", className)}
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  );
});
