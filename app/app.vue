<template>
  <div class="shell">
    <!-- Desktop sidebar -->
    <aside class="sidebar">
      <NuxtLink to="/" class="brand" aria-label="Almirah home">
        <Logo :size="38" />
        <span>
          <span class="name">Almirah</span>
          <span class="ml-sub ml">അലമാര</span>
        </span>
      </NuxtLink>
      <hr class="kasavu" style="margin: 0 8px 10px" />
      <NuxtLink to="/" class="side-link"><span class="ico" aria-hidden="true">🏠</span>Home</NuxtLink>
      <NuxtLink to="/documents" class="side-link"><span class="ico" aria-hidden="true">🗂️</span>Documents</NuxtLink>
      <NuxtLink to="/events" class="side-link"><span class="ico" aria-hidden="true">✨</span>Life events</NuxtLink>
      <NuxtLink to="/map" class="side-link"><span class="ico" aria-hidden="true">🕸️</span>Connections map</NuxtLink>
      <NuxtLink to="/documents/new" class="btn primary side-cta"><span aria-hidden="true">＋</span> Add document</NuxtLink>
      <div class="foot"><span class="dot" aria-hidden="true"></span> Stored only on this device</div>
    </aside>

    <div class="main">
      <!-- Mobile top bar -->
      <header class="topbar-m">
        <NuxtLink to="/" class="brand" aria-label="Almirah home">
          <Logo :size="28" /><span class="name">Almirah</span>
        </NuxtLink>
        <span class="badge neutral" style="font-size:.7rem"><span class="dot" style="background:var(--ok)"></span> On device</span>
      </header>

      <div class="content"><NuxtPage /></div>

      <!-- Mobile bottom nav -->
      <nav class="appnav" aria-label="Primary">
        <NuxtLink to="/" aria-label="Home"><span class="ico" aria-hidden="true">🏠</span>Home</NuxtLink>
        <NuxtLink to="/documents" aria-label="Documents"><span class="ico" aria-hidden="true">🗂️</span>Docs</NuxtLink>
        <NuxtLink to="/map" aria-label="Connections map"><span class="ico" aria-hidden="true">🕸️</span>Map</NuxtLink>
        <NuxtLink to="/events" aria-label="Life events"><span class="ico" aria-hidden="true">✨</span>Events</NuxtLink>
        <NuxtLink to="/documents/new" aria-label="Add"><span class="ico" aria-hidden="true">＋</span>Add</NuxtLink>
      </nav>
    </div>

    <Toaster />
  </div>
</template>
