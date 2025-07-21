"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FC, ReactNode, useCallback, useState, memo } from "react";
import { z } from "zod";
import { NewMessages } from "../compose/new-messages";
import { ModalProvider } from "../ui/modal";
import { Header } from "./header";
import { MainContent } from "./main-content";
import { PrimarySidebar } from "./primary-sidebar";
import { RightSidebar } from "./right-sidebar";
import { SecondarySidebar } from "./secondary-sidebar";
import { getUpdateSearchParamLink } from "@/lib/utils/url";
import {
  MessageId,
  messageIdSchema,
} from "@/lib/site-mock-backends/gmail/types";
import { useGmailStore } from "@/lib/site-mock-backends/gmail";

type LayoutProps = {
  children?: ReactNode;
};

const Layout: FC<LayoutProps> = memo(function Layout({ children }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const createDraft = useGmailStore((state) => state.createDraft);

  const [isSecondarySidebarOpen, setIsSecondarySidebarOpen] = useState(true);

  const newMessageDraftsOpen = z
    .array(messageIdSchema)
    .parse(searchParams.get("compose")?.trim().split(`,`) ?? []);

  // REF: Delete draft on close
  const setNewMessageDraftsOpen = useCallback(
    (messageIds: MessageId[]) => {
      const link = getUpdateSearchParamLink(
        searchParams,
        "compose",
        messageIds.join(`,`),
      );
      router.push(link);
    },
    [router, searchParams],
  );

  const onNewMessageClose = useCallback(
    (messageId: MessageId) => {
      setNewMessageDraftsOpen(
        newMessageDraftsOpen.filter((id) => id !== messageId),
      );
    },
    [newMessageDraftsOpen, setNewMessageDraftsOpen],
  );

  return (
    <ModalProvider>
      <div id="root-gmail" className="relative flex h-screen bg-[#f8fafd]">
        <PrimarySidebar
          onToggleSecondarySidebar={() =>
            setIsSecondarySidebarOpen((prev) => !prev)
          }
        />
        <div className="flex min-w-0 grow flex-col pb-4">
          <Header />
          <div className="flex min-h-0 grow">
            <SecondarySidebar
              open={isSecondarySidebarOpen}
              onNewMessage={() => {
                const messageId = createDraft();
                setNewMessageDraftsOpen([...newMessageDraftsOpen, messageId]);
              }}
            />
            <MainContent>{children}</MainContent>
            <RightSidebar />
          </div>
        </div>

        <NewMessages
          messageIds={newMessageDraftsOpen}
          onNewMessageClose={onNewMessageClose}
        />
      </div>
    </ModalProvider>
  );
});

export { Layout };
