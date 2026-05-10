import React from "react";
import "./MainPage.css";

export default function MainPage() {
  return (
    <div className="main-bg" onClick={() => window.location.href = "/login"}>
    </div>
  );
}
