import _ from "lodash";
import { GmailStoreData, Message } from "../types";
import { labels } from "./labels";
import { messages } from "./messages";
import { users } from "./users";
import { GetInitialDataParams } from "@/lib/site-utils/types";

export const getInitialGmailData = _.memoize(
  async ({
    dataset = `default`,
    mini = false,
  }: GetInitialDataParams = {}): Promise<GmailStoreData> => {
    // We duplicate the emails for now to test pagination and other features which require lots of data.
    // We will replace this with actual large datasets soon.
    const messagesWithDupes = [
      ...messages,
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-2`,
        threadId: `${m.threadId}-2`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-3`,
        threadId: `${m.threadId}-3`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-4`,
        threadId: `${m.threadId}-4`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-5`,
        threadId: `${m.threadId}-5`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-6`,
        threadId: `${m.threadId}-6`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-7`,
        threadId: `${m.threadId}-7`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-8`,
        threadId: `${m.threadId}-8`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-9`,
        threadId: `${m.threadId}-9`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-10`,
        threadId: `${m.threadId}-10`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-11`,
        threadId: `${m.threadId}-11`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-12`,
        threadId: `${m.threadId}-12`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-13`,
        threadId: `${m.threadId}-13`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-14`,
        threadId: `${m.threadId}-14`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-15`,
        threadId: `${m.threadId}-15`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-16`,
        threadId: `${m.threadId}-16`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-17`,
        threadId: `${m.threadId}-17`,
      })),
      ...messages.map((m) => ({
        ...m,
        id: `${m.id}-18`,
        threadId: `${m.threadId}-18`,
      })),
    ] as Message[];

    return {
      users: _.keyBy(users, (u) => u.email),
      // messages: _.keyBy(messagesWithDupes, (m) => m.id),
      messages: _.keyBy(messages, (m) => m.id),
      labels: _.keyBy(labels, (l) => l.id),
    };
  },
  ({ dataset = `default`, mini = false } = {}) => `${dataset}-${mini}`,
);
