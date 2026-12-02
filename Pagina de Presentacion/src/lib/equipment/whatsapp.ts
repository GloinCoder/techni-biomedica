import { CONTACT } from "@/lib/constants";

export function equipmentWhatsAppUrl(name: string, brand: string): string {
  const message = `Hola Techni Biomédica, quiero consultar información técnica y financiación por el equipo ${name} (${brand}).`;
  return `https://wa.me/5492617074270?text=${encodeURIComponent(message)}`;
}

export function supportWhatsAppUrl(): string {
  return CONTACT.whatsappServiceUrl;
}

export function quoteSignupPath(slug: string): string {
  const next = `/portal/proyectos?add=${encodeURIComponent(slug)}`;
  return `/registro?next=${encodeURIComponent(next)}`;
}

export function quoteLoginPath(slug: string): string {
  const next = `/portal/proyectos?add=${encodeURIComponent(slug)}`;
  return `/login?next=${encodeURIComponent(next)}`;
}
