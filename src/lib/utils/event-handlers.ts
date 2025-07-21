import { UIEvent } from "react";

export function act(e: UIEvent, fn: () => void): void {
  e.preventDefault();
  e.stopPropagation();
  fn();
}
