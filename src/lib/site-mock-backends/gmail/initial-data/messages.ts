import base64url from "base64url";
import { DateTime } from "luxon";
import { z } from "zod";
import {
  Category,
  DRAFT,
  IMPORTANT,
  INBOX,
  messageSchema,
  partIdSchema,
  SPAM,
  STARRED,
  TRASH,
  UNREAD,
} from "../types";
import { commonPeople } from "@/lib/site-utils/common-data";
import { categoryToLabelId } from "@/app/(gated)/sites/gmail/utils/labels";

// Helper function to convert date to Unix timestamp string
function dateToTimestampString(dateStr: string): string {
  return DateTime.fromISO(dateStr).toMillis().toString();
}

// Helper function to determine label IDs from mail properties
function getLabelsFromMail(mail: {
  read: boolean;
  starred: boolean;
  important: boolean;
  spam: boolean;
  trashedAt: Date | undefined;
  categories?: Category[];
}): string[] {
  const labels: string[] = [INBOX];

  if (!mail.read) labels.push(UNREAD);
  if (mail.starred) labels.push(STARRED);
  if (mail.important) labels.push(IMPORTANT);
  if (mail.spam) labels.push(SPAM);
  if (mail.trashedAt) labels.push(TRASH);

  if (mail.categories != null && mail.categories.length > 0) {
    labels.push(...mail.categories.map(categoryToLabelId));
  }

  return labels;
}

export const messages = z.array(messageSchema).parse([
  {
    id: "igccxSVGHkGncDJFNRDxZgprsBRAeuGF",
    threadId: "igccxSVGHkGncDJFNRDxZgprsBRAeuGF",
    labelIds: getLabelsFromMail({
      read: false,
      starred: false,
      important: false,
      spam: false,
      trashedAt: undefined,
      categories: [`social`, `updates`],
    }),
    internalDate: dateToTimestampString("2030-03-07T13:07:18.242Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.axel.email },
        {
          name: "To",
          value: `${commonPeople.shaya.email}, ${commonPeople.nicholas.email}`,
        },
        { name: "Bcc", value: commonPeople.deepak.email },
        { name: "Subject", value: "Hello" },
        { name: "Date", value: "Mon, 7 Mar 2030 13:07:18 +0000" },
      ],
      body: {
        size: 20,
        data: base64url("This is a test email"),
      },
    },
    sizeEstimate: 512,
  },
  {
    id: "wuynGUuXIvuWTrkKKOHrMJKiWAMyuTCn",
    threadId: "wuynGUuXIvuWTrkKKOHrMJKiWAMyuTCn",
    labelIds: getLabelsFromMail({
      read: false,
      starred: false,
      important: false,
      spam: false,
      trashedAt: undefined,
    }),
    internalDate: dateToTimestampString("2030-03-07T12:37:18.242Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.john.email },
        { name: "To", value: commonPeople.shaya.email },
        { name: "Cc", value: commonPeople.nicholas.email },
        { name: "Bcc", value: commonPeople.deepak.email },
        { name: "Subject", value: "Your Order Has Shipped" },
        { name: "Date", value: "Mon, 7 Mar 2030 12:37:18 +0000" },
      ],
      body: {
        size: 63,
        data: base64url(
          "Your recent order #12345 has shipped and is on its way to you.",
        ),
      },
    },
    sizeEstimate: 680,
  },
  {
    id: "CKtXLngtcktqBRcPIiDxzgiHjsamsFFV",
    threadId: "CKtXLngtcktqBRcPIiDxzgiHjsamsFFV",
    labelIds: getLabelsFromMail({
      read: false,
      starred: false,
      important: false,
      spam: false,
      trashedAt: undefined,
    }),
    internalDate: dateToTimestampString("2030-03-07T11:07:18.242Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.nicolas.email },
        {
          name: "To",
          value: `${commonPeople.shaya.email}, ${commonPeople.deepak.email}`,
        },
        { name: "Cc", value: commonPeople.nicholas.email },
        { name: "Subject", value: "New connection request" },
        { name: "Date", value: "Mon, 7 Mar 2030 11:07:18 +0000" },
      ],
      body: {
        size: 52,
        data: base64url("You have a new connection request from Sarah Miller."),
      },
    },
    sizeEstimate: 620,
  },
  {
    id: "OJxoLZrbqUzJIUnfyTYFVdRYfrCcikbj",
    threadId: "OJxoLZrbqUzJIUnfyTYFVdRYfrCcikbj",
    labelIds: getLabelsFromMail({
      read: false,
      starred: false,
      important: false,
      spam: false,
      trashedAt: undefined,
    }),
    internalDate: dateToTimestampString("2030-03-07T08:07:18.242Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.leslie.email },
        { name: "To", value: commonPeople.shaya.email },
        {
          name: "Bcc",
          value: `${commonPeople.nicholas.email}, ${commonPeople.deepak.email}`,
        },
        { name: "Subject", value: "Pull request merged" },
        { name: "Date", value: "Mon, 7 Mar 2030 08:07:18 +0000" },
      ],
      body: {
        size: 58,
        data: base64url(
          "The pull request #42 has been merged into the main branch.",
        ),
      },
    },
    sizeEstimate: 590,
  },
  {
    id: "vazEPWUGoznUDPaFkSNbBOwRWLKPsAhm",
    threadId: "vazEPWUGoznUDPaFkSNbBOwRWLKPsAhm",
    labelIds: getLabelsFromMail({
      read: false,
      starred: false,
      important: false,
      spam: false,
      trashedAt: undefined,
    }),
    internalDate: dateToTimestampString("2030-03-06T13:07:18.242Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.xavier.email },
        {
          name: "To",
          value: `${commonPeople.shaya.email}, ${commonPeople.nicholas.email}, ${commonPeople.deepak.email}`,
        },
        { name: "Subject", value: "New shows added to Netflix" },
        { name: "Date", value: "Sun, 6 Mar 2030 13:07:18 +0000" },
      ],
      body: {
        size: 61,
        data: base64url(
          "Check out the latest shows and movies we've added this week.",
        ),
      },
    },
    sizeEstimate: 700,
  },
  {
    id: "gXztrsXDUpRbXhGvKCMekaJLmoiSYsYB",
    threadId: "gXztrsXDUpRbXhGvKCMekaJLmoiSYsYB",
    labelIds: getLabelsFromMail({
      read: false,
      starred: false,
      important: false,
      spam: false,
      trashedAt: undefined,
    }),
    internalDate: dateToTimestampString("2030-03-05T13:07:18.242Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.cat.email },
        { name: "To", value: commonPeople.shaya.email },
        { name: "Cc", value: commonPeople.deepak.email },
        { name: "Subject", value: "Daily digest: 12 unread messages" },
        { name: "Date", value: "Sat, 5 Mar 2030 13:07:18 +0000" },
      ],
      body: {
        size: 47,
        data: base64url("You have 12 unread messages across 3 channels."),
      },
    },
    sizeEstimate: 580,
  },
  {
    id: "ALreavpRgtGeFcfEufARcOfdXgZXKHvC",
    threadId: "ALreavpRgtGeFcfEufARcOfdXgZXKHvC",
    labelIds: getLabelsFromMail({
      read: false,
      starred: false,
      important: false,
      spam: false,
      trashedAt: undefined,
    }),
    internalDate: dateToTimestampString("2030-03-04T13:07:18.242Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.nina.email },
        {
          name: "To",
          value: `${commonPeople.shaya.email}, ${commonPeople.nicholas.email}`,
        },
        { name: "Bcc", value: commonPeople.deepak.email },
        { name: "Subject", value: "Your storage is almost full" },
        { name: "Date", value: "Fri, 4 Mar 2030 13:07:18 +0000" },
      ],
      body: {
        size: 61,
        data: base64url(
          "You've used 90% of your storage. Upgrade now for more space.",
        ),
      },
    },
    sizeEstimate: 630,
  },
  {
    id: "GVJbytcZmeHRXRSuajPpxZgOZKbFUEVj",
    threadId: "GVJbytcZmeHRXRSuajPpxZgOZKbFUEVj",
    labelIds: getLabelsFromMail({
      read: false,
      starred: false,
      important: false,
      spam: false,
      trashedAt: undefined,
    }),
    internalDate: dateToTimestampString("2030-03-03T13:07:18.242Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.lukas.email },
        { name: "To", value: commonPeople.shaya.email },
        { name: "Cc", value: commonPeople.nicholas.email },
        { name: "Bcc", value: commonPeople.deepak.email },
        { name: "Subject", value: "Your weekly Twitter digest" },
        { name: "Date", value: "Thu, 3 Mar 2030 13:07:18 +0000" },
      ],
      body: {
        size: 50,
        data: base64url("See what's happening with the accounts you follow."),
      },
    },
    sizeEstimate: 590,
  },
  {
    id: "dSvUWaKwlRjpjstzsxgCOVRoASLhbxFi",
    threadId: "dSvUWaKwlRjpjstzsxgCOVRoASLhbxFi",
    labelIds: getLabelsFromMail({
      read: false,
      starred: false,
      important: false,
      spam: false,
      trashedAt: undefined,
    }),
    internalDate: dateToTimestampString("2030-03-02T13:07:18.242Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.josh.email },
        {
          name: "To",
          value: `${commonPeople.shaya.email}, ${commonPeople.deepak.email}`,
        },
        { name: "Bcc", value: commonPeople.nicholas.email },
        { name: "Subject", value: "Your monthly invoice" },
        { name: "Date", value: "Wed, 2 Mar 2030 13:07:18 +0000" },
      ],
      body: {
        size: 59,
        data: base64url(
          "Your Google Cloud Platform invoice for last month is ready.",
        ),
      },
    },
    sizeEstimate: 610,
  },
  {
    id: "qeCNiFJbIZmRzVdWTXvFoaZnHqGvFaXQ",
    threadId: "qeCNiFJbIZmRzVdWTXvFoaZnHqGvFaXQ",
    labelIds: getLabelsFromMail({
      read: false,
      starred: false,
      important: false,
      spam: false,
      trashedAt: undefined,
    }),
    internalDate: dateToTimestampString("2030-03-01T13:07:18.242Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.amirZarkesh.email },
        { name: "To", value: commonPeople.shaya.email },
        {
          name: "Cc",
          value: `${commonPeople.nicholas.email}, ${commonPeople.deepak.email}`,
        },
        { name: "Subject", value: "Discover Weekly: Your weekly mixtape" },
        { name: "Date", value: "Tue, 1 Mar 2030 13:07:18 +0000" },
      ],
      body: {
        size: 60,
        data: base64url(
          "We've prepared a new playlist of songs we think you'll love.",
        ),
      },
    },
    sizeEstimate: 700,
  },

  // Drafts

  {
    id: "bYwFpXmGqJhNvZkUeRdAsCtLbOiJvQcM",
    threadId: "bYwFpXmGqJhNvZkUeRdAsCtLbOiJvQcM",
    labelIds: [DRAFT, UNREAD],
    internalDate: dateToTimestampString("2030-02-26T10:00:00.000Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.shaya.email },
        { name: "To", value: commonPeople.axel.email },
        { name: "Subject", value: "Quick question" },
        { name: "Date", value: "Fri, 26 Feb 2030 10:00:00 +0000" },
      ],
      body: {
        size: 73,
        data: base64url(
          "Hey Axel, \n\nDo you have a moment to chat later today?\n\nBest,\nShaya",
        ),
      },
    },
    sizeEstimate: 400,
  },

  {
    id: "zRkNcXoPjFmVhDwUyBsLgWtKeZpIfVqY",
    threadId: "zRkNcXoPjFmVhDwUyBsLgWtKeZpIfVqY",
    labelIds: [DRAFT, UNREAD],
    internalDate: dateToTimestampString("2030-02-26T10:05:00.000Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.shaya.email },
        { name: "To", value: commonPeople.nicholas.email },
        { name: "Cc", value: commonPeople.nicolas.email },
        { name: "Subject", value: "Project Update" },
        { name: "Date", value: "Fri, 26 Feb 2030 10:05:00 +0000" },
      ],
      body: {
        size: 0,
        data: base64url(""),
      },
    },
    sizeEstimate: 300,
  },

  {
    id: "aWqEtRdXkNhZmGpJvLsCuPbMfOjBiYcZ",
    threadId: "aWqEtRdXkNhZmGpJvLsCuPbMfOjBiYcZ",
    labelIds: [DRAFT, UNREAD],
    internalDate: dateToTimestampString("2030-02-26T10:10:00.000Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.shaya.email },
        { name: "To", value: "" },
        { name: "Subject", value: "" },
        { name: "Date", value: "Fri, 26 Feb 2030 10:10:00 +0000" },
      ],
      body: {
        size: 16,
        data: base64url("Meeting notes..."),
      },
    },
    sizeEstimate: 250,
  },

  {
    id: "xOpHgVfLuMkQeZbCdAjYnTwSjRiIhPqB",
    threadId: "xOpHgVfLuMkQeZbCdAjYnTwSjRiIhPqB",
    labelIds: [DRAFT, UNREAD],
    internalDate: dateToTimestampString("2030-02-26T10:15:00.000Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.shaya.email },
        { name: "To", value: commonPeople.deepak.email },
        { name: "Bcc", value: commonPeople.john.email },
        { name: "Subject", value: "Feedback Request" },
        { name: "Date", value: "Fri, 26 Feb 2030 10:15:00 +0000" },
      ],
      body: {
        size: 88,
        data: base64url(
          "Hi Deepak,\n\nCould you please provide feedback on the latest designs?\n\nThanks,\nShaya",
        ),
      },
    },
    sizeEstimate: 450,
  },

  {
    id: "dKnFwZbRgYlXhPqCmJtAsOiUvMeNfVcE",
    threadId: "dKnFwZbRgYlXhPqCmJtAsOiUvMeNfVcE",
    labelIds: [DRAFT, UNREAD],
    internalDate: dateToTimestampString("2030-02-26T10:20:00.000Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.shaya.email },
        { name: "To", value: commonPeople.xavier.email },
        { name: "Subject", value: "" },
        { name: "Date", value: "Fri, 26 Feb 2030 10:20:00 +0000" },
      ],
      body: {
        size: 0,
        data: base64url(""),
      },
    },
    sizeEstimate: 200,
  },

  {
    id: "sVjBdGkLnZpHwFqXmCoUtRjYeNiPbAcQ",
    threadId: "sVjBdGkLnZpHwFqXmCoUtRjYeNiPbAcQ",
    labelIds: [DRAFT, UNREAD],
    internalDate: dateToTimestampString("2030-02-26T10:25:00.000Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.shaya.email },
        {
          name: "To",
          value: `${commonPeople.deepak.email}, ${commonPeople.nicholas.email}`,
        },
        { name: "Subject", value: "Lunch?" },
        { name: "Date", value: "Fri, 26 Feb 2030 10:25:00 +0000" },
      ],
      body: {
        size: 29,
        data: base64url("Anyone up for lunch tomorrow?"),
      },
    },
    sizeEstimate: 350,
  },

  {
    id: "uMgCrXqEhNfWvJbPzLkDsYhToZaIjOmB",
    threadId: "uMgCrXqEhNfWvJbPzLkDsYhToZaIjOmB",
    labelIds: [DRAFT, UNREAD],
    internalDate: dateToTimestampString("2030-02-26T10:30:00.000Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.shaya.email },
        { name: "To", value: commonPeople.cat.email },
        { name: "Subject", value: "Re: Your question" },
        { name: "Date", value: "Fri, 26 Feb 2030 10:30:00 +0000" },
      ],
      body: {
        size: 0,
        data: base64url(""),
      },
    },
    sizeEstimate: 300,
  },

  {
    id: "iNhZkYtDwRpLvCqGjBmOxUeFpScXaAlV",
    threadId: "iNhZkYtDwRpLvCqGjBmOxUeFpScXaAlV",
    labelIds: [DRAFT, UNREAD],
    internalDate: dateToTimestampString("2030-02-26T10:35:00.000Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.shaya.email },
        { name: "To", value: commonPeople.nina.email },
        { name: "Cc", value: commonPeople.lukas.email },
        { name: "Subject", value: "Introduction" },
        { name: "Date", value: "Fri, 26 Feb 2030 10:35:00 +0000" },
      ],
      body: {
        size: 53,
        data: base64url(
          "Hi Nina,\n\nI'd like to introduce you to Lukas.\n\n...",
        ),
      },
    },
    sizeEstimate: 400,
  },

  {
    id: "eWbDjQmZnFkRpVtGsLhPxAyIuXcOeJvC",
    threadId: "eWbDjQmZnFkRpVtGsLhPxAyIuXcOeJvC",
    labelIds: [DRAFT, UNREAD],
    internalDate: dateToTimestampString("2030-02-26T10:40:00.000Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.shaya.email },
        { name: "To", value: commonPeople.josh.email },
        { name: "Subject", value: "" },
        { name: "Date", value: "Fri, 26 Feb 2030 10:40:00 +0000" },
      ],
      body: {
        size: 35,
        data: base64url("Following up on our conversation..."),
      },
    },
    sizeEstimate: 350,
  },

  {
    id: "pFtHsBvWgYjLnZqXmKcDrTeAuOiPbVfQ",
    threadId: "pFtHsBvWgYjLnZqXmKcDrTeAuOiPbVfQ",
    labelIds: [DRAFT, UNREAD],
    internalDate: dateToTimestampString("2030-02-26T10:45:00.000Z"),
    payload: {
      partId: partIdSchema.parse("0"),
      mimeType: "text/plain",
      headers: [
        { name: "From", value: commonPeople.shaya.email },
        {
          name: "To",
          value: `${commonPeople.axel.email}, ${commonPeople.nicholas.email}`,
        },
        { name: "Cc", value: commonPeople.john.email },
        { name: "Bcc", value: commonPeople.leslie.email },
        { name: "Subject", value: "Team Sync" },
        { name: "Date", value: "Fri, 26 Feb 2030 10:45:00 +0000" },
      ],
      body: {
        size: 37,
        data: base64url("Reminder about the team sync meeting."),
      },
    },
    sizeEstimate: 500,
  },
]);
