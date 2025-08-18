import { FC, ReactNode, memo } from "react";
import Image from "next/image";
import iconColorPickerCheckmark from "@/app/(gated)/sites/gmail/assets/images/icon-color-picker-checkmark.png";
import { cn } from "@/lib/utils/classname";

type FontColorPickerProps = {
  backgroundColor: string;
  textColor: string;
  onBackgroundColorChange: (color: string) => void;
  onTextColorChange: (color: string) => void;
};

export const FontColorPicker: FC<FontColorPickerProps> = memo(
  function FontColorPicker({
    backgroundColor,
    textColor,
    onBackgroundColorChange,
    onTextColorChange,
  }) {
    return (
      <div className="flex gap-3 px-3 py-1">
        <div className="flex flex-col gap-2 text-sm">
          Background color
          <ColorChoices>
            {FIRST_ROW_COLORS.map((color) => (
              <ColorChoice
                key={color}
                color={color}
                selected={backgroundColor === color}
                onChange={onBackgroundColorChange}
              />
            ))}
          </ColorChoices>
          <ColorChoices>
            {SECOND_ROW_COLORS.map((color) => (
              <ColorChoice
                key={color}
                color={color}
                selected={backgroundColor === color}
                onChange={onBackgroundColorChange}
              />
            ))}
          </ColorChoices>
          <ColorChoices>
            {GRID_COLORS.map((color) => (
              <ColorChoice
                key={color}
                color={color}
                selected={backgroundColor === color}
                onChange={onBackgroundColorChange}
              />
            ))}
          </ColorChoices>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          Text color
          <ColorChoices>
            {FIRST_ROW_COLORS.map((color) => (
              <ColorChoice
                key={color}
                color={color}
                selected={textColor === color}
                onChange={onTextColorChange}
              />
            ))}
          </ColorChoices>
          <ColorChoices>
            {SECOND_ROW_COLORS.map((color) => (
              <ColorChoice
                key={color}
                color={color}
                selected={textColor === color}
                onChange={onTextColorChange}
              />
            ))}
          </ColorChoices>
          <ColorChoices>
            {GRID_COLORS.map((color) => (
              <ColorChoice
                key={color}
                color={color}
                selected={textColor === color}
                onChange={onTextColorChange}
              />
            ))}
          </ColorChoices>
        </div>
      </div>
    );
  },
);

type ColorChoicesProps = {
  children: ReactNode;
};

export const ColorChoices: FC<ColorChoicesProps> = memo(function ColorChoices({
  children,
}) {
  return <div className="flex w-[144px] flex-wrap">{children}</div>;
});

type ColorChoiceProps = {
  color: string;
  selected: boolean;
  onChange: (color: string) => void;
};

export const ColorChoice: FC<ColorChoiceProps> = memo(function ColorChoice({
  color,
  selected,
  onChange,
}) {
  return (
    <div
      className={cn(
        `flex h-[18px] w-[18px] cursor-pointer items-center justify-center border border-white hover:border-black`,
        selected && `outline outline-black`,
      )}
      style={{ backgroundColor: color }}
      onClick={() => onChange(color)}
    >
      {selected && <Image src={iconColorPickerCheckmark} alt="Checkmark" />}
    </div>
  );
});

const FIRST_ROW_COLORS: string[] = [
  "rgb(0, 0, 0)",
  "rgb(68, 68, 68)",
  "rgb(102, 102, 102)",
  "rgb(153, 153, 153)",
  "rgb(204, 204, 204)",
  "rgb(238, 238, 238)",
  "rgb(243, 243, 243)",
  "rgb(255, 255, 255)",
];

const SECOND_ROW_COLORS: string[] = [
  "rgb(255, 0, 0)",
  "rgb(255, 153, 0)",
  "rgb(255, 255, 0)",
  "rgb(0, 255, 0)",
  "rgb(0, 255, 255)",
  "rgb(0, 0, 255)",
  "rgb(153, 0, 255)",
  "rgb(255, 0, 255)",
];

const GRID_COLORS: string[] = [
  // Row 1 of the grid
  "rgb(244, 204, 204)",
  "rgb(252, 229, 205)",
  "rgb(255, 242, 204)",
  "rgb(217, 234, 211)",
  "rgb(208, 224, 227)",
  "rgb(207, 226, 243)",
  "rgb(217, 210, 233)",
  "rgb(234, 209, 220)",
  // Row 2 of the grid
  "rgb(234, 153, 153)",
  "rgb(249, 203, 156)",
  "rgb(255, 229, 153)",
  "rgb(182, 215, 168)",
  "rgb(162, 196, 201)",
  "rgb(159, 197, 232)",
  "rgb(180, 167, 214)",
  "rgb(213, 166, 189)",
  // Row 3 of the grid
  "rgb(224, 102, 102)",
  "rgb(246, 178, 107)",
  "rgb(255, 217, 102)",
  "rgb(147, 196, 125)",
  "rgb(118, 165, 175)",
  "rgb(111, 168, 220)",
  "rgb(142, 124, 195)",
  "rgb(194, 123, 160)",
  // Row 4 of the grid
  "rgb(204, 0, 0)",
  "rgb(230, 145, 56)",
  "rgb(241, 194, 50)",
  "rgb(106, 168, 79)",
  "rgb(69, 129, 142)",
  "rgb(61, 133, 198)",
  "rgb(103, 78, 167)",
  "rgb(166, 77, 121)",
  // Row 5 of the grid
  "rgb(153, 0, 0)",
  "rgb(180, 95, 6)",
  "rgb(191, 144, 0)",
  "rgb(56, 118, 29)",
  "rgb(19, 79, 92)",
  "rgb(11, 83, 148)",
  "rgb(53, 28, 117)",
  "rgb(116, 27, 71)",
  // Row 6 of the grid
  "rgb(102, 0, 0)",
  "rgb(120, 63, 4)",
  "rgb(127, 96, 0)",
  "rgb(39, 78, 19)",
  "rgb(12, 52, 61)",
  "rgb(7, 55, 99)",
  "rgb(32, 18, 77)",
  "rgb(76, 17, 48)",
];
