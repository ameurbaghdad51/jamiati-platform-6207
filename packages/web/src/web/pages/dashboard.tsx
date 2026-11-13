import { useState, useEffect } from "react";
import { Link, Redirect } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bookmark,
  Clock3,
  Download,
  UserRound,
  LogOut,
  ArrowLeft,
  Folder,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useMe, useDashboard, useFavorite } from "../queries/platform";
import {
  DocumentCard,
  DownloadButton,
  Loading,
  Empty,
  ErrorState,
} from "../components/documents";
import { authClient } from "../lib/auth";
import { client } from "../lib/api";
import { date } from "../lib/locale";
export default function DashboardPage() {
  const me = useMe();
  const dash = useDashboard(!!me.data);
  const qc = useQueryClient();
  const action = useFavorite();
  const [tab, setTab] = useState("favorites");
  const [folder, setFolder] = useState("الكل");
  const [name, setName] = useState("");
  const [university, setUniversity] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (me.data) {
      setName(me.data.name);
      setUniversity(me.data.university);
    }
  }, [me.data]);
  if (me.isLoading) return <Loading />;
  if (me.error) return <ErrorState message={me.error.message} />;
  if (!me.data) return <Redirect to="/login" />;
  const folders = [
    "الكل",
    ...new Set(dash.data?.favorites.map((d) => d.folder) ?? []),
  ];
  async function profile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await client.student.profile({ name, university });
      await qc.invalidateQueries();
      setMessage("حُفظت معلوماتك بنجاح.");
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function signOut() {
    setBusy(true);
    await authClient.signOut();
    qc.clear();
    window.location.href = "/";
  }
  return (
    <div className="container workspace">
      <div className="workspace-header">
        <div>
          <span className="section-kicker">فضاء الطالب</span>
          <h1>مرحباً، {me.data.name.split(" ")[0]}.</h1>
          <p>ملفاتك المهمة، مرتّبة وقريبة منك.</p>
        </div>
        <Link href="/library" className="button outline">
          استكشف المكتبة <ArrowLeft size={17} />
        </Link>
      </div>
      <div className="workspace-layout">
        <aside className="workspace-sidebar">
          <div className="student-profile">
            <span>{me.data.name.charAt(0)}</span>
            <strong>{me.data.name}</strong>
            <small>{me.data.university || "طالب جامعي"}</small>
          </div>
          {[
            ["favorites", Bookmark, "المفضلة", dash.data?.favorites.length],
            ["recent", Clock3, "شاهدت مؤخراً", dash.data?.recent.length],
            [
              "downloads",
              Download,
              "سجل التنزيلات",
              dash.data?.downloads.length,
            ],
            ["profile", UserRound, "الملف الشخصي", null],
          ].map(([key, Icon, label, count]) => {
            const I = Icon as typeof Bookmark;
            return (
              <button
                key={key as string}
                className={tab === key ? "selected" : ""}
                onClick={() => {
                  setTab(key as string);
                  setMessage("");
                }}
              >
                <I size={18} />
                {label as string}
                {count !== null && <small>{count ?? 0}</small>}
              </button>
            );
          })}
          {me.data.role === "admin" && (
            <Link href="/admin">
              <ShieldCheck size={18} /> لوحة الإدارة
            </Link>
          )}
          <button className="signout" onClick={signOut} disabled={busy}>
            <LogOut size={18} /> تسجيل الخروج
          </button>
        </aside>
        <section className="workspace-main">
          <h2>
            {tab === "favorites"
              ? "وثائقك المفضلة"
              : tab === "recent"
                ? "شاهدت مؤخراً"
                : tab === "downloads"
                  ? "سجل التنزيلات"
                  : "الملف الشخصي"}
          </h2>
          {tab === "profile" ? (
            <form className="profile-form" onSubmit={profile}>
              <label>
                الاسم الكامل
                <input
                  aria-label="الاسم الكامل"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                />
              </label>
              <label>
                البريد الإلكتروني
                <input
                  aria-label="البريد الإلكتروني"
                  value={me.data.email}
                  disabled
                  dir="ltr"
                />
              </label>
              <label>
                الجامعة
                <input
                  aria-label="الجامعة"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  placeholder="اسم جامعتك (اختياري)"
                  maxLength={150}
                />
              </label>
              {message && <output className="form-message">{message}</output>}
              <button disabled={busy} className="button">
                {busy && <Loader2 size={16} className="spin" />} حفظ التغييرات
              </button>
            </form>
          ) : dash.isLoading ? (
            <Loading />
          ) : dash.error ? (
            <ErrorState
              message={dash.error.message}
              retry={() => dash.refetch()}
            />
          ) : tab === "favorites" ? (
            <>
              <div className="folder-tabs">
                {folders.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFolder(f)}
                    className={folder === f ? "selected" : ""}
                  >
                    <Folder size={14} />
                    {f}
                  </button>
                ))}
              </div>
              {dash.data?.favorites.length ? (
                <div className="document-grid dashboard-grid">
                  {dash.data.favorites
                    .filter((d) => folder === "الكل" || d.folder === folder)
                    .map((d) => (
                      <div key={d.id}>
                        <DocumentCard doc={d} />
                        <label className="folder-control">
                          المجلد
                          <select
                            value={d.folder}
                            disabled={action.isPending}
                            onChange={(e) =>
                              action.mutate({
                                id: d.id,
                                saved: true,
                                folder: e.target.value,
                              })
                            }
                          >
                            {[
                              ...new Set([
                                "عام",
                                "ملفات التسجيل",
                                "ملفات مهمة",
                                "للمراجعة",
                                d.folder,
                              ]),
                            ].map((f) => (
                              <option key={f}>{f}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                    ))}
                </div>
              ) : (
                <Empty
                  title="مفضلتك تبدأ من هنا"
                  message="اضغط علامة الحفظ على أي وثيقة لإضافتها إلى فضائك."
                />
              )}
            </>
          ) : tab === "recent" ? (
            dash.data?.recent.length ? (
              <div className="document-grid dashboard-grid">
                {dash.data.recent.map((d) => (
                  <DocumentCard key={d.id} doc={d} />
                ))}
              </div>
            ) : (
              <Empty
                title="لم تشاهد وثائق بعد"
                message="افتح تفاصيل أي وثيقة لتجدها هنا لاحقاً."
              />
            )
          ) : dash.data?.downloads.length ? (
            <div className="history-list">
              {dash.data.downloads.map((d) => (
                <div key={d.historyId}>
                  <Download size={20} />
                  <div>
                    <Link href={`/documents/${d.id}`}>{d.title}</Link>
                    <small>
                      {date(d.downloadedAt)} · {d.format}
                    </small>
                  </div>
                  <DownloadButton id={d.id} hasFile={!!d.fileKey} compact />
                </div>
              ))}
            </div>
          ) : (
            <Empty
              title="لا توجد تنزيلات بعد"
              message="ستظهر الملفات التي تطلب تحميلها هنا."
            />
          )}
        </section>
      </div>
    </div>
  );
}
