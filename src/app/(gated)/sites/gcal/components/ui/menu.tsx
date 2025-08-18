"use client";

import { FC, HTMLAttributes, ReactNode, RefObject } from "react";
import { cn } from "@/lib/utils/classname";

export type MenuOption = {
  label: string;
  onClick?: () => void;
  icon?: ReactNode;
  disabled?: boolean;
};

type MenuProps = {
  options: MenuOption[];
  onOptionClick?: (option: MenuOption) => void;
  className?: string;
  ref?: RefObject<HTMLDivElement | null>;
} & HTMLAttributes<HTMLDivElement>;

export const Menu: FC<MenuProps> = ({
  options,
  onOptionClick,
  className,
  ...passProps
}) => {
  return (
    <div {...passProps} className={cn("flex w-full flex-col", className)}>
      {options.map((option, index) => (
        <button
          key={index}
          className={cn(
            "flex w-full items-center px-4 py-2 text-left",
            option.disabled
              ? "cursor-not-allowed text-gray-400"
              : "text-gray-700 hover:bg-gray-100",
          )}
          onClick={() => {
            if (!option.disabled) {
              option.onClick?.();
              onOptionClick?.(option);
            }
          }}
          disabled={option.disabled}
        >
          {option.icon && <span className="mr-2">{option.icon}</span>}
          {option.label}
        </button>
      ))}
    </div>
  );
};
