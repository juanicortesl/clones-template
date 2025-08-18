"use client";

import React, { useEffect, useRef } from "react";

type ModalProps = {
  children: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
  maxWidth?: string;
  maxHeight?: string;
  preventBackdropClose?: boolean;
};

export const Modal: React.FC<ModalProps> = ({
  children,
  isOpen,
  onClose,
  maxWidth = "md:max-w-md",
  maxHeight = "max-h-[90vh]",
  preventBackdropClose = false,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Handle escape key press
    const handleEscapeKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !preventBackdropClose) {
        onClose();
      }
    };

    // Handle clicking outside the modal
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(e.target as Node) &&
        !preventBackdropClose
      ) {
        onClose();
      }
    };

    if (isOpen) {
      // Add event listeners when modal is open
      document.addEventListener("keydown", handleEscapeKey);
      document.addEventListener("mousedown", handleOutsideClick);

      // Prevent scrolling of background content
      document.body.style.overflow = "hidden";
    }

    // Clean up event listeners
    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
      document.removeEventListener("mousedown", handleOutsideClick);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, preventBackdropClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 transition-opacity">
      <div
        ref={modalRef}
        className={`rounded-3xl bg-white shadow-xl ${maxWidth} ${maxHeight} w-full transform overflow-auto transition-transform`}
      >
        {children}
      </div>
    </div>
  );
};
