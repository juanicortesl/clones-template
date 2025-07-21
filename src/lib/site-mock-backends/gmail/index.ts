import { createSyncedMockBackendStore } from "../../site-utils/state-sync";
import { getInitialGmailData } from "./initial-data";
import { gmailStoreOperationDefinitions } from "./operations";

export const gmailMockBackend = createSyncedMockBackendStore(
  "gmail",
  getInitialGmailData,
  gmailStoreOperationDefinitions,
);

export const { store: useGmailStore, initialize: initializeGmailStore } =
  gmailMockBackend;

(globalThis as any).getGmailState = useGmailStore.getState;
