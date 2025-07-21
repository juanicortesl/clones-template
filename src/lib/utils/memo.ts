import _ from "lodash";

const originalCache = _.memoize.Cache;
_.memoize.Cache = WeakMap;

export const memoizedObjectKeys = _.memoize(Object.keys);
export const memoizedObjectValues = _.memoize(Object.values);
export const memoizedObjectEntries = _.memoize(Object.entries);

_.memoize.Cache = originalCache;
