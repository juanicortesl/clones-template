import _ from "lodash";
import { generateId } from "./id";
import { isThreadLabel, isThreadUnread } from "./thread";
import {
  Category,
  categoryLabelIdSet,
  Label,
  LabelId,
  labelIdSchema,
  Thread,
} from "@/lib/site-mock-backends/gmail/types";

export function categoryToLabelId(category: Category): LabelId {
  return labelIdSchema.parse(`CATEGORY_${category.toUpperCase()}`);
}

export function slugToLabelId(
  labels: Label[],
  slug: string,
): LabelId | undefined {
  return labels.find((label) => label.name === slug)?.id;
}

export function getLabelDisplayName(label: Label): string {
  if (isCategoryLabel(label)) {
    return _.capitalize(label.name.replace("CATEGORY_", ""));
  }
  if (label.type === "system") {
    return _.capitalize(label.name);
  }
  return label.name;
}

export function getNestedLabelDisplayName(
  labels: Label[],
  label: Label,
): string {
  const parent = getNestedLabelParent(labels, label);
  if (parent == null) {
    return label.name;
  }
  const parentPrefix = getParentPrefix(parent.name, label.name);
  return label.name.replace(parentPrefix, ``);
}

export function getParentPrefix(parentName: string, labelName: string): string {
  if (parentName.endsWith(`/`)) {
    return parentName;
  }
  if (!/[^/]/.test(labelName.replace(parentName, ""))) {
    return parentName;
  }
  return `${parentName}/`;
}

export function getNestedLabelDepth(labels: Label[], label: Label): number {
  const parent = getNestedLabelParent(labels, label);
  if (parent == null) {
    return 0;
  }
  return 1 + getNestedLabelDepth(labels, parent);
}

export function getNestedLabelParent(
  labels: Label[],
  label: Label,
): Label | null {
  const nameToLabel = _.keyBy(labels, (l) => l.name);

  let prefix = label.name;
  trimPrefix();
  while (prefix.length > 0) {
    if (nameToLabel[prefix] != null) {
      return nameToLabel[prefix]!;
    }
    trimPrefix();
  }
  return null;

  function trimPrefix(): void {
    if (prefix.endsWith("/")) {
      prefix = prefix.slice(0, -1);
    } else {
      prefix = prefix.slice(0, prefix.lastIndexOf("/") + 1);
    }
  }
}

export function getDescendantLabels(
  labels: Label[],
  labelId: LabelId,
): Label[] {
  const label = labels.find((l) => l.id === labelId);
  if (label == null) {
    return [];
  }
  const descendants = labels
    .filter((l) => getNestedLabelParent(labels, l)?.id === label.id)
    .flatMap((l) => getDescendantLabels(labels, l.id));
  return [label, ...descendants];
}

export function isCategoryLabel(label: Label): boolean {
  return label.id.startsWith("CATEGORY_");
}

export function sortLabels(labels: Label[]): Label[] {
  const userLabels = _.sortBy(
    labels.filter((l) => l.type === `user`),
    (l) => l.name,
  );
  const categoryLabels = labels.filter((l) => categoryLabelIdSet.has(l.id));

  const existingIdSet = new Set([
    ...userLabels.map((l) => l.id),
    ...categoryLabels.map((l) => l.id),
  ]);
  const restLabels = labels.filter((l) => !existingIdSet.has(l.id));

  return [...userLabels, ...categoryLabels, ...restLabels];
}

export function isLabelVisibleInLabelList(
  threads: Thread[],
  label: Label,
): boolean {
  return (
    label.labelListVisibility == null ||
    label.labelListVisibility === `labelShow` ||
    (label.labelListVisibility === `labelShowIfUnread` &&
      threads.filter((t) => isThreadLabel(t, label.id)).some(isThreadUnread))
  );
}

export function isLabelVisibleInMessageList(label: Label): boolean {
  return (
    label.messageListVisibility == null ||
    label.messageListVisibility === `show`
  );
}

// ****************************************************************
// # Helpers
// ****************************************************************

export function generateLabelId(): LabelId {
  return labelIdSchema.parse(`Label_${generateId()}`);
}
