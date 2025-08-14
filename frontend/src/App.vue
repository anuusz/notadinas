<template>
  <div id="app">
    <nav class="navbar">
      <router-link to="/" class="nav-link">Daftar Nota</router-link>
      <router-link to="/tambah" class="nav-link">Tambah Nota</router-link>
      <router-link to="/petugas" class="nav-link">Petugas</router-link>
      <router-link to="/peralatan" class="nav-link">Peralatan</router-link>
    </nav>

    <main class="main-content">
      <router-view />
    </main>

    <footer class="app-footer">
      Sistem Manajemen Nota Dinas © 2025
    </footer>
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
/* Gaya dasar */
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.navbar {
  background: #3498db;
  padding: 1rem;
  display: flex;
  gap: 1rem;
}

.nav-link {
  color: white;
  text-decoration: none;
  font-weight: bold;
}

.nav-link.router-link-exact-active {
  color: #f1c40f;
}

.main-content {
  flex: 1;
  padding: 2rem;
}

.app-footer {
  background: #2c3e50;
  color: white;
  text-align: center;
  padding: 1rem;
}
</style>