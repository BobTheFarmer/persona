import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "./db";
import { users } from "@shared/models/auth";
import { eq } from "drizzle-orm";

import { GUEST_TTL_MS } from "@shared/guest";
const guestPattern = "^guest-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$";

export async function createGuestAccount() {
  const id = "guest-" + randomUUID();
  const expiresAt = Date.now() + GUEST_TTL_MS;
  await db.transaction(async tx => {
    // Serialize creation and enforce an upper bound on disposable data.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(93704125)`);
    const expired = await tx.select({ id: users.id }).from(users)
      .where(sql`${users.id} ~ ${guestPattern} AND ${users.createdAt} < ${new Date(Date.now() - GUEST_TTL_MS)}`)
      .limit(30);
    for (const guest of expired) {
      await tx.execute(sql`DELETE FROM interactions WHERE user_id = ${guest.id}`);
      await tx.execute(sql`DELETE FROM taste_profiles WHERE user_id = ${guest.id}`);
      await tx.execute(sql`DELETE FROM event_rsvps WHERE user_id = ${guest.id}`);
      await tx.execute(sql`DELETE FROM matches WHERE user_a_id = ${guest.id} OR user_b_id = ${guest.id}`);
      await tx.execute(sql`DELETE FROM friendships WHERE user_id = ${guest.id} OR friend_id = ${guest.id}`);
      await tx.delete(users).where(eq(users.id, guest.id));
    }
    const [count] = await tx.select({ count: sql<number>`count(*)` }).from(users)
      .where(sql`${users.id} ~ ${guestPattern}`);
    if (Number(count.count) >= 120) throw new Error("Guest capacity reached");
    // No email, password or link to anyone's identity.
    await tx.insert(users).values({ id, firstName: "You" });
  });
  return { id, expiresAt };
}
