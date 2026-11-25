import { and, eq, gt, lt, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { loginFailures } from "@/lib/db/schema";

export const LIMITS = { perEmail: 5, perIp: 20, windowMinutes: 15 } as const;

const normalize = (email: string) => email.trim().toLowerCase();
const windowStart = () => new Date(Date.now() - LIMITS.windowMinutes * 60_000);

export async function isLoginBlocked(email: string, ip: string): Promise<boolean> {
  const since = windowStart();
  const [row] = await getDb()
    .select({
      byEmail: sql<number>`count(*) filter (where ${loginFailures.email} = ${normalize(email)})::int`,
      byIp: sql<number>`count(*) filter (where ${loginFailures.ip} = ${ip})::int`,
    })
    .from(loginFailures)
    .where(and(gt(loginFailures.createdAt, since), or(eq(loginFailures.email, normalize(email)), eq(loginFailures.ip, ip))));
  return row.byEmail >= LIMITS.perEmail || row.byIp >= LIMITS.perIp;
}

export async function recordLoginFailure(email: string, ip: string) {
  const db = getDb();
  await db.insert(loginFailures).values({ email: normalize(email), ip });
  // Ménage : les échecs hors fenêtre ne servent plus.
  await db.delete(loginFailures).where(lt(loginFailures.createdAt, windowStart()));
}

export async function clearLoginFailures(email: string) {
  await getDb().delete(loginFailures).where(eq(loginFailures.email, normalize(email)));
}
