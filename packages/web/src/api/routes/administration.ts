import { z } from "zod";
import { eq, sql } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { admin } from "../middleware/auth";
import { db } from "../database";
import {
  documents,
  instructions,
  versions,
  categories,
  profiles,
  user,
  downloads,
} from "../database/schema";
import { s3, publicUrl } from "../lib/s3";
import { listDocuments } from "./library";
const mimeTypes = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const docInput = z.object({
  id: z.number().optional(),
  title: z.string().min(3).max(200),
  description: z.string().min(5).max(3000),
  categoryId: z.number(),
  purpose: z.string().max(3000).default(""),
  audience: z.string().max(1000).default(""),
  keywords: z.string().max(1000).default(""),
  kind: z.enum(["demo", "template", "official"]),
  source: z.union([
    z.literal(""),
    z
      .string()
      .url()
      .refine((s) => /^https?:\/\//.test(s)),
  ]),
  verified: z.boolean(),
  important: z.boolean(),
  requirements: z.array(z.string().max(1000)).max(30),
  steps: z.array(z.string().max(1000)).max(30),
  file: z
    .object({
      key: z.string(),
      filename: z.string().max(200),
      format: z.enum(["PDF", "DOCX"]),
      size: z.number().max(20 * 1024 * 1024),
    })
    .optional(),
});
export const administration = {
  overview: admin.handler(async () => {
    const docs = await listDocuments(true);
    const users = await db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        role: profiles.role,
      })
      .from(user)
      .leftJoin(profiles, eq(user.id, profiles.userId));
    const cats = await db.select().from(categories);
    const guides = await db.select().from(instructions);
    const [total] = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(downloads);
    return {
      documents: docs.map((d) => ({
        ...d,
        requirements:
          guides.find((g) => g.documentId === d.id)?.requirements ?? [],
        steps: guides.find((g) => g.documentId === d.id)?.steps ?? [],
      })),
      categories: cats,
      users,
      totalDownloads: total.count,
    };
  }),
  presign: admin
    .input(
      z.object({
        filename: z.string().max(200),
        contentType: z.enum(mimeTypes as [string, ...string[]]),
        size: z
          .number()
          .positive()
          .max(20 * 1024 * 1024),
      }),
    )
    .handler(async ({ input }) => {
      const extension = input.contentType === mimeTypes[0] ? "pdf" : "docx";
      const key = `documents/${crypto.randomUUID()}.${extension}`;
      const url = await getSignedUrl(
        s3,
        new PutObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
          ContentType: input.contentType,
          ACL: "public-read",
        }),
        { expiresIn: 600, signableHeaders: new Set(["x-amz-acl"]) },
      );
      return { url, key, publicUrl: publicUrl(key) };
    }),
  saveDocument: admin.input(docInput).handler(async ({ input }) => {
    if (input.kind === "official" && !input.source)
      throw new ORPCError("BAD_REQUEST", {
        message: "يجب إدخال مصدر للوثائق الرسمية",
      });
    if (input.verified && (input.kind !== "official" || !input.source))
      throw new ORPCError("BAD_REQUEST", {
        message: "التحقق مخصص للوثائق الرسمية ذات المصدر",
      });
    const [cat] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, input.categoryId));
    if (!cat)
      throw new ORPCError("BAD_REQUEST", { message: "التصنيف غير موجود" });
    const { id, file, requirements, steps, ...fields } = input;
    let old: typeof documents.$inferSelect | undefined;
    if (id) {
      [old] = await db.select().from(documents).where(eq(documents.id, id));
      if (!old) throw new ORPCError("NOT_FOUND");
    }
    if (file) {
      if (
        !/^documents\/[0-9a-f-]+\.(pdf|docx)$/.test(file.key) ||
        !file.key.endsWith("." + file.format.toLowerCase())
      )
        throw new ORPCError("BAD_REQUEST");
      const head = await s3.send(
        new HeadObjectCommand({ Bucket: process.env.S3_BUCKET, Key: file.key }),
      );
      if (
        head.ContentLength !== file.size ||
        head.ContentType !==
          (file.format === "PDF" ? mimeTypes[0] : mimeTypes[1])
      )
        throw new ORPCError("BAD_REQUEST", {
          message: "الملف المرفوع غير صالح",
        });
    }
    const values = {
      ...fields,
      updatedAt: new Date().toISOString(),
      verifiedAt: fields.verified
        ? old?.verified &&
          old.source === fields.source &&
          (!file || file.key === old.fileKey)
          ? old.verifiedAt
          : new Date().toISOString()
        : null,
      ...(file
        ? {
            fileKey: file.key,
            fileUrl: publicUrl(file.key),
            filename: file.filename,
            format: file.format,
            fileSize: file.size,
          }
        : {}),
    };
    const docId = await db.transaction(async (tx) => {
      let documentId = id;
      if (documentId)
        await tx
          .update(documents)
          .set(values)
          .where(eq(documents.id, documentId));
      else {
        const [d] = await tx.insert(documents).values(values).returning();
        documentId = d.id;
      }
      await tx
        .insert(instructions)
        .values({ documentId, requirements, steps })
        .onConflictDoUpdate({
          target: instructions.documentId,
          set: { requirements, steps },
        });
      if (file && file.key !== old?.fileKey)
        await tx
          .insert(versions)
          .values({ documentId, fileKey: file.key, filename: file.filename });
      return documentId;
    });
    return { id: docId };
  }),
  archive: admin
    .input(z.object({ id: z.number(), archived: z.boolean() }))
    .handler(async ({ input }) => {
      await db
        .update(documents)
        .set({ archived: input.archived })
        .where(eq(documents.id, input.id));
      return { success: true };
    }),
  deleteDocument: admin
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      await db.delete(documents).where(eq(documents.id, input.id));
      return { success: true };
    }),
  saveCategory: admin
    .input(
      z.object({
        id: z.number().optional(),
        name: z.string().min(3).max(100),
        description: z.string().max(300).default(""),
        position: z.number().int().min(0).max(100),
      }),
    )
    .handler(async ({ input }) => {
      const { id, ...values } = input;
      if (id)
        await db.update(categories).set(values).where(eq(categories.id, id));
      else await db.insert(categories).values(values);
      return { success: true };
    }),
  deleteCategory: admin
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      const [doc] = await db
        .select()
        .from(documents)
        .where(eq(documents.categoryId, input.id))
        .limit(1);
      if (doc)
        throw new ORPCError("CONFLICT", {
          message: "انقل وثائق التصنيف أو احذفها أولاً",
        });
      await db.delete(categories).where(eq(categories.id, input.id));
      return { success: true };
    }),
  setRole: admin
    .input(z.object({ id: z.string(), role: z.enum(["student", "admin"]) }))
    .handler(async ({ input, context }) => {
      if (input.id === context.user.id)
        throw new ORPCError("BAD_REQUEST", {
          message: "لا يمكنك تغيير صلاحيتك بنفسك",
        });
      await db
        .insert(profiles)
        .values({ userId: input.id, role: input.role })
        .onConflictDoUpdate({
          target: profiles.userId,
          set: { role: input.role },
        });
      return { success: true };
    }),
};
