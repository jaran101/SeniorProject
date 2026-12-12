import { useState, useEffect, useRef } from "react";
import useSocket from "../hooks/useSocket";
import RoomList from "./RoomList";
import ChatRoom from "./ChatRoom";
import { useLocation } from "react-router-dom";
import "./ChatContainer.css";
import { api } from "../../api.js";

//getOtherUserId----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
function getOtherUserId(room, currentUserId) {
  if (room.Sender_Id === currentUserId) {
    return room.Receiver_Id;
  } else {
    return room.Sender_Id;
  }
}
//chatContainer----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export default function ChatContainer() {
  const socket = useSocket();
  const location = useLocation();
  const [activeRoom, setActiveRoom] = useState(location.state || null);
  const [messages, setMessages] = useState([]);
  const [roomsList, setRoomsList] = useState([]);
  const currentUserId = JSON.parse(localStorage.getItem("user"))?.payload?.id;
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [serviceOwnerId, setServiceOwnerId] = useState(null);
  const [showRoomList, setShowRoomList] = useState(true);
  const hasSentInitialMessage = useRef(false);
  const [order, setOrder] = useState(null);
  //Update last message----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  function updateRoomLastMessage(newMessage) {
    setRoomsList((prev) =>
      prev.map((room) =>
        room.Room_Id === newMessage.Room_Id
          ? {
              ...room,
              Message: newMessage.Message,
              Type: newMessage.Type,
              Image: newMessage.Image,
            }
          : room,
      ),
    );
  }

  //ส่งข้อความครั้งแรก----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  useEffect(() => {
    if (!activeRoom || !socket || hasSentInitialMessage.current) return;

    if (activeRoom.message) {
      hasSentInitialMessage.current = true;
      sendMessage(activeRoom.message);
      setActiveRoom((prev) => ({ ...prev, message: undefined }));
    }
  }, [activeRoom, socket]);

  //รับข้อความ-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  useEffect(() => {
    if (!socket) {
      return;
    }

    function receive_message(newMessage) {
      setMessages((prev) => {
        const exists = prev.some((m) => m.Chat_Id === newMessage.Chat_Id);
        if (exists) {
          return prev.map((m) =>
            m.Chat_Id === newMessage.Chat_Id ? newMessage : m,
          );
        }
        return [...prev, newMessage];
      });
      updateRoomLastMessage(newMessage);
    }

    socket.on("receive_message", receive_message);
    return () => {
      socket.off("receive_message");
    };
  }, [socket]);

  //ดึงประวัติข้อความ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  useEffect(() => {
    if (!activeRoom) return;
    let ignore = false;
    const fetchHistory = async () => {
      try {
        const response = await api.get(`/readmessages/${activeRoom.Room_Id}`, {
          headers: { authorization: localStorage.getItem("token") },
        });
        // console.log("History messages:", response.data?.result);
        if (!ignore) {
          setMessages(response.data.result);
        }
      } catch (err) {
        console.error("Load history failed:", err);
      }
    };

    fetchHistory();
    return () => {
      ignore = true;
    };
  }, [activeRoom]);

  //ดึงห้องสนทนาทั้งหมดของเรา--ใช้ข้อมูลคู่สนทนาด้วย-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const usersId = JSON.parse(localStorage.getItem("user")).payload.id;
        const response = await api.get(`/listmyrooms/${usersId}`, {
          headers: { authorization: localStorage.getItem("token") },
        });

        const rooms = response.data.result;
        const promises = rooms.map((room) => {
          const otherUserId = getOtherUserId(room, usersId);
          return api.get(`/readprofile/${otherUserId}`, {
            headers: { authorization: localStorage.getItem("token") },
          });
        });

        const profileResponses = await Promise.all(promises);

        const roomsWithNames = rooms.map((room, index) => {
          const profile = profileResponses[index].data.result;
          return {
            ...room,
            otherUserName: `${profile.First_Name} ${profile.Last_Name}`,
            otherUserAvatar: profile.Avatar,
          };
        });
        setRoomsList(roomsWithNames);
      } catch (err) {
        console.error(
          "Load rooms failed:",
          err.response?.data?.message || err.message,
        );
      }
    };
    fetchRooms();
  }, []);

  // รีเซ็ตตำแหน่ง Scroll เมื่อเข้าหน้า Chat
  useEffect(() => {
    const content = document.querySelector(".content");

    if (content) {
      content.scrollTop = 0;
    }

    window.scrollTo(0, 0);
  }, [location.pathname]);

  //ส่งข้อความ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  const sendMessage = async (text, file) => {
    if (!activeRoom || !socket) return;
    const otherUserId = getOtherUserId(activeRoom, currentUserId);

    const optimisticMessage = {
      Chat_Id: crypto.randomUUID(),
      Room_Id: activeRoom.Room_Id,
      Sender_Id: currentUserId,
      Receiver_Id: otherUserId,
      Message: text,
      Type: "MESSAGE",
      Image: null,
      Created_At: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMessage]);

    try {
      const formData = new FormData();

      formData.append("Service_Id", activeRoom.Service_Id);
      formData.append("Room_Id", activeRoom.Room_Id);
      formData.append("Sender_Id", currentUserId);
      formData.append("Receiver_Id", otherUserId);
      formData.append("Message", text);

      if (file) {
        formData.append("file", file);
      }

      const response = await api.post("/newmessage", formData, {
        headers: { authorization: localStorage.getItem("token") },
      });
      setMessages((prev) => {
        const filtered = prev.filter(
          (m) => m.Chat_Id !== optimisticMessage.Chat_Id,
        );
        return [...filtered, response.data.result];
      });

      socket.emit("send_message", response.data.result);
      updateRoomLastMessage(response.data.result);
    } catch (error) {
      setMessages((prev) =>
        prev.filter((m) => m.Chat_Id !== optimisticMessage.Chat_Id),
      );
      console.log(error.response?.data?.message);
      alert("ส่งข้อความไม่สำเร็จ กรุณาลองใหม่");
    }
  };
  //ส่งข้อเสนอ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  const sendOffer = async (offerData) => {
    if (!activeRoom || !socket) return;

    try {
      const otherUserId = getOtherUserId(activeRoom, currentUserId);
      const response = await api.post(
        "/offer-price",
        {
          Service_Id: activeRoom.Service_Id,
          Room_Id: activeRoom.Room_Id,
          Sender_Id: currentUserId,
          Receiver_Id: otherUserId,
          Price: offerData.price,
          Work_Date: offerData.startDate,
          Work_Date_End: offerData.endDate,
        },
        {
          headers: { authorization: localStorage.getItem("token") },
        },
      );
      socket.emit("send_message", response.data.result);
      updateRoomLastMessage(response.data.result);
    } catch (error) {
      console.log(error.response?.data?.message);
      console.log("Full error:", error);
      console.log("Response:", error.response);
      console.log("Response data:", error.response?.data);
    }
  };
  //ตอบรับข้อเสนอ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  const acceptOffer = async (offerMessage) => {
    try {
      const response = await api.post(
        "/createorder",
        {
          Users_Id: offerMessage.Receiver_Id,
          Tech_Id: offerMessage.Sender_Id,
          Service_Id: activeRoom.Service_Id,
          Final_Price: offerMessage.Price,
          Work_Date: offerMessage.Work_Date,
          Work_Date_End: offerMessage.Work_Date_End,
          Chat_Id: offerMessage.Chat_Id,
        },
        { headers: { authorization: localStorage.getItem("token") } },
      );
      // console.log(response.data.result);
      setOrder(response.data.result);
      const updateOffer = {
        ...offerMessage,
        Type: "PRICE_ACCEPT",
        Order_Id: response.data.result.Order_Id,
      };
      socket.emit("send_message", updateOffer);
      updateRoomLastMessage(updateOffer);
    } catch (error) {
      console.log(error.response?.data?.message);
    }
  };
  //ปฏิเสธข้อเสนอ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  const rejectOffer = async (offerMessage) => {
    try {
      await api.patch(
        "/rejectPrice",
        { Chat_Id: offerMessage.Chat_Id },
        { headers: { authorization: localStorage.getItem("token") } },
      );
      const updateRejec = {
        ...offerMessage,
        Type: "PRICE_REJECT",
      };
      socket.emit("send_message", updateRejec);
      updateRoomLastMessage(updateRejec);
    } catch (error) {
      console.log(error.response?.data?.message);
    }
  };
  //ดึงข้อมูลช่าง----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  useEffect(() => {
    if (!activeRoom) return;
    let ignore = false;
    const fetchServiceOwner = async () => {
      try {
        const response = await api.get(`/readservice/${activeRoom.Service_Id}`);
        if (!ignore) {
          setServiceOwnerId(response.data.result.Users_Id);
        }
      } catch (err) {
        console.error(err.response?.data?.message || err.message);
      }
    };

    fetchServiceOwner();
    return () => {
      ignore = true;
    };
  }, [activeRoom?.Service_Id]);

  const isTechnician =
    serviceOwnerId !== null && currentUserId === serviceOwnerId;

  //Function join_room----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  useEffect(() => {
    if (!socket || !activeRoom) return;

    socket.emit("join_room", activeRoom.Room_Id);
  }, [socket, activeRoom?.Room_Id]);

  //SubComponent----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

  return (
    <div className="chat-layout">
      {/* แถบเครื่องมือ */}
 
      {/* Sidebar รายการห้องแชท */}
      <RoomList
        rooms={roomsList}
        onSelectRoom={setActiveRoom}
        disabled={showOfferModal}
        isOpen={showRoomList}
        onToggle={() => setShowRoomList((prev) => !prev)}
        onClose={() => setShowRoomList(false)}
      />

      {/* พื้นที่สนทนา */}
      <div className="chat-container">
        <div className="chat-main">
          <ChatRoom
            room={activeRoom}
            messages={messages}
            onSendMessage={sendMessage}
            currentUserId={currentUserId}
            isTechnician={isTechnician}
            onSendOffer={sendOffer}
            onAcceptOffer={acceptOffer}
            onRejectOffer={rejectOffer}
            showOfferModal={showOfferModal}
            setShowOfferModal={setShowOfferModal}
            Service_Id={activeRoom?.Service_Id}
            order={order}
            otherUserId={
              activeRoom ? getOtherUserId(activeRoom, currentUserId) : null
            }
          />
        </div>
      </div>
    </div>
  );
}
