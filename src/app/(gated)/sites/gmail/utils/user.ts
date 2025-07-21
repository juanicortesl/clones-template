import { User } from "@/lib/site-mock-backends/gmail/types";

export function formatUser(user: User): string {
  return `${user.name || user.email} <${user.email}>`;
}
