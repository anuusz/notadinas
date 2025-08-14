const fs = require('fs');
const pdfParse = require('pdf-parse');

async function parsePDF(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const parsed = await pdfParse(dataBuffer);
  const text = parsed.text;

  // Ekstraksi data dari PDF
  const nomor = text.match(/NOMOR:\s*([^\n]+)/)?.[1].trim() || null;
  const satker_pemohon = text.match(/Dari\s*:\s*([^\n]+)/)?.[1].trim() || null;
  const hal = text.match(/Hal\s*:\s*([^\n]+)/)?.[1].trim() || null;
  const lokasi = text.match(/Tempat\s*:\s*([^\n]+)/)?.[1].trim() || null;

  // Ekstraksi dan format tanggal
  let tanggal = null;
  const tanggalMatch = text.match(/Tanggal\s*:\s*(\d{2}\s+\w+\s+\d{4})/);
  if (tanggalMatch) {
    const [day, month, year] = tanggalMatch[1].split(/\s+/);
    const monthMap = {
      'Januari': '01', 'Februari': '02', 'Maret': '03',
      'April': '04', 'Mei': '05', 'Juni': '06',
      'Juli': '07', 'Agustus': '08', 'September': '09',
      'Oktober': '10', 'November': '11', 'Desember': '12'
    };
    tanggal = `${year}-${monthMap[month]}-${day.padStart(2, '0')}`;
  }

  // Ekstraksi petugas
  const petugas = [];
  const petugasMatches = text.match(/1\.\s*(.+?),\s*Pengelola Data Informasi(.+?)\n2\.\s*(.+?),\s*staf Helpdesk/g);
  if (petugasMatches) {
    petugasMatches[0].split('\n').forEach(line => {
      const nama = line.replace(/^\d\.\s*/, '').split(',')[0].trim();
      petugas.push(nama);
    });
  }

  return {
    tanggal,
    nomor,
    satker_pemohon,
    hal,
    lokasi,
    petugas,
    peralatan: ['Video Conference'] // Default value
  };
}

module.exports = { parsePDF };