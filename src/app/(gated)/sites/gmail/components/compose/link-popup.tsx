import Image from "next/image";
import {
  FC,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  memo,
} from "react";
import { IconTextLines } from "../icons/icon-text-lines";
import { getNodeElement } from "../../utils/compose";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils/classname";
import iconLink from "@/app/(gated)/sites/gmail/assets/images/icon-link.png";
import { addMissingProtocol } from "@/lib/utils/url";

type LinkPopupProps = {
  anchorRange: Range;
  textRequired: boolean;
  onApply: (link: { url: string; text: string }) => void;
  onClose: () => void;
};

export const LinkPopup: FC<LinkPopupProps> = memo(function LinkPopup({
  anchorRange,
  textRequired,
  onApply,
  onClose,
}) {
  const [position, setPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  useLayoutEffect(() => {
    const rangeRect = anchorRange.getBoundingClientRect();
    if (rangeRect.bottom > 0 || rangeRect.left > 0) {
      setPosition({ top: rangeRect.bottom, left: rangeRect.left });
      return;
    }

    // If the range rect is all 0s, the containing element is empty.
    // In this case, we use the element's position to place the popup.
    const rangeEndElement = getNodeElement(anchorRange.endContainer);
    const rangeEndElementRect = rangeEndElement.getBoundingClientRect();
    const {
      borderTopWidth,
      borderLeftWidth,
      paddingTop,
      paddingLeft,
      lineHeight,
    } = window.getComputedStyle(rangeEndElement);
    const top =
      rangeEndElementRect.top +
      parseFloat(borderTopWidth) +
      parseFloat(paddingTop) +
      parseFloat(lineHeight);
    const left =
      rangeEndElementRect.left +
      parseFloat(borderLeftWidth) +
      parseFloat(paddingLeft);
    setPosition({ top, left });
  }, [anchorRange]);

  const [text, setText] = useState("");
  const [url, setUrl] = useState("");

  const apply = useCallback(() => {
    const urlNormalized = addMissingProtocol(url.trim());

    onApply({ url: urlNormalized, text: text.trim() });
    onClose();
  }, [onApply, onClose, text, url]);

  const canSubmit = url.length > 0 && (!textRequired || text.length > 0);

  const popupRef = useRef<HTMLDivElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  useEffect(() => {
    if (textInputRef.current) {
      textInputRef.current.focus();
    } else if (urlInputRef.current) {
      urlInputRef.current.focus();
    }
  }, []);

  return (
    <div
      ref={popupRef}
      className="fixed z-50 rounded-xl border border-gray-200 bg-white p-4 text-sm shadow-lg"
      style={{
        top: position?.top,
        left: position?.left,
      }}
    >
      <form
        className="flex items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          apply();
        }}
      >
        <div className="flex w-[216px] flex-col gap-2">
          {textRequired && (
            <div
              className={cn(
                `flex h-8 w-full items-center gap-4 rounded-sm pr-2 pl-1`,
                `inset-ring inset-ring-[rgb(116,119,117)] focus-within:inset-ring-2 focus-within:inset-ring-[#0b57d0]`,
              )}
              onClick={() => textInputRef.current?.focus()}
            >
              <IconTextLines />
              <input
                ref={textInputRef}
                className="h-5 grow outline-none placeholder:text-[#747775]"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Text"
              />
            </div>
          )}
          <div
            className={cn(
              `flex h-8 w-full items-center gap-4 rounded-sm pr-2 pl-1`,
              `inset-ring inset-ring-[rgb(116,119,117)] focus-within:inset-ring-2 focus-within:inset-ring-[#0b57d0]`,
            )}
            onClick={() => urlInputRef.current?.focus()}
          >
            <Image src={iconLink} alt="Link" />
            <input
              ref={urlInputRef}
              className="h-5 grow outline-none placeholder:text-[#747775]"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Type or paste a link"
            />
          </div>
        </div>
        <Button
          variant="ghost-primary"
          disabled={!canSubmit}
          className="h-8 px-4 font-bold"
        >
          Apply
        </Button>
      </form>
    </div>
  );
});
