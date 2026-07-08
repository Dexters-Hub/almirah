import Dexie, { type Table } from "dexie";
import type {
  Person,
  Organization,
  Asset,
  Document,
  LifeEvent,
  Link,
  Renewal,
  FileBlob,
} from "./model";

// ---------------------------------------------------------------------------
// The entire database lives in IndexedDB, in the user's browser. There is no
// network layer. `links` is indexed on both `from` and `to` so the reverse
// lookup ("where was this document used?") is O(matches), not a table scan.
// ---------------------------------------------------------------------------
export class AlmirahDB extends Dexie {
  people!: Table<Person, string>;
  organizations!: Table<Organization, string>;
  assets!: Table<Asset, string>;
  documents!: Table<Document, string>;
  events!: Table<LifeEvent, string>;
  links!: Table<Link, string>;
  renewals!: Table<Renewal, string>;
  files!: Table<FileBlob, string>;

  constructor() {
    super("almirah");
    this.version(1).stores({
      people: "id, relationship, name",
      organizations: "id, kind, name",
      assets: "id, kind, name",
      documents: "id, typeKey, ownerId, issuerId, status, expiryDate",
      events: "id, templateKey, status, date",
      // Compound-friendly indexes for fast forward AND reverse edge lookups.
      links: "id, from, to, role, [from+role], [to+role], fromType, toType",
      renewals: "id, documentId, dueDate, status",
      files: "id",
    });
  }
}

export const db = new AlmirahDB();
