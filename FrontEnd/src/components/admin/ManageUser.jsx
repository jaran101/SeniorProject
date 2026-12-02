import React from "react";
import { Pencil, Trash2 } from "lucide-react";
import "./ManageUser.css";

export default function ManageUser({ allUser = [] }) {
  return (
    <div className="table-container">
      <h1>รายชื่อผู้ใช้งาน</h1>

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
    </div>
  );
}
