
import { useState } from "react";
import { api } from "../../api.js";
import { object, string, ref } from "yup";
import { X, UserPlus, Eye, EyeOff } from "lucide-react";
import "./AddUser.css";
import CreateNewUser from "./CreateNewUser.jsx";
export default function AddUser({ onClose, onUserAdded }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("USER");

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [show,setShow]=useState(true);
  // Schema ตรวจสอบข้อมูล
  const addUserSchema = object().shape({
    Email: string()
      .email("รูปแบบอีเมลไม่ถูกต้อง")
      .required("กรุณากรอกอีเมล"),

    Password: string()
      .min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร")
      .required("กรุณากรอกรหัสผ่าน"),

    confirmPassword: string()
      .oneOf([ref("Password")], "รหัสผ่านไม่ตรงกัน")
      .required("กรุณายืนยันรหัสผ่าน"),

    Role: string()
      .oneOf(["USER", "TECHNICIAN"], "กรุณาเลือก Role ให้ถูกต้อง")
      .required("กรุณาเลือก Role"),
  });

  const handleAddUser = async () => {
    setLoading(true);
    setMessage("");
    setErrors({});

    try {
      // ตรวจสอบข้อมูลด้วย Yup
      await addUserSchema.validate(
        {
          Email: email,
          Password: password,
          confirmPassword,
          Role: role,
        },
        { abortEarly: false }
      );

      // ส่งข้อมูลไป Backend
      const response = await api.post(
        "/register",
        {
          Email: email,
          Password: password,
          Role: role,
        },
        {
          headers: {
            authorization: localStorage.getItem("token"),
          },
        }
      );

      if (response.status === 200 || response.status === 201) {
        setMessage("เพิ่มผู้ใช้งานสำเร็จ");

        // ส่งข้อมูลกลับไปยังหน้า ManageUser
        if (onUserAdded) {
          onUserAdded(response.data.user);
        }

        // ปิด Modal
        onClose();
        setShow(true)
      }

    } catch (error) {
      // Error จาก Yup
      if (error.name === "ValidationError") {
        const formattedErrors = {};

        error.inner.forEach((err) => {
          formattedErrors[err.path] = err.message;
        });

        setErrors(formattedErrors);
      } else {
        // Error จาก Backend
        console.error("Error adding user:", error);

        setMessage(
          error.response?.data?.message ||
          error.response?.data?.msg ||
          "ไม่สามารถเพิ่มผู้ใช้งานได้"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="adduser-overlay" onClick={onClose}>
      <div
        className="adduser-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="adduser-header">
          <div className="adduser-title">
            <UserPlus size={23} />
            <h2>เพิ่มผู้ใช้งาน</h2>
          </div>

          <button
            className="adduser-close"
            onClick={onClose}
            type="button"
            disabled={loading}
          >
            <X size={22} />
          </button>
        </div>

        <p className="adduser-description">
          กรอกข้อมูลเพื่อสร้างบัญชีผู้ใช้งานใหม่
        </p>

        {/* Email */}
        <div className="adduser-field">
          <label>Email</label>
          <input
            type="email"
            placeholder="กรอกอีเมล"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={
              errors.Email ? "adduser-input error" : "adduser-input"
            }
          />
          {errors.Email && (
            <p className="adduser-error">{errors.Email}</p>
          )}
        </div>

        {/* Password */}
        <div className="adduser-field">
          <label>รหัสผ่าน</label>

          <div className="adduser-password">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="กรอกรหัสผ่าน"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={
                errors.Password ? "adduser-input error" : "adduser-input"
              }
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {errors.Password && (
            <p className="adduser-error">{errors.Password}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="adduser-field">
          <label>ยืนยันรหัสผ่าน</label>
          <input
            type="password"
            placeholder="กรอกรหัสผ่านอีกครั้ง"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={
              errors.confirmPassword
                ? "adduser-input error"
                : "adduser-input"
            }
          />

          {errors.confirmPassword && (
            <p className="adduser-error">
              {errors.confirmPassword}
            </p>
          )}
        </div>

        {/* Role */}
        <div className="adduser-field">
          <label>ประเภทผู้ใช้งาน</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="adduser-input"
          >
            <option value="USER">ผู้ใช้งานทั่วไป</option>
            <option value="TECHNICIAN">ช่างเทคนิค</option>
          </select>
        </div>

        {message && (
          <p className="adduser-message">{message}</p>
        )}

        <div className="adduser-actions">
          <button
            className="adduser-cancel"
            onClick={onClose}
            disabled={loading}
            type="button"
          >
            ยกเลิก
          </button>

          <button
            className="adduser-submit"
            onClick={handleAddUser}
            disabled={loading}
            type="button"
          >
            <UserPlus size={18} />
            {loading ? "กำลังเพิ่ม..." : "เพิ่มผู้ใช้งาน"}
          </button>
        </div>
      </div>

    </div>
  );
}
