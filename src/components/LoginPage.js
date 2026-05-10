import React, { useState } from "react";
import "./LoginPage.css";

export default function LoginPage() {
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");

  const handleLogin = () => {
    const savedId = localStorage.getItem("user_id");
    const savedPw = localStorage.getItem("user_pw");

    if (!savedId || !savedPw) {
      alert("등록된 회원이 없습니다. 먼저 회원가입을 해주세요.");
      return;
    }

    if (id === savedId && pw === savedPw) {
      alert("로그인 성공!");
      window.location.href = "/map"; // 화재 지도 페이지로 이동
    } else {
      alert("아이디 혹은 비밀번호가 틀렸습니다.");
    }
  };

  return (
    <div className="login-container">
      <div className="white-box">
        <input
          type="text"
          placeholder="아이디"
          value={id}
          onChange={(e) => setId(e.target.value)}
        />
        <input
          type="password"
          placeholder="비밀번호"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
        />
        <button onClick={handleLogin}>로그인</button>
        <button onClick={() => window.location.href = "/register"}>
          회원가입
        </button>
      </div>
    </div>
  );
}
