import { useState, useEffect } from "react";
import Tech from "./tech";
import User from "./user";
import {api} from"../../api.js"
import OrderCalendar from "../OrderCalendar.jsx";
// import { useNavigate } from "react-router-dom";
import QrTest from "../QrTest.jsx";
import "./tau.css";
export default function Tau() {
  const [page, setPage] = useState("tech");
  const [techorder, setTechorder] = useState([]);
  const [userorder, setUserorder] = useState([]);
  // const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [QrShow, setQrShow] = useState(false);
  const [id, setId] = useState();
  const [qrOrderId, setQrOrderId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    const token = localStorage.getItem("token");
    const localid = JSON.parse(localStorage.getItem("user"))?.payload?.id;
    setId(localid); 
    if (!localid) return; 

    const fetchTechorder = async () => {
      try {
        const res = await api.get(
          `/readtechorder/${localid}`,
          {
            headers: { authorization: token },
          },
        );
        setTechorder(res.data.result);
      } catch (err) {
        console.log(err.response?.data?.message);
      }
    };
    fetchTechorder();
  }, []); 

  useEffect(() => {
    const fetchUserorder = async () => {
      const token = localStorage.getItem("token");
      const localid = JSON.parse(localStorage.getItem("user"))?.payload?.id;
      setId(localid);

      if (!localid) return;

      try {
        const res = await api.get(
          `/readorderbyuserid/${localid}`,
          {
            headers: { authorization: token },
          },
        );
        setUserorder(res.data.result);
      } catch (err) {
        console.log(err.response?.data?.message);
      }
    };
    fetchUserorder();
  }, [id]);

  const handleStartOrder = async (orderId) => {
    try {
      await api.patch(
        `/startorders/${orderId}`,
        { Status: "IN_PROGRESS" },
        { headers: { authorization: token } },
      );
      setTechorder((prev) =>
        prev.map((t) =>
          t.Order_Id === orderId ? { ...t, Status: "IN_PROGRESS" } : t,
        ),
      );
      alert("เริ่มดำเนินการแล้ว");
    } catch (err) {
      console.log(err.response?.data?.message);
    }
  };

  const handleFinishOrder = async (orderId) => {
    try {
      await api.patch(
        `/finishorders/${orderId}`,
        { Status: "WAITING_CONFIRM" },
        { headers: { authorization: token } },
      );
      

      setTechorder((prev) =>
        prev.map((t) =>
          t.Order_Id === orderId ? { ...t, Status: "WAITING_CONFIRM" } : t,
        ),
      );
      alert("เสร็จสิ้นงานแล้ว");
    } catch (err) {
      console.log(err.response?.data?.message);
    }
  };


  
const handleconfirmorders = async (orderId) => {
  try {
    await api.patch(
      `/confirmorders/${orderId}`,
      { Status: "COMPLETED" },
      { headers: { authorization: token } },
    );
    await api.post(
      "/newpayment",
      { Order_Id: orderId, Users_Id: id },
      { headers: { authorization: token } },
    );
    setUserorder((prev) =>
      prev.map((t) =>
        t.Order_Id === orderId ? { ...t, Status: "COMPLETED" } : t,
      ),
    );
    alert("ยืนยันงานแล้ว");
  } catch (err) {
    alert(err.response?.data?.message || "ยืนยันไม่สำเร็จ");
  }
};

  const qr =(orderId)=>{
    setQrOrderId(orderId);
    setQrShow(true);
  }

  const handlerejectorders = async (orderId) => {
    try {
      await api.patch(
        `/rejectorders/${orderId}`,
        { Status: "CANCELLED" },
        { headers: { authorization: token } },
      );
      setUserorder((prev) =>
        prev.map((t) =>
          t.Order_Id === orderId ? { ...t, Status: "CANCELLED" } : t,
        ),
      );
      alert("ยกเลิกงานแล้ว");
    } catch (err) {
      console.log(err.response?.data?.message);
    }
  };

  return (
    <div className="tau-wrap">
      <div className="tau-calendar">
        <OrderCalendar />
      </div>

      <div className="tau-content">
        <div className="tau-card">
          <div className="tau-tab-row">
            <button
              className={`tau-tab ${page === "tech" ? "active" : ""}`}
              onClick={() => {
                (setPage("tech"), setQrShow(false));
              }}
            >
              ช่าง
            </button>

            <button
              className={`tau-tab ${page === "user" ? "active" : ""}`}
              onClick={() => setPage("user")}
            >
              ผู้ใช้
            </button>
          </div>

          <div key={page} className="tau-panel">
            {page === "tech" && (
              <Tech
                techorder={techorder}
                onStartOrder={handleStartOrder}
                onFinishOrder={handleFinishOrder}
                  refreshKey={refreshKey}

              />
            )}

            {page === "user" && (
            <User
              userorder={userorder}
              handleconfirmorders={handleconfirmorders}
              handlerejectorders={handlerejectorders}
              qrShow={QrShow}
              qr={qr}
              refreshKey={refreshKey}
            />
            )}
          </div>

          {QrShow && (
            <div className="qr-overlay" onClick={() => setQrShow(false)}>
              <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
                <button className="qr-close" onClick={() => setQrShow(false)}>
                  ×
                </button>
                <QrTest
                  orderId={qrOrderId}
                  onClose={() => setQrShow(false)}
                  onUploaded={() => setRefreshKey((k) => k + 1)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
