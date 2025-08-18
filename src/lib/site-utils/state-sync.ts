import {
  enableMapSet,
  enablePatches,
  freeze,
  type Objectish,
  produceWithPatches,
} from "immer";
import { create } from "zustand";
import {
  GetInitialDataParams,
  OperationDefinitions,
  StripState,
} from "../../types/sites";

enablePatches();

// TODO(axel): We should put this in a proper initialization file that both the server and client always run before anything else.
enableMapSet();

type StoreState<
  Data extends Objectish,
  OpDefs extends OperationDefinitions<Data>,
> = {
  status: "loading" | "loaded" | "error";
  uploading: boolean;
} & Data &
  StripState<OpDefs>;

export function createSyncedMockBackendStore<
  Data extends Objectish,
  OpDefs extends OperationDefinitions<Data>,
>(
  subdomain: string,
  getInitialData: (params?: GetInitialDataParams) => Promise<Data>,
  operationDefinitions: OpDefs,
) {
  const store = create<StoreState<Data, OpDefs>>((set, get) => {
    const callableOperations = Object.fromEntries(
      Object.entries(operationDefinitions).map(([key, opDef]) => [
        key,
        (params: object) => {
          let returnValue: any;

          set((state) => {
            const [nextState] = produceWithPatches(state, (draft) => {
              returnValue = opDef(draft as Data, params);
            });
            return nextState;
          });

          return returnValue;
        },
      ]),
    ) as StripState<OpDefs>;

    return {
      status: "loading",
      uploading: false,
      ...callableOperations,
      // This type cast is a lie. We don't have `initialData` yet, but we want the store to be typed as if it does to avoid complication.
      // This is safe as long as the data and the operations are not accessed until the store has been initialized.
    } as StoreState<Data, OpDefs>;
  });

  async function initializeStore(): Promise<void> {
    // Guard against multiple initializations
    if (store.getState().status === "loaded") {
      return;
    }

    const initialData = await getInitialData();
    freeze(initialData, true);

    store.setState({
      ...store.getState(),
      ...initialData,
      status: "loaded",
    });
  }

  return { store, initialize: initializeStore };
}
