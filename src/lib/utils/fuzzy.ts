import Fuse, { FuseResult, type IFuseOptions } from "fuse.js";
import _ from "lodash";
import { getObjectId } from "./object";

const EMPTY_OPTIONS = {};

export function fuzzySearch<T>(
  items: T[],
  query: string,
  options: IFuseOptions<T> = EMPTY_OPTIONS,
): Array<FuseResult<T>> {
  const fuse = createFuseInstance(items, options);
  return fuse.search(query);
}

const createFuseInstance = _.memoize(
  <T>(items: T[], options: IFuseOptions<T>): Fuse<T> => {
    return new Fuse(items, { includeScore: true, ...options });
  },
  (items, options) => [items, options].map(getObjectId).join(`,`),
);
