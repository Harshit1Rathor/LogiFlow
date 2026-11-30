const API_URL = "http://localhost:5000/api/telemetry";

// Starting coordinates around Central Delhi for 5 vehicles
const fleet = [
  { id: 1, lat: 28.6315, lng: 77.2167 },
  { id: 2, lat: 28.628, lng: 77.221 },
  { id: 3, lat: 28.635, lng: 77.212 },
  { id: 4, lat: 28.625, lng: 77.215 },
  { id: 5, lat: 28.633, lng: 77.224 },
];

function moveVehicle(vehicle) {
  // Small random delta (~50-150 meters per tick)
  const deltaLat = (Math.random() - 0.5) * 0.002;
  const deltaLng = (Math.random() - 0.5) * 0.002;
  vehicle.lat = Number((vehicle.lat + deltaLat).toFixed(6));
  vehicle.lng = Number((vehicle.lng + deltaLng).toFixed(6));
}

async function sendPings() {
  console.log("--- Sending GPS Pings ---");
  for (const vehicle of fleet) {
    moveVehicle(vehicle);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle_id: vehicle.id,
          latitude: vehicle.lat,
          longitude: vehicle.lng,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log(
        `Vehicle ${data.vehicle_id} -> (${data.latitude}, ${data.longitude})`,
      );
    } catch (error) {
      console.error(
        `Failed to send ping for Vehicle ${vehicle.id}:`,
        error.message,
      );
    }
  }
}

console.log("Starting LogiFlow Fleet Simulator...");
sendPings();
setInterval(sendPings, 3000);
