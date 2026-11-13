import { z } from "zod";
import { and, eq, desc } from "drizzle-orm";
import { authed, withUser } from "../middleware/auth";
import { db } from "../database";
import {
  profiles,
  favorites,
  downloads,
  views,
  user,
} from "../database/schema";
import { listDocuments } from "./library";
export const student = {
  me: withUser.handler(async ({ context }) => {
    if (!context.user) return null;
    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, context.user.id));
    return {
      ...context.user,
      role: profile?.role ?? "student",
      university: profile?.university ?? "",
    };
  }),
  dashboard: authed.handler(async ({ context }) => {
    const docs = await listDocuments();
    const saved = await db
      .select()
      .from(favorites)
      .where(eq(favorites.userId, context.user.id));
    const recent = await db
      .select()
      .from(views)
      .where(eq(views.userId, context.user.id))
      .orderBy(desc(views.createdAt))
      .limit(30);
    const history = await db
      .select()
      .from(downloads)
      .where(eq(downloads.userId, context.user.id))
      .orderBy(desc(downloads.id))
      .limit(100);
    return {
      favorites: saved.flatMap((f) => {
        const d = docs.find((d) => d.id === f.documentId);
        return d ? [{ ...d, folder: f.folder }] : [];
      }),
      recent: recent.flatMap((v) => {
        const d = docs.find((d) => d.id === v.documentId);
        return d ? [d] : [];
      }),
      downloads: history.flatMap((h) => {
        const d = docs.find((d) => d.id === h.documentId);
        return d ? [{ ...d, downloadedAt: h.createdAt, historyId: h.id }] : [];
      }),
    };
  }),
  favorite: authed
    .input(
      z.object({
        id: z.number(),
        saved: z.boolean(),
        folder: z.string().max(80).default("عام"),
      }),
    )
    .handler(async ({ input, context }) => {
      if (input.saved)
        await db
          .insert(favorites)
          .values({
            documentId: input.id,
            userId: context.user.id,
            folder: input.folder,
          })
          .onConflictDoUpdate({
            target: [favorites.userId, favorites.documentId],
            set: { folder: input.folder },
          });
      else
        await db
          .delete(favorites)
          .where(
            and(
              eq(favorites.userId, context.user.id),
              eq(favorites.documentId, input.id),
            ),
          );
      return { success: true };
    }),
  profile: authed
    .input(
      z.object({
        name: z.string().min(2).max(100),
        university: z.string().max(150),
      }),
    )
    .handler(async ({ input, context }) => {
      await db
        .update(user)
        .set({ name: input.name })
        .where(eq(user.id, context.user.id));
      await db
        .insert(profiles)
        .values({ userId: context.user.id, university: input.university })
        .onConflictDoUpdate({
          target: profiles.userId,
          set: { university: input.university },
        });
      return { success: true };
    }),
};
