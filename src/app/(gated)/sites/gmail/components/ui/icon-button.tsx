import { ButtonHTMLAttributes, FC } from "react";
import { cn } from "@/lib/utils/classname";

type IconButtonProps = {
  variant?: Variant;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export const IconButton: FC<IconButtonProps> = ({
  className,
  variant = "default",
  ...rest
}) => {
  return (
    <button
      {...rest}
      className={cn(
        `flex shrink-0 cursor-pointer items-center justify-center rounded-full p-2 text-sm hover:bg-[rgba(60,64,67,.08)]`,
        `disabled:cursor-default disabled:text-[rgba(16,16,16,0.3)] disabled:hover:bg-transparent`,
        variant === "medium" && "rounded-sm p-1",
        variant === "smol" && "h-4 w-4 rounded-none p-0",
        className,
      )}
    />
  );
};

type Variant = `default` | `medium` | `smol`;
