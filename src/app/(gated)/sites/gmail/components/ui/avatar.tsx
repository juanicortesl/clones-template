import Image from "next/image";
import { FC } from "react";
import { cn } from "@/lib/utils/classname";
import iconAvatar from "@/app/(gated)/sites/gmail/assets/images/icon-avatar.png";

type AvatarProps = {
  src?: string;
  className?: string;
};

export const Avatar: FC<AvatarProps> = ({ className, src }) => {
  return (
    <div
      className={cn(
        "relative h-10 w-10 overflow-hidden rounded-full",
        className,
      )}
    >
      <Image
        src={src || iconAvatar}
        className="object-contain"
        alt="Avatar"
        fill
      />
    </div>
  );
};
