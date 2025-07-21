import {
  Category,
  categorySchema,
  Page,
  pageSchema,
} from "@/lib/site-mock-backends/gmail/types";
import { assertNever, nn } from "@/lib/utils/types";

export function getPageDisplayName(page: Page): string {
  switch (page) {
    case "inbox":
      return "Inbox";
    case "starred":
      return "Starred";
    case "snoozed":
      return "Snoozed";
    case "sent":
      return "Sent";
    case "drafts":
      return "Drafts";
    case "imp":
      return "Important";
    case "scheduled":
      return "Scheduled";
    case "all":
      return "All Mail";
    case "spam":
      return "Spam";
    case "trash":
      return "Trash";
    case "category":
      return "Category";
    case "label":
      return "Label";
    default:
      assertNever(page, `Unknown page`);
  }
}

export function getPageNumber(pathname: string): number {
  const lastSegment = pathname.split("/").pop();
  if (!lastSegment) {
    return 1;
  }
  return getPageNumberFromPathSegment(lastSegment) ?? 1;
}

export function getPageNumberFromPathSegment(segment: string): number | null {
  const match = segment.match(/^p(\d+)$/);
  if (match == null) {
    return null;
  }
  return Number(match[1]);
}

export function getCurrentPageByPathname(pathname: string): Page {
  const match = pathname.match(/\/mail\/u\/\d+\/([^/]+)/);
  return pageSchema.parse(match?.[1]);
}

export function getCurrentCategoryByPathname(pathname: string): Category {
  const match = pathname.match(/\/mail\/u\/\d+\/category\/([^/]+)/);
  return categorySchema.parse(match?.[1]);
}

export function getCurrentLabelSlugByPathname(pathname: string): string {
  const match = pathname.match(/\/mail\/u\/\d+\/label\/([^/]+)/);
  return decodeURIComponent(nn(match?.[1]));
}
