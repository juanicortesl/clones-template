"use client";

import React, { createContext, useContext, useRef, useState } from "react";
import {
  RecurringEventChoice,
  RecurringEventChoiceModal,
} from "./RecurringEventChoiceModal";

type RecurringModalContextType = {
  promptForEditRecurrenceMode: (options?: {
    showSingleEventOption?: boolean;
    title?: string;
  }) => Promise<RecurringEventChoice>;
};

const RecurringModalContext = createContext<
  RecurringModalContextType | undefined
>(undefined);

type RecurringModalProviderProps = {
  children: React.ReactNode;
};

export const RecurringModalProvider: React.FC<RecurringModalProviderProps> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showSingleEventOption, setShowSingleEventOption] = useState(true);
  const [title, setTitle] = useState("Edit recurring event");

  // Store the promise callbacks to resolve/reject later
  const pendingPromise = useRef<{
    resolve: (value: RecurringEventChoice) => void;
    reject: () => void;
  } | null>(null);

  const promptForEditRecurrenceMode = (options?: {
    showSingleEventOption?: boolean;
    title?: string;
  }): Promise<RecurringEventChoice> => {
    // Set modal options
    setShowSingleEventOption(options?.showSingleEventOption !== false);
    setTitle(options?.title || "Edit recurring event");

    // Open the modal
    setIsOpen(true);

    // Return a promise that will be resolved when the user makes a choice
    return new Promise<RecurringEventChoice>((resolve, reject) => {
      pendingPromise.current = { resolve, reject };
    });
  };

  const handleSelect = (choice: RecurringEventChoice) => {
    if (pendingPromise.current) {
      pendingPromise.current.resolve(choice);
      pendingPromise.current = null;
    }
    setIsOpen(false);
  };

  const handleCancel = () => {
    if (pendingPromise.current) {
      pendingPromise.current.reject();
      pendingPromise.current = null;
    }
    setIsOpen(false);
  };

  return (
    <RecurringModalContext.Provider value={{ promptForEditRecurrenceMode }}>
      {children}
      <RecurringEventChoiceModal
        isOpen={isOpen}
        onSelect={handleSelect}
        onCancel={handleCancel}
        showSingleEventOption={showSingleEventOption}
        title={title}
      />
    </RecurringModalContext.Provider>
  );
};

// Helper hook to use the context
export const useRecurringModal = (): RecurringModalContextType => {
  const context = useContext(RecurringModalContext);

  if (!context) {
    throw new Error(
      "useRecurringModal must be used within a RecurringModalProvider",
    );
  }

  return context;
};
