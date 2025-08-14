<template>
  <div class="upload-container">
    <h1>Upload Nota Dinas</h1>
    
    <div class="upload-box">
      <input 
        type="file" 
        id="file-upload" 
        @change="handleFileChange" 
        accept=".pdf,.xlsx,.xls"
        class="file-input"
      />
      <label for="file-upload" class="file-label">
        <span v-if="!file">Pilih File (PDF/Excel)</span>
        <span v-else>{{ file.name }}</span>
      </label>
      
      <button 
        @click="uploadFile" 
        :disabled="!file" 
        class="upload-btn"
      >
        Upload
      </button>
    </div>
    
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
      file: null,
      message: '',
      isError: false
    }
  },
  methods: {
    handleFileChange(event) {
      this.file = event.target.files[0]
      this.message = ''
    },
    async uploadFile() {
      if (!this.file) return
      
      const formData = new FormData()
      formData.append('file', this.file)
      
      try {
        const response = await axios.post('http://localhost:5000/api/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        this.message = 'Nota dinas berhasil diupload!'
        this.isError = false
        this.file = null
        document.getElementById('file-upload').value = ''
        
        // Redirect ke halaman utama setelah 2 detik
        setTimeout(() => {
          this.$router.push('/')
        }, 2000)
      } catch (error) {
        this.message = `Gagal upload: ${error.response?.data?.error || error.message}`
        this.isError = true
      }
    }
  }
}
</script>

<style scoped>
.upload-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 2rem;
}

.upload-box {
  border: 2px dashed #3498db;
  padding: 2rem;
  text-align: center;
  margin: 2rem 0;
  border-radius: 8px;
}

.file-input {
  display: none;
}

.file-label {
  display: block;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 4px;
  cursor: pointer;
  margin-bottom: 1rem;
}

.file-label:hover {
  background: #e9ecef;
}

.upload-btn {
  padding: 0.75rem 1.5rem;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.upload-btn:disabled {
  background: #95a5a6;
  cursor: not-allowed;
}

.message {
  padding: 1rem;
  border-radius: 4px;
  margin-top: 1rem;
  text-align: center;
}

.message.error {
  background: #fdecea;
  color: #d32f2f;
}
</style>