<template>
  <div class="shell">
    <header class="topbar">
      <NuxtLink to="/" class="brand" aria-label="Almirah home">
        <span class="name">Almirah</span>
        <span class="ml-sub ml">അലമാര</span>
      </NuxtLink>
      <nav class="topnav" aria-label="Primary">
        <NuxtLink to="/">Home</NuxtLink>
        <NuxtLink to="/documents">Documents</NuxtLink>
        <NuxtLink to="/events">Events</NuxtLink>
        <NuxtLink to="/map">Map</NuxtLink>
        <NuxtLink to="/documents/new" class="cta">Add +</NuxtLink>
      </nav>
    </header>

    <main class="main">
      <div class="content">
        <NuxtPage />
        <div class="foot-line"><span class="dot" aria-hidden="true"></span> Stored only on this device · nothing is uploaded</div>
      </div>
    </main>

    <Toaster />
  </div>
</template>
