export interface Order {
  id: string;
  customerId: string;
  orderDate: string;
  deliveryDate?: string;
  status: "pending" | "in-progress" | "completed";
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  contact: string;
  address: string;
  deliveryPreference: "pickup" | "delivery";
  measurements: Record<string, string>;
  orders: Order[];
  createdAt: string;
}

export const MEASUREMENT_FIELDS = [
  { key: "chest", en: "Chest", ur: "چھاتی" },
  { key: "waist", en: "Waist", ur: "کمر" },
  { key: "hip", en: "Hip", ur: "کولہے" },
  { key: "shoulder", en: "Shoulder Width", ur: "کندھا" },
  { key: "neck", en: "Neck", ur: "گلا" },
  { key: "sleeve_length", en: "Sleeve Length", ur: "آستین کی لمبائی" },
  { key: "armhole", en: "Armhole / Bicep", ur: "بازو / بغل" },
  { key: "cuff", en: "Cuff", ur: "کف" },
  { key: "kameez_length", en: "Kameez Length", ur: "قمیض کی لمبائی" },
  { key: "shalwar_length", en: "Shalwar Length", ur: "شلوار کی لمبائی" },
  { key: "thigh", en: "Thigh", ur: "ران" },
  { key: "knee", en: "Knee", ur: "گھٹنا" },
  { key: "bottom", en: "Bottom / Paincha", ur: "پائنچہ" },
  { key: "ghera", en: "Ghera (Bottom Width)", ur: "گھیرا" },
] as const;
