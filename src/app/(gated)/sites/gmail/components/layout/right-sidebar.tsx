import Image from "next/image";
import { FC, memo } from "react";
import { IconButton } from "../ui/icon-button";
import iconCalendar from "@/app/(gated)/sites/gmail/assets/images/icon-calendar.png";
import iconContacts from "@/app/(gated)/sites/gmail/assets/images/icon-contacts.png";
import iconKeep from "@/app/(gated)/sites/gmail/assets/images/icon-keep.png";
import iconPlus from "@/app/(gated)/sites/gmail/assets/images/icon-plus.png";
import iconTasks from "@/app/(gated)/sites/gmail/assets/images/icon-tasks.png";
import iconZoom from "@/app/(gated)/sites/gmail/assets/images/icon-zoom.png";

export const RightSidebar: FC = memo(function RightSidebar() {
  return (
    <div className="flex w-[56px] shrink-0 flex-col items-center gap-4">
      <IconButton>
        <Image src={iconCalendar} className="h-5 w-5" alt="Calendar" />
      </IconButton>

      <IconButton>
        <Image src={iconKeep} className="h-5 w-5" alt="Keep" />
      </IconButton>

      <IconButton>
        <Image src={iconTasks} className="h-5 w-5" alt="Tasks" />
      </IconButton>

      <IconButton>
        <Image src={iconContacts} className="h-5 w-5" alt="Contacts" />
      </IconButton>

      <div className="my-2 h-[1px] w-5 bg-gray-200" />

      <IconButton>
        <Image
          src={iconZoom}
          className="h-5 w-5"
          alt="Zoom for Google Workspace"
        />
      </IconButton>

      <IconButton>
        <Image src={iconPlus} className="h-5 w-5" alt="Get Add-ons" />
      </IconButton>
    </div>
  );
});
