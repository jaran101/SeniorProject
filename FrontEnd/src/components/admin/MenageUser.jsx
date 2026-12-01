import React from "react";
import { Pencil, Trash2 } from "lucide-react";


export default function MenageUser({ allUser = []}) {
    return(
        <div>
                 <h1>รายชื่อผู้ใช้งาน:</h1>
      <div className="Table_Data">
        <table>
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
            {allUser?.map((user) => (
              <tr key={user.Users_Id}>
                <td>{user.Users_Id}</td>

                <td>
                  <div className="text-ellipsis">
                    {user.Profile?.First_Name}
                  </div>
                </td>

                <td>
                  <div className="text-ellipsis">{user.Profile?.Last_Name}</div>
                </td>

                <td>{user.Profile?.Phone}</td>

                <td className="email-column">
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
            ))}
          </tbody>
        </table>
      </div>
        </div>
    )
}