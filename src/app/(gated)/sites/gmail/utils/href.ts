import {
  getCurrentCategoryByPathname,
  getCurrentLabelSlugByPathname,
  getCurrentPageByPathname,
} from "./pages";
import { safeExecNullable } from "@/lib/utils/error";
import {
  INBOX,
  Label,
  Page,
  SPAM,
  ThreadId,
  TRASH,
} from "@/lib/site-mock-backends/gmail/types";

export function getPageHref(
  page: Page,
  {
    labelSlug,
    pageNumber = 1,
    threadId,
  }: {
    labelSlug?: string;
    pageNumber?: number;
    threadId?: ThreadId;
  } = {},
): string {
  const segments = [
    `mail`,
    `u`,
    `0`,
    page,
    labelSlug ? encodeURIComponent(labelSlug) : undefined,
    threadId ?? (pageNumber > 1 && `p${pageNumber}`),
  ].filter((s) => s);
  return `/${segments.join(`/`)}`;
}

export function getPageHrefForLabel(label: Label): string {
  if (label.id === INBOX) {
    return getPageHref(`inbox`);
  }
  if (label.id === SPAM) {
    return getPageHref(`spam`);
  }
  if (label.id === TRASH) {
    return getPageHref(`trash`);
  }
  return getPageHref(`label`, { labelSlug: label.name });
}

export function getThreadListHref(pathname: string, pageNumber = 1): string {
  const page = getCurrentPageByPathname(pathname);
  const category = safeExecNullable(() =>
    getCurrentCategoryByPathname(pathname),
  );
  const labelSlug = safeExecNullable(() =>
    getCurrentLabelSlugByPathname(pathname),
  );
  return getPageHref(page, {
    labelSlug: category ?? labelSlug ?? undefined,
    pageNumber,
  });
}

// We pass in the pathname instead of relying on `location.pathname`
// so that components which call this function need to use `usePathname()`
// and re-render when the pathname changes, ensuring the mail link is up-to-date.
export function getThreadHref(pathname: string, threadId: ThreadId): string {
  const page = getCurrentPageByPathname(pathname);
  const category = safeExecNullable(() =>
    getCurrentCategoryByPathname(pathname),
  );
  const labelSlug = safeExecNullable(() =>
    getCurrentLabelSlugByPathname(pathname),
  );
  return getPageHref(page, {
    labelSlug: category ?? labelSlug ?? undefined,
    threadId,
  });
}
