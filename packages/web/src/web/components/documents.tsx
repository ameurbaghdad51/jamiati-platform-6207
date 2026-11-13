import { Link, useLocation } from "wouter";
import { useState } from "react";
import {
  FileText,
  Download,
  Bookmark,
  ArrowLeft,
  ShieldCheck,
  Search,
  GraduationCap,
  Wallet,
  Building2,
  Bus,
  ArrowRightLeft,
  RefreshCw,
  Award,
  Briefcase,
  Folder,
  Info,
  Loader2,
} from "lucide-react";
import {
  useDownload,
  useFavorite,
  useMe,
  useDashboard,
} from "../queries/platform";
import { date, size } from "../lib/locale";
import type { AppRouterClient } from "../../api";
type Doc = Awaited<ReturnType<AppRouterClient["library"]["list"]>>[number];
export const categoryIcons: Record<string, typeof Folder> = {
  registration: GraduationCap,
  scholarship: Wallet,
  residence: Building2,
  transport: Bus,
  transfer: ArrowRightLeft,
  rejoin: RefreshCw,
  graduation: Award,
  internship: Briefcase,
  admin: FileText,
  folder: Folder,
};
export function StatusBadge({
  kind,
  verified,
}: {
  kind: string;
  verified: boolean;
}) {
  return (
    <span className={`status-badge ${kind === "official" ? "official" : ""}`}>
      {kind === "official" ? <ShieldCheck size={11} /> : <Info size={11} />}
      {kind === "demo"
        ? "تجريبي"
        : kind === "template"
          ? "نموذج توضيحي"
          : verified
            ? "رسمي · متحقق منه"
            : "رسمي · غير متحقق"}
    </span>
  );
}
export function FavoriteButton({ id }: { id: number }) {
  const me = useMe();
  const dash = useDashboard(!!me.data);
  const action = useFavorite();
  const [, navigate] = useLocation();
  const saved = dash.data?.favorites.some((d) => d.id === id) ?? false;
  return (
    <div className="favorite-control">
      <button
        aria-label={saved ? "إزالة من المفضلة" : "حفظ في المفضلة"}
        className={`icon-button bookmark ${saved ? "saved" : ""}`}
        disabled={me.isLoading || action.isPending}
        aria-busy={action.isPending}
        onClick={() => {
          if (!me.data) navigate("/login");
          else action.mutate({ id, saved: !saved, folder: "عام" });
        }}
      >
        <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
      </button>
      {action.error && (
        <span role="alert" className="error-text">
          {action.error.message}
        </span>
      )}
    </div>
  );
}
export function DownloadButton({
  id,
  hasFile,
  compact = false,
}: {
  id: number;
  hasFile: boolean;
  compact?: boolean;
}) {
  const action = useDownload();
  return (
    <div className={compact ? "download-compact" : ""}>
      <button
        className={compact ? "text-button" : "button"}
        disabled={!hasFile || action.isPending}
        onClick={() => action.mutate({ id })}
      >
        {action.isPending ? (
          <Loader2 size={16} className="spin" />
        ) : (
          <Download size={16} />
        )}
        {!hasFile
          ? "الملف غير متاح"
          : action.isPending
            ? "جارٍ التحميل..."
            : compact
              ? "تحميل الوثيقة"
              : "تحميل الملف"}
      </button>
      {action.error && (
        <small className="error-text">{action.error.message}</small>
      )}
    </div>
  );
}
export function DocumentCard({ doc }: { doc: Doc }) {
  return (
    <article className="doc-card">
      <div className="doc-top">
        <span className={`file-icon ${doc.format.toLowerCase()}`}>
          <FileText size={25} />
          <small>{doc.format}</small>
        </span>
        <FavoriteButton id={doc.id} />
      </div>
      <div className="doc-category">{doc.categoryName}</div>
      <Link href={`/documents/${doc.id}`} className="doc-title">
        {doc.title}
      </Link>
      <p>{doc.description}</p>
      <div className="doc-meta">
        <span>{date(doc.updatedAt)}</span>
        <span dir="ltr">{doc.fileKey ? size(doc.fileSize) : "—"}</span>
        <StatusBadge kind={doc.kind} verified={doc.verified} />
      </div>
      <div className="doc-actions">
        <DownloadButton id={doc.id} hasFile={!!doc.fileKey} compact />
        <Link href={`/documents/${doc.id}`} className="detail-link">
          التفاصيل <ArrowLeft size={14} />
        </Link>
      </div>
    </article>
  );
}
export function SearchForm({
  initial = "",
  large = false,
  onSearch,
}: {
  initial?: string;
  large?: boolean;
  onSearch?: (q: string) => void;
}) {
  const [query, setQuery] = useState(initial);
  const [, navigate] = useLocation();
  return (
    <form
      className={`search-form ${large ? "large" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (onSearch) onSearch(query);
        else navigate(`/library?q=${encodeURIComponent(query)}`);
      }}
    >
      <Search className="search-icon" size={22} />
      <input
        aria-label="البحث عن الوثائق"
        placeholder="ابحث عن الوثيقة أو الملف الذي تحتاجه..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button className="button" type="submit">
        بحث <ArrowLeft size={18} />
      </button>
    </form>
  );
}
export function Loading() {
  return (
    <div className="loading">
      <Loader2 className="spin" /> جارٍ تحميل البيانات...
    </div>
  );
}
export function Empty({
  title = "لا توجد وثائق مطابقة",
  message = "جرّب كلمات بحث أخرى أو غيّر التصنيف والفلاتر.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div className="empty">
      <Search size={38} />
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  );
}
export function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div className="empty error">
      <Info size={30} />
      <h3>تعذّر تحميل البيانات</h3>
      <p>{message}</p>
      {retry && (
        <button className="button" onClick={retry}>
          إعادة المحاولة
        </button>
      )}
    </div>
  );
}
