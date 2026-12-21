import type { NewInvitation } from "../../../packages/db/src/schema.ts";
import { matejCzk } from "./accounts.ts";
import { family, grandparents } from "./banks.ts";
import { id } from "./ids.ts";
import { jan, josef, petra } from "./users.ts";

export function invitations(now: Date, start: Date): NewInvitation[] {
  const day = 86_400_000;
  const ago = (days: number) => new Date(now.getTime() - days * day);
  const pending = { createdAt: ago(1), expiresAt: ago(-6) };

  return [
    { id: id(61), bankId: grandparents.id, userId: josef.id, email: "eva@example.com", ...pending },
    { id: id(62), accountId: matejCzk, userId: jan.id, email: "matej@example.com", ...pending },
    {
      id: id(63), bankId: family.id, userId: jan.id, email: petra.email,
      createdAt: start, acceptedAt: start, expiresAt: new Date(start.getTime() + 7 * day),
    },
    {
      id: id(64), bankId: family.id, userId: jan.id, email: "pavel@example.com",
      createdAt: ago(5), declinedAt: ago(4), expiresAt: ago(-2),
    },
    {
      id: id(65), bankId: grandparents.id, userId: josef.id, email: "anna@example.com",
      createdAt: ago(10), expiresAt: ago(3),
    },
  ];
}
