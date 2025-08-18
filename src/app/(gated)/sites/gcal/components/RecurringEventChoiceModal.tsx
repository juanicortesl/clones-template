"use client";

import React from "react";
import { Modal } from "./ui/Modal";

export type RecurringEventChoice = "single" | "future" | "all";

export type RecurringEventChoiceModalProps = {
  isOpen: boolean;
  onSelect: (choice: RecurringEventChoice) => void;
  onCancel: () => void;
  showSingleEventOption?: boolean;
  title?: string;
};

export const RecurringEventChoiceModal: React.FC<
  RecurringEventChoiceModalProps
> = ({
  isOpen,
  onSelect,
  onCancel,
  showSingleEventOption = true,
  title = "Edit recurring event",
}) => {
  const [selectedOption, setSelectedOption] =
    React.useState<RecurringEventChoice>("future");

  if (!isOpen) return null;

  const handleSubmit = () => {
    onSelect(selectedOption);
  };

  return (
    <Modal isOpen={isOpen} onClose={onCancel} maxWidth="max-w-xs">
      <div className="p-5">
        {/* Modal Title */}
        <h2 className="mb-4 text-2xl font-normal text-gray-800">{title}</h2>

        {/* Modal Options as Radio Buttons */}
        <div className="flex flex-col gap-3">
          {showSingleEventOption && (
            <label className="flex cursor-pointer items-center">
              <input
                type="radio"
                name="recurringChoice"
                value="single"
                checked={selectedOption === "single"}
                onChange={() => setSelectedOption("single")}
                className="mx-3 my-1 h-5 w-5 text-blue-600"
              />
              <span className="text-sm text-gray-700">This event</span>
            </label>
          )}

          <label className="flex cursor-pointer items-center">
            <input
              type="radio"
              name="recurringChoice"
              value="future"
              checked={selectedOption === "future"}
              onChange={() => setSelectedOption("future")}
              className="mx-3 my-1 h-5 w-5 text-blue-600"
            />
            <span className="text-sm text-gray-700">
              This and following events
            </span>
          </label>

          <label className="flex cursor-pointer items-center">
            <input
              type="radio"
              name="recurringChoice"
              value="all"
              checked={selectedOption === "all"}
              onChange={() => setSelectedOption("all")}
              className="mx-3 my-1 h-5 w-5 text-blue-600"
            />
            <span className="text-sm text-gray-700">All events</span>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-full px-4 py-2 text-sm font-medium text-blue-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            OK
          </button>
        </div>
      </div>
    </Modal>
  );
};
