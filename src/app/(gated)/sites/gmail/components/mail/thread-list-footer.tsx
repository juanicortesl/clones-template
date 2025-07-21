import Link from "next/link";
import { FC, memo } from "react";

export const ThreadListFooter: FC = memo(function ThreadListFooter() {
  return (
    <div className="relative flex h-[72px] shrink-0 flex-col items-center justify-center text-[13px] text-gray-700">
      <Link
        href="https://www.google.com/gmail/about/policy/"
        target="_blank"
        className="hover:underline"
      >
        Program Policies
      </Link>
      <div>
        Powered by{" "}
        <Link
          href="https://www.google.com"
          target="_blank"
          className="hover:underline"
        >
          Google
        </Link>
      </div>

      <div className="absolute right-8 flex flex-col items-end">
        <div>Last account activity: 19 minutes ago</div>
        <div className="cursor-pointer hover:underline">Details</div>
      </div>
    </div>
  );
});
