<template>
  <div>
    <input type="file" @change="handleFileChange" accept=".pdf,.xlsx" />
    <button @click="uploadFile">Upload</button>
    <div v-if="message">{{ message }}</div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      file: null,
      message: ''
    };
  },
  methods: {
    handleFileChange(event) {
      this.file = event.target.files[0];
    },
    async uploadFile() {
      const formData = new FormData();
      formData.append('file', this.file);

      try {
        const response = await axios.post('http://localhost:5000/api/upload', formData);
        this.message = 'Upload berhasil!';
        this.$emit('upload-success');
      } catch (error) {
        this.message = 'Gagal upload: ' + error.message;
      }
    }
  }
};
</script>