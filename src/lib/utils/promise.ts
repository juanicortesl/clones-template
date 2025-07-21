type WithResolversResult<T, R> = {
  promise: Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason: R) => void;
};

export function withResolvers<T, R = unknown>(): WithResolversResult<T, R> {
  let resolve: WithResolversResult<T, R>[`resolve`] = () => {};
  let reject: WithResolversResult<T, R>[`reject`] = () => {};
  const promise = new Promise<T>((_resolve, _reject) => {
    resolve = _resolve;
    reject = _reject;
  });
  return {
    promise,
    resolve,
    reject,
  };
}
