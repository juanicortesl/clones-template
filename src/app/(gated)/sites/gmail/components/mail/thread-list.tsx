"use client";

import { produce } from "immer";
import { FC, use, useCallback, useState, memo } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  getCurrentPageByPathname,
  getPageDisplayName,
  getPageNumber,
} from "../../utils/pages";
import { Checkbox } from "../ui/checkbox";
import { ConfirmModal } from "../ui/confirm-modal";
import { ThreadControls } from "../ui/thread-controls";
import { ThreadListControls } from "../ui/thread-list-controls";
import { ModalContext } from "../ui/modal";
import { Pagination } from "../ui/pagination";
import { getThreadListHref } from "../../utils/href";
import { Dropdown } from "../ui/dropdown";
import { DropdownOptions } from "../ui/dropdown-options";
import { DropdownOption } from "../ui/dropdown-option";
import { isThreadStarred, isThreadUnread } from "../../utils/thread";
import iconScheduled from "../../assets/images/icon-scheduled.png";
import { Button } from "../ui/button";
import { IconButton } from "../ui/icon-button";
import { ThreadListFooter } from "./thread-list-footer";
import { ThreadListEntry } from "./thread-list-entry";
import { ThreadListHeader } from "./thread-list-header";
import { ThreadId } from "@/lib/site-mock-backends/gmail/types";
import {
  useOperations,
  useThreads,
} from "@/lib/site-mock-backends/gmail/selectors";
import { cn } from "@/lib/utils/classname";
import iconDropdown from "@/app/(gated)/sites/gmail/assets/images/icon-dropdown.png";

export const ThreadList: FC = memo(function ThreadList() {
  const router = useRouter();
  const pathname = usePathname();
  const page = getCurrentPageByPathname(pathname);

  const threadsPerPage = 50;
  const pageNumber = getPageNumber(pathname);
  const threadsSliceStart = threadsPerPage * (pageNumber - 1);
  const threadsSliceEnd = threadsPerPage * pageNumber;

  const threads = useThreads(pathname);
  const threadsOnPage = threads.slice(threadsSliceStart, threadsSliceEnd);
  const hasPrevPage = pageNumber > 1;
  const hasNextPage = threadsSliceEnd < threads.length;

  const { emptyTrash, emptySpam } = useOperations();
  const { openModal, closeModal } = use(ModalContext);

  const [selectedThreadIds, setSelectedThreadIds] = useState<Set<ThreadId>>(
    new Set(),
  );

  const selectAll = useCallback(() => {
    setSelectedThreadIds(new Set(threadsOnPage.map((t) => t.id)));
  }, [threadsOnPage]);
  const selectNone = useCallback(() => {
    setSelectedThreadIds(new Set());
  }, []);

  const selectRead = useCallback(() => {
    setSelectedThreadIds(
      new Set(threadsOnPage.filter((t) => !isThreadUnread(t)).map((t) => t.id)),
    );
  }, [threadsOnPage]);
  const selectUnread = useCallback(() => {
    setSelectedThreadIds(
      new Set(threadsOnPage.filter((t) => isThreadUnread(t)).map((t) => t.id)),
    );
  }, [threadsOnPage]);

  const selectStarred = useCallback(() => {
    setSelectedThreadIds(
      new Set(threadsOnPage.filter(isThreadStarred).map((t) => t.id)),
    );
  }, [threadsOnPage]);
  const selectUnstarred = useCallback(() => {
    setSelectedThreadIds(
      new Set(
        threadsOnPage.filter((t) => !isThreadStarred(t)).map((t) => t.id),
      ),
    );
  }, [threadsOnPage]);

  const toggleSelectAll = useCallback(() => {
    setSelectedThreadIds(
      produce((draft) => {
        if (draft.size > 0) {
          draft.clear();
        } else {
          threadsOnPage.forEach((thread) => draft.add(thread.id));
        }
      }),
    );
  }, [threadsOnPage]);

  const toggleSelect = useCallback((id: ThreadId) => {
    setSelectedThreadIds(
      produce((draft) => {
        if (draft.has(id)) {
          draft.delete(id);
        } else {
          draft.add(id);
        }
      }),
    );
  }, []);

  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between py-1 pr-4 pl-2">
        <div className="flex items-center gap-2">
          <div className="flex items-center">
            <Checkbox
              className={cn(`rounded px-0.5`)}
              active={
                selectedThreadIds.size > 0 &&
                selectedThreadIds.size >= threadsOnPage.length
                  ? true
                  : selectedThreadIds.size > 0
                    ? `partial`
                    : false
              }
              onClick={toggleSelectAll}
            />
            <Dropdown
              renderTrigger={({ onClick }) => (
                <IconButton
                  variant="smol"
                  className="h-9 rounded"
                  onClick={onClick}
                >
                  <Image
                    className="h-5 w-5 max-w-none"
                    src={iconDropdown}
                    alt="Show details"
                  />
                </IconButton>
              )}
            >
              <DropdownOptions>
                <DropdownOption onClick={selectAll}>All</DropdownOption>
                <DropdownOption onClick={selectNone}>None</DropdownOption>
                <DropdownOption onClick={selectRead}>Read</DropdownOption>
                <DropdownOption onClick={selectUnread}>Unread</DropdownOption>
                <DropdownOption onClick={selectStarred}>Starred</DropdownOption>
                <DropdownOption onClick={selectUnstarred}>
                  Unstarred
                </DropdownOption>
              </DropdownOptions>
            </Dropdown>
          </div>

          {selectedThreadIds.size > 0 ? (
            <ThreadControls
              selectedThreadIds={[...selectedThreadIds]}
              clearSelection={selectNone}
            />
          ) : (
            <ThreadListControls threadsOnPage={threadsOnPage} />
          )}
        </div>

        <Pagination
          text={`${threadsSliceStart + 1}-${Math.min(threadsSliceEnd, threads.length)} of ${threads.length}`}
          onPrev={
            hasPrevPage
              ? () => {
                  router.push(getThreadListHref(pathname, pageNumber - 1));
                }
              : undefined
          }
          onNext={
            hasNextPage
              ? () => {
                  router.push(getThreadListHref(pathname, pageNumber + 1));
                }
              : undefined
          }
        />
      </div>

      {page === `scheduled` && (
        <ThreadListHeader className="justify-start gap-2">
          <Image src={iconScheduled} alt="Scheduled" className="h-6 w-6" />
          Messages in Scheduled will be sent at their scheduled time.
        </ThreadListHeader>
      )}

      {page === `spam` && (
        <ThreadListHeader>
          Messages that have been in Spam more than 30 days will be
          automatically deleted.
          <Button
            variant="ghost-primary"
            shape="rectangle"
            onClick={() =>
              openModal(
                <ConfirmModal
                  title="Confirm deleting messages"
                  description={`This action will affect ${threads.length} conversations in Spam. Are you sure you want to continue?`}
                  onConfirm={() => {
                    emptySpam();
                  }}
                  showCancel
                />,
              )
            }
          >
            Delete all spam messages now
          </Button>
        </ThreadListHeader>
      )}

      {page === `trash` && (
        <ThreadListHeader>
          Messages that have been in Trash more than 30 days will be
          automatically deleted.
          <Button
            variant="ghost-primary"
            shape="rectangle"
            onClick={() =>
              openModal(
                <ConfirmModal
                  title="Confirm deleting messages"
                  description={`This action will affect ${threads.length} conversations in Trash. Are you sure you want to continue?`}
                  onConfirm={() => {
                    emptyTrash();
                  }}
                  showCancel
                />,
              )
            }
          >
            Empty Trash now
          </Button>
        </ThreadListHeader>
      )}

      <div className="flex flex-col overflow-auto">
        {threadsOnPage.length > 0 ? (
          threadsOnPage.map((thread) => (
            <ThreadListEntry
              key={thread.id}
              thread={thread}
              selected={selectedThreadIds.has(thread.id)}
              toggleSelect={toggleSelect}
            />
          ))
        ) : (
          <div className="flex h-10 shrink-0 items-center justify-center border-b text-sm">
            No conversations in {getPageDisplayName(page)}.
          </div>
        )}

        <ThreadListFooter />
      </div>
    </div>
  );
});
