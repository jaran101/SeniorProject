
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Data from "./data";
import Newprofile from "./newprofile";
import SearchMyservice from "./service/searchmyservice";
import Tau from "./techUser/tau";
import Admin from "./admin/admin";

import "./Profile.css";
import { api } from "../api";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("data");
  const [animate, setAnimate] = useState(false);
  const [profile, setProfile] = useState(null);
  const [hasProfile, setHasProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingPage, setPendingPage] = useState(null);
  const [addresses, setAddresses] = useState([]);
    const AdminToken = JSON.parse(localStorage.getItem("user"))?.payload?.role;

  const navigate = useNavigate();

  // เปลี่ยนหน้าที่แสดงในส่วนเนื้อหา
  const changePage = (newPage) => {
    if (newPage === page || newPage === pendingPage) return;

    setPendingPage(newPage);
    setAnimate(false);
  };

  const handleTransitionEnd = () => {
    if (pendingPage) {
      setPage(pendingPage);
      setPendingPage(null);
      setAnimate(true);
    }
  };

  // โหลดข้อมูล Profile
  const loadProfile = async (id) => {
    try {
      const response = await api.get(`/readmyprofile/${id}`, {
        headers: {
          authorization: localStorage.getItem("token"),
        },
      });

      setProfile(response.data.result);
      setHasProfile(true);

      // โหลดที่อยู่
      const responseAddresses = await api.get(`/readmyaddresses/${id}`);
      setAddresses(responseAddresses.data.result || []);

    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (
        status === 404 ||
        (status === 400 && message === "Profile not found")
      ) {
        setHasProfile(false);
        setProfile(null);
        setAddresses([]);
      } else if (status === 401 || status === 403) {
        alert("เกิดข้อผิดพลาด: " + (message || error.message));

        localStorage.removeItem("user");
        localStorage.removeItem("token");

        navigate("/");
      } else {
        console.error(message || error.message);
        alert(message || error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const data = localStorage.getItem("user");

    if (!data) {
      setLoading(false);
      return;
    }

    const parsedUser = JSON.parse(data);
    const id = parsedUser?.payload?.id;

    if (!id) {
      setLoading(false);
      return;
    }

    setUser(parsedUser);
    setAnimate(true);

    loadProfile(id);
  }, []);

  // กำลังโหลดข้อมูล
  if (loading) {
    return <p className="not-login">กำลังโหลดข้อมูล...</p>;
  }

  // ยังไม่ได้ Login
  if (!user) {
    return <p className="not-login">กรุณา login ก่อน</p>;
  }

  // ไม่มี Profile ให้แสดงหน้าสร้าง Profile
  if (!hasProfile === true) {
    return (
      <div className="Newprofile-container">
        <div className="profile-box">
        <p>ยังไม่มีข้อมูล Profile กรุณากรอกข้อมูลส่วนตัว</p>
                  <Newprofile />
        </div>
      </div>
    );
  }

  // รอผลการตรวจสอบ Profile
  if (hasProfile === null) {
    return <p className="not-login">ไม่สามารถโหลดข้อมูล Profile ได้</p>;
  }

  return (
    <div className="All">
      
      {/* ส่วนแสดงข้อมูลผู้ใช้และรูปโปรไฟล์ */}
      <div className="profile-container">
        <div className="profile-image">
          {profile?.Avatar ? (
            <img
              src={`http://localhost:3000/uploads/${profile.Avatar}`}
              alt="avatar"
              width={120}
            />
          ) : (
            <p>ยังไม่มีรูปโปรไฟล์</p>
          )}
        </div>

        <div className="profile-box">
          <p className="Profile_Name">
            {profile?.First_Name} {profile?.Last_Name}
          </p>
          <p className="tell">โทร: {profile?.Phone}</p>
        </div>
      </div>

      {/* เมนู Profile */}
      <div className="profile-menu">
        <button
          onClick={() => changePage("searchmyservice")}
          className="profile-button"
        >
          งานของฉัน
        </button>

        <button
          onClick={() => changePage("data")}
          className="profile-button"
        >
          ข้อมูลส่วนตัว
        </button>

        <button
          onClick={() => changePage("tau")}
          className="profile-button"
        >
          กำหนดการ
        </button>
          {AdminToken ==="ADMIN" &&(<button
          className="profile-button"
          onClick={() => navigate("/admin")}
        >
          Admin
        </button>)}
        
      </div>

      {/* แสดง Component ตามเมนู */}
      <div
        className={animate ? "page-animation active" : "page-animation"}
        onTransitionEnd={handleTransitionEnd}
      >
        {page === "data" && (
          <Data
            profile={profile}
            onProfileUpdated={setProfile}
            addresses={addresses}
            setAddresses={setAddresses}
          />
        )}

        {page === "searchmyservice" && <SearchMyservice />}

        {page === "tau" && <Tau />}

        {page === "admin" && <Admin />}
      </div>

    </div>
  );
}
