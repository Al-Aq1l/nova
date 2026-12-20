// Format 62..., tanpa + atau spasi.
export const WHATSAPP_NUMBER = '6281232124155'

export const waLink = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
