
import { useState, useRef } from "react";
import Show from "./service/Show";
import "./Home.css";

export default function Home() {
  const [text, setText] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchText, setSearchText] = useState(null);

  const showRef = useRef(null);

  const categories = [
    "งานทั้งหมด",
    "ไฟฟ้า",
    "ประปา",
    "ปรับอากาศ",
    "ทาสี",
    "โครงสร้าง",
    "เฟอร์นิเจอร์",
    "ทำความสะอาด",
    "อื่นๆ",
  ];

  // เลือกประเภทงาน
  const handleSelect = (item) => {
    setSelectedItem(item);
    setSearchText(null);
    setText("");

    if (item === "งานทั้งหมด") {
      setSelectedItem(null);
    }
  };

  // ค้นหาบริการ
  const handleSearch = () => {
    setSelectedItem(null);
    setSearchText(text.trim());

    setTimeout(() => {
      showRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  // ล้างตัวกรอง
  const handleClear = () => {
    setSelectedItem(null);
    setSearchText(null);
    setText("");
  };

  return (
    <>
      <div className="HomeHeader">
        <section className="hero">
          {/* โลโก้และชื่อเว็บไซต์ */}
          <div className="Name_Banner">
            <img
              src="/images/FixChang.png"
              alt="Fix Chang"
              className="Image_Header"
            />

            <span className="Fix">Fix</span>
            <span className="Chang">Chang</span>
          </div>

          {/* ข้อความและช่องค้นหา */}
          <div className="hero-text">
            <h1 className="typewriter">
              หาช่างง่าย ๆ จบทุกงานซ่อม ใกล้บ้านคุณ
            </h1>

            <p>ค้นหาช่างมืออาชีพ พร้อมให้บริการคุณ</p>

            <div className="hero-search">
              <input
                type="text"
                className="i3"
                placeholder="ค้นหาบริการ..."
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleSearch();
                  }
                }}
              />

              <button
                type="button"
                onClick={handleSearch}
              >
                ค้นหา
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* ส่วนแสดงประเภทงาน */}
      <div ref={showRef} className="service-section">
        <p className="f1">เลือกประเภท</p>

        <div className="job-scroll">
          {categories.map((item) => (
            <button
              type="button"
              className={`button2 ${
                (item === "งานทั้งหมด" && !selectedItem && !searchText) ||
                selectedItem === item
                  ? "active"
                  : ""
              }`}
              key={item}
              onClick={() => handleSelect(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* ผลลัพธ์การค้นหา */}
        <section className="show">
          <div className="show-content">
            {(selectedItem || searchText) && (
              <button
                type="button"
                className="buttonRed"
                onClick={handleClear}
                aria-label="ล้างตัวกรอง"
              >
                X
              </button>
            )}

            <Show
              category={selectedItem}
              searchText={searchText}
            />
          </div>
        </section>
      </div>
    </>
  );
}
