import {
  IdCard, CreditCard, BookMarked, Car, Vote, Baby, House, GraduationCap,
  ShieldCheck, Wind, ScrollText, FileText, ReceiptText, Building2,
  HeartPulse, Umbrella, Landmark, Stethoscope, Sparkles, FileSignature,
} from "lucide-vue-next";

// Monoline icons per document type — quiet, premium, not emoji.
export const TYPE_ICON: Record<string, any> = {
  aadhaar: IdCard, pan: CreditCard, passport: BookMarked, driving_license: Car,
  voter_id: Vote, birth_certificate: Baby, address_proof: House,
  sslc: GraduationCap, hsc: GraduationCap, degree: GraduationCap,
  rc: Car, vehicle_insurance: ShieldCheck, puc: Wind,
  sale_deed: ScrollText, encumbrance_certificate: FileText,
  property_tax_receipt: ReceiptText, building_permit: Building2,
  health_insurance: HeartPulse, life_insurance: Umbrella,
  itr: Landmark, will: FileSignature, medical_record: Stethoscope, other: FileText,
};
export const EVENT_ICON = Sparkles;
export const typeIcon = (key: string): any => TYPE_ICON[key] ?? FileText;
