import Footer from "./Footer";
import Hero from "./Hero";
import Main from "./main";
import Navbar from "./Navbar";
import "../../styles/Landing/Landing.css";

export default function Landing() {
  return (
    <div className="landing">
      <Navbar />
      <Hero />
      <Main />
      <Footer />
    </div>
  );
}
