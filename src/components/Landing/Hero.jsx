import "../../styles/Landing/Hero.css";
import { Link } from "react-router-dom";
import HeroBanner from "../../svg/Landing/Landing-Hero.svg";

export default function Hero() {
  return (
    <div className="landing-hero">
      <div className="landing-hero-content">
        <h1>مشترینو</h1>
        <h3>مدیریت هوشمند مشتریان، رشد پایدار کسب‌وکارتان</h3>
        <p>
          با مشترینو، ارتباط با مشتریان رو ساده‌تر کنید.
          <br />
          فرصت‌های فروش رو از دست ندهید و کسب‌وکارتان را به سطح بعدی برسونید.
        </p>
        <img src={HeroBanner} alt="Hero-banner" />

        <Link to="/auth">شروع کنید</Link>
      </div>
    </div>
  );
}
