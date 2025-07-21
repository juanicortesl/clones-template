import _ from "lodash";

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];

  const sizeIndex = _.clamp(
    Math.floor(Math.log(bytes) / Math.log(k)),
    0,
    sizes.length - 1,
  );

  return `${(bytes / Math.pow(k, sizeIndex)).toFixed(2)} ${sizes[sizeIndex]}`;
}
