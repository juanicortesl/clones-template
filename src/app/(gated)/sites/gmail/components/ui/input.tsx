import { ComponentProps, FC, memo } from "react";
import { cva, VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/classname";

const inputVariants = cva(``, {
  variants: {
    variant: {
      default:
        "rounded px-3 outline outline-gray-400 focus-visible:outline-3 focus-visible:outline-blue-600",
      underline:
        "border-b-1 border-gray-400 pb-[1px] outline-none focus-visible:border-b-2 focus-visible:border-blue-600 focus-visible:pb-0",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

type InputProps = ComponentProps<"input"> & VariantProps<typeof inputVariants>;

export const Input: FC<InputProps> = memo(function Input({
  className,
  variant,
  ...rest
}) {
  return (
    <input {...rest} className={cn(inputVariants({ variant, className }))} />
  );
});
