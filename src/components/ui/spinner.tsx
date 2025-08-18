"use client";

import { memo, FC } from "react";
import { cn } from "@/lib/utils/classname";

type SpinnerProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
};

export const Spinner: FC<SpinnerProps> = memo(function Spinner({
  className,
  size = "md",
}) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <div
      className={cn(
        "animate-spin rounded-full border-4 border-gray-200 border-t-blue-600",
        sizeClasses[size],
        className,
      )}
    />
  );
});
