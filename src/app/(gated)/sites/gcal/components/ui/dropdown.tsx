"use client";

import {
  useState,
  useRef,
  useEffect,
  ReactNode,
  useCallback,
  RefObject,
  CSSProperties,
  HTMLAttributes,
  memo,
  useLayoutEffect,
} from "react";
import { createPortal } from "react-dom";
import _ from "lodash";
import { cn } from "@/lib/utils/classname";

const MIN_DISTANCE_FROM_EDGE_PX = 16;

type RenderTriggerParams<T extends HTMLElement> = {
  onClick: () => void;
  ref: RefObject<T | null>;
  isOpen: boolean;
};

type RenderChildrenParams = {
  onClose: () => void;
};

type DropdownProps<Trigger extends HTMLElement> = {
  renderTrigger: (params: RenderTriggerParams<Trigger>) => ReactNode;
  renderChildren: (params: RenderChildrenParams) => ReactNode;
  ref?: RefObject<HTMLDivElement | null>;
  portalRef?: RefObject<HTMLElement | null>;
  triggerRef?: RefObject<Trigger | null>;
  open?: boolean;
  matchTriggerWidth?: boolean;
} & HTMLAttributes<HTMLDivElement>;

function Dropdown_<Trigger extends HTMLElement>({
  renderTrigger,
  renderChildren,
  ref: refProp,
  portalRef,
  triggerRef: triggerRefProp,
  open: openProp,
  matchTriggerWidth,
  className,
  style,
  ...passProps
}: DropdownProps<Trigger>) {
  const [openState, setOpenState] = useState(false);
  const toggleOpenState = useCallback(() => {
    setOpenState((prev) => !prev);
  }, []);
  const closeDropdown = useCallback(() => {
    setOpenState(false);
  }, []);
  const isOpen = openProp ?? openState;

  const triggerRefInternal = useRef<Trigger>(null);
  const triggerRef = triggerRefProp ?? triggerRefInternal;
  const dropdownRefInternal = useRef<HTMLDivElement>(null);
  const dropdownRef = refProp ?? dropdownRefInternal;

  const [dropdownStyle, setDropdownStyle] = useState<CSSProperties | undefined>(
    undefined,
  );
  const updateDropdownStyle = useCallback(() => {
    const triggerEl = triggerRef.current;
    const dropdownEl = dropdownRef.current;
    if (triggerEl == null || dropdownEl == null) {
      return;
    }
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const triggerRect = triggerEl.getBoundingClientRect();
    const maxLeft =
      viewportWidth - dropdownEl.offsetWidth - MIN_DISTANCE_FROM_EDGE_PX;
    const maxTop =
      viewportHeight - dropdownEl.offsetHeight - MIN_DISTANCE_FROM_EDGE_PX;

    setDropdownStyle({
      top: _.clamp(triggerRect.bottom, maxTop),
      left: _.clamp(triggerRect.left, maxLeft),
      ...(matchTriggerWidth ? { width: triggerRect.width } : {}),
    });
  }, [triggerRef, dropdownRef, matchTriggerWidth]);
  useLayoutEffect(() => {
    if (isOpen) {
      updateDropdownStyle();
    }
  }, [isOpen, updateDropdownStyle]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      for (const ref of [triggerRef, dropdownRef, portalRef]) {
        if (ref?.current?.contains(event.target as Node)) {
          return;
        }
      }
      closeDropdown();
    };

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [closeDropdown, dropdownRef, triggerRef, portalRef]);

  const dropdown = isOpen ? (
    <div
      {...passProps}
      ref={dropdownRef}
      className={cn(
        "fixed z-50 w-48 rounded-md border border-gray-200 bg-white text-sm shadow-lg",
        className,
      )}
      style={{ ...dropdownStyle, ...style }}
    >
      {renderChildren({ onClose: closeDropdown })}
    </div>
  ) : null;

  return (
    <>
      {renderTrigger({ onClick: toggleOpenState, ref: triggerRef, isOpen })}
      {createPortal(dropdown, portalRef?.current ?? document.body)}
    </>
  );
}

export const Dropdown = memo(Dropdown_) as typeof Dropdown_;
