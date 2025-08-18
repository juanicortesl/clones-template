import Image from "next/image";
import { FC } from "react";
import { IconButton } from "./icon-button";
import iconChevronRight from "@/app/(gated)/sites/gmail/assets/images/icon-chevron-right.png";
import iconChevronLeft from "@/app/(gated)/sites/gmail/assets/images/icon-chevron-left.png";
import { cn } from "@/lib/utils/classname";

type PaginationProps = {
  text?: string;
  onPrev?: () => void;
  onNext?: () => void;
};

export const Pagination: FC<PaginationProps> = ({ text, onPrev, onNext }) => {
  const prevDisabled = onPrev == null;
  const nextDisabled = onNext == null;

  return (
    <div className="flex items-center">
      {text && <div className="mr-2 text-xs">{text}</div>}
      <IconButton onClick={onPrev} disabled={prevDisabled}>
        <Image
          src={iconChevronLeft}
          alt="Chevron left"
          className={cn(prevDisabled && `opacity-50`)}
        />
      </IconButton>
      <IconButton onClick={onNext} disabled={nextDisabled}>
        <Image
          src={iconChevronRight}
          alt="Chevron right"
          className={cn(nextDisabled && `opacity-50`)}
        />
      </IconButton>
    </div>
  );
};
