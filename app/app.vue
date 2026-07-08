<script setup lang="ts">
// Page transition is enabled app-wide; individual sections add GSAP reveals.
</script>

<template>
  <div class="app-frame">
    <header class="topbar">
      <NuxtLink to="/" class="brand" aria-label="Almirah home">
        <Logo :size="30" />
        <span class="name">Almirah</span>
      </NuxtLink>
      <span class="badge neutral" style="font-size:0.72rem">
        <span class="dot" style="background:var(--ok)"></span> On this device
      </span>
    </header>

    <main class="container">
      <NuxtPage />
    </main>

    <AppNav />
    <Toaster />
  </div>
</template>

<style>
.app-frame {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}
</style>
