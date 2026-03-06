import mongoose from "mongoose";
import dotenv from "dotenv";

// Pastikan variabel lingkungan dimuat
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

/**
 * Menghubungkan ke MongoDB. 
 */
export const connectDB = () => { // ✅ Menggunakan 'export const'
    if (!MONGODB_URI) {
        console.warn("⚠️ MONGODB_URI tidak ditemukan. Database service tidak dapat dimulai.");
        return;
    }
    
    mongoose.connect(MONGODB_URI)
        .then(() => {
            console.log('✅ Leak DB connected successfully!');
        })
        .catch(err => {
            console.error('❌ Leak DB connection error:', err);
            // TIDAK MEMBLOKIR serverbot
        });
};

/**
 * Mendapatkan status koneksi Mongoose.
 * 1: connected (Siap digunakan)
 */
export const isDbConnected = () => { // ✅ Menggunakan 'export const'
    // Periksa apakah mongoose dan koneksi ada, lalu cek readyState
    return mongoose.connection && mongoose.connection.readyState === 1;
};