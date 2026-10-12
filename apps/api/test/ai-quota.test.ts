import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { createDb } from "../src/db/client";
import { consumeAiQuota } from "../src/services/ai-quota";
import { body, call, signUp } from "./client";

async function createUser(name: string) {
  const session = await signUp(`${name}@exemple.fr`);
  const current = await body<{ user: { id: string } }>(
    await call("/api/auth/get-session", { session }),
  );
  return current.user.id;
}

describe("consumeAiQuota", () => {
  it("autorise jusqu'à la limite puis refuse, par utilisateur et par jour", async () => {
    const db = createDb(env.DB);
    const a = await createUser("quota-a");
    const b = await createUser("quota-b");
    expect(await consumeAiQuota(db, a, 2)).toBe(true);
    expect(await consumeAiQuota(db, a, 2)).toBe(true);
    expect(await consumeAiQuota(db, a, 2)).toBe(false);
    expect(await consumeAiQuota(db, b, 2)).toBe(true);
    expect(await consumeAiQuota(db, a, 2, new Date(Date.now() + 86_400_000))).toBe(true);
  });
});
