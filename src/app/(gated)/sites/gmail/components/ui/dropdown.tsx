import Image from "next/image";
import {
  FC,
  ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  memo,
} from "react";
import { IconButton } from "./icon-button";
import iconDropdown from "@/app/(gated)/sites/gmail/assets/images/icon-dropdown.png";
import { cn } from "@/lib/utils/classname";

type RenderTriggerFn = (props: {
  onClick: () => void;
  isOpen: boolean;
}) => ReactNode;

type DropdownPosition = "top" | "bottom";

type DropdownProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  renderTrigger?: RenderTriggerFn;
  preferredPosition?: DropdownPosition;
  closeOnContentClick?: boolean;
  stopPropagationOnClick?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
};

export const Dropdown: FC<DropdownProps> = memo(function Dropdown({
  children,
  className,
  contentClassName,
  renderTrigger = defaultRenderTrigger,
  preferredPosition = "bottom",
  closeOnContentClick = true,
  stopPropagationOnClick = false,
  onOpenChange,
}) {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    onOpenChange?.(isOpen);
  }, [isOpen, onOpenChange]);

  const [position, setPosition] = useState<DropdownPosition>(preferredPosition);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const onClick = (): void => {
    setIsOpen((prev) => !prev);
    if (!isOpen) {
      setPosition(preferredPosition);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleMousedownOutside);
    return () => {
      document.removeEventListener("mousedown", handleMousedownOutside);
    };

    function handleMousedownOutside(event: MouseEvent): void {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
  }, []);

  useLayoutEffect(() => {
    if (!isOpen || !contentRef.current || !containerRef.current) {
      return;
    }

    const contentRect = contentRef.current.getBoundingClientRect();
    const triggerRect = containerRef.current.getBoundingClientRect();
    const viewportHeight = document.documentElement.clientHeight;

    const spaceBelow = viewportHeight - triggerRect.bottom;
    const spaceAbove = triggerRect.top;

    if (
      position === "bottom" &&
      contentRect.height > spaceBelow &&
      spaceAbove > spaceBelow
    ) {
      setPosition("top");
    } else if (
      position === "top" &&
      contentRect.height > spaceAbove &&
      spaceBelow > spaceAbove
    ) {
      setPosition("bottom");
    }
  }, [isOpen, position]);

  return (
    <div
      className={cn("relative", className)}
      ref={containerRef}
      onClick={(e) => {
        if (stopPropagationOnClick) {
          e.stopPropagation();
        }
      }}
    >
      {renderTrigger({ onClick, isOpen })}

      {isOpen && (
        <div
          ref={contentRef}
          className={cn(
            "text-foreground absolute left-0 z-10 rounded-md border border-gray-200 bg-white shadow-lg",
            position === `bottom` ? `top-full mt-1` : `bottom-full mb-1`,
            contentClassName,
          )}
          onClick={closeOnContentClick ? () => setIsOpen(false) : undefined}
        >
          {children}
        </div>
      )}
    </div>
  );
});

const defaultRenderTrigger: RenderTriggerFn = ({ onClick }) => (
  <IconButton variant="smol" onClick={onClick}>
    <Image
      className="h-5 w-5 max-w-none"
      src={iconDropdown}
      alt="Show details"
    />
  </IconButton>
);
