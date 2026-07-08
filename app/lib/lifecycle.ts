import { differenceInCalendarDays, parseISO, addYears, formatISO } from "date-fns";
import type { Document, DocumentStatusT } from "./model";
import { DOCUMENT_TYPE_MAP } from "~/data/templates.india";

export interface ExpiryState {
  status: DocumentStatusT;
  daysLeft: number | null; // negative = overdue
  label: string;
}

/**
 * Single source of truth for "how urgent is this document?". Combines the
 * document's own status with its expiry date and its type's lead time.
 */
export function expiryState(doc: Document, today = new Date()): ExpiryState {
  if (doc.status === "lost") return { status: "lost", daysLeft: null, label: "Lost" };
  if (!doc.expiryDate) return { status: "active", daysLeft: null, label: "No expiry" };

  const daysLeft = differenceInCalendarDays(parseISO(doc.expiryDate), today);
  const type = DOCUMENT_TYPE_MAP[doc.typeKey];
  const lead = type?.renewalLeadDays ?? 30;

  if (daysLeft < 0) return { status: "expired", daysLeft, label: `Expired ${-daysLeft}d ago` };
  if (daysLeft <= lead)
    return { status: "expiring", daysLeft, label: `Expires in ${daysLeft}d` };
  return { status: "active", daysLeft, label: `Valid ${daysLeft}d` };
}

/** Suggest an expiry date from a type's typical validity and an issue date. */
export function suggestExpiry(typeKey: string, issueDate?: string): string | undefined {
  const type = DOCUMENT_TYPE_MAP[typeKey];
  if (!type?.expires || !type.validityYears || !issueDate) return undefined;
  return formatISO(addYears(parseISO(issueDate), type.validityYears), {
    representation: "date",
  });
}

/** Ordering key so the dashboard surfaces the most urgent things first. */
export function urgencyRank(s: ExpiryState): number {
  switch (s.status) {
    case "expired":
      return 0;
    case "expiring":
      return 1;
    case "renewing":
      return 2;
    case "active":
      return 3;
    default:
      return 4;
  }
}
