import { FC, memo } from "react";
import { IconGear } from "../icons/icon-gear";
import { IconGrid } from "../icons/icon-grid";
import { IconHelp } from "../icons/icon-help";
import { AccountPicker } from "../ui/account-picker";
import { IconButton } from "../ui/icon-button";
import { SearchBar } from "../ui/search-bar";
import { StatusPicker } from "../ui/status-picker";
import { Logo } from "../ui/logo";

export const Header: FC = memo(function Header() {
  return (
    <div className="flex h-[64px] shrink-0 items-center">
      <div className="w-[256px] shrink-0 px-6">
        <Logo />
      </div>

      <div className="flex h-full grow items-center justify-between gap-4 pr-4">
        <SearchBar />

        <div className="flex items-center gap-1">
          <StatusPicker className="mr-2" />

          <IconButton>
            <IconHelp />
          </IconButton>
          <IconButton>
            <IconGear />
          </IconButton>
          <IconButton>
            <IconGrid />
          </IconButton>

          <AccountPicker className="ml-2" />
        </div>
      </div>
    </div>
  );
});
