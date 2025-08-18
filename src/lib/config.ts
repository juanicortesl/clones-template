export const SITES = [`gmail`, `gcal`] as const;
export type Site = (typeof SITES)[number];
