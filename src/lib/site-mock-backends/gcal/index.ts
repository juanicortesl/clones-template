import { createSyncedMockBackendStore } from "../../site-utils/state-sync";
import { getInitialGCalData } from "./initial-data";
import { gCalStoreOperationDefinitions } from "./operations";

/**
 * Create the Zustand store with the operations
 */
export const gCalMockBackend = createSyncedMockBackendStore(
  "gcal",
  getInitialGCalData,
  gCalStoreOperationDefinitions,
);

export const useGCalStore = gCalMockBackend.store;
export const initializeGCalStore = gCalMockBackend.initialize;

(globalThis as any).getGcalState = useGCalStore.getState;
