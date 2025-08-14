<template>
  <div>
    <UploadNota @upload-success="fetchData" />
    <vue-good-table
      :columns="columns"
      :rows="notaDinas"
      :search-options="{ enabled: true }"
    />
  </div>
</template>

<script>
import axios from 'axios';
import UploadNota from '@/components/UploadNota.vue';

export default {
  components: { UploadNota },
  data() {
    return {
      columns: [
        { label: 'Tanggal', field: 'tgl' },
        { label: 'Kegiatan', field: 'kegiatan' },
        { label: 'Petugas', field: 'petugas', formatFn: val => val?.join(', ') },
        { label: 'Status', field: 'status' }
      ],
      notaDinas: []
    };
  },
  created() {
    this.fetchData();
  },
  methods: {
    async fetchData() {
      const response = await axios.get('http://localhost:5000/api/nota-dinas');
      this.notaDinas = response.data;
    }
  }
};
</script>