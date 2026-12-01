import { useState, useEffect } from "react";
import { getReportText } from "../../utils/getReportText.js";
import { getCategory } from "../../utils/getCategoryText.js";
import { api } from "../../api";
import "./ReadReport.css";
import { ListFilter, CheckCircle2, Clock, LoaderCircle } from "lucide-react";
export default function ReadeReport({ Report = [], token }) {
  const [reports, setReports] = useState(Report);
  const [loadingId, setLoadingId] = useState(null);

  const [showReply, setShowReply] = useState(false);
  const [reply, setReply] = useState("");
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const filteredReport = Report.filter((item) => {
    if (statusFilter === "ALL") {
      return true; // แสดงทุกสถานะ
    }
    return item.Status === statusFilter;
  });
  const pendingCount = Report.filter(
    (item) => item.Status === "PENDING",
  ).length;
  const inProgressCount = Report.filter(
    (item) => item.Status === "IN_PROGRESS",
  ).length;
  const resolvedCount = Report.filter(
    (item) => item.Status === "RESOLVED",
  ).length;

  useEffect(() => {
    setReports(Report);
  }, [Report]);

  // อัปเดตสถานะ Report
  const handleupdatereport = async (Report_Id, nextStatus, Admin_Reply) => {
    try {
      setLoadingId(Report_Id);

      const user = JSON.parse(localStorage.getItem("user"));
      const Users_Id = user?.payload?.id;

      const response = await api.patch(
        `/updatereport/${Report_Id}`,
        {
          Users_Id: Users_Id,
          Status: nextStatus,
          Admin_Reply: Admin_Reply,
        },
        {
          headers: {
            authorization: token,
          },
        },
      );

      setReports((prev) =>
        prev.map((item) =>
          item.Report_Id === Report_Id
            ? {
                ...item,
                Status: nextStatus,
                Admin_Reply: Admin_Reply,
              }
            : item,
        ),
      );

      console.log("Update Success:", response.data);

      // ปิด Modal และล้างข้อมูลเมื่อสำเร็จ
      setShowReply(false);
      setReply("");
      setSelectedReportId(null);

      alert("อัปเดตสถานะเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Update report error:", err);
      alert(err.response?.data?.message || "อัปเดตสถานะไม่สำเร็จ");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="Report_Container">
      <h2>รายการแจ้งปัญหาจากผู้ใช้งาน</h2>
      <div className="report-filter">
        <button
          className={`filter-button ${statusFilter === "ALL" ? "active" : ""}`}
          onClick={() => setStatusFilter("ALL")}
        >
          <ListFilter size={17} />
          <span>ทั้งหมด</span>
          <span className="filter-count">{Report.length}</span>
        </button>

        <button
          className={`filter-button ${statusFilter === "RESOLVED" ? "active" : ""}`}
          onClick={() => setStatusFilter("RESOLVED")}
        >
          <CheckCircle2 size={17} />
          <span>แก้ไขแล้ว</span>
          <span className="filter-count">{resolvedCount}</span>
        </button>

        <button
          className={`filter-button ${statusFilter === "PENDING" ? "active" : ""}`}
          onClick={() => setStatusFilter("PENDING")}
        >
          <Clock size={17} />
          <span>รอดำเนินการ</span>
          <span className="filter-count">{pendingCount}</span>
        </button>

        <button
          className={`filter-button ${statusFilter === "IN_PROGRESS" ? "active" : ""}`}
          onClick={() => setStatusFilter("IN_PROGRESS")}
        >
          <LoaderCircle size={17} />
          <span>อยู่ระหว่างดำเนินการ</span>
          <span className="filter-count">{inProgressCount}</span>
        </button>
      </div>
      {reports.length === 0 ? (
        <p>ยังไม่มีรายการแจ้งปัญหา</p>
      ) : (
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
            {filteredReport.map((item, index) => {
              //   console.log("Report ID:", item.Report_Id);
              // console.log("Status:", item.Status);
              // console.log("Status Thai:", getReportText(item.Status));

              return (
                <tr key={item.Report_Id || index}>
                  <td>{index + 1}</td>
                  <td>{getCategory(item.Category)}</td>
                  <td>{item.Title}</td>
                  <td>{item.Description}</td>
                  <td>{getReportText(item.Status)}</td>

                  <td>
                    {item.Status === "PENDING" && (
                      <button
                        className="btn-process"
                        onClick={() =>
                          handleupdatereport(
                            item.Report_Id,
                            "IN_PROGRESS",
                            "รับทราบปัญหาแล้ว กำลังตรวจสอบสาเหตุ",
                          )
                        }
                        disabled={loadingId === item.Report_Id}
                      >
                        {loadingId === item.Report_Id
                          ? "กำลังอัปเดต..."
                          : "ดำเนินการ"}
                      </button>
                    )}

                    {item.Status === "IN_PROGRESS" && (
                      <button
                        className="btn-complete"
                        onClick={() => {
                          setSelectedReportId(item.Report_Id);
                          setShowReply(true);
                        }}
                        disabled={loadingId === item.Report_Id}
                      >
                        เสร็จสิ้น
                      </button>
                    )}

                    {item.Status === "RESOLVED" && (
                      <button className="btn-resolved" disabled>
                        แก้ไขเรียบร้อย
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {/* Modal ตอบกลับ Admin */}

      {showReply && (
        <div className="modal-overlay">
          <div className="modal-box-Report">
            <div className="">
              <div>
                <h3>สรุปผลการดำเนินการ</h3>
                <p>กรุณาระบุรายละเอียดการแก้ไขปัญหาให้ผู้ใช้ทราบ</p>
              </div>

              <button
                type="button"
                className="close-modal"
                onClick={() => {
                  setShowReply(false);
                  setReply("");
                  setSelectedReportId(null);
                }}
              >
                ×
              </button>
            </div>

            <div className="Body">
              <label htmlFor="adminReply">รายละเอียดผลการดำเนินการ</label>

              <textarea
                id="adminReply"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="กรุณากรอกผลการดำเนินการ..."
                rows={6}
              />

              <span className="reply-hint">
                ข้อความนี้จะแสดงให้ผู้แจ้งปัญหาเห็น
              </span>
            </div>

            <div className="">
              <button
                type="button"
                className="btn-cance-Report"
                onClick={() => {
                  setShowReply(false);
                  setReply("");
                  setSelectedReportId(null);
                }}
              >
                ยกเลิก
              </button>

              <button
                type="button"
                className="btn-submit-report"
                onClick={() =>
                  handleupdatereport(selectedReportId, "RESOLVED", reply)
                }
                disabled={!reply.trim() || loadingId === selectedReportId}
              >
                {loadingId === selectedReportId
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
