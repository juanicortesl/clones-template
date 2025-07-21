import { GmailStoreData, User } from "../../types";
import { GmailStoreDataParams, GmailUserParams } from "./types";

// TODO

// export function createDataset(
//   params: GmailStoreDataParams,
//   mini: boolean = false,
// ): GmailStoreData {
//   const users = Object.fromEntries(
//     Object.entries(params.users).map(([email, userParams]) => [
//       email,
//       createGmailUser(userParams),
//     ]),
//   );

//   return {
//     users,
//   };
// }

// export function createGmailUser({ email, displayName }: GmailUserParams): User {
//   return {
//     email,
//     displayName,
//   };
// }
