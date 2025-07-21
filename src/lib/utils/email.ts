import { z } from "zod";

export function getDomainFromEmail(email: string): string {
  const domain = email.split("@")[1];
  if (!domain) {
    throw new Error(`Invalid email: ${email}`);
  }
  return domain;
}

export function isValidEmail(email: string): boolean {
  return z.string().email().safeParse(email).success;
}
