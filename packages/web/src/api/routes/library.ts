import { z } from "zod";
import { and, eq, desc, asc, sql, getTableColumns } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { base } from "../__core/app";
import { withUser } from "../middleware/auth";
import { db } from "../database";
import {
  documents,
  categories,
  downloads,
  instructions,
  views,
  versions,
} from "../database/schema";
import { s3 } from "../lib/s3";

const downloadCount =
  sql<number>`(select count(*) from downloads where document_id = ${documents.id})`.mapWith(
    Number,
  );
export async function listDocuments(includeArchived = false) {
  return db
    .select({
      ...getTableColumns(documents),
      categoryName: categories.name,
      downloadCount,
    })
    .from(documents)
    .leftJoin(categories, eq(documents.categoryId, categories.id))
    .where(includeArchived ? undefined : eq(documents.archived, false))
    .orderBy(desc(documents.updatedAt));
}
export const library = {
  categories: base.handler(async () => {
    const rows = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.position));
    const docs = await db
      .select({ id: documents.id, categoryId: documents.categoryId })
      .from(documents)
      .where(eq(documents.archived, false));
    return rows.map((c) => ({
      ...c,
      count: docs.filter((d) => d.categoryId === c.id).length,
    }));
  }),
  list: base
    .input(
      z.object({
        q: z.string().max(200).default(""),
        categoryId: z.number().optional(),
        format: z.string().optional(),
        sort: z.enum(["popular", "recent", "title"]).default("recent"),
      }),
    )
    .handler(async ({ input }) => {
      const normalize = (s: string) =>
        s
          .normalize("NFKD")
          .replace(/[ً-ٟ]/g, "")
          .replace(/[أإآ]/g, "ا")
          .toLowerCase();
      let rows = (await listDocuments()).filter(
        (d) =>
          (!input.categoryId || d.categoryId === input.categoryId) &&
          (!input.format || d.format === input.format),
      );
      const words = normalize(input.q).trim().split(/\s+/).filter(Boolean);
      rows = rows.filter((d) =>
        words.every((w) =>
          normalize(
            `${d.title} ${d.description} ${d.keywords} ${d.categoryName} ${d.purpose}`,
          ).includes(w),
        ),
      );
      if (input.sort === "popular")
        rows.sort((a, b) => b.downloadCount - a.downloadCount);
      if (input.sort === "title")
        rows.sort((a, b) => a.title.localeCompare(b.title, "ar"));
      return rows;
    }),
  get: withUser
    .input(z.object({ id: z.number() }))
    .handler(async ({ input, context }) => {
      const [doc] = await db
        .select()
        .from(documents)
        .where(and(eq(documents.id, input.id), eq(documents.archived, false)));
      if (!doc)
        throw new ORPCError("NOT_FOUND", { message: "الوثيقة غير متاحة" });
      const [guide] = await db
        .select()
        .from(instructions)
        .where(eq(instructions.documentId, input.id));
      const [cat] = await db
        .select()
        .from(categories)
        .where(eq(categories.id, doc.categoryId));
      if (context.user)
        await db
          .insert(views)
          .values({ userId: context.user.id, documentId: input.id })
          .onConflictDoUpdate({
            target: [views.userId, views.documentId],
            set: { createdAt: new Date().toISOString() },
          });
      const history = await db
        .select()
        .from(versions)
        .where(eq(versions.documentId, input.id))
        .orderBy(desc(versions.id));
      return {
        ...doc,
        categoryName: cat?.name ?? "",
        requirements: guide?.requirements ?? [],
        steps: guide?.steps ?? [],
        versions: history,
      };
    }),
  download: withUser
    .input(z.object({ id: z.number() }))
    .handler(async ({ input, context }) => {
      const [doc] = await db
        .select()
        .from(documents)
        .where(and(eq(documents.id, input.id), eq(documents.archived, false)));
      if (!doc?.fileKey)
        throw new ORPCError("NOT_FOUND", {
          message: "لا يوجد ملف متاح لهذه الوثيقة بعد",
        });
      const url = await getSignedUrl(
        s3,
        new GetObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: doc.fileKey,
          ResponseContentDisposition: `attachment; filename="jamiati-${doc.id}.${doc.format.toLowerCase()}"; filename*=UTF-8''${encodeURIComponent(doc.filename || doc.title + "." + doc.format.toLowerCase())}`,
        }),
        { expiresIn: 300 },
      );
      await db
        .insert(downloads)
        .values({ documentId: input.id, userId: context.user?.id ?? null });
      return { url, filename: doc.filename || `jamiati-${doc.id}.${doc.format.toLowerCase()}` };
    }),
};
