// A little warmth. Contextual one-liners shown on documents and events —
// original lines with a Malayali/desi tilt, never copyrighted quotes.

const DOC: Record<string, string> = {
  passport: "The little book that turns plans into boarding passes.",
  aadhaar: "Twelve digits the whole country seems to want.",
  pan: "Ten characters between you and every bank form.",
  driving_license: "Freedom, laminated.",
  voter_id: "One card, one vote, one long queue.",
  birth_certificate: "Where every other document's story begins.",
  address_proof: "Proof that you live somewhere the post can find.",
  sslc: "The first certificate you were ever proud of.",
  hsc: "Two years that decided a surprising amount.",
  degree: "Years of your life, folded into one sheet.",
  rc: "The car is yours. This says so.",
  vehicle_insurance: "Boring, until the one day it isn't.",
  puc: "The little slip that keeps the air a bit cleaner.",
  sale_deed: "Ink that turns a house into home.",
  encumbrance_certificate: "The receipt that says nobody else has a claim.",
  property_tax_receipt: "The town's yearly reminder that you belong to it.",
  building_permit: "Permission to turn a plan into walls.",
  health_insurance: "Peace of mind, renewed yearly.",
  life_insurance: "A quiet promise to the people you love.",
  itr: "Proof to the world that the numbers add up.",
  will: "The hardest one to write, the kindest one to leave.",
  medical_record: "The story your body has been keeping.",
};
const CAT: Record<string, string> = {
  identity: "Proof that you are, in fact, you.",
  property: "Paper that holds the ground beneath you.",
  vehicle: "What keeps you road-legal.",
  insurance: "Quiet promises for loud days.",
  health: "The record that outlives the fever.",
  education: "What you learned, on file.",
  financial: "The money, on paper.",
  legal: "Words that hold, when it matters.",
};
const EVENT: Record<string, string> = {
  apply_passport: "Gather these, and the world gets a little closer.",
  buy_vehicle: "New keys always come with new paperwork.",
  buy_property: "The longest signing session of your life.",
  join_college: "The forms that come before the fun.",
  apply_loan: "They'll want to know you're good for it. Here's how you show them.",
  bereavement: "Take your time. These will wait for you.",
};

export const docRemark = (typeKey: string, category?: string) =>
  DOC[typeKey] ?? (category ? CAT[category] : "") ?? "";
export const eventRemark = (templateKey?: string) =>
  (templateKey ? EVENT[templateKey] : "") ?? "";
