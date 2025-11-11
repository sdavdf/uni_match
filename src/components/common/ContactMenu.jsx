import React, { useMemo, useState } from "react";

/**
 * Normaliza número para WhatsApp (Ecuador por defecto).
 *  - "099..." -> "59399..."
 *  - ya con 593 se respeta
 *  - elimina separadores
 */
function normalizePhoneForWhatsApp(raw, countryCode = "593") {
  if (!raw) return null;
  const digits = String(raw).replace(/[^\d]/g, "");
  if (!digits) return null;

  if (digits.startsWith(countryCode)) return digits;
  if (digits.length === 10 && digits.startsWith("0")) {
    return countryCode + digits.slice(1);
  }
  return digits;
}

/**
 * ContactMenu
 * props:
 *  - owner: { nombre?, email?, telefono? }
 *  - context: { tipo: 'alojamiento'|'usuario', titulo? }
 *  - onSolicitar?: () => void  (si se pasa, aparece “Enviar solicitud”)
 *  - size?: 'sm'|'md'
 */
export default function ContactMenu({ owner = {}, context = {}, onSolicitar, size = "md" }) {
  const [open, setOpen] = useState(false);

  const waPhone = useMemo(() => normalizePhoneForWhatsApp(owner.telefono), [owner.telefono]);

  const textoBase = useMemo(() => {
    const nombre = owner?.nombre ? `Hola ${owner.nombre},` : "Hola,";
    if (context?.tipo === "alojamiento") {
      const t = context?.titulo ? ` sobre "${context.titulo}"` : "";
      return `${nombre} me interesa tu alojamiento${t}. ¿Sigue disponible?`;
    }
    return `${nombre} vi que tenemos alta compatibilidad en UniStay y me gustaría conversar 👋`;
  }, [owner?.nombre, context?.tipo, context?.titulo]);

  const mailtoHref = useMemo(() => {
    if (!owner?.email) return null;
    const subject =
      context?.tipo === "alojamiento"
        ? `Interés en tu alojamiento${context?.titulo ? `: ${context.titulo}` : ""}`
        : "¡Conectemos en UniStay!";
    const body = `${textoBase}\n\nGracias.`;
    return `mailto:${owner.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [owner?.email, context?.tipo, context?.titulo, textoBase]);

  const whatsappHref = useMemo(() => {
    if (!waPhone) return null;
    return `https://wa.me/${waPhone}?text=${encodeURIComponent(textoBase)}`;
  }, [waPhone, textoBase]);

  const btnClass = size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2";

  return (
    <div className="relative inline-block text-left">
      <button
        className={`bg-white border border-gray-300 rounded-lg font-semibold hover:border-purple-500 hover:text-purple-600 transition-all ${btnClass}`}
        onClick={() => setOpen((v) => !v)}
      >
        Contactar ▾
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl bg-white shadow-lg ring-1 ring-black/5 z-50 border border-gray-100"
          onMouseLeave={() => setOpen(false)}
        >
          <div className="p-1">
            {onSolicitar && (
              <button
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-purple-50"
                onClick={() => {
                  setOpen(false);
                  onSolicitar();
                }}
              >
                📨 Enviar solicitud
              </button>
            )}

            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-3 py-2 rounded-lg hover:bg-green-50"
                onClick={() => setOpen(false)}
              >
                💬 WhatsApp
              </a>
            )}

            {mailtoHref && (
              <a
                href={mailtoHref}
                className="block px-3 py-2 rounded-lg hover:bg-blue-50"
                onClick={() => setOpen(false)}
              >
                ✉️ Email
              </a>
            )}

            {!onSolicitar && !whatsappHref && !mailtoHref && (
              <div className="px-3 py-2 text-gray-500 text-sm">No hay formas de contacto disponibles.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
