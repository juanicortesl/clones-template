import Image from "next/image";
import {
  FC,
  Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  getNodeComputedStyle,
  getNodeElement,
  normalizeBackgroundColor,
} from "../../utils/compose";
import { Dropdown } from "../ui/dropdown";
import { DropdownOption } from "../ui/dropdown-option";
import { DropdownOptions } from "../ui/dropdown-options";
import { IconButton } from "../ui/icon-button";
import { SendButton } from "../ui/send-button";
import { Popover } from "../ui/popover";
import { FontColorPicker } from "./font-color-picker";
import { FormattingBar } from "./formatting-bar";
import { FormattingBarDivider } from "./formatting-bar-divider";
import { LinkPopup } from "./link-popup";
import iconAlignCenter from "@/app/(gated)/sites/gmail/assets/images/icon-align-center.png";
import iconAlignLeft from "@/app/(gated)/sites/gmail/assets/images/icon-align-left.png";
import iconAlignRight from "@/app/(gated)/sites/gmail/assets/images/icon-align-right.png";
import iconBold from "@/app/(gated)/sites/gmail/assets/images/icon-bold.png";
import iconBulletList from "@/app/(gated)/sites/gmail/assets/images/icon-bullet-list.png";
import iconClearFormatting from "@/app/(gated)/sites/gmail/assets/images/icon-clear-formatting.png";
import iconDecreaseIndent from "@/app/(gated)/sites/gmail/assets/images/icon-decrease-indent.png";
import iconDropdown from "@/app/(gated)/sites/gmail/assets/images/icon-dropdown.png";
import iconEmoji from "@/app/(gated)/sites/gmail/assets/images/icon-emoji.png";
import iconFontColor from "@/app/(gated)/sites/gmail/assets/images/icon-font-color.png";
import iconFontSize from "@/app/(gated)/sites/gmail/assets/images/icon-font-size.png";
import iconFormat from "@/app/(gated)/sites/gmail/assets/images/icon-format.png";
import iconIncreaseIndent from "@/app/(gated)/sites/gmail/assets/images/icon-increase-indent.png";
import iconItalic from "@/app/(gated)/sites/gmail/assets/images/icon-italic.png";
import iconLink from "@/app/(gated)/sites/gmail/assets/images/icon-link.png";
import iconNumberList from "@/app/(gated)/sites/gmail/assets/images/icon-number-list.png";
import iconPicture from "@/app/(gated)/sites/gmail/assets/images/icon-picture.png";
import iconQuote from "@/app/(gated)/sites/gmail/assets/images/icon-quote.png";
import iconRedo from "@/app/(gated)/sites/gmail/assets/images/icon-redo.png";
import iconStrikethrough from "@/app/(gated)/sites/gmail/assets/images/icon-strikethrough.png";
import iconTrash from "@/app/(gated)/sites/gmail/assets/images/icon-trash.png";
import iconUnderline from "@/app/(gated)/sites/gmail/assets/images/icon-underline.png";
import iconUndo from "@/app/(gated)/sites/gmail/assets/images/icon-undo.png";
import { cn } from "@/lib/utils/classname";

export type ComposeMessageHandle = {
  focus: () => void;
};

type ComposeMessageProps = {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onScheduleSend: () => void;
  onTrash: () => void;
  className?: string;
  ref?: Ref<ComposeMessageHandle>;
};

export const ComposeMessage: FC<ComposeMessageProps> = ({
  value,
  onChange,
  onSend,
  onScheduleSend,
  onTrash,
  className,
  ref,
}) => {
  const [formattingBarOpen, setFormattingBarOpen] = useState(false);
  const [linkPopupOpen, setLinkPopupOpen] = useState(false);

  const editorRef = useRef<HTMLDivElement>(null);
  console.log(editorRef.current?.innerHTML);
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = value;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        editorRef.current?.focus();
      },
    }),
    [],
  );

  const [selection, setSelection] = useState<EditorSelection>({
    anchorNode: null,
    anchorOffset: 0,
    focusNode: null,
    focusOffset: 0,
    isCollapsed: true,
    range: null,
  });
  const setSelectionFromDocument = useCallback((selection: Selection) => {
    setSelection({
      anchorNode: selection.anchorNode,
      anchorOffset: selection.anchorOffset,
      focusNode: selection.focusNode,
      focusOffset: selection.focusOffset,
      isCollapsed: selection.isCollapsed,
      range: selection.getRangeAt(0),
    });
  }, []);

  const linkPopoverTriggerRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (editorRef.current != null) {
      const range = new Range();
      range.setStart(editorRef.current, 0);
      range.setEnd(editorRef.current, 0);
      setSelection({
        anchorNode: editorRef.current,
        anchorOffset: 0,
        focusNode: editorRef.current,
        focusOffset: 0,
        isCollapsed: true,
        range,
      });
    }

    document.addEventListener(`selectionchange`, onSelectionChange);
    return () => {
      document.removeEventListener(`selectionchange`, onSelectionChange);
    };

    function onSelectionChange(): void {
      const selection = document.getSelection();
      if (selection == null) {
        return;
      }

      const { anchorNode, focusNode } = selection;
      if (
        editorRef.current?.contains(anchorNode) &&
        editorRef.current?.contains(focusNode)
      ) {
        setSelectionFromDocument(selection);
      }

      const anchorElement =
        anchorNode != null ? getNodeElement(anchorNode) : null;
      if (anchorElement instanceof HTMLAnchorElement) {
        linkPopoverTriggerRef.current = anchorElement;
      } else {
        linkPopoverTriggerRef.current = null;
      }
    }
  }, [setSelectionFromDocument]);

  const anchorNodeStyles = useMemo(
    () =>
      selection.anchorNode != null
        ? getNodeComputedStyle(selection.anchorNode)
        : null,
    [selection],
  );
  // useEffect(() => {
  //   console.log(selection.anchorNode);
  // }, [selection.anchorNode]);
  // useEffect(() => {
  //   console.log(anchorNodeStyles?.fontFamily);
  // }, [anchorNodeStyles]);

  return (
    <div
      className={cn("relative flex grow flex-col gap-5 px-4 pb-4", className)}
    >
      <div
        ref={editorRef}
        contentEditable
        className={cn(
          `grow outline-hidden`,
          `font-[arial,sans-serif]`, // Default font family
          `text-[13px]`, // Default font size
          `bg-[rgb(255,255,255)] text-[rgb(0,0,0)]`, // Default font colors
          `[&_a]:text-[rgb(11,87,208)] [&_a]:underline`, // Links
          `[&_blockquote]:ml-[0.8ex] [&_blockquote]:border-l [&_blockquote]:border-l-[rgb(204,204,204)] [&_blockquote]:pl-[1ex]`, // Blockquote
          `[&_ol]:list-decimal [&_ol,ul]:my-[1em] [&_ol,ul]:pl-[40px] [&_ul]:list-disc`, // Lists
        )}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
      />

      {formattingBarOpen && (
        <FormattingBar>
          <IconButton
            variant="medium"
            onClick={() => {
              document.execCommand(`undo`);
            }}
          >
            <Image src={iconUndo} alt="Format" />
          </IconButton>

          <IconButton
            variant="medium"
            onClick={() => {
              document.execCommand(`redo`);
            }}
          >
            <Image src={iconRedo} alt="Redo" />
          </IconButton>

          <FormattingBarDivider />

          <Dropdown
            preferredPosition="top"
            renderTrigger={({ onClick }) => (
              <IconButton
                className="w-[97px] justify-between font-medium"
                variant="medium"
                onClick={onClick}
              >
                <span className="truncate">
                  {FONTS_MAP.get(anchorNodeStyles?.fontFamily ?? ``) ??
                    [...FONTS_MAP][0]![1]}
                </span>
                <Image
                  className="h-5 w-5 max-w-none"
                  src={iconDropdown}
                  alt="Show details"
                />
              </IconButton>
            )}
          >
            <DropdownOptions className="w-[195px]">
              {[...FONTS_MAP].map(([family, label]) => (
                <DropdownOption
                  key={label}
                  className="h-[32px] py-0"
                  style={{ fontFamily: family }}
                  checked={anchorNodeStyles?.fontFamily === family}
                  onClick={() => {
                    document.execCommand(`fontName`, false, family);
                  }}
                >
                  {label}
                </DropdownOption>
              ))}
            </DropdownOptions>
          </Dropdown>

          <FormattingBarDivider />

          <Dropdown
            preferredPosition="top"
            renderTrigger={({ onClick }) => (
              <IconButton variant="medium" onClick={onClick}>
                <Image src={iconFontSize} alt="Font size" />
                <Image
                  className="h-5 w-5 max-w-none"
                  src={iconDropdown}
                  alt="Show details"
                />
              </IconButton>
            )}
          >
            <DropdownOptions className="w-[173px]">
              <DropdownOption
                className="h-[32px] py-0 text-[10px]"
                checked={anchorNodeStyles?.fontSize === `10px`}
                onClick={() => {
                  document.execCommand(`fontSize`, false, `1`);
                }}
              >
                Small
              </DropdownOption>
              <DropdownOption
                className="h-[32px] py-0 text-[13px]"
                checked={anchorNodeStyles?.fontSize === `13px`}
                onClick={() => {
                  document.execCommand(`fontSize`, false, `2`);
                }}
              >
                Normal
              </DropdownOption>
              <DropdownOption
                className="h-[32px] py-0 text-[18px]"
                checked={anchorNodeStyles?.fontSize === `18px`}
                onClick={() => {
                  document.execCommand(`fontSize`, false, `4`);
                }}
              >
                Large
              </DropdownOption>
              <DropdownOption
                className="h-[32px] py-0 text-[32px]"
                checked={anchorNodeStyles?.fontSize === `32px`}
                onClick={() => {
                  document.execCommand(`fontSize`, false, `6`);
                }}
              >
                Huge
              </DropdownOption>
            </DropdownOptions>
          </Dropdown>

          <FormattingBarDivider />

          <IconButton
            variant="medium"
            onClick={() => {
              document.execCommand(`bold`);
            }}
          >
            <Image src={iconBold} alt="Bold" />
          </IconButton>

          <IconButton
            variant="medium"
            onClick={() => {
              document.execCommand(`italic`);
            }}
          >
            <Image src={iconItalic} alt="Italic" />
          </IconButton>

          <IconButton
            variant="medium"
            onClick={() => {
              document.execCommand(`underline`);
            }}
          >
            <Image src={iconUnderline} alt="Underline" />
          </IconButton>

          <Dropdown
            preferredPosition="top"
            renderTrigger={({ onClick }) => (
              <IconButton variant="medium" onClick={onClick}>
                <Image src={iconFontColor} alt="Font color" />
                <Image
                  className="h-5 w-5 max-w-none"
                  src={iconDropdown}
                  alt="Show details"
                />
              </IconButton>
            )}
          >
            <DropdownOptions>
              <FontColorPicker
                backgroundColor={normalizeBackgroundColor(
                  anchorNodeStyles?.backgroundColor ?? `rgb(255, 255, 255)`,
                )}
                textColor={anchorNodeStyles?.color ?? `rgb(0, 0, 0)`}
                onBackgroundColorChange={(color) => {
                  document.execCommand(`backColor`, false, color);
                }}
                onTextColorChange={(color) => {
                  document.execCommand(`foreColor`, false, color);
                }}
              />
            </DropdownOptions>
          </Dropdown>

          <FormattingBarDivider />

          <Dropdown
            preferredPosition="top"
            renderTrigger={({ onClick }) => (
              <IconButton variant="medium" onClick={onClick}>
                <Image src={iconAlignLeft} alt="Align" />
                <Image
                  className="h-5 w-5 max-w-none"
                  src={iconDropdown}
                  alt="Show details"
                />
              </IconButton>
            )}
          >
            <DropdownOptions className="px-1">
              <IconButton
                variant="medium"
                onClick={() => {
                  document.execCommand(`justifyLeft`);
                }}
              >
                <Image
                  src={iconAlignLeft}
                  alt="Align left"
                  className="max-w-none"
                />
              </IconButton>
              <IconButton
                variant="medium"
                onClick={() => {
                  document.execCommand(`justifyCenter`);
                }}
              >
                <Image
                  src={iconAlignCenter}
                  alt="Align center"
                  className="max-w-none"
                />
              </IconButton>
              <IconButton
                variant="medium"
                onClick={() => {
                  document.execCommand(`justifyRight`);
                }}
              >
                <Image
                  src={iconAlignRight}
                  alt="Align right"
                  className="max-w-none"
                />
              </IconButton>
            </DropdownOptions>
          </Dropdown>

          <IconButton
            variant="medium"
            onClick={() => {
              document.execCommand(`insertOrderedList`);
            }}
          >
            <Image src={iconNumberList} alt="Number list" />
          </IconButton>

          <IconButton
            variant="medium"
            onClick={() => {
              document.execCommand(`insertUnorderedList`);
            }}
          >
            <Image src={iconBulletList} alt="Bullet list" />
          </IconButton>

          <IconButton
            variant="medium"
            onClick={() => {
              document.execCommand(`outdent`);
            }}
          >
            <Image src={iconDecreaseIndent} alt="Indent less" />
          </IconButton>

          <IconButton
            variant="medium"
            onClick={() => {
              document.execCommand(`indent`);
            }}
          >
            <Image src={iconIncreaseIndent} alt="Indent more" />
          </IconButton>

          <FormattingBarDivider />

          <Dropdown preferredPosition="top">
            <DropdownOptions className="px-1">
              <IconButton
                variant="medium"
                onClick={() => {
                  document.execCommand(`removeFormat`);
                }}
              >
                <Image
                  src={iconClearFormatting}
                  alt="Remove formatting"
                  className="max-w-none"
                />
              </IconButton>
              <IconButton
                variant="medium"
                onClick={() => {
                  document.execCommand(`strikeThrough`);
                }}
              >
                <Image
                  src={iconStrikethrough}
                  alt="Strikethrough"
                  className="max-w-none"
                />
              </IconButton>
              <IconButton
                variant="medium"
                onClick={() => {
                  document.execCommand(`formatBlock`, false, `blockquote`);
                }}
              >
                <Image src={iconQuote} alt="Quote" className="max-w-none" />
              </IconButton>
            </DropdownOptions>
          </Dropdown>
        </FormattingBar>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 select-none">
          <SendButton
            onSend={onSend}
            onScheduleSend={onScheduleSend}
            className="mr-2"
          />
          <IconButton
            variant="medium"
            onClick={() => setFormattingBarOpen((prev) => !prev)}
          >
            <Image src={iconFormat} alt="Format" />
          </IconButton>
          {/* <IconButton variant="medium">
            <Image src={iconPenSpark} alt="Help me write" />
          </IconButton> */}
          {/* <IconButton variant="medium">
            <Image src={iconAttach} alt="Attach" />
          </IconButton> */}
          <IconButton variant="medium" onClick={() => setLinkPopupOpen(true)}>
            <Image src={iconLink} alt="Link" />
          </IconButton>
          {/* <IconButton variant="medium">
            <Image src={iconEmoji} alt="Emoji" />
          </IconButton> */}
          {/* <IconButton variant="medium">
            <Image src={iconDrive} alt="Drive" />
          </IconButton> */}
          {/* <IconButton variant="medium">
            <Image src={iconPicture} alt="Picture" />
          </IconButton> */}
          {/* <IconButton variant="medium">
            <Image src={iconConfidential} alt="Confidential" />
          </IconButton> */}
          {/* <IconButton variant="medium">
            <Image src={iconSignature} alt="Signature" />
          </IconButton> */}
          {/* <IconButton variant="medium">
            <Image src={iconEvent} alt="Event" />
          </IconButton> */}
          {/* <IconButton variant="medium">
            <Image src={iconMore} alt="More" />
          </IconButton> */}
        </div>

        <IconButton variant="medium" onClick={onTrash}>
          <Image src={iconTrash} alt="Trash" />
        </IconButton>
      </div>

      {linkPopupOpen && selection.range != null && (
        <LinkPopup
          anchorRange={selection.range}
          textRequired={selection.isCollapsed}
          onClose={() => setLinkPopupOpen(false)}
          onApply={({ url, text }) => {
            const { anchorNode, anchorOffset, focusNode, focusOffset } =
              selection;
            if (anchorNode == null || focusNode == null) {
              return;
            }

            document
              .getSelection()
              ?.setBaseAndExtent(
                anchorNode,
                anchorOffset,
                focusNode,
                focusOffset,
              );

            if (selection.isCollapsed) {
              document.execCommand(
                `insertHTML`,
                false,
                `<a href="${url}">${text}</a>`,
              );
            } else {
              document.execCommand(`createLink`, false, url);
              document.getSelection()?.collapseToEnd();
            }
          }}
        />
      )}

      {linkPopoverTriggerRef.current != null && (
        <Popover
          trigger={linkPopoverTriggerRef.current}
          className="flex gap-1.5 border bg-white px-2 py-1 text-xs"
        >
          <span>
            Go to link:{" "}
            <Link
              className="text-[rgb(11,87,208)] underline"
              href={linkPopoverTriggerRef.current.href}
              target="_blank"
            >
              {linkPopoverTriggerRef.current.href}
            </Link>
          </span>
          {/* |
          <button className="cursor-pointer text-[rgb(11,87,208)] underline">
            Change
          </button>
          |
          <button className="cursor-pointer text-[rgb(11,87,208)] underline">
            Remove
          </button> */}
        </Popover>
      )}
    </div>
  );
};

type EditorSelection = Pick<
  Selection,
  `anchorNode` | `anchorOffset` | `focusNode` | `focusOffset` | `isCollapsed`
> & { range: Range | null };

const FONTS_MAP = new Map<string, string>([
  [`arial, sans-serif`, `Sans Serif`],
  [`"times new roman", serif`, `Serif`],
  [`monospace`, `Fixed Width`],
  [`"arial black", sans-serif`, `Wide`],
  [`"arial narrow", sans-serif`, `Narrow`],
  [`"comic sans ms", sans-serif`, `Comic Sans MS`],
  [`garamond, "times new roman", serif`, `Garamond`],
  [`georgia, serif`, `Georgia`],
  [`tahoma, sans-serif`, `Tahoma`],
  [`"trebuchet ms", sans-serif`, `Trebuchet MS`],
  [`verdana, sans-serif`, `Verdana`],
]);
