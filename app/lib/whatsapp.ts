// WhatsApp click-to-chat. The number is edited in the admin (Contact details & social). VITE_WHATSAPP_NUMBER is the
// fallback until that is set. Country code + number, no plus sign.
let number = String(import.meta.env.VITE_WHATSAPP_NUMBER ?? "");
const fallback = number;

export function setWhatsAppNumber(value: string | undefined) {
  const digits = (value ?? "").replace(/\D/g, "");
  number = digits || fallback;
}

export function whatsappUrl(message: string): string | null {
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
