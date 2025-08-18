import { IFuseOptions } from "fuse.js";
import { produce } from "immer";
import Image from "next/image";
import { FC, useCallback, useEffect, useRef, useState } from "react";
import { IconCheck } from "../icons/icon-check";
import { Avatar } from "../ui/avatar";
import { DropdownOption } from "../ui/dropdown-option";
import { DropdownOptions } from "../ui/dropdown-options";
import { IconButton } from "../ui/icon-button";
import { isValidEmail } from "@/lib/utils/email";
import { fuzzySearch } from "@/lib/utils/fuzzy";
import { act } from "@/lib/utils/event-handlers";
import { cn } from "@/lib/utils/classname";
import { User } from "@/lib/site-mock-backends/gmail/types";
import {
  useUsers,
  useUsersRecord,
} from "@/lib/site-mock-backends/gmail/selectors";
import { useGmailStore } from "@/lib/site-mock-backends/gmail";
import iconClose from "@/app/(gated)/sites/gmail/assets/images/icon-close.png";

const FUZZY_SEARCH_OPTIONS: IFuseOptions<User> = {
  keys: ["name", "email"],
};

type EmailFieldProps = {
  label: string;
  initialEmails: string[];
  onChange: (emails: string[]) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
};

export const EmailField: FC<EmailFieldProps> = ({
  label,
  initialEmails,
  onChange,
  inputRef,
}) => {
  const usersRecord = useUsersRecord();
  const users = useUsers();

  const [value, setValue] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedUsers(
      initialEmails.map((email) => usersRecord[email] ?? { email }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    onChange([
      ...selectedUsers.map((c) => c.email),
      ...value.split(/[\s,]+/).filter(isValidEmail),
    ]);
  }, [value, selectedUsers, onChange]);

  /*
   * User pills
   */

  const [pillSelectionIndex, setPillSelectionIndex] = useState<number | null>(
    null,
  );
  const resetPills = useCallback(() => {
    setPillSelectionIndex(null);
  }, []);

  const removePill = (i: number): void => {
    setSelectedUsers(
      produce((draft) => {
        draft.splice(i, 1);
      }),
    );
  };

  const onContainerBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      resetPills();
    }
  };

  const goToNextPill = () => {
    setPillSelectionIndex((prev) => {
      if (prev == null) {
        return null;
      }
      if (prev >= selectedUsers.length - 1) {
        return selectedUsers.length - 1;
      }
      return prev + 1;
    });
  };

  const goToPrevPill = () => {
    setPillSelectionIndex((prev) => {
      if (prev == null) {
        return null;
      }
      if (prev <= 0) {
        return 0;
      }
      return prev - 1;
    });
  };

  const goToFirstPill = () => {
    setPillSelectionIndex(0);
  };

  const goToLastPill = () => {
    setPillSelectionIndex(selectedUsers.length - 1);
  };

  const onContainerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
    if (selectedUsers.length === 0 || pillSelectionIndex == null) {
      return;
    }
    switch (e.key) {
      case "ArrowLeft":
        return act(e, goToPrevPill);
      case "ArrowRight":
        return act(e, () => {
          if (pillSelectionIndex >= selectedUsers.length - 1) {
            inputRef.current?.focus();
          } else {
            goToNextPill();
          }
        });
      case "ArrowUp":
        return act(e, goToFirstPill);
      case "ArrowDown":
        return act(e, goToLastPill);
      case "Backspace":
      case "Delete":
        return act(e, () => {
          removePill(pillSelectionIndex);
          goToPrevPill();
          if (selectedUsers.length <= 1) {
            inputRef.current?.focus();
          }
        });
    }
  };

  /*
   * Suggestions
   */

  const [suggestions, setSuggestions] = useState<User[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionSelectionIndex, setSuggestionSelectionIndex] = useState(0);

  const setUserSuggestions = useCallback((users: User[]) => {
    setSuggestions(users);
    setShowSuggestions(users.length > 0);
    setSuggestionSelectionIndex(0);
  }, []);

  useEffect(() => {
    const searchValue = value.trim();
    if (searchValue === "") {
      setUserSuggestions([]);
      return;
    }

    const results = fuzzySearch(users, searchValue, FUZZY_SEARCH_OPTIONS);
    setUserSuggestions(
      [
        ...(isValidEmail(searchValue) ? [{ email: searchValue }] : []),
        ...results.map((result) => result.item),
      ].slice(0, 8),
    );
  }, [value, users, setUserSuggestions]);

  const handleSelectSuggestion = (user: User): void => {
    if (selectedUsers.some((c) => c.email === user.email)) {
      return;
    }
    setSelectedUsers(
      produce((draft) => {
        draft.push(user);
      }),
    );
    setValue("");
    inputRef.current?.focus();
  };

  const onInputFocus = () => {
    setShowSuggestions(suggestions.length > 0);
  };

  const onInputBlur = () => {
    setShowSuggestions(false);
  };

  const goToNextSuggestion = () => {
    setSuggestionSelectionIndex((prev) => (prev + 1) % suggestions.length);
  };

  const goToPrevSuggestion = () => {
    setSuggestionSelectionIndex((prev) =>
      prev <= 0 ? suggestions.length - 1 : prev - 1,
    );
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    const canGoToPills = value === `` && selectedUsers.length > 0;
    if (canGoToPills && (e.key === `ArrowLeft` || e.key === `Backspace`)) {
      return act(e, () => {
        setPillSelectionIndex(selectedUsers.length - 1);
        containerRef.current?.focus();
      });
    }

    const suggestionsOpen = showSuggestions && suggestions.length > 0;
    if (suggestionsOpen) {
      if (e.key === `ArrowDown`) {
        return act(e, goToNextSuggestion);
      } else if (e.key === `ArrowUp`) {
        return act(e, goToPrevSuggestion);
      } else if (e.key === `Enter` || (e.key === `Tab` && !e.shiftKey)) {
        return act(e, () =>
          handleSelectSuggestion(suggestions[suggestionSelectionIndex]!),
        );
      } else if (e.key === `Escape`) {
        return act(e, () => setShowSuggestions(false));
      }
    }

    if (e.key === `ArrowLeft` || e.key === `ArrowRight`) {
      return setShowSuggestions(suggestions.length > 0);
    }
  };

  return (
    <div className="flex items-start gap-2.5">
      <div className="flex h-6 items-center">{label}</div>
      <div
        className="relative flex w-full flex-wrap items-center gap-2 outline-hidden"
        tabIndex={-1}
        ref={containerRef}
        onBlur={onContainerBlur}
        onKeyDown={onContainerKeyDown}
      >
        {selectedUsers.map((user, i) => {
          const isSelected = pillSelectionIndex === i;
          return (
            <div
              key={user.email}
              className={cn(
                "flex items-center gap-2 rounded-[525.5px] bg-[rgb(254,247,224)] pr-1.5 text-[14px] font-bold text-[rgb(95,99,104)] outline outline-[rgb(251,188,4)] hover:bg-[rgb(254,239,195)] hover:text-[rgb(32,33,36)]",
                isSelected &&
                  "bg-[rgb(253,214,99)] text-[rgb(60,64,67)] outline-2 outline-[rgb(32,33,36)] hover:bg-[rgb(252,201,52)]",
              )}
              onClick={() => setPillSelectionIndex(i)}
            >
              <Avatar src={user.avatar} className="h-6 w-6" />
              {user.name || user.email}
              <IconButton
                variant="smol"
                className="cursor-default hover:bg-transparent"
                onClick={(e) => {
                  act(e, () => {
                    removePill(i);
                    inputRef.current?.focus();
                  });
                }}
              >
                <Image src={iconClose} alt={`Remove ${user.name}`} />
              </IconButton>
            </div>
          );
        })}
        <input
          ref={inputRef}
          type="text"
          className="h-6 min-w-[100px] grow outline-hidden"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={onInputFocus}
          onBlur={onInputBlur}
          onKeyDown={onInputKeyDown}
        />
        {showSuggestions && (
          <div
            className="absolute top-full left-0 z-10 mt-1 bg-white"
            onMouseDown={(e) => {
              e.preventDefault();
            }}
          >
            <DropdownOptions className="w-[420px] shadow-[0_1px_3px_0_rgba(60,64,67,.3),0_4px_8px_3px_rgba(60,64,67,.15)]">
              {suggestions.map((user, i) => {
                const isKeyboardSelected = suggestionSelectionIndex === i;
                const alreadySelected = selectedUsers.some(
                  (c) => c.email === user.email,
                );
                return (
                  <DropdownOption
                    key={user.email}
                    onClick={() => {
                      handleSelectSuggestion(user);
                    }}
                    className={cn(
                      "relative",
                      isKeyboardSelected && "bg-gray-200 hover:bg-gray-200",
                      alreadySelected && "cursor-default",
                    )}
                  >
                    <div
                      className={cn(
                        "flex items-center gap-3",
                        alreadySelected && "opacity-50",
                      )}
                    >
                      <Avatar src={user.avatar} />
                      <div className="flex flex-col gap-0.5">
                        <div className="text-sm font-medium">
                          {user.name || user.email}
                        </div>
                        <div className="text-xs text-gray-500">
                          {user.email}
                        </div>
                      </div>
                    </div>
                    {alreadySelected && (
                      <div className="absolute right-4 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                        <IconCheck />
                      </div>
                    )}
                  </DropdownOption>
                );
              })}
            </DropdownOptions>
          </div>
        )}
      </div>
    </div>
  );
};
