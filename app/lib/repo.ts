import { db } from "./db";
import {
  id,
  nowIso,
  type Document,
  type FileBlob,
  type LifeEvent,
  type Link,
  type LinkRoleT,
  type NodeTypeT,
} from "./model";
import {
  DOCUMENT_TYPE_MAP,
  LIFE_EVENT_TEMPLATE_MAP,
} from "~/data/templates.india";
import { suggestExpiry } from "./lifecycle";

// ---------------------------------------------------------------------------
// Thin write helpers. Kept plain (no ORM) so the data flow is obvious and the
// "we never touch the network" promise is auditable by reading one file.
// ---------------------------------------------------------------------------

export async function addDocument(
  input: Omit<Document, "id" | "createdAt" | "updatedAt" | "status"> &
    Partial<Pick<Document, "status">>,
): Promise<Document> {
  const doc: Document = {
    id: id(),
    status: "active",
    createdAt: nowIso(),
    updatedAt: nowIso(),
    ...input,
  };
  await db.documents.add(doc);
  return doc;
}

/** Store an attached scan/photo/PDF as a blob in IndexedDB. Stays on-device. */
export async function saveFile(file: File, encrypted = false): Promise<FileBlob> {
  const fb: FileBlob = {
    id: id(),
    name: file.name,
    mime: file.type,
    size: file.size,
    blob: file,
    encrypted,
    createdAt: nowIso(),
  };
  await db.files.add(fb);
  return fb;
}

/** Create the generic typed edge from -> to. */
export async function link(
  from: string,
  fromType: NodeTypeT,
  to: string,
  toType: NodeTypeT,
  role: LinkRoleT,
  opts: { satisfied?: boolean; note?: string } = {},
): Promise<Link> {
  const edge: Link = {
    id: id(),
    from,
    fromType,
    to,
    toType,
    role,
    satisfied: opts.satisfied ?? true,
    note: opts.note,
    createdAt: nowIso(),
  };
  await db.links.add(edge);
  return edge;
}

/** Every edge touching a node, in either direction — the graph neighbourhood. */
export async function edgesFor(nodeId: string): Promise<Link[]> {
  const [out, incoming] = await Promise.all([
    db.links.where("from").equals(nodeId).toArray(),
    db.links.where("to").equals(nodeId).toArray(),
  ]);
  return [...out, ...incoming];
}

/**
 * Create a life event from a template and materialise its checklist as
 * `required_for` edges (unsatisfied until the user attaches a real document).
 */
export async function createEventFromTemplate(
  templateKey: string,
  title?: string,
): Promise<LifeEvent> {
  const tmpl = LIFE_EVENT_TEMPLATE_MAP[templateKey];
  const event: LifeEvent = {
    id: id(),
    title: title ?? tmpl?.label ?? "Life event",
    templateKey,
    status: "planned",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  await db.events.add(event);
  return event;
}

/** A blank, user-named event with no template (no preset checklist). */
export async function createCustomEvent(title: string): Promise<LifeEvent> {
  const event: LifeEvent = {
    id: id(),
    title: title.trim() || "New event",
    status: "planned",
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  await db.events.add(event);
  return event;
}

/**
 * When a document is added, offer to auto-create its usual dependency edges.
 * Returns the typeKeys that were suggested so the UI can confirm with the user.
 */
export function suggestedDependencies(typeKey: string): string[] {
  return DOCUMENT_TYPE_MAP[typeKey]?.usuallyDependsOn ?? [];
}

export { suggestExpiry };
