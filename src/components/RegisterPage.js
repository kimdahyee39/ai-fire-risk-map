import React, { useState } from "react";
import "./RegisterPage.css";

export default function RegisterPage() {
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");

  const handleRegister = () => {
    if (!id || !pw) {
      alert("아이디와 비밀번호를 모두 입력하세요.");
      return;
    }

    // 이미 가입된 회원 확인
    const savedId = localStorage.getItem("user_id");
    if (savedId === id) {
      alert("이미 존재하는 아이디입니다.");
      return;
    }

    // 회원 저장
    localStorage.setItem("user_id", id);
    localStorage.setItem("user_pw", pw);

    alert("회원가입 완료!");
    window.location.href = "/login";
  };

  return (
    <div className="register-container">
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
        <button onClick={handleRegister}>회원가입</button>
        <button onClick={() => window.location.href = "/login"}>
          로그인으로
        </button>
      </div>
    </div>
  );
}
