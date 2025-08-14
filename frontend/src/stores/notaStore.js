import { defineStore } from 'pinia'
import axios from 'axios'

export const useNotaStore = defineStore('nota', {
  state: () => ({
    notaDinas: [],
    isLoading: false
  }),
  actions: {
    async fetchNotaDinas() {
      this.isLoading = true
      try {
        const response = await axios.get('http://localhost:5000/api/nota-dinas')
        this.notaDinas = response.data
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        this.isLoading = false
      }
    }
  }
})