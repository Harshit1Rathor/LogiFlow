const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
require("dotenv").config();
const db = require("./db");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow frontend connection
    methods: ["GET", "POST"],
  },
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Socket.io connection listener
io.on("connection", (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Health check
app.get("/", (req, res) => {
  res.json({ message: "LogiFlow API is running!" });
});

// 1. Ingest GPS Ping & Broadcast via WebSockets
app.post("/api/telemetry", async (req, res) => {
  const { vehicle_id, latitude, longitude } = req.body;

  if (!vehicle_id || latitude === undefined || longitude === undefined) {
    return res
      .status(400)
      .json({ error: "vehicle_id, latitude, and longitude are required." });
  }

  try {
    const query = `
      INSERT INTO vehicle_locations (vehicle_id, latitude, longitude, location)
      VALUES ($1, $2, $3, ST_SetSRID(ST_MakePoint($3, $2), 4326)::geography)
      RETURNING id, vehicle_id, latitude, longitude, recorded_at;
    `;
    const result = await db.query(query, [vehicle_id, latitude, longitude]);
    const savedLocation = result.rows[0];

    // Broadcast the new location to all connected frontend clients
    io.emit("vehicle_update", savedLocation);

    res.status(201).json(savedLocation);
  } catch (err) {
    console.error("Error inserting telemetry:", err);
    res.status(500).json({ error: "Database error while saving telemetry." });
  }
});

// 2. Get Latest Location of All Vehicles
app.get("/api/vehicles/latest", async (req, res) => {
  try {
    const query = `
      SELECT DISTINCT ON (v.id)
        v.id AS vehicle_id,
        v.name,
        v.license_plate,
        vl.latitude,
        vl.longitude,
        vl.recorded_at
      FROM vehicles v
      LEFT JOIN vehicle_locations vl ON v.id = vl.vehicle_id
      ORDER BY v.id, vl.recorded_at DESC;
    `;
    const result = await db.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching latest locations:", err);
    res.status(500).json({ error: "Database error while fetching locations." });
  }
});

server.listen(PORT, () => {
  console.log(`Server with WebSockets is running on port ${PORT}`);
});
