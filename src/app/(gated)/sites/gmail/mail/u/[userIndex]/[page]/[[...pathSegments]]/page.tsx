"use client";

import { redirect, useParams } from "next/navigation";
import { FC, memo } from "react";
import { Thread } from "@/app/(gated)/sites/gmail/components/mail/thread";
import { ThreadList } from "@/app/(gated)/sites/gmail/components/mail/thread-list";
import { getPageHref } from "@/app/(gated)/sites/gmail/utils/href";
import { getPageNumberFromPathSegment } from "@/app/(gated)/sites/gmail/utils/pages";
import { Page, threadIdSchema } from "@/lib/site-mock-backends/gmail/types";

type GmailPageParams = {
  userIndex: string;
  page: Page;
  pathSegments?: string[];
};

const GmailPage: FC = memo(function GmailPage() {
  const { page, pathSegments } = useParams<GmailPageParams>();

  const threadIdOrPageNum =
    page === `category` || page === `label`
      ? pathSegments?.[1]
      : pathSegments?.[0];

  if (threadIdOrPageNum == null) {
    return <ThreadList />;
  }

  const pageNumber = getPageNumberFromPathSegment(threadIdOrPageNum);
  if (pageNumber != null) {
    if (pageNumber === 1) {
      redirect(getPageHref(page));
    }
    return <ThreadList />;
  }

  return <Thread threadId={threadIdSchema.parse(threadIdOrPageNum)} />;
});

export default GmailPage;
