import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { BookOpen, SlidersHorizontal, X, FolderOpen } from "lucide-react";
import { CategoryIcon } from "../components/category-icon";
import { useCategories, useDocuments } from "../queries/platform";
import {
  SearchForm,
  DocumentCard,
  Loading,
  Empty,
  ErrorState,
} from "../components/documents";
export default function LibraryPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const [, navigate] = useLocation();
  const q = params.get("q") ?? "";
  const categoryId = Number(params.get("category")) || undefined;
  const format = params.get("format") || undefined;
  const hasFilters = Boolean(q.trim() || categoryId || format);
  const rawSort = params.get("sort");
  const sort =
    rawSort === "popular" || rawSort === "title" ? rawSort : "recent";
  const categories = useCategories();
  const docs = useDocuments({ q, categoryId, format, sort });
  const [filters, setFilters] = useState(false);
  function update(key: string, value: string) {
    const p = new URLSearchParams(search);
    if (value) p.set(key, value);
    else p.delete(key);
    navigate("/library?" + p.toString());
  }
  useEffect(() => {
    document.title = "مكتبة الوثائق | جامعتي";
  }, []);
  return (
    <>
      <div className="page-banner">
        <div className="container">
          <div className="breadcrumbs">
            <Link href="/">الرئيسية</Link>
            <span>/</span>
            <span>مكتبة الوثائق</span>
          </div>
          <div className="eyebrow">
            <BookOpen size={16} /> مكتبتك الجامعية، منظّمة
          </div>
          <h1>مكتبة الوثائق</h1>
          <p>اعثر على الملف المناسب لكل خطوة في مسارك الجامعي.</p>
          <SearchForm key={q} initial={q} onSearch={(s) => update("q", s)} />
        </div>
      </div>
      <div className="container library-layout">
        <button
          className="button outline filter-toggle"
          onClick={() => setFilters(!filters)}
        >
          <SlidersHorizontal size={17} /> التصنيفات والفلاتر
        </button>
        <aside className={`filters ${filters ? "shown" : ""}`}>
          <div className="filter-title">
            <h3>
              <SlidersHorizontal size={16} /> تصفية النتائج
            </h3>
            <button
              onClick={() => navigate("/library")}
              className="text-button"
            >
              إعادة ضبط
            </button>
          </div>
          <h4>تصنيف الوثائق</h4>
          <button
            className={
              !categoryId ? "category-filter selected" : "category-filter"
            }
            onClick={() => update("category", "")}
          >
            <FolderOpen size={17} />
            <span>جميع الوثائق</span>
            <small>
              {categories.data?.reduce((sum, c) => sum + c.count, 0) ?? "—"}
            </small>
          </button>
          {categories.data?.map((c) => (
            <button
              key={c.id}
              className={
                categoryId === c.id
                  ? "category-filter selected"
                  : "category-filter"
              }
              onClick={() => update("category", String(c.id))}
            >
              <CategoryIcon name={c.icon} size={17} />
              <span>{c.name.replace("ملفات ", "")}</span>
              <small>{c.count}</small>
            </button>
          ))}
          {categories.isError && !categories.data && (
            <div>
              <p>تعذّر تحميل التصنيفات.</p>
              <button
                className="text-button"
                onClick={() => categories.refetch()}
              >
                إعادة المحاولة
              </button>
            </div>
          )}
          <div className="filter-divider" />
          <h4>صيغة الملف</h4>
          {["", "PDF", "DOCX"].map((f) => (
            <label className="radio-label" key={f}>
              <input
                aria-label={f || 'جميع الصيغ'}
                type="radio"
                name="format"
                checked={(format ?? "") === f}
                onChange={() => update("format", f)}
              />
              {f || "جميع الصيغ"}
            </label>
          ))}
          <div className="filter-help">
            <BookOpen size={24} />
            <h4>معلومة قبل التحميل</h4>
            <p>
              تحقق دائماً من المصدر وتاريخ التحديث. البيانات التجريبية ليست وثائق
              رسمية.
            </p>
          </div>
        </aside>
        <section className="library-results">
          <div className="results-heading">
            <div>
              <h2>
                {categoryId
                  ? (categories.data?.find((c) => c.id === categoryId)?.name ??
                    "الوثائق")
                  : q
                    ? `نتائج البحث عن «${q}»`
                    : "جميع الوثائق"}
              </h2>
              <p>{docs.data?.length ?? "..."} وثيقة متاحة</p>
            </div>
            <label className="sort-label">
              الترتيب حسب
              <select
                value={sort}
                onChange={(e) => update("sort", e.target.value)}
              >
                <option value="recent">الأحدث تحديثاً</option>
                <option value="popular">الأكثر تحميلاً</option>
                <option value="title">الاسم</option>
              </select>
            </label>
          </div>
          {(q || categoryId || format) && (
            <div className="active-filters">
              {q && (
                <button onClick={() => update("q", "")}>
                  {q} <X size={12} />
                </button>
              )}
              {categoryId && (
                <button onClick={() => update("category", "")}>
                  {categories.data?.find((c) => c.id === categoryId)?.name ??
                    "التصنيف المحدد"}
                  <X size={12} />
                </button>
              )}
              {format && (
                <button onClick={() => update("format", "")}>
                  {format}
                  <X size={12} />
                </button>
              )}
            </div>
          )}
          {docs.isLoading ? (
            <Loading />
          ) : docs.isError && !docs.data ? (
            <ErrorState
              message="لم نتمكّن من جلب الوثائق الآن. حاول مرة أخرى."
              retry={() => docs.refetch()}
            />
          ) : !docs.data?.length ? (
            hasFilters ? (
              <Empty />
            ) : (
              <Empty
                title="لا توجد وثائق في المكتبة بعد"
                message="ستظهر الوثائق هنا عند إضافتها إلى المكتبة."
              />
            )
          ) : (
            <div className="document-grid library-grid">
              {docs.data.map((doc) => (
                <DocumentCard key={doc.id} doc={doc} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
