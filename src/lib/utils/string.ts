import _ from "lodash";

export function toString(x: unknown): string {
  if (x == null) {
    return String(x);
  }
  if (typeof x === "string" || typeof x === `object`) {
    return JSON.stringify(x);
  }
  return x.toString();
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) {
    return str;
  }
  return str.slice(0, maxLength) + "...";
}

export function leftPad(str: string, spaces = 2): string {
  const padding = _.range(spaces)
    .map(() => ` `)
    .join(``);
  return str
    .split(`\n`)
    .map((l) => padding + l)
    .join(`\n`);
}

export function removeNullCharactersRecursively<T>(obj: T): T {
  // Handle null/undefined
  if (obj == null) {
    return obj;
  }

  // Handle strings - remove null characters
  if (typeof obj === "string") {
    return obj.replace(/\0/g, "") as T;
  }

  // Handle arrays - recursively process each element
  if (Array.isArray(obj)) {
    return obj.map(removeNullCharactersRecursively) as T;
  }

  // Handle objects - recursively process each property
  if (typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [
        key,
        removeNullCharactersRecursively(value),
      ]),
    ) as T;
  }

  // For all other types (numbers, booleans, functions, etc.), return as-is
  return obj;
}
