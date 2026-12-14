import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import employeeRoutes from "./routes/employees.js";

const app = express();
const port = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",").map((origin) => origin.trim()).filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  }
}));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/employees", employeeRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid value" });
  res.status(500).json({ message: "Something went wrong on the server" });
});

try {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing. Add it to server/.env");
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`API listening on port ${port}`));
} catch (error) {
  console.error("Unable to start API:", error.message);
  process.exit(1);
}
