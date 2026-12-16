import {
  ChartNoAxesCombined,
  Headset,
  Rocket,
  Settings,
  ShieldCheck,
  UserRoundPlus,
  Zap,
} from "lucide-react";
import "../../styles/Landing/Main.css";
import { Link } from "react-router-dom";

export default function Main() {
  return (
    <div className="landing-main">
      <div className="l-m-first-text">
        <p>چرا مشترینو؟</p>
      </div>
      <h2>همه چیز برای مدیریت بهتر مشتریان</h2>
      <div className="l-m-sections">
        <div className="l-m-section">
          <span className="l-m-s-icon">
            <Zap />
          </span>
          <p className="l-m-s-title">سریع و ساده</p>
          <p className="l-m-s-description">
            با رابط‌کاربری روان،
            <br />
            در کمترین زمان بیشترین کار رو انجام بدید.
          </p>
        </div>
        <div className="l-m-section">
          <span className="l-m-s-icon">
            <ChartNoAxesCombined />
          </span>
          <p className="l-m-s-title">رشد کسب و کار</p>
          <p className="l-m-s-description">
            با تحلیل دقیق داده‌ها،
            <br />
            هوشمندانه رشد کنید
          </p>
        </div>
        <div className="l-m-section">
          <span className="l-m-s-icon">
            <ShieldCheck />
          </span>
          <p className="l-m-s-title">امن و مطمئن</p>
          <p className="l-m-s-description">
            اطلاعات شما همیشه
            <br />
            در بالاترین امنیت نگه‌داری خواهد شد.
          </p>
        </div>
        <div className="l-m-section">
          <span className="l-m-s-icon">
            <Headset />
          </span>
          <p className="l-m-s-title">پشتیبانی حرفه‌ای</p>
          <p className="l-m-s-description">در هر مرحله، کنار شما هستیم.</p>
        </div>
      </div>

      <div className="l-m-second-text">
        <p>چطور کار می‌کنه؟</p>
      </div>
      <h2>فقط در چند قدم ساده</h2>
      <div className="l-m-s-sections">
        <div className="l-m-s-section">
          <span className="l-m-s-s-icon">
            <UserRoundPlus />
          </span>
          <p className="l-m-s-s-title">1. ثبت‌نام کنید</p>
          <p className="l-m-s-s-description">در چند ثانیه حساب‌کاربری بسازید</p>
        </div>
        <div className="l-m-s-section">
          <span className="l-m-s-s-icon">
            <Settings />
          </span>
          <p className="l-m-s-s-title">2. تنظیمات رو انجام بدید</p>
          <p className="l-m-s-s-description">
            اطلاعات کسب‌وکارتون رو وارد کنید
          </p>
        </div>
        <div className="l-m-s-section">
          <span className="l-m-s-s-icon">
            <Rocket />
          </span>
          <p className="l-m-s-s-title">3. شروع به مدیریت کنید</p>
          <p className="l-m-s-s-description">
            از امکانات مشترینو نهایت استفاده‌رو ببرید!
          </p>
        </div>
      </div>

      <div className="start-section">
        <div className="s-s-content">
          <h4>آماده‌اید کسب‌وکار خودتون رو متحول کنید؟</h4>
          <p>همین حالا شروع کنید و تفاوت‌رو احساس کنید.</p>
        </div>

        <Link to="/auth">ثبت‌نام رایگان</Link>
      </div>
    </div>
  );
}
