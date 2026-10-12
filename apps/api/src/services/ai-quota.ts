import { sql } from "drizzle-orm";
import type { Database } from "../db/client";
import { aiUsage } from "../db/schema";

/** Counts one AI call for the user's current UTC day; false once the daily limit is exceeded. */
export async function consumeAiQuota(
  db: Database,
  userId: string,
  limit: number,
  now = new Date(),
): Promise<boolean> {
  const day = now.toISOString().slice(0, 10);
  const [usage] = await db
    .insert(aiUsage)
    .values({ userId, day, count: 1 })
    .onConflictDoUpdate({
      target: [aiUsage.userId, aiUsage.day],
      set: { count: sql`${aiUsage.count} + 1` },
    })
    .returning({ count: aiUsage.count });
  return (usage?.count ?? Number.POSITIVE_INFINITY) <= limit;
}
