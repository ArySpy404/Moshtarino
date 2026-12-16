import { useState } from "react";
import { Mail, Lock, UserRound, Phone, Eye, EyeOff } from "lucide-react";

import "../../styles/Auth/register.css";
import { Link } from "react-router-dom";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  return (
    <div className="register">
      <form className="auth-form register-form" onSubmit={handleSubmit}>
        <div className="auth-box">
          <UserRound className="auth-box-icon" size={24} />

          <input
            type="text"
            className="auth-input"
            placeholder="نام و نام خانوادگی"
            aria-label="نام و نام خانوادگی"
            autoComplete="name"
            required
          />
        </div>

        <div className="auth-box">
          <Phone className="auth-box-icon" size={24} />

          <input
            type="tel"
            className="auth-input"
            placeholder="شماره موبایل"
            aria-label="شماره موبایل"
            autoComplete="tel"
            dir="rtl"
            required
          />
        </div>

        <div className="auth-box">
          <Mail className="auth-box-icon" size={24} />

          <input
            type="email"
            className="auth-input"
            placeholder="example@gmail.com"
            aria-label="ایمیل"
            autoComplete="email"
            required
          />
        </div>

        <div className="auth-box">
          <Lock className="auth-box-icon" size={24} />

          <input
            type={showPassword ? "text" : "password"}
            className="auth-input"
            placeholder="رمز عبور"
            aria-label="رمز عبور"
            autoComplete="new-password"
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <Eye size={23} /> : <EyeOff size={23} />}
          </button>
        </div>

        <div className="auth-box">
          <Lock className="auth-box-icon" size={24} />

          <input
            type={showConfirmPassword ? "text" : "password"}
            className="auth-input"
            placeholder="تکرار رمز عبور"
            aria-label="تکرار رمز عبور"
            autoComplete="new-password"
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <Eye size={23} /> : <EyeOff size={23} />}
          </button>
        </div>

        <label className="accept-terms">
          <input
            type="checkbox"
            className="accept-terms-check"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            required
          />

          <p>
            با <Link to="/rules">قوانین</Link> و{" "}
            <Link to="/terms">شرایط استفاده</Link> از مشترینو موافقم.
          </p>
        </label>

        <button
          type="submit"
          className="auth-submit-button"
          disabled={!acceptTerms}
        >
          ساخت حساب کاربری
        </button>
      </form>
    </div>
  );
}
