import { FC, memo } from "react";
import { IconSearch } from "../icons/icon-search";
import { IconFilter } from "../icons/icon-filter";
import { IconButton } from "./icon-button";

export const SearchBar: FC = memo(function SearchBar() {
  return (
    <div className="flex h-12 max-w-[720px] grow items-center gap-1 rounded-3xl bg-[#e9eef6] pr-2 pl-1">
      <IconButton>
        <IconSearch />
      </IconButton>

      <input
        className="grow bg-transparent outline-hidden placeholder:text-gray-700"
        type="text"
        placeholder="Search mail"
      />

      <IconButton>
        <IconFilter />
      </IconButton>
    </div>
  );
});
