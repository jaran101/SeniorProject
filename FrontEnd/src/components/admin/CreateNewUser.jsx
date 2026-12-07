import { useState, useEffect } from "react";
import { api } from "../../api.js";
import {
  UserRoundPlus,
  UserRound,
  Phone,
  CalendarDays,
  Users,
  Save,
  ArrowLeft,
  X
} from "lucide-react";
import "./CreateNewUser.css";

export default function Newprofile({ id, onClose, fetchData }) {
  const user = JSON.parse(localStorage.getItem("user"));
  const Users_Id = user?.payload?.id;
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    First_Name: "",
    Last_Name: "",
    Phone: "",
    Gender: "",
    Birth_Date: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState("");
  // รับค่าจาก Input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  useEffect(() => {
    if (avatar instanceof File) {
      const imageUrl = URL.createObjectURL(avatar);

      setPreview(imageUrl);

      return () => {
        URL.revokeObjectURL(imageUrl);
      };
    }

    setPreview("");
  }, [avatar]);

  // ส่งข้อมูลไป Backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (!Users_Id) {
        throw new Error("ไม่พบข้อมูลผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่");
      }

      const response = await api.post(
        "/newprofile",
        {
          Users_Id: id,
          First_Name: formData.First_Name,
          Last_Name: formData.Last_Name,
          Phone: formData.Phone,
          Gender: formData.Gender,
          Birth_Date: formData.Birth_Date || null,
        },
        {
          headers: {
            authorization: token,
          },
        },
      );

      //   console.log("Create Profile:", response.data.result);

      setMessage("เพิ่มโปรไฟล์สำเร็จ!");

      // ล้างข้อมูลในฟอร์ม
      setFormData({
        First_Name: "",
        Last_Name: "",
        Phone: "",
        Gender: "",
        Birth_Date: "",
      });
      await fetchData();

      onClose?.();
    } catch (err) {
      console.error("Create Profile Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "เกิดข้อผิดพลาดในการเพิ่มโปรไฟล์",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Overlay แสดงเฉพาะตอนกำลังบันทึก */}
      {loading && (
        <div className="profile-overlay">
          <div className="profile-loading">
            <div className="profile-spinner"></div>
            <h3>กำลังบันทึกโปรไฟล์</h3>
            <p>กรุณารอสักครู่...</p>
          </div>
        </div>
      )}

      {/* หน้าฟอร์มเพิ่มโปรไฟล์ */}
      <div className="profile-overlay">
        <div className="newprofile-container">
          <div className="newprofile-card">
            {/* Header */}
            <div className="newprofile-header">
                <div className="xx">
                  <X className="XXX" onClick={() => onClose()}/>
                </div>
              <div className="newprofile-icon">
              
                {preview ? (
                  <img
                    className="img_Preview"
                    src={preview}
                    alt="Profile Preview"
                  />
                ) : (
                  <UserRoundPlus size={30} />
                )}
              </div>

              <h2>เพิ่มโปรไฟล์</h2>
              <label htmlFor="input_Img" className="upload-btn">
                เลือกรูป
              </label>
              <p>กรุณากรอกข้อมูลส่วนตัวของคุณให้ครบถ้วน</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="newprofile-form">
                <div className="newprofile-group">
                  <label>
                    ชื่อ <span>*</span>
                  </label>
                  <div className="newprofile-input">
                    <UserRound size={19} />
                    <input
                      type="text"
                      name="First_Name"
                      placeholder="กรอกชื่อของคุณ"
                      value={formData.First_Name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="newprofile-group">
                  <label>
                    นามสกุล <span>*</span>
                  </label>
                  <div className="newprofile-input">
                    <UserRound size={19} />
                    <input
                      type="text"
                      name="Last_Name"
                      placeholder="กรอกนามสกุลของคุณ"
                      value={formData.Last_Name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="newprofile-group">
                  <label>
                    เบอร์โทรศัพท์ <span>*</span>
                  </label>
                  <div className="newprofile-input">
                    <Phone size={19} />
                    <input
                      type="tel"
                      name="Phone"
                      placeholder="กรอกเบอร์โทรศัพท์"
                      value={formData.Phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="newprofile-group">
                  <label>
                    เพศ <span>*</span>
                  </label>
                  <div className="newprofile-input">
                    <Users size={19} />
                    <select
                      name="Gender"
                      value={formData.Gender}
                      onChange={handleChange}
                      required
                    >
                      <option value="">เลือกเพศ</option>
                      <option value="MALE">ชาย</option>
                      <option value="FEMALE">หญิง</option>
                      <option value="OTHER">อื่น ๆ</option>
                    </select>
                  </div>
                </div>

                <div className="newprofile-group full-width">
                  <label>วันเกิด</label>
                  <div className="newprofile-input">
                    <CalendarDays size={19} />
                    <input
                      type="date"
                      name="Birth_Date"
                      value={formData.Birth_Date}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div>
                  <input
                    hidden
                    id="input_Img"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      setAvatar(e.target.files?.[0] || null);
                    }}
                  />
                </div>
              </div>
              {message && <p className="newprofile-success">{message}</p>}

              {error && <p className="newprofile-error">{error}</p>}
              <button
                type="submit"
                className="newprofile-submit"
                disabled={loading}
              >
                <Save size={19} />
                {loading ? "กำลังบันทึก..." : "บันทึกโปรไฟล์"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
