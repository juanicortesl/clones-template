import { FC, HTMLAttributes, memo } from "react";
import { IconCheck } from "../icons/icon-check";
import { cn } from "@/lib/utils/classname";
import { memoizedObjectValues } from "@/lib/utils/memo";
import { colorOptions } from "@/app/(gated)/sites/gcal/utils/color";

type ColorGridProps = {
  selectedColor: string;
  onColorSelect: (color: string) => void;
} & HTMLAttributes<HTMLDivElement>;

export const ColorGrid: FC<ColorGridProps> = memo(function ColorGrid({
  selectedColor,
  onColorSelect,
  className,
  ...passProps
}) {
  return (
    <div
      className={cn("grid grid-cols-2 gap-x-0 gap-y-1", className)}
      {...passProps}
    >
      {memoizedObjectValues(colorOptions).map((option) => (
        <div key={option.color} className="flex justify-center">
          <button
            className="relative h-6 w-6 rounded-full border border-gray-200 hover:border-gray-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-hidden"
            style={{ backgroundColor: option.color }}
            onClick={() => onColorSelect(option.color)}
            title={option.name}
          >
            {option.color === selectedColor && (
              <IconCheck className="absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 transform fill-white" />
            )}
          </button>
        </div>
      ))}
    </div>
  );
});
