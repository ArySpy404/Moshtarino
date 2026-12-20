import { Link } from "react-router-dom";
import { Info, UserPlus, MessageSquareText, ChartNoAxesCombined } from "lucide-react";
import "../../../styles/Dashboard/Pages.css";
import DashboardLayout from "../DashboardLayout";
import PageHeader from "../../ui/PageHeader";

const steps = [
  {
    icon: UserPlus,
    title: "مشتریان خود را اضافه کنید",
    description:
      "از صفحه مشتریان، اطلاعات هر مشتری شامل نام، شماره تماس، ایمیل و وضعیت را ثبت کنید. بعداً می‌توانید آن‌ها را ویرایش یا حذف کنید.",
    to: "/dashboard/customers",
    linkLabel: "رفتن به مشتریان",
  },
  {
    icon: MessageSquareText,
    title: "تعاملات را ثبت کنید",
    description:
      "تماس تلفنی، جلسه، پیام و ایمیل‌های خود با مشتریان را ثبت کنید تا تاریخچه ارتباطات هر مشتری شکل بگیرد.",
    to: "/dashboard/interactions",
    linkLabel: "رفتن به تعاملات",
  },
  {
    icon: ChartNoAxesCombined,
    title: "گزارش‌ها را بررسی کنید",
    description:
      "روند ثبت مشتریان، وضعیت آن‌ها و ترکیب تعاملات را بر اساس بازه زمانی در صفحه گزارش‌ها ببینید.",
    to: "/dashboard/reports",
    linkLabel: "رفتن به گزارش‌ها",
  },
];

const faqs = [
  {
    question: "داده‌هایم کجا نگه‌داری می‌شود؟",
    answer:
      "در نسخه فعلی، سرور یا پایگاه‌داده‌ای وجود ندارد و تمام اطلاعات مشتریان، تعاملات و اعلان‌ها فقط به‌صورت موقت در حافظه همین صفحه نگه‌داری می‌شود. با بازآوری صفحه یا بستن آن، این اطلاعات از بین می‌رود.",
  },
  {
    question: "آیا اطلاعات بین دستگاه‌ها یا مرورگرها همگام‌سازی می‌شود؟",
    answer:
      "خیر. هیچ همگام‌سازی بین دستگاه‌ها یا مرورگرها وجود ندارد و داده‌ها فقط در حافظه همین صفحه هستند.",
  },
  {
    question: "آیا بعد از بستن صفحه می‌توانم داده‌ها را بازیابی کنم؟",
    answer:
      "خیر. چون داده‌ها فقط در حافظه موقت برنامه نگه‌داری می‌شوند، پس از بازآوری یا بستن صفحه از بین می‌روند و امکان بازیابی آن‌ها وجود ندارد.",
  },
  {
    question: "چرا آمار فروش یا درآمد را نمی‌بینم؟",
    answer:
      "در این نسخه مدل داده یا سرویسی برای ثبت فروش و درآمد وجود ندارد. بنابراین هیچ عدد مالی نمایش داده نمی‌شود و همه گزارش‌ها فقط بر اساس مشتریان و تعاملات واقعی ثبت‌شده محاسبه می‌شوند.",
  },
  {
    question: "چطور مشتری را ویرایش یا حذف کنم؟",
    answer:
      "در صفحه مشتریان، کنار هر ردیف دکمه‌های مشاهده، ویرایش و حذف قرار دارد. حذف مشتری پس از تأیید انجام می‌شود و تمام تعاملات ثبت‌شده برای آن مشتری را نیز حذف می‌کند.",
  },
  {
    question: "چرا نمی‌توانم تعامل جدید ثبت کنم؟",
    answer:
      "هر تعامل باید به یک مشتری متصل باشد. اگر هنوز مشتری‌ای ثبت نکرده‌اید، ابتدا از صفحه مشتریان اولین مشتری را اضافه کنید.",
  },
];

export default function Support() {
  return (
    <DashboardLayout>
      <div className="crm-page">
        <PageHeader
          title="پشتیبانی و راهنما"
          description="راهنمای استفاده از بخش‌های مختلف مشترینو"
          breadcrumb={[{ label: "پشتیبانی و راهنما" }]}
        />

        <div className="crm-notice crm-notice-info support-note">
          <Info size={17} aria-hidden="true" />
          <span>
            در این نسخه سرویس تیکت یا گفت‌وگوی آنلاین فعال نیست. سوالات پرتکرار
            و مسیرهای راهنما در همین صفحه آمده است.
          </span>
        </div>

        <section className="crm-grid-2 crm-section">
          <article className="crm-card">
            <div className="crm-card-header">
              <div>
                <h2>شروع سریع</h2>
                <p>سه قدم برای راه‌اندازی مشترینو</p>
              </div>
            </div>

            <ol className="support-steps">
              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <li className="support-step" key={step.title}>
                    <div className="support-step-icon" aria-hidden="true">
                      <Icon size={20} />
                    </div>

                    <div className="support-step-body">
                      <span className="support-step-num">
                        قدم {["اول", "دوم", "سوم"][index]}
                      </span>
                      <strong>{step.title}</strong>
                      <p>{step.description}</p>
                      <Link to={step.to} className="crm-link">
                        {step.linkLabel}
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ol>
          </article>

          <article className="crm-card">
            <div className="crm-card-header">
              <div>
                <h2>سوالات پرتکرار</h2>
                <p>پاسخ پرسش‌های رایج درباره مشترینو</p>
              </div>
            </div>

            <div className="support-faq">
              {faqs.map((item) => (
                <details key={item.question} className="support-faq-item">
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </article>
        </section>
      </div>
    </DashboardLayout>
  );
}
