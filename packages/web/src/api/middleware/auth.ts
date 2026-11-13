import { ORPCError } from "@orpc/server";
import { eq } from "drizzle-orm";
import { base } from "../__core/app";
import { auth } from "../auth";
import { db } from "../database";
import { profiles } from "../database/schema";
export const withUser = base.use(async ({ context, next }) => {
  const session = await auth.api.getSession({ headers: context.headers });
  return next({ context: { user: session?.user ?? null } });
});
export const authed = withUser.use(async ({ context, next }) => {
  if (!context.user)
    throw new ORPCError("UNAUTHORIZED", { message: "يرجى تسجيل الدخول أولاً" });
  return next({ context: { user: context.user } });
});
export const admin = authed.use(async ({ context, next }) => {
  const [p] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, context.user.id));
  if (p?.role !== "admin")
    throw new ORPCError("FORBIDDEN", {
      message: "هذه الخدمة متاحة للإدارة فقط",
    });
  return next();
});
