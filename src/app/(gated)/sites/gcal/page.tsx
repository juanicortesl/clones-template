"use client";

import React, { memo } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import CalendarView from "./components/CalendarView";
import EventPopover from "./components/EventPopover";
import CreateEventPopover from "./components/CreateEventPopover";
import { useGCalUI } from "./components/GCalUIContext";
import { NextPage } from "@/types/next";

const GCalPage: NextPage = memo(function GCalPage() {
  const { sidebarVisible, activePopover } = useGCalUI();

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-slate-50 text-gray-800">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {sidebarVisible && <Sidebar />}

        <main
          className={`mr-4 mb-4 flex-1 overflow-hidden ${
            !sidebarVisible ? "ml-4" : ""
          }`}
        >
          <CalendarView />
        </main>
      </div>

      {/* Popovers */}
      {activePopover?.type === "event" && (
        <EventPopover eventId={activePopover.eventId} />
      )}

      {activePopover?.type === "create" && <CreateEventPopover />}
    </div>
  );
});

export default GCalPage;
