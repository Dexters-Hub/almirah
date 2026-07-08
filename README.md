# Almirah 🗄️

**The smart almirah for your family's important documents.**

Every family keeps its passports, property papers, certificates, and policies in
one steel almirah. Almirah (the app) is that cupboard made intelligent: it knows
*what* you have, *when* it expires, *what each thing is for*, and *where the
original is kept* — and it reminds you before it's too late.

It is **not** a cloud vault. It thinks in **life events and relationships, not
folders**.

> Apply for a passport → needs Birth Certificate, Aadhaar, Address Proof.
> Later, open your Birth Certificate → see *every* event it was used in.

## Principles

- **Private by default** — data lives in your browser, on your device. No server, no account, no upload, no telemetry.
- **Local-first & offline** — installable PWA; works with no network.
- **Low typing** — pick a document type and expiry rules, renewal lead times, and likely dependencies are pre-filled.
- **Accessible** — large type, high contrast, big tap targets, built for families and elderly users.
- **Open source** — MIT licensed.

## Status

Early MVP (v0.1). India-first template pack. Working today:

- Add documents with type-driven smart defaults
- Expiry / renewal urgency on a "needs attention" dashboard
- Life-event checklists ("what do I need for X?") with ready/missing status
- The reverse view: open a document → see every event it was used in
- Physical-location tracking ("where is the original?")

Deliberately **not** in v1: sync, accounts, family sharing, full E2E encryption,
OCR, AI inference. See the roadmap in the discovery notes.

## Architecture

Pure client-side SPA. There is no backend.

- **App:** Nuxt 3 (`ssr: false`) + Vue 3 + TypeScript + Pinia
- **Storage:** IndexedDB via Dexie — one generic typed-edge table (`links`) models the whole graph
- **PWA:** `@vite-pwa/nuxt` (offline app shell)
- **Dates/recurrence:** date-fns + rrule

```
app/
  lib/model.ts            # Zod schemas + the typed-edge graph model
  lib/db.ts               # Dexie/IndexedDB schema
  lib/lifecycle.ts        # expiry / renewal urgency logic
  lib/repo.ts             # write helpers, template-driven suggestions
  data/templates.india.ts # document types + life-event templates (the "intelligence")
  pages/                  # dashboard, documents, life events
```

## Develop

```bash
cd app
npm install
npm run dev
```

## License

MIT — see [LICENSE](./LICENSE).
