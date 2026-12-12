
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useUser from "../hooks/useUser";
import isTokenExpired from "../../utils/isTokenExpired";

import {
  House,
  UserRound,
  MessageCircle,
  Flag,
  LogOut,
} from "lucide-react";

export default function Header() {
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);

  const { profileUser, loading } = useUser();
  const token = localStorage.getItem("token");

  const headerRef = useRef(null);

  // ตรวจสอบข้อมูลผู้ใช้งาน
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
      setScrolled(scrollContainer.scrollTop > 50);
    };

    scrollContainer.addEventListener("scroll", handleScroll);

    handleScroll();

    return () => {
      scrollContainer.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    alert("Logout successful!");
    window.location.href = "/";
  };

  // ตรวจสอบความสูง Header อัตโนมัติ
  useEffect(() => {
    const header = headerRef.current;

    if (!header) return;

    const updateHeaderHeight = () => {
      const height = header.getBoundingClientRect().height;

      document.documentElement.style.setProperty(
        "--main-header-height",
        `${height}px`
      );
    };

    updateHeaderHeight();

    const observer = new ResizeObserver(() => {
      updateHeaderHeight();
    });

    observer.observe(header);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className={`header ${scrolled ? "scrolled" : ""}`}
    >
      <div className="header-brand">
        <span className="brand-name">Fix Chang</span>

        {loading ? (
          <span className="brand-user">กำลังโหลด...</span>
        ) : profileUser ? (
          <span className="brand-user">
            : {profileUser.First_Name} {profileUser.Last_Name}
          </span>
        ) : (
          <span className="brand-user">
            ยังไม่ได้ลงทะเบียนเข้าใช้งาน
          </span>
        )}
      </div>

      <div className="menu">
        {user ? (
          <div>
            <button
              className="Button_Home"
              onClick={() => navigate("/")}
            >
              <House size={20} />
              Home
            </button>

            <button
              className="Button_Home"
              onClick={() => navigate("/profile")}
            >
              <UserRound size={20} />
              บัญชี
            </button>

            <button
              className="Button_Home"
              onClick={() => navigate("/chat")}
            >
              <MessageCircle size={20} />
              ข้อความ
            </button>

            <button
              className="Button_Home"
              onClick={() => navigate("/report")}
            >
              <Flag size={20} />
              รายงาน
            </button>

            <button
              className="Button_Home"
              onClick={handleLogout}
            >
              <LogOut size={20} />
              LogOut
            </button>
          </div>
        ) : (
          <div className="menu">
            <button
              className="Button_Home"
              onClick={() => navigate("/lar")}
            >
              login
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
