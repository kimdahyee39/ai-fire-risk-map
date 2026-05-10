// FireMap.js
import React, { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, GeoJSON, useMapEvents, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./FireMap.css";

// 20단계 색상
const COLORS_20 = [
  "#08306b", "#08519c", "#2171b5", "#4292c6", "#6baed6",
  "#9ecae1", "#c6dbef", "#deebf7", "#f7fbff", "#f5f5f5",
  "#ffffcc", "#ffeda0", "#fed976", "#feb24c", "#fd8d3c",
  "#fc4e2a", "#e31a1c", "#bd0026", "#800026", "#4a0000"
];

function getColor(v) {
  let idx = Math.floor(v * 20);
  if (idx < 0) idx = 0;
  if (idx > 19) idx = 19;
  return COLORS_20[idx];
}

// 줌 감지
function ZoomWatcher({ setZoom }) {
  useMapEvents({
    zoomend(e) {
      setZoom(e.target.getZoom());
    },
  });
  return null;
}

// 검색 후 이동만 실행
function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo(target, 11, { duration: 1.2 });
    }
  }, [target]);
  return null;
}

export default function FireMap() {
  const [sido, setSido] = useState(null);
  const [emd, setEmd] = useState(null);
  const [zoom, setZoom] = useState(7);

  // 검색 상태
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [flyTarget, setFlyTarget] = useState(null);

  const sigDataRef = useRef(null);

  // 시간 패널
  const [timePanelOpen, setTimePanelOpen] = useState(false);
  const [emdTimeData, setEmdTimeData] = useState(null);

  const timeList = [
    "2025-11-25_11","2025-11-25_12","2025-11-25_13",
    "2025-11-25_14","2025-11-25_15","2025-11-25_16",
    "2025-11-25_17","2025-11-25_18","2025-11-25_19",
    "2025-11-25_20","2025-11-25_21","2025-11-25_22",
  ];

  // 시간 선택 → 파일 로드
  const loadTimeGeojson = (time) => {
    fetch(`/geo/sgg_risk_${time}.geojson`)
      .then((res) => {
        if (!res.ok) throw new Error("파일 없음");
        return res.json();
      })
      .then((data) => setEmdTimeData(data))
      .catch(() => alert("해당 시간의 위험도 파일이 없습니다."));
  };

  // 시군구 로드
  useEffect(() => {
    fetch("/geo/korea_sigungu_risk_by_coord.geojson")
      .then((res) => res.json())
      .then((data) => {
        setSido(data);
        sigDataRef.current = data;
      });
  }, []);

  // 읍면동 로드
  useEffect(() => {
    fetch("/geo/korea_emd_risk_simplified.geojson")
      .then((res) => res.json())
      .then((data) => setEmd(data));
  }, []);

  //  검색 기능
  const searchRegion = () => {
    if (!sigDataRef.current) return;

    const keyword = searchText.trim();
    if (!keyword) return;

    const features = sigDataRef.current.features;

    const found = features.find((f) => {
      const name =
        f.properties.SIG_KOR_NM ||
        f.properties.name_kor ||
        f.properties.name ||
        "";
      return name.includes(keyword);
    });

    if (!found) {
      alert("지역을 찾을 수 없습니다.");
      return;
    }

    const geom = found.geometry;
    let lat, lon;

    if (geom.type === "Polygon") {
      [lon, lat] = geom.coordinates[0][0];
    } else {
      [lon, lat] = geom.coordinates[0][0][0];
    }

    // 이동만 적용
    setFlyTarget([lat, lon]);
  };

  // 스타일
  const styleFeature = (feature) => ({
    fillColor: getColor(feature.properties.risk_value || 0),
    weight: 1,
    color: "#555",
    fillOpacity: 0.7,
  });

  return (
    <div className="map-wrapper">

      {/* 검색 버튼 */}
      <button className="search-btn" onClick={() => setSearchOpen(!searchOpen)}>
        🔍
      </button>

      {/* 시간 버튼 */}
      <button className="list-btn" onClick={() => setTimePanelOpen(!timePanelOpen)}>
        📂
      </button>

      {/* 검색창 */}
      {searchOpen && (
        <div className="search-box">
          <input
            type="text"
            placeholder="지역명 입력"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <button onClick={searchRegion}>검색</button>
        </div>
      )}

      {/* 시간 패널 */}
      {timePanelOpen && (
        <div className="time-panel">
          {timeList.map((t) => (
            <div key={t} className="time-item" onClick={() => loadTimeGeojson(t)}>
              {t.replace("_", " ")}:00
            </div>
          ))}
        </div>
      )}

      {/* 지도 */}
      <MapContainer center={[36.5, 127.8]} zoom={7} style={{ height: "85vh", width: "100%" }}>
        <ZoomWatcher setZoom={setZoom} />

        {/* 시간 선택된 경우 */}
        {emdTimeData && <GeoJSON data={emdTimeData} style={styleFeature} />}

        {/* 확대 시 읍면동 */}
        {!emdTimeData && emd && zoom >= 10 && (
          <GeoJSON data={emd} style={styleFeature} />
        )}

        {/* 기본 시군구 */}
        {!emdTimeData && sido && zoom < 10 && (
          <GeoJSON data={sido} style={styleFeature} />
        )}

        {/* 검색 후 이동 */}
        <FlyTo target={flyTarget} />

        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      </MapContainer>
    </div>
  );
}
