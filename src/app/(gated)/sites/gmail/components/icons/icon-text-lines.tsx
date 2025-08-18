import { FC, memo } from "react";
import { cn } from "@/lib/utils/classname";

type IconTextLinesProps = {
  className?: string;
};

export const IconTextLines: FC<IconTextLinesProps> = memo(
  function IconTextLines({ className }) {
    return (
      <svg
        className={cn("h-[20px] w-[20px] shrink-0 select-none", className)}
        focusable="false"
        viewBox="0 -960 960 960"
      >
        <path d="M192-360v-72H576v72H192Zm0-168v-72H768v72H192Z" />
      </svg>
    );
  },
);
