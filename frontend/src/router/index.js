import { createRouter, createWebHistory } from 'vue-router'
import NotaDinasView from '@/views/NotaDinasView.vue'
import TambahNotaView from '@/views/TambahNotaView.vue'

const routes = [
  {
    path: '/',
    name: 'nota-dinas',
    component: NotaDinasView,
    meta: { title: 'Daftar Nota Dinas' }
  },
  {
    path: '/tambah',
    name: 'tambah-nota',
    component: TambahNotaView,
    meta: { title: 'Upload Nota Dinas' }
  },
  // ...existing code...
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Update judul halaman berdasarkan meta title
router.beforeEach((to) => {
  document.title = to.meta.title || 'Nota Dinas App'
})

export default router