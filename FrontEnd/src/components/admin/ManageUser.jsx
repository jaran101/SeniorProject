import React, { useEffect, useState } from "react";
import { Pencil, Trash2, UserPlus, FileUser, UserRound } from "lucide-react";

import "./ManageUser.css";
import { api } from "../../api.js";
import AddUser from "./AddUser";
import CreateNewUser from "./CreateNewUser.jsx";
import UpdateUser from "./UpdateUser.jsx";

export default function ManageUser({ allUser = [], token, fetchData }) {
  const [users, setUsers] = useState(allUser);
  const [idProfile, setIdProfile] = useState(0);
  const [showAddUser, setShowAddUser] = useState(false);
  const [ShowAddProfile, setShowAddProfile] = useState(false);
  const [UpdateShow, setUpdateShow] = useState(false);
  // อัปเดต users เมื่อข้อมูลจาก Admin เปลี่ยน
  useEffect(() => {
    setUsers(allUser);
  }, [allUser]);

  // ลบผู้ใช้งาน
  const HandleDelete = async (userId) => {
    const confirmDelete = window.confirm("คุณต้องการลบผู้ใช้งานรายนี้หรือไม่?");

    if (!confirmDelete) return;

    try {
      const Users_Id = JSON.parse(localStorage.getItem("user"))?.payload?.id;

      const response = await api.delete("/removeuser", {
        data: {
          Users_Id: Users_Id,
          DeleteUser_Id: userId,
        },                                   
        headers: {
          authorization: localStorage.getItem("token"),
        },
      });

      if (response.status === 200) {
        alert("ลบผู้ใช้งานสำเร็จ");

        setUsers((prevUsers) =>
          prevUsers.filter((user) => user.Users_Id !== Number(userId)),
        );
      }
    } catch (error) {
      console.error("Error deleting user:", error);

      alert(error.response?.data?.message || "เกิดข้อผิดพลาดในการลบผู้ใช้งาน");
    }
  };

  // สร้างโปรไฟล์ให้ผู้ใช้งาน
  const handleNewProfile = (id) => {
    setShowAddProfile(true);
    setIdProfile(id);
  };

  // แก้ไขผู้ใช้งาน
  // ต้องนำ HandleEdit ตัวเดิมของคุณมาใส่ตรงนี้
  const handleEditUser = (userId) => {
    setUpdateShow(true);
    setIdProfile(userId);
  };

  const handleUpdateProfile = async (updatedProfile) => {
    try {
      const adminId = JSON.parse(localStorage.getItem("user"))?.payload?.id;

      const formData = new FormData();

      formData.append("Users_Id", adminId);
      formData.append("First_Name", updatedProfile.First_Name);
      formData.append("Last_Name", updatedProfile.Last_Name);
      formData.append("Phone", updatedProfile.Phone);
      formData.append("Gender", updatedProfile.Gender);
      formData.append("Birth_Date", updatedProfile.Birth_Date || "");

      if (updatedProfile.Avatar) {
        formData.append("file", updatedProfile.Avatar);
      }

      const response = await api.patch(
        `/admineditprofile/${idProfile}`,
        formData,
        {
          headers: {
            authorization: localStorage.getItem("token"),
          },
        },
      );

      alert(response.data.message || "แก้ไขข้อมูลสำเร็จ");

      setUpdateShow(false);
      await fetchData();
    } catch (error) {
      console.error("Update profile error:", error);

      alert(error.response?.data?.message || "ไม่สามารถแก้ไขข้อมูลได้");
    }
  };

  // ปุ่มจัดการผู้ใช้งาน
  const renderUserActions = (user) => (
    <div className="user-actions">
      {user.Profile ? (
        <button
          type="button"
          className="user-action-btn edit-user-btn"
          onClick={() => handleEditUser(user.Users_Id)}
          title="แก้ไขผู้ใช้งาน"
        >
          <Pencil size={18} />
        </button>
      ) : (
        <button
          type="button"
          className="user-action-btn edit-user-btn"
          onClick={() => handleNewProfile(user.Users_Id)}
          title="สร้างโปรไฟล์"
        >
          <FileUser size={19} />
        </button>
      )}

      <button
        type="button"
        className="user-action-btn delete-user-btn"
        onClick={() => HandleDelete(user.Users_Id)}
        title="ลบผู้ใช้งาน"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );

  return (
    <div className="table-container">
      <h1>รายชื่อผู้ใช้งาน</h1>

      {/* ปุ่มเพิ่มผู้ใช้งาน */}
      <div className="user-filter">
        <button className="add-user-btn" onClick={() => setShowAddUser(true)}>
          <UserPlus size={18} />
          เพิ่มผู้ใช้งาน
        </button>
      </div>

      {/* =================================
          DESKTOP TABLE
      ================================= */}

      <div className="table-scroll desktop-user-table">
        <table className="table_user">
          <thead>
            <tr>
              <th>ID</th>
              <th>ชื่อ</th>
              <th>นามสกุล</th>
              <th>เบอร์โทร</th>
              <th>Email</th>
              <th>สิทธิ์</th>
              <th>แก้ไข</th>
              <th>ลบ</th>
            </tr>
          </thead>

          <tbody>
            {users.length > 0 ? (
              users.map((user) => (
                <tr key={user.Users_Id}>
                  <td>{user.Users_Id}</td>

                  <td>
                    <div className="text-ellipsis">
                      {user.Profile?.First_Name || "ไม่พบข้อมูล"}
                    </div>
                  </td>

                  <td>
                    <div className="text-ellipsis">
                      {user.Profile?.Last_Name || "ไม่พบข้อมูล"}
                    </div>
                  </td>

                  <td>{user.Profile?.Phone || "ไม่พบข้อมูล"}</td>

                  <td>
                    <div className="text-ellipsis">{user.Email || "-"}</div>
                  </td>

                  <td>{user.Role || "-"}</td>

                  <td>
                    {user.Profile ? (
                      <button
                        className="user-action-btn edit-user-btn"
                        onClick={() => handleEditUser(user.Users_Id)}
                        title="แก้ไขผู้ใช้งาน"
                      >
                        <Pencil size={18} />
                      </button>
                    ) : (
                      <button
                        className="user-action-btn edit-user-btn"
                        onClick={() => handleNewProfile(user.Users_Id)}
                        title="สร้างโปรไฟล์"
                      >
                        <FileUser size={19} />
                      </button>
                    )}
                  </td>

                  <td>
                    <button
                      className="user-action-btn delete-user-btn"
                      onClick={() => HandleDelete(user.Users_Id)}
                      title="ลบผู้ใช้งาน"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8">ไม่พบข้อมูลผู้ใช้งาน</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* =================================
          MOBILE USER CARDS
      ================================= */}

      <div className="mobile-user-list">
        {users.length > 0 ? (
          users.map((user) => (
            <div className="mobile-user-card" key={user.Users_Id}>
              {/* ส่วนหัวการ์ด */}
              <div className="mobile-user-header">
                <div className="mobile-user-avatar">
                  <UserRound size={27} />
                </div>

                <div className="mobile-user-name">
                  <h3>
                    {user.Profile?.First_Name || "ไม่พบข้อมูล"}{" "}
                    {user.Profile?.Last_Name || ""}
                  </h3>

                  <span>ID: {user.Users_Id}</span>
                </div>

                <span className="mobile-user-role">{user.Role || "-"}</span>
              </div>

              <div className="mobile-user-divider" />

              {/* ข้อมูลผู้ใช้งาน */}
              <div className="mobile-user-info">
                <div className="mobile-user-row">
                  <span>เบอร์โทร</span>
                  <strong>{user.Profile?.Phone || "ไม่พบข้อมูล"}</strong>
                </div>

                <div className="mobile-user-row">
                  <span>Email</span>
                  <strong>{user.Email || "-"}</strong>
                </div>

                <div className="mobile-user-row">
                  <span>ชื่อ</span>
                  <strong>{user.Profile?.First_Name || "ไม่พบข้อมูล"}</strong>
                </div>

                <div className="mobile-user-row">
                  <span>นามสกุล</span>
                  <strong>{user.Profile?.Last_Name || "ไม่พบข้อมูล"}</strong>
                </div>
              </div>

              {/* ปุ่มจัดการ */}
              <div className="mobile-user-actions">
                {renderUserActions(user)}
              </div>
            </div>
          ))
        ) : (
          <div className="mobile-user-empty">ไม่พบข้อมูลผู้ใช้งาน</div>
        )}
      </div>

      {/* =================================
          MODALS
      ================================= */}

      {showAddUser && (
        <AddUser
          onClose={() => setShowAddUser(false)}
          onUserAdded={(newUser) => {
            if (newUser) {
              setUsers((prevUsers) => [newUser, ...prevUsers]);
            }
          }}
        />
      )}

      {ShowAddProfile && (
        <div>
          <CreateNewUser
            id={idProfile}
            onClose={() => setShowAddProfile(false)}
            fetchData={fetchData}
          />
        </div>
      )}

      {UpdateShow && (
        <UpdateUser
          id={idProfile}
          onClose={() => setUpdateShow(false)}
          onSave={handleUpdateProfile}
        />
      )}
    </div>
  );
}
