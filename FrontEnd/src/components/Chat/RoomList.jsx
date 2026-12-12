
import "./RoomList.css";
import {
  ChevronsRight,
  ChevronsLeft,
  MessageCircle,
} from "lucide-react";

export default function RoomList({
  rooms = [],
  onSelectRoom,
  disabled,
  isOpen,
  onToggle,
  onClose,
}) {
  function handleClick(room) {
    if (disabled) return;

    onSelectRoom(room);
    onClose();
  }

  function previewMessage(room) {
    if (room.Type === "IMAGE") {
      return "ส่งรูปภาพ";
    }

    if (
      room.Type === "PRICE_OFFER" ||
      room.Type === "PRICE_ACCEPT" ||
      room.Type === "PRICE_REJECT"
    ) {
      return "ข้อเสนอราคา";
    }

    if (room.Message?.split(":")[0] === "BOQ_CREATED") {
      return "ดูใบเสนอราคา";
    }

    return room.Message || "ยังไม่มีข้อความ";
  }

  return (
    <>
      {/* Overlay */}
      <div
        // className={`roomlist-overlay ${isOpen ? "show" : ""}`}
        // onClick={onClose}
      />

      {/* ปุ่มเปิด / ปิด */}
      <button
        type="button"
        className={`roomlist-toggle ${isOpen ? "active" : ""}`}
        onClick={onToggle}
        title={isOpen ? "ซ่อนรายการแชท" : "แสดงรายการแชท"}
      >
        {isOpen ? (
          <ChevronsLeft size={20} />
        ) : (
          <ChevronsRight size={20} />
        )}
      </button>

      {/* Sidebar รายการห้องแชท */}
      <aside
        className={`roomlist-sidebar ${isOpen ? "open" : ""}`}
      >
        <div className="roomlist-header">
          <MessageCircle size={22} />
          <h3>ข้อความแชท</h3>
        </div>

        <div className="roomlist-items">
          {rooms.length === 0 ? (
            <p className="roomlist-empty">
              ยังไม่มีห้องแชท
            </p>
          ) : (
            rooms.map((room) => (
              <button
                type="button"
                key={room.Room_Id}
                onClick={() => handleClick(room)}
                className="Room-Chat"
                disabled={disabled}
              >
                {room.otherUserAvatar ? (
                  <img
                    src={`http://localhost:3000/uploads/${room.otherUserAvatar}`}
                    alt="Avatar"
                    className="Room-Chat-Avatar"
                  />
                ) : (
                  <div className="Room-Chat-Avatar roomlist-no-avatar">
                    <MessageCircle size={22} />
                  </div>
                )}

                <div className="Room-Chat-Info">
                  <span className="roomlist-name">
                    {room.otherUserName}
                  </span>

                  <p className="message-preview">
                    {previewMessage(room)}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </aside>
    </>
  );
}
