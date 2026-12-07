
import { useState, useEffect } from "react";
import { getReportText } from "../../utils/getReportText.js";
import { getCategory } from "../../utils/getCategoryText.js";
import { api } from "../../api";
import "./ReadReport.css";

import {
  ListFilter,
  CheckCircle2,
  Clock,
  LoaderCircle,
} from "lucide-react";

export default function ReadeReport({ Report = [], token }) {
  const [reports, setReports] = useState(Report);
  const [loadingId, setLoadingId] = useState(null);

  const [showReply, setShowReply] = useState(false);
  const [reply, setReply] = useState("");
  const [selectedReportId, setSelectedReportId] = useState(null);

  const [statusFilter, setStatusFilter] = useState("ALL");

  // อัปเดตข้อมูลเมื่อได้รับ Report ใหม่จาก Parent
  useEffect(() => {
    setReports(Report);
  }, [Report]);

  // กรองรายการตามสถานะ
  const filteredReport = reports.filter((item) => {
    if (statusFilter === "ALL") return true;
    return item.Status === statusFilter;
  });

  // นับจำนวนแต่ละสถานะ
  const pendingCount = reports.filter(
    (item) => item.Status === "PENDING",
  ).length;

  const inProgressCount = reports.filter(
    (item) => item.Status === "IN_PROGRESS",
  ).length;

  const resolvedCount = reports.filter(
    (item) => item.Status === "RESOLVED",
  ).length;

  // ปิด Modal และล้างข้อมูล
  const closeReplyModal = () => {
    if (loadingId !== null) return;

    setShowReply(false);
    setReply("");
    setSelectedReportId(null);
  };

  // อัปเดตสถานะ Report
  const handleupdatereport = async (
    Report_Id,
    nextStatus,
    Admin_Reply,
  ) => {
    try {
      setLoadingId(Report_Id);

      const user = JSON.parse(localStorage.getItem("user"));
      const Users_Id = user?.payload?.id;

      if (!Users_Id) {
        throw new Error("ไม่พบข้อมูลผู้ดูแลระบบ กรุณาเข้าสู่ระบบใหม่");
      }

      const response = await api.patch(
        `/updatereport/${Report_Id}`,
        {
          Users_Id,
          Status: nextStatus,
          Admin_Reply,
        },
        {
          headers: {
            authorization: token,
          },
        },
      );

      // อัปเดตข้อมูลบนหน้าจอทันที
      setReports((prev) =>
        prev.map((item) =>
          item.Report_Id === Report_Id
            ? {
                ...item,
                Status: nextStatus,
                Admin_Reply,
              }
            : item,
        ),
      );

      console.log("Update Success:", response.data);

      // ปิด Modal หลังบันทึกสำเร็จ
      setShowReply(false);
      setReply("");
      setSelectedReportId(null);

      alert("อัปเดตสถานะเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Update report error:", err);

      alert(
        err.response?.data?.message ||
          err.message ||
          "อัปเดตสถานะไม่สำเร็จ",
      );
    } finally {
      setLoadingId(null);
    }
  };

  // ปุ่มดำเนินการ
  const handleProcess = (item) => {
    handleupdatereport(
      item.Report_Id,
      "IN_PROGRESS",
      "รับทราบปัญหาแล้ว กำลังตรวจสอบสาเหตุ",
    );
  };

  // เปิด Modal ตอบกลับ
  const handleOpenReply = (Report_Id) => {
    setSelectedReportId(Report_Id);
    setReply("");
    setShowReply(true);
  };

  // ส่งผลการดำเนินการ
  const handleSubmitReply = () => {
    if (!reply.trim() || !selectedReportId) return;

    handleupdatereport(
      selectedReportId,
      "RESOLVED",
      reply.trim(),
    );
  };

  // ปุ่มจัดการสถานะ
  const renderActionButton = (item) => {
    if (item.Status === "PENDING") {
      return (
        <button
          type="button"
          className="btn-process"
          onClick={() => handleProcess(item)}
          disabled={loadingId === item.Report_Id}
        >
          {loadingId === item.Report_Id
            ? "กำลังอัปเดต..."
            : "ดำเนินการ"}
        </button>
      );
    }

    if (item.Status === "IN_PROGRESS") {
      return (
        <button
          type="button"
          className="btn-complete"
          onClick={() => handleOpenReply(item.Report_Id)}
          disabled={loadingId === item.Report_Id}
        >
          เสร็จสิ้น
        </button>
      );
    }

    if (item.Status === "RESOLVED") {
      return (
        <button
          type="button"
          className="btn-resolved"
          disabled
        >
          แก้ไขเรียบร้อย
        </button>
      );
    }

    return <span>-</span>;
  };

  return (
    <div className="Report_Container">
      <h2>รายการแจ้งปัญหาจากผู้ใช้งาน</h2>

      {/* Filter สถานะ */}
      <div className="report-filter">
        <button
          type="button"
          className={`filter-button ${
            statusFilter === "ALL" ? "active" : ""
          }`}
          onClick={() => setStatusFilter("ALL")}
        >
          <ListFilter size={17} />
          <span>ทั้งหมด</span>
          <span className="filter-count">{reports.length}</span>
        </button>

        <button
          type="button"
          className={`filter-button ${
            statusFilter === "RESOLVED" ? "active" : ""
          }`}
          onClick={() => setStatusFilter("RESOLVED")}
        >
          <CheckCircle2 size={17} />
          <span>แก้ไขแล้ว</span>
          <span className="filter-count">{resolvedCount}</span>
        </button>

        <button
          type="button"
          className={`filter-button ${
            statusFilter === "PENDING" ? "active" : ""
          }`}
          onClick={() => setStatusFilter("PENDING")}
        >
          <Clock size={17} />
          <span>รอดำเนินการ</span>
          <span className="filter-count">{pendingCount}</span>
        </button>

        <button
          type="button"
          className={`filter-button ${
            statusFilter === "IN_PROGRESS" ? "active" : ""
          }`}
          onClick={() => setStatusFilter("IN_PROGRESS")}
        >
          <LoaderCircle size={17} />
          <span>กำลังดำเนินการ</span>
          <span className="filter-count">{inProgressCount}</span>
        </button>
      </div>

      {/* รายการแจ้งปัญหา */}
      {reports.length === 0 ? (
        <p className="report-empty">ยังไม่มีรายการแจ้งปัญหา</p>
      ) : filteredReport.length === 0 ? (
        <p className="report-empty">
          ไม่พบรายการแจ้งปัญหาในสถานะนี้
        </p>
      ) : (
        <>
          {/* ตารางสำหรับคอมพิวเตอร์และแท็บเล็ต */}
          <div className="Report_Table_Wrapper">
            <table className="Report_Table">
              <thead>
                <tr>
                  <th>ลำดับ</th>
                  <th>ประเภทปัญหา</th>
                  <th>หัวข้อ</th>
                  <th>รายละเอียด</th>
                  <th>สถานะ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>

              <tbody>
                {filteredReport.map((item, index) => (
                  <tr key={item.Report_Id}>
                    <td>{index + 1}</td>
                    <td>{getCategory(item.Category)}</td>
                    <td>{item.Title}</td>
                    <td>{item.Description}</td>
                    <td>{getReportText(item.Status)}</td>
                    <td>{renderActionButton(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* การ์ดสำหรับโทรศัพท์ */}
          <div className="Report_Mobile_List">
            {filteredReport.map((item, index) => (
              <div
                className="Report_Mobile_Card"
                key={item.Report_Id}
              >
                <div className="Report_Card_Header">
                  <span className="Report_Card_Number">
                    รายการที่ {index + 1}
                  </span>

                  <span className={`Report_Status ${item.Status}`}>
                    {getReportText(item.Status)}
                  </span>
                </div>

                <div className="Report_Card_Content">
                  <div className="Report_Card_Row">
                    <strong>ประเภทปัญหา</strong>
                    <span>{getCategory(item.Category)}</span>
                  </div>

                  <div className="Report_Card_Row">
                    <strong>หัวข้อ</strong>
                    <span>{item.Title}</span>
                  </div>

                  <div className="Report_Description">
                    <strong>รายละเอียด</strong>
                    <p>{item.Description}</p>
                  </div>
                </div>

                <div className="Report_Card_Action">
                  {renderActionButton(item)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Modal ตอบกลับ Admin */}
      {showReply && (
        <div className="modal-overlay">
          <div className="modal-box-Report">
            <div className="modal-header-Report">
              <div>
                <h3>สรุปผลการดำเนินการ</h3>
                <p>
                  กรุณาระบุรายละเอียดการแก้ไขปัญหาให้ผู้ใช้ทราบ
                </p>
              </div>

              <button
                type="button"
                className="close-modal"
                onClick={closeReplyModal}
                disabled={loadingId !== null}
              >
                ×
              </button>
            </div>

            <div className="Body">
              <label htmlFor="adminReply">
                รายละเอียดผลการดำเนินการ
              </label>

              <textarea
                id="adminReply"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="กรุณากรอกผลการดำเนินการ..."
                rows={6}
                disabled={loadingId !== null}
              />

              <span className="reply-hint">
                ข้อความนี้จะแสดงให้ผู้แจ้งปัญหาเห็น
              </span>
            </div>

            <div className="Report_Modal_Actions">
              <button
                type="button"
                className="btn-cance-Report"
                onClick={closeReplyModal}
                disabled={loadingId !== null}
              >
                ยกเลิก
              </button>

              <button
                type="button"
                className="btn-submit-report"
                onClick={handleSubmitReply}
                disabled={!reply.trim() || loadingId !== null}
              >
                {loadingId !== null
                  ? "กำลังส่ง..."
                  : "ส่งผลการดำเนินการ"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
