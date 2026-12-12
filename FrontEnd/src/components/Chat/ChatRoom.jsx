import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PriceOfferModal from "./PriceOfferModal";
import Boq from "./Boq.jsx";
import "./ChatRoom.css";
import useMatchedOrder from "./useMatchedOrder";
import { api } from "../../api.js";

export default function ChatRoom({
  room,
  messages,
  onSendMessage,
  currentUserId,
  isTechnician,
  onSendOffer,
  onAcceptOffer,
  onRejectOffer,
  showOfferModal,
  setShowOfferModal,
  otherUserId,
}) {
  //state-useState------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const [hasBoq, setHasBoq] = useState(null);
  const lastMessage = messages[messages.length - 1];
  const [checkingBoq, setCheckingBoq] = useState(false);
  const [showBOQ, setShowBOQ] = useState(false);
  const Tech_Id = room ? (isTechnician ? currentUserId : otherUserId) : null;
  const User_Id = room ? (isTechnician ? otherUserId : currentUserId) : null;
  const navigate = useNavigate();
  // useMatchedOrder----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  const { orderId, orderStatus, loading, error } = useMatchedOrder(
    Tech_Id,
    room?.Service_Id,
    User_Id,
  );

  // ตรวจสอบสถานะ Order
  const isOrderCompleted = orderStatus === "COMPLETED";

  // สถานะที่อนุญาตให้เสนอราคาใหม่
  const allowedOfferStatuses = ["COMPLETED", "CANCELLED"];

  // ป้องกันกรณี messages ยังไม่มีข้อมูล
  const chatMessages = Array.isArray(messages) ? messages : [];

  // 1. หา PRICE_OFFER ล่าสุดจาก Chat_Id
  const latestPriceOffer = chatMessages
    .filter((msg) => msg.Type === "PRICE_OFFER")
    .reduce((latest, current) => {
      if (!latest || Number(current.Chat_Id) > Number(latest.Chat_Id)) {
        return current;
      }

      return latest;
    }, null);

  // 2. ค้นหา PRICE_ACCEPT หรือ PRICE_REJECT
  // ที่เกิดขึ้นหลัง PRICE_OFFER ล่าสุด
  const offerResponses = latestPriceOffer
    ? chatMessages
        .filter(
          (msg) =>
            Number(msg.Chat_Id) > Number(latestPriceOffer.Chat_Id) &&
            ["PRICE_ACCEPT", "PRICE_REJECT"].includes(msg.Type),
        )
        .sort((a, b) => Number(a.Chat_Id) - Number(b.Chat_Id))
    : [];

  // 3. ตรวจสอบว่า PRICE_OFFER ล่าสุดได้รับคำตอบหรือยัง
  const offerResponse = offerResponses[0] || null;

  const isPriceOfferPending =
    latestPriceOffer !== null && offerResponse === null;

  // 4. ตรวจสอบสิทธิ์เสนอราคาใหม่
  const canOfferAgain =
    allowedOfferStatuses.includes(orderStatus) && !isPriceOfferPending;

  // 5. ตรวจสอบสิทธิ์สร้าง BOQ
  // อนุญาตให้สร้าง BOQ เมื่อ Order เป็น ACCEPTED
  // และ PRICE_OFFER ล่าสุดได้รับคำตอบแล้ว
  const canCreateBoq =
    orderStatus === "ACCEPTED" && !isPriceOfferPending && hasBoq === false;

  //useEffect Preview----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setPreviewUrl(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [file]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!orderId) {
      setHasBoq(false);
      return;
    }

    let cancelled = false;

    const checkBoq = async () => {
      try {
        setCheckingBoq(true);

        const response = await api.get(`/readboqorder/${orderId}`);

        if (cancelled) return;

        setHasBoq(Boolean(response.data.result));
      } catch (err) {
        if (cancelled) return;

        if (err.response?.status === 404) {
          // ยังไม่มี BOQ
          setHasBoq(false);
        } else {
          // ตรวจสอบไม่สำเร็จ
          console.error("Check BOQ Error:", err);
          setHasBoq(null);
        }
      } finally {
        if (!cancelled) {
          setCheckingBoq(false);
        }
      }
    };

    checkBoq();

    return () => {
      cancelled = true;
    };
  }, [orderId, messages]);

  //-------------------------
  //Function HandleSend
  //-------------------------
  if (!room) {
    return <p></p>;
  }
  function handleSend() {
    if (text.trim() === "" && !file) return;

    onSendMessage(text, file);
    setText("");
    setFile(null);
    fileInputRef.current.value = "";
  }
  //--------------------------------
  //Function handleFileChange
  //--------------------------------

  function handleFileChange(e) {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
  }
  //-----------
  function handleCancelFile() {
    setFile(null);
    fileInputRef.current.value = "";
  }

  function formatTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("th-TH", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  //------------------------
  //handle BOQ
  //------------------------
  const handleViewBoq = async (msg) => {
    try {
      const response = await api.get(`/readboqorder/${msg}`);
      // setViewingBoq(response.data.result);
      console.log(response.data.result);
      navigate(`/BOQPreview`, {
        state: { items: mapItemsForPdf(response.data.result.Items) },
      });
    } catch (err) {
      console.error(err.response?.data?.message || err.message);
    }
  };

  function mapItemsForPdf(items) {
    return items.map((item) => ({
      id: item.BOQ_Item_Id,
      name: item.Name,
      quantity: item.Quantity,
      unitPrice: item.Unit_Price,
      unit: item.Unit,
      description: item.Description,
    }));
  }

  //------------------------
  //UI
  //------------------------
  return (
    <div className="chat-room">
      <div className="chat-header">
        <p className="HeaderName">
          <img
            className="AvatarOther"
            src={`http://localhost:3000/uploads/${room.otherUserAvatar}`}
            alt=""
          />
          {room.otherUserName}
        </p>
      </div>

      <div className="chat-messages">
        {messages.map((msg) => {
          const isMine = msg.Sender_Id === currentUserId;
          return (
            <div
              key={msg.Chat_Id}
              className={`message ${isMine ? "mine" : "theirs"}`}
            >
              <div className="message-bubble-wrapper">
                {msg.Type === "IMAGE" && (
                  <img
                    className="MessageImage"
                    src={`http://localhost:3000/uploads/${msg.Image}`}
                    width={200}
                  />
                )}

                {msg.Type === "PRICE_OFFER" && (
                  <div>
                    <p className={`message ${isMine ? "mine" : "theirs"}`}>
                      ราคาเสนอ
                      {msg.Price}บาท
                      <br />
                      วันที่ทำงาน: {formatDate(msg.Work_Date)} -{" "}
                      {formatDate(msg.Work_Date_End)}
                    </p>
                    {!isMine && (
                      <>
                        <button onClick={() => onAcceptOffer(msg)}>
                          ยอมรับ
                        </button>
                        <button onClick={() => onRejectOffer(msg)}>
                          ปฏิเสธ
                        </button>
                      </>
                    )}
                  </div>
                )}

                {msg.Type === "MESSAGE" &&
                  msg.Message?.split(":")[0] === "BOQ_CREATED" && (
                    <button
                      onClick={() => handleViewBoq(msg.Message.split(":")[1])}
                    >
                      ดูใบเสนอราคา
                    </button>
                  )}

                {msg.Type === "MESSAGE" &&
                  msg.Message?.split(":")[0] !== "BOQ_CREATED" && (
                    <p
                      className={`BubbleMessage ${isMine ? "mine" : "theirs"}`}
                    >
                      {msg.Message}
                    </p>
                  )}

                {msg.Type === "PRICE_ACCEPT" && (
                  <div className="PRICE_ACCEPT">
                    ยอมรับข้อเสนอราคาแล้ว
                    <p>ราคา: {msg.Price} บาท</p>
                    วันที่ทำงาน: {formatDate(msg.Work_Date)} -{" "}
                    {formatDate(msg.Work_Date_End)}
                  </div>
                )}

                {msg.Type === "PRICE_REJECT" && (
                  <div className="PRICE_REJECT">
                    ปฏิเสธข้อเสนอราคา
                    <p>ราคา: {msg.Price} บาท</p>
                    วันที่ทำงาน: {formatDate(msg.Work_Date)} -{" "}
                    {formatDate(msg.Work_Date_End)}
                  </div>
                )}

                <p className="message-time">{formatTime(msg.Created_At)}</p>
              </div>
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {showOfferModal && (
        <div className="chat-offer-modal">
          <PriceOfferModal
            onSubmit={onSendOffer}
            onCancel={() => setShowOfferModal(false)}
            Service_Id={room.Service_Id}
          />
        </div>
      )}

      {showBOQ && (
        <div className="chat-Boq-modal">
          <Boq
            onCancel={() => setShowBOQ(false)}
            showBOQ={showBOQ}
            setShowBOQ={setShowBOQ}
            orderId={orderId}
            onSendMessage={onSendMessage}
          />
        </div>
      )}

      <div className="chat-input">
        {previewUrl && (
          <div className="chat-image-preview">
            <img src={previewUrl} alt="ตัวอย่างรูปภาพ" />
            <button type="button" onClick={handleCancelFile}>
              ยกเลิก
            </button>
          </div>
        )}

        <div className="chat-input-controls">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={showOfferModal}
            className="chat-file-input"
          />

          <input
            className="chat-text-input"
            type="text"
            value={text}
            placeholder="พิมพ์ข้อความ..."
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
            disabled={showOfferModal}
          />

          <button
            className="chat-send-button"
            onClick={handleSend}
            disabled={showOfferModal}
          >
            ส่ง
          </button>

          {isTechnician && canOfferAgain && (
            <button
              className="chat-offer-button"
              onClick={() => setShowOfferModal(true)}
              disabled={showOfferModal || loading}
              title="เสนอราคา"
            >
              เสนอราคา
            </button>
          )}
          {isTechnician && (
            <button
              className="chat-boq-button"
              onClick={() => setShowBOQ(!showBOQ)}
              disabled={
                showOfferModal ||
                loading ||
                checkingBoq ||
                !orderId ||
                !canCreateBoq
              }
              title={
                checkingBoq
                  ? "กำลังตรวจสอบ BOQ"
                  : hasBoq
                    ? "Order นี้มี BOQ แล้ว ไม่สามารถสร้างซ้ำได้"
                    : isPriceOfferPending
                      ? "กรุณารอการตอบรับหรือปฏิเสธข้อเสนอก่อน"
                      : orderStatus !== "ACCEPTED"
                        ? "ต้องมี Order สถานะ ACCEPTED ก่อน"
                        : "สร้างรายการ"
              }
            >
              {showBOQ ? "ปิดรายการ" : "สร้างรายการ"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
