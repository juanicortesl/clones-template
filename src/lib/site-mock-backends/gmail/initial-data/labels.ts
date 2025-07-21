import { z } from "zod";
import { labelSchema } from "../types";

export const labels = z.array(labelSchema).parse([
  // Mutually-exclusive system labels (location labels)
  {
    id: "INBOX",
    name: "INBOX",
    type: "system",
  },
  {
    id: "SPAM",
    name: "SPAM",
    messageListVisibility: "hide",
    labelListVisibility: "labelHide",
    type: "system",
  },
  {
    id: "TRASH",
    name: "TRASH",
    messageListVisibility: "hide",
    labelListVisibility: "labelHide",
    type: "system",
  },

  // Non-mutually-exclusive system labels
  {
    id: "SENT",
    name: "SENT",
    type: "system",
  },
  {
    id: "DRAFT",
    name: "DRAFT",
    type: "system",
  },
  {
    id: "STARRED",
    name: "STARRED",
    type: "system",
  },
  {
    id: "IMPORTANT",
    name: "IMPORTANT",
    messageListVisibility: "hide",
    labelListVisibility: "labelHide",
    type: "system",
  },
  {
    id: "UNREAD",
    name: "UNREAD",
    type: "system",
  },

  // Category labels
  {
    id: "CATEGORY_SOCIAL",
    name: "CATEGORY_SOCIAL",
    messageListVisibility: "hide",
    labelListVisibility: "labelHide",
    type: "system",
  },
  {
    id: "CATEGORY_UPDATES",
    name: "CATEGORY_UPDATES",
    messageListVisibility: "hide",
    labelListVisibility: "labelHide",
    type: "system",
  },
  {
    id: "CATEGORY_FORUMS",
    name: "CATEGORY_FORUMS",
    messageListVisibility: "hide",
    labelListVisibility: "labelHide",
    type: "system",
  },
  {
    id: "CATEGORY_PROMOTIONS",
    name: "CATEGORY_PROMOTIONS",
    messageListVisibility: "hide",
    labelListVisibility: "labelHide",
    type: "system",
  },
  {
    id: "CATEGORY_PERSONAL",
    name: "CATEGORY_PERSONAL",
    messageListVisibility: "hide",
    labelListVisibility: "labelHide",
    type: "system",
  },

  // Legacy
  {
    id: "CHAT",
    name: "CHAT",
    messageListVisibility: "hide",
    labelListVisibility: "labelHide",
    type: "system",
  },

  // User labels
  {
    id: "Label_4820854654678415964",
    name: "a",
    type: "user",
  },
  {
    id: "Label_7211345433441083848",
    name: "a/a",
    type: "user",
  },
  {
    id: "Label_769772495946588883",
    name: "b",
    type: "user",
  },
  {
    id: "Label_8660499198974720947",
    name: "b/b",
    type: "user",
  },
  {
    id: "Label_7865210682147531977",
    name: "b/b/b",
    type: "user",
  },
  {
    id: "Label_8104623787932377463",
    name: "c",
    type: "user",
  },
  {
    id: "Label_8906983247353753490",
    name: "c/c/c",
    type: "user",
  },
  {
    id: "Label_9181253069267510413",
    name: "d/d",
    type: "user",
  },
  {
    id: "Label_9223242249799004433",
    name: "d/d/d",
    type: "user",
  },
]);
