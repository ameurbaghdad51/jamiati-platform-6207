import { Link } from "wouter";
import {
  GraduationCap,
  ShieldCheck,
  Search,
  Clock3,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";
export default function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <div className="container">
          <div className="eyebrow">
            <GraduationCap size={18} /> عن جامعتي
          </div>
          <h1>
            أقل تعقيداً.
            <br />
            <span>أكثر وقتاً لما يهمّك.</span>
          </h1>
          <p>رفيق رقمي صُمّم لتسهيل الحياة الجامعية للطالب الجزائري.</p>
        </div>
      </section>
      <div className="container about-content">
        <section>
          <span className="section-kicker">لماذا جامعتي؟</span>
          <h2>وثائق منظّمة، وحياة جامعية أبسط.</h2>
          <p className="mission">
            نسعى إلى تسهيل الحياة الجامعية من خلال توفير فضاء رقمي موحد يجمع
            الوثائق والمعلومات الإدارية التي يحتاجها الطالب، ويساهم في تقليل
            الوقت والجهد المبذولين في البحث عن الملفات والإجراءات الجامعية.
          </p>
          <div className="values-grid">
            {[
              [Search, "وصول سريع", "ابحث عن الوثائق والإجراءات من مكان واحد."],
              [
                ShieldCheck,
                "وضوح قبل كل شيء",
                "المصدر وحالة التحقق ظاهران لكل وثيقة.",
              ],
              [Clock3, "وقت أكثر لك", "خطوات منظّمة، ومفضلة يسهل الرجوع إليها."],
            ].map(([Icon, title, text], i) => {
              const I = Icon as typeof Search;
              return (
                <article key={i}>
                  <I size={29} />
                  <h3>{title as string}</h3>
                  <p>{text as string}</p>
                </article>
              );
            })}
          </div>
        </section>
        <section id="trust" className="about-trust">
          <ShieldCheck size={35} />
          <div>
            <h2>الموثوقية ليست مجرد شارة.</h2>
            <p>
              جامعتي منصة مستقلة، وليست موقعاً رسمياً لجامعة أو وزارة. قد تختلف
              المتطلبات والمواعيد بين المؤسسات، لذا يبقى المصدر الرسمي والمصلحة
              المعنية المرجع النهائي.
            </p>
            <ul>
              <li>
                <strong>تجريبي:</strong> بيانات وملفات لاختبار المنصة فقط، غير
                صالحة للإيداع.
              </li>
              <li>
                <strong>نموذج توضيحي:</strong> مثال مساعد، لا يُقدَّم باعتباره
                نموذجاً رسمياً.
              </li>
              <li>
                <strong>رسمي:</strong> وثيقة مرتبطة بمصدر رسمي. توضح الشارة ما
                إذا كانت الإدارة قد راجعتها وتاريخ المراجعة.
              </li>
              <li>
                رفع الملف لا يعني التحقق منه تلقائياً؛ التحقق مسؤولية الإدارة.
              </li>
            </ul>
          </div>
        </section>
        <section id="contact">
          <span className="section-kicker">التواصل والمراجع</span>
          <h2>لديك سؤال حول إجراء جامعي؟</h2>
          <p>
            تواصل مع مصلحة التسجيل أو الخدمات الجامعية في مؤسستك. لم يُضبط بريد
            دعم لهذه النسخة بعد؛ يستطيع مالك المنصة إضافته لاحقاً.
          </p>
          <div className="contact-links">
            <a href="https://www.mesrs.dz" target="_blank" rel="noreferrer">
              وزارة التعليم العالي والبحث العلمي <ExternalLink size={17} />
            </a>
            <Link href="/library">
              استكشف مكتبة الوثائق <ArrowLeft size={17} />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
