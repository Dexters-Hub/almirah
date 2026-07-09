<template>
  <div class="shell">
    <header class="topbar">
      <NuxtLink to="/home" class="brand" aria-label="Almirah home">
        <span class="name">Almirah</span>
        <span class="ml-sub ml">അലമാര</span>
      </NuxtLink>
      <nav class="topnav" aria-label="Primary">
        <NuxtLink to="/home">{{ $t("nav.home") }}</NuxtLink>
        <NuxtLink to="/documents">{{ $t("nav.documents") }}</NuxtLink>
        <NuxtLink to="/events">{{ $t("nav.events") }}</NuxtLink>
        <NuxtLink to="/map">{{ $t("nav.map") }}</NuxtLink>
        <NuxtLink to="/settings">{{ $t("nav.settings") }}</NuxtLink>
        <NuxtLink to="/documents/new" class="cta">{{ $t("nav.add") }} +</NuxtLink>
      </nav>
    </header>

    <main class="main">
      <div class="content">
        <slot />
        <div class="foot-line">
          <span class="dot" aria-hidden="true"></span> Stored only on this device · nothing is uploaded
          <span style="margin-left:auto"><NuxtLink to="/">About Almirah ↗</NuxtLink></span>
        </div>
      </div>
    </main>
  </div>
</template>
