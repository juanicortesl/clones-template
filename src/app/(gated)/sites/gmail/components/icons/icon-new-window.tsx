import { FC, memo } from "react";
import { cn } from "@/lib/utils/classname";

type IconNewWindowProps = {
  className?: string;
};

export const IconNewWindow: FC<IconNewWindowProps> = memo(
  function IconNewWindow({ className }) {
    return (
      <svg
        focusable="false"
        viewBox="0 -960 960 960"
        className={cn("h-5 w-5", className)}
      >
        <path d="M216-144q-29.7,0-50.85-21.15T144-216V-744q0-29.7 21.15-50.85T216-816H480v72H216v528H744V-480h72v264q0,29.7-21.15,50.85T744-144H216ZM387-336l-51-51L693-744H576v-72H816v240H744V-693L387-336Z"></path>
      </svg>
    );
  },
);
