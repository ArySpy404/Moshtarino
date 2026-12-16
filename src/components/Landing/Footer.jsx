import { HugeiconsIcon } from "@hugeicons/react";
import "../../styles/Landing/Footer.css";
import { Link } from "react-router-dom";
import { Github, Instagram, TelegramIcon } from "@hugeicons/core-free-icons";

export default function Footer() {
  return (
    <footer className="landing-footer">
      <div className="l-f-column-one">
        <div className="name-logo">
          <span className="logo"></span>
          <h2>مشترینو</h2>
        </div>
        <p>راهکاری مدرن برای مدیریت مشتریان</p>
      </div>

      <div className="l-f-column-two">
        <Link className="l-f-link" to="/">
          امکانات
        </Link>
        <Link className="l-f-link" to="/">
          پرسش های متداول
        </Link>
        <Link className="l-f-link" to="/">
          درباره‌ما
        </Link>
      </div>
      <div className="l-f-colunm-three">
        <Link className="l-f-link" to="/">
          تماس با ما
        </Link>
        <Link className="l-f-link" to="/">
          وبلاگ
        </Link>
      </div>
      <div className="l-f-column-four">
        <p>مارو دنبال کنید</p>
        <a href="https://github.com" className="l-f-icon-link">
          <HugeiconsIcon icon={Github} />
        </a>
        <a href="https://instagram.com" className="l-f-icon-link">
          <HugeiconsIcon icon={Instagram} />
        </a>
        <a href="https://telegram.org" className="l-f-icon-link">
          <HugeiconsIcon icon={TelegramIcon} />
        </a>
      </div>

      <div className="bottom-row">
        <div className="b-r-links">
          <Link className="b-r-link">حریم خصوصی</Link>|
          <Link className="b-r-link">شرایط استفاده</Link>
        </div>
        <p className="footer-end-text">ساخته شده با ❤️ توسط ArySpy404</p>
      </div>
    </footer>
  );
}
