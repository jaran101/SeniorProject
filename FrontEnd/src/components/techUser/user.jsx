
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./tech.css";
import { getStatusText } from "../../utils/orderStatus";
import { api } from "../../api";

export default function User({
  userorder,
  handleconfirmorders,
  handlerejectorders,
  qrShow,
  qr,
  refreshKey,
}) {
  const [servicelist, setServicelist] = useState({});
  const [profilelist, setProfilelist] = useState({});
  const [paymentlist, setPaymentlist] = useState({});

  const token = localStorage.getItem("token");
  const localUserId = JSON.parse(localStorage.getItem("user"))?.payload?.id;

  const navigate = useNavigate();

  function formatDate(dateString) {
    if (!dateString) return "-";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("th-TH", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  // โหลดข้อมูลบริการและข้อมูลช่าง
  useEffect(() => {
    let cancelled = false;

    const fetchservice = async () => {
      try {
        const results = await Promise.all(
          userorder.map((order) =>
            Promise.all([
              api.get(`/readservice/${order.Service_Id}`),
              api.get(`/readprofile/${order.Tech_Id}`, {
                headers: { authorization: token },
              }),
            ])
          )
        );

        if (cancelled) return;

        const serviceMap = {};
        const profileMap = {};

        results.forEach(([serviceRes, profileRes], index) => {
          const service = serviceRes.data.result;
          const profile = profileRes.data.result;
          const order = userorder[index];

          if (service) {
            serviceMap[service.Service_Id] = service;
          }

          if (profile) {
            profileMap[order.Tech_Id] = profile;
          }
        });

        setServicelist(serviceMap);
        setProfilelist(profileMap);
      } catch (err) {
        console.log(err.response?.data?.message || err.message);
      }
    };

    fetchservice();

    return () => {
      cancelled = true;
    };
  }, [userorder, token]);

  // โหลดข้อมูลการชำระเงิน
  const fetchPayments = async () => {
    const results = await Promise.all(
      userorder.map(async (order) => {
        if (order.Status !== "COMPLETED") {
          return [order.Order_Id, null];
        }

        try {
          const res = await api.get(`/readpayment/${order.Order_Id}`, {
            params: { Users_Id: localUserId },
            headers: { authorization: token },
          });

          return [order.Order_Id, res.data.result];
        } catch (err) {
          return [order.Order_Id, null];
        }
      })
    );

    setPaymentlist(Object.fromEntries(results));
  };

  useEffect(() => {
    fetchPayments();
  }, [userorder, refreshKey]);

  // ปุ่มรายละเอียด
  const handleDetail = (order) => {
    navigate("/DetailOrderUser", {
      state: { order },
    });
  };

  // ปุ่มตรวจสอบสถานะคำสั่งซื้อ
  const handleCheckOrder = (orderId, value) => {
    if (value === "COMPLETED") {
      handleconfirmorders(orderId);
    } else if (value === "CANCELLED") {
      handlerejectorders(orderId);
    }
  };

  // ส่วนปุ่มดำเนินการ
  const renderActions = (order) => (
    <>
      {order.Status === "WAITING_CONFIRM" && (
        <select
          className="user-order-select"
          disabled={qrShow}
          defaultValue=""
          onChange={(e) => {
            const value = e.target.value;
            e.target.value = "";
            handleCheckOrder(order.Order_Id, value);
          }}
        >
          <option value="" disabled>ตรวจเช็ค</option>
          <option value="COMPLETED">ยืนยัน</option>
          <option value="CANCELLED">ยกเลิก</option>
        </select>
      )}

      {order.Status === "COMPLETED" &&
        !["WAITING_CONFIRMATION", "PAIDING","PAID"].includes(
          paymentlist[order.Order_Id]?.Status
        ) && (
          <button
            className="pay"
            onClick={() => qr(order.Order_Id)}
          >
            ชำระเงิน
          </button>
        )}
    </>
  );

  return (
    <div className="tech-order-container">

      {userorder.length === 0 ? (
        <div className="tech-empty">
          ยังไม่มีรายการคำสั่งซื้อ
        </div>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <div className="tech-table-wrapper">
            <table className="tech-order-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>บริการ</th>
                  <th>สถานะ</th>
                  <th>ช่าง</th>
                  <th>วันเริ่มงาน</th>
                  <th>วันสิ้นสุดงาน</th>
                  <th>รายละเอียด</th>
                  <th>ดำเนินการ</th>
                </tr>
              </thead>

              <tbody>
                {userorder.map((order) => (
                  <tr key={order.Order_Id}>
                    <td>{order.Order_Id}</td>

                    <td>
                      {servicelist[order.Service_Id]?.Title || "-"}
                    </td>

                    <td>
                      {paymentlist[order.Order_Id]
                        ? getStatusText(paymentlist[order.Order_Id].Status)
                        : getStatusText(order.Status)}
                    </td>

                    <td>
                      {profilelist[order.Tech_Id]?.First_Name || "-"}
                    </td>

                    <td>{formatDate(order.Work_Date)}</td>
                    <td>{formatDate(order.Work_Date_End)}</td>

                    <td>
                      <button
                        onClick={() => handleDetail(order)}
                        className="Detail_Button"
                      >
                        รายละเอียด
                      </button>
                    </td>

                    <td>
                      <div className="tech-action-buttons">
                        {renderActions(order)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* MOBILE CARDS */}
          <div className="tech-mobile-list">
            {userorder.map((order) => (
              <div className="tech-order-card" key={order.Order_Id}>

                <div className="tech-card-header">
                  <span>Order #{order.Order_Id}</span>

                  <span className="tech-card-status">
                    {paymentlist[order.Order_Id]
                      ? getStatusText(paymentlist[order.Order_Id].Status)
                      : getStatusText(order.Status)}
                  </span>
                </div>

                <div className="tech-card-body">
                  <div className="tech-card-info">
                    <span className="tech-label">บริการ</span>
                    <span className="tech-value">
                      {servicelist[order.Service_Id]?.Title || "-"}
                    </span>
                  </div>

                  <div className="tech-card-info">
                    <span className="tech-label">ช่าง</span>
                    <span className="tech-value">
                      {profilelist[order.Tech_Id]?.First_Name || "-"}
                    </span>
                  </div>

                  <div className="tech-card-info">
                    <span className="tech-label">วันเริ่มงาน</span>
                    <span className="tech-value">
                      {formatDate(order.Work_Date)}
                    </span>
                  </div>

                  <div className="tech-card-info">
                    <span className="tech-label">วันสิ้นสุดงาน</span>
                    <span className="tech-value">
                      {formatDate(order.Work_Date_End)}
                    </span>
                  </div>
                </div>

                <div className="tech-card-actions">
                  <button
                    onClick={() => handleDetail(order)}
                    className="Detail_Button"
                  >
                    รายละเอียด
                  </button>

                  {renderActions(order)}
                </div>

              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
