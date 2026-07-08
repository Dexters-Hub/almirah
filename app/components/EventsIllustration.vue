<template>
  <!-- Bespoke Almirah illustration: colour-coded documents drawn together by an
       event. Not stock art — our own motif, echoing the connections graph. -->
  <svg viewBox="0 0 320 240" fill="none" class="ev-illo" aria-hidden="true">
    <!-- connecting thread -->
    <path d="M70 150 C 110 90, 150 70, 176 96 M176 96 C 210 130, 250 120, 262 92"
      stroke="var(--line-2)" stroke-width="2" stroke-dasharray="4 6" stroke-linecap="round" />

    <!-- document cards -->
    <g transform="rotate(-8 70 150)">
      <rect x="40" y="120" width="60" height="76" rx="9" fill="var(--cat-identity-soft)" stroke="var(--cat-identity)" stroke-width="2" />
      <rect x="50" y="134" width="34" height="5" rx="2.5" fill="var(--cat-identity)" opacity=".6" />
      <rect x="50" y="146" width="40" height="5" rx="2.5" fill="var(--cat-identity)" opacity=".35" />
      <rect x="50" y="158" width="28" height="5" rx="2.5" fill="var(--cat-identity)" opacity=".35" />
    </g>
    <g transform="rotate(7 250 92)">
      <rect x="222" y="60" width="60" height="76" rx="9" fill="var(--cat-vehicle-soft)" stroke="var(--cat-vehicle)" stroke-width="2" />
      <rect x="232" y="74" width="34" height="5" rx="2.5" fill="var(--cat-vehicle)" opacity=".6" />
      <rect x="232" y="86" width="40" height="5" rx="2.5" fill="var(--cat-vehicle)" opacity=".35" />
      <rect x="232" y="98" width="28" height="5" rx="2.5" fill="var(--cat-vehicle)" opacity=".35" />
    </g>
    <g transform="rotate(-4 150 200)">
      <rect x="120" y="168" width="60" height="76" rx="9" fill="var(--cat-property-soft)" stroke="var(--cat-property)" stroke-width="2" />
      <rect x="130" y="182" width="34" height="5" rx="2.5" fill="var(--cat-property)" opacity=".6" />
      <rect x="130" y="194" width="40" height="5" rx="2.5" fill="var(--cat-property)" opacity=".35" />
    </g>

    <!-- the event: a star hub -->
    <circle cx="176" cy="96" r="24" fill="var(--accent)" />
    <path d="M176 82 l3.4 7.4 8.1.9 -6 5.5 1.7 8 -7.2-4 -7.2 4 1.7-8 -6-5.5 8.1-.9z" fill="var(--gold-2, #d9b877)" />
  </svg>
</template>

<style scoped>
.ev-illo { width: 100%; max-width: 340px; height: auto; }
</style>
