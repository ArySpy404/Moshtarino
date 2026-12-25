import { useState } from "react";
import { Lock, Mail } from "lucide-react";
import "../../styles/Auth/login.css";
import { useAuth } from "../../data/AuthContext";
import { getApiErrorMessage } from "../../api/errors";

export default function Login() {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const trimmedIdentifier = identifier.trim();

    if (!trimmedIdentifier) {
      setError("شماره موبایل یا ایمیل را وارد کنید.");
      return;
    }

    if (!password) {
      setError("رمز عبور را وارد کنید.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await login({ identifier: trimmedIdentifier, password, remember });
    } catch (err) {
      setError(getApiErrorMessage(err, "ورود به حساب کاربری ممکن نشد."));
      setSubmitting(false);
    }
  };

  return (
    <form className="login" onSubmit={handleSubmit} noValidate>
      <div className="auth-box">
        <label className="auth-label" htmlFor="login-identifier">
          <span className="auth-box-icon">
            <Mail />
          </span>
          شماره موبایل یا ایمیل
        </label>
        <input
          id="login-identifier"
          type="text"
          className="auth-input"
          placeholder="شماره موبایل یا ایمیل"
          autoComplete="username"
          value={identifier}
          onChange={(event) => {
            setIdentifier(event.target.value);
            setError("");
          }}
        />
      </div>

      <div className="auth-box">
        <label className="auth-label" htmlFor="login-password">
          <span className="auth-box-icon">
            <Lock />
          </span>
          رمز عبور
        </label>
        <input
          id="login-password"
          type="password"
          className="auth-input"
          placeholder="رمز عبور"
          autoComplete="current-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError("");
          }}
        />
      </div>

      <div className="keep-in-mind-forget-password">
        <label className="keep-in-mind">
          <input
            type="checkbox"
            className="keep-in-mind-input"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          <span>مرا به‌خاطر بسپار</span>
        </label>

        <span className="forget-password">
          رمز عبور رو فراموش کردی؟
        </span>
      </div>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      <button
        type="submit"
        className="auth-submit-button"
        disabled={submitting}
      >
        {submitting ? "در حال ورود..." : "ورود به حساب‌کاربری"}
      </button>
    </form>
  );
}
