
import { useEffect, useState } from "react";
import { api } from "../../api.js";
import { X, Upload, UserRound } from "lucide-react";
import "./UpdateUser.css";

export default function UpdateUser({ id, onClose, onSave }) {
  const [profile, setProfile] = useState({
    First_Name: "",
    Last_Name: "",
    Phone: "",
    Gender: "",
    Birth_Date: "",
    Avatar: null,
  });

  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);

  // ดึงข้อมูลโปรไฟล์
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/readprofile/${id}`);

        const data = response.data.result;

        setProfile({
          First_Name: data.First_Name || "",
          Last_Name: data.Last_Name || "",
          Phone: data.Phone || "",
          Gender: data.Gender || "",
          Birth_Date: data.Birth_Date
            ? data.Birth_Date.substring(0, 10)
            : "",
          Avatar: null,
        });
        if (data.Avatar) {
          setPreview(
            `http://localhost:3000/uploads/${data.Avatar}`
          );
        }
      } catch (error) {
        console.error(
          "Fetch profile error:",
          error.response?.data || error.message
        );

        alert("ไม่สามารถโหลดข้อมูลโปรไฟล์ได้");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProfile();
  }, [id]);

  // เปลี่ยนข้อมูลใน Input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // เลือกรูป Avatar
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setProfile((prev) => ({
      ...prev,
      Avatar: file,
    }));

    setPreview(URL.createObjectURL(file));
  };

  // บันทึกข้อมูล
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!profile.First_Name.trim() || !profile.Last_Name.trim()) {
      alert("กรุณากรอกชื่อและนามสกุล");
      return;
    }

    await onSave({
      ...profile,
    });
  };

  if (loading) {
    return (
      <div className="update-user-overlay">
        <div className="update-user-modal">
          กำลังโหลดข้อมูล...
        </div>
      </div>
    );
  }

  return (
    <div className="update-user-overlay" onClick={onClose}>
      <form
        className="update-user-modal"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="update-user-header">
          <h2>แก้ไขข้อมูลผู้ใช้งาน</h2>

          <button
            type="button"
            className="update-user-close"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        {/* รูปโปรไฟล์ */}
        <div className="update-user-avatar">
          {preview ? (
            <img src={preview} alt="Avatar" />
          ) : (
            <UserRound size={45} />
          )}

          <label className="update-avatar-upload">
            <Upload size={16} />
            เปลี่ยนรูปโปรไฟล์

            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
            />
          </label>
        </div>

        <label>ชื่อ</label>
        <input
          name="First_Name"
          value={profile.First_Name}
          onChange={handleChange}
          required
        />

        <label>นามสกุล</label>
        <input
          name="Last_Name"
          value={profile.Last_Name}
          onChange={handleChange}
          required
        />

        <label>เบอร์โทรศัพท์</label>
        <input
          name="Phone"
          type="tel"
          value={profile.Phone}
          onChange={handleChange}
        />

        <label>เพศ</label>
        <select
          name="Gender"
          value={profile.Gender}
          onChange={handleChange}
        >
          <option value="">เลือกเพศ</option>
          <option value="MALE">ชาย</option>
          <option value="FEMALE">หญิง</option>
          <option value="OTHER">อื่น ๆ</option>
        </select>

        <label>วันเกิด</label>
        <input
          type="date"
          name="Birth_Date"
          value={profile.Birth_Date}
          onChange={handleChange}
        />

        <div className="update-user-actions">
          <button type="button" onClick={onClose}>
            ยกเลิก
          </button>

          <button type="submit">
            บันทึกการแก้ไข
          </button>
        </div>
      </form>
    </div>
  );
}
