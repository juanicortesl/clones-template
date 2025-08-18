import { z } from "zod";

export const dateSchema = z.union([z.date(), z.string().pipe(z.coerce.date())]);

export type OperationDefinitions<S> = Record<string, OperationDefinition<S>>;

export type OperationDefinition<S> =
  | ((state: S) => any)
  | ((state: S, params: any) => any); // second arg, *if present*, must be an object

/**
 * 2️⃣ Helper to “drop” the first argument of a function type
 */
type DropStateParam<F> = F extends (state: any, ...rest: infer P) => infer R // peel off 1st arg
  ? (...args: P) => R // re-build fn
  : never;

/**
 * 3️⃣ Map over every property and apply the helper
 */
export type StripState<OD extends Record<string, (...a: any) => any>> = {
  [K in keyof OD]: DropStateParam<OD[K]>;
};

export type GetInitialDataParams = {
  dataset?: string;
  mini?: boolean;
};
