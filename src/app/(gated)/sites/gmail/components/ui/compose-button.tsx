import Image from "next/image";
import { FC, memo } from "react";
import iconPencil from "@/app/(gated)/sites/gmail/assets/images/icon-pencil.png";

type ComposeButtonProps = {
  onClick?: () => void;
};

export const ComposeButton: FC<ComposeButtonProps> = memo(
  function ComposeButton({ onClick }) {
    return (
      <div
        className="flex h-[56px] w-[138px] cursor-pointer items-center justify-center gap-4 rounded-2xl bg-[rgb(194,231,255)] transition-shadow hover:shadow-[0_1px_3px_0_rgba(60,64,67,.3),0_4px_8px_3px_rgba(60,64,67,.15)]"
        onClick={onClick}
      >
        <Image src={iconPencil} alt="Compose" />
        <p className="text-sm font-medium text-gray-700">Compose</p>
      </div>
    );
  },
);
