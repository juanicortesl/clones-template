import { z } from "zod";
import { User, userSchema } from "../types";
import { commonPeople } from "@/lib/site-utils/common-data";

export const users: User[] = z
  .array(userSchema)
  .parse([
    commonPeople.shaya,
    commonPeople.nicholas,
    commonPeople.deepak,
    commonPeople.xavier,
    commonPeople.cat,
    commonPeople.nicolas,
    commonPeople.avaZarkesh,
    commonPeople.amirZarkesh,
    commonPeople.john,
    commonPeople.axel,
  ]);
