import Image, { StaticImageData } from "next/image";
import { FC, MouseEventHandler, memo } from "react";
import { IconButton } from "./icon-button";
import iconStar from "@/app/(gated)/sites/gmail/assets/images/icon-star.png";
import iconStarFilledYellow from "@/app/(gated)/sites/gmail/assets/images/icon-star-filled-yellow.png";
import iconCheckbox from "@/app/(gated)/sites/gmail/assets/images/icon-checkbox.png";
import iconCheckboxPartial from "@/app/(gated)/sites/gmail/assets/images/icon-checkbox-partial.png";
import iconCheckboxChecked from "@/app/(gated)/sites/gmail/assets/images/icon-checkbox-checked.png";

type CheckboxProps = {
  active: boolean | `partial`;
  style?: Style;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
};

export const Checkbox: FC<CheckboxProps> = memo(function Checkbox({
  active,
  style = "default",
  onClick,
  className,
}) {
  return (
    <IconButton onClick={onClick} className={className}>
      <Image className="h-5 w-5" src={getImageSrc()} alt="Checkbox" />
    </IconButton>
  );

  function getImageSrc(): StaticImageData {
    if (style === "star") {
      return active ? iconStarFilledYellow : iconStar;
    }

    return active === true
      ? iconCheckboxChecked
      : active === `partial`
        ? iconCheckboxPartial
        : iconCheckbox;
  }
});

type Style = "default" | "star";
