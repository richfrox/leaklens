import express from "express";
import dotenv from "dotenv";
import cors from "cors"; // Pastikan ini diimpor
// Impor Routers
import chatRoutes from "./routes/chatRoutes.js";
import leakRoutes from "./routes/leakRoutes.js";

// Memuat variabel lingkungan hanya sekali di sini
dotenv.config();

const app = express();

// Middleware
app.use(express.json());
// ✅ FIX: Konfigurasi CORS agar mengizinkan permintaan dari frontend Canvas
app.use(cors({ origin: "*" }));

const PORT = process.env.PORT || 9999;

// ========== MOUNTING ROUTES ==========
// Pasang route chat (tidak ada dependency DB)
app.use("/api", chatRoutes);

// Pasang route leak scanner/ingestion (dengan dependency DB)
app.use("/api", leakRoutes);


// ========== RUN SERVER ==========
// Server Express mendengarkan di '0.0.0.0'
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Serverbot running on http://0.0.0.0:${PORT}`);
  console.log(`Server API AI siap diakses via IP private Anda di port ${PORT}`);
});
