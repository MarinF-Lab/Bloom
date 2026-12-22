// Contenido fijo de la tienda pública.

// Contacto, despacho, temporada y catálogo vienen de la Configuración (src/core/modelo.ts y la cuenta).

import type { Config, Temporada } from "../core/modelo";
import { clp } from "../core/money";

/** Cómo se ordena la tienda: true = pestañas Inicio y Catálogo; false = todo en una sola página. */
export const CON_PESTANAS: boolean = true;

export const SEASONS: Record<Exclude<Temporada, "Ninguna">, { bg: string; fg: string; title: string; text: string }> = {
  Navidad: { bg: "#5A6635", fg: "#FFFDF8", title: "Navidad en Bloom", text: "Reserva tus tortas, cajas dulces y mesas de postres para diciembre." },
  "Año Nuevo": { bg: "#F6E9C8", fg: "#6A4A12", title: "Recibe el año con algo dulce", text: "Postres y mesas dulces para tu celebración de fin de año." },
  "San Valentín": { bg: "#A84F68", fg: "#FFFDF8", title: "San Valentín en Bloom", text: "Cajas de desayuno dulce y tortas para regalar con dedicatoria." },
  "Fiestas Patrias": { bg: "#F7DDE3", fg: "#7E2F47", title: "Fiestas Patrias dulces", text: "Pies, tortas y postres para compartir en septiembre." },
  Primavera: { bg: "#E6EAD2", fg: "#3F4A1F", title: "Llegó la primavera", text: "Tartaletas de berries y postres frescos de temporada." },
};

/** Preguntas frecuentes, con los datos de la Configuración. */
export function faq(c: Config): { q: string; a: string }[] {
  const desp = c.zonas.filter((z) => z.fee > 0).map((z) => `${z.label.replace(/^Despacho (en|a) /, "")} ${clp(z.fee)}`);
  const anticipo = c.horasMinimas >= 48 ? `${Math.round(c.horasMinimas / 24)} días` : `${c.horasMinimas} horas`;
  return [
    { q: "¿Con cuánta anticipación debo pedir?", a: `Con al menos ${anticipo}. Si necesitas algo urgente, escríbenos: si tenemos los insumos, te hacemos un espacio.` },
    { q: "¿Cómo reservo mi pedido?", a: `Con un abono del ${c.abonoPct}% del total. El resto se paga al recibir o retirar.` },
    { q: "¿Qué formas de pago aceptan?", a: "Transferencia y efectivo." },
    {
      q: "¿Hacen despacho?",
      a: desp.length
        ? `Sí: ${desp.join(", ")}.${c.envioGratisDesde > 0 ? ` Gratis en pedidos sobre ${clp(c.envioGratisDesde)}.` : ""}`
        : "Por ahora solo retiro.",
    },
    { q: "¿Tienen opciones sin gluten?", a: "Sí, nuestra torta tres leches también se prepara sin gluten." },
    { q: "¿Puedo pedir una torta personalizada?", a: "Sí. Usa Arma tu torta o el formulario de encargos y la diseñamos contigo." },
  ];
}

export const ENCARGO_TIPOS = ["Torta personalizada", "Mesa dulce", "Caja de regalo", "Pedido urgente", "Otro"];
