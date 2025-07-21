import { load } from "cheerio";

export function stripHtml(html: string): string {
  const $ = load(html);
  return $.text();
}
