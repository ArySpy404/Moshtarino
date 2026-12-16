import { useState } from "react";
import "../../styles/Auth/right-content.css";
import Login from "./login";
import Register from "./register";

export default function RightContent() {
  const [isLogin, setIsLogin] = useState(true);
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
          هوشمندانه‌تر مدیریت‌کن.
        </p>
      </div>
      <div className="change-auth">
        <button onClick={() => setIsLogin(true)}>ورود</button>
        <button onClick={() => setIsLogin(false)}>ثبت‌نام</button>
      </div>
      {isLogin ? <Login /> : <Register />}
    </div>
  );
}
