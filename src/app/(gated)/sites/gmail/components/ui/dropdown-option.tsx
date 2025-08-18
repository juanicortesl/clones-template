import { FC, ReactNode, MouseEvent, CSSProperties, memo } from "react";
import { IconCheck } from "../icons/icon-check";
import { DropdownItem } from "./dropdown-item";
import { cn } from "@/lib/utils/classname";

type DropdownOptionProps = {
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
  checked?: boolean;
  className?: string;
  children?: ReactNode;
  style?: CSSProperties;
};

export const DropdownOption: FC<DropdownOptionProps> = memo(
  function DropdownOption({ children, checked, className, ...rest }) {
    return (
      <DropdownItem
        {...rest}
        className={cn("cursor-pointer hover:bg-gray-100", className)}
      >
        {checked === true ? (
          <IconCheck />
        ) : checked === false ? (
          <div className="h-[18px] w-[18px]" />
        ) : null}
        {children}
      </DropdownItem>
    );
  },
);
