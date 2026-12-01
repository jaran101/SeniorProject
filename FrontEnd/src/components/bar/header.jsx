import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useUser from "../hooks/useUser";
import isTokenExpired from "../../utils/isTokenExpired";

export default function Header() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const { profileUser, loading } = useUser();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedToken && isTokenExpired(storedToken)) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);
      return;
    }

    if (!storedUser) {
      setUser(null);
      return;
    }

    try {
      setUser(JSON.parse(storedUser)?.payload);
    } catch (error) {
      console.error("ไม่สามารถอ่านข้อมูลผู้ใช้ได้", error);
      setUser(null);
    }
  }, [token]);

  // ตรวจสอบการเลื่อนหน้าจอ
  useEffect(() => {
    const scrollContainer = document.querySelector(".content");

    if (!scrollContainer) return;

    const handleScroll = () => {
      // console.log("Content Scroll:", scrollContainer.scrollTop);
      setScrolled(scrollContainer.scrollTop > 50);
    };

    scrollContainer.addEventListener("scroll", handleScroll);

    // ตรวจสอบตำแหน่งเริ่มต้น
    handleScroll();

    return () => {
      scrollContainer.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header className={`header ${scrolled ? "scrolled" : ""}`}>
      <div className="header-brand">
        <span className="brand-name">Fix Chang</span>

        {loading ? (
          <span className="brand-user">กำลังโหลด...</span>
        ) : profileUser ? (
          <span className="brand-user">
            : {profileUser.First_Name} {profileUser.Last_Name}
          </span>
        ) : (
          <span className="brand-user">ยังไม่ได้ลงทะเบียนเข้าใช้งาน</span>
        )}
      </div>

      <div className="menu">
        {user ?(
           <div>
        <button className="Button_Home" onClick={() => navigate("/")}>
          Home
        </button>

        <button className="Button_Home" onClick={() => navigate("/profile")}>
          บัญชี
        </button>

        <button className="Button_Home" onClick={() => navigate("/chat")}>
          ข้อความ
        </button>
        <button className="Button_Home" onClick={() => navigate("/report")}>
          รายงาน
        </button>
       </div>
        ):(<div className="menu">
          <button className="Button_Home" onClick={() => navigate("/lar")} >login</button>
        </div>)}
      </div>
    </header>
  );
}
