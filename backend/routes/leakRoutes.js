import express from 'express';
import mongoose from 'mongoose';
import { connectDB, isDbConnected } from '../db/connection.js'; 

// ** 1. KONEKSI DB **
connectDB();

const router = express.Router();

// ** 2. SKEMA MODEL **
const LeakDataSchema = new mongoose.Schema({
  value: { type: String, required: true, index: true, lowercase: true }, // Email/Domain
  type: { type: String, required: true, enum: ['email', 'domain'] },
  source: { type: String, required: true },
  metadata: { type: Object },
  timestamp: { type: Date, default: Date.now },
}, { collection: 'leakdatas' }); 

const LeakData = mongoose.model('LeakData', LeakDataSchema);

// ** 3. MIDDLEWARE CEK KONEKSI **
router.use((req, res, next) => {
    if (!isDbConnected()) {
        return res.status(503).json({ 
            error: "Database service tidak tersedia. Coba lagi sebentar. Periksa koneksi MongoDB.",
            status: "DB_DISCONNECTED"
        });
    }
    next();
});

// Endpoint 1: Ingest Leak Data (dari n8n)
router.post("/ingest-leak", async (req, res) => {
    try {
        const { value, type, source, metadata } = req.body;
        
        if (!value || !type || !source) {
            return res.status(400).json({ error: "Missing required fields: value, type, source" });
        }

        const existingLeak = await LeakData.findOne({ value: value.toLowerCase(), source });
        if (existingLeak) {
            return res.status(200).json({ success: true, message: "Leak already exists, skipping ingestion." });
        }

        const newLeak = new LeakData({
            value,
            type,
            source,
            metadata: metadata || {}
        });

        await newLeak.save();
        res.status(201).json({ success: true, message: "Leak data ingested successfully." });
    } catch (err) {
        console.error("Ingestion error:", err);
        res.status(500).json({ error: "Ingestion failed due to server error: " + err.message });
    }
});


// Endpoint 2: Check Email (FIXED PROJECTION)
router.post("/leak/email", async (req, res) => {
    console.log("-> [Email Check] Request received.");
    try {
        const { query } = req.body;
        if (!query) {
            console.error("-> [Email Check] Error: Missing query field.");
            return res.status(400).json({ error: "Missing query field." });
        }
        
        const searchValue = query.toLowerCase();
        console.log(`-> [Email Check] Searching for email: ${searchValue}`);

        // 🔥 FIX PROJECTION: Hanya mengecualikan 'value' dan '_id' (0). Field lain disertakan otomatis.
        const results = await LeakData.find({ 
            value: searchValue,
            type: 'email'
        }, { value: 0, _id: 0 }).exec(); 
        
        console.log(`-> [Email Check] Query completed. Found ${results.length} results.`);

        if (results.length > 0) {
            const sources = results.map(r => r.source);
            
            // PEMETAAN DATA: Mengubah nama field sesuai permintaan user (judul, waktu, sampel_parsed)
            const details_parsed = results.map(item => ({
                judul: item.source, // source -> judul
                waktu: item.timestamp, // timestamp -> waktu
                // Asumsi: Keterangan temuan detail ada di metadata.description.
                sampel_parsed: item.metadata?.description || item.source 
            }));
            
            console.log("-> [Email Check] Found! Sending response.");
            return res.json({
                found: true,
                sources: [...new Set(sources)], 
                count: results.length,
                details: details_parsed // Menggunakan data yang sudah diparsing
            });
        }
        
        console.log("-> [Email Check] Not Found. Sending response.");
        return res.json({ found: false, sources: [], count: 0 });

    } catch (err) {
        console.error("❌ Email check fatal error:", err);
        res.status(500).json({ error: "Server error during email check: " + err.message });
    }
});

// Endpoint 3: Check Domain (FIXED PROJECTION)
router.post("/leak/domain", async (req, res) => {
    console.log("-> [Domain Check] Request received.");
    try {
        const { query } = req.body;
        if (!query) {
            console.error("-> [Domain Check] Error: Missing query field.");
            return res.status(400).json({ error: "Missing query field." });
        }

        const searchValue = query.toLowerCase();
        console.log(`-> [Domain Check] Searching for domain: ${searchValue}`);
        
        // 🔥 FIX PROJECTION: Hanya mengecualikan 'value' dan '_id' (0). Field lain disertakan otomatis.
        const results = await LeakData.find({ 
            value: searchValue,
            type: 'domain'
        }, { value: 0, _id: 0 }).exec(); 

        console.log(`-> [Domain Check] Query completed. Found ${results.length} results.`);
        
        if (results.length > 0) {
            const sources = results.map(r => r.source);
            
            // PEMETAAN DATA: Mengubah nama field sesuai permintaan user (judul, waktu, sampel_parsed)
            const details_parsed = results.map(item => ({
                judul: item.source, // source -> judul
                waktu: item.timestamp, // timestamp -> waktu
                // Asumsi: Keterangan temuan detail ada di metadata.description.
                sampel_parsed: item.metadata?.description || item.source
            }));
            
            console.log("-> [Domain Check] Found! Sending response.");
            return res.json({
                found: true,
                sources: [...new Set(sources)], 
                count: results.length,
                details: details_parsed // Menggunakan data yang sudah diparsing
            });
        }
        
        console.log("-> [Domain Check] Not Found. Sending response.");
        return res.json({ found: false, sources: [], count: 0 }); 

    } catch (err) {
        console.error("❌ Domain check fatal error:", err);
        res.status(500).json({ error: "Server error during domain check: " + err.message });
    }
});

export default router;
