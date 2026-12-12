import { Link } from "wouter";
import {
  ArrowLeft,
  Check,
  CircleCheck,
  Ellipsis,
  FileText,
  Folders,
  ListChecks,
  LockOpen,
  Search,
  Download,
  GraduationCap,
  Sparkles,
  ShieldCheck,
  Clock3,
  LibraryBig,
  ChevronLeft,
  FolderOpen,
} from "lucide-react";
import { CategoryIcon } from "../components/category-icon";
import { useHeroMotion } from "../hooks/use-hero-motion";
import { useScrollReveal } from "../hooks/use-scroll-reveal";
import { useCategories, useDocuments } from "../queries/platform";
import {
  SearchForm,
  DocumentCard,
  Loading,
  ErrorState,
} from "../components/documents";
export default function Home() {
  const heroScope = useHeroMotion();
  const scrollScope = useScrollReveal();
  const categories = useCategories();
  const popular = useDocuments({ sort: "popular" });
  const recent = useDocuments({ sort: "recent" });
  return (
    <div ref={scrollScope}>
      <section className="hero" ref={heroScope}>
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="eyebrow">
              <GraduationCap size={14} /> رفيقك الرقمي في الحياة الجامعية
            </div>
            <h1>
              كل وثائقك الجامعية
              <br />
              في <span>مكان واحد.</span>
            </h1>
            <p>
              وفّر وقتك وجهدك، واعثر بسهولة على الوثائق والنماذج
              <br className="desktop-break" /> التي تحتاجها خلال مسارك الجامعي.
            </p>
            <SearchForm large />
            <div className="popular-searches">
              <span>الأكثر بحثاً:</span>
              {[
                ["المنحة الجامعية", "المنحة"],
                ["التسجيل الجامعي", "التسجيل"],
                ["الإقامة الجامعية", "الإقامة"],
              ].map(([label, q]) => (
                <Link key={q} href={`/library?q=${encodeURIComponent(q)}`}>
                  {label}
                </Link>
              ))}
            </div>
            <div className="hero-assurances">
              <span>
                <LockOpen size={14} /> وصول مجاني للوثائق
              </span>
              <span>
                <Folders size={14} /> تصنيفات واضحة
              </span>
              <span>
                <ListChecks size={14} /> معلومات منظّمة
              </span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="floating-graduation">
              <GraduationCap size={35} />
            </div>
            <div className="paper paper-back">
              <div className="paper-lines" />
            </div>
            <div className="paper paper-front">
              <div className="paper-header">
                <span className="mini-logo">
                  <GraduationCap size={20} />
                </span>
                <span>
                  جامعتي<small>مكتبتك الرقمية</small>
                </span>
                <Ellipsis size={16} className="paper-dots" />
              </div>
              <div className="paper-line short" />
              <div className="paper-line" />
              <div className="paper-line medium" />
              <div className="paper-section">
                <span>
                  <FolderOpen size={19} />
                </span>
                <div>
                  ملفات التسجيل الجامعي<small>خطوتك الأولى، بكل وضوح</small>
                </div>
                <Check size={15} />
              </div>
              <div className="paper-section">
                <span>
                  <FileText size={19} />
                </span>
                <div>
                  نماذج ووثائق إدارية<small>كل ما تحتاجه، في مكان واحد</small>
                </div>
                <Check size={15} />
              </div>
              <div className="paper-section">
                <span>
                  <Download size={19} />
                </span>
                <div>
                  جاهزة للتحميل<small>تصفّح، اعثر، حمّل</small>
                </div>
                <Check size={15} />
              </div>
              <div className="paper-bottom">
                <CircleCheck size={9} /> تجربة أبسط للطالب الجامعي
              </div>
            </div>
            <div className="floating-notice">
              <span>
                <Check size={19} />
              </span>
              <div>
                وقت أقل في البحث<small>وقت أكثر لمستقبلك</small>
              </div>
            </div>
            <div className="floating-file">
              <FileText size={24} />
              <span>PDF</span>
            </div>
            <span className="art-plus plus-one">+</span>
            <span className="art-plus plus-two">+</span>
          </div>
        </div>
      </section>
      <section className="trust-strip">
        <div className="container">
          <span>
            <LibraryBig size={16} /> مكتبة واحدة لكل مسارك
          </span>
          <span>
            <ShieldCheck size={16} /> مصادر وحالة تحقق واضحة
          </span>
          <span>
            <Clock3 size={16} /> خطوات أبسط، وقت أقل
          </span>
          <span>
            <GraduationCap size={16} /> للطالب الجامعي الجزائري
          </span>
        </div>
      </section>
      <section className="container section categories-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">ابدأ من هنا</span>
            <h2>ما الذي تحتاجه اليوم؟</h2>
            <p>اختر التصنيف، واعثر على الوثائق التي تهمّك.</p>
          </div>
          <Link href="/library" className="section-link">
            جميع التصنيفات <ArrowLeft size={17} />
          </Link>
        </div>
        {categories.isLoading ? (
          <Loading />
        ) : categories.error ? (
          <ErrorState
            message={categories.error.message}
            retry={() => categories.refetch()}
          />
        ) : (
          <div className="category-grid">
            {categories.data?.slice(0, 6).map((c) => (
              <Link
                href={`/library?category=${c.id}`}
                key={c.id}
                className="category-card"
              >
                <span className={`category-icon cat-${c.icon}`}>
                  <CategoryIcon name={c.icon} />
                </span>
                <h3>{c.name.replace("ملفات ", "")}</h3>
                <span>
                  {c.count} وثائق <ChevronLeft size={12} />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
      <section className="documents-section">
        <div className="container section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                <Sparkles size={14} /> الأكثر طلباً
              </span>
              <h2>وثائق تهمّ الكثير من الطلبة</h2>
              <p>ابدأ بالملفات الأكثر تحميلاً على المنصة.</p>
            </div>
            <Link href="/library?sort=popular" className="section-link">
              تصفّح المكتبة <ArrowLeft size={17} />
            </Link>
          </div>
          <div className="demo-notice">
            <ShieldCheck size={16} />
            <span>
              نسخة تجريبية: الوثائق الحالية أمثلة للتجربة، وليست نماذج رسمية
              صالحة للإيداع.
            </span>
          </div>
          {popular.isLoading ? (
            <Loading />
          ) : popular.error ? (
            <ErrorState message={popular.error.message} />
          ) : (
            <div className="document-grid">
              {popular.data?.slice(0, 3).map((doc) => (
                <DocumentCard key={doc.id} doc={doc} />
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">جديد المكتبة</span>
            <h2>أُضيفت حديثاً</h2>
            <p>تابع آخر الوثائق والنماذج المتاحة.</p>
          </div>
          <Link href="/library?sort=recent" className="section-link">
            عرض كل الوثائق <ArrowLeft size={17} />
          </Link>
        </div>
        {recent.isLoading ? (
          <Loading />
        ) : recent.error ? (
          <ErrorState message={recent.error.message} />
        ) : (
          <div className="recent-grid">
            {recent.data?.slice(0, 4).map((doc) => (
              <Link
                className="recent-item"
                key={doc.id}
                href={`/documents/${doc.id}`}
              >
                <span className="recent-file">
                  <FileText size={24} />
                </span>
                <div>
                  <h3>{doc.title}</h3>
                  <span>
                    {doc.categoryName} · {doc.format}
                  </span>
                </div>
                <ArrowLeft size={16} />
              </Link>
            ))}
          </div>
        )}
      </section>
      <section className="container services-panel">
        <div>
          <span className="section-kicker">خدمات جامعية، وصول أسرع</span>
          <h2>كل مرحلة، لها ما تحتاجه.</h2>
          <p>من أول تسجيل إلى يوم التخرج، رتّب ملفاتك بثقة.</p>
        </div>
        <div className="service-links">
          {[
            ["المنحة الجامعية", "المنحة"],
            ["الإيواء والإقامة", "الإقامة"],
            ["التخرج وشهادات النجاح", "التخرج"],
          ].map(([title, q]) => (
            <Link key={q} href={`/library?q=${encodeURIComponent(q)}`}>
              <span>{title}</span>
              <ArrowLeft size={17} />
            </Link>
          ))}
        </div>
      </section>
      <section className="container section how-section">
        <div className="section-heading centered">
          <div>
            <span className="section-kicker">ببساطة، ثلاث خطوات</span>
            <h2>وثيقتك أقرب مما تتخيّل</h2>
          </div>
        </div>
        <div className="how-grid">
          {[
            [
              Search,
              "ابحث عن وثيقتك",
              "اكتب اسم الوثيقة أو اختر التصنيف المناسب.",
            ],
            [
              FileText,
              "اطّلع على التفاصيل",
              "راجع المتطلبات والخطوات وحالة المصدر.",
            ],
            [Download, "حمّل وابدأ", "احصل على الملف المتاح، دون خطوات إضافية."],
          ].map(([Icon, title, text], i) => {
            const I = Icon as typeof Search;
            return (
              <div key={i}>
                <span className="how-icon">
                  <I size={27} />
                  <small>0{i + 1}</small>
                </span>
                <h3>{title as string}</h3>
                <p>{text as string}</p>
              </div>
            );
          })}
        </div>
      </section>
      <section className="container student-cta">
        <span className="cta-icon">
          <GraduationCap size={39} />
        </span>
        <div>
          <h2>احتفظ بوثائقك المهمة، وارجع إليها بسهولة.</h2>
          <p>أنشئ حسابك المجاني واحفظ مفضلتك في فضاء الطالب.</p>
        </div>
        <Link href="/login?mode=register" className="button">
          أنشئ حسابك <ArrowLeft size={18} />
        </Link>
      </section>
    </div>
  );
}
