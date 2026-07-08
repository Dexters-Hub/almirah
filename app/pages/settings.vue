<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { usePrefs, ACCENTS } from "~/composables/usePrefs";
import { db } from "~/lib/db";
import { useToast } from "~/composables/useToast";

const { prefs, save } = usePrefs();
const router = useRouter();
const { toast } = useToast();
const name = ref(prefs.name);

const focusOpts = [
  { k: "renewals", label: "Never miss a renewal" },
  { k: "family", label: "Family & life events" },
  { k: "property", label: "Property & assets" },
  { k: "all", label: "A bit of everything" },
];

// Live-apply the accent the moment you tap a swatch.
function setAccent(a: string) { save({ accent: a as any }); }
function setFocus(f: string) { save({ focus: f as any }); }
function saveName() { save({ name: name.value.trim() }); toast("Saved"); }

function redoSetup() { save({ onboarded: false }); router.push("/welcome"); }
async function eraseAll() {
  if (!confirm("Erase everything on this device — documents, events, links, files? This cannot be undone.")) return;
  await db.delete();
  localStorage.removeItem("almirah:prefs");
  location.href = "/";
}
</script>

<template>
  <div>
    <p class="marker" v-reveal="0" style="margin-bottom:10px">Settings</p>
    <h1 v-reveal="{ delay: 0.03 }" style="margin:0 0 40px">Make it yours.</h1>

    <section v-reveal="{ delay: 0.05 }" style="margin-bottom:44px">
      <p class="marker" style="margin-bottom:16px"><b>01</b> Accent</p>
      <div class="row" style="gap:12px">
        <button v-for="a in ACCENTS" :key="a.key" class="sw" :class="{ sel: prefs.accent === a.key }" @click="setAccent(a.key)">
          <span class="dot" :style="{ background: a.swatch }"></span>{{ a.label }}
        </button>
      </div>
    </section>

    <section v-reveal="{ delay: 0.07 }" style="margin-bottom:44px;max-width:420px">
      <p class="marker" style="margin-bottom:16px"><b>02</b> Your name</p>
      <div class="row">
        <input v-model="name" placeholder="Your name" style="flex:1" @keydown.enter="saveName" />
        <button class="btn sm" @click="saveName">Save</button>
      </div>
    </section>

    <section v-reveal="{ delay: 0.09 }" style="margin-bottom:44px">
      <p class="marker" style="margin-bottom:16px"><b>03</b> What your home leads with</p>
      <div class="row" style="gap:10px">
        <button v-for="f in focusOpts" :key="f.k" class="chip" :class="{ sel: prefs.focus === f.k }" @click="setFocus(f.k)">{{ f.label }}</button>
      </div>
    </section>

    <section v-reveal="{ delay: 0.11 }" style="border-top:1px solid var(--line);padding-top:24px">
      <p class="marker" style="margin-bottom:16px"><b>04</b> Data</p>
      <div class="row" style="gap:12px">
        <button class="btn ghost sm" @click="redoSetup">Re-run setup</button>
        <button class="btn ghost sm" style="color:var(--danger);border-color:var(--danger)" @click="eraseAll">Erase all data</button>
      </div>
      <p class="muted" style="margin-top:12px;font-size:.86rem;max-width:52ch">Everything lives only on this device. Erasing removes every document, event and file for good — there's no cloud copy to restore from.</p>
    </section>
  </div>
</template>

<style scoped>
.sw { display: inline-flex; align-items: center; gap: 10px; padding: 11px 18px; border-radius: 999px; border: 1px solid var(--line-2); background: var(--surface); cursor: pointer; font-weight: 640; transition: border-color .2s var(--ease), box-shadow .2s var(--ease); }
.sw .dot { width: 16px; height: 16px; border-radius: 50%; }
.sw.sel { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-soft); }
.chip { padding: 9px 16px; border-radius: 999px; border: 1px solid var(--line-2); background: var(--surface); cursor: pointer; font-weight: 620; font-size: .9rem; transition: border-color .2s var(--ease), background .2s var(--ease); }
.chip.sel { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); }
</style>
