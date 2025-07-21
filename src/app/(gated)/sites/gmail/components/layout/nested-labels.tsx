import { FC, memo, useMemo, useState } from "react";
import _ from "lodash";
import {
  getNestedLabelParent,
  isLabelVisibleInLabelList,
  sortLabels,
} from "../../utils/labels";
import { SecondarySidebarButton } from "../ui/secondary-sidebar-button";
import { getPageHref } from "../../utils/href";
import { NestedLabel } from "./nested-label";
import {
  useLabels,
  useThreads,
} from "@/lib/site-mock-backends/gmail/selectors";

export const NestedLabels: FC = memo(function NestedLabels() {
  const threads = useThreads(getPageHref(`all`));
  const labels = useLabels();
  const { visible, hidden } = useMemo(() => {
    const topLevelUserLabels = sortLabels(
      labels.filter(
        (l) => l.type === "user" && getNestedLabelParent(labels, l) == null,
      ),
    );
    return {
      visible: topLevelUserLabels.filter((l) =>
        isLabelVisibleInLabelList(threads, l),
      ),
      hidden: topLevelUserLabels.filter(
        (l) => !isLabelVisibleInLabelList(threads, l),
      ),
    };
  }, [labels, threads]);

  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      {visible.map((label) => (
        <NestedLabel key={label.id} label={label} />
      ))}

      {hidden.length > 0 && (
        <SecondarySidebarButton
          icon={isExpanded ? "chevron-up" : "chevron-down"}
          label={isExpanded ? "Less" : "More"}
          onClick={() => setIsExpanded((prev) => !prev)}
        />
      )}

      {isExpanded &&
        hidden.map((label) => <NestedLabel key={label.id} label={label} />)}
    </>
  );
});
