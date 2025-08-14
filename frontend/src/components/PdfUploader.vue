<template>
  <div class="pdf-upload-container">
    <h2>Upload Nota Dinas (PDF)</h2>
    
    <div class="dropzone" @dragover.prevent @drop="handleDrop">
      <input 
        type="file" 
        id="pdf-upload"
        accept=".pdf"
        @change="handleFileSelect"
        class="file-input"
      />
      <label for="pdf-upload" class="dropzone-label">
        <div v-if="!pdfFile">
          <i class="fas fa-file-pdf"></i>
          <p>Drag & drop PDF file here or click to browse</p>
          <small>Format harus PDF (max 5MB)</small>
        </div>
        <div v-else class="file-preview">
          <i class="fas fa-file-alt"></i>
          <p>{{ pdfFile.name }}</p>
          <small>{{ (pdfFile.size / 1024 / 1024).toFixed(2) }} MB</small>
        </div>
      </label>
    </div>

    <div v-if="extractedData" class="preview-section">
      <h3>Preview Data yang Akan Diproses:</h3>
      <div class="data-grid">
        <div v-for="(value, key) in extractedData" :key="key" class="data-row">
          <strong>{{ formatKey(key) }}:</strong> 
          <span>{{ formatValue(key, value) }}</span>
        </div>
      </div>
    </div>

    <button 
      @click="submitFile" 
      :disabled="!pdfFile || isProcessing"
      class="submit-btn"
    >
      <span v-if="isProcessing">
        <i class="fas fa-spinner fa-spin"></i> Processing...
      </span>
      <span v-else>
        <i class="fas fa-paper-plane"></i> Submit
      </span>
    </button>

    <div v-if="message" class="message" :class="{ error: isError }">
      {{ message }}
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  data() {
    return {
      pdfFile: null,
      extractedData: null,
      isProcessing: false,
      message: '',
      isError: false
    }
  },
  methods: {
    handleFileSelect(event) {
      const file = event.target.files[0]
      if (file && file.type === 'application/pdf') {
        this.processFile(file)
      } else {
        this.showError('Harap pilih file PDF yang valid')
      }
    },
    handleDrop(event) {
      event.preventDefault()
      const file = event.dataTransfer.files[0]
      if (file && file.type === 'application/pdf') {
        this.processFile(file)
      }
    },
    async processFile(file) {
      if (file.size > 5 * 1024 * 1024) {
        this.showError('Ukuran file melebihi batas 5MB')
        return
      }

      this.pdfFile = file
      this.isProcessing = true
      this.message = 'Mengekstrak data dari PDF...'
      
      try {
        const formData = new FormData()
        formData.append('pdf', file)

        // PERUBAHAN PENTING: Sesuaikan dengan endpoint backend
        const response = await axios.post('http://localhost:5000/api/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })

        this.extractedData = response.data.data // Sesuaikan dengan struktur response backend
        this.message = 'Data berhasil diekstrak dari PDF'
        this.isError = false
      } catch (error) {
        this.showError(`Gagal memproses PDF: ${error.response?.data?.message || error.message}`)
        this.extractedData = null
      } finally {
        this.isProcessing = false
      }
    },
    async submitFile() {
      if (!this.extractedData) return

      this.isProcessing = true
      this.message = 'Menyimpan data ke database...'

      try {
        // PERUBAHAN PENTING: Tidak perlu kirim ulang karena sudah diproses di satu endpoint
        this.message = 'Data berhasil disimpan ke database!'
        this.isError = false
        this.resetForm()
        
        // Emit event untuk refresh data parent
        this.$emit('data-saved', this.extractedData)
      } catch (error) {
        this.showError(`Gagal menyimpan data: ${error.message}`)
      } finally {
        this.isProcessing = false
      }
    },
    resetForm() {
      this.pdfFile = null
      this.extractedData = null
      document.getElementById('pdf-upload').value = ''
    },
    showError(msg) {
      this.message = msg
      this.isError = true
    },
    formatKey(key) {
      // Konversi snake_case ke Title Case
      const keyMap = {
        'nomor': 'Nomor Nota',
        'satker_pemohon': 'Satuan Kerja Pemohon',
        'tgl': 'Tanggal',
        'hal': 'Perihal'
      }
      return keyMap[key] || key.split('_').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ')
    },
    formatValue(key, value) {
      if (Array.isArray(value)) return value.join(', ')
      if (key === 'tanggal' && value) return new Date(value).toLocaleDateString('id-ID')
      return value || '-'
    }
  }
}
</script>

<style scoped>
/* Tetap gunakan style yang sama seperti sebelumnya */
.pdf-upload-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.dropzone {
  border: 2px dashed #3498db;
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
  margin: 2rem 0;
  transition: all 0.3s;
  background-color: #f8fafc;
}

.dropzone:hover {
  border-color: #2980b9;
  background-color: #f1f5f9;
}

.file-input {
  display: none;
}

.dropzone-label {
  cursor: pointer;
  display: block;
}

.fa-file-pdf {
  font-size: 3rem;
  color: #e74c3c;
  margin-bottom: 1rem;
}

.file-preview {
  padding: 1rem;
}

.preview-section {
  margin: 2rem 0;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background-color: #f8fafc;
}

.data-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.data-row {
  padding: 0.5rem;
  background: white;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.submit-btn {
  display: block;
  width: 100%;
  padding: 0.75rem;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.3s;
  margin-top: 1.5rem;
}

.submit-btn:hover:not(:disabled) {
  background-color: #2980b9;
}

.submit-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

.message {
  margin-top: 1.5rem;
  padding: 1rem;
  border-radius: 6px;
  text-align: center;
}

.message.error {
  background-color: #fee2e2;
  color: #dc2626;
}
</style>