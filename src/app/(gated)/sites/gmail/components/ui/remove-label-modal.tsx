import { FC, memo, use, useMemo } from "react";
import _ from "lodash";
import {
  getDescendantLabels,
  getNestedLabelDepth,
  getNestedLabelDisplayName,
} from "../../utils/labels";
import { getPageHref } from "../../utils/href";
import { isThreadLabel } from "../../utils/thread";
import {
  ModalContainer,
  ModalContext,
  ModalDescription,
  ModalTitle,
  ModalActions,
} from "./modal";
import { Button } from "./button";
import {
  useLabels,
  useOperations,
  useThreads,
} from "@/lib/site-mock-backends/gmail/selectors";
import { LabelId } from "@/lib/site-mock-backends/gmail/types";

type RemoveLabelModalProps = {
  labelId: LabelId;
};

export const RemoveLabelModal: FC<RemoveLabelModalProps> = memo(
  function RemoveLabelModal({ labelId }) {
    const { closeModal } = use(ModalContext);
    const { removeLabels } = useOperations();

    const labels = useLabels();
    const descendantLabels = useMemo(
      () => getDescendantLabels(labels, labelId),
      [labels, labelId],
    );

    const threads = useThreads(getPageHref(`all`));
    const labelIdToThreadCount = useMemo(() => {
      const res: Record<LabelId, number> = {};
      for (const t of threads) {
        for (const l of descendantLabels) {
          if (isThreadLabel(t, l.id)) {
            res[l.id] = (res[l.id] ?? 0) + 1;
          }
        }
      }
      return res;
    }, [descendantLabels, threads]);

    return (
      <ModalContainer className="w-[540px]">
        <ModalTitle>Remove labels</ModalTitle>

        <ModalDescription>
          The following labels will be removed from your messages and then
          deleted. No messages will be deleted.
        </ModalDescription>

        <div className="text-sm font-bold">
          {descendantLabels.map((l) => (
            <div
              key={l.id}
              className="flex gap-3"
              style={{
                paddingLeft: getNestedLabelDepth(labels, l) * 16,
              }}
            >
              {getNestedLabelDisplayName(labels, l)}
              {labelIdToThreadCount[l.id] != null &&
                labelIdToThreadCount[l.id]! > 0 && (
                  <span className="font-normal text-gray-500 italic">
                    ({labelIdToThreadCount[l.id]} conversations)
                  </span>
                )}
            </div>
          ))}
        </div>

        <ModalActions>
          <Button variant="ghost-primary" className="px-4" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            variant="solid"
            onClick={() => {
              removeLabels({ labelIds: descendantLabels.map((l) => l.id) });
              closeModal();
            }}
          >
            Delete
          </Button>
        </ModalActions>
      </ModalContainer>
    );
  },
);
