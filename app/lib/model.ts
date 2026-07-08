import { z } from "zod";

// ---------------------------------------------------------------------------
// Almirah data model
//
// The whole product is a small graph. Rather than a join table per relationship,
// there is ONE generic typed-edge table (`links`) whose `role` says what the
// relationship means. Everything else (documents, people, assets, orgs, events)
// is a node. This is what makes "click Birth Certificate -> see every event it
// was used in" a single reverse lookup instead of a schema change.
// ---------------------------------------------------------------------------

export const id = () => crypto.randomUUID();
export const nowIso = () => new Date().toISOString();

/** A person whose documents we track: self, spouse, child, parent. */
export const PersonSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  relationship: z
    .enum(["self", "spouse", "child", "parent", "sibling", "other"])
    .default("self"),
  dateOfBirth: z.string().optional(), // ISO date
  notes: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Person = z.infer<typeof PersonSchema>;

/** An issuer or a place a document was submitted to: RTO, bank, passport office. */
export const OrganizationSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  kind: z
    .enum(["government", "bank", "insurer", "school", "employer", "other"])
    .default("other"),
  notes: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Organization = z.infer<typeof OrganizationSchema>;

/** A physical thing that documents describe: a property or a vehicle. */
export const AssetSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  kind: z.enum(["property", "vehicle", "other"]).default("other"),
  identifier: z.string().optional(), // reg number, survey number
  notes: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Asset = z.infer<typeof AssetSchema>;

export const DocumentStatus = z.enum([
  "active",
  "expiring", // computed convenience, may be persisted for filtering
  "expired",
  "lost",
  "renewing",
]);
export type DocumentStatusT = z.infer<typeof DocumentStatus>;

/** The core node. `typeKey` points at an entry in the India template pack. */
export const DocumentSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  typeKey: z.string(), // e.g. "passport", "aadhaar", "driving_license"
  ownerId: z.string().optional(), // -> Person
  issuerId: z.string().optional(), // -> Organization
  /** Document number is sensitive; kept out of titles/logs and rendered masked. */
  number: z.string().optional(),
  issueDate: z.string().optional(), // ISO date
  expiryDate: z.string().optional(), // ISO date
  status: DocumentStatus.default("active"),
  /** Where the ORIGINAL physical copy lives. This is often the real question. */
  physicalLocation: z.string().optional(),
  notes: z.string().optional(),
  /** Optional attached scan, stored as an encrypted/plain blob in `files`. */
  fileId: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Document = z.infer<typeof DocumentSchema>;

/** A life event that consumes and/or produces documents. */
export const LifeEventSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  templateKey: z.string().optional(), // -> life-event template
  date: z.string().optional(), // ISO date the event happened / is planned
  status: z.enum(["planned", "in_progress", "done"]).default("planned"),
  notes: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type LifeEvent = z.infer<typeof LifeEventSchema>;

/**
 * The one generic edge. `from`/`to` are node ids; `fromType`/`toType` disambiguate.
 * `role` is the meaning of the edge, always read as: from --role--> to.
 *   document --required_for--> event
 *   document --produced_by---> event
 *   document --depends_on----> document   (passport depends_on birth_certificate)
 *   document --submitted_to--> organization
 *   document --describes-----> asset
 */
export const LinkRole = z.enum([
  "required_for",
  "produced_by",
  "depends_on",
  "submitted_to",
  "describes",
  "related_to",
]);
export type LinkRoleT = z.infer<typeof LinkRole>;

export const NodeType = z.enum([
  "document",
  "event",
  "organization",
  "asset",
  "person",
]);
export type NodeTypeT = z.infer<typeof NodeType>;

export const LinkSchema = z.object({
  id: z.string(),
  from: z.string(),
  fromType: NodeType,
  to: z.string(),
  toType: NodeType,
  role: LinkRole,
  /** For checklist edges: has the user actually attached/satisfied it yet? */
  satisfied: z.boolean().default(true),
  note: z.string().optional(),
  createdAt: z.string(),
});
export type Link = z.infer<typeof LinkSchema>;

/** A concrete thing that must be renewed by a date, derived or manual. */
export const RenewalSchema = z.object({
  id: z.string(),
  documentId: z.string(),
  dueDate: z.string(), // ISO date
  /** How far ahead to start warning (days). Comes from the template by default. */
  leadTimeDays: z.number().int().default(30),
  /** RFC-5545 RRULE string for recurring renewals, if any. */
  recurrence: z.string().optional(),
  status: z.enum(["upcoming", "due", "overdue", "done"]).default("upcoming"),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Renewal = z.infer<typeof RenewalSchema>;

/** A binary attachment. In v1 stored as-is; v2 wraps this in client-side crypto. */
export const FileBlobSchema = z.object({
  id: z.string(),
  name: z.string(),
  mime: z.string(),
  size: z.number(),
  blob: z.instanceof(Blob),
  encrypted: z.boolean().default(false),
  createdAt: z.string(),
});
export type FileBlob = z.infer<typeof FileBlobSchema>;

/** Human-friendly labels for edge roles, read in the from->to direction. */
export const LINK_ROLE_LABEL: Record<LinkRoleT, string> = {
  required_for: "was required for",
  produced_by: "was produced by",
  depends_on: "depends on",
  submitted_to: "was submitted to",
  describes: "describes",
  related_to: "is related to",
};

/** The reverse reading, used on a document's "used in" panel. */
export const LINK_ROLE_REVERSE_LABEL: Record<LinkRoleT, string> = {
  required_for: "required",
  produced_by: "produced",
  depends_on: "is depended on by",
  submitted_to: "received",
  describes: "is described by",
  related_to: "is related to",
};
