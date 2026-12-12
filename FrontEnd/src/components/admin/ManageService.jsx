import "./ManageService.css"
export default function ManageService({
  allService = [],
  token,
  onDeleteService,
}) {
  return (
    <div className="Service-container">
      <h1>บริการทั้งหมด</h1>

      <div className="Div-service">
        {allService.length > 0 ? (
          allService.map((service) => (
            <div
              className="Service-list"
              key={service.Service_Id}
            >
              <img
                className="Service-image"
                src={`http://localhost:3000/uploads/${service.Image}`}
                alt={service.Title || "รูปภาพบริการ"}
              />

              <p>ชื่อบริการ: {service.Title}</p>
              <p>รายละเอียด: {service.Description}</p>
              <p>ราคา: {service.Price}</p>
              <p>หมวดหมู่: {service.Category}</p>

              <p>
                ผู้ให้บริการ: {service.User?.Profile?.First_Name || "-"}{" "}
                {service.User?.Profile?.Last_Name || ""}
              </p>

              <button
                onClick={() =>
                  onDeleteService(service.Service_Id)
                }
              >
                ลบ
              </button>
            </div>
          ))
        ) : (
          <p>ยังไม่มีข้อมูลบริการ</p>
        )}
      </div>
    </div>
  );
}