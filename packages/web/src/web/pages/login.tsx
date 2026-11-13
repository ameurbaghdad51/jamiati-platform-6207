import { useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  GraduationCap,
  Bookmark,
  ShieldCheck,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { authClient, saveEmailToken, clearEmailToken } from "../lib/auth";
export default function LoginPage() {
  const params = new URLSearchParams(useSearch());
  const [register, setRegister] = useState(params.get("mode") === "register");
  const [, navigate] = useLocation();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = register
        ? await authClient.signUp.email({ name, email, password })
        : await authClient.signIn.email({ email, password });
      if (result.error)
        setError(
          result.error.code === "INVALID_EMAIL_OR_PASSWORD"
            ? "البريد أو كلمة المرور غير صحيحة."
            : result.error.code === "USER_ALREADY_EXISTS"
              ? "يوجد حساب بهذا البريد بالفعل."
              : (result.error.message ?? "تعذّر تسجيل الدخول. حاول مجدداً."),
        );
      else {
        if (result.data?.token) saveEmailToken(result.data.token);
        await qc.invalidateQueries();
        navigate("/dashboard");
      }
    } catch {
      setError("تعذّر الاتصال بالخادم. حاول مجدداً.");
    } finally {
      setBusy(false);
    }
  }
  async function google() {
    clearEmailToken();
    setBusy(true);
    setError("");
    try {
      const result = await authClient.managedAuth.signIn({
        provider: "google",
      });
      if (result.error) {
        if (result.error.code !== "POPUP_CLOSED")
          setError(result.error.message);
      } else {
        await qc.invalidateQueries();
        navigate("/dashboard");
      }
    } catch {
      setError(
        "تعذّر تسجيل الدخول عبر Google. يمكنك استخدام البريد وكلمة المرور.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container auth-layout">
      <section className="auth-story">
        <span className="auth-emblem">
          <GraduationCap size={56} />
        </span>
        <div className="eyebrow">فضاؤك الجامعي الشخصي</div>
        <h1>
          وثائقك المهمة،
          <br />
          <span>دائماً في متناولك.</span>
        </h1>
        <p>
          حساب واحد يساعدك على تنظيم مسارك الإداري، والعودة إلى ما تحتاجه في أي
          وقت.
        </p>
        <div>
          <Bookmark size={20} />
          <span>احفظ وثائقك المفضلة ورتّبها</span>
        </div>
        <div>
          <ShieldCheck size={20} />
          <span>تابع سجل التنزيلات والمشاهدات</span>
        </div>
        <small>تصفح المكتبة والتحميل متاحان دون حساب.</small>
      </section>
      <section className="auth-card">
        <div className="auth-tabs">
          <button
            className={!register ? "active" : ""}
            onClick={() => {
              setRegister(false);
              setError("");
            }}
          >
            تسجيل الدخول
          </button>
          <button
            className={register ? "active" : ""}
            onClick={() => {
              setRegister(true);
              setError("");
            }}
          >
            حساب جديد
          </button>
        </div>
        <h2>{register ? "ابدأ رحلتك مع جامعتي" : "مرحباً بعودتك"}</h2>
        <p>
          {register
            ? "أنشئ حساباً مجانياً واحفظ وثائقك."
            : "سجّل الدخول للوصول إلى فضاء الطالب."}
        </p>
        <button
          className="button google-button"
          disabled={busy}
          onClick={google}
        >
          <b className="google-g" dir="ltr">
            G
          </b>{" "}
          المتابعة باستخدام Google
        </button>
        <div className="or-divider">
          <span>أو باستخدام البريد الإلكتروني</span>
        </div>
        <form onSubmit={submit}>
          {register && (
            <label>
              الاسم الكامل
              <input
                aria-label="الاسم الكامل"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                placeholder="اسمك الكامل"
              />
            </label>
          )}
          <label>
            البريد الإلكتروني
            <input
              aria-label="البريد الإلكتروني"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              autoComplete="email"
              dir="ltr"
              placeholder="student@example.com"
            />
          </label>
          <label>
            كلمة المرور
            <div className="password-field">
              <input
                aria-label="كلمة المرور"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type={show ? "text" : "password"}
                required
                minLength={8}
                autoComplete={register ? "new-password" : "current-password"}
                placeholder="8 أحرف على الأقل"
              />
              <button
                type="button"
                className="icon-button"
                aria-label="إظهار كلمة المرور"
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          {error && (
            <div role="alert" className="form-error">
              {error}
            </div>
          )}
          <button type="submit" className="button full" disabled={busy}>
            {busy ? (
              <Loader2 size={18} className="spin" />
            ) : (
              <ArrowLeft size={18} />
            )}
            {busy
              ? "جارٍ المتابعة..."
              : register
                ? "إنشاء الحساب"
                : "تسجيل الدخول"}
          </button>
        </form>
        <small className="auth-note">
          باستخدامك للمنصة، أنت تدرك أن البيانات التجريبية ليست وثائق رسمية.{" "}
          <Link href="/about#trust">اعرف المزيد</Link>
        </small>
        <Link href="/library" className="text-button auth-back">
          العودة لتصفح المكتبة <ArrowLeft size={14} />
        </Link>
      </section>
    </div>
  );
}
