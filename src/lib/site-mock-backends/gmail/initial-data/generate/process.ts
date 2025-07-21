import { produce } from "immer";
import { SELF_USER_ID } from "./utils";
import { GmailStoreDataParams } from "./types";

export function processParams(
  params: GmailStoreDataParams,
): GmailStoreDataParams {
  return produce(params, (draft) => {
    // TODO
    // if (!(SELF_USER_ID in draft.users)) {
    //   draft.users[SELF_USER_ID] = {};
    // }
  });
}
