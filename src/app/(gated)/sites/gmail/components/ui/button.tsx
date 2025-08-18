import { ComponentProps, FC, memo } from "react";
import { type VariantProps, cva } from "class-variance-authority";
import { cn } from "@/lib/utils/classname";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-sm font-medium transition-colors disabled:pointer-events-none",
  {
    variants: {
      variant: {
        solid:
          "bg-[rgb(11,87,208)] text-white disabled:bg-gray-100 disabled:text-gray-400",
        outline: "border border-gray-400 text-gray-800 hover:bg-gray-100",
        "ghost-primary":
          "text-[rgb(11,87,208)] hover:bg-[rgba(11,87,208,0.1)] disabled:text-[rgba(16,16,16,0.3)] disabled:hover:bg-transparent",
        ghost:
          "text-gray-600 hover:bg-[rgba(60,64,67,.08)] disabled:text-[rgba(16,16,16,0.3)] disabled:hover:bg-transparent",
      },
      shape: {
        pill: `h-10 rounded-3xl px-6`,
        rectangle: `h-8 rounded px-2`,
        circle: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "solid",
      shape: "pill",
    },
  },
);

type ButtonProps = ComponentProps<`button`> &
  VariantProps<typeof buttonVariants>;

export const Button: FC<ButtonProps> = memo(function Button({
  className,
  variant,
  shape,
  ...rest
}) {
  return (
    <button
      className={cn(buttonVariants({ variant, shape, className }))}
      {...rest}
    />
  );
});
