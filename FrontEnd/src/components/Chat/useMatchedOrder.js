
import { useEffect, useState } from "react";
import axios from "axios";

function useMatchedOrder(Tech_Id, Service_Id, User_Id) {
  const [orderId, setOrderId] = useState(null);
  const [orderStatus, setOrderStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchOrder = async () => {
      if (!Tech_Id || !Service_Id || !User_Id) {
        setOrderId(null);
        setOrderStatus(null);
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const res = await axios.get(
          `http://localhost:3000/api/readtechorder/${Tech_Id}`,
          {
            headers: {
              authorization: localStorage.getItem("token"),
            },
          }
        );

        if (cancelled) return;

        const allOrders = res.data.result || [];

        // ค้นหา Order ของช่าง ลูกค้า และบริการนี้
        const matched = allOrders.filter(
          (order) =>
            String(order.Service_Id) === String(Service_Id) &&
            String(order.Users_Id) === String(User_Id)
        );

        if (matched.length === 0) {
          setOrderId(null);
          setOrderStatus(null);
          return;
        }

        // เรียงจาก Order ที่สร้างล่าสุด
        matched.sort((a, b) => {
          return (
            new Date(b.Created_At).getTime() -
            new Date(a.Created_At).getTime()
          );
        });

        const latestOrder = matched[0];

        // console.log("Order ที่เลือก:", latestOrder);

        setOrderId(latestOrder.Order_Id);
        setOrderStatus(latestOrder.Status);

      } catch (err) {
        if (cancelled) return;

        console.error("Fetch Order Error:", err);

        setOrderId(null);
        setOrderStatus(null);

        setError(
          err?.response?.data?.message ||
          "เกิดข้อผิดพลาดในการดึง Order"
        );

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchOrder();

    return () => {
      cancelled = true;
    };
  }, [Tech_Id, Service_Id, User_Id]);

  return {
    orderId,
    orderStatus,
    loading,
    error,
  };
}

export default useMatchedOrder;
