import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import io from "socket.io-client";
import L from "leaflet";

// Fix default marker icon issue in React-Leaflet
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const SOCKET_URL = "http://localhost:5000";

function App() {
  const [vehicles, setVehicles] = useState({});

  useEffect(() => {
    // 1. Fetch initial latest locations
    fetch("http://localhost:5000/api/vehicles/latest")
      .then((res) => res.json())
      .then((data) => {
        const vehicleMap = {};
        data.forEach((v) => {
          if (v.latitude && v.longitude) {
            vehicleMap[v.vehicle_id] = v;
          }
        });
        setVehicles(vehicleMap);
      })
      .catch((err) => console.error("Error fetching initial locations:", err));

    // 2. Listen for real-time WebSocket updates
    const socket = io(SOCKET_URL);

    socket.on("vehicle_update", (updatedVehicle) => {
      setVehicles((prev) => ({
        ...prev,
        [updatedVehicle.vehicle_id]: {
          ...prev[updatedVehicle.vehicle_id],
          latitude: updatedVehicle.latitude,
          longitude: updatedVehicle.longitude,
          recorded_at: updatedVehicle.recorded_at,
        },
      }));
    });

    return () => socket.disconnect();
  }, []);

  // Center around New Delhi (matching our simulator coordinates)
  const defaultCenter = [28.6315, 77.2167];

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          padding: "15px",
          background: "#1e293b",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <h2>LogiFlow Live Fleet Tracking 🚚</h2>
      </header>

      <div style={{ flex: 1, width: "100%" }}>
        <MapContainer
          center={defaultCenter}
          zoom={14}
          style={{ width: "100%", height: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {Object.values(vehicles).map(
            (vehicle) =>
              vehicle.latitude &&
              vehicle.longitude && (
                <Marker
                  key={vehicle.vehicle_id}
                  position={[vehicle.latitude, vehicle.longitude]}
                >
                  <Popup>
                    <strong>Vehicle ID: {vehicle.vehicle_id}</strong>
                    <br />
                    Lat: {vehicle.latitude}
                    <br />
                    Lng: {vehicle.longitude}
                  </Popup>
                </Marker>
              ),
          )}
        </MapContainer>
      </div>
    </div>
  );
}

export default App;
