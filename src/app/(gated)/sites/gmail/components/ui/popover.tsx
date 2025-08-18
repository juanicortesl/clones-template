import { CSSProperties, FC, ReactNode, useLayoutEffect, useState } from "react";
import { cn } from "@/lib/utils/classname";

type PopoverProps = {
  children: ReactNode;
  trigger: HTMLElement;
  className?: string;
  style?: CSSProperties;
};

export const Popover: FC<PopoverProps> = ({
  children,
  style,
  className,
  trigger,
}) => {
  const [position, setPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  useLayoutEffect(() => {
    const { bottom, left } = trigger.getBoundingClientRect();
    setPosition({ top: bottom, left });
  }, [trigger]);

  return (
    <div
      className={cn("fixed z-50", className)}
      style={{
        top: position?.top,
        left: position?.left,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
