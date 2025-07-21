import { Random } from "random";

const ID_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz".split(
  ``,
);

// TODO: This should be deterministic.
// const rng = new Random(`default`);
const rng = new Random();

export function generateId(): string {
  let result = "";

  for (let i = 0; i < 32; i++) {
    result += rng.choice(ID_CHARS);
  }

  return result;
}
