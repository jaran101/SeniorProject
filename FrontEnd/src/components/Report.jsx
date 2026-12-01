import "./Report.css";
import { api } from "../api";
import { useState, useEffect } from "react";
import {X} from "lucide-react"
export default function Report() {
  const [title, setTitle] = useState("");
  const [Description, setDescription] = useState("");

  const Id = JSON.parse(localStorage.getItem("user"))?.payload?.id;

  const ReportHeader = [
    "ACCOUNT",
    "SERVICE",
    "ORDER",
    "PAYMENT",
    "CHAT",
    "TECHNICAL",
    "OTHER",
  ];

  const ReportHeaderThai = [
    "บัญชี",
    "งานบริการ",
    "กำหนดการ",
    "การชำระเงิน",
    "ข้อความ",
    "ช่าง",
    "อื่นๆ",
  ];

  const [category, setCategory] = useState("");
  const [sending, setSending] = useState(false);
  const [myreport, SetMyReport] = useState([]);
  const [showReport, SetShowReport] = useState(false);
  const token = localStorage.getItem("token");
  const HandleSubmitReport = async (e) => {
    e.preventDefault();

    if (!Id) {
      alert("กรุณาเข้าสู่ระบบก่อน");
      return;
    }

    if (!category || !title.trim() || !Description.trim()) {
      alert("กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    const reportData = {
      Users_Id: Id,
      Category: category,
      Title: title.trim(),
      Description: Description.trim(),
    };

    try {
      setSending(true);

      // เปลี่ยน URL ให้ตรงกับ Backend
      const response = await api.post("/newreport", reportData, {
        headers: {
          authorization: localStorage.getItem("token"),
        },
      });

      console.log(response.data);

      alert("ส่งรายงานสำเร็จ");

      setCategory("");
      setTitle("");
      setDescription("");
    } catch (err) {
      console.log(err.response?.data || err);

      alert(err.response?.data?.message || "ส่งรายงานไม่สำเร็จ");
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    const FetchReport = async () => {
      try {
        const response = await api.get(`/readmyreport/${Id}`, {
          headers: { authorization: token },
        });
        SetMyReport(response.data.result || []);
      } catch (err) {
        console.error("report error:", err);
        alert(err.response?.data?.message || "report error");
      }
    };
    FetchReport();
  }, [Id,showReport,token]);

  return (
    <div className="Report_Header">
      <p className="Text_Heder">Fix Chang</p>

      <p>แจ้งปัญหาการใช้งาน</p>

      <p>พบปัญหาในการใช้บริการ แจ้งให้เราทราบเพื่อช่วยแก้ไข</p>

      <form className="Report_Body" onSubmit={HandleSubmitReport}>
        <p>ประเภทปัญหา</p>

        <select
          id="reportType"
          name="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          <option value="">-- เลือกประเภทปัญหา --</option>

          {ReportHeader.map((item, index) => (
            <option key={item} value={item}>
              {ReportHeaderThai[index]}
            </option>
          ))}
        </select>

        <p>หัวข้อรายงาน</p>

        <input
          className="Title_Report"
          placeholder="ระบุหัวข้อที่ต้องการแจ้ง"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <p>รายละเอียดปัญหา</p>

        <textarea
          className="Report_Detail"
          placeholder="อธิบายรายละเอียดของปัญหาที่พบ..."
          value={Description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <p>
          โปรดตรวจสอบข้อมูลก่อนส่งรายงาน
          เจ้าหน้าที่จะตรวจสอบและดำเนินการให้เร็วที่สุด
        </p>

        <button type="submit" disabled={sending}>
          {sending ? "กำลังส่งรายงาน..." : "ส่งรายงาน"}
        </button>
      </form>
      <button className="Report_History_Button" onClick={() => SetShowReport(true)}>
        แสดงรายการคำร้องของฉัน
      </button>

{showReport && (
  <div
    className="modal-overlay"
    onClick={() => SetShowReport(false)}
  >
    <div
      className="modal-box"
      onClick={(e) => e.stopPropagation()}
    >
      {/* ปุ่มปิด */}
      <button
        type="button"
        className="close-modal"
        onClick={() => SetShowReport(false)}
        aria-label="ปิดหน้าต่าง"
      >
        <X size={20} />
      </button>

      {/* Modal Title */}
      <div className="modal-title">
        <h2>ประวัติการแจ้งปัญหาของฉัน</h2>
        <p>รายการคำร้องที่คุณเคยส่งเข้ามา</p>
      </div>

      {/* รายการรายงาน */}
      <div className="modal-header">
        {myreport.length === 0 ? (
          <p>คุณยังไม่มีรายการแจ้งปัญหา</p>
        ) : (
          myreport.map((item) => (
            <div key={item.Report_Id} className="report-item">
              <p>หมายเลขคำร้อง: {item.Report_Id}</p>
              <p>ประเภท: {item.Category}</p>
              <p>หัวข้อ: {item.Title}</p>
              <p>รายละเอียด: {item.Description}</p>
              <p>สถานะ: {item.Status}</p>
              <p>
                ข้อความจากเจ้าหน้าที่:{" "}
                {item.Admin_Reply || "ยังไม่มีข้อความตอบกลับ"}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  </div>
)}

    </div>
  );
}
