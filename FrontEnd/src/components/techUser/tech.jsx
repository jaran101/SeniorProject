import { api } from "../../api.js";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./tech.css";
import { getStatusText } from "../../utils/orderStatus";
import Slip from "../slip";
export default function Tech({
  techorder,
  onStartOrder,
  onFinishOrder,
  refreshKey,
}) {
  const [servicelist, setServicelist] = useState({});
  const [profilelist, setProfilelist] = useState({});
  const token = localStorage.getItem("token");
  const [paymentlist, setPaymentlist] = useState({});
  const [slipShow, setSlipShow] = useState(false);
  const [slipOrderId, setSlipOrderId] = useState(null);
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

  useEffect(() => {
    const fetchservice = async () => {
      const results = await Promise.all(
        techorder.map((order) =>
          Promise.all([
            api.get(`/readservice/${order.Service_Id}`),
            api.get(`/readprofile/${order.Users_Id}`, {
              headers: { authorization: token },
            }),
          ]),
        ),
      );

      const serviceMap = {};
      const profileMap = {};

      results.forEach(([serviceRes, profileRes], index) => {
        const service = serviceRes.data.result;
        const profile = profileRes.data.result;
        const order = techorder[index];
        serviceMap[service.Service_Id] = service;
        profileMap[order.Users_Id] = profile;
      });
      setServicelist(serviceMap);
      setProfilelist(profileMap);
    };
    fetchservice();
  }, [techorder]);

  const fetchPayments = async () => {
    const results = await Promise.all(
      techorder.map(async (order) => {
        if (order.Status !== "COMPLETED") return [order.Order_Id, null];

        try {
          const res = await api.get(`/readpayment/${order.Order_Id}`, {
            params: { Users_Id: localUserId },
            headers: { authorization: token },
          });

          return [order.Order_Id, res.data.result];
        } catch (err) {
          return [order.Order_Id, null]; // 404 = ยังไม่มี payment
        }
      }),
    );
    setPaymentlist(Object.fromEntries(results));
  };

  useEffect(() => {
    fetchPayments();
  }, [techorder, refreshKey]);

  return (
    <div className="tech-order-container">
      {techorder.length === 0 && (
        <div className="tech-empty">ยังไม่มีรายการงาน</div>
      )}
      {/* =========================
        DESKTOP / TABLET TABLE
    ========================= */}
      <div className="tech-table-wrapper">
        <table className="tech-order-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>บริการ</th>
              <th>สถานะ</th>
              <th>ลูกค้า</th>
              <th>วันเริ่มงาน</th>
              <th>วันสิ้นสุดงาน</th>
              <th>รายละเอียด</th>
              <th>ดำเนินการ</th>
            </tr>
          </thead>

          <tbody>
            {techorder.map((order) => (
              <tr key={order.Order_Id}>
                <td>{order.Order_Id}</td>

                <td>{servicelist[order.Service_Id]?.Title || "-"}</td>

                <td>
                  {paymentlist[order.Order_Id]
                    ? getStatusText(paymentlist[order.Order_Id].Status)
                    : getStatusText(order.Status)}
                </td>

                <td>{profilelist[order.Users_Id]?.First_Name || "-"}</td>

                <td>{formatDate(order.Work_Date)}</td>

                <td>{formatDate(order.Work_Date_End)}</td>

                <td>
                  <button
                    onClick={() =>
                      navigate("/DetailOrder", {
                        state: { order: order },
                      })
                    }
                    className="Detail_Button"
                  >
                    รายละเอียด
                  </button>
                </td>

                <td>
                  <div className="tech-action-buttons">
                    {order.Status === "ACCEPTED" && (
                      <button
                        onClick={() => onStartOrder(order.Order_Id)}
                        className="Start_button"
                      >
                        เริ่มงาน
                      </button>
                    )}

                    {order.Status === "IN_PROGRESS" && (
                      <button
                        className="Finis_Button"
                        onClick={() => onFinishOrder(order.Order_Id)}
                      >
                        เสร็จสิ้นงาน
                      </button>
                    )}

                    {(paymentlist[order.Order_Id]?.Status ===
                      "WAITING_CONFIRMATION" ||
                      paymentlist[order.Order_Id]?.Status === "PENDING") && (
                      <button
                        onClick={() => {
                          setSlipShow(true);
                          setSlipOrderId(order.Order_Id);
                        }}
                        className="CheckSlip"
                      >
                        ตรวจสลิป
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* =========================
        MOBILE ORDER CARDS
    ========================= */}
      <div className="tech-mobile-list">
        {techorder.map((order) => (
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
                <span className="tech-label">ลูกค้า</span>
                <span className="tech-value">
                  {profilelist[order.Users_Id]?.First_Name || "-"}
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
                onClick={() =>
                  navigate("/DetailOrder", {
                    state: { order: order },
                  })
                }
                className="Detail_Button"
              >
                รายละเอียด
              </button>

              {order.Status === "ACCEPTED" && (
                <button
                  onClick={() => onStartOrder(order.Order_Id)}
                  className="Start_button"
                >
                  เริ่มงาน
                </button>
              )}

              {order.Status === "IN_PROGRESS" && (
                <button
                  className="Finis_Button"
                  onClick={() => onFinishOrder(order.Order_Id)}
                >
                  เสร็จสิ้นงาน
                </button>
              )}

              {(paymentlist[order.Order_Id]?.Status ===
                "WAITING_CONFIRMATION" ||
                paymentlist[order.Order_Id]?.Status === "PENDING") && (
                <button
                  onClick={() => {
                    setSlipShow(true);
                    setSlipOrderId(order.Order_Id);
                  }}
                  className="CheckSlip"
                >
                  ตรวจสลิป
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* =========================
        SLIP MODAL
    ========================= */}
      {slipShow && (
        <div className="qr-overlay" onClick={() => setSlipShow(false)}>
          <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
            <button className="qr-close" onClick={() => setSlipShow(false)}>
              ×
            </button>

            <Slip
              orderId={slipOrderId}
              payment={paymentlist[slipOrderId]}
              onDone={async () => {
                await fetchPayments();
                setSlipShow(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
