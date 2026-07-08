<script setup lang="ts">
import { useRouter } from "vue-router";
import { usePrefs } from "~/composables/usePrefs";
import { db } from "~/lib/db";

const { prefs, save } = usePrefs();
const router = useRouter();
const { locale, locales, setLocale } = useI18n();

const integrations = [
  { key: "pin", name: "PIN-code lookup", by: "postalpincode.in", status: "active",
    desc: "Resolve an Indian PIN code to its district and state while adding a document. The only feature that touches the network, and it only ever sends a PIN." },
  { key: "ics", name: "Calendar export (.ics)", by: "Local", status: "soon",
    desc: "Export any renewal as a calendar event you can add to Google, Apple or Outlook. Generated on-device." },
  { key: "gcal", name: "Google Calendar sync", by: "Google", status: "soon",
    desc: "Two-way sync of renewal reminders. Opt-in, scoped to a single calendar." },
  { key: "digilocker", name: "DigiLocker import", by: "Govt. of India", status: "soon",
    desc: "Pull issued documents straight from your DigiLocker account." },
];

function togglePin() { save({ allowPinLookup: !prefs.allowPinLookup }); }
function redoSetup() { save({ onboarded: false }); router.push("/welcome"); }
async function eraseAll() {
  if (!confirm("Erase everything on this device: documents, events, links, files? This cannot be undone.")) return;
  await db.delete();
  localStorage.removeItem("almirah:prefs");
  location.href = "/";
}
</script>

<template>
  <div>
    <p class="marker" v-reveal="0" style="margin-bottom:10px">Settings</p>
    <h1 v-reveal="{ delay: 0.03 }" style="margin:0 0 40px">Integrations & data.</h1>

    <section v-reveal="{ delay: 0.05 }" style="margin-bottom:48px">
      <p class="marker" style="margin-bottom:18px"><b>01</b> Integrations</p>
      <div class="stack">
        <div v-for="ig in integrations" :key="ig.key" class="ig">
          <div class="grow">
            <div class="row" style="gap:10px">
              <strong class="ig-name">{{ ig.name }}</strong>
              <span class="badge" :class="ig.status === 'active' ? 'ok' : 'neutral'">
                <span class="dot"></span>{{ ig.status === "active" ? "Active" : "Planned" }}
              </span>
            </div>
            <p class="muted" style="margin:6px 0 0;font-size:.9rem;max-width:60ch">{{ ig.desc }}</p>
            <span class="faint" style="font-size:.78rem">via {{ ig.by }}</span>
          </div>
          <button v-if="ig.key === 'pin'" class="toggle" :class="{ on: prefs.allowPinLookup }"
            role="switch" :aria-checked="prefs.allowPinLookup" @click="togglePin"><span /></button>
        </div>
      </div>
    </section>

    <section v-reveal="{ delay: 0.08 }" style="margin-bottom:48px">
      <p class="marker" style="margin-bottom:18px"><b>02</b> {{ $t("settings.language") }}</p>
      <div class="row" style="gap:10px">
        <button v-for="l in locales" :key="l.code" class="chip" :class="{ sel: locale === l.code }" @click="setLocale(l.code)">
          {{ l.name }}
        </button>
      </div>
    </section>

    <section v-reveal="{ delay: 0.11 }" style="border-top:1px solid var(--line);padding-top:26px">
      <p class="marker" style="margin-bottom:18px"><b>03</b> Your data</p>
      <div class="row" style="gap:12px">
        <button class="btn ghost sm" @click="redoSetup">Re-run setup</button>
        <button class="btn ghost sm" style="color:var(--danger);border-color:var(--danger)" @click="eraseAll">Erase all data</button>
      </div>
      <p class="muted" style="margin-top:14px;font-size:.88rem;max-width:56ch">
        Change your name, accent and focus anytime by re-running setup. Everything lives only on
        this device. Erasing removes every document, event and file for good. There is no cloud
        copy to restore from.
      </p>
    </section>
  </div>
</template>

<style scoped>
.ig { display: flex; align-items: flex-start; gap: 16px; padding: 18px; border: 1px solid var(--line); border-radius: var(--r); background: var(--surface); }
.ig-name { font-family: var(--font-display); font-weight: 460; font-size: 1.15rem; }
.toggle { flex: 0 0 auto; width: 46px; height: 28px; border-radius: 999px; border: 1px solid var(--line-2); background: var(--panel); position: relative; cursor: pointer; padding: 0; transition: background .2s var(--ease), border-color .2s var(--ease); }
.toggle span { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: var(--ink-3); transition: transform .22s var(--ease), background .2s var(--ease); }
.toggle.on { background: var(--accent-soft); border-color: var(--accent); }
.toggle.on span { transform: translateX(18px); background: var(--accent); }
.chip { padding: 9px 16px; border-radius: 999px; border: 1px solid var(--line-2); background: var(--surface); cursor: pointer; font-weight: 620; font-size: .92rem; transition: border-color .2s var(--ease), background .2s var(--ease); }
.chip.sel { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); }
</style>
