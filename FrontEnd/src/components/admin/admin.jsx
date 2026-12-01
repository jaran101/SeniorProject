import React, { useEffect, useState } from "react";
import { api } from "../../api";
import { UserRound, Package, ClipboardList, Flag } from "lucide-react";
import "./admin.css";
import ReadeReport from "./ReadeReport.jsx";
import MenageUser from "./MenageUser.jsx";
export default function Admin() {
  const [amountUser, setAmountUser] = useState(0);
  const [amountService, setAmountService] = useState(0);
  const [allUser, setAllUser] = useState([]);
  const [amountOrder, setAmountOrder] = useState([]);
  const [Report, setReport] = useState([]);

  const Id = JSON.parse(localStorage.getItem("user"))?.payload?.id;
  const token = localStorage.getItem("token");



  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          userResponse,
          serviceResponse,
          allUserResponse,
          orderResponse,
          reportResponse,
          
        ] = await Promise.all([
          api.get("/amountuser"),
          api.get("/listservice"),
          api.get("/listuser"),
          api.get("/listorder"),
          api.get(`/listmyreport/${Id}`, {
            headers: { authorization: token },
          }),
        ]);

        setAmountUser(userResponse.data.result);
        setAmountService(serviceResponse.data.result.length);
        setAllUser(allUserResponse.data.result);
        setAmountOrder(orderResponse.data.result);
        setReport(reportResponse.data.result);
      } catch (error) {
        console.error(
          "เกิดข้อผิดพลาด:",
          error?.response?.data?.message || error.message,
        );
      }
    };

    if (Id) {
      fetchData();
    }
  }, [Id]);


  console.log("Report:", Report);


  return (
    <div className="AdminPage">
      <div style={{ display: "flex", justifyContent: "end" }}>
        <div className="AdminPage_Header">
          
        </div>
      </div>
      <div className="Data_Length">

        <div className="Leng_Data">
          <UserRound className="icon-boy" />
          <p>จำนวนผู้ใช้งาน: {amountUser} คน</p>
        </div>

        <div className="Leng_Data">
          <Package className="icon-boy" />
          <p>จำนวนบริการ: {amountService} งาน</p>
        </div>

        <div className="Leng_Data">
          <ClipboardList className="icon-boy" />
          <p>คำสั่งทั้งหมด: {amountOrder.length} งาน</p>
        </div>

        <div className="Leng_Data">
          <Flag className="icon-boy" />
          <p>จำนวนคำร้อง: {Report.length} รายการ</p>
        </div>
      </div>

      <div className="Report_Section">

        <ReadeReport Report={Report}  token={token} />
      </div>
      <div>
        <MenageUser allUser={allUser} token={token} />
      </div>
    </div>
  );
}
