import {
  CSSProperties,
  FC,
  HTMLAttributes,
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import _ from "lodash";
import { useGCalUI } from "./GCalUIContext";
import { Button } from "./ui/Button";
import { IconClose } from "./icons/icon-close";
import { cn } from "@/lib/utils/classname";

const MIN_POPOVER_HEIGHT_PX = 180;
const MIN_DISTANCE_FROM_EDGE_PX = 30;
const DISTANCE_FROM_ANCHOR_PX = 8;

type BasePopoverProps = {
  headerContent?: ReactNode;
  headerClassName?: string;
  content: ReactNode;
  contentClassName?: string;
  footerContent?: ReactNode;
  footerClassName?: string;
  draggable?: boolean;
};

type PopoverProps = BasePopoverProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof BasePopoverProps>;

export const Popover: FC<PopoverProps> = ({
  headerContent,
  headerClassName,
  content,
  contentClassName,
  footerContent,
  footerClassName,
  draggable = false,
  className,
  style,
  ...passProps
}) => {
  const { activePopover, closePopover } = useGCalUI();

  const [popoverStyle, setPopoverStyle] = useState<CSSProperties>({});
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const popoverRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!popoverRef.current) {
      return;
    }

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const popoverWidth = popoverRef.current.offsetWidth;
    const popoverHeight = popoverRef.current.offsetHeight;
    const maxLeft = viewportWidth - popoverWidth - MIN_DISTANCE_FROM_EDGE_PX;
    const maxTop = viewportHeight - popoverHeight - MIN_DISTANCE_FROM_EDGE_PX;

    const { left, top } = (() => {
      if (activePopover?.anchorRect == null) {
        return {
          left: viewportWidth / 2 - popoverWidth / 2,
          top: clampTop(viewportHeight / 3, maxTop),
        };
      }

      const { x, y, width } = activePopover.anchorRect;

      // Start with position on the left of the anchor
      let left = x - popoverWidth - DISTANCE_FROM_ANCHOR_PX;

      // If there's not enough space on the left, try the right side
      if (left < MIN_DISTANCE_FROM_EDGE_PX) {
        left = x + width + DISTANCE_FROM_ANCHOR_PX;

        // If still not enough space, center it
        if (left > maxLeft) {
          left = viewportWidth / 2 - popoverWidth / 2;
        }
      }

      const top = clampTop(y, maxTop);

      return { left, top };
    })();

    const maxHeight = viewportHeight - MIN_DISTANCE_FROM_EDGE_PX - top;

    setPopoverStyle({
      left: `${left}px`,
      top: `${top}px`,
      maxHeight: `${maxHeight}px`,
    });
  }, [activePopover?.anchorRect]);

  // Handle dragging
  const handleDragStart = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!popoverRef.current) {
      return;
    }
    const rect = popoverRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setIsDragging(true);
  }, []);

  const handleDragMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || !popoverRef.current) {
        return;
      }

      const viewportHeight = window.innerHeight;
      const maxTop =
        viewportHeight - MIN_POPOVER_HEIGHT_PX - MIN_DISTANCE_FROM_EDGE_PX;

      // Calculate new position
      const left = e.clientX - dragOffset.x;
      const top = clampTop(e.clientY - dragOffset.y, maxTop);

      const maxHeight = viewportHeight - MIN_DISTANCE_FROM_EDGE_PX - top;

      setPopoverStyle({
        left: `${left}px`,
        top: `${top}px`,
        maxHeight: `${maxHeight}px`,
      });
    },
    [isDragging, dragOffset],
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Set up global mouse event listeners for dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleDragMove);
      window.addEventListener("mouseup", handleDragEnd);
    }

    return () => {
      window.removeEventListener("mousemove", handleDragMove);
      window.removeEventListener("mouseup", handleDragEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDragging]);

  return (
    <div
      className="fixed inset-0 z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closePopover();
        }
      }}
    >
      <div
        {...passProps}
        ref={popoverRef}
        className={cn(
          "fixed flex flex-col rounded-3xl border border-slate-200 bg-slate-50 text-sm shadow-xl",
          className,
        )}
        style={{ ...popoverStyle, ...style }}
      >
        <div
          className={cn(
            "relative flex h-10 shrink-0 items-center justify-end gap-2 rounded-t-3xl px-3",
            headerClassName,
          )}
        >
          {draggable && (
            <div
              className="absolute inset-0 cursor-move rounded-t-3xl hover:bg-slate-100"
              onMouseDown={handleDragStart}
            />
          )}
          {headerContent && (
            <div className="relative flex items-center justify-center">
              {headerContent}
            </div>
          )}
          <Button
            onClick={closePopover}
            variant="icon"
            size="circle"
            className="relative text-gray-500"
            aria-label="Close"
          >
            <IconClose />
          </Button>
        </div>

        <div
          className={cn(
            "flex flex-col gap-4 overflow-auto p-4",
            contentClassName,
          )}
        >
          {content}
        </div>

        {footerContent && (
          <div className={cn("shrink-0 rounded-b-3xl p-4", footerClassName)}>
            {footerContent}
          </div>
        )}
      </div>
    </div>
  );
};

function clampTop(top: number, maxTop: number): number {
  return _.clamp(top, MIN_DISTANCE_FROM_EDGE_PX, maxTop);
}
