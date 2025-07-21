"use client";

import { AlertCircle } from "lucide-react";
import { useEffect, memo } from "react";
import { Layout } from "./components/layout/layout";
import {
  useGmailStore,
  initializeGmailStore,
} from "@/lib/site-mock-backends/gmail";
import { Spinner } from "@/components/ui/spinner";
import { NextLayout } from "@/lib/types/next";

const GmailLayout: NextLayout = memo(function GmailLayout({ children }) {
  useEffect(() => {
    initializeGmailStore();
  }, []);
  const status = useGmailStore((state) => state.status);

  if (status === "loading") {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-white">
        <Spinner size="lg" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-white p-6 text-center">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <h1 className="text-2xl font-bold text-gray-800">
          Error Loading Session
        </h1>
        <p className="max-w-md text-gray-600">
          The session does not exist or failed to load. Please check your
          session ID and try again.
        </p>
      </div>
    );
  }

  return <Layout>{children}</Layout>;
});

export default GmailLayout;
