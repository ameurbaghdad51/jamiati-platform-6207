import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  GraduationCap,
  ArrowLeft,
  Menu,
  X,
  ShieldCheck,
  BookOpen,
  ExternalLink,
  Mail,
} from "lucide-react";
import { useMe } from "../queries/platform";
import { t } from "../lib/locale";
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`logo ${light ? "light" : ""}`}>
      <span className="logo-icon">
        <GraduationCap size={29} />
      </span>
      <span>
        <strong>
          جامعتي<span className="logo-dot">.</span>
        </strong>
        <small>JAMIATI</small>
      </span>
    </Link>
  );
}
export function Layout({ children }: { children: React.ReactNode }) {
  const [path] = useLocation();
  const [open, setOpen] = useState(false);
  const me = useMe();
  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "كل وثائقك الجامعية في مكان واحد",
      "/library": "مكتبة الوثائق",
      "/about": "عن المنصة",
      "/login": "تسجيل الدخول",
      "/dashboard": "فضاء الطالب",
      "/admin": "لوحة الإدارة",
    };
    if (titles[path]) document.title = `${titles[path]} | جامعتي`;
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
  }, [path]);
  return (
    <div dir="rtl">
      <div className="top-strip">
        <div className="container">
          <span>
            <GraduationCap size={14} /> مسارك الجامعي، أبسط من أي وقت مضى
          </span>
          <span>
            <ShieldCheck size={14} /> نسخة تجريبية · مصممة للطالب الجزائري
          </span>
        </div>
      </div>
      <header className="header">
        <div className="container header-inner">
          <Logo />
          <nav
            className={open ? "nav open" : "nav"}
            aria-label="التنقل الرئيسي"
          >
            {[
              ["/", t.home],
              ["/library", t.library],
              ["/about", t.about],
            ].map(([url, label]) => (
              <Link
                key={url}
                href={url}
                onClick={() => setOpen(false)}
                className={path === url ? "active" : ""}
              >
                {label}
              </Link>
            ))}
            {me.data?.role === "admin" && <Link href="/admin">الإدارة</Link>}
          </nav>
          <Link
            href={me.data ? "/dashboard" : "/login"}
            className="button account-button"
          >
            <span>{me.data ? me.data.name.split(" ")[0] : t.dashboard}</span>
            <ArrowLeft size={17} />
          </Link>
          <button
            className="mobile-menu icon-button"
            onClick={() => setOpen(!open)}
            aria-label="القائمة"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="container footer-main">
          <div>
            <Logo light />
            <p>
              رفيقك الرقمي في كل خطوة جامعية.
              <br />
              وثائق منظمة، ومعلومات أوضح، ووقت أكثر لك.
            </p>
            <span className="footer-label">
              منصة مستقلة، غير تابعة لجهة جامعية رسمية.
            </span>
          </div>
          <div>
            <h4>استكشف جامعتي</h4>
            <Link href="/library">مكتبة الوثائق</Link>
            <Link href="/dashboard">فضاء الطالب</Link>
            <Link href="/about">عن المنصة</Link>
          </div>
          <div>
            <h4>روابط مفيدة</h4>
            <a href="https://www.mesrs.dz" target="_blank" rel="noreferrer">
              وزارة التعليم العالي <ExternalLink size={12} />
            </a>
            <a href="https://www.onou.dz" target="_blank" rel="noreferrer">
              الديوان الوطني للخدمات الجامعية <ExternalLink size={12} />
            </a>
            <Link href="/about#trust">سياسة المصادر والموثوقية</Link>
          </div>
          <div>
            <h4>نحن هنا لمساعدتك</h4>
            <p>
              للاستفسارات، راجع المصدر الرسمي
              <br />
              أو مصلحة الجامعة المعنية.
            </p>
            <Link href="/about#contact" className="footer-contact">
              <Mail size={16} /> معلومات التواصل <ArrowLeft size={14} />
            </Link>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} جامعتي. كل خطوة أسهل.</span>
          <span>
            <BookOpen size={14} /> صُممت بحب للحياة الجامعية
          </span>
        </div>
      </footer>
    </div>
  );
}
