import { ComponentProps, FC, memo } from "react";
import { cn } from "@/lib/utils";

type ThreadControlsDividerProps = ComponentProps<"div">;

export const ThreadControlsDivider: FC<ThreadControlsDividerProps> = memo(
  function ThreadControlsDivider({ className, ...rest }) {
    return (
      <div className={cn("h-5 w-[1px] bg-gray-200", className)} {...rest} />
    );
  },
);
