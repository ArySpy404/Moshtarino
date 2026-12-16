import "../../styles/Auth/left-content.css";
import Banner from "../../svg/Landing/Auth/Auth-left-banner.svg";

export default function LeftContent() {
  return (
    <div className="auth-left-content">
      <h2>
        مدیریت و رشد ارتباط با <span>مشتریان</span>
      </h2>
      <p>
        با مشترینو، مشتریان خود را بهتر بشناسید، ارتباطات موثر تری بسازید و کسب
        و کارتان را رشد دهید
      </p>
      <img src={Banner} alt="auth-banner" />
    </div>
  );
}
