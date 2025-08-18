"use client";

import { useEffect, memo } from "react";
import { GCalUIProvider } from "./components/GCalUIContext";
import { RecurringModalProvider } from "./components/RecurringModalContext";
import { IconError } from "./components/icons/icon-error";
import {
  gCalMockBackend,
  initializeGCalStore,
  useGCalStore,
} from "@/lib/site-mock-backends/gcal";
import { NextLayout } from "@/types/next";
import { SessionTaskHelper } from "@/lib/site-utils/session-task-helper";

const GCalLayout: NextLayout = memo(function GCalLayout({ children }) {
  useEffect(() => {
    initializeGCalStore();
  }, []);
  const status = useGCalStore((state) => state.status);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="mb-4 text-blue-500">Loading...</div>
          <div className="text-gray-600">
            Please wait while Google Calendar loads
          </div>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center justify-center gap-4 p-6 text-center">
          <IconError className="h-12 w-12 text-red-500" />
          <h1 className="text-2xl font-bold text-gray-800">
            Error Loading Calendar
          </h1>
          <p className="max-w-md text-gray-600">
            The session does not exist or failed to load. Please check your
            session ID and try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <SessionTaskHelper mockBackend={gCalMockBackend} />
      <RecurringModalProvider>
        <GCalUIProvider>
          <div
            id="clone-root"
            className="min-h-screen overflow-x-hidden bg-white font-sans"
          >
            {children}
          </div>
        </GCalUIProvider>
      </RecurringModalProvider>
    </>
  );
});

export default GCalLayout;
