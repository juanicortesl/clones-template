import _ from "lodash";
import { v4 as uuid } from "uuid";

import type { FromTypeofResult, TypeofResult } from "@/lib/utils/types";

const objToId = new WeakMap<object, string>();
export function getObjectId(obj: object): string {
  const existingId = objToId.get(obj);
  if (existingId) {
    return existingId;
  }
  const newId = uuid();
  objToId.set(obj, newId);
  return newId;
}

export function hasProp<P extends string, T extends TypeofResult>(
  x: unknown,
  prop: P,
  typeofResult: T,
  ensureTruthy = false,
): x is { [prop in P]: FromTypeofResult<T> } {
  if (!isObject(x) || !(prop in x)) {
    return false;
  }
  const v = (x as { [prop in P]: unknown })[prop];
  if (typeof v !== typeofResult) {
    return false;
  }
  if (ensureTruthy && !v) {
    return false;
  }
  return true;
}

export function isObject(x: unknown): x is object {
  return typeof x === `object` && x != null;
}

export function isRecord(x: unknown): x is Record<string, unknown> {
  return _.isPlainObject(x);
}

export function includePropIf<T>(
  condition: boolean,
  prop: string,
  value: T,
): { [prop: string]: T } {
  if (!condition) {
    return {};
  }
  return { [prop]: value };
}

export function partialDeepEqual(actual: unknown, expected: unknown): boolean {
  return _.isEqualWith(actual, expected, (actual, expected) => {
    if (!isRecord(actual) || !isRecord(expected)) {
      return undefined;
    }
    for (const key in expected) {
      if (!partialDeepEqual(actual[key], expected[key])) {
        return false;
      }
    }
    return true;
  });
}
