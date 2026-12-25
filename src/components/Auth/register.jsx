import { useState } from "react";
import { Mail, Lock, UserRound, Phone, Eye, EyeOff } from "lucide-react";

import "../../styles/Auth/register.css";
import { useAuth } from "../../data/AuthContext";
import { getApiErrorMessage } from "../../api/errors";
import {
  isValidEmail,
  isValidPhone,
  normalizePhone,
} from "../../data/validation";

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const fullName = form.fullName.trim();
    const email = form.email.trim();

    if (fullName.length < 2) {
      setError("نام و نام خانوادگی باید حداقل ۲ حرف باشد.");
      return;
    }

    if (!isValidPhone(normalizePhone(form.phone))) {
      setError("شماره موبایل معتبر نیست.");
      return;
    }

    if (!email || !isValidEmail(email)) {
      setError("ایمیل واردشده معتبر نیست.");
      return;
    }

    if (form.password.length < 8) {
      setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("تکرار رمز عبور با رمز عبور مطابقت ندارد.");
      return;
    }

    if (!acceptTerms) {
      setError("برای ساخت حساب کاربری باید قوانین را بپذیرید.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await register({
        fullName,
        phone: normalizePhone(form.phone),
        email,
        password: form.password,
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "ساخت حساب کاربری ممکن نشد."));
      setSubmitting(false);
    }
  };

  return (
    <div className="register">
      <form className="auth-form register-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="auth-error" role="alert">
            {error}
          </div>
        )}

        <div className="auth-box">
          <UserRound className="auth-box-icon" size={24} />

          <input
            type="text"
            className="auth-input"
            name="fullName"
            placeholder="نام و نام خانوادگی"
            aria-label="نام و نام خانوادگی"
            autoComplete="name"
            value={form.fullName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="auth-box">
          <Phone className="auth-box-icon" size={24} />

          <input
            type="tel"
            className="auth-input"
            name="phone"
            placeholder="شماره موبایل"
            aria-label="شماره موبایل"
            autoComplete="tel"
            dir="rtl"
            value={form.phone}
            onChange={handleChange}
            required
          />
        </div>

        <div className="auth-box">
          <Mail className="auth-box-icon" size={24} />

          <input
            type="email"
            className="auth-input"
            name="email"
            placeholder="example@gmail.com"
            aria-label="ایمیل"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="auth-box">
          <Lock className="auth-box-icon" size={24} />

          <input
            type={showPassword ? "text" : "password"}
            className="auth-input"
            name="password"
            placeholder="رمز عبور"
            aria-label="رمز عبور"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
          >
            {showPassword ? <Eye size={23} /> : <EyeOff size={23} />}
          </button>
        </div>

        <div className="auth-box">
          <Lock className="auth-box-icon" size={24} />

          <input
            type={showConfirmPassword ? "text" : "password"}
            className="auth-input"
            name="confirmPassword"
            placeholder="تکرار رمز عبور"
            aria-label="تکرار رمز عبور"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            aria-label={
              showConfirmPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"
            }
          >
            {showConfirmPassword ? <Eye size={23} /> : <EyeOff size={23} />}
          </button>
        </div>

        <label className="accept-terms">
          <input
            type="checkbox"
            className="accept-terms-check"
            checked={acceptTerms}
            onChange={(e) => {
              setAcceptTerms(e.target.checked);
              setError("");
            }}
            required
          />

          <p>با قوانین و شرایط استفاده از مشترینو موافقم.</p>
        </label>

        <button
          type="submit"
          className="auth-submit-button"
          disabled={!acceptTerms || submitting}
        >
          {submitting ? "در حال ساخت حساب..." : "ساخت حساب کاربری"}
        </button>
      </form>
    </div>
  );
}
