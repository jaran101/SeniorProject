import React from "react";
import { Pencil, Trash2, UserPlus} from "lucide-react";
import "./ManageUser.css";
import { useState } from "react";
import AddUser from "./AddUser";
import { api } from "../../api.js";
export default function ManageUser({ allUser = [] }) {
  const [users, setUsers] = React.useState(allUser);
  const [showAddUser, setShowAddUser] = useState(false);
  const HandleDelete = async (userId) => {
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

  return (
    <div className="table-container">
      <h1>รายชื่อผู้ใช้งาน</h1>
    <div className="user-filter">
      <button className="add-user-btn" onClick={() => setShowAddUser(true)}>
        <UserPlus size={18} />
        เพิ่มผู้ใช้งาน
      </button>
    </div>
      <div className="table-scroll">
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
            {allUser.length > 0 ? (
              allUser.map((user) => (
                <tr key={user.Users_Id}>
                  <td>{user.Users_Id}</td>

                  <td>
                    <div className="text-ellipsis">
                      {user.Profile?.First_Name}
                    </div>
                  </td>

                  <td>
                    <div className="text-ellipsis">
                      {user.Profile?.Last_Name}
                    </div>
                  </td>

                  <td>{user.Profile?.Phone}</td>

                  <td>
                    <div className="text-ellipsis">{user.Email}</div>
                  </td>

                  <td>{user.Role}</td>

                  <td>
                    <div>
                      <Pencil
                        className="Edit_Icon"
                        size={18}
                        onClick={() => HandleEdit(user.Users_Id)}
                      />
                    </div>
                  </td>

                  <td>
                    <div>
                      <Trash2
                        className="Delete_Icon"
                        size={18}
                        onClick={() => HandleDelete(user.Users_Id)}
                      />
                    </div>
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
      {showAddUser && (
  <AddUser
    onClose={() => setShowAddUser(false)}
    onUserAdded={(newUser) => {
      if (newUser) {
        setUsers((prevUsers) => [
          newUser,
          ...prevUsers,
        ]);
      }
    }}
  />
)}
    </div>
  );
}
