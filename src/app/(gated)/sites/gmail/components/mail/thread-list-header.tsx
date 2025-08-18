import { FC, HTMLAttributes, memo } from "react";
import { cn } from "@/lib/utils/classname";

type ThreadListHeaderProps = HTMLAttributes<HTMLDivElement>;

export const ThreadListHeader: FC<ThreadListHeaderProps> = memo(
  function ThreadListHeader({ className, ...rest }) {
    return (
      <div
        {...rest}
        className={cn(
          "my-1 flex h-12 shrink-0 items-center justify-center gap-4 rounded bg-[rgba(241,243,244,0.87)] px-4 text-sm text-[rgb(95,99,104)]",
          className,
        )}
      />
    );
  },
);
