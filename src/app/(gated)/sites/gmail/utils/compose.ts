export function getNodeElement(node: Node): Element {
  if (node instanceof Element) {
    return node;
  }
  const el = node.parentElement;
  if (el == null) {
    throw new Error(`Node has no parent element`);
  }
  return el;
}

export function getNodeComputedStyle(node: Node): CSSStyleDeclaration {
  return window.getComputedStyle(getNodeElement(node));
}

export function normalizeBackgroundColor(color: string): string {
  if (color === `rgba(0, 0, 0, 0)`) {
    return `rgb(255, 255, 255)`;
  }
  return color;
}

const COMMANDS: string[] = [
  "backColor",
  "bold",
  "contentReadOnly",
  "copy",
  "createLink",
  "cut",
  "decreaseFontSize",
  "defaultParagraphSeparator",
  "delete",
  "enableAbsolutePositionEditor",
  "enableInlineTableEditing",
  "enableObjectResizing",
  "fontName",
  "fontSize",
  "foreColor",
  "formatBlock",
  "forwardDelete",
  "heading",
  "highlightColor",
  "increaseFontSize",
  "indent",
  "insertBrOnReturn",
  "insertHorizontalRule",
  "insertHTML",
  "insertImage",
  "insertOrderedList",
  "insertUnorderedList",
  "insertParagraph",
  "insertText",
  "italic",
  "justifyCenter",
  "justifyFull",
  "justifyLeft",
  "justifyRight",
  "outdent",
  "paste",
  "redo",
  "removeFormat",
  "selectAll",
  "strikeThrough",
  "subscript",
  "superscript",
  "underline",
  "undo",
  "unlink",
  "useCSS",
  "styleWithCSS",
  "AutoUrlDetect",
];

// For each command, check with `document.queryCommandSupported` and `document.queryCommandEnabled`
// Then log a table with 3 columns: command, supported, enabled
export function logCommandSupport(): void {
  const commandSupportData = COMMANDS.map((command) => {
    const supported = document.queryCommandSupported(command);
    const enabled = document.queryCommandEnabled(command);
    if (enabled && !supported) {
      throw new Error(`Command "${command}" is enabled but not supported`);
    }
    return { command, supported, enabled };
  });

  console.table(commandSupportData);
}
(globalThis as any).logCommandSupport = logCommandSupport;
