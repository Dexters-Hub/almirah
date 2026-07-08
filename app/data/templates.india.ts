// ---------------------------------------------------------------------------
// India template pack.
//
// This is the product's "intelligence" in v1 — no ML, no OCR required. Picking
// a document type pre-fills expiry behaviour, renewal lead time, and suggests
// the documents it usually depends on. Picking a life event pre-fills the
// checklist of documents usually required. These are SUGGESTIONS the user
// confirms, never assertions.
//
// Designed to be replaced/extended by community packs per country later.
// ---------------------------------------------------------------------------

export interface DocumentType {
  key: string;
  label: string;
  category:
    | "identity"
    | "education"
    | "vehicle"
    | "property"
    | "financial"
    | "insurance"
    | "health"
    | "legal";
  /** Does this document expire at all? */
  expires: boolean;
  /** Typical validity in years, used to pre-fill an expiry date suggestion. */
  validityYears?: number;
  /** Start reminding this many days before expiry. */
  renewalLeadDays?: number;
  /** typeKeys this document is usually produced from (its dependencies). */
  usuallyDependsOn?: string[];
  /** Free-text hint shown under the type when selected. */
  hint?: string;
  emoji: string;
}

export const DOCUMENT_TYPES: DocumentType[] = [
  {
    key: "aadhaar",
    label: "Aadhaar",
    category: "identity",
    expires: false,
    emoji: "🪪",
    hint: "No expiry. Update biometrics for children at 5 and 15.",
  },
  {
    key: "pan",
    label: "PAN Card",
    category: "identity",
    expires: false,
    emoji: "💳",
    hint: "No expiry. Required for most financial and tax activity.",
  },
  {
    key: "passport",
    label: "Passport",
    category: "identity",
    expires: true,
    validityYears: 10,
    renewalLeadDays: 270, // many countries need 6+ months validity; renew early
    usuallyDependsOn: ["birth_certificate", "aadhaar", "address_proof"],
    emoji: "📕",
    hint: "Renew ~9 months early — visas often need 6 months validity left.",
  },
  {
    key: "driving_license",
    label: "Driving License",
    category: "identity",
    expires: true,
    validityYears: 20,
    renewalLeadDays: 60,
    usuallyDependsOn: ["aadhaar", "address_proof"],
    emoji: "🚗",
  },
  {
    key: "voter_id",
    label: "Voter ID (EPIC)",
    category: "identity",
    expires: false,
    emoji: "🗳️",
  },
  {
    key: "birth_certificate",
    label: "Birth Certificate",
    category: "identity",
    expires: false,
    emoji: "👶",
    hint: "Foundational document — many others depend on it.",
  },
  {
    key: "address_proof",
    label: "Address Proof",
    category: "identity",
    expires: false,
    emoji: "🏠",
    hint: "Utility bill, rent agreement, or similar.",
  },
  {
    key: "sslc",
    label: "10th (SSLC) Certificate",
    category: "education",
    expires: false,
    emoji: "🎓",
  },
  {
    key: "hsc",
    label: "12th (HSC) Certificate",
    category: "education",
    expires: false,
    emoji: "🎓",
  },
  {
    key: "degree",
    label: "Degree Certificate",
    category: "education",
    expires: false,
    usuallyDependsOn: ["hsc"],
    emoji: "🎓",
  },
  {
    key: "rc",
    label: "Vehicle RC",
    category: "vehicle",
    expires: true,
    validityYears: 15,
    renewalLeadDays: 90,
    emoji: "🚙",
    hint: "Registration Certificate. Private vehicles: 15 years, then renew.",
  },
  {
    key: "vehicle_insurance",
    label: "Vehicle Insurance",
    category: "insurance",
    expires: true,
    validityYears: 1,
    renewalLeadDays: 30,
    usuallyDependsOn: ["rc"],
    emoji: "🛡️",
    hint: "Mandatory. Lapse = illegal to drive + loss of no-claim bonus.",
  },
  {
    key: "puc",
    label: "PUC Certificate",
    category: "vehicle",
    expires: true,
    validityYears: 1,
    renewalLeadDays: 15,
    emoji: "💨",
  },
  {
    key: "sale_deed",
    label: "Sale Deed",
    category: "property",
    expires: false,
    emoji: "🏡",
  },
  {
    key: "encumbrance_certificate",
    label: "Encumbrance Certificate",
    category: "property",
    expires: false,
    emoji: "📜",
  },
  {
    key: "property_tax_receipt",
    label: "Property Tax Receipt",
    category: "property",
    expires: true,
    validityYears: 1,
    renewalLeadDays: 30,
    emoji: "🧾",
  },
  {
    key: "building_permit",
    label: "Building Permit",
    category: "property",
    expires: false,
    emoji: "🏗️",
  },
  {
    key: "health_insurance",
    label: "Health Insurance",
    category: "insurance",
    expires: true,
    validityYears: 1,
    renewalLeadDays: 45,
    emoji: "🏥",
  },
  {
    key: "life_insurance",
    label: "Life Insurance Policy",
    category: "insurance",
    expires: false,
    emoji: "🛟",
  },
  {
    key: "itr",
    label: "Income Tax Return",
    category: "financial",
    expires: false,
    emoji: "🧮",
    hint: "Keep 6+ years. Often needed for loans and visas.",
  },
  {
    key: "will",
    label: "Will",
    category: "legal",
    expires: false,
    emoji: "📝",
    hint: "Note where the signed original and witnesses' details are.",
  },
  {
    key: "medical_record",
    label: "Medical Record",
    category: "health",
    expires: false,
    emoji: "🩺",
  },
  {
    key: "other",
    label: "Other Document",
    category: "legal",
    expires: false,
    emoji: "📄",
  },
];

export const DOCUMENT_TYPE_MAP: Record<string, DocumentType> =
  Object.fromEntries(DOCUMENT_TYPES.map((t) => [t.key, t]));

export interface LifeEventTemplate {
  key: string;
  label: string;
  emoji: string;
  description: string;
  /** Document typeKeys usually required to complete this event. */
  requires: string[];
  /** Document typeKeys this event usually produces. */
  produces: string[];
}

export const LIFE_EVENT_TEMPLATES: LifeEventTemplate[] = [
  {
    key: "apply_passport",
    label: "Apply for / renew Passport",
    emoji: "📕",
    description: "Fresh passport or renewal via Passport Seva.",
    requires: ["birth_certificate", "aadhaar", "address_proof", "pan"],
    produces: ["passport"],
  },
  {
    key: "buy_vehicle",
    label: "Buy a vehicle",
    emoji: "🚗",
    description: "Register a new vehicle and get it road-legal.",
    requires: ["aadhaar", "address_proof", "pan"],
    produces: ["rc", "vehicle_insurance", "puc", "driving_license"],
  },
  {
    key: "buy_property",
    label: "Buy property",
    emoji: "🏡",
    description: "Purchase and register a house or land.",
    requires: ["pan", "aadhaar", "address_proof", "itr"],
    produces: [
      "sale_deed",
      "encumbrance_certificate",
      "property_tax_receipt",
    ],
  },
  {
    key: "join_college",
    label: "Join college",
    emoji: "🎓",
    description: "Admission to a degree program.",
    requires: ["sslc", "hsc", "aadhaar", "birth_certificate"],
    produces: ["degree"],
  },
  {
    key: "apply_loan",
    label: "Apply for a loan",
    emoji: "🏦",
    description: "Home, vehicle, or personal loan.",
    requires: ["pan", "aadhaar", "address_proof", "itr"],
    produces: [],
  },
  {
    key: "bereavement",
    label: "When someone passes away",
    emoji: "🕯️",
    description:
      "The documents a family needs to settle affairs. Gentle, private, and yours alone.",
    requires: ["will", "life_insurance", "sale_deed", "aadhaar", "pan"],
    produces: [],
  },
];

export const LIFE_EVENT_TEMPLATE_MAP: Record<string, LifeEventTemplate> =
  Object.fromEntries(LIFE_EVENT_TEMPLATES.map((t) => [t.key, t]));
