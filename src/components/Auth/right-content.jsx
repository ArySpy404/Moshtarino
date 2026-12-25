import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import "../../styles/Auth/right-content.css";
import Login from "./login";
import Register from "./register";
import { useAuth } from "../../data/AuthContext";

export default function RightContent() {
  const { sessionExpired } = useAuth();
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(
    searchParams.get("mode") !== "register",
  );

  useEffect(() => {
    const mode = searchParams.get("mode");

    if (mode === "register") setIsLogin(false);
    else if (mode === "login") setIsLogin(true);
  }, [searchParams]);

  return (
    <div className="auth-right-content">
      <div className="name-logo">
        <span className="logo"></span>
        <h2>مشترینو</h2>
      </div>
      <div className="auth-title">
        <h3>به مشترینو خوش‌اومدی!</h3>
        <p>
          حساب‌کاربری بساز یا وارد حساب کاربری‌ات شو و ارتباط با مشتریانت‌رو
          هوشمندانه‌تر مدیریت کن.
        </p>
      </div>
      <div className="change-auth">
        <button
          type="button"
          aria-pressed={isLogin}
          onClick={() => setIsLogin(true)}
        >
          ورود
        </button>
        <button
          type="button"
          aria-pressed={!isLogin}
          onClick={() => setIsLogin(false)}
        >
          ثبت‌نام
        </button>
      </div>
      {sessionExpired && (
        <div className="auth-session-notice" role="alert">
          نشست شما منقضی شده است. لطفاً دوباره وارد حساب کاربری شوید.
        </div>
      )}
      {isLogin ? <Login /> : <Register />}
    </div>
  );
}
