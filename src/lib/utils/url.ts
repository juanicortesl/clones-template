import isURL from "validator/lib/isURL";

import { ReadonlyURLSearchParams } from "next/navigation";
import type { Nullable } from "@/lib/utils/types";

// For some reason, `encodeURIComponent` does not encode certain characters, so we use this to encode those characters.
export function encodeURIComponentFixed(str: string): string {
  return encodeURIComponent(str).replace(/[!'()*]/g, function (c) {
    return "%" + c.charCodeAt(0).toString(16);
  });
}

export function addRefParameter(url: string): string {
  try {
    const urlObj = new URL(url);
    urlObj.searchParams.set(
      siteUsesRefParameter(urlObj) ? `utm_source` : `ref`,
      `matrices.app`,
    );
    return urlObj.toString();
  } catch (error) {
    console.error(`Invalid URL:`, error);
    return url;
  }
}

// HAX: Some sites actually use their `?ref=` parameter and break when we set it to `?ref=matrices.app`.
function siteUsesRefParameter(url: URL): boolean {
  return url.hostname === `ht.com.au`;
}

export function stripTrailingSlash<T extends Nullable<string>>(s: T): T {
  if (s == null) {
    return s;
  }
  return (s.endsWith(`/`) ? s.slice(0, -1) : s) as T;
}

export function addMissingProtocol(url: string): string {
  if (url.startsWith(`http://`) || url.startsWith(`https://`)) {
    return url;
  }
  return `http://${url}`;
}

// We combine 2 different checks that fail in different ways
export function isUrl(str: string): boolean {
  try {
    new URL(str);
    return isURL(str, { protocols: [`http`, `https`] });
  } catch {
    return false;
  }
}

// This is a very naive way to do it.
// It also removes the hash.
// TODO: Improve this.
export function removeQueryParams(url: string): string {
  return url.split(`?`)[0]!;
}

export function getUpdateSearchParamLink(
  searchParams: ReadonlyURLSearchParams,
  name: string,
  value: string | number | boolean | null,
): string {
  const params = new URLSearchParams(searchParams.toString());
  if (value == null || value === "" || value === false) {
    params.delete(name);
  } else {
    params.set(name, String(value));
  }

  return `?${params.toString()}`;
}
