CREATE TABLE nodin (
  id SERIAL PRIMARY KEY,
  tanggal DATE NOT NULL,
  waktu TIME NOT NULL,
  hal TEXT NOT NULL,
  nomor VARCHAR(50) UNIQUE,
  satker_pemohon VARCHAR(100),
  lokasi TEXT,
  cp_satker VARCHAR(100),
  no_hp VARCHAR(20),
  keterangan TEXT,
  status VARCHAR(20) DEFAULT '-' -- e.g., 'Pending', 'Selesai', 'Ditolak', "Mandiri"
);

CREATE TABLE petugas (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  sudah_ditugaskan BOOLEAN DEFAULT FALSE
);

CREATE TABLE peralatan (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  jumlah INTEGER DEFAULT 1,
  akun VARCHAR(50) -- Kolom 'Akun' dari Excel
);

-- Tabel Penghubung (Many-to-Many)
CREATE TABLE nodin_petugas (
  nodin_id INTEGER REFERENCES nodin(id),
  petugas_id INTEGER REFERENCES petugas(id),
  PRIMARY KEY (nodin_id, petugas_id)
);

CREATE TABLE nodin_peralatan (
  nodin_id INTEGER REFERENCES nodin(id),
  peralatan_id INTEGER REFERENCES peralatan(id),
  jumlah_dipakai INTEGER DEFAULT 1,
  PRIMARY KEY (nodin_id, peralatan_id)
);

SELECT * FROM nodin
