import { InferInsertModel, Table } from "drizzle-orm";

export type Fn<In extends any[] = any[], Out = unknown> = (...args: In) => Out;
export type AsyncFn<In extends any[] = any[], Out = unknown> = (
  ...args: In
) => Promise<Out>;

export type MayReturnVoid<F extends AsyncFn> = (
  ...args: Parameters<F>
) => Promise<Awaited<ReturnType<F>> | void>;

export type TypeofResult =
  | "string"
  | "number"
  | "bigint"
  | "boolean"
  | "symbol"
  | "undefined"
  | "object"
  | "function";

export type FromTypeofResult<T extends TypeofResult> = T extends "string"
  ? string
  : T extends "number"
    ? number
    : T extends "bigint"
      ? bigint
      : T extends "boolean"
        ? boolean
        : T extends "symbol"
          ? symbol
          : T extends "undefined"
            ? undefined
            : T extends "object"
              ? object | null
              : T extends "function"
                ? Fn
                : never;

export type Nullable<T> = T | null | undefined;

export type EmptyObject = Record<string, never>;

export type PartialNullable<T> = Nullable<{
  [K in keyof T]?: Nullable<T[K]>;
}>;

export type RecursivePartial<T> = {
  [P in keyof T]?: T[P] extends Array<infer U>
    ? Array<RecursivePartial<U>>
    : T[P] extends object | undefined
      ? RecursivePartial<T[P]>
      : T[P];
};

export type ReplaceTypes<T, Source, Target> = T extends Source
  ? Target
  : T extends object
    ? { [K in keyof T]: ReplaceTypes<T[K], Source, Target> }
    : T;

export function isStringRecord(obj: unknown): obj is Record<string, string> {
  if (obj == null) {
    return false;
  }
  if (typeof obj !== "object") {
    return false;
  }
  if (Array.isArray(obj)) {
    return false;
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return false;
  }
  return Object.getOwnPropertyNames(obj).every(
    (prop) => typeof (obj as any)[prop] === "string",
  );
}

export function assertNever(x: never, errMsg = `Unexpected value`): never {
  throw new Error(`${errMsg}: ${x}`);
}
export function assertUnreachable(errMsg = `Unreachable code`): never {
  throw new Error(errMsg);
}

export function isNotNullish<T>(value: T | null | undefined): value is T {
  return value != null;
}

export function nn<T>(value: Nullable<T>, label = `Value`): NonNullable<T> {
  if (value == null) {
    throw new Error(`${label} is nullish: ${value}`);
  }
  return value;
}
export function nf<T>(value: Nullable<T>, label = `Value`): NonNullable<T> {
  if (!value) {
    throw new Error(`${label} is falsy: ${value}`);
  }
  return value;
}

export type InferUpdateModel<T extends Table> = Partial<InferInsertModel<T>>;
