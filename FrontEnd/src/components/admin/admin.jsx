import React, { useEffect, useState } from "react";
import { api } from "../../api";
import { UserRound, Package, ClipboardList, Flag } from "lucide-react";
import "./admin.css";
import ReadeReport from "./ReadeReport.jsx";
import ManageService from "./ManageService.jsx";
import ManageUser from "./ManageUser.jsx";
import MenageOrder from "./MenageOrder.jsx";
export default function Admin() {
  const [amountUser, setAmountUser] = useState(0);
  const [amountService, setAmountService] = useState(0);
  const [allUser, setAllUser] = useState([]);
  const [amountOrder, setAmountOrder] = useState([]);
  const [page, setPage] = useState("ReadeReport");
  const [pendingPage, setPendingPage] = useState(null);
  const [animate, setAnimate] = useState(true);
  const [AllService, setAllService] = useState([]);
  const [Report, setReport] = useState([]);
  const [ProfileData, setProfileData] = useState({});
  const Id = JSON.parse(localStorage.getItem("user"))?.payload?.id;
  const token = localStorage.getItem("token");
  const changePage = (newPage) => {
    if (newPage === page || pendingPage) return;

    setPendingPage(newPage);
    setAnimate(false);
  };

  const handleTransitionEnd = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.propertyName !== "opacity") return;

    if (pendingPage) {
      setPage(pendingPage);
      setPendingPage(null);
      setAnimate(true);
    }
  };
  const fetchData = async () => {
    try {
      const [
        userResponse,
        serviceResponse,
        allUserResponse,
        orderResponse,
        reportResponse,
        profileResponse,
      ] = await Promise.all([
        api.get("/amountuser"),
        api.get("/listservice"),
        api.get("/listuser"),
        api.get("/listorder"),
        api.get(`/listmyreport/${Id}`, {
          headers: { authorization: token },
        }),
        api.get(`/readmyprofile/${Id}`, {
          headers: { authorization: token },
        }),
      ]);

      setAmountUser(userResponse.data.result);
      setAmountService(serviceResponse.data.result.length);
      setAllUser(allUserResponse.data.result);
      setAmountOrder(orderResponse.data.result);
      setAllService(serviceResponse.data.result);
      setReport(reportResponse.data.result);
      setProfileData(profileResponse.data.result);
    } catch (error) {
      console.error(
        "เกิดข้อผิดพลาด:",
        error?.response?.data?.message || error.message,
      );
    }
  };

  useEffect(() => {
    if (Id) {
      fetchData();
    }
  }, [Id]);

  const handleDeleteService = async (serviceId) => {
    const confirmDelete = window.confirm("คุณต้องการลบบริการนี้หรือไม่?");

    if (!confirmDelete) return;

    try {
      const response = await api.delete(`/adminremoveservice/${serviceId}`, {
        data: {
          Users_Id: Id,
        },
        headers: {
          authorization: token,
        },
      });

      if (response.status === 200) {
        alert("ลบบริการสำเร็จ");

        // อัปเดตรายการบริการ
        setAllService((prev) =>
          prev.filter((item) => item.Service_Id !== Number(serviceId)),
        );

        // อัปเดตจำนวนบริการ
        setAmountService((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error("Error deleting service:", error);
      alert(error.response?.data?.message || "เกิดข้อผิดพลาดในการลบบริการ");
    }
  };

  return (
    <div className="AdminPage">
      <div style={{ display: "flex", justifyContent: "end" }}>
        <div className="AdminPage_Header">
          <div className="AdminPage_Header_Container">
            <img
              className="img_Admin"
              src={`http://localhost:3000/uploads/${ProfileData?.Avatar}`}
              alt=""
            />
            <h1>
              {" "}
              {ProfileData?.First_Name} {ProfileData?.Last_Name}
            </h1>
            <h2>{ProfileData?.Role}</h2>
          </div>
        </div>
      </div>
      <div className="Data_Length">
        <div className="Leng_Data" onClick={() => changePage("ManageUser")}>
          <UserRound className="icon-boy" />
          <p>ผู้ใช้งานทั้งหมด: {amountUser} คน</p>
        </div>

        <div className="Leng_Data" onClick={() => changePage("Service")}>
          <Package className="icon-boy" />
          <p>บริการทั้งหมด: {amountService} งาน</p>
        </div>

        <div className="Leng_Data" onClick={() => changePage("MenageOrder")}>
          <ClipboardList className="icon-boy" />
          <p>คำสั่งทั้งหมด: {amountOrder.length} งาน</p>
        </div>

        <div className="Leng_Data" onClick={() => changePage("ReadeReport")}>
          <Flag className="icon-boy" />
          <p>คำร้องทั้งหมด: {Report.length} รายการ</p>
        </div>
      </div>
      {/* section for ShowOtherPages */}

      <div
        className={animate ? "page-animation active" : "page-animation"}
        onTransitionEnd={handleTransitionEnd}
      >
        {page === "ReadeReport" && (
          <ReadeReport Report={Report} token={token} />
        )}

        {page === "ManageUser" && (
          <ManageUser allUser={allUser} token={token} fetchData={fetchData} />
        )}
        {page === "Service" && (
          <ManageService
            allService={AllService}
            token={token}
            onDeleteService={handleDeleteService}
          />
        )}
        {page === "MenageOrder" && <MenageOrder amountOrder={amountOrder} />}
      </div>
    </div>
  );
}
