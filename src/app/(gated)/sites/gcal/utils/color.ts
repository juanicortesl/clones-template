import { z } from "zod";
import { getRandomElement } from "@/lib/utils/array";

export const ColorNameSchema = z.enum([
  `tomato`,
  `flamingo`,
  `tangerine`,
  `banana`,
  `sage`,
  `basil`,
  `peacock`,
  `blueberry`,
  `lavender`,
  `grape`,
  `graphite`,
]);
export type ColorName = z.infer<typeof ColorNameSchema>;

export type ColorOption = {
  color: string;
  name: string;
  commonName:
    | `red`
    | `pink`
    | `orange`
    | `yellow`
    | `green`
    | `blue`
    | `purple`
    | `gray`;
};

export const colorOptions: Record<ColorName, ColorOption> = {
  tomato: { color: "#D50000", name: "Tomato", commonName: "red" },
  flamingo: { color: "#E67C73", name: "Flamingo", commonName: "pink" },
  tangerine: { color: "#F4511E", name: "Tangerine", commonName: "orange" },
  banana: { color: "#F6BF26", name: "Banana", commonName: "yellow" },
  sage: { color: "#33B679", name: "Sage", commonName: "green" },
  basil: { color: "#0B8043", name: "Basil", commonName: "green" },
  peacock: { color: "#039BE5", name: "Peacock", commonName: "blue" },
  blueberry: { color: "#3F51B5", name: "Blueberry", commonName: "blue" },
  lavender: { color: "#7986CB", name: "Lavender", commonName: "purple" },
  grape: { color: "#8E24AA", name: "Grape", commonName: "purple" },
  graphite: { color: "#616161", name: "Graphite", commonName: "gray" },
};

export function getRandomColor(existing: ColorName[]): ColorName {
  const remaining = ColorNameSchema.options.filter(
    (colorName) => !existing.includes(colorName),
  );
  if (remaining.length > 0) {
    return getRandomElement(remaining);
  }
  return getRandomElement(ColorNameSchema.options);
}

export function getLighterShade(hexColor: string, coefficient: number): string {
  // Remove the # if present
  const hex = hexColor.replace("#", "");

  // Convert hex to RGB
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Create a very light version (90% lighter)
  const lightR = Math.min(255, r + Math.round((255 - r) * coefficient));
  const lightG = Math.min(255, g + Math.round((255 - g) * coefficient));
  const lightB = Math.min(255, b + Math.round((255 - b) * coefficient));

  // Convert back to hex
  return `#${lightR.toString(16).padStart(2, "0")}${lightG
    .toString(16)
    .padStart(2, "0")}${lightB.toString(16).padStart(2, "0")}`;
}
