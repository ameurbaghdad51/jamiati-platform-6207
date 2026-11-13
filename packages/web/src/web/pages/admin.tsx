import { useState } from "react";
import { Modal } from "../components/modal";
import { Link, Redirect } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  Folder,
  Users,
  BarChart3,
  Plus,
  Pencil,
  Trash2,
  Archive,
  RotateCcw,
  ShieldCheck,
  X,
  UploadCloud,
  Loader2,
  Download,
  ArrowLeft,
  Search,
} from "lucide-react";
import { useMe, useAdmin } from "../queries/platform";
import {
  Loading,
  ErrorState,
  StatusBadge,
  Empty,
} from "../components/documents";
import { client } from "../lib/api";
import { date } from "../lib/locale";
import type { AppRouterClient } from "../../api";
type Overview = Awaited<
  ReturnType<AppRouterClient["administration"]["overview"]>
>;
type Doc = Overview["documents"][number];
type Cat = Overview["categories"][number];

function DocumentEditor({
  document: doc,
  cats,
  close,
  done,
}: {
  document?: Doc;
  cats: Cat[];
  close: () => void;
  done: () => Promise<void>;
}) {
  const [title, setTitle] = useState(doc?.title ?? "");
  const [description, setDescription] = useState(doc?.description ?? "");
  const [categoryId, setCategory] = useState(
    doc?.categoryId ?? cats[0]?.id ?? 0,
  );
  const [purpose, setPurpose] = useState(doc?.purpose ?? "");
  const [audience, setAudience] = useState(doc?.audience ?? "");
  const [keywords, setKeywords] = useState(doc?.keywords ?? "");
  const [requirements, setRequirements] = useState(
    doc?.requirements.join("\n") ?? "",
  );
  const [steps, setSteps] = useState(doc?.steps.join("\n") ?? "");
  const [kind, setKind] = useState<"demo" | "template" | "official">(
    (doc?.kind as "demo" | "template" | "official") ?? "demo",
  );
  const [source, setSource] = useState(doc?.source ?? "");
  const [verified, setVerified] = useState(doc?.verified ?? false);
  const [important, setImportant] = useState(doc?.important ?? false);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [stage, setStage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      let uploaded:
        | {
            key: string;
            filename: string;
            format: "PDF" | "DOCX";
            size: number;
          }
        | undefined;
      if (file) {
        if (file.size > 20 * 1024 * 1024)
          throw new Error("الحد الأقصى لحجم الملف 20 MB.");
        const format = file.name.toLowerCase().endsWith(".pdf")
          ? "PDF"
          : file.name.toLowerCase().endsWith(".docx")
            ? "DOCX"
            : null;
        if (!format) throw new Error("الصيغ المدعومة هي PDF وDOCX فقط.");
        const bytes = new Uint8Array(await file.slice(0, 5).arrayBuffer());
        if (
          format === "PDF"
            ? new TextDecoder().decode(bytes) !== "%PDF-"
            : bytes[0] !== 0x50 || bytes[1] !== 0x4b
        )
          throw new Error("محتوى الملف لا يطابق الصيغة المحددة.");
        const contentType =
          format === "PDF"
            ? "application/pdf"
            : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        setStage("جارٍ رفع الملف...");
        const upload = await client.administration.presign({
          filename: file.name,
          contentType,
          size: file.size,
        });
        const response = await fetch(upload.url, {
          method: "PUT",
          body: file,
          headers: { "Content-Type": contentType, "x-amz-acl": "public-read" },
        });
        if (!response.ok)
          throw new Error("فشل رفع الملف. يرجى المحاولة مجدداً.");
        uploaded = {
          key: upload.key,
          filename: file.name,
          format,
          size: file.size,
        };
      }
      setStage("جارٍ حفظ الوثيقة...");
      await client.administration.saveDocument({
        id: doc?.id,
        title,
        description,
        categoryId,
        purpose,
        audience,
        keywords,
        kind,
        source,
        verified: kind === "official" && verified,
        important,
        requirements: requirements
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        steps: steps
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        file: uploaded,
      });
      await done();
      close();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      className="editor-modal"
      label={doc ? "تعديل وثيقة" : "إضافة وثيقة"}
      close={close}
      busy={busy}
    >
      <div className="modal-header">
        <div>
          <span className="section-kicker">إدارة المكتبة</span>
          <h2>{doc ? "تعديل الوثيقة" : "إضافة وثيقة جديدة"}</h2>
        </div>
        <button
          className="icon-button"
          disabled={busy}
          onClick={close}
          aria-label="إغلاق"
        >
          <X />
        </button>
      </div>
      <form onSubmit={submit}>
        <div className="form-grid">
          <label className="span-two">
            عنوان الوثيقة
            <input
              aria-label="عنوان الوثيقة"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              minLength={3}
              maxLength={200}
              required
            />
          </label>
          <label>
            التصنيف
            <select
              value={categoryId}
              onChange={(e) => setCategory(Number(e.target.value))}
              required
            >
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            نوع الوثيقة
            <select
              value={kind}
              onChange={(e) => {
                setKind(e.target.value as typeof kind);
                setVerified(false);
              }}
            >
              <option value="demo">تجريبي — للاختبار فقط</option>
              <option value="template">نموذج توضيحي</option>
              <option value="official">وثيقة رسمية</option>
            </select>
          </label>
          <label className="span-two">
            وصف مختصر
            <textarea
              aria-label="وصف مختصر"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              minLength={5}
              maxLength={3000}
              rows={2}
            />
          </label>
          <label>
            الغرض من الوثيقة
            <textarea
              aria-label="الغرض من الوثيقة"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              rows={2}
            />
          </label>
          <label>
            الفئة المستهدفة
            <textarea
              aria-label="الفئة المستهدفة"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              rows={2}
            />
          </label>
          <label>
            الوثائق الداعمة <small>كل عنصر في سطر مستقل</small>
            <textarea
              aria-label="الوثائق الداعمة"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              rows={4}
            />
          </label>
          <label>
            خطوات الاستخدام والإيداع <small>كل خطوة في سطر مستقل</small>
            <textarea
              aria-label="خطوات الاستخدام والإيداع"
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              rows={4}
            />
          </label>
          <label className="span-two">
            رابط المصدر الرسمي
            <input
              aria-label="رابط المصدر الرسمي"
              type="url"
              value={source}
              dir="ltr"
              onChange={(e) => {
                setSource(e.target.value);
                setVerified(false);
              }}
              placeholder="https://..."
              required={kind === "official"}
            />
          </label>
          <label className="span-two">
            كلمات البحث
            <input
              aria-label="كلمات البحث"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="تسجيل، منحة، شهادة..."
            />
          </label>
          <div className="span-two upload-zone">
            <UploadCloud size={27} />
            <div>
              <strong>
                {file?.name || doc?.filename || "رفع ملف PDF أو DOCX"}
              </strong>
              <small>الحد الأقصى 20 MB. استبدال الملف ينشئ إصداراً جديداً.</small>
            </div>
            <input
              type="file"
              accept=".pdf,.docx"
              aria-label="رفع ملف الوثيقة"
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                setVerified(false);
              }}
            />
          </div>
          <label className="checkbox-label">
            <input
              aria-label="وثيقة مهمة"
              type="checkbox"
              checked={important}
              onChange={(e) => setImportant(e.target.checked)}
            />{" "}
            وثيقة مهمة
          </label>
          <label className="checkbox-label">
            <input
              aria-label="راجعت المصدر وتحققت من الوثيقة"
              type="checkbox"
              checked={verified}
              disabled={kind !== "official"}
              onChange={(e) => setVerified(e.target.checked)}
            />{" "}
            راجعت المصدر وتحققت من الوثيقة
          </label>
        </div>
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}
        <div className="modal-actions">
          <button
            type="button"
            className="button outline"
            disabled={busy}
            onClick={close}
          >
            إلغاء
          </button>
          <button className="button" disabled={busy || !cats.length}>
            {busy ? (
              <Loader2 className="spin" size={17} />
            ) : (
              <ShieldCheck size={17} />
            )}
            {busy ? stage : "حفظ الوثيقة"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function CategoryEditor({
  category,
  close,
  done,
}: {
  category?: Cat;
  close: () => void;
  done: () => Promise<void>;
}) {
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [position, setPosition] = useState(category?.position ?? 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <Modal
      className="editor-modal small-modal"
      label="إدارة تصنيف"
      close={close}
      busy={busy}
    >
      <div className="modal-header">
        <h2>{category ? "تعديل التصنيف" : "تصنيف جديد"}</h2>
        <button className="icon-button" onClick={close} aria-label="إغلاق">
          <X />
        </button>
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            await client.administration.saveCategory({
              id: category?.id,
              name,
              description,
              position,
            });
            await done();
            close();
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          اسم التصنيف
          <input
            aria-label="اسم التصنيف"
            required
            minLength={3}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          الوصف
          <textarea
            aria-label="الوصف"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={300}
          />
        </label>
        <label>
          ترتيب العرض
          <input
            aria-label="ترتيب العرض"
            type="number"
            min={0}
            max={100}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
          />
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions">
          <button className="button" disabled={busy}>
            {busy ? "جارٍ الحفظ..." : "حفظ التصنيف"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminPage() {
  const me = useMe();
  const data = useAdmin(me.data?.role === "admin");
  const qc = useQueryClient();
  const [tab, setTab] = useState("documents");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Doc | "new" | null>(null);
  const [catEditing, setCatEditing] = useState<Cat | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  if (me.isLoading) return <Loading />;
  if (!me.data) return <Redirect to="/login" />;
  if (me.data.role !== "admin")
    return (
      <div className="container section">
        <Empty
          title="هذه الصفحة مخصصة للإدارة"
          message="حسابك لا يملك صلاحية إدارة المحتوى."
        />
        <Link href="/dashboard" className="button">
          العودة لفضاء الطالب
        </Link>
      </div>
    );
  async function refresh() {
    await qc.invalidateQueries();
  }
  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await fn();
      await refresh();
      setSuccess("تم تحديث البيانات بنجاح.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const overview = data.data;
  const docs =
    overview?.documents.filter((d) =>
      `${d.title} ${d.categoryName}`.includes(q),
    ) ?? [];
  return (
    <div className="container workspace admin-workspace">
      <div className="workspace-header">
        <div>
          <span className="section-kicker">
            <ShieldCheck size={14} /> مساحة إدارة آمنة
          </span>
          <h1>لوحة تحكم الإدارة</h1>
          <p>محتوى موثوق يبدأ بإدارة منظّمة.</p>
        </div>
        <Link href="/library" className="button outline">
          عرض المكتبة <ArrowLeft size={17} />
        </Link>
      </div>
      <div className="admin-stats">
        <div>
          <span>
            <FileText size={21} />
          </span>
          <strong>
            {overview?.documents.filter((d) => !d.archived).length ?? "—"}
          </strong>
          <small>وثيقة منشورة</small>
        </div>
        <div>
          <span>
            <Download size={21} />
          </span>
          <strong>{overview?.totalDownloads ?? "—"}</strong>
          <small>طلب تحميل</small>
        </div>
        <div>
          <span>
            <Users size={21} />
          </span>
          <strong>{overview?.users.length ?? "—"}</strong>
          <small>مستخدم مسجّل</small>
        </div>
        <div>
          <span>
            <Folder size={21} />
          </span>
          <strong>{overview?.categories.length ?? "—"}</strong>
          <small>تصنيف</small>
        </div>
      </div>
      <div className="workspace-layout">
        <aside className="workspace-sidebar">
          <h4>إدارة المنصة</h4>
          {[
            ["documents", FileText, "الوثائق"],
            ["categories", Folder, "التصنيفات"],
            ["users", Users, "المستخدمون"],
            ["stats", BarChart3, "الإحصائيات"],
          ].map(([key, Icon, label]) => {
            const I = Icon as typeof FileText;
            return (
              <button
                key={key as string}
                className={tab === key ? "selected" : ""}
                onClick={() => {
                  setTab(key as string);
                  setError("");
                  setSuccess("");
                }}
              >
                <I size={18} />
                {label as string}
              </button>
            );
          })}
          <Link href="/dashboard">
            <GraduationIcon /> فضاء الطالب
          </Link>
          <div className="sidebar-notice">
            <ShieldCheck size={23} />
            <p>لا تضع شارة التحقق إلا بعد مراجعة المصدر الرسمي.</p>
          </div>
        </aside>
        <section className="workspace-main admin-main">
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          {success && <output className="form-success">{success}</output>}
          {data.isLoading ? (
            <Loading />
          ) : data.error ? (
            <ErrorState
              message={data.error.message}
              retry={() => data.refetch()}
            />
          ) : !overview ? null : tab === "documents" ? (
            <>
              <div className="admin-heading">
                <h2>
                  إدارة الوثائق <small>{overview.documents.length}</small>
                </h2>
                <button className="button" onClick={() => setEditing("new")}>
                  <Plus size={17} /> إضافة وثيقة
                </button>
              </div>
              <div className="admin-search">
                <Search size={18} />
                <input
                  placeholder="ابحث داخل الوثائق..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  aria-label="بحث إداري"
                />
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>الوثيقة</th>
                      <th>التصنيف</th>
                      <th>الحالة</th>
                      <th>التحميلات</th>
                      <th>الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.map((d) => (
                      <tr key={d.id}>
                        <td>
                          <Link
                            href={`/documents/${d.id}`}
                            className="table-title"
                          >
                            {d.title}
                          </Link>
                          <small>
                            {d.format} · {date(d.updatedAt)}
                            {d.important ? " · مهمة" : ""}
                          </small>
                        </td>
                        <td>{d.categoryName}</td>
                        <td>
                          {d.archived ? (
                            <span className="archive-badge">مؤرشفة</span>
                          ) : (
                            <StatusBadge kind={d.kind} verified={d.verified} />
                          )}
                        </td>
                        <td>{d.downloadCount}</td>
                        <td>
                          <div className="table-actions">
                            <button
                              className="icon-button"
                              aria-label="تعديل الوثيقة"
                              disabled={busy}
                              onClick={() => setEditing(d)}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              className="icon-button"
                              aria-label={
                                d.archived ? "استعادة الوثيقة" : "أرشفة الوثيقة"
                              }
                              disabled={busy}
                              onClick={() =>
                                run(() =>
                                  client.administration.archive({
                                    id: d.id,
                                    archived: !d.archived,
                                  }),
                                )
                              }
                            >
                              {d.archived ? (
                                <RotateCcw size={16} />
                              ) : (
                                <Archive size={16} />
                              )}
                            </button>
                            <button
                              className="icon-button danger"
                              aria-label="حذف الوثيقة"
                              disabled={busy}
                              onClick={() => {
                                if (
                                  confirm(
                                    `حذف «${d.title}» نهائياً؟ ستُحذف المفضلة والسجلات المرتبطة. لا يمكن التراجع.`,
                                  )
                                )
                                  run(() =>
                                    client.administration.deleteDocument({
                                      id: d.id,
                                    }),
                                  );
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!docs.length && <Empty />}
              </div>
            </>
          ) : tab === "categories" ? (
            <>
              <div className="admin-heading">
                <h2>التصنيفات</h2>
                <button className="button" onClick={() => setCatEditing("new")}>
                  <Plus size={17} /> تصنيف جديد
                </button>
              </div>
              <div className="category-admin-list">
                {overview.categories
                  .sort((a, b) => a.position - b.position)
                  .map((c) => (
                    <div key={c.id}>
                      <span className="category-number">{c.position + 1}</span>
                      <div>
                        <strong>{c.name}</strong>
                        <small>
                          {
                            overview.documents.filter(
                              (d) => d.categoryId === c.id,
                            ).length
                          }{" "}
                          وثائق · {c.description || "لا يوجد وصف"}
                        </small>
                      </div>
                      <button
                        className="icon-button"
                        aria-label="تعديل التصنيف"
                        onClick={() => setCatEditing(c)}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        className="icon-button danger"
                        aria-label="حذف التصنيف"
                        disabled={busy}
                        onClick={() => {
                          if (confirm(`حذف تصنيف «${c.name}»؟`))
                            run(() =>
                              client.administration.deleteCategory({
                                id: c.id,
                              }),
                            );
                        }}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
              </div>
            </>
          ) : tab === "users" ? (
            <>
              <h2>المستخدمون والصلاحيات</h2>
              <p className="muted">
                منح صلاحية الإدارة يتيح تعديل كامل المكتبة. لا يمكنك تغيير
                صلاحيتك بنفسك.
              </p>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>المستخدم</th>
                      <th>تاريخ التسجيل</th>
                      <th>الصلاحية</th>
                    </tr>
                  </thead>
                  <tbody>
                    {overview.users.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.name}</strong>
                          <small dir="ltr">{u.email}</small>
                        </td>
                        <td>{date(u.createdAt.toISOString())}</td>
                        <td>
                          <select
                            aria-label={`صلاحية ${u.name}`}
                            value={u.role ?? "student"}
                            disabled={u.id === me.data?.id || busy}
                            onChange={(e) => {
                              const role = e.target.value as
                                "admin" | "student";
                              if (
                                confirm(
                                  `تغيير صلاحية ${u.name} إلى ${role === "admin" ? "مدير" : "طالب"}؟`,
                                )
                              )
                                run(() =>
                                  client.administration.setRole({
                                    id: u.id,
                                    role,
                                  }),
                                );
                            }}
                          >
                            <option value="student">طالب</option>
                            <option value="admin">مدير</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              <h2>الوثائق الأكثر تحميلاً</h2>
              <p className="muted">
                إحصائيات فعلية لطلبات التنزيل منذ إطلاق النسخة. لا تعني تأكيد
                اكتمال التنزيل.
              </p>
              <div className="stats-bars">
                {[...overview.documents]
                  .sort((a, b) => b.downloadCount - a.downloadCount)
                  .slice(0, 10)
                  .map((d, i) => (
                    <div key={d.id}>
                      <span className="category-number">{i + 1}</span>
                      <div>
                        <strong>{d.title}</strong>
                        <div className="bar-track">
                          <span
                            style={{
                              width: `${Math.max(2, (d.downloadCount / Math.max(1, ...overview.documents.map((x) => x.downloadCount))) * 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                      <b>{d.downloadCount}</b>
                    </div>
                  ))}
              </div>
            </>
          )}
        </section>
      </div>
      {editing && overview && (
        <DocumentEditor
          document={editing === "new" ? undefined : editing}
          cats={overview.categories}
          close={() => setEditing(null)}
          done={refresh}
        />
      )}
      {catEditing && (
        <CategoryEditor
          category={catEditing === "new" ? undefined : catEditing}
          close={() => setCatEditing(null)}
          done={refresh}
        />
      )}
    </div>
  );
}
function GraduationIcon() {
  return <Users size={18} />;
}
