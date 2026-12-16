import {
  UsersRound,
  UserPlus,
  TrendingUp,
  MessageSquareText,
  CalendarDays,
  ArrowLeft,
  MoreHorizontal,
  ChartNoAxesCombined,
} from "lucide-react";
import "../../styles/Dashboard/Overview.css";
import WelcomeBanner from "../../svg/Dashboard/welcome-banner.svg";

const statistics = [
  {
    title: "کل مشتریان",
    icon: UsersRound,
    color: "brown",
  },
  {
    title: "مشتریان جدید",
    icon: UserPlus,
    color: "orange",
  },
  {
    title: "تعاملات",
    icon: MessageSquareText,
    color: "green",
  },
  {
    title: "نرخ تبدیل",
    icon: TrendingUp,
    color: "blue",
  },
];

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="dashboard-empty-state">
      <div className="empty-state-icon">
        <Icon size={25} />
      </div>

      <strong>{title}</strong>
      <span>{description}</span>
    </div>
  );
}

export default function Overview() {
  return (
    <div className="dashboard-overview">
      {/* Welcome */}

      <section className="dashboard-welcome">
        <div className="welcome-content">
          <span className="welcome-eyebrow">
            <CalendarDays size={15} />
            پنل مدیریت مشترینو
          </span>

          <h1>
            خوش اومدی!
            <span>وقتشه کسب‌وکارت رو بهتر مدیریت کنی.</span>
          </h1>

          <p>
            تمام مشتریان، ارتباطات و فعالیت‌های کسب‌وکارت رو از یک جا مدیریت کن
            و همیشه یک قدم جلوتر باش.
          </p>
        </div>

        <div className="welcome-decoration">
          <div className="welcome-decoration-circle">
            <UsersRound size={42} strokeWidth={1.5} />
          </div>

          <div className="welcome-floating-card">
            <div className="floating-icon">
              <TrendingUp size={19} />
            </div>

            <span>مدیریت هوشمند مشتریان</span>
          </div>

          <div className="welcome-decoration-dot dot-one" />
          <div className="welcome-decoration-dot dot-two" />
        </div>
      </section>

      {/* Statistics */}

      <section className="dashboard-section">
        <div className="section-header">
          <div>
            <h2>نمای کلی</h2>
            <p>خلاصه وضعیت کسب‌وکار</p>
          </div>

          <button className="dashboard-filter">
            <CalendarDays size={17} />
            بازه زمانی
          </button>
        </div>

        <div className="statistics-grid">
          {statistics.map((item) => {
            const Icon = item.icon;

            return (
              <article className="stat-card" key={item.title}>
                <div className="stat-card-top">
                  <div className={`stat-icon ${item.color}`}>
                    <Icon size={22} strokeWidth={1.8} />
                  </div>

                  <button className="card-more">
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <span className="stat-title">{item.title}</span>

                <strong className="stat-value">—</strong>

                <div className="stat-card-bottom">
                  <span className="stat-description">
                    هنوز اطلاعاتی ثبت نشده است
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Charts */}

      <section className="dashboard-charts-grid">
        <article className="dashboard-panel chart-panel">
          <div className="panel-header">
            <div>
              <h2>روند فعالیت مشتریان</h2>
              <p>بررسی تغییرات فعالیت مشتریان</p>
            </div>

            <button className="dashboard-filter">
              <CalendarDays size={15} />
              بازه زمانی
            </button>
          </div>

          <EmptyState
            icon={ChartNoAxesCombined}
            title="اطلاعاتی برای نمایش وجود ندارد"
            description="با ثبت فعالیت مشتریان، نمودار این بخش نمایش داده می‌شود."
          />
        </article>

        <article className="dashboard-panel conversion-panel">
          <div className="panel-header">
            <div>
              <h2>وضعیت مشتریان</h2>
              <p>دسته‌بندی مشتریان</p>
            </div>

            <button className="card-more">
              <MoreHorizontal size={20} />
            </button>
          </div>

          <EmptyState
            icon={UsersRound}
            title="هنوز مشتری‌ای ثبت نشده"
            description="پس از ثبت مشتریان، وضعیت آن‌ها اینجا نمایش داده می‌شود."
          />
        </article>
      </section>

      {/* Recent Data */}

      <section className="dashboard-bottom-grid">
        <article className="dashboard-panel customers-panel">
          <div className="panel-header">
            <div>
              <h2>مشتریان اخیر</h2>
              <p>آخرین مشتریان ثبت‌شده</p>
            </div>

            <a href="/dashboard/customers" className="view-all">
              مشاهده همه
              <ArrowLeft size={16} />
            </a>
          </div>

          <div className="customers-empty">
            <EmptyState
              icon={UsersRound}
              title="مشتری‌ای برای نمایش وجود ندارد"
              description="مشتریان ثبت‌شده در این بخش نمایش داده می‌شوند."
            />
          </div>
        </article>

        <article className="dashboard-panel interactions-panel">
          <div className="panel-header">
            <div>
              <h2>تعاملات اخیر</h2>
              <p>آخرین ارتباطات با مشتریان</p>
            </div>

            <button className="card-more">
              <MoreHorizontal size={20} />
            </button>
          </div>

          <div className="interactions-empty">
            <EmptyState
              icon={MessageSquareText}
              title="تعاملاتی ثبت نشده است"
              description="تماس‌ها، پیام‌ها و جلسات ثبت‌شده اینجا نمایش داده می‌شوند."
            />
          </div>

          <a href="/dashboard/interactions" className="interaction-view-all">
            مشاهده تمام تعاملات
            <ArrowLeft size={16} />
          </a>
        </article>
      </section>
    </div>
  );
}
