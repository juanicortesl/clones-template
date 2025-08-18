import Image, { StaticImageData } from "next/image";
import { FC, memo } from "react";
import iconMail from "@/app/(gated)/sites/gmail/assets/images/icon-mail.png";
import iconChat from "@/app/(gated)/sites/gmail/assets/images/icon-chat.png";
import iconCamera from "@/app/(gated)/sites/gmail/assets/images/icon-camera.png";
import { cn } from "@/lib/utils/classname";

type PrimarySidebarButtonProps = {
  icon: Icon;
  label: string;
  active?: boolean;
  badge?: string;
};

export const PrimarySidebarButton: FC<PrimarySidebarButtonProps> = memo(
  function PrimarySidebarButton({ icon, label, active, badge }) {
    return (
      <div className="relative flex cursor-pointer flex-col items-center text-xs">
        {badge && (
          <div className="absolute top-[-6px] right-[-5px] flex h-5 items-center justify-center rounded-[10px] border-[2px] border-[rgb(233,238,246)] bg-[rgb(179,38,30)] px-1 text-[11px] font-bold text-white">
            {badge}
          </div>
        )}
        <div
          className={cn(
            "flex items-center justify-center rounded-2xl px-3 py-1.5 hover:bg-gray-300",
            active && "bg-[rgb(211,227,253)]",
          )}
        >
          <Image src={getIconSrc(icon)} alt={label} />
        </div>
        {label}
      </div>
    );
  },
);

type Icon = `mail` | `chat` | `camera`;

function getIconSrc(icon: Icon): StaticImageData {
  switch (icon) {
    case "mail":
      return iconMail;
    case "chat":
      return iconChat;
    case "camera":
      return iconCamera;
    default:
      throw new Error(`Unknown icon: ${icon}`);
  }
}
