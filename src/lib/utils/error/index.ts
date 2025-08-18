import { nn } from "../../../types/utils";
import { NonErrorException } from "./cause";

export function toError(err: NonNullable<unknown>): Error {
  if (err instanceof Error) {
    return err;
  }
  if (typeof err === `string`) {
    return new Error(err);
  }
  return new NonErrorException(err);
}

export function safeExec<T>(fn: () => T): T | Error {
  try {
    return fn();
  } catch (err) {
    return toError(nn(err));
  }
}

export function safeExecNullable<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch (err) {
    return null;
  }
}
