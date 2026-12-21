import type { NewMember } from "../../../packages/db/src/schema.ts";
import { family, grandparents } from "./banks.ts";
import { id } from "./ids.ts";
import { jan, josef, petra } from "./users.ts";

export const members = [
  { id: id(21), bankId: family.id, userId: jan.id, role: "owner" },
  { id: id(22), bankId: family.id, userId: petra.id, role: "admin" },
  { id: id(23), bankId: grandparents.id, userId: josef.id, role: "owner" },
  { id: id(24), bankId: grandparents.id, userId: jan.id, role: "admin" },
] satisfies NewMember[];
