import React from "react";
import { ColorGrid } from "./color-grid";
import { Dropdown } from "./dropdown";
import { cn } from "@/lib/utils/classname";
import { IconChevronDown } from "@/app/(gated)/sites/gcal/components/icons/icon-chevron-down";

type ColorPickerProps = {
  selectedColor: string;
  onChange: (color: string) => void;
};

export const ColorPicker: React.FC<ColorPickerProps> = ({
  selectedColor,
  onChange,
}) => {
  return (
    <Dropdown<HTMLButtonElement>
      className={cn(`w-20 p-2`)}
      renderTrigger={({ ref, onClick }) => (
        <button
          type="button"
          className="flex items-center rounded bg-slate-200/70 px-3 py-[11px] hover:bg-slate-200"
          ref={ref}
          onClick={onClick}
        >
          <div
            className="mr-2 h-4 w-4 rounded-full"
            style={{ backgroundColor: selectedColor }}
          />
          <IconChevronDown className="h-4 w-4 text-gray-500" />
        </button>
      )}
      renderChildren={({ onClose }) => (
        <ColorGrid
          selectedColor={selectedColor}
          onColorSelect={(color) => {
            onChange(color);
            onClose();
          }}
        />
      )}
    />
  );
};
