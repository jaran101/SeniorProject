import { useMemo, useState, useEffect } from "react";
import {
  ClipboardList,
  Search,
  CalendarDays,
  UserRound,
  Wrench,
  CircleDollarSign,
} from "lucide-react";
import { api } from "../../api";
import "./MenageOrder.css";

export default function MenageOrder({ amountOrder = [] }) {
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [serviceList, setServiceList] = useState({});
  const [userList, setUserList] = useState({});
  const [techList, setTechList] = useState({});

  const token = localStorage.getItem("token");

  // แปลงวันที่ให้อ่านง่าย
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("th-TH", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // จัดรูปแบบราคา
  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("th-TH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // แปลงสถานะเป็นภาษาไทย
  const getStatusText = (status) => {
    switch (status) {
      case "ACCEPTED":
        return "กำลังดำเนินการ";
      case "COMPLETED":
        return "เสร็จสิ้น";
      case "CANCELLED":
        return "ยกเลิก";
      case "PENDING":
        return "รอดำเนินการ";
      default:
        return status || "ไม่ระบุ";
    }
  };

  // ดึงข้อมูลลูกค้า ช่าง และบริการ
  useEffect(() => {
    let isMounted = true;

    const fetchOrderDetails = async () => {
      try {
        // ป้องกันการเรียก API ซ้ำสำหรับ ID เดียวกัน
        const uniqueOrders = Array.from(
          new Map(amountOrder.map((order) => [order.Order_Id, order])).values(),
        );

        const serviceIds = [
          ...new Set(uniqueOrders.map((order) => order.Service_Id)),
        ];

        const userIds = [
          ...new Set(uniqueOrders.map((order) => order.Users_Id)),
        ];

        const techIds = [
          ...new Set(uniqueOrders.map((order) => order.Tech_Id)),
        ];

        const [services, users, technicians] = await Promise.all([
          Promise.all(
            serviceIds.map(async (id) => {
              const res = await api.get(`/readservice/${id}`);
              return [id, res.data.result];
            }),
          ),

          Promise.all(
            userIds.map(async (id) => {
              const res = await api.get(`/readprofile/${id}`, {
                headers: { authorization: token },
              });
              return [id, res.data.result];
            }),
          ),

          Promise.all(
            techIds.map(async (id) => {
              const res = await api.get(`/readprofile/${id}`, {
                headers: { authorization: token },
              });
              return [id, res.data.result];
            }),
          ),
        ]);
        console.log("ข้อมูลช่าง:", techList);
        if (!isMounted) return;

        setServiceList(Object.fromEntries(services));
        setUserList(Object.fromEntries(users));
        setTechList(Object.fromEntries(technicians));
      } catch (error) {
        console.error("Fetch Order Details Error:", error);
      }
    };

    if (amountOrder.length > 0 && token) {
      fetchOrderDetails();
    }

    return () => {
      isMounted = false;
    };
  }, [amountOrder, token]);

  // กรองข้อมูล
  const filteredOrders = useMemo(() => {
    return amountOrder.filter((order) => {
      const customer = userList[order.Users_Id];
      const technician = techList[order.Tech_Id];
      const service = serviceList[order.Service_Id];

      const search = searchText.toLowerCase();

      const customerName =
        `${customer?.First_Name || ""} ${customer?.Last_Name || ""}`.toLowerCase();

      const technicianName =
        `${technician?.First_Name || ""} ${technician?.Last_Name || ""}`.toLowerCase();

      const serviceName = (service?.Title || "").toLowerCase();

      const matchSearch =
        String(order.Order_Id).includes(search) ||
        String(order.Users_Id).includes(search) ||
        String(order.Tech_Id).includes(search) ||
        customerName.includes(search) ||
        technicianName.includes(search) ||
        serviceName.includes(search);

      const matchStatus =
        statusFilter === "ALL" || order.Status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [amountOrder, searchText, statusFilter, userList, techList, serviceList]);

  const completedCount = amountOrder.filter(
    (order) => order.Status === "COMPLETED",
  ).length;

  const acceptedCount = amountOrder.filter(
    (order) => order.Status === "ACCEPTED",
  ).length;

  const cancelledCount = amountOrder.filter(
    (order) => order.Status === "CANCELLED",
  ).length;

  return (
    <div className="manage-order">
      <div className="manage-order-header">
        <div>
          <h2>จัดการคำสั่งซื้อ</h2>
          <p>ตรวจสอบและจัดการคำสั่งซื้อทั้งหมดภายในระบบ</p>
        </div>

        <div className="manage-order-total">
          <ClipboardList size={22} />
          <span>ทั้งหมด {amountOrder.length} รายการ</span>
        </div>
      </div>

      {/* สรุปจำนวน Order */}
      <div className="order-summary">
        <div className="order-summary-card">
          <span>คำสั่งซื้อทั้งหมด</span>
          <h3>{amountOrder.length}</h3>
        </div>

        <div className="order-summary-card">
          <span>กำลังดำเนินการ</span>
          <h3>{acceptedCount}</h3>
        </div>

        <div className="order-summary-card">
          <span>เสร็จสิ้น</span>
          <h3>{completedCount}</h3>
        </div>

        <div className="order-summary-card">
          <span>ยกเลิก</span>
          <h3>{cancelledCount}</h3>
        </div>
      </div>

      {/* Search และ Filter */}
      <div className="order-toolbar">
        <div className="order-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="ค้นหา Order, ลูกค้า, ช่าง หรือบริการ..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">สถานะทั้งหมด</option>
          <option value="ACCEPTED">กำลังดำเนินการ</option>
          <option value="COMPLETED">เสร็จสิ้น</option>
          <option value="CANCELLED">ยกเลิก</option>
          <option value="PENDING">รอดำเนินการ</option>
        </select>
      </div>

      {/* ตาราง Order */}

      {/* ตารางสำหรับ Desktop */}
      <div className="order-table-container">
        <table className="order-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>ลูกค้า</th>
              <th>ช่าง</th>
              <th>บริการ</th>
              <th>ราคา</th>
              <th>วันที่ทำงาน</th>
              <th>สถานะ</th>
            </tr>
          </thead>

          <tbody>
            {filteredOrders.map((order) => {
              const customer = userList[order.Users_Id];
              const technician = techList[order.Tech_Id];
              const service = serviceList[order.Service_Id];

              return (
                <tr key={order.Order_Id}>
                  <td className="order-id">#{order.Order_Id}</td>

                  <td>
                    {customer
                      ? `${customer.First_Name || ""} ${customer.Last_Name || ""}`
                      : "กำลังโหลด..."}
                  </td>

                  <td>
                    {technician
                      ? `${technician.First_Name || ""} ${technician.Last_Name || ""}`
                      : "กำลังโหลด..."}
                  </td>

                  <td>{service?.Title || "กำลังโหลด..."}</td>

                  <td>{formatPrice(order.Final_Price)} บาท</td>

                  <td>{formatDate(order.Work_Date)}</td>

                  <td>
                    <span
                      className={`order-status ${order.Status?.toLowerCase()}`}
                    >
                      {getStatusText(order.Status)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* การ์ดสำหรับ Mobile */}
      <div className="order-mobile-list">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => {
            const customer = userList[order.Users_Id];
            const technician = techList[order.Tech_Id];
            const service = serviceList[order.Service_Id];

            return (
              <div className="order-mobile-card" key={order.Order_Id}>
                <div className="mobile-order-header">
                  <strong>Order #{order.Order_Id}</strong>

                  <span
                    className={`order-status ${order.Status?.toLowerCase()}`}
                  >
                    {getStatusText(order.Status)}
                  </span>
                </div>

                <div className="mobile-order-service">
                  <span>บริการ</span>
                  <strong>{service?.Title || "กำลังโหลด..."}</strong>
                  <small>{service?.Category || "-"}</small>
                </div>

                <div className="mobile-order-person">
                  <div className="mobile-person-item">
                    <UserRound size={17} />
                    <div>
                      <small>ลูกค้า</small>
                      <strong>
                        {customer
                          ? `${customer.First_Name || ""} ${customer.Last_Name || ""}`.trim()
                          : "กำลังโหลด..."}
                      </strong>
                    </div>
                  </div>

                  <div className="mobile-person-item">
                    <Wrench size={17} />
                    <div>
                      <small>ช่างผู้รับงาน</small>
                      <strong>
                        {technician
                          ? `${technician.First_Name || ""} ${technician.Last_Name || ""}`.trim()
                          : "กำลังโหลด..."}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="mobile-order-footer">
                  <div>
                    <small>วันที่ทำงาน</small>
                    <strong>
                      {formatDate(order.Work_Date)}
                      {order.Work_Date_End &&
                        new Date(order.Work_Date_End).toDateString() !==
                          new Date(order.Work_Date).toDateString() &&
                        ` - ${formatDate(order.Work_Date_End)}`}
                    </strong>
                  </div>

                  <div className="mobile-order-price">
                    <small>ราคาทั้งหมด</small>
                    <strong>{formatPrice(order.Final_Price)} บาท</strong>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="order-mobile-empty">
            <ClipboardList size={35} />
            <p>ไม่พบข้อมูลคำสั่งซื้อ</p>
          </div>
        )}
      </div>

      <div className="order-result">
        แสดง {filteredOrders.length} จาก {amountOrder.length} รายการ
      </div>
    </div>
  );
}
