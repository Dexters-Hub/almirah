import { db } from "./db";
import { DOCUMENT_TYPE_MAP } from "~/data/templates.india";
import { LINK_ROLE_LABEL, type LinkRoleT } from "./model";

export interface GraphNode {
  id: string;
  name: string;
  kind: "doc" | "event";
  emoji: string;
  typeKey: string;
  category: string; // document category, or "event"
  val: number; // relative size (by degree)
  route: string;
}
export interface GraphLink {
  source: string;
  target: string;
  role: LinkRoleT;
  label: string;
}
export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

/**
 * Build the document<->event web. If `focusEventId` is given, restrict to that
 * event and the documents it touches (the per-event "docs used" graph).
 */
export async function buildGraph(focusEventId?: string): Promise<GraphData> {
  const [docs, events, edges] = await Promise.all([
    db.documents.toArray(),
    db.events.toArray(),
    db.links.toArray(),
  ]);

  const degree = new Map<string, number>();
  const bump = (id: string) => degree.set(id, (degree.get(id) ?? 0) + 1);

  // Keep only edges between documents and events (v1 graph surface).
  let usable = edges.filter(
    (e) =>
      (e.fromType === "document" || e.fromType === "event") &&
      (e.toType === "document" || e.toType === "event"),
  );
  if (focusEventId) {
    usable = usable.filter((e) => e.from === focusEventId || e.to === focusEventId);
  }

  const keep = new Set<string>();
  const links: GraphLink[] = usable.map((e) => {
    keep.add(e.from);
    keep.add(e.to);
    bump(e.from);
    bump(e.to);
    return { source: e.from, target: e.to, role: e.role, label: LINK_ROLE_LABEL[e.role] };
  });

  // Without a focus, show every node (even unconnected) so nothing is hidden.
  const includeAll = !focusEventId;
  const nodes: GraphNode[] = [];
  for (const d of docs) {
    if (!includeAll && !keep.has(d.id)) continue;
    nodes.push({
      id: d.id,
      name: d.title,
      kind: "doc",
      emoji: DOCUMENT_TYPE_MAP[d.typeKey]?.emoji ?? "📄",
      typeKey: d.typeKey,
      category: DOCUMENT_TYPE_MAP[d.typeKey]?.category ?? "legal",
      val: 1 + (degree.get(d.id) ?? 0),
      route: `/documents/${d.id}`,
    });
  }
  for (const ev of events) {
    if (!includeAll && !keep.has(ev.id)) continue;
    nodes.push({
      id: ev.id,
      name: ev.title,
      kind: "event",
      emoji: "✨",
      typeKey: "",
      category: "event",
      val: 2 + (degree.get(ev.id) ?? 0) * 1.5,
      route: `/events/${ev.id}`,
    });
  }
  return { nodes, links };
}
