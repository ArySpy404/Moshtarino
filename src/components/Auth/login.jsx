import { Lock, Mail } from "lucide-react";
import "../../styles/Auth/login.css";
import { Link } from "react-router-dom";

export default function Login() {
  return (
    <div className="login">
      <div className="auth-box">
        <label className="auth-label">
          <span className="auth-box-icon">
            <Mail />
          </span>
          شماره موبایل یا ایمیل
        </label>
        <input
          type="text"
          className="auth-input"
          placeholder="شماره موبایل یا ایمیل"
        />
      </div>

      <div className="auth-box">
        <label className="auth-label">
          <span className="auth-box-icon">
            <Lock />
          </span>
          رمز عبور
        </label>
        <input type="password" className="auth-input" placeholder="رمز عبور" />
      </div>

      <div className="keep-in-mind-forget-password">
        <div className="keep-in-mind">
          <input type="checkbox" className="keep-in-mind-input" />
          <span>مرا به‌خاطر بسپار</span>
        </div>

        <Link to="/forget-password" className="forget-password">
          رمز عبور رو فراموش کردی؟
        </Link>
      </div>

      <button type="submit" className="auth-submit-button">
        ورود به حساب‌کاربری
      </button>
    </div>
  );
}
