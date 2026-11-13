import { useState, useEffect } from "react";
import { Modal } from "../components/modal";
import { Link, useParams } from "wouter";
import {
  FileText,
  CalendarDays,
  Eye,
  ShieldCheck,
  ExternalLink,
  Users,
  Check,
  Info,
  X,
  ArrowLeft,
  History,
} from "lucide-react";
import { useDocument, useDocuments } from "../queries/platform";
import {
  DownloadButton,
  FavoriteButton,
  StatusBadge,
  DocumentCard,
  Loading,
  ErrorState,
} from "../components/documents";
import { date, size } from "../lib/locale";
export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const query = useDocument(Number(id));
  const doc = query.data;
  const related = useDocuments({ categoryId: doc?.categoryId });
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (doc) document.title = doc.title + " | جامعتي";
  }, [doc]);
  if (query.isLoading) return <Loading />;
  if (query.error || !doc)
    return (
      <div className="container section">
        <ErrorState message={query.error?.message ?? "الوثيقة غير متاحة"} />
        <Link href="/library" className="button">
          العودة للمكتبة
        </Link>
      </div>
    );
  return (
    <div className="container detail-page">
      <div className="breadcrumbs">
        <Link href="/">الرئيسية</Link>
        <span>/</span>
        <Link href="/library">مكتبة الوثائق</Link>
        <span>/</span>
        <span>{doc.categoryName}</span>
      </div>
      <div className="detail-layout">
        <article className="detail-content">
          <div className="detail-header">
            <div className="doc-category">{doc.categoryName}</div>
            <h1>{doc.title}</h1>
            <p>{doc.description}</p>
            <div className="detail-meta">
              <StatusBadge kind={doc.kind} verified={doc.verified} />
              <span>
                <CalendarDays size={15} /> آخر تحديث: {date(doc.updatedAt)}
              </span>
              {doc.verifiedAt && <span>آخر تحقق: {date(doc.verifiedAt)}</span>}
            </div>
          </div>
          <div
            className={`trust-notice ${doc.kind === "official" ? "official" : ""}`}
          >
            <Info size={23} />
            <div>
              <strong>
                {doc.kind === "demo"
                  ? "وثيقة تجريبية — للاختبار فقط"
                  : doc.kind === "template"
                    ? "نموذج توضيحي — ليس وثيقة رسمية"
                    : doc.verified
                      ? "وثيقة رسمية راجعتها الإدارة"
                      : "وثيقة مصنّفة رسمية، ولم تتحقق منها الإدارة بعد"}
              </strong>
              <p>
                {doc.kind !== "official"
                  ? "هذا الملف يوضح طريقة استخدام المنصة فقط. لا تقدّمه لأي مصلحة جامعية، وراجع جامعتك لمعرفة المتطلبات المعتمدة."
                  : "قد تختلف الإجراءات بين الجامعات. راجع المصدر الرسمي قبل تقديم الملف."}
              </p>
            </div>
          </div>
          <section className="detail-section">
            <h2>عن هذه الوثيقة</h2>
            <p>{doc.purpose || doc.description}</p>
            {doc.audience && (
              <div className="audience">
                <Users size={20} />
                <div>
                  <strong>لمن هذه الوثيقة؟</strong>
                  <p>{doc.audience}</p>
                </div>
              </div>
            )}
          </section>
          <section className="detail-section">
            <h2>الوثائق الداعمة</h2>
            {doc.requirements.length ? (
              <ul className="requirements">
                {doc.requirements.map((r, i) => (
                  <li key={i}>
                    <Check size={16} />
                    {r}
                  </li>
                ))}
              </ul>
            ) : (
              <p>لم تُضف متطلبات لهذه الوثيقة. راجع المصلحة المعنية.</p>
            )}
          </section>
          <section className="detail-section">
            <h2>كيفية الاستخدام والإيداع</h2>
            {doc.steps.length ? (
              <ol className="steps">
                {doc.steps.map((s, i) => (
                  <li key={i}>
                    <span>{i + 1}</span>
                    <p>{s}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p>لم تُضف خطوات بعد.</p>
            )}
          </section>
          <section className="detail-section" id="source">
            <h2>
              <ShieldCheck size={20} /> المصدر والموثوقية
            </h2>
            {doc.source ? (
              <a
                className="source-link"
                href={doc.source}
                target="_blank"
                rel="noreferrer"
              >
                زيارة المصدر <ExternalLink size={16} />
                <small dir="ltr">{new URL(doc.source).hostname}</small>
              </a>
            ) : (
              <p>
                لا يوجد مصدر رسمي مرتبط بهذه الوثيقة{" "}
                {doc.kind === "demo" ? "التجريبية" : ""}. لا تعتبرها مرجعاً
                رسمياً.
              </p>
            )}
          </section>
          {doc.versions.length > 0 && (
            <section className="detail-section">
              <h2>
                <History size={19} /> سجل إصدارات الملف
              </h2>
              {doc.versions.map((v, i) => (
                <div className="version-row" key={v.id}>
                  <span>
                    الإصدار {doc.versions.length - i}
                    {i === 0 ? " · الحالي" : ""}
                  </span>
                  <small>{date(v.createdAt)}</small>
                </div>
              ))}
            </section>
          )}
        </article>
        <aside className="download-panel">
          <span className={`file-icon large-file ${doc.format.toLowerCase()}`}>
            <FileText size={42} />
            <small>{doc.format}</small>
          </span>
          <h3>ملف الوثيقة</h3>
          <p>{doc.filename || "لم يُرفق ملف بعد"}</p>
          <div className="file-specs">
            <span>
              الصيغة <b>{doc.format}</b>
            </span>
            <span>
              الحجم <b dir="ltr">{doc.fileKey ? size(doc.fileSize) : "—"}</b>
            </span>
            <span>
              الإتاحة <b>{doc.fileKey ? "متاح للتحميل" : "غير متاح"}</b>
            </span>
          </div>
          <DownloadButton id={doc.id} hasFile={!!doc.fileKey} />
          {doc.fileUrl && doc.format === "PDF" && (
            <button className="button outline" onClick={() => setPreview(true)}>
              <Eye size={17} /> معاينة الملف
            </button>
          )}
          {doc.format === "DOCX" && doc.fileKey && (
            <small>معاينة DOCX غير مدعومة. حمّل الملف لفتحه.</small>
          )}
          <div className="save-row">
            <FavoriteButton id={doc.id} />
            <span>احتفظ بها في المفضلة</span>
          </div>
          <p className="small-note">
            <ShieldCheck size={15} /> لا يتطلب التحميل إنشاء حساب.
          </p>
        </aside>
      </div>
      <section className="section related-section">
        <div className="section-heading">
          <h2>قد تحتاج أيضاً</h2>
          <Link
            href={`/library?category=${doc.categoryId}`}
            className="section-link"
          >
            وثائق التصنيف <ArrowLeft size={17} />
          </Link>
        </div>
        {related.isLoading ? (
          <Loading />
        ) : (
          <div className="document-grid">
            {related.data
              ?.filter((d) => d.id !== doc.id)
              .slice(0, 3)
              .map((d) => (
                <DocumentCard key={d.id} doc={d} />
              ))}
          </div>
        )}
      </section>
      {preview && (
        <Modal
          className="preview-modal"
          label="معاينة الوثيقة"
          close={() => setPreview(false)}
        >
          <div className="modal-header">
            <h3>معاينة · {doc.title}</h3>
            <button
              className="icon-button"
              aria-label="إغلاق المعاينة"
              onClick={() => setPreview(false)}
            >
              <X />
            </button>
          </div>
          <iframe title="معاينة ملف PDF" src={doc.fileUrl!} />
          <a
            href={doc.fileUrl!}
            target="_blank"
            rel="noreferrer"
            className="text-button"
          >
            فتح المعاينة في نافذة جديدة <ExternalLink size={14} />
          </a>
        </Modal>
      )}
    </div>
  );
}
