const express = require('express');
const { Pool } = require('pg');
const multer = require('multer');
const { parsePDF } = require('./utils/parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

// Inisialisasi Express
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Konfigurasi PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'helpdesk',
  password: 'password_anda', // Ganti dengan password PostgreSQL Anda
  port: 5432,
});

// Konfigurasi file upload
const upload = multer({ 
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024 // Batas 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Hanya file PDF yang diperbolehkan'), false);
    }
  }
});

// Endpoint untuk upload PDF
app.post('/api/upload-pdf', upload.single('pdf'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ 
      success: false, 
      message: 'Tidak ada file yang diupload' 
    });
  }

  try {
    const filePath = req.file.path;
    const extractedData = await parsePDF(filePath);

    // Validasi data penting
    if (!extractedData.nomor || !extractedData.tanggal) {
      throw new Error('Nomor dan Tanggal wajib ada dalam PDF');
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Sesuaikan dengan struktur tabel Anda
      const nodinRes = await client.query(
        `INSERT INTO nodin (
          tanggal, nomor, satker_pemohon, 
          lokasi, keterangan
        ) VALUES ($1, $2, $3, $4, $5) 
        RETURNING id`,
        [
          extractedData.tanggal,
          extractedData.nomor,
          extractedData.satker_pemohon,
          extractedData.lokasi,
          extractedData.hal
        ]
      );

      const nodinId = nodinRes.rows[0].id;

      // Simpan petugas
      for (const namaPetugas of extractedData.petugas) {
        let petugasRes = await client.query(
          'SELECT id FROM petugas WHERE nama = $1', 
          [namaPetugas]
        );
        
        if (!petugasRes.rows[0]) {
          petugasRes = await client.query(
            'INSERT INTO petugas (nama) VALUES ($1) RETURNING id',
            [namaPetugas]
          );
        }
        
        await client.query(
          'INSERT INTO nodin_petugas (nodin_id, petugas_id) VALUES ($1, $2)',
          [nodinId, petugasRes.rows[0].id]
        );
      }

      await client.query('COMMIT');

      res.json({ 
        success: true, 
        message: 'PDF berhasil diproses',
        data: {
          id: nodinId,
          ...extractedData
        }
      });
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Error:', error);
    res.status(400).json({ 
      success: false, 
      message: 'Gagal memproses PDF',
      error: error.message 
    });
  }
});

// Endpoint lainnya
app.get('/api/nodin', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM nodin ORDER BY tanggal DESC');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error mengambil data' });
  }
});

// Buat folder uploads jika belum ada
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Jalankan server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});